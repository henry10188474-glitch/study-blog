---
title: 14 AWS 除錯偵探
date: 2026-12-31
tags:
  - 演練場
  - 雲端/AWS
description: "🕵️ AWS 除錯偵探：每個案件附上症狀和證據（警示紀錄、系統日誌、CloudTrail 事件），點出關鍵的那一行。像是警報設成「大於 1」永遠不響、EC2 開在私有子網路、User Data 被斷行、誰刪了 80 埠、記憶體指標放在哪、VPC 為什麼刪不掉。"
draft: false
aliases:
  - "3 小遊戲/2 AWS/14 AWS 除錯偵探"
---

> [!abstract] 這個遊戲在玩什麼
> **🕵️ AWS 除錯偵探**：每個案件附上症狀和證據（警示紀錄、系統日誌、CloudTrail 事件），點出關鍵的那一行。像是警報設成「大於 1」永遠不響、EC2 開在私有子網路、User Data 被斷行、誰刪了 80 埠、記憶體指標放在哪、VPC 為什麼刪不掉。

> [!tip] 還沒看過觀念的話，先讀 [[AWS 實作紀錄總覽]]

<iframe src="../../static/animations/aws-detective-game.html" width="100%" height="720" style="border:0;border-radius:8px" loading="lazy" title="AWS 除錯偵探"></iframe>

答錯的題目會記在這台瀏覽器裡，下次玩會先出。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一個：[[13 CloudFormation 五種用途]]
- 下一個：[[15 AWS 十分鐘救火]]
- 回到目錄：[[3 演練場/2 AWS/index|AWS]]

## 相關筆記

- [[AWS 實作紀錄總覽]]：這個遊戲考的觀念
%% AI 管理區：結束 %%
