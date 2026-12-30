---
title: PostgreSQL 4-2 索引的代價，加索引時網站也不用暫停
date: 2026-12-28
tags:
  - 實作
  - 資料庫/PostgreSQL
description: "看索引占多少空間、讓寫入慢多少，比較一般 CREATE INDEX 和 CONCURRENTLY 對寫入的影響，再找出沒人用的索引刪掉（動作 25～29）"
aliases:
  - "PostgreSQL實作/PostgreSQL 4-2 索引的代價，加索引時網站也不用暫停"
  - "資料庫/PostgreSQL實作/PostgreSQL 4-2 索引的代價，加索引時網站也不用暫停"
draft: false
---

> [!abstract] 這篇在做什麼
> 上一篇加了索引，查詢變快很多，但是索引也有代價。這篇看它占多少空間、讓寫入慢多少，再練習加索引時不影響網站寫入，最後把沒人用的索引刪掉。對照 PostgreSQL 講義的 4-2。

## 一、先看結果

| 測試 | 結果 |
|---|---|
| 索引占的空間 | 資料 189 MB，兩個索引 52 MB |
| 多加四個索引後的寫入速度 | 每秒 4,340 筆降到 3,950 筆，少了大約 9% |
| 一般 `CREATE INDEX` 期間新增一筆評論 | 等了 25 秒 |
| 用 `CONCURRENTLY` 時新增一筆評論 | 342 毫秒 |

## 二、看索引占多少空間（動作 25）

```sql
pg_size_pretty(pg_table_size('reviews'))
```
→ 資料表本身占多少空間，換成看得懂的單位

```sql
pg_size_pretty(pg_indexes_size('reviews'))
```
→ 這張表的所有索引一共占多少空間

![[附件/實作/postgresql/4-2-01.jpg]]
*圖 1　資料 189 MB，索引 52 MB*

空間會影響費用，也會影響備份和還原的時間。

## 三、多加四個索引，看寫入慢多少（動作 26）

先量現在的寫入速度：

```bash
docker compose exec cxcxc-db pgbench -n -U postgres -c 10 -j 2 -T 10 \
  -f /bench/insert.sql reviews
```
→ 用 10 個連線同時寫入評論，跑 10 秒

![[附件/實作/postgresql/4-2-02.jpg]]
*圖 2　每秒寫入 4,340 筆*

再多加四個索引，用一樣的條件量一次：

![[附件/實作/postgresql/4-2-03.jpg]]
*圖 3　替留言者、狀態、來源、時間各建一個索引*

![[附件/實作/postgresql/4-2-04.jpg]]
*圖 4　每秒寫入剩 3,950 筆*

每寫一筆評論，所有索引都要跟著更新一次，所以索引越多，寫入越慢。

壓測寫進來的評論用不到了，把它們清掉：

```sql
DELETE FROM reviews WHERE reviewer = 'student-bench';
```
→ 只刪壓測產生的評論。沒有寫 `WHERE` 的話，100 萬筆會全部刪掉

![[附件/實作/postgresql/4-2-05.jpg]]
*圖 5　刪掉 82,824 筆*

> [!tip] 怎麼知道沒有刪錯
> 兩次壓測各寫入 43,371 筆和 39,453 筆，加起來剛好是 82,824 筆，跟刪掉的數量一樣。

## 四、用一般方式加索引，寫入會卡住（動作 27）

開兩個視窗，`postgres` 建索引，`cxcxc_app` 馬上新增一筆評論。

```sql
CREATE INDEX reviews_content_idx ON reviews (content);
```
→ 用一般的方式，替評論內容建索引

![[附件/實作/postgresql/4-2-07.jpg]]
*圖 6　建索引花了 27.2 秒*

![[附件/實作/postgresql/4-2-06.jpg]]
*圖 7　只新增一筆評論，卻等了 25 秒*

一般的 `CREATE INDEX` 在建立期間，不讓別人寫入這張表。如果是正式的網站，這 25 秒使用者都送不出評論。

## 五、改用 CONCURRENTLY，寫入不用等（動作 28）

```sql
DROP INDEX reviews_content_idx;
```
→ 先把剛才的索引刪掉

```sql
CREATE INDEX CONCURRENTLY reviews_content_idx ON reviews (content);
```
→ 分幾次把索引建起來，期間別人可以繼續寫入

![[附件/實作/postgresql/4-2-09.jpg]]
*圖 8　建索引花了 25.9 秒*

![[附件/實作/postgresql/4-2-10.jpg]]
*圖 9　新增評論只花 342 毫秒*

> [!warning] 使用 CONCURRENTLY 要注意
> 它不能跟別的指令放在同一批執行，所以 `DROP INDEX` 要分開先做。中途取消的話，會留下一個不能用的索引，要先刪掉再重建。

## 六、找出沒人用的索引，刪掉（動作 29）

```sql
SELECT indexrelname, idx_scan,
       pg_size_pretty(pg_relation_size(indexrelid)) AS size
FROM pg_stat_user_indexes
WHERE relname = 'reviews'
ORDER BY idx_scan;
```
→ 列出 `reviews` 表的每個索引，被用過幾次、占多少空間，從最少用的開始排

![[附件/實作/postgresql/4-2-11.jpg]]
*圖 10　idx_scan 是被用過的次數*

- `reviews_course_created_idx` 用了 202,282 次，是上一篇加的索引，要留著。

- `reviews_reviewer_idx` 用過 1 次，就是剛才清壓測評論的時候。

- `reviews_pkey` 是 0 次，但它是**主鍵**，負責保證編號不重複，不能刪。

- 其他四個都是 0 次，沒有人用。

![[附件/實作/postgresql/4-2-12.jpg]]
*圖 11　刪掉用不到的五個索引*

## 本章重點

- 索引是拿空間和寫入速度，去換查詢速度，不是越多越好。

- 網站上線後要加索引，要用 `CONCURRENTLY`，不然使用者會送不出資料。

- 正式環境要觀察夠久再刪索引，因為有些查詢一個月才跑一次，例如月報表。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[PostgreSQL 4-1 找出查詢慢在哪，用索引和數字證明變快了]]
- 回到目錄：[[2 實作紀錄/6 資料庫/PostgreSQL實作/index|PostgreSQL 實作]]

## 相關筆記

- [[PostgreSQL 3-2 只給應用程式需要的權限，資料表刪不掉]]：這篇用到的 cxcxc_app 帳號是在這裡建的
%% AI 管理區：結束 %%
