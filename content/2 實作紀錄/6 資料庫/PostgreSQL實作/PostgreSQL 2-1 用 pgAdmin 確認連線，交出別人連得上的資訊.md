---
title: PostgreSQL 2-1 用 pgAdmin 確認連線，交出別人連得上的資訊
date: 2026-12-28
tags:
  - 實作
  - 資料庫/PostgreSQL
  - 虛擬化/Docker
description: "在 compose 加上 pgAdmin，從另一個容器連進資料庫，用第一個查詢確認連對地方，再整理成連線資訊（動作 05～08）"
aliases:
  - "PostgreSQL實作/PostgreSQL 2-1 用 pgAdmin 確認連線，交出別人連得上的資訊"
  - "資料庫/PostgreSQL實作/PostgreSQL 2-1 用 pgAdmin 確認連線，交出別人連得上的資訊"
draft: false
---

> [!abstract] 這篇在做什麼
> 開發團隊要串接資料庫，需要一份連線資訊。交出去之前自己要先試過，而且要從別的地方連，才證明別人也連得到。這篇多開一個 pgAdmin 容器來連。對照 PostgreSQL 講義的 2-1。

## 一、在 compose 加上 pgAdmin（動作 05）

pgAdmin 是網頁版的資料庫工具。它是一個服務，要跟 `cxcxc-db` 一樣放在 `services:` 底下，也就是最下面那個 `volumes:` 的上方。

![[附件/實作/postgresql/2-1-01.jpg]]
*圖 1　pgAdmin 的設定，volumes: 留在最下面*

```yaml
PGADMIN_CONFIG_SERVER_MODE: "False"
```
→ 免登入，打開就能用，只適合自己的練習環境

```yaml
- "8080:80"
```
→ 外面的 8080 接到容器裡的 80

```yaml
condition: service_healthy
```
→ 等資料庫的健康檢查通過，才把 pgAdmin 開起來

> [!warning] 我貼錯過一次位置
> 一開始貼到 `volumes:` 的下面，還把 `db-data:` 蓋掉了。貼在那裡會被當成資料卷的設定，啟動時會報錯。改法是把 `volumes:` 和 `db-data:` 移回檔案最後面。

```bash
docker compose config --quiet
```
→ 只檢查 `compose.yaml` 的格式，不會啟動東西。沒有輸出就代表格式正確

```bash
docker compose up -d
```
→ 把新加的 pgAdmin 開起來，原本的資料庫不受影響

![[附件/實作/postgresql/2-1-02.jpg]]
*圖 2　格式檢查沒有輸出，cxcxc-pgadmin 開好了*

![[附件/實作/postgresql/2-1-03.jpg]]
*圖 3　docker compose ps，兩個容器都在執行*

## 二、打開 pgAdmin（動作 06）

切到「連接埠」分頁，按 8080 那一列的地球圖示。

![[附件/實作/postgresql/2-1-04.jpg]]
*圖 4　8080 的可見度是 Private*

![[附件/實作/postgresql/2-1-05.jpg]]
*圖 5　不用登入，直接看到主畫面*

因為設定成免登入，可見度一定要維持 **Private**，不然拿到網址的人都能進來。

## 三、填連線資訊（動作 07）

按 **Add New Server**，General 分頁的 Name 填 `cxcxc-db`。

![[附件/實作/postgresql/2-1-06.jpg]]
*圖 6　General 分頁先取名字*

切到 Connection 分頁，Host 填 `cxcxc-db`，Port 是 `5432`，Username 填 `postgres`，密碼填 `.env` 裡的那一組，再打開 Save password。

![[附件/實作/postgresql/2-1-07.jpg]]
*圖 7　帳號、密碼和 Save password（還沒輸入密碼時截的）*

> [!note] 為什麼不能填 localhost
> `localhost` 是「自己」的意思。對 pgAdmin 來說，自己就是 pgAdmin 那個容器，裡面沒有資料庫。同一份 compose 裡的容器要用**服務名稱**互相找，所以填 `cxcxc-db`。

![[附件/實作/postgresql/2-1-08.jpg]]
*圖 8　連上之後，在左邊展開到 reviews*

## 四、用第一個查詢確認連對地方（動作 08）

先點選 `reviews`，再按 Explorer 右邊的 Query Tool 圖示。查詢視窗上方會顯示 `reviews/postgres@cxcxc-db`，意思是「資料庫／帳號@連線名稱」。

![[附件/實作/postgresql/2-1-09.jpg]]
*圖 9　打開 Query Tool*

```sql
SELECT current_database(), current_user, version();
```
→ 查現在連到哪個資料庫、用哪個帳號、資料庫是什麼版本

![[附件/實作/postgresql/2-1-10.jpg]]
*圖 10　資料庫 reviews、帳號 postgres、版本 18.7*

## 五、整理成可以交出去的連線資訊

| 連線資訊 | 值 |
|---|---|
| 主機 | `cxcxc-db` |
| 埠 | `5432` |
| 資料庫 | `reviews` |
| 帳號 | 目前是 `postgres`，之後換成應用程式專用的帳號 |
| 密碼 | 另外用安全的方式給，不跟這份寫在一起 |

## 本章重點

- 在資料庫自己的容器裡連得到，不代表別人連得到。從另一個容器連過去，走的才是跟別人一樣的路。

- 改完 `compose.yaml` 先檢查格式再啟動，貼錯位置馬上就會發現。

- 動手改資料之前，先查一次自己在哪個資料庫、用哪個帳號，才不會改到正式資料。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[PostgreSQL 1-1 開好第一座資料庫，把資料留在容器外面]]
- 下一篇：[[PostgreSQL 3-1 改錯資料能反悔，容器重建資料還在]]
- 回到目錄：[[2 實作紀錄/6 資料庫/PostgreSQL實作/index|PostgreSQL 實作]]

## 相關筆記

- [[容器 5-3 用 compose 讓兩個服務互相找到]]：同樣是用服務名稱互相連線
- [[容器 4-2 用 compose 管理寫作環境]]：compose.yaml 的基本寫法
%% AI 管理區：結束 %%
