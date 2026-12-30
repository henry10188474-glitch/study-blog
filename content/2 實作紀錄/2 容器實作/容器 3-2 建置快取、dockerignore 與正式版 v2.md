---
title: 容器 3-2 建置快取、dockerignore 與正式版 v2
date: 2026-12-17
tags:
  - 實作
  - 虛擬化/Docker
description: "v1 有 1.53 GB，改用 nginx 只送靜態網頁後，v2 剩 105 MB"
aliases:
  - "容器 3-2 建置快取、dockerignore 與正式版 v2"
  - "容器實作/容器 3-2 建置快取、dockerignore 與正式版 v2"
draft: false
---

> [!abstract] 這篇在做什麼
> v1 可以用，但是很大。這節先看建置快取怎麼省時間，再做一個只放網頁的正式版 v2。

## 一、看 v1 多大，再改一篇文章（動作 22～23）

```bash
docker images study-blog
```

→ 只列出 study-blog 的映像檔，v1 有 1.53 GB（圖 1）。接著在第三篇文章加一行文字，準備重新建置。

![[附件/實作/容器3-2/22-23-v1大小與文章修改.jpg]]
*圖 1　v1 的大小，和文章新加的一行*

## 二、建置快取和 .dockerignore（動作 23～24）

再跑一次 `docker build -t study-blog:v1 .`，裝套件那些步驟都顯示 `CACHED`，直接沿用上次的結果（圖 2）。只有 `COPY . .` 之後要重做，因為文章改了。

> [!tip] 為什麼 Dockerfile 先複製 package.json，最後才複製全部
> Docker 一層一層比對，某一層變了，後面就全部重做。套件很少變、文章常常變，所以把裝套件放前面，改文章時才不用每次重裝。

`.dockerignore` 跟 `.gitignore` 很像，列出建置時不要送進去的東西：

```text
node_modules
public
.git
.quartz-cache
```

→ 這些不是會重新產生，就是網站用不到，送進去只會變慢變大。

![[附件/實作/容器3-2/23-24-快取與dockerignore.jpg]]
*圖 2　CACHED 的步驟，和 .dockerignore 的內容*

### 動畫：哪幾層會 CACHED、哪幾層要重做

四個情境：第一次建置、只改一篇文章、改了 package.json、多階段建置 v2。

<iframe src="../../static/animations/docker-flow.html" width="100%" height="640" style="border:0;border-radius:8px" loading="lazy" title="Docker 映像檔分層和建置快取互動動畫"></iframe>

## 三、建立正式版 Dockerfile.site（動作 25～26）

想法是：Node.js 只有建置的時候需要，網站做好之後都是靜態檔案，用小小的 nginx 送出去就好。第一版長這樣：

```dockerfile
FROM node:22-slim AS build
WORKDIR /usr/src/app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npx quartz build

FROM nginx:alpine
COPY --from=build /usr/src/app/public /usr/share/nginx/html
```

→ 第二階段從 `nginx:alpine` 重新開始，只拿第一階段做好的 `public`，Node.js 和套件都不會跟過來。

第一次建置停在 `npm ci`，exit code: 1（圖 3）。

![[附件/實作/容器3-2/25-26-第一次建置失敗.jpg]]
*圖 3　第一次建置停在 npm ci*

修正的地方有兩個，都在 `npm ci` 前面：

```dockerfile
RUN apt-get update \
    && apt-get install -y --no-install-recommends git \
    && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json .npmrc ./
RUN npm ci
```

→ 先裝 git，再把 `.npmrc`（npm 的設定檔）一起複製進去。

```bash
docker build -f Dockerfile.site -t study-blog:v2 .
```

→ 檔名不是預設的 Dockerfile，所以用 `-f` 指定。這次成功了（圖 4）。

## 四、啟動正式版（動作 26～27）

```bash
docker run -d --name site -p 8081:80 study-blog:v2
```

→ nginx 在容器裡用 80，主機的 8080 已經給 blog 用了，所以換成 8081。

![[附件/實作/容器3-2/26-27-v2建置成功.jpg]]
*圖 4　v2 建置成功，並用 8081 啟動*

![[附件/實作/容器3-2/27-正式版首頁.jpg]]
*圖 5　8081 打開正式版，首頁正常*

## 五、大小比較

| 版本 | 磁碟用量 | 內容大小 | 裡面有什麼 |
|---|---|---|---|
| study-blog:v1 | 1.53 GB | 371 MB | Node.js、套件、Quartz、文章 |
| study-blog:v2 | 105 MB | 29.4 MB | nginx 和做好的網頁 |

## 六、小遊戲：讓 docker build 快一點

🐳 你要幫 1.53 GB 的部落格映像檔瘦身：重排 Dockerfile、整理 .dockerignore，再 30 秒快取快問快答。

<iframe src="../../static/animations/docker-game.html" width="100%" height="460" style="border:0;border-radius:8px" loading="lazy" title="Docker 分層和快取小遊戲"></iframe>

## 本章重點

- 不常變的步驟放前面，才吃得到快取。

- 建置和執行分開，正式版只放真正需要的東西，映像檔小很多。

上一節：[[容器 3-1 查看 Dockerfile 並建置映像檔]]｜下一節：[[容器 4-1 把映像檔推上 Docker Hub]]

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[容器 3-1 查看 Dockerfile 並建置映像檔]]
- 下一篇：[[容器 4-1 把映像檔推上 Docker Hub]]
- 回到目錄：[[容器實作紀錄總覽]]

## 相關筆記

- [[雲端 10 資料庫課堂白板圖解，用 Compose 架 PostgreSQL 和 SQL 的 CRUD]]
- [[雲端 5 DevOps 課堂白板圖解]]
- [[雲端 9 Git、Docker 和 GitHub Actions 指令速查]]
%% AI 管理區：結束 %%
