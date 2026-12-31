---
title: PostgreSQL 實作
date: 2026-12-28
description: "在 Codespaces 用 Docker Compose 開 PostgreSQL，練習資料庫維運的實作紀錄"
aliases:
  - "資料庫/PostgreSQL實作/index"
---

> [!note] 這個資料夾放什麼
> 照 PostgreSQL 講義，在 GitHub Codespaces 裡開一座資料庫，再練習權限、索引、備份還原、找出卡住的原因和停機告警。照節次順序看，做完一節放一篇。
>
> 想先看懂 SQL，可以看 [[資料庫 1 課堂白板圖解，用 Compose 架 PostgreSQL 和 SQL 的 CRUD|資料庫課堂白板圖解]]的 03，有動畫和演練。

## 閱讀順序

```mermaid
flowchart TB
  subgraph R0[" "]
    direction LR
    n0["PostgreSQL 1-1<br/>開好第一座資料庫"]:::a
    n1["PostgreSQL 2-1<br/>用 pgAdmin 確認連線"]:::a
    n2["PostgreSQL 3-1<br/>改錯資料能反悔"]:::a
    n3["PostgreSQL 3-2<br/>只給應用程式需要的權限"]:::a
    n0 --> n1 --> n2 --> n3
  end
  subgraph R1[" "]
    direction LR
    n4["PostgreSQL 4-1<br/>找出查詢慢在哪"]:::a
    n5["PostgreSQL 4-2<br/>索引的代價"]:::a
    n4 --> n5
  end
  n3 --> n4
  style R0 fill:none,stroke:none
  style R1 fill:none,stroke:none
  classDef a fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
  classDef f fill:#fef3c7,stroke:#d97706,color:#78350f
```

## 文章列表

| 文章 | 重點 | 動畫／演練 |
|---|---|---|
| [[PostgreSQL 1-1 開好第一座資料庫，把資料留在容器外面]] | 在 Codespaces 用 Docker Compose 開 PostgreSQL 18.…… | — |
| [[PostgreSQL 2-1 用 pgAdmin 確認連線，交出別人連得上的資訊]] | 在 compose 加上 pgAdmin，從另一個容器連進資料庫，用第一個查詢確認連對地方…… | — |
| [[PostgreSQL 3-1 改錯資料能反悔，容器重建資料還在]] | 建立有規則的評論表，練習新增、查詢、修改，用交易把刪錯的資料救回來…… | — |
| [[PostgreSQL 3-2 只給應用程式需要的權限，資料表刪不掉]] | 替應用程式開一個專用帳號，只給查詢、新增、修改，再親自試一次刪表會不會被擋…… | — |
| [[PostgreSQL 4-1 找出查詢慢在哪，用索引和數字證明變快了]] | 放進 100 萬筆評論，用 EXPLAIN ANALYZE 找出查詢慢的原因…… | — |
| [[PostgreSQL 4-2 索引的代價，加索引時網站也不用暫停]] | 看索引占多少空間、讓寫入慢多少，比較一般 CREATE INDEX 和 CONCURRENT…… | — |

> [!tip] 怎麼看這張表
> 🎬 有互動動畫，🎮 有演練遊戲（在演練場）。每篇文章都是同一個順序：開頭「這篇在做什麼」→ 一、二、三的內文 → 本章重點 → 系列導覽和相關筆記。

## 跟其他分類的關係

| 想看什麼 | 去哪裡 |
|---|---|
| 搬到 AWS 代管之後 | [[2 實作紀錄/6 資料庫/RDS實作/index\|RDS 實作]] |
| 兩種做法比一比 | [[資料庫 2 自己架 PostgreSQL 和 RDS 的差異]] |
| SQL 的白板圖解 | [[資料庫 1 課堂白板圖解，用 Compose 架 PostgreSQL 和 SQL 的 CRUD]] |
