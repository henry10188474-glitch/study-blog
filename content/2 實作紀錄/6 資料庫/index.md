---
title: 資料庫（SQL 和 RDS）
date: 2026-12-30
description: "資料庫的實作：用 Docker 自己架 PostgreSQL、搬上 AWS RDS，以及兩者的差異（白板觀念在觀念筆記的雲端 10）"
aliases:
  - "資料庫/index"
---

> [!note] 這個資料夾放什麼
> 資料庫的實作都在這裡：**自己架**的 PostgreSQL、**AWS 代管**的 RDS，還有兩種做法比一比。觀念的部分（老師的資料庫白板）放在觀念筆記的雲端與 DevOps，建議先看。

## 建議的閱讀順序

```mermaid
flowchart TB
  s1["① 觀念<br/>資料庫課堂白板圖解<br/>Compose 架資料庫、SQL 的 CRUD"]:::local --> s2["② 自己架<br/>PostgreSQL 實作 1-1～4-2<br/>連線、交易、權限、索引"]:::db
  s2 --> s3["③ 比一比<br/>自己架 PostgreSQL 和 RDS 的差異"]:::step
  s3 --> s4["④ AWS 代管<br/>RDS 實作 1-1～8-1<br/>同樣的事搬上雲端再做一次"]:::db
  classDef local fill:#dbeafe,stroke:#2563eb,color:#172554
  classDef db fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef step fill:#fef3c7,stroke:#d97706,color:#451a03
```

## ① 觀念（在觀念筆記）

- [[雲端 10 資料庫課堂白板圖解，用 Compose 架 PostgreSQL 和 SQL 的 CRUD]]：老師的 6 張白板：Compose 架 PostgreSQL、pgAdmin 連線、SQL 的建表和 CRUD、交易，以及 RDS 的七個分支

## ② 自己架：PostgreSQL 實作

在 Codespaces 用 Docker Compose 開 PostgreSQL，所有事情自己來。目錄：[[2 實作紀錄/6 資料庫/PostgreSQL實作/index|PostgreSQL 實作]]

## ③ 差異

- [[自己架 PostgreSQL 和 RDS 的差異]]：SQL 是語言、RDS 是服務；哪些一樣、哪些不一樣、誰要負責什麼

## ④ AWS 代管：RDS 實作

把同一份課程評論資料庫搬上 Amazon RDS，機器和備份交給 AWS。目錄：[[2 實作紀錄/6 資料庫/RDS實作/index|RDS 實作]]，建議先看 [[RDS 實作總覽，從建立到清理的完整流程|總覽]]，有動畫和小遊戲
