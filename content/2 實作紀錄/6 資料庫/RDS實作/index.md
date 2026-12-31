---
title: RDS 實作
date: 2026-12-28
description: "把課程評論的資料庫搬上 Amazon RDS 的實作紀錄"
aliases:
  - "資料庫/RDS實作/index"
---

> [!note] 這個資料夾放什麼
> 照 Amazon RDS 講義，把 100 萬筆課程評論搬上 AWS 代管的資料庫，再練習權限、找出變慢的原因、救回誤刪的資料和最後的清理。照節次順序看，做完一節放一篇。
>
> 1-1 到 8-1 都做完了，建議先看 [[RDS 實作總覽，從建立到清理的完整流程]]，裡面有動畫和演練。

## 閱讀順序

```mermaid
flowchart TB
  subgraph R0[" "]
    direction LR
    n0["RDS 實作總覽"]:::a
    n1["RDS 1-1<br/>用 CloudFormatio…"]:::a
    n2["RDS 1-2<br/>開一座外人連不進來的資料庫"]:::a
    n3["RDS 2-1<br/>管理密碼交給 Secrets …"]:::a
    n0 --> n1 --> n2 --> n3
  end
  subgraph R1[" "]
    direction LR
    n4["RDS 2-2<br/>把 100 萬筆評論搬上 RDS"]:::a
    n5["RDS 3-1<br/>網站帳號只能新增和修改"]:::a
    n6["RDS 3-2<br/>用 IAM 短效憑證連資料庫"]:::a
    n7["RDS 4-1<br/>找出拖慢網頁的查詢"]:::a
    n4 --> n5 --> n6 --> n7
  end
  subgraph R2[" "]
    direction LR
    n8["RDS 4-2<br/>評論送不出去"]:::a
    n9["RDS 5-1<br/>整張表被誤刪"]:::a
    n10["RDS 5-2<br/>交換資料庫名稱"]:::a
    n11["RDS 6-1<br/>三種忙法看三個指標"]:::a
    n8 --> n9 --> n10 --> n11
  end
  subgraph R3[" "]
    direction LR
    n12["RDS 7-1<br/>用唯讀複本分擔看評論的流量"]:::a
    n13["RDS 8-1<br/>留最終快照"]:::a
    n12 --> n13
  end
  n3 --> n4
  n7 --> n8
  n11 --> n12
  style R0 fill:none,stroke:none
  style R1 fill:none,stroke:none
  style R2 fill:none,stroke:none
  style R3 fill:none,stroke:none
  classDef a fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
  classDef f fill:#fef3c7,stroke:#d97706,color:#78350f
```

## 文章列表

| 文章 | 重點 | 動畫／演練 |
|---|---|---|
| [[RDS 實作總覽，從建立到清理的完整流程]] | RDS 實作 1-1 到 8-1 的總覽：建環境、建 RDS、搬資料、管權限、找慢查詢…… | 🎬🎮 |
| [[RDS 1-1 用 CloudFormation 備好放資料庫的雲端環境]] | 下載範本、確認在雪梨區，用 CloudFormation 建立 cxcxc-rds-lab …… | — |
| [[RDS 1-2 開一座外人連不進來的資料庫]] | 建安全群組和子網路群組，在私有子網路開一台 RDS PostgreSQL 18.7…… | — |
| [[RDS 2-1 管理密碼交給 Secrets Manager，不再到處傳]] | 看管理密碼放在 Secrets Manager 哪裡、多久輪換一次…… | — |
| [[RDS 2-2 把 100 萬筆評論搬上 RDS，用數字核對]] | 用 pg_restore 把 100 萬筆評論還原到 RDS，跑 ANALYZE…… | — |
| [[RDS 3-1 網站帳號只能新增和修改，刪不掉整張表]] | 替網站另外開 cxcxc_app 帳號，只給 SELECT、INSERT、UPDATE…… | — |
| [[RDS 3-2 用 IAM 短效憑證連資料庫，網站不用存密碼]] | 打開 RDS 的 IAM 驗證，讓主機用自己的身分換 15 分鐘的短效憑證登入…… | — |
| [[RDS 4-1 找出拖慢網頁的查詢，用索引和數字證明變快]] | 用 pgbench 量出平均等 16 秒…… | — |
| [[RDS 4-2 評論送不出去，找出是誰鎖住資料]] | 做出交易沒結束的情況，用 Database Insights 和 SQL 找出擋住別人的連線…… | — |
| [[RDS 5-1 整張表被誤刪，還原到刪除前那一刻]] | 模擬評論表被 DROP，用時間點還原做出另一座資料庫，核對 1000004 筆都救回來…… | — |
| [[RDS 5-2 交換資料庫名稱，網站接回救回來的資料]] | 把舊的改名讓開、新的換上原本的名稱，網站連線位址不用改；再更新 IAM 政策的資源 ID…… | — |
| [[RDS 6-1 三種忙法看三個指標，CPU、連線數和剩餘空間]] | 模擬開賣、忘關連線、匯出大表三種情況，看 RDS 監控的 CPU、連線數…… | — |
| [[RDS 7-1 用唯讀複本分擔看評論的流量]] | 建立唯讀複本 cxcxc-reviews-db-replica，確認只能查不能寫…… | — |
| [[RDS 8-1 留最終快照，把收費的資源清乾淨]] | 照順序刪掉複本、資料庫、政策、群組和堆疊，先留最終快照，最後檢查資料庫、快照、備份…… | — |

> [!tip] 怎麼看這張表
> 🎬 有互動動畫，🎮 有演練遊戲（在演練場）。每篇文章都是同一個順序：開頭「這篇在做什麼」→ 一、二、三的內文 → 本章重點 → 系列導覽和相關筆記。

## 跟其他分類的關係

| 想看什麼 | 去哪裡 |
|---|---|
| 白板圖解：RDS 要顧的六件事 | [[資料庫 3 RDS 課堂白板圖解，建好之後要顧的六件事]] |
| 自己架的版本 | [[2 實作紀錄/6 資料庫/PostgreSQL實作/index\|PostgreSQL 實作]] |
| 兩種做法比一比 | [[資料庫 2 自己架 PostgreSQL 和 RDS 的差異]] |
| 資料庫放私有子網路的原理 | [[1 觀念筆記/4 AWS/1 VPC/index\|VPC 網路]] |
| 用範本備環境 | [[2 實作紀錄/5 CloudFormation實作/index\|CloudFormation 實作]] |
