---
title: AWS 7 CloudTrail，查誰在什麼時候改了什麼
date: 2026-12-30
tags:
  - 雲端/AWS
  - 雲端/CloudTrail
  - 資安
description: "CloudTrail 記下 AWS 帳號裡每一個 API 動作：誰、什麼時候、從哪裡、對哪個資源做了什麼；網站出事時用事件名稱和資源篩選，就能找到是哪一次修改造成的"
draft: false
---

> [!abstract] 這篇在整理什麼
> CloudTrail 記下 AWS 帳號裡每一個 API 動作：誰、什麼時候、從哪裡、對哪個資源做了什麼；網站出事時用事件名稱和資源篩選，就能找到是哪一次修改造成的。

第 9 章網站突然連不上，我就是用 CloudTrail 查到是誰刪了安全群組的 80 埠規則。暖身賽遊戲主機的堆疊被刪，也是靠它查原因。

> [!info] 怎麼看這篇
> 先看比喻和流程圖知道它在做什麼，再看動畫一步一步跑一次，最後玩小遊戲考自己。設定和容易搞混的地方放在中間，要查再看。

## 一、CloudTrail 在做什麼

像大樓的監視器加進出紀錄：每個人刷卡進哪個房間、動了什麼都記下來，出事之後倒帶去看。

```mermaid
flowchart LR
  who[某個成員]:::person -->|在主控台刪 80 埠規則| api[AWS API<br/>RevokeSecurityGroupIngress]:::step
  api --> trail[CloudTrail 事件]:::key
  trail --> f[篩選：事件名稱、資源]:::note
  f --> ans[誰、何時、從哪、改了什麼<br/>onBehalfOf 看是哪個人]:::key
  classDef key fill:#dbeafe,stroke:#1d4ed8,stroke-width:3px,color:#172554
  classDef db fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef step fill:#fef3c7,stroke:#d97706,color:#451a03
  classDef bad fill:#fee2e2,stroke:#dc2626,color:#450a0a
  classDef person fill:#ede9fe,stroke:#7c3aed,color:#2e1065
  classDef note fill:#f3f4f6,stroke:#9ca3af,color:#374151
```

## 二、互動動畫

<iframe src="../../static/animations/trail-flow.html" width="100%" height="600" style="border:0;border-radius:8px" loading="lazy" title="CloudTrail 查事件互動動畫"></iframe>

## 三、要決定的設定

| 設定 | 是什麼 | 我在實作裡怎麼設 |
|---|---|---|
| 事件歷程 | 最近 90 天的管理事件，免費就能查 | 第 9 章直接在這裡查 |
| 事件名稱 | 呼叫了哪一個 API | RevokeSecurityGroupIngress（刪規則） |
| 使用者／onBehalfOf | 誰做的；共用角色要看 onBehalfOf | 新版專案大家共用同一個角色 |
| 來源 IP | 從哪裡發出的 | 可以分出是不是自己人 |
| 資源 | 動到哪一個資源 | 安全群組 ID |

## 四、容易搞混的地方

- **CloudTrail 記動作，不記狀況**：CPU 高不高它不知道，它只記「有人呼叫了哪個 API」。看狀況用 CloudWatch。

- **只看讀取的動作沒用**：查是誰弄壞的，先篩寫入類的事件（Create、Delete、Revoke、Modify）。

- **共用角色的人要看 onBehalfOf**：大家用同一個角色時，使用者欄位都一樣，要看 onBehalfOf 才分得出是誰。

## 五、我在哪裡動手做過

| 實作 | 做了什麼 |
|---|---|
| [[AWS 第 9 章 網站突然連不上，用 CloudTrail 查出是誰改了設定]] | 查出誰刪了 80 埠規則 |
| [[暖身賽 R2 演練篇，主機被刪、重建、停機和灌記憶體]] | 查遊戲主機的堆疊為什麼被刪 |

## 六、小遊戲：事件紀錄調查員

每個案子給你一段出事描述和一大串 CloudTrail 事件。你只能下幾次篩選（事件名稱、資源、時間），找出造成問題的那一筆，再指認是誰做的。篩選次數用得越少分數越高。

<iframe src="../../static/animations/trail-game.html" width="100%" height="660" style="border:0;border-radius:8px" loading="lazy" title="事件紀錄調查員小遊戲"></iframe>

## 本章重點

- CloudTrail 記下每一個 API 動作：誰、何時、從哪、對哪個資源做了什麼。
- 查問題先篩寫入類的事件名稱和出事的資源。
- 共用角色要看 onBehalfOf 才知道是哪個人。
- CloudWatch 看狀況，CloudTrail 看誰做的，兩個一起用。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[AWS 6 SNS，一則通知發給所有訂閱的人]]
- 下一篇：[[AWS 8 CloudFormation，用範本蓋整組資源]]
- 回到目錄：[[1 觀念筆記/4 AWS/index|AWS]]

## 相關筆記

- [[AWS 1 全景架構圖和常用服務]]：CloudTrail 在 AWS 全景圖裡的位置
- [[雲端 5 AWS 課堂白板圖解]]：老師的 AWS 白板
%% AI 管理區：結束 %%
