---
title: AWS 6 SNS，一則通知發給所有訂閱的人
date: 2026-12-30
tags:
  - 雲端/AWS
  - 雲端/SNS
  - 監控
description: "SNS 是 AWS 的通知中心：建一個主題，誰要收通知就訂閱它；警報只要發到主題，所有確認過的訂閱者（Email 等）都會收到"
draft: false
---

> [!abstract] 這篇在整理什麼
> SNS 是 AWS 的通知中心：建一個主題，誰要收通知就訂閱它；警報只要發到主題，所有確認過的訂閱者（Email 等）都會收到。

第 7 章的警報信就是 SNS 寄的。我先建主題、用 Email 訂閱、去信箱按確認，警報響的時候才收得到信。

> [!info] 怎麼看這篇
> 先看比喻和流程圖知道它在做什麼，再看動畫一步一步跑一次，最後玩小遊戲考自己。設定和容易搞混的地方放在中間，要查再看。

## 一、SNS 在做什麼

像社團的群組公告：主題是群組，訂閱是加入群組，警報是發公告的人。發的人不用知道群組裡有誰，有加入的都收得到。

```mermaid
flowchart LR
  a1[CPU 警報]:::step --> topic[SNS 主題<br/>course-site-alerts]:::key
  a2[狀態檢查警報]:::step --> topic
  a3[金絲雀警報]:::step --> topic
  topic --> e1[Email 訂閱<br/>已確認]:::person
  topic -.->|還沒確認收不到| e2[Email 訂閱<br/>待確認]:::bad
  classDef key fill:#dbeafe,stroke:#1d4ed8,stroke-width:3px,color:#172554
  classDef db fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef step fill:#fef3c7,stroke:#d97706,color:#451a03
  classDef bad fill:#fee2e2,stroke:#dc2626,color:#450a0a
  classDef person fill:#ede9fe,stroke:#7c3aed,color:#2e1065
  classDef note fill:#f3f4f6,stroke:#9ca3af,color:#374151
```

## 二、互動動畫

<iframe src="../../static/animations/sns-flow.html" width="100%" height="560" style="border:0;border-radius:8px" loading="lazy" title="SNS 主題和訂閱互動動畫"></iframe>

## 三、要決定的設定

| 設定 | 是什麼 | 我在實作裡怎麼設 |
|---|---|---|
| 主題（Topic） | 一個通知的頻道 | course-site 的警報主題 |
| 訂閱（Subscription） | 誰要收、用什麼方式收 | Email |
| 確認訂閱 | Email 訂閱要去信箱按連結 | 狀態從 Pending 變 Confirmed |
| 發布者 | 把訊息丟到主題的服務 | CloudWatch 警報 |
| 扇出 | 一則訊息同時送給所有訂閱者 | 多個人、多種管道一起收 |

## 四、容易搞混的地方

- **訂閱要確認才算數**：Email 訂閱建好是「待確認」，沒去信箱按確認，警報響了也收不到。

- **警報不是直接寄信**：警報是把訊息發到 SNS 主題，寄信是 SNS 做的；警報的動作要選對主題。

- **一個主題可以接很多警報**：不用每個警報各建一個主題，同一組人要收的就發到同一個主題。

## 五、我在哪裡動手做過

| 實作 | 做了什麼 |
|---|---|
| [[AWS 第 7 章 用 SNS 和 CloudWatch 警報，網站出事第一個知道]] | 建主題、訂閱、收警報信 |
| [[AWS 第 8 章 用 CloudWatch Agent 收集 Log，錯誤太多就通知]] | 錯誤太多的警報也發到主題 |
| [[AWS 第 10 章 收尾清理，把課程資源刪乾淨]] | 收尾時一起刪掉 |

## 六、小遊戲：通知配線員

左邊是會響的警報，右邊是要收通知的人，中間是主題。你要拉線把它們接起來，按「發生事故」看誰收到信、誰漏掉。漏掉該收的人、或吵到不該收的人都會扣分。

<iframe src="../../static/animations/sns-game.html" width="100%" height="640" style="border:0;border-radius:8px" loading="lazy" title="通知配線員小遊戲"></iframe>

## 本章重點

- SNS 用主題發通知，誰要收就訂閱主題。
- Email 訂閱要去信箱按確認，不然收不到。
- 警報是發到主題，主題再扇出給所有訂閱者。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[AWS 5 CloudWatch，看指標、收 Log、設警報]]
- 下一篇：[[AWS 7 CloudTrail，查誰在什麼時候改了什麼]]
- 回到目錄：[[1 觀念筆記/4 AWS/index|AWS]]

## 相關筆記

- [[AWS 1 全景架構圖和常用服務]]：SNS 在 AWS 全景圖裡的位置
- [[雲端 5 AWS 課堂白板圖解]]：老師的 AWS 白板
%% AI 管理區：結束 %%
