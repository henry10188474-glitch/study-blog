---
title: 雲端、DevOps 和容器
date: 2026-12-31
description: "雲端服務模式、監控、DevOps 全流程、Git、Docker 和 Kubernetes 的演練"
aliases:
  - "3 小遊戲/4 雲端、DevOps 和容器/index"
  - "3 小遊戲/4 雲端、DevOps 和容器"
---

> [!note] 這個資料夾放什麼
> 雲端服務模式、監控、DevOps 全流程、Git、Docker 和 Kubernetes 的演練。一個遊戲一頁，每頁最上面都有連到它考的那篇筆記。

## 建議的玩法順序

```mermaid
flowchart TB
  subgraph R0[" "]
    direction LR
    n0["1 雲端服務模式"]:::a
    n1["2 監控三種資料"]:::a
    n2["3 雲端與 DevOps 全流程"]:::a
    n3["4 Git 分支和 PR"]:::a
    n0 --> n1 --> n2 --> n3
  end
  subgraph R1[" "]
    direction LR
    n4["5 容器除錯偵探"]:::a
    n5["6 Kubernetes 物件"]:::a
    n4 --> n5
  end
  n3 --> n4
  style R0 fill:none,stroke:none
  style R1 fill:none,stroke:none
  classDef a fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
  classDef f fill:#fef3c7,stroke:#d97706,color:#78350f
```

## 遊戲列表

| 遊戲 | 玩什麼 | |
|---|---|---|
| [[1 雲端服務模式]] | 💼 你是幫公司評估上雲的顧問：把服務分成 IaaS、PaaS、SaaS，判斷出事誰負責…… | 🎮 |
| [[2 監控三種資料]] | 📟 這週輪到你 on-call：複習告警狀態、把問題分到指標、日誌、追蹤，再半夜告警快問快答 | 🎮 |
| [[3 雲端與 DevOps 全流程]] | 🚀 你是剛加入 DevOps 團隊的新人：走一遍八段流程、翻牌把工具和工作配對…… | 🎮 |
| [[4 Git 分支和 PR]] | 👩‍💻 你是小組部落格的組長：示範一次 PR、翻牌做指令小抄，再幫組員解決各種求救 | 🎮 |
| [[5 容器除錯偵探]] | 🕵️ 同事的容器一個接一個出狀況：網站打不開、檢查服務一直印 000、建置要等好幾分鐘…… | 🎮 |
| [[6 Kubernetes 物件]] | ☸️ 你是叢集維運新手：追蹤 Pod 怎麼生出來、把元件拖到控制平面或工作節點…… | 🎮 |

> [!tip] 怎麼看這張表
> 🎬 有互動動畫，🎮 有演練遊戲（在演練場）。每篇文章都是同一個順序：開頭「這篇在做什麼」→ 一、二、三的內文 → 本章重點 → 系列導覽和相關筆記。

