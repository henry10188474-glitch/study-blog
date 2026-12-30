---
title: 資料庫（SQL 和 RDS）
date: 2026-12-30
description: "資料庫的實作：用 Docker 自己架 PostgreSQL、搬上 AWS RDS，以及兩者的差異（白板觀念在觀念筆記的雲端 10）"
aliases:
  - "資料庫/index"
---

> [!note] 這個資料夾放什麼
> 資料庫的實作都在這裡：**自己架**的 PostgreSQL、**AWS 代管**的 RDS，還有兩種做法比一比。觀念的部分（老師的資料庫白板）放在觀念筆記的雲端與 DevOps，建議先看。

## 閱讀順序

```mermaid
flowchart LR
  n0["PostgreSQL 實作<br/>6 篇"]:::f
  n1["RDS 實作<br/>14 篇"]:::f
  n2["自己架 PostgreSQL 和 …"]:::a
  n0 --> n1 --> n2
  classDef a fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
  classDef f fill:#fef3c7,stroke:#d97706,color:#78350f
```

## 文章列表

| 文章 | 重點 | 動畫／小遊戲 |
|---|---|---|
| 📁 [[2 實作紀錄/6 資料庫/PostgreSQL實作/index\|PostgreSQL 實作]] | 在 Codespaces 用 Docker Compose 開 PostgreSQL，練習資料庫維運的實作紀錄（6 篇） | — |
| 📁 [[2 實作紀錄/6 資料庫/RDS實作/index\|RDS 實作]] | 把課程評論的資料庫搬上 Amazon RDS 的實作紀錄（14 篇） | 🎬🎮 |
| [[自己架 PostgreSQL 和 RDS 的差異]] | SQL 是語言、RDS 是服務；比較用 Docker 自己架 PostgreSQL 和交給 …… | — |

> [!tip] 怎麼看這張表
> 🎬 有互動動畫，🎮 有小遊戲。每篇文章都是同一個順序：開頭「這篇在做什麼」→ 一、二、三的內文 → 本章重點 → 系列導覽和相關筆記。

## 跟其他分類的關係

| 想看什麼 | 去哪裡 |
|---|---|
| SQL 和資料庫的白板圖解 | [[雲端 10 資料庫課堂白板圖解，用 Compose 架 PostgreSQL 和 SQL 的 CRUD]] |
| 用 compose 開容器 | [[2 實作紀錄/2 容器實作/index\|容器實作]] |
| 資料庫放在 VPC 的哪裡 | [[1 觀念筆記/4 VPC/index\|VPC 網路]] |
| 監控的觀念 | [[雲端 3 監控的三種資料，指標、日誌、追蹤]] |
