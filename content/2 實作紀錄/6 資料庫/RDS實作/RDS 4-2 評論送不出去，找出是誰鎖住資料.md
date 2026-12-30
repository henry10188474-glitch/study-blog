---
title: RDS 4-2 評論送不出去，找出是誰鎖住資料
date: 2026-12-30
tags:
  - 實作
  - 雲端/RDS
description: "做出交易沒結束的情況，用 Database Insights 和 SQL 找出擋住別人的連線，再中斷它（動作 1～5）"
draft: false
---

> [!abstract] 這篇在做什麼
> 有人改資料改到一半沒有結束，後面的人想改同一筆，就只能一直等。這次先把這個情況做出來，再找出是誰擋住的。過程中開了三個終端機。對照 Amazon RDS 講義的 4-2。

## 一、這篇的流程

```mermaid
flowchart TB
  a["第一個人：BEGIN、UPDATE<br/>沒有 COMMIT，鎖住第 1 筆"]:::bad --> b["第二個人：改同一筆<br/>一直等"]:::step
  b --> c["Database Insights<br/>Lock:transactionid，只知道有人在等"]:::step
  c --> d["pg_blocking_pids<br/>查出是誰擋住"]:::ok
  d --> e["pg_terminate_backend<br/>中斷源頭，第二個人馬上完成"]:::ok
  classDef step fill:#fef3c7,stroke:#d97706,color:#451a03
  classDef db fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef ok fill:#dbeafe,stroke:#2563eb,color:#172554
  classDef bad fill:#fee2e2,stroke:#dc2626,color:#450a0a
```

## 二、做出改到一半的情況（動作 1）

第一個終端機用管理帳號連進去，輸入 BEGIN 開始一個交易，再改第 1 筆評論的狀態。出現 UPDATE 1，但是沒有輸入 COMMIT，所以還不算完成（圖 1）。提示字元多了一個星號，代表還在交易裡面。

![[附件/實作/rds/4-2-01.jpg]]
*圖 1　改了一筆，但沒有結束交易*

## 三、看另一個人被卡住（動作 2）

第二個終端機也要改同一筆，送出之後畫面就停住了，沒有出現 UPDATE 1（圖 2）。這裡用 3-2 的 IAM 短效憑證登入，帳號是 cxcxc_app_iam，權限跟 cxcxc_app 一樣。

![[附件/實作/rds/4-2-02.jpg]]
*圖 2　第二個終端機卡住了*

## 四、看 RDS 能告訴我們什麼（動作 3）

打開 Database Insights，時間選 5 分鐘，等待類型是 Lock:transactionid，代表有人在等鎖定（圖 3）。但是它沒有說是誰擋住的。

![[附件/實作/rds/4-2-03.jpg]]
*圖 3　看得到在等鎖定，看不出是誰擋的*

## 五、用 SQL 查出源頭（動作 4）

```sql
SELECT w.pid AS waiting, b.pid AS blocking, b.usename, b.state
FROM pg_stat_activity w
JOIN pg_stat_activity b ON b.pid = ANY(pg_blocking_pids(w.pid));
```

> [!abstract]- 指令逐行說明（點開看）
> - `pg_stat_activity`：目前所有連線的清單，這裡用兩次，`w` 是在等的人，`b` 是擋住的人。
>
> - `pg_blocking_pids(w.pid)`：查出是哪些連線擋住它。
>
> - `b.usename, b.state`：擋住的人用哪個帳號、現在在做什麼。

第三個終端機用 SQL 查，waiting 是在等的人，blocking 是擋住的人。結果是 12312 擋住 12334，狀態是 idle in transaction，就是改到一半人不在了（圖 4 上面）。

![[附件/實作/rds/4-2-04.jpg]]
*圖 4　查出是誰擋住，再中斷它*

## 六、中斷源頭，確認恢復（動作 5）

用 `pg_terminate_backend` 中斷 12312，結果是 t，代表成功（圖 4 下面）。要填 blocking 的編號，不能填到 waiting。

第二個終端機馬上出現 UPDATE 1，不用重新輸入（圖 5）。

![[附件/實作/rds/4-2-05.jpg]]
*圖 5　第二個終端機馬上完成*

第一個終端機再輸入指令，出現 terminating connection，原本的連線已經中斷，psql 有自動重新連上（圖 6）。剛才改到一半的內容會全部取消。

![[附件/實作/rds/4-2-06.jpg]]
*圖 6　第一個終端機的連線被中斷*

## 本章重點

- 交易開始之後要記得結束，不然會擋住別人。

- 卡住的時候不用重開整座資料庫，找到源頭再中斷就好。

- 中斷之前要先確認，因為那個人還沒確定的修改會全部不見。

- Database Insights 看得到有人在等，要知道是誰擋的，還是要自己查。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[RDS 4-1 找出拖慢網頁的查詢，用索引和數字證明變快]]
- 下一篇：[[RDS 5-1 整張表被誤刪，還原到刪除前那一刻]]
- 回到目錄：[[2 實作紀錄/6 資料庫/RDS實作/index|RDS 實作]]

## 相關筆記

- [[PostgreSQL 3-1 改錯資料能反悔，容器重建資料還在]]：交易的 BEGIN、ROLLBACK、COMMIT
%% AI 管理區：結束 %%
