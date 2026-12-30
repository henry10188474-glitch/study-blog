---
title: RDS 2-2 把 100 萬筆評論搬上 RDS，用數字核對
date: 2026-12-30
tags:
  - 實作
  - 雲端/RDS
description: "用 pg_restore 把 100 萬筆評論還原到 RDS，跑 ANALYZE，再核對筆數、最大編號和大小（動作 1～3）"
draft: false
---

> [!abstract] 這篇在做什麼
> 資料庫現在還是空的，這次要把舊的 100 萬筆評論搬進去，再拿數字確認一筆都沒有少。對照 Amazon RDS 講義的 2-2。

## 一、這篇的流程

```mermaid
flowchart TB
  a["git clone<br/>備份檔 reviews.dump 放到主機"]:::step --> b["pg_restore --no-privileges<br/>7.8 秒"]:::step
  b --> c[("RDS 的 reviews 資料庫")]:::db
  c --> d["ANALYZE reviews<br/>讓資料庫重新認識資料"]:::step
  d --> e["核對：1000000 筆、最大編號 1000000、211 MB"]:::ok
  classDef step fill:#fef3c7,stroke:#d97706,color:#451a03
  classDef db fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef ok fill:#dbeafe,stroke:#2563eb,color:#172554
  classDef bad fill:#fee2e2,stroke:#dc2626,color:#450a0a
```

## 二、拿到備份檔（動作 1）

RDS 只有主機連得到，所以備份檔要先放到主機上。用 `git clone` 把練習檔案下載下來，評論都在 backup 資料夾的 reviews.dump 裡（圖 1）。

![[附件/實作/rds/2-2-01.jpg]]
*圖 1　下載練習檔案*

## 三、還原到 RDS（動作 2）

```bash
time pg_restore --no-privileges -d reviews cxcxc-rds-lab/backup/reviews.dump
```

> [!abstract]- 指令逐行說明（點開看）
> - `time`：順便記下花了多久。
>
> - `--no-privileges`：不要還原備份檔裡的舊權限。
>
> - `-d reviews`：放進 `reviews` 這個資料庫。

用 `pg_restore` 把備份檔放進 reviews 資料庫，花了 7.8 秒，沒有錯誤訊息（圖 2 上面）。

![[附件/實作/rds/2-2-02.jpg]]
*圖 2　還原成功，但是 ANALYZE 打錯字*

要加 `--no-privileges`，因為備份檔裡有舊帳號的權限，新的資料庫沒有那個帳號，不加會出錯。權限下一節再自己設。

## 四、整理一次，再核對筆數（動作 3）

```bash
psql -c "ANALYZE reviews;" -c "SELECT count(*), max(id) FROM reviews;"
psql -c "SELECT pg_size_pretty(pg_total_relation_size('reviews'));"
```

> [!abstract]- 指令逐行說明（點開看）
> - `ANALYZE reviews`：重新統計這張表的資料長什麼樣子。
>
> - `count(*), max(id)`：查總筆數和最大編號。
>
> - `pg_total_relation_size`：這張表加上索引一共多大，`pg_size_pretty` 是換成看得懂的單位。

第一次把 reviews 打成 revies，出現 relation "revies" does not exist，所以 ANALYZE 沒有做到（圖 2 下面）。筆數還是查得到，因為兩個指令是分開執行的。

改成 reviews 再做一次，出現 ANALYZE，代表成功了（圖 3）。

![[附件/實作/rds/2-2-03.jpg]]
*圖 3　ANALYZE 成功，筆數和大小都對*

筆數和最大編號都是 1000000，一筆都沒有少，大小是 211 MB（圖 3）。

圖 3 最上面有 errors ignored on restore: 4，是因為重做的時候又執行了一次還原。資料表第一次就建好了，不能再建一次，所以被略過。之後再查還是 1000000 筆，資料沒有重複。

## 本章重點

- 搬完資料要拿數字核對，不是沒有錯誤就算完成。

- ANALYZE 是讓資料庫重新認識資料，剛搬完要做，查詢才不會選到比較慢的方式。

- 前面的指令失敗，後面的還是會繼續跑，所以每一行的結果都要看。

- 還原只要做一次，重做之前要先看資料是不是已經在裡面。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[RDS 2-1 管理密碼交給 Secrets Manager，不再到處傳]]
- 下一篇：[[RDS 3-1 網站帳號只能新增和修改，刪不掉整張表]]
- 回到目錄：[[2 實作紀錄/6 資料庫/RDS實作/index|RDS 實作]]

## 相關筆記

- [[PostgreSQL 1-1 開好第一座資料庫，把資料留在容器外面]]：同一份課程評論，自己架的版本
- [[資料庫 2 自己架 PostgreSQL 和 RDS 的差異]]
%% AI 管理區：結束 %%
