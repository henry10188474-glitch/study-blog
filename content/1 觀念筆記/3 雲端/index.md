---
title: 雲端與 DevOps
date: 2026-12-18
description: "雲端服務、DevOps 和監控的觀念筆記，白板圖解、全流程圖，以及動手做時查的指令速查"
aliases:
  - "雲端/index"
  - "指令速查/index"
---

> [!note] 這個資料夾放什麼
> 雲端和 DevOps 的筆記，分成三組：
>
> - **觀念整理**：雲端的服務模式、監控的三種資料、DevOps（AWS 各服務改到 [[1 觀念筆記/4 AWS/index|AWS]] 分類）
> - **白板圖解**：老師的 DevOps、AWS 白板改畫成流程圖，再加上把它們串成一條路的全流程圖
> - **指令速查**：白板圖解裡出現的 AWS、Git、Docker、GitHub Actions 指令

## 閱讀順序

```mermaid
flowchart LR
  n0["雲端觀念<br/>3 篇"]:::f
  n1["白板圖解<br/>3 篇"]:::f
  n2["指令速查<br/>2 篇"]:::f
  n0 --> n1 --> n2
  classDef a fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
  classDef f fill:#fef3c7,stroke:#d97706,color:#78350f
```

## 文章列表

| 文章 | 重點 | 動畫／演練 |
|---|---|---|
| 📁 [[1 觀念筆記/3 雲端/1 觀念整理/index\|雲端觀念]] | 雲端服務、DevOps、監控的觀念（3 篇） | 🎬🎮 |
| 📁 [[1 觀念筆記/3 雲端/2 白板圖解/index\|白板圖解]] | 老師的 DevOps、AWS 白板改畫成流程圖，以及把它們串起來的全流程圖（3 篇） | 🎬🎮 |
| 📁 [[1 觀念筆記/3 雲端/3 指令速查/index\|指令速查]] | 白板圖解裡出現的 AWS、Git、Docker、GitHub Actions 指令，動手做的時候查（2 篇） | — |

> [!tip] 怎麼看這張表
> 🎬 有互動動畫，🎮 有演練遊戲（在演練場）。每篇文章都是同一個順序：開頭「這篇在整理什麼」→ 一、二、三的內文 → 本章重點 → 系列導覽和相關筆記。

## 跟其他分類的關係

| 想看什麼 | 去哪裡 |
|---|---|
| 每個 AWS 服務單獨一篇，有動畫和演練 | [[1 觀念筆記/4 AWS/index\|AWS]] |
| 照講義把網站搬上 AWS | [[2 實作紀錄/4 AWS實作/index\|AWS 實作]] |
| 用範本建 AWS 資源 | [[2 實作紀錄/5 CloudFormation實作/index\|CloudFormation 實作]] |
| 監控的實際操作 | [[2 實作紀錄/3 監控實作/index\|監控實作]] |
| 資料庫的實作 | [[2 實作紀錄/6 資料庫/index\|資料庫]] |
