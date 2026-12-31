---
title: 資料庫
date: 2026-12-30
description: "資料庫的觀念：老師的資料庫白板（Compose 架 PostgreSQL、SQL 的 CRUD 和交易、RDS），以及自己架和 RDS 代管的差異；實作放在實作紀錄的資料庫"
aliases:
  - "1 觀念筆記/8 資料庫/index"
  - "1 觀念筆記/8 資料庫"
  - "資料庫/index"
---

> [!note] 這個資料夾放什麼
> 資料庫的觀念整理：先看老師的資料庫白板，懂 SQL 和 RDS 在做什麼，再看自己架和交給 RDS 代管差在哪。動手做的紀錄（PostgreSQL 實作、RDS 實作 1-1～8-1）放在 [[2 實作紀錄/6 資料庫/index|實作紀錄的資料庫]]；RDS 在整個 AWS 裡的位置，看 [[AWS 1 全景架構圖和常用服務|AWS 全景架構圖]]，點 RDS 會串出它的每一個功能和對應的實作。

## 閱讀順序

```mermaid
flowchart LR
  n0["資料庫 1<br/>課堂白板圖解"]:::a
  n1["資料庫 2<br/>自己架 PostgreSQL …"]:::a
  n2["資料庫 3<br/>RDS 課堂白板圖解"]:::a
  n0 --> n1 --> n2
  classDef a fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
  classDef f fill:#fef3c7,stroke:#d97706,color:#78350f
```

## 文章列表

| 文章 | 重點 | 動畫／演練 |
|---|---|---|
| [[資料庫 1 課堂白板圖解，用 Compose 架 PostgreSQL 和 SQL 的 CRUD]] | 把資料庫課的 6 張白板整理成 4 個主題…… | 🎬🎮 |
| [[資料庫 2 自己架 PostgreSQL 和 RDS 的差異]] | SQL 是語言、RDS 是服務；比較用 Docker 自己架 PostgreSQL 和交給 …… | 🎮 |
| [[資料庫 3 RDS 課堂白板圖解，建好之後要顧的六件事]] | 把 RDS 課的白板整理成六條分支：搭建（選資料庫引擎）…… | 🎬🎮 |

> [!tip] 怎麼看這張表
> 🎬 有互動動畫，🎮 有演練遊戲（在演練場）。每篇文章都是同一個順序：開頭「這篇在整理什麼」→ 一、二、三的內文 → 本章重點 → 系列導覽和相關筆記。

## 跟其他分類的關係

| 想看什麼 | 去哪裡 |
|---|---|
| 動手做：自己架 PostgreSQL | [[2 實作紀錄/6 資料庫/PostgreSQL實作/index\|PostgreSQL 實作]] |
| 動手做：RDS 1-1～8-1 | [[2 實作紀錄/6 資料庫/RDS實作/index\|RDS 實作]] |
| RDS 在 AWS 全景圖裡的位置，點了串出每個功能 | [[AWS 1 全景架構圖和常用服務]] |
| RDS 放在私有子網路的原理 | [[1 觀念筆記/4 AWS/1 VPC/index\|VPC 網路]] |
| 用 compose 開容器 | [[2 實作紀錄/2 容器實作/index\|容器實作]] |
