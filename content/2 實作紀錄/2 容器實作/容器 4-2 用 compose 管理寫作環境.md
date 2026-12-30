---
title: 容器 4-2 用 compose 管理寫作環境
date: 2026-12-17
tags:
  - 實作
  - 虛擬化/Docker
description: "把一長串 docker run 的參數寫進 compose.yaml，一行指令啟動和收掉"
aliases:
  - "容器 4-2 用 compose 管理寫作環境"
  - "容器實作/容器 4-2 用 compose 管理寫作環境"
draft: false
---

> [!abstract] 這篇在做什麼
> 之前每次開容器都要打一長串參數。這節把它們寫進 `compose.yaml`，用一行指令啟動寫作版：改文章，預覽就跟著更新。

## 一、移除手動啟動的容器（動作 34）

```bash
docker rm -f blog site
docker ps
```

→ 先把 8080、8081 讓出來，避免衝突（圖 1）。清單裡剩下的是另一個專案的容器。

> [!bug] no configuration file provided
> 我在 `/workspaces` 直接打 `docker compose up -d`，結果找不到編排檔。compose 會找目前資料夾裡的 `compose.yaml`，所以要先 `cd docker-study-blog`。

![[附件/實作/容器4-2/34-移除舊容器.jpg]]
*圖 1　移除 blog 和 site，以及在錯的資料夾執行 compose 的錯誤*

## 二、寫 compose.yaml，啟動寫作版（動作 35～36）

```yaml
services:
  writer:
    build: .
    ports:
      - "8080:8080"
      - "3001:3001"
    volumes:
      - ./content:/usr/src/app/content
```

- `services`：底下列出要跑的服務，這裡只有一個 `writer`。

- `build: .`：用目前資料夾的 Dockerfile 建置。

- `ports`：等於 `docker run` 的 `-p`。8080 看網站，3001 是 Quartz 自動重新整理用的。

- `volumes`：等於 `-v`，把主機的 `content` 掛載進去，改文章不用重新建置。

> [!warning] 縮排很重要
> YAML 靠縮排分層，圖 1 的第一版全部靠左，`build`、`ports` 就不算在 `writer` 底下。`-` 後面也要空一格。

```bash
docker compose up -d
docker compose logs -f
```

→ 在背景啟動，再看日誌。看到處理了 4 個 Markdown 檔案、開始監聽 8080 就好了（圖 2）。

![[附件/實作/容器4-2/35-36-compose啟動.jpg]]
*圖 2　修正縮排後啟動成功*

![[附件/實作/容器4-2/36-寫作版首頁.jpg]]
*圖 3　8080 打開寫作版*

## 三、改文章，看預覽更新（動作 37）

在第二篇文章最後加上「測試」，存檔（圖 4）。重新打開文章頁，最後一行就出現「測試」（圖 5）。

![[附件/實作/容器4-2/37a-修改文章.jpg]]
*圖 4　在編輯器的第 15 行加上「測試」*

![[附件/實作/容器4-2/37b-預覽更新.jpg]]
*圖 5　預覽網頁也出現「測試」*

## 四、確認服務狀態（動作 38）

```bash
docker compose ps
```

→ 只列出這個編排檔的容器。`docker-study-blog-writer-1` 的狀態是 Up 3 minutes（圖 6）。

![[附件/實作/容器4-2/38-compose-ps.jpg]]
*圖 6　writer 服務正在執行*

## 五、收工清理（動作 39～40）

```bash
docker compose down
```

→ 把容器和 compose 自動建立的網路一起移除（圖 7）。主機上的文章不會被刪掉。

![[附件/實作/容器4-2/39-compose-down.png]]
*圖 7　容器和網路都顯示 Removed*

```bash
docker images
docker rmi nginx
```

→ 先確認名稱，再刪掉練習用的 nginx 映像檔，顯示 Untagged 和 Deleted（圖 8）。我第一次少打 `rmi`，變成 `docker nginx`，所以出現 unknown command。`study-blog` 的 v1、v2 都留著。

![[附件/實作/容器4-2/40-移除nginx映像檔.png]]
*圖 8　移除 nginx 映像檔*

## 本章重點

- `compose.yaml` 把啟動的參數記下來，不用每次重打，別人拿到也能用同樣的方式啟動。

- `up -d` 啟動、`ps` 看狀態、`logs -f` 看日誌、`down` 收掉。

- 寫作時用掛載（改了馬上看），交付時用 v2（網頁直接包在裡面）。

上一節：[[容器 4-1 把映像檔推上 Docker Hub]]｜回到：[[容器實作紀錄總覽]]

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[容器 4-1 把映像檔推上 Docker Hub]]
- 下一篇：[[容器 5-1 從零寫 Dockerfile，單階段到多階段建置]]
- 回到目錄：[[容器實作紀錄總覽]]

## 相關筆記

- [[雲端 10 資料庫課堂白板圖解，用 Compose 架 PostgreSQL 和 SQL 的 CRUD]]
- [[雲端 5 DevOps 課堂白板圖解]]
- [[雲端 9 Git、Docker 和 GitHub Actions 指令速查]]
%% AI 管理區：結束 %%
