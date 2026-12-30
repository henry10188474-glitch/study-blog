---
title: PostgreSQL 4-1 找出查詢慢在哪，用索引和數字證明變快了
date: 2026-12-28
tags:
  - 實作
  - 資料庫/PostgreSQL
description: "放進 100 萬筆評論，用 EXPLAIN ANALYZE 找出查詢慢的原因，加上索引後再壓測一次，平均等待從 1,658 毫秒降到 0.958 毫秒（動作 19～24）"
aliases:
  - "PostgreSQL實作/PostgreSQL 4-1 找出查詢慢在哪，用索引和數字證明變快了"
  - "資料庫/PostgreSQL實作/PostgreSQL 4-1 找出查詢慢在哪，用索引和數字證明變快了"
draft: false
---

> [!abstract] 這篇在做什麼
> 評論越來越多，網頁打開越來越慢。這篇先量出現在有多慢、找出慢在哪裡，加上索引，再用一樣的條件量一次，拿數字比較前後差多少。對照 PostgreSQL 講義的 4-1。

## 一、先看結果

| 比較項目 | 加索引前 | 加索引後 |
|---|---|---|
| 查一次的時間 | 266 毫秒 | 0.059 毫秒 |
| 10 人同時查，平均每次等待 | 1,658 毫秒 | 0.958 毫秒 |
| 10 人同時查，每秒完成 | 6 次 | 10,436 次 |
| 資料庫怎麼找資料 | 整張表讀完 | 用索引直接找到 |

機器沒有換，只加了一個索引。

## 二、放進 100 萬筆評論（動作 19）

只有幾筆資料，怎麼查都快，看不出問題。

```bash
docker compose exec cxcxc-db psql -U postgres -d reviews -f /seed/seed_reviews.sql
```
→ 進到資料庫容器，執行準備好的 SQL 檔，隨機組出 100 萬筆評論

![[附件/實作/postgresql/4-1-01.jpg]]
*圖 1　顯示 INSERT 0 1000000，花了大約 23 秒*

> [!note] 執行前遇到的狀況
> 一開始出現 `service "cxcxc-db" is not running`，因為資料庫的容器停了。用 `docker compose up -d` 重新開起來，等到 `healthy` 再做就可以，資料都還在。

## 三、看資料庫怎麼找資料（動作 20）

不看就加索引，可能加錯欄位，問題還在。

```sql
EXPLAIN ANALYZE
```
→ 放在查詢最前面，資料庫會真的執行一次，並列出每一步怎麼做、花多久

```sql
WHERE course = 'aws-saa' AND status = '公開'
```
→ 找 aws-saa 課程、已經公開的評論

```sql
ORDER BY created_at DESC
LIMIT 20;
```
→ 從最新的開始排，只拿 20 筆

![[附件/實作/postgresql/4-1-02.jpg]]
*圖 2　查詢和結果的上半段*

![[附件/實作/postgresql/4-1-03.jpg]]
*圖 3　第 13 列是 Parallel Seq Scan，最後一列花了 266 毫秒*

**Seq Scan** 的意思是把整張表從頭讀到尾。只是要 20 則評論，卻讀了 100 萬筆，這就是慢的原因。

## 四、模擬 10 個人同時看（動作 21）

```bash
docker compose exec cxcxc-db pgbench -n -U postgres -c 10 -j 2 -T 10 \
  -f /bench/latest20.sql reviews
```
→ 用 `pgbench` 壓測，`-c 10` 是 10 個連線，`-T 10` 是跑 10 秒，`-f` 是要執行的查詢

![[附件/實作/postgresql/4-1-04.jpg]]
*圖 4　平均等待 1,658 毫秒，每秒只完成 6 次*

一個人查只要 266 毫秒，10 個人同時查就要等 1.6 秒，因為每個人都要讀整張表，互相搶資源。

## 五、加上索引（動作 22）

```sql
CREATE INDEX reviews_course_created_idx
ON reviews (course, created_at);
```
→ 用課程和時間兩個欄位建索引，課程放前面

![[附件/實作/postgresql/4-1-05.jpg]]
*圖 5　花了 2.27 秒建好*

索引像書後面的目錄，先照課程分好，再照時間排好，資料庫就能直接翻到那門課最新的評論。

## 六、再量一次，比較前後（動作 23）

同一個查詢、一樣的人數、一樣的時間，前後才能比。

![[附件/實作/postgresql/4-1-06.jpg]]
*圖 6　變成 Index Scan Backward，只花 0.059 毫秒*

**Index Scan Backward** 是從索引的最後面往回找。因為要的是最新的評論，從後面開始拿 20 筆就夠了。

![[附件/實作/postgresql/4-1-08.jpg]]
*圖 7　平均等待 0.958 毫秒，每秒完成 10,436 次*

> [!tip] 比較速度要看哪個數字
> 看 `EXPLAIN ANALYZE` 的 Execution Time 或 `pgbench` 的結果。pgAdmin 顯示的時間包含網路來回，不能拿來比。

## 七、關鍵字搜尋沒有用到索引（動作 24）

```sql
WHERE content LIKE '%架構圖%';
```
→ 找內容裡面有「架構圖」三個字的評論

![[附件/實作/postgresql/4-1-09.jpg]]
*圖 8　又變回 Seq Scan，花了 390 毫秒*

索引建在課程和時間上，這次找的是內容中間的字，所以幫不上忙，又要把整張表讀完。

## 本章重點

- 網頁變慢，先看查詢是怎麼做的，不用急著花錢換大台的機器。

- 先量再改，改完用一樣的條件再量一次，才說得出快了多少。

- 有索引不代表每個查詢都會變快，要看查的欄位有沒有在索引裡。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[PostgreSQL 3-2 只給應用程式需要的權限，資料表刪不掉]]
- 下一篇：[[PostgreSQL 4-2 索引的代價，加索引時網站也不用暫停]]
- 回到目錄：[[2 實作紀錄/6 資料庫/PostgreSQL實作/index|PostgreSQL 實作]]

## 相關筆記

- [[雲端 10 資料庫課堂白板圖解，用 Compose 架 PostgreSQL 和 SQL 的 CRUD]]：老師白板上的 SQL 基本操作
- [[監控 3-2 流量暴增，第一時間發現]]：流量變大時怎麼提早發現
%% AI 管理區：結束 %%
