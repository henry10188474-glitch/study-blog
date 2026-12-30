---
title: PostgreSQL 3-2 只給應用程式需要的權限，資料表刪不掉
date: 2026-12-28
tags:
  - 實作
  - 資料庫/PostgreSQL
description: "替應用程式開一個專用帳號，只給查詢、新增、修改，再親自試一次刪表會不會被擋；也記錄第一次用錯帳號把表刪掉的經過（動作 15～18）"
aliases:
  - "PostgreSQL實作/PostgreSQL 3-2 只給應用程式需要的權限，資料表刪不掉"
  - "資料庫/PostgreSQL實作/PostgreSQL 3-2 只給應用程式需要的權限，資料表刪不掉"
draft: false
---

> [!abstract] 這篇在做什麼
> 應用程式如果用管理帳號連資料庫，程式一出錯，整張表都可能被刪掉。這篇替它開一個專用帳號，只給做事需要的權限，再親自試一次，看不該做的事會不會被擋。對照 PostgreSQL 講義的 3-2。

## 一、建立應用程式專用的帳號（動作 15）

用管理帳號 `postgres` 執行：

```sql
CREATE ROLE cxcxc_app LOGIN PASSWORD '練習用密碼';
```
→ 建立一個可以登入的帳號 `cxcxc_app`，現在還沒有任何資料表的權限

![[附件/實作/postgresql/3-2-01.jpg]]
*圖 1　顯示 CREATE ROLE*

## 二、只給查詢、新增、修改（動作 16）

```sql
GRANT SELECT, INSERT, UPDATE ON reviews TO cxcxc_app;
```
→ 把 `reviews` 表的查詢、新增、修改三種權限給 `cxcxc_app`

![[附件/實作/postgresql/3-2-02.jpg]]
*圖 2　顯示 GRANT*

沒有給 `DELETE`，因為應用程式不需要刪除。不要的評論把狀態改成「隱藏」就好，紀錄還留著。

## 三、用應用帳號連線，新增一筆（動作 17）

用管理帳號測都會成功，測不出權限少給了什麼，所以要換成 `cxcxc_app` 來測。在 pgAdmin 的 Servers 按右鍵，再加一個連線。

![[附件/實作/postgresql/3-2-03.jpg]]
*圖 3　Name 填 cxcxc-db-app*

Host 一樣是 `cxcxc-db`，Maintenance database 改成 `reviews`，Username 換成 `cxcxc_app`。

![[附件/實作/postgresql/3-2-04.jpg]]
*圖 4　帳號換成 cxcxc_app*

![[附件/實作/postgresql/3-2-05.jpg|260]]
*圖 5　左邊多了 cxcxc-db-app，從它底下的 reviews 打開 Query Tool*

```sql
INSERT INTO reviews (course, reviewer, content)
VALUES ('aws-aif', 'student-d', '準備考試更有方向。')
RETURNING id, reviewer, status;
```
→ 用應用帳號新增一筆評論，並列出新增的結果

![[附件/實作/postgresql/3-2-07.jpg]]
*圖 6　新增成功，狀態自動是待審核*

## 四、用應用帳號刪表，確認會被擋（動作 18）

```sql
DROP TABLE reviews;
```
→ 刪掉整張評論表

![[附件/實作/postgresql/3-2-08.jpg]]
*圖 7　must be owner of table reviews，被擋下來了*

刪表要是這張表的擁有者才可以。表是 `postgres` 建的，所以 `cxcxc_app` 刪不掉，這就是我要的結果。

## 五、第一次做的時候，表真的被刪掉了

這節我做了兩次。第一次做完想清掉重來，結果出現 `relation "reviews" does not exist`，評論表不見了。

```sql
SELECT current_database(), current_user, to_regclass('reviews');
```
→ 查現在在哪個資料庫、用哪個帳號、找不找得到 `reviews` 表

![[附件/實作/postgresql/3-2-09.jpg]]
*圖 8　資料庫沒有連錯，但是最後一欄是 [null]，表已經不存在*

> [!warning] 原因應該是用錯視窗
> pgAdmin 同時開著兩個查詢視窗，應該是在 `postgres` 的視窗執行了 `DROP TABLE`。管理帳號不會被擋，一行指令表就沒了。

這次只有三筆練習資料，重新建表、新增回去就好。如果是正式環境，沒有備份就救不回來。

## 本章重點

- 執行會刪東西的指令之前，先看視窗上方的 `資料庫/帳號@連線名稱`，或先打 `SELECT current_user;` 確認。

- 權限有沒有設對，不是看該做的事能不能做，是要試不該做的事會不會被擋。

- 人和程式各用各的帳號，出事時才分得出是誰做的，也才能單獨收回權限。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[PostgreSQL 3-1 改錯資料能反悔，容器重建資料還在]]
- 下一篇：[[PostgreSQL 4-1 找出查詢慢在哪，用索引和數字證明變快了]]
- 回到目錄：[[2 實作紀錄/6 資料庫/PostgreSQL實作/index|PostgreSQL 實作]]

## 相關筆記

- [[PostgreSQL 2-1 用 pgAdmin 確認連線，交出別人連得上的資訊]]：第一次在 pgAdmin 加連線
%% AI 管理區：結束 %%
