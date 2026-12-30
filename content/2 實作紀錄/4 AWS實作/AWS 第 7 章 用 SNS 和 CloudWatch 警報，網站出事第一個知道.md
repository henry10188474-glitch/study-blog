---
title: AWS 第 7 章 用 SNS 和 CloudWatch 警報，網站出事第一個知道
date: 2026-12-24
tags:
  - 實作
  - 雲端
description: "建 SNS 通知主題，設 CPU 和狀態檢查兩個警報、加一個每 5 分鐘檢查網站的金絲雀，最後故意把 CPU 跑滿確認收得到警報信"
aliases:
  - "AWS實作/AWS 第七章 用 SNS 和 CloudWatch 警報，網站出事第一個知道"
draft: false
---

> [!abstract] 這篇在做什麼
> 網站放上 EC2 之後，不能等使用者來抱怨才知道壞了。這章先建 SNS 通知管道，再設 CPU、狀態檢查兩個警報和一個每 5 分鐘來檢查網站的金絲雀，最後故意把 CPU 跑滿，確認真的收到信。對照講義第七章。

## 一、打開 SNS，準備建立主題

搜尋 SNS，進入 Amazon SNS 首頁。右側「建立主題」是建立通知管道的入口。

![[附件/實作/aws-ch7/01.jpg]]
*圖 1　打開 SNS，準備建立主題（講義 1-1）*

> [!note] 核對
> 已進入 SNS，畫面可看到建立主題的區塊。

## 二、主題清單目前是空的

左側點「主題」，清單顯示主題 (0)，再按右上角「建立主題」。

![[附件/實作/aws-ch7/02.jpg]]
*圖 2　主題清單目前是空的（講義 1-1）*

> [!note] 核對
> 建立前沒有任何主題，符合講義步驟 1-1。

## 三、主題 course-site-alarms 建立完成

類型選標準，名稱填 course-site-alarms。建好後畫面出現成功訊息，下方訂閱為 0，接著按建立訂閱。

![[附件/實作/aws-ch7/03.jpg]]
*圖 3　主題 course-site-alarms 建立完成（講義 1-2～1-3）*

> [!note] 核對
> 主題名稱與講義相同。分享版已遮蔽 ARN 與擁有者的帳號 ID。建立訂閱表單（1-4）與待定確認（1-5）未另外截圖。

## 四、收到訂閱確認信

信箱收到 AWS Notifications 寄來的 Subscription Confirmation，點信中的 Confirm subscription。

![[附件/實作/aws-ch7/04.jpg]]
*圖 4　收到訂閱確認信（講義 1-6）*

> [!note] 核對
> 確認信的主題就是 course-site-alarms。帳號 ID 已遮蔽。

## 五、訂閱確認完成

點連結後出現 Subscription confirmed!，代表信箱已經訂閱這個主題。

![[附件/實作/aws-ch7/05.jpg]]
*圖 5　訂閱確認完成（講義 1-7）*

> [!note] 核對
> 符合講義步驟 1-7。訂閱 ID 中的帳號 ID 已遮蔽。

## 六、訂閱狀態變成已確認

回到 SNS 訂閱頁重新整理，狀態是已確認，通訊協定是 EMAIL。

![[附件/實作/aws-ch7/06.jpg]]
*圖 6　訂閱狀態變成已確認（講義 1-8）*

> [!note] 核對
> 狀態已確認。端點信箱與帳號 ID 已遮蔽。

## 七、選擇 course-site-web 的 CPU 使用率

到 CloudWatch 警示按建立警示 → 選擇指標，在 EC2 Per-Instance Metrics 用 CPUUtilization 篩選，勾選 course-site-web 那一列。

![[附件/實作/aws-ch7/07.jpg]]
*圖 7　選擇 course-site-web 的 CPU 使用率（講義 2-1～2-3）*

> [!note] 核對
> 勾選的是 course-site-web，不是另一台未命名的機器。

## 八、條件：CPU 大於 80

統計平均數、期間 5 分鐘，閾值類型靜態，條件選大於，閾值填 80。

![[附件/實作/aws-ch7/08.jpg]]
*圖 8　條件：CPU 大於 80（講義 2-4）*

> [!note] 核對
> 大於 80，符合講義步驟 2-4。

## 九、通知送到 course-site-alarms

警示狀態選「警示中」，選取現有的 SNS 主題 course-site-alarms，下方會帶出已訂閱的信箱。

![[附件/實作/aws-ch7/09.jpg]]
*圖 9　通知送到 course-site-alarms（講義 2-5）*

> [!note] 核對
> 主題正確。信箱已遮蔽。

## 十、警示名稱 course-site-cpu-high

在新增警示詳細資訊填入名稱 course-site-cpu-high，描述留空。

![[附件/實作/aws-ch7/10.jpg]]
*圖 10　警示名稱 course-site-cpu-high（講義 2-6）*

> [!note] 核對
> 名稱與講義相同。

## 十一、CPU 警報建立完成

按建立警示後，列表出現 course-site-cpu-high。剛建好是「資料不足」，動作已啟用。

![[附件/實作/aws-ch7/11.jpg]]
*圖 11　CPU 警報建立完成（講義 2-7～2-8）*

## 十二、第二個警報：狀態檢查失敗

再建一個警示，指標選 course-site-web 的 StatusCheckFailed，條件選大於/等於，閾值填 1。

![[附件/實作/aws-ch7/12.jpg]]
*圖 12　第二個警報：狀態檢查失敗（講義 2-9～2-10）*

> [!note] 核對
> 符合講義 2-10。原本誤選「大於 1」（只有 0 和 1 兩種值，永遠不會觸發），已編輯警示改成「大於/等於 1」。

## 十三、兩個主機警報都在列表上

course-site-status-check 和 course-site-cpu-high 都在清單上，動作都已啟用。

![[附件/實作/aws-ch7/13.jpg]]
*圖 13　兩個主機警報都在列表上（講義 2-11）*

> [!note] 核對
> 兩個警報都在，status-check 剛建好是資料不足。

## 十四、建立金絲雀：位置和瀏覽器

在 Synthetics Canaries 用活動訊號監控藍圖建立金絲雀。位置只勾雪梨 ap-southeast-2，執行版本 syn-nodejs-puppeteer-19.1，瀏覽器只留 Chrome。

![[附件/實作/aws-ch7/14.jpg]]
*圖 14　建立金絲雀：位置和瀏覽器（講義 3-1～3-3）*

> [!note] 核對
> 只勾雪梨、只留 Chrome，避免一次跑兩份。

## 十五、排程每 5 分鐘一次

排程選持續執行，頻率 5 分鐘，勾選建立後立即啟動。

![[附件/實作/aws-ch7/15.jpg]]
*圖 15　排程每 5 分鐘一次（講義 3-4）*

## 十六、存取許可自動給

存取許可顯示資源會自動取得權限，不用自己選 IAM 角色。

![[附件/實作/aws-ch7/16.jpg]]
*圖 16　存取許可自動給（講義 3-5）*

## 十七、金絲雀的警示與通知

新增警示：成功百分比小於 90%，期間 5 分鐘。通知選現有的 SNS 主題 course-site-alarms。

![[附件/實作/aws-ch7/17.jpg]]
*圖 17　金絲雀的警示與通知（講義 3-6）*

> [!note] 核對
> 條件與主題都正確。金絲雀建好與第一次通過（3-7、3-8）未另外截圖。

## 十八、三個警報都是好

回到 CloudWatch 警示，金絲雀、狀態檢查、CPU 三個警報都是「好」，動作都已啟用。

![[附件/實作/aws-ch7/18.jpg]]
*圖 18　三個警報都是好（講義 3-9）*

> [!note] 核對
> 三個都正常。這張是修正前拍的，條件欄還是 > 1，之後已改成 >= 1（見第十二節）。

## 十九、跑兩個 yes 把 CPU 吃滿

用 Instance Connect 連進主機，背景跑兩個 yes（600 秒後自動結束），再用 top 看 CPU。

![[附件/實作/aws-ch7/19.jpg]]
*圖 19　跑兩個 yes 把 CPU 吃滿（講義 4-1）*

> [!note] 核對
> top 顯示 %Cpu 約 65.8 us + 34.2 sy，兩個 yes 各吃掉八成以上。

## 二十、course-site-cpu-high 變成警示中

幾分鐘後重新整理警示列表，course-site-cpu-high 從好變成「警示中」。

![[附件/實作/aws-ch7/20.jpg]]
*圖 20　course-site-cpu-high 變成警示中（講義 4-2）*

> [!note] 核對
> 符合講義步驟 4-2。狀態更新時間 08:01:30（UTC）。

## 二十一、收到 ALARM 通知信

信箱收到 ALARM: course-site-cpu-high in Asia Pacific (Sydney)，內容寫明 CPU 達到 97.88，大於閾值 80。

![[附件/實作/aws-ch7/21.jpg]]
*圖 21　收到 ALARM 通知信（講義 4-3）*

> [!note] 核對
> 通知信正確寄達。帳號 ID 已遮蔽。

## 本章重點

- 警報條件要看指標可能出現哪些值。StatusCheckFailed 只有 0 和 1，設「大於 1」永遠不會響，要用「大於等於 1」。

- 金絲雀是從外面模擬使用者來開網站，所以連安全群組擋掉這種問題也抓得到，第九章就是靠它發現的。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[AWS 第 6 章 用 EC2 把課程網站跑起來，排除連不上和照片不見]]
- 下一篇：[[AWS 第 8 章 用 CloudWatch Agent 收集 Log，錯誤太多就通知]]
- 回到目錄：[[AWS 實作紀錄總覽]]

## 相關筆記

- [[AWS 實作紀錄總覽]]
- [[AWS 第 6 章 用 EC2 把課程網站跑起來，排除連不上和照片不見]]：上一章
- [[AWS 第 8 章 用 CloudWatch Agent 收集 Log，錯誤太多就通知]]：下一章
- [[雲端 6 AWS 課堂白板圖解]]：04 CloudWatch 從資料到警報
%% AI 管理區：結束 %%
