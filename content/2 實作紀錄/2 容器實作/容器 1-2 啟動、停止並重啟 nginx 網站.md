---
title: 容器 1-2 啟動、停止並重啟 nginx 網站
date: 2026-12-17
tags:
  - 實作
  - 虛擬化/Docker
description: "用一行指令開一個 nginx 網站，練習停止和重新啟動容器"
aliases:
  - "容器 1-2 啟動、停止並重啟 nginx 網站"
  - "容器實作/容器 1-2 啟動、停止並重啟 nginx 網站"
draft: false
---

> [!abstract] 這篇在做什麼
> 上一節的容器跑完就停了，這節開一個會一直跑的容器：nginx 網站，再練習停掉它、重新啟動。

## 一、啟動容器（動作 08）

```bash
docker run -d --name web -p 8080:80 nginx
```

- `-d`：在背景執行，終端機可以繼續打別的指令。

- `--name web`：幫容器取名字，之後不用記 ID。

- `-p 8080:80`：把主機的 8080 接到容器的 80，左邊是外面、右邊是容器裡面。

- `nginx`：要用的映像檔，電腦裡沒有就會自動下載。

## 二、用瀏覽器開網站（動作 09）

Codespaces 會轉發 8080 連接埠，打開網址就看到 nginx 的歡迎頁（圖 1）。

![[附件/實作/容器1-2/09-nginx歡迎頁.jpg]]
*圖 1　8080 顯示 Welcome to nginx!*

## 三、停止和重新啟動（動作 10～11）

```bash
docker stop web
docker ps -a
```

→ 停掉容器，狀態變成 Exited (0)，但容器還在。

```bash
docker start web
docker ps
```

→ 同一個容器又變回 Up，ID 沒有變（圖 2）。

![[附件/實作/容器1-2/08-11-nginx啟動停止重啟.jpg]]
*圖 2　啟動、停止、重新啟動的過程，中間一次是名稱衝突*

> [!bug] 名稱已經被用了
> 我第二次打 `docker run` 時出現 Conflict，因為叫 `web` 的容器已經存在。`docker run` 每次都是開一個新容器，要用原本那個就打 `docker start web`。

## 本章重點

- `run` 是開新的，`start` 是把停掉的叫起來。

- `-p 主機埠:容器埠`，瀏覽器連的是左邊那個。

上一節：[[容器 1-1 建立環境與確認 Docker]]｜下一節：[[容器 2-1 檢查 nginx 容器並修改首頁]]

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[容器 1-1 建立環境與確認 Docker]]
- 下一篇：[[容器 2-1 檢查 nginx 容器並修改首頁]]
- 回到目錄：[[容器實作紀錄總覽]]

## 相關筆記

- [[雲端 10 資料庫課堂白板圖解，用 Compose 架 PostgreSQL 和 SQL 的 CRUD]]
- [[雲端 5 DevOps 課堂白板圖解]]
- [[雲端 9 Git、Docker 和 GitHub Actions 指令速查]]
%% AI 管理區：結束 %%
