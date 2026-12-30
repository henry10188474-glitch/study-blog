---
title: 容器 1-1 建立環境與確認 Docker
date: 2026-12-17
tags:
  - 實作
  - 虛擬化/Docker
description: "在 Codespaces 準備好環境，拉一個映像檔、執行一次、再清掉容器"
aliases:
  - "容器 1-1 建立環境與確認 Docker"
  - "容器實作/容器 1-1 建立環境與確認 Docker"
draft: false
---

> [!abstract] 這篇在做什麼
> 從課程範本建立自己的儲存庫，在 Codespaces 確認 Docker 可以用，然後走一次最基本的流程：拉映像檔、執行、清理。

## 一、從課程範本建立儲存庫（動作 01）

在範本頁面按 Use this template ➜ Create a new repository，複製一份到自己的帳號（圖 1）。再按 Code ➜ Codespaces ➜ Create codespace on main，就有一台雲端的練習環境。

![[附件/實作/容器1-1/01-課程範本儲存庫.png]]
*圖 1　右下角寫著 Generated from，代表是由課程範本產生的*

## 二、確認 Docker 有回應（動作 02）

```bash
docker version
```

→ 有列出版本就代表 Docker 正常。截圖是輸出的下半段，看得到 containerd 2.4.2-4 和 runc 1.5.2-15（圖 2）。

![[附件/實作/容器1-1/02-docker-version.jpg]]
*圖 2　docker version 的下半段輸出*

## 三、拉映像檔、執行、清理（動作 03～07）

```bash
docker pull node:22-slim
```

→ 下載 Node.js 22 的精簡版映像檔。顯示 Image is up to date，代表已經有最新的了。

```bash
docker images
```

→ 列出電腦裡的映像檔，看得到 node:22-slim。

```bash
docker run node:22-slim node -v
```

→ 用這個映像檔開一個容器，在裡面執行 `node -v`。印出 v22.24.0 之後，工作做完，容器就自己停了。

```bash
docker ps
docker ps -a
```

→ `docker ps` 只列執行中的，所以是空的；加上 `-a` 才看得到剛剛那個容器，狀態是 Exited (0)。0 代表正常結束。

```bash
docker rm fac57748ae48
```

→ 用容器 ID 刪掉它，再查一次 `docker ps -a` 就空了（圖 3）。

> [!bug] 我打錯的地方
> 我先打了 `docker rm node:22-slim`，結果說找不到這個容器。`node:22-slim` 是映像檔的名稱，`docker rm` 要的是容器的 ID 或名稱。

![[附件/實作/容器1-1/03-07-映像檔與容器操作.jpg]]
*圖 3　從拉映像檔到刪掉容器的過程*

## 本章重點

- 容器裡的工作做完就會停，停了不等於刪掉，要用 `docker ps -a` 才看得到。

- `docker rm` 刪容器，刪映像檔是另一個指令 `docker rmi`。

下一節：[[容器 1-2 啟動、停止並重啟 nginx 網站]]

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 下一篇：[[容器 1-2 啟動、停止並重啟 nginx 網站]]
- 回到目錄：[[容器實作紀錄總覽]]

## 相關筆記

- [[雲端 10 資料庫課堂白板圖解，用 Compose 架 PostgreSQL 和 SQL 的 CRUD]]
- [[雲端 5 DevOps 課堂白板圖解]]
- [[雲端 9 Git、Docker 和 GitHub Actions 指令速查]]
%% AI 管理區：結束 %%
