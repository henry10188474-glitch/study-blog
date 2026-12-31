---
title: 實作紀錄
date: 2026-12-30
description: "照講義一個動作一個動作做的紀錄，大致照上課順序：Git → Docker → Prometheus → AWS → CloudFormation → 資料庫"
---

> [!note] 這個資料夾放什麼
> 動手做的紀錄，每篇都有截圖和踩過的坑。觀念的說明放在 [[1 觀念筆記/index|觀念筆記]]，實作裡遇到不懂的名詞可以回去查。

## 閱讀順序

```mermaid
flowchart TB
  subgraph R0[" "]
    direction LR
    n0["部落格實作<br/>11 篇"]:::f
    n1["容器實作<br/>13 篇"]:::f
    n2["監控實作<br/>7 篇"]:::f
    n3["AWS 實作<br/>13 篇"]:::f
    n0 --> n1 --> n2 --> n3
  end
  subgraph R1[" "]
    direction LR
    n4["CloudFormation 實作<br/>4 篇"]:::f
    n5["資料庫（SQL 和 RDS）<br/>20 篇"]:::f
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
| 📁 [[2 實作紀錄/1 部落格實作/index\|部落格實作]] | 照講義把部落格一節一節做起來：Git、GitHub、GitHub Actions、branch 和 PR，1-1～6-2（11 篇） | 🎬🎮 |
| 📁 [[2 實作紀錄/2 容器實作/index\|容器實作]] | Docker 容器實作 1-1～5-3，動作 01～50；6-1、6-2 用 Trivy 做上線前資安檢查（13 篇） | 🎬🎮 |
| 📁 [[2 實作紀錄/3 監控實作/index\|監控實作]] | Prometheus 監控實作 1-1～3-2，動作 01～29（7 篇） | 🎬 |
| 📁 [[2 實作紀錄/4 AWS實作/index\|AWS 實作]] | 企業新事業部上雲的 AWS 實作，講義第一～十章（13 篇） | 🎮 |
| 📁 [[2 實作紀錄/5 CloudFormation實作/index\|CloudFormation 實作]] | 用 CloudFormation 範本管理 AWS 資源的實作紀錄（4 篇） | 🎬🎮 |
| 📁 [[2 實作紀錄/6 資料庫/index\|資料庫（SQL 和 RDS）]] | 資料庫的實作：用 Docker 自己架 PostgreSQL、搬上 AWS RDS……（20 篇） | 🎬🎮 |

> [!tip] 怎麼看這張表
> 🎬 有互動動畫，🎮 有演練遊戲（在演練場）。每篇文章都是同一個順序：開頭「這篇在做什麼」→ 一、二、三的內文 → 本章重點 → 系列導覽和相關筆記。

## 跟其他分類的關係

| 想看什麼 | 去哪裡 |
|---|---|
| 觀念的說明 | [[1 觀念筆記/index\|觀念筆記]] |
| 回到首頁 | [[index\|網工班學習歷程]] |
