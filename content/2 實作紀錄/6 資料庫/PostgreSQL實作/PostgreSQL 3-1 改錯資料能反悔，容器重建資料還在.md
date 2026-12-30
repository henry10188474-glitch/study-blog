---
title: PostgreSQL 3-1 改錯資料能反悔，容器重建資料還在
date: 2026-12-28
tags:
  - 實作
  - 資料庫/PostgreSQL
description: "建立有規則的評論表，練習新增、查詢、修改，用交易把刪錯的資料救回來，再刪掉容器確認資料卷裡的資料還在（動作 09～14）"
aliases:
  - "PostgreSQL實作/PostgreSQL 3-1 改錯資料能反悔，容器重建資料還在"
  - "資料庫/PostgreSQL實作/PostgreSQL 3-1 改錯資料能反悔，容器重建資料還在"
draft: false
---

> [!abstract] 這篇在做什麼
> 應用程式要上線，資料要管得住。這篇先建一張有規則的評論表，練習新增、查詢和修改，再故意弄出兩種狀況：刪錯資料能不能反悔、容器刪掉後資料在不在。對照 PostgreSQL 講義的 3-1。

## 一、建立評論表（動作 09）

規則如果只寫在應用程式裡，換一支程式寫入就可能繞過。寫在表上，不管是誰寫入都要遵守。

```sql
id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY
```
→ 編號由資料庫自動產生，而且不會重複

```sql
course text NOT NULL
```
→ 課程名稱，一定要填。留言者 `reviewer` 和內容 `content` 也一樣

```sql
source text NOT NULL DEFAULT '官網留言'
```
→ 來源沒有填的話，自動帶入「官網留言」

```sql
status text NOT NULL DEFAULT '待審核'
  CHECK (status IN ('待審核','公開','隱藏'))
```
→ 新評論自動是「待審核」，而且只能是這三種狀態，填別的會被擋下來

```sql
created_at timestamptz NOT NULL DEFAULT now()
```
→ 自動記下新增的時間

![[附件/實作/postgresql/3-1-01.jpg]]
*圖 1　Messages 顯示 CREATE TABLE*

## 二、新增三筆評論（動作 10）

只要填課程、留言者和內容，編號、來源、狀態、時間都有預設值。

![[附件/實作/postgresql/3-1-02.jpg]]
*圖 2　顯示 INSERT 0 3，最後的 3 是新增了三筆*

## 三、找出待審核的評論（動作 11）

```sql
WHERE course = 'aws-saa' AND status = '待審核'
```
→ 兩個條件都符合才列出來

![[附件/實作/postgresql/3-1-03.jpg]]
*圖 3　兩筆都是 aws-saa 的待審核評論，gcp-ace 那一筆沒有出現*

## 四、把一筆評論改成公開（動作 12）

```sql
SET status = '公開'
```
→ 把狀態改成公開

```sql
WHERE id = 2
```
→ 只改編號 2 這一筆。沒有寫這行，整張表都會被改掉

```sql
RETURNING id, course, reviewer, status
```
→ 改完馬上列出改了哪一筆，不用再查一次

![[附件/實作/postgresql/3-1-04.jpg]]
*圖 4　只有 id 2 變成公開*

## 五、刪錯資料，把它反悔（動作 13）

平常每個指令一執行就生效。先開始一個**交易**，在確認之前都可以取消。

```sql
BEGIN;
```
→ 開始一個交易

```sql
DELETE FROM reviews;
```
→ 故意不寫條件，把整張表的資料都刪掉

![[附件/實作/postgresql/3-1-05.jpg]]
*圖 5　剩下 0 筆，但是還沒有真的生效*

```sql
ROLLBACK;
```
→ 取消這個交易，回到 `BEGIN` 之前的樣子

![[附件/實作/postgresql/3-1-06.jpg]]
*圖 6　三筆評論都回來了*

> [!tip] 記成三個字
> `BEGIN` 是開始，`ROLLBACK` 是反悔，`COMMIT` 是確定。打了 `COMMIT` 之後就不能反悔了。

## 六、把容器刪掉，確認資料還在（動作 14）

```bash
docker compose rm -sf cxcxc-db
```
→ 先停止，再直接刪掉資料庫的容器

```bash
docker compose up -d
```
→ 照設定重新開一個資料庫容器

![[附件/實作/postgresql/3-1-07.jpg]]
*圖 7　容器刪掉後重開，狀態是 Healthy*

```bash
docker compose exec cxcxc-db psql -U postgres -d reviews -c "SELECT count(*) FROM reviews;"
```
→ 進到資料庫容器裡，用 `psql` 查評論有幾筆

![[附件/實作/postgresql/3-1-08.jpg]]
*圖 8　還是 3 筆*

> [!note] 這裡為什麼沒有問密碼
> 因為是在資料庫自己的容器裡連線，官方映像檔預設信任本機連線。pgAdmin 是從另一個容器走網路連進來，就一定要密碼。

資料庫重開之後，pgAdmin 會跳出連線中斷的視窗，按 **Continue** 就會重新連線（這個畫面我沒有截到）。重新連上後再查一次：

![[附件/實作/postgresql/3-1-09.jpg]]
*圖 9　三筆都在，id 2 還是公開*

## 本章重點

- 改資料、刪資料之前先打 `BEGIN`，看到結果不對還來得及 `ROLLBACK`。

- 容器可以刪掉重建，資料留在資料卷裡就不會不見，1-1 寫的 `db-data` 就是為了這件事。

- 資料卷防得了容器被刪，防不了有人下指令把資料刪掉，那要靠備份。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[PostgreSQL 2-1 用 pgAdmin 確認連線，交出別人連得上的資訊]]
- 下一篇：[[PostgreSQL 3-2 只給應用程式需要的權限，資料表刪不掉]]
- 回到目錄：[[2 實作紀錄/6 資料庫/PostgreSQL實作/index|PostgreSQL 實作]]

## 相關筆記

- [[容器 2-2 重建容器與掛載主機資料夾]]：沒有掛載時，容器重建東西就會不見
- [[PostgreSQL 1-1 開好第一座資料庫，把資料留在容器外面]]：資料卷 db-data 是在這裡設定的
%% AI 管理區：結束 %%
