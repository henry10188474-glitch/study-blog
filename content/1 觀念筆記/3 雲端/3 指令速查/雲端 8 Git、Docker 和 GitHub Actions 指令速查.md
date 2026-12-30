---
title: 雲端 8 Git、Docker 和 GitHub Actions 指令速查
date: 2026-12-27
tags:
  - Git
  - CI-CD
  - 虛擬化/Docker
description: "DevOps 課堂白板圖解每一張對應的指令：Git、GitHub Actions、Docker、Docker Compose 和部落格發布"
aliases:
  - "1 觀念筆記/3 雲端/3 指令速查/雲端 9 Git、Docker 和 GitHub Actions 指令速查"
  - "雲端 9 Git、Docker 和 GitHub Actions 指令速查"
  - "1 觀念筆記/3 雲端/雲端 9 Git、Docker 和 GitHub Actions 指令速查"
  - "指令速查/Git、Docker 和 GitHub Actions 指令速查"
draft: false
---

> [!abstract] 這篇在整理什麼
> DevOps 課堂白板圖解每一張對應的指令：Git、GitHub Actions、Docker、Docker Compose 和部落格發布。

從 [[雲端 4 DevOps 課堂白板圖解]] 拆出來的指令和設定範例。白板圖解只留看懂觀念需要的東西，要動手做的時候來這裡查。

> [!note] 怎麼用這篇
> - 每一段標題對應白板圖解的第幾張，觀念看不懂就回白板圖解那一篇看。
> - 指令裡的 ID、名稱、網段都是舉例，照自己的環境換掉。

---

## 一、DevOps 白板

觀念在 [[雲端 4 DevOps 課堂白板圖解]]。

### 01　從寫程式到上線

| 指令 | 用途 |
|---|---|
| `git push` | 把本機的版本送上 GitHub，也是整個自動流程的開關 |
| `git pull` | 把 GitHub 上比較新的版本拿回本機 |
| `docker build` | 照 Dockerfile 做出映像檔 |
| `docker push` | 把映像檔放上 Docker Hub |
| `docker pull` | 從 Docker Hub 下載映像檔 |
| `docker run` | 用映像檔開一個容器 |

### 02　Git 的四個位置

| 指令 | 用途 |
|---|---|
| `git init` | 新專案開始用 Git 管理，只做一次 |
| `git clone 網址` | 已經有遠端專案時，整個複製下來 |
| `git status` | 看哪些檔案改了、哪些已經放進暫存區 |
| `git add 檔名` | 把修改放進暫存區 |
| `git commit -m "說明"` | 把暫存區存成一個版本 |
| `git remote add origin 網址` | 告訴本機遠端儲存庫在哪裡，只設定一次 |
| `git push`／`git pull` | 送上遠端／從遠端拿回來 |
| `git switch 分支` | 切換到別的分支 |

### 03　Git 多人協作與分支合併

| 指令 | 用途 |
|---|---|
| `git switch -c feature/login` | 開一條新分支並切過去 |
| `git push -u origin feature/login` | 把分支推上 GitHub，之後才能發 PR |
| `git merge origin/main` | 把最新的 main 合進自己的分支，有衝突要在這裡解 |
| `git switch main` + `git pull` | 合併後回到 main，拿到最新版本 |
| `git branch -d 分支名` | 刪掉用完的本機分支 |

### 04　GitHub Actions 自動建置

| 指令或設定 | 用途 |
|---|---|
| `.github/workflows/*.yml` | 流程檔，寫什麼時候觸發、要跑哪些步驟 |
| `docker build -t web:v2 .` | 照 Dockerfile 建置映像檔，`-t` 是名稱和標籤 |
| `docker login` | 登入映像檔倉庫，才有權限推送 |
| `docker push` | 把映像檔推上倉庫 |
| Secrets | 存帳號、密碼、Token 的地方，流程檔用變數讀，不會出現在程式碼裡 |

### 05　映像檔如何變成容器

| 指令 | 用途 |
|---|---|
| `docker pull nginx:alpine` | 下載 nginx 的精簡版映像檔 |
| `docker images` | 看主機上有哪些映像檔 |
| `docker run -d --name web -p 127.0.0.1:8080:80 nginx:alpine` | 在背景開一個叫 web 的容器，主機 8080 對應到容器 80 |

`docker run` 的參數：

- `-d`：在背景執行，終端機可以繼續用。

- `--name web`：幫容器取名字。

- `-p 127.0.0.1:8080:80`：「主機:容器」，左邊是外面、右邊是裡面。

### 06　從主機查看容器

| 指令 | 用途 |
|---|---|
| `docker ps` | 看執行中的容器；加 `-a` 連停止的也列出來 |
| `docker logs web` | 看 web 容器的日誌 |
| `docker exec -it web sh` | 在執行中的容器裡開一個 sh，`-it` 讓我可以打字互動 |
| `nginx -t` | 在容器裡檢查 Nginx 的設定檔有沒有寫錯 |
| `docker stop`／`docker start` | 停止／重新啟動容器 |
| `docker rm` | 移除容器 |

### 07　從筆記到網站發布

| 指令或語法 | 用途 |
|---|---|
| `[[文章名稱]]` | 連到另一篇筆記 |
| `git add`、`git commit`、`git push` | 把寫好的筆記送上 GitHub |
| `git status` | 推之前看這次要送出去的檔案，確認沒有不該公開的東西 |
| `npx quartz build --serve` | 在自己電腦先預覽網站 |

### 09　部落格的兩條上線路線：Pages 和 Docker 映像檔

| 指令或寫法 | 用途 |
|---|---|
| `FROM nginx:alpine` | Dockerfile 的第一行，用 nginx 當底，它負責把網頁送出去 |
| `COPY public /usr/share/nginx/html` | 把做好的網頁複製到 nginx 放網頁的地方 |
| `docker build -t 帳號/study-blog:標籤 .` | 照 Dockerfile 建置映像檔 |
| `docker push 帳號/study-blog:標籤` | 推上 Docker Hub |
| `docker pull`、`docker run -d -p 8080:80 映像檔` | 在伺服器下載並開成容器 |

這些我在 [[容器 3-2 建置快取、dockerignore 與正式版 v2]] 和 [[容器 4-1 把映像檔推上 Docker Hub]] 手動做過一次，5-1 是把同樣的事寫成自動流程。

### 10　Docker Compose：好幾個容器一起跑要想的事

把白板上講的服務、網路、資料卷和啟動順序寫進一個 `compose.yaml`，大概長這樣：

```yaml
services:
  app:            # 容器 A：自己寫的程式
    build: .      # ⑤ 用 Dockerfile build
    ports:
      - "8080:3000"
    depends_on:   # ④ 先開 db 再開 app
      - db
  db:             # 容器 B：別人做好的組件
    image: mysql:8   # ⑤ 直接拉 Image
    volumes:
      - db-data:/var/lib/mysql
volumes:
  db-data:
```

→ 同一個 compose.yaml 裡的服務，會自動放進同一個 network，app 用 `db` 這個名稱就連得到資料庫（①）。`db` 沒有寫 `ports`，外面連不到，只有 app 連得到（③）。

| 指令 | 用途 |
|---|---|
| `docker compose up -d` | 照 compose.yaml 把所有容器建好、在背景啟動 |
| `docker compose ps` | 看這個 compose.yaml 的容器狀態 |
| `docker compose logs -f 服務名` | 看某個容器的日誌 |
| `docker compose down` | 把容器和 network 一起收掉，volume 會留著 |
| `docker compose down -v` | 連 volume 一起刪，資料會不見，要小心 |

我在 [[容器 4-2 用 compose 管理寫作環境]] 用過 compose，不過那次只有一個服務，這張白板講的是好幾個服務一起跑的情況。

## 本章重點

- 這篇是指令速查，照 DevOps 白板的順序排，每張白板對應一組指令。
- 涵蓋 Git、GitHub Actions、Docker、Docker Compose 和部落格發布。
- 觀念先看雲端 5，要實際操作時再回來查指令。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[雲端 7 AWS 指令速查，EC2、VPC、S3、CloudWatch 和 CloudFormation]]
- 回到目錄：[[1 觀念筆記/3 雲端/3 指令速查/index|指令速查]]

## 相關筆記

- [[雲端 4 DevOps 課堂白板圖解]]
%% AI 管理區：結束 %%
