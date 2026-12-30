---
title: RDS 4-1 找出拖慢網頁的查詢，用索引和數字證明變快
date: 2026-12-30
tags:
  - 實作
  - 雲端/RDS
description: "用 pgbench 量出平均等 16 秒，在 Database Insights 找到最花時間的查詢，加索引後降到 1.588 毫秒（動作 1～4）"
draft: false
---

> [!abstract] 這篇在做什麼
> 網頁變慢的時候，不要先急著加大規格。這次先量出有多慢，找出是哪個查詢造成的，加上索引之後再量一次。對照 Amazon RDS 講義的 4-1。

## 一、這篇的流程

```mermaid
flowchart TB
  a["壓測：10 個人看評論<br/>平均等 16057 毫秒"]:::bad --> b["Database Insights<br/>找到最花時間的查詢"]:::step
  b --> c["CREATE INDEX CONCURRENTLY<br/>課程 + 時間"]:::step
  c --> d["同樣的壓測再跑一次<br/>平均等 1.588 毫秒"]:::ok
  classDef step fill:#fef3c7,stroke:#d97706,color:#451a03
  classDef db fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef ok fill:#dbeafe,stroke:#2563eb,color:#172554
  classDef bad fill:#fee2e2,stroke:#dc2626,color:#450a0a
```

## 二、先量現在有多慢（動作 1）

```bash
bench() {
  pgbench -n -c 10 -j 2 -T 120 -f ~/cxcxc-rds-lab/bench/latest20.sql
}
bench
```

> [!abstract]- 指令逐行說明（點開看）
> - `bench()`：把整串指令取個名字，之後打 `bench` 就好。
>
> - `-c 10`：模擬 10 個人同時看。
>
> - `-T 120`：跑 120 秒。
>
> - `-f latest20.sql`：每個人做的事，就是查某個課程最新的 20 筆評論。

把壓測指令存成 bench，模擬 10 個人同時看最新評論，跑 2 分鐘。平均等待 16057 毫秒，大約 16 秒，每秒只處理 0.62 次（圖 1）。

![[附件/實作/rds/4-1-01.jpg]]
*圖 1　加索引前，平均等 16 秒*

## 三、找出最花時間的查詢（動作 2）

到「監控」分頁，按「在 Database Insights 中檢視」（圖 2），時間選 5 分鐘。

![[附件/實作/rds/4-1-02.jpg]]
*圖 2　從「監控」分頁進去*

虛線是這台機器能處理的上限，也就是 2 個 vCPU。壓測的時候負載衝到十幾，超過虛線很多（圖 3）。

![[附件/實作/rds/4-1-03.jpg]]
*圖 3　壓測的時候，負載超過虛線*

往下看「熱門 SQL」，負載最高的是查最新評論的那一條，照課程找資料，再照時間排序（圖 4）。

![[附件/實作/rds/4-1-04.jpg]]
*圖 4　「熱門 SQL」的第一條*

## 四、加上索引（動作 3）

```bash
time psql -c "CREATE INDEX CONCURRENTLY reviews_course_created_idx ON reviews (course, created_at);"
psql -c "ANALYZE reviews;"
```

> [!abstract]- 指令逐行說明（點開看）
> - `CONCURRENTLY`：建索引的時候，網站還是可以寫評論。
>
> - `(course, created_at)`：照課程找、再照時間排，跟網頁的查詢一樣。

第一次把建索引和 ANALYZE 接成同一行，第二個 psql 被當成資料庫名稱，出現 database "psql" does not exist，兩個都沒有做到。當時沒有發現，再壓測一次還是 16 秒（圖 5）。

![[附件/實作/rds/4-1-05.jpg]]
*圖 5　第一次沒有建成功，壓測結果沒有變快*

分成兩行重做，出現 CREATE INDEX 和 ANALYZE，27.6 秒建好（圖 6 上面）。加上 CONCURRENTLY，建的時候網站還是可以寫評論。

![[附件/實作/rds/4-1-06.jpg]]
*圖 6　索引建好，再壓測一次*

## 五、再量一次，拿數字比較（動作 4）

用一樣的壓測再跑一次，平均等待變成 1.588 毫秒，每秒處理 6298 次（圖 6 下面）。機器規格沒有換，速度差了大約一萬倍。

| 項目 | 加索引前 | 加索引後 |
|---|---|---|
| 平均等待 | 16057 毫秒 | 1.588 毫秒 |
| 每秒處理次數 | 0.62 次 | 6298 次 |
| 2 分鐘完成 | 79 次 | 746136 次 |

回到 Database Insights，剛開始有衝到 10，之後大多在虛線以下（圖 7）。

![[附件/實作/rds/4-1-07.jpg]]
*圖 7　加索引後，負載大多在虛線以下*

## 本章重點

- 索引就像書的目錄，沒有索引就要把 100 萬筆從頭看一遍。

- 先找出是哪個查詢慢，再決定怎麼改，不一定要花錢加大規格。

- 改之前和改之後要用一樣的方式量，數字才能比較。

- 指令要看到成功的訊息才往下做。第一次就是沒有注意到錯誤，多跑了一次壓測。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[RDS 3-2 用 IAM 短效憑證連資料庫，網站不用存密碼]]
- 下一篇：[[RDS 4-2 評論送不出去，找出是誰鎖住資料]]
- 回到目錄：[[2 實作紀錄/6 資料庫/RDS實作/index|RDS 實作]]

## 相關筆記

- [[PostgreSQL 4-1 找出查詢慢在哪，用索引和數字證明變快了]]：自己架那邊是用 `EXPLAIN ANALYZE` 找
- [[PostgreSQL 4-2 索引的代價，加索引時網站也不用暫停]]：索引不是越多越好
%% AI 管理區：結束 %%
