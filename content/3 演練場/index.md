---
title: 演練場
date: 2026-12-31
description: "部落格所有的複習遊戲集中在這裡：網路與 Cisco、AWS、資料庫、雲端 DevOps 和容器，一個遊戲一頁，答錯的題目下次先出"
aliases:
  - "3 小遊戲/index"
  - "3 小遊戲"
---

> [!note] 這個項目放什麼
> 這裡是複習用的演練場，所有遊戲都集中在這裡，不放在文章裡。照主題分成四個資料夾，一個遊戲一頁；每頁最上面都有連到它考的那篇筆記，沒看過觀念可以先回去讀。答錯的題目會記在這台瀏覽器，下次玩會先出。

## 建議的玩法順序

```mermaid
flowchart LR
  n0["網路與 Cisco<br/>10 個"]:::f
  n1["AWS<br/>16 個"]:::f
  n2["資料庫<br/>4 個"]:::f
  n3["雲端、DevOps 和容器<br/>6 個"]:::f
  n0 --> n1 --> n2 --> n3
  classDef a fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
  classDef f fill:#fef3c7,stroke:#d97706,color:#78350f
```

## 遊戲列表

| 遊戲 | 玩什麼 | |
|---|---|---|
| 📁 [[3 演練場/1 網路與 Cisco/index\|網路與 Cisco]] | 網路概論和 Cisco 設備的演練：OSI、TCP/UDP、交換器、VLAN、路由、OSPF、ACL、NAT、IPSec（10 個） | 🎮 |
| 📁 [[3 演練場/2 AWS/index\|AWS]] | AWS 的演練：整體運作的四個複習遊戲，加上 EC2、S3、IAM、VPC、CloudWatch、SNS……（16 個） | 🎮 |
| 📁 [[3 演練場/3 資料庫/index\|資料庫]] | SQL、自己架和 RDS 的差異、RDS 六條分支、RDS 救火的演練（4 個） | 🎮 |
| 📁 [[3 演練場/4 雲端、DevOps 和容器/index\|雲端、DevOps 和容器]] | 雲端服務模式、監控、DevOps 全流程、Git、Docker 和 Kubernetes 的演練（6 個） | 🎮 |

> [!tip] 怎麼看這張表
> 🎬 有互動動畫，🎮 有演練遊戲（在演練場）。每篇文章都是同一個順序：開頭「這篇在做什麼」→ 一、二、三的內文 → 本章重點 → 系列導覽和相關筆記。

## 跟其他分類的關係

| 想看什麼 | 去哪裡 |
|---|---|
| 觀念筆記 | [[1 觀念筆記/index\|觀念筆記]] |
| 實作紀錄 | [[2 實作紀錄/index\|實作紀錄]] |
