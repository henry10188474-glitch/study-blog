---
title: AWS 第 8 章 用 CloudWatch Agent 收集 Log，錯誤太多就通知
date: 2026-12-24
tags:
  - 實作
  - 雲端
description: "幫主機角色加 CloudWatch 權限、裝代理程式，把 nginx 的 Log 和記憶體送進 CloudWatch，用 Logs Insights 統計狀態碼，再用篩選條件把錯誤次數變成警報"
aliases:
  - "AWS實作/AWS 第八章 用 CloudWatch Agent 收集 Log，錯誤太多就通知"
draft: false
---

> [!abstract] 這篇在做什麼
> EC2 本身只看得到 CPU 這類指標，網站的 Log 和記憶體要裝 CloudWatch Agent 才收得到。這章裝好代理程式，用 Logs Insights 統計狀態碼，再把錯誤次數做成警報。對照講義第八章。

## 一、幫主機角色加權限

到 IAM 打開 course-site-role，按新增許可 → 連接政策。

![[附件/實作/aws-ch8/01.jpg]]
*圖 1　幫主機角色加權限（講義 1-1）*

> [!note] 核對
> 角色是第六章建的 course-site-role。ARN 中的帳號 ID 已遮蔽。

## 二、勾選 CloudWatchAgentServerPolicy

搜尋 CloudWatchAgentServerPolicy，勾選後按新增許可。

![[附件/實作/aws-ch8/02.jpg]]
*圖 2　勾選 CloudWatchAgentServerPolicy（講義 1-2）*

> [!note] 核對
> 政策名稱與講義相同，是 AWS 受管政策。

## 三、角色現在有兩個政策

AmazonS3ReadOnlyAccess 讀 S3 照片，CloudWatchAgentServerPolicy 讓代理程式把資料寫進 CloudWatch。

![[附件/實作/aws-ch8/03.jpg]]
*圖 3　角色現在有兩個政策（講義 1-3）*

> [!note] 核對
> 兩個政策都在，符合講義步驟 1-3。

## 四、在主機安裝 CloudWatch 代理程式

用 Instance Connect 連進主機，執行 sudo bash /srv/course-site/aws/setup-cloudwatch-agent.sh。

![[附件/實作/aws-ch8/04.jpg]]
*圖 4　在主機安裝 CloudWatch 代理程式（講義 2-1～2-2）*

> [!note] 核對
> 最後狀態是 "running"、configstatus 為 configured，代理程式已開始送資料。

## 五、兩個日誌群組自動出現

到 CloudWatch 日誌群組，多了 course-site/nginx-access 和 course-site/nginx-error，保留期都是 1 個月。

![[附件/實作/aws-ch8/05.jpg]]
*圖 5　兩個日誌群組自動出現（講義 3-2）*

> [!note] 核對
> 符合講義步驟 3-2。上面兩個 /aws/lambda 開頭的是金絲雀留下的。造錯誤紀錄（3-1）未另外截圖，下一張的 404 就是那幾筆。

## 六、日誌串流就是這台主機

點進 nginx-access，日誌串流只有一個，名稱是主機的執行個體 ID。

![[附件/實作/aws-ch8/06.jpg]]
*圖 6　日誌串流就是這台主機（講義 3-3）*

> [!note] 核對
> 串流名稱和 course-site-web 的執行個體 ID 相同。帳號 ID 已遮蔽。

## 七、每一行是一次請求

打開日誌串流，每一行是一筆 JSON 格式的請求紀錄，中間三筆就是剛剛打的 /no-such-page，狀態碼 404。

![[附件/實作/aws-ch8/07.jpg]]
*圖 7　每一行是一次請求（講義 3-4）*

> [!note] 核對
> 200 的是金絲雀每 5 分鐘來檢查一次，404 是自己在主機上用 curl 打的。

## 八、篩選 no-such-page

篩選框輸入 "no-such-page"，只剩那三筆；展開後欄位一行一行列出來，比較好讀。

![[附件/實作/aws-ch8/08.jpg]]
*圖 8　篩選 no-such-page（講義 3-5）*

> [!note] 核對
> status 是 404，user_agent 是 curl，代表是從主機上打的。

## 九、指標裡多了 CWAgent

到 CloudWatch 指標，多了 CWAgent 命名空間，這是代理程式送上來的。

![[附件/實作/aws-ch8/09.jpg]]
*圖 9　指標裡多了 CWAgent（講義 4-1）*

> [!note] 核對
> CWAgent 底下有 InstanceId 這一組，記憶體指標在裡面。

## 十、看記憶體使用率

勾選 course-site-web 的 mem_used_percent，圖上看得到記憶體使用率。

![[附件/實作/aws-ch8/10.jpg]]
*圖 10　看記憶體使用率（講義 4-2）*

> [!note] 核對
> 記憶體約 31%。EC2 本身的指標沒有記憶體，要靠代理程式才有。

## 十一、打開 Logs Insights

打開查詢頁（新版叫 Log Analytics），日誌群組選 course-site/nginx-access。

![[附件/實作/aws-ch8/11.jpg]]
*圖 11　打開 Logs Insights（講義 4-3）*

> [!note] 核對
> 日誌群組選對了。查詢裡的帳號 ID 已遮蔽。

## 十二、依狀態碼統計筆數

查詢加上 stats count(*) by status，按執行。

![[附件/實作/aws-ch8/12.jpg]]
*圖 12　依狀態碼統計筆數（講義 4-4～4-5）*

> [!note] 核對
> 結果：200 有 13 筆、404 有 3 筆，一眼就看出錯誤有幾筆。

## 十三、準備建立指標篩選條件

回到 nginx-access，切到「指標篩選條件」分頁，目前是 0 個，按建立指標篩選條件。

![[附件/實作/aws-ch8/13.jpg]]
*圖 13　準備建立指標篩選條件（講義 5-1）*

> [!note] 核對
> 符合講義步驟 5-1。帳號 ID 已遮蔽。

## 十四、篩選模式：status 大於等於 400

模式輸入 { $.status >= 400 }，先按測試模式，確認抓到的都是錯誤。

![[附件/實作/aws-ch8/14.jpg]]
*圖 14　篩選模式：status 大於等於 400（講義 5-2）*

> [!note] 核對
> 50 筆範例裡抓到 6 筆，都是 /no-such-page 的 404。帳號 ID 已遮蔽。

## 十五、篩選條件名稱與指標

名稱 course-site-http-errors，命名空間 CourseSite（建立新的），指標名稱 HttpErrorCount，指標數值 1，預設數值 0。

![[附件/實作/aws-ch8/15.jpg]]
*圖 15　篩選條件名稱與指標（講義 5-3）*

> [!note] 核對
> 名稱、命名空間、指標、數值都與講義相同。

## 十六、檢閱後建立

檢閱頁確認篩選模式和指標設定，按建立指標篩選條件。

![[附件/實作/aws-ch8/16.jpg]]
*圖 16　檢閱後建立（講義 5-4）*

> [!note] 核對
> 設定都對。

## 十七、篩選條件建好了

nginx-access 的指標篩選條件多了一張卡片 course-site-http-errors。勾選它，直接按建立警示。

![[附件/實作/aws-ch8/17.jpg]]
*圖 17　篩選條件建好了（講義 5-5）*

## 十八、條件：總和、5 分鐘、大於等於 10

統計資料改成總和，期間 5 分鐘，條件選大於/等於，閾值 10。

![[附件/實作/aws-ch8/18.jpg]]
*圖 18　條件：總和、5 分鐘、大於等於 10（講義 5-6～5-7）*

> [!note] 核對
> 符合講義 5-7。一開始選成「大於 10」，已改成「大於/等於 10」（警示圖上顯示 HttpErrorCount >= 10）。

## 十九、通知送 course-site-alarms

警示狀態選警示中，通知送到現有的 SNS 主題 course-site-alarms。

![[附件/實作/aws-ch8/19.jpg]]
*圖 19　通知送 course-site-alarms（講義 5-8）*

> [!note] 核對
> 主題正確。信箱已遮蔽。

## 二十、警示名稱 course-site-http-errors-high

名稱填 course-site-http-errors-high，按建立警示。

![[附件/實作/aws-ch8/20.jpg]]
*圖 20　警示名稱 course-site-http-errors-high（講義 5-9）*

> [!note] 核對
> 名稱與講義相同。

## 二十一、警報列表多了第四個

列表上有四個警報，新的 course-site-http-errors-high 剛建好是資料不足。

![[附件/實作/aws-ch8/21.jpg]]
*圖 21　警報列表多了第四個（講義 5-10）*

## 二十二、連打 15 次錯誤網址

回到主機，用迴圈 curl 15 次 http://localhost/no-such-page，畫面印出 15 個 404。

![[附件/實作/aws-ch8/22.jpg]]
*圖 22　連打 15 次錯誤網址（講義 5-11）*

> [!note] 核對
> 15 次都回 404，超過門檻 10。

## 二十三、警報變成警示中

過幾分鐘重新整理，course-site-http-errors-high 變成「警示中」，其他三個還是好。

![[附件/實作/aws-ch8/23.jpg]]
*圖 23　警報變成警示中（講義 5-12）*

## 二十四、圖上看得到錯誤數衝過門檻

點進警示，條件是 HttpErrorCount >= 10，最新的資料點衝過紅線，狀態條最後變紅色。

![[附件/實作/aws-ch8/24.jpg]]
*圖 24　圖上看得到錯誤數衝過門檻（講義 5-12）*

> [!note] 核對
> 條件已經是大於等於 10。

## 二十五、收到 ALARM 通知信

信箱收到 ALARM: course-site-http-errors-high，內容寫 15.0 超過門檻 10.0。

![[附件/實作/aws-ch8/25.jpg]]
*圖 25　收到 ALARM 通知信（講義 5-13）*

> [!note] 核對
> 通知信正確寄達。信裡寫 GreaterThanThreshold，是條件還沒改成大於等於之前觸發的。帳號 ID 已遮蔽。

## 本章重點

- 記憶體不是 EC2 原本就有的指標，要靠 Agent，送上來的會在 CWAgent 命名空間底下。

- 指標篩選條件可以把 Log 裡的某種紀錄（這次是狀態碼 400 以上）變成一個數字，就能拿來設警報。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[AWS 第 7 章 用 SNS 和 CloudWatch 警報，網站出事第一個知道]]
- 下一篇：[[AWS 第 9 章 網站突然連不上，用 CloudTrail 查出是誰改了設定]]
- 回到目錄：[[AWS 實作紀錄總覽]]

## 相關筆記

- [[AWS 實作紀錄總覽]]
- [[AWS 第 7 章 用 SNS 和 CloudWatch 警報，網站出事第一個知道]]：上一章
- [[AWS 第 9 章 網站突然連不上，用 CloudTrail 查出是誰改了設定]]：下一章
- [[雲端 3 監控的三種資料，指標、日誌、追蹤]]
%% AI 管理區：結束 %%
