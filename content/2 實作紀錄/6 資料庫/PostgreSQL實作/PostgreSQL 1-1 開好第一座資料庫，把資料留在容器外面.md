---
title: PostgreSQL 1-1 開好第一座資料庫，把資料留在容器外面
date: 2026-12-28
tags:
  - 實作
  - 資料庫/PostgreSQL
  - 虛擬化/Docker
description: "在 Codespaces 用 Docker Compose 開 PostgreSQL 18.7，密碼放 .env、資料放資料卷，等到 healthy 才算開好（動作 01～04）"
aliases:
  - "PostgreSQL實作/PostgreSQL 1-1 開好第一座資料庫，把資料留在容器外面"
  - "資料庫/PostgreSQL實作/PostgreSQL 1-1 開好第一座資料庫，把資料留在容器外面"
draft: false
---

> [!abstract] 這篇在做什麼
> 網站要開始收評論，要先有一座資料庫。這篇在 GitHub Codespaces 用 Docker Compose 開 PostgreSQL，並且先顧好三件事：密碼不進 Git、版本固定、資料不跟著容器一起消失。對照 PostgreSQL 講義的 1-1。

## 一、用範本建立自己的練習環境（動作 01）

打開老師的 `cxcxc-postgres-lab`，按 **Use this template** → **Create a new repository**。建好之後到自己的 repo，按 **Code** → **Codespaces** 開一個練習環境。

![[附件/實作/postgresql/1-1-01.jpg]]
*圖 1　按 Use this template，選 Create a new repository*

## 二、把密碼放進 .env（動作 02）

在最外層新增 `.env`，跟 `compose.yaml` 同一層。設定檔會進 Git，密碼直接寫在裡面，看得到 repo 的人就看得到密碼。

![[附件/實作/postgresql/1-1-02.jpg]]
*圖 2　.env 只放密碼*

```bash
git status --short
```
→ 用簡短的方式列出 Git 看到的變動。這次沒有任何輸出，代表 `.env` 已經被 `.gitignore` 排除，不會被送上去

![[附件/實作/postgresql/1-1-03.jpg]]
*圖 3　沒有任何輸出，直接回到可以打字的狀態*

> [!warning] 如果出現兩個問號
> 看到 `??` 開頭的一行，代表檔名打錯，沒有被排除。要先把檔名改成 `.env`，再繼續做。

## 三、在 compose 加上資料庫（動作 03）

![[附件/實作/postgresql/1-1-04.jpg]]
*圖 4　compose.yaml 裡的資料庫設定*

```yaml
image: postgres:18.7
```
→ 固定用 18.7 版，下次重建才不會換成別的版本

```yaml
POSTGRES_DB: reviews
```
→ 第一次開起來時，自動建立一個叫 `reviews` 的資料庫

```yaml
POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
```
→ 密碼從 `.env` 讀，這裡只寫變數名稱

```yaml
- db-data:/var/lib/postgresql
```
→ 資料放在資料卷 `db-data`，容器刪掉資料還在

```yaml
test: ["CMD-SHELL", "pg_isready -U postgres -d reviews"]
```
→ 健康檢查，用 `pg_isready` 問資料庫現在能不能連

```yaml
interval: 5s
```
→ 每 5 秒檢查一次

## 四、開起來，確認是 healthy（動作 04）

```bash
docker compose up -d
```
→ 照 `compose.yaml` 建立資料卷、網路和容器，在背景執行

```bash
docker compose ps
```
→ 看容器現在的狀態

![[附件/實作/postgresql/1-1-05.jpg]]
*圖 5　cxcxc-db 的狀態是 healthy*

下載映像檔花了 16 秒，`STATUS` 顯示 `healthy`，資料庫可以連了。

> [!note] 容器有開，不等於資料庫能用
> 第一次啟動要先建立資料庫，這段時間容器已經在跑，但是還不能連。有健康檢查，才分得出「程式有跑」和「真的能連」。

## 本章重點

- 改完 `compose.yaml` 再打一次 `git status --short`，會出現 `M compose.yaml`，這是正常的，設定檔本來就要進 Git；`.env` 還是沒有出現，這才是重點。

- 資料卷跟之前容器 2-2 用 `-v` 掛載資料夾是同一個道理：重要的資料不要只放在容器裡。

- 休息時先打 `docker compose stop` 讓資料庫正常關好，再停掉 Codespace，才不會一直用掉免費額度。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 下一篇：[[PostgreSQL 2-1 用 pgAdmin 確認連線，交出別人連得上的資訊]]
- 回到目錄：[[2 實作紀錄/6 資料庫/PostgreSQL實作/index|PostgreSQL 實作]]

## 相關筆記

- [[容器 2-2 重建容器與掛載主機資料夾]]：容器刪掉重建，裡面的東西就不見，要靠掛載解決
- [[容器 4-2 用 compose 管理寫作環境]]：compose.yaml 的基本寫法和啟動、收掉的指令
- [[實作 5-2 不小心推出敏感檔案時的補救]]：密碼真的被推上去時怎麼處理
%% AI 管理區：結束 %%
