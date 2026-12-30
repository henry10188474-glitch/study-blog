---
title: 容器 3-1 查看 Dockerfile 並建置映像檔
date: 2026-12-17
tags:
  - 實作
  - 虛擬化/Docker
description: "看懂 Dockerfile，把 Quartz 部落格做成自己的映像檔 v1 並跑起來"
aliases:
  - "容器 3-1 查看 Dockerfile 並建置映像檔"
  - "容器實作/容器 3-1 查看 Dockerfile 並建置映像檔"
draft: false
---

> [!abstract] 這篇在做什麼
> 前面都用別人做好的映像檔，這節換成自己做：照 Dockerfile 的步驟，把整個部落格和執行環境包成 `study-blog:v1`。

## 一、清理環境，看 Dockerfile（動作 19）

```bash
docker rm -f web
rm -rf site
cat Dockerfile
```

→ 刪掉練習用的容器和資料夾，再看 Dockerfile 的內容。

Dockerfile 就是做映像檔的食譜，這份分成兩個階段：

```dockerfile
FROM node:22-slim AS builder
RUN apt-get update && apt-get install -y git && rm -rf /var/lib/apt/lists/*
WORKDIR /usr/src/app
COPY package.json .
COPY package-lock.json* .
COPY .npmrc* .
COPY quartz/ ./quartz/
COPY quartz.lock.json* .
RUN npm install; npx quartz plugin install

FROM node:22-slim
WORKDIR /usr/src/app
COPY --from=builder /usr/src/app/ /usr/src/app/
COPY . .
CMD ["npx", "quartz", "build", "--serve"]
```

- `FROM`：從哪個映像檔開始做。出現兩次，代表有兩個階段。

- `RUN`：建置的時候執行的指令，這裡是裝 git 和 Quartz 需要的套件。

- `WORKDIR`：接下來的指令都在這個資料夾裡做。

- `COPY`：把檔案複製進映像檔；`--from=builder` 是從前一個階段拿。

- `CMD`：容器啟動時要執行的指令，這裡是建置網站並開預覽。

## 二、建置 v1（動作 20）

```bash
docker build -t study-blog:v1 .
```

→ `-t` 是取名字和標籤，最後的 `.` 是「用目前這個資料夾的檔案」。完成後顯示 naming to study-blog:v1（圖 2）。

> [!bug] 漏了最後的點
> 第一次少打 `.`，出現 `requires 1 argument`（圖 1）。Docker 不知道檔案在哪裡，所以沒辦法開始。

![[附件/實作/容器3-1/19-Dockerfile與建置錯誤.jpg]]
*圖 1　Dockerfile 的內容，和漏了點的錯誤*

![[附件/實作/容器3-1/20-v1建置成功.jpg]]
*圖 2　補上點之後，v1 建置成功*

## 三、啟動部落格（動作 21）

```bash
docker run -d --name blog -p 8080:8080 study-blog:v1
```

→ Quartz 的預覽在容器裡用 8080，所以兩邊都是 8080。

```bash
docker logs -f blog
```

→ `-f` 是持續跟著看新的日誌，按 Ctrl + C 離開。看到 Started a Quartz server listening at http://localhost:8080 就好了（圖 3）。我一開始打成 `docker log`，少了 s 會出現錯誤。

![[附件/實作/容器3-1/21a-啟動blog看日誌.jpg]]
*圖 3　容器啟動，Quartz v5.5.0 在 8080 等待連線*

![[附件/實作/容器3-1/21b-部落格首頁.jpg]]
*圖 4　8080 打開「小雲的學習部落格」*

## 本章重點

- Dockerfile 是食譜，`docker build` 照著做出映像檔，`docker run` 再用映像檔開容器。

- 別人的電腦不用裝 Node.js 和 npm，有 Docker 就能跑這個部落格。

上一節：[[容器 2-2 重建容器與掛載主機資料夾]]｜下一節：[[容器 3-2 建置快取、dockerignore 與正式版 v2]]

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[容器 2-2 重建容器與掛載主機資料夾]]
- 下一篇：[[容器 3-2 建置快取、dockerignore 與正式版 v2]]
- 回到目錄：[[容器實作紀錄總覽]]

## 相關筆記

- [[雲端 10 資料庫課堂白板圖解，用 Compose 架 PostgreSQL 和 SQL 的 CRUD]]
- [[雲端 5 DevOps 課堂白板圖解]]
- [[雲端 9 Git、Docker 和 GitHub Actions 指令速查]]
%% AI 管理區：結束 %%
