---
title: AWS 第 9 章 網站突然連不上，用 CloudTrail 查出是誰改了設定
date: 2026-12-24
tags:
  - 實作
  - 雲端
description: "故意刪掉安全群組的 80 埠規則，看金絲雀警報怎麼響，再用 AWS assistant 和 CloudTrail 查出誰在什麼時候改了什麼，最後把規則加回去"
aliases:
  - "AWS實作/AWS 第九章 網站突然連不上，用 CloudTrail 查出是誰改了設定"
draft: false
---

> [!abstract] 這篇在做什麼
> 這章模擬一次事故：故意刪掉安全群組的 HTTP 80 規則，網站就連不上了。接著看警報怎麼響，再用 AWS assistant 和 CloudTrail 查出是誰、什麼時候改了什麼，最後修好並確認警報恢復。對照講義第九章。

## 一、原本有兩條傳入規則

打開安全群組 course-site-web，傳入規則有 HTTP 80（0.0.0.0/0）和 SSH 22 兩條，按編輯傳入規則。

![[附件/實作/aws-ch9/01.jpg]]
*圖 1　原本有兩條傳入規則（講義 1-1）*

> [!note] 核對
> 符合講義步驟 1-1。擁有者帳號 ID 已遮蔽。

## 二、刪掉 HTTP 那一列

在 HTTP 那一列按刪除，只剩 SSH，按儲存規則。

![[附件/實作/aws-ch9/02.jpg]]
*圖 2　刪掉 HTTP 那一列（講義 1-2～1-3）*

> [!note] 核對
> 剩下的是 SSH 22，來源是 Instance Connect 的前綴清單。

## 三、傳入規則只剩一條

儲存後傳入規則變成 1 條。這就是模擬整理規則時刪錯了。

![[附件/實作/aws-ch9/03.jpg]]
*圖 3　傳入規則只剩一條（講義 1-4）*

> [!note] 核對
> 符合講義步驟 1-4。刪除時間是台灣時間 16:45。

## 四、網站連不上了

用瀏覽器開 http://54.252.65.125/aws-saa.html，等很久之後出現 ERR_CONNECTION_TIMED_OUT。

![[附件/實作/aws-ch9/04.jpg]]
*圖 4　網站連不上了（講義 2-1）*

> [!note] 核對
> 沒有 80 埠的規則，封包在安全群組就被擋掉，所以是逾時，不是拒絕連線。

## 五、金絲雀警報變成警示中

過幾分鐘，CloudWatch 的金絲雀警報 Synthetics-Alarm-course-site-heartbeat-1 變成警示中，其他三個還是好。

![[附件/實作/aws-ch9/05.jpg]]
*圖 5　金絲雀警報變成警示中（講義 2-1）*

> [!note] 核對
> 符合講義步驟 2-1。狀態更新時間 08:48:49（UTC），刪規則後大約 4 分鐘。

## 六、金絲雀上次執行失敗

打開 course-site-heartbeat，上次執行時間顯示失敗，圖上最後一個點掉到 0%。

![[附件/實作/aws-ch9/06.jpg]]
*圖 6　金絲雀上次執行失敗（講義 2-2）*

> [!note] 核對
> 過去 3 小時 12 次執行，1 次失敗，就是刪規則之後那次。

## 七、錯誤模式是連線逾時

展開錯誤模式：Step 1: 54.252.65.125 failed with net::ERR_CONNECTION_TIMED_OUT。

![[附件/實作/aws-ch9/07.jpg]]
*圖 7　錯誤模式是連線逾時（講義 2-3）*

> [!note] 核對
> 跟瀏覽器看到的一樣是逾時。講義 3-1 用 Logs Insights 查最近 5 分鐘沒有紀錄，這次未截圖。

## 八、問 AWS assistant

打開主控台的 AWS assistant，用中文描述網站連不上、健康檢查逾時，請它查最近一小時誰改了什麼。

![[附件/實作/aws-ch9/08.jpg]]
*圖 8　問 AWS assistant（講義 4-1）*

> [!warning] 跟講義不一樣
> 提問時寫成「UTC 14:55」，實際刪規則是 UTC 08:45（台灣 16:45）。assistant 還是查到正確的事件。

## 九、assistant 找到原因

assistant 查 CloudTrail 後說：安全群組的 TCP 80 傳入規則被移除，操作來自 AccountFullAccessRole。建議重新加回 80 埠規則，並先跟操作的人確認是不是故意的。

![[附件/實作/aws-ch9/09.jpg]]
*圖 9　assistant 找到原因（講義 4-2～4-3）*

> [!note] 核對
> 原因和建議都跟講義相同。

## 十、CloudTrail 只找到一筆

到 CloudTrail 事件歷史記錄，事件名稱篩選 RevokeSecurityGroupIngress，只有一筆，資源是 sg-0db87b6f0ac2393f8。

![[附件/實作/aws-ch9/10.jpg]]
*圖 10　CloudTrail 只找到一筆（講義 5-1）*

> [!note] 核對
> 符合講義步驟 5-1。使用者名稱已遮蔽。

## 十一、事件時間和 assistant 說的一樣

點進事件，時間是 2026-12-21 16:45:16（UTC+08:00），事件來源 ec2.amazonaws.com。

![[附件/實作/aws-ch9/11.jpg]]
*圖 11　事件時間和 assistant 說的一樣（講義 5-2）*

> [!note] 核對
> 時間吻合。存取金鑰、來源 IP、使用者名稱已遮蔽。

## 十二、JSON 裡的身分是共用角色

往下看 JSON，sessionIssuer 的 userName 是 AccountFullAccessRole，onBehalfOf 才是實際成員的使用者 ID。

![[附件/實作/aws-ch9/12.jpg]]
*圖 12　JSON 裡的身分是共用角色（講義 5-3）*

> [!note] 核對
> 新版專案帳號大家共用同一個角色，要請擁有者用使用者 ID 確認是哪位成員。帳號 ID 與身分資訊已遮蔽。

## 十三、被刪掉的就是 80 埠

responseElements 寫被移除的規則：TCP，fromPort 80，cidrIpv4 0.0.0.0/0。

![[附件/實作/aws-ch9/13.jpg]]
*圖 13　被刪掉的就是 80 埠（講義 5-4）*

> [!note] 核對
> 跟 assistant 說的一樣。

## 十四、加回 HTTP 規則

回到安全群組編輯傳入規則，新增 HTTP，來源類型選隨處-IPv4（0.0.0.0/0），按儲存規則。

![[附件/實作/aws-ch9/14.jpg]]
*圖 14　加回 HTTP 規則（講義 5-5）*

> [!note] 核對
> 黃色警告是提醒對所有人開放，網站本來就要給大家看，這裡是正常的。

## 十五、傳入規則回到兩條

儲存後 HTTP 80 和 SSH 22 都在了。HTTP 的規則 ID 變成新的 sgr-0dd5d3b3cd715d259。

![[附件/實作/aws-ch9/15.jpg]]
*圖 15　傳入規則回到兩條（講義 5-6）*

## 十六、四個警報全部正常

過幾分鐘重新整理，金絲雀警報回到好，四個警報都是好。

![[附件/實作/aws-ch9/16.jpg]]
*圖 16　四個警報全部正常（講義 5-7）*

> [!note] 核對
> 金絲雀警報 09:03:49（UTC）回到好，也就是加回規則後的下一輪檢查。

## 本章重點

- 安全群組擋掉的連線是「逾時」，不是「拒絕連線」，看到逾時可以先往防火牆的方向查。

- CloudWatch 看機器現在好不好，CloudTrail 記誰改了什麼，兩個要一起用。

- 新版專案帳號大家共用同一個角色，CloudTrail 裡要看 onBehalfOf 才知道是哪位成員。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[AWS 第 8 章 用 CloudWatch Agent 收集 Log，錯誤太多就通知]]
- 下一篇：[[AWS 第 10 章 收尾清理，把課程資源刪乾淨]]
- 回到目錄：[[AWS 實作紀錄總覽]]

## 相關筆記

- [[AWS 實作紀錄總覽]]
- [[AWS 第 8 章 用 CloudWatch Agent 收集 Log，錯誤太多就通知]]：上一章
- [[AWS 第 10 章 收尾清理，把課程資源刪乾淨]]：下一章
- [[雲端 6 AWS 課堂白板圖解]]：05 部署、權限和紀錄
%% AI 管理區：結束 %%
