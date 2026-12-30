---
title: 容器 5-1 從零寫 Dockerfile，單階段到多階段建置
date: 2026-12-18
tags:
  - 實作
  - 虛擬化/Docker
description: "自己寫 Dockerfile：v1 只把原文丟給 nginx，v2 用多階段建置先跑 Quartz 再交給 nginx"
aliases:
  - "容器實作/容器 5-1 從零寫 Dockerfile，單階段到多階段建置"
draft: false
---

> [!abstract] 這篇在做什麼
> 前面都是用專案附的 Dockerfile。這節自己從零寫一份：第一版只用一個 `FROM`，第二版改成多階段建置，先用 Node.js 把文章建成網頁，再交給 nginx 送出去。

## 一、準備 nginx 設定和新文章（動作 41）

```bash
mkdir web
```

在 `web/` 放 nginx 的設定檔，新文章放進原本的 `content/`。

> [!note]- 點開看細節
> ```nginx
> server {
> listen 80;
> root /usr/share/nginx/html;
> location / {
> try_files $uri $uri.html $uri/ =404;
> }
> location = /healthz {
> return 200 "ok\n";
> }
> }
> ```
>
> - `listen 80`：nginx 聽 80 埠。
>
> - `try_files $uri $uri.html ...`：網址沒打副檔名的時候，會自己試著加上 `.html` 去找檔案。
>
> - `location = /healthz`：健康檢查用的網址，直接回 200 和 `ok`。

![[附件/實作/容器5-1/41-01-nginx設定.jpg]]
*圖 1　web/default.conf*

文章 `content/cloud-ai-big-picture.md` 有標題、兩個小節和清單，後面拿同一篇比較 v1 和 v2 看起來差在哪。

![[附件/實作/容器5-1/41-02-新文章.jpg]]
*圖 2　新文章 cloud-ai-big-picture.md*

> [!tip] /healthz 只代表 nginx 活著
> `/healthz` 回 200 不代表網站內容是對的，首頁和文章還是要自己打開看一次。

## 二、只用一個 FROM 做第一版（動作 42）
> [!note]- 點開看細節
> ```dockerfile
> FROM nginx:alpine
> COPY web/default.conf /etc/nginx/conf.d/default.conf
> COPY content/cloud-ai-big-picture.md /usr/share/nginx/html/
> RUN nginx -t
> EXPOSE 80
> ```

- `FROM nginx:alpine`：用小型的 nginx 當基底。

> [!note]- 點開看細節
> - 兩個 `COPY`：把設定檔和文章原文放進映像檔。
>
> - `RUN nginx -t`：建置的時候就檢查設定檔有沒有寫錯，錯了直接建置失敗，不用等到開容器才發現。
>
> ```bash
> docker build -t cxcxc-web:v1 -f web/Dockerfile .
> docker run -d --name cxcxc-web -p 8080:80 cxcxc-web:v1
> ```
>
> → `-f web/Dockerfile` 指定用哪一份 Dockerfile，最後的 `.` 是建置的範圍（整個專案資料夾）。建置顯示 10/10 FINISHED（圖 3），啟動後回傳容器 ID（圖 4）。

![[附件/實作/容器5-1/42-01-Dockerfile與v1建置.jpg]]
*圖 3　v1 的 Dockerfile 和建置過程*

![[附件/實作/容器5-1/42-02-v1容器啟動.jpg]]
*圖 4　把主機 8080 接到容器 80*

> [!note]- 點開看細節
> ```bash
> curl localhost:8080/healthz
> curl localhost:8080/cloud-ai-big-picture.md
> ```
>
> > [!bug] localhost 打錯字
> > 第一次打成 `loclhost`，curl 找不到主機。改回來之後收到 `ok`，也讀到文章原文，看得到 `#` 和 `-` 這些 Markdown 符號（圖 5）。

![[附件/實作/容器5-1/42-03-健康檢查與原文.jpg]]
*圖 5　/healthz 回 ok，文章是 Markdown 原文*

再到 Codespaces 的「連接埠」分頁，按 8080 那列的地球圖示打開網站（圖 6）。連接埠維持私人，只有自己看得到。

![[附件/實作/容器5-1/42-04-連接埠8080.jpg]]
*圖 6　連接埠分頁的 8080*

首頁是「Welcome to nginx!」（圖 7）。這是講義預期的結果：v1 只放了一個 `.md` 檔，首頁還是 nginx 預設的 `index.html`。

![[附件/實作/容器5-1/42-05-v1首頁nginx歡迎頁.jpg]]
*圖 7　v1 的首頁還是 nginx 歡迎頁*

## 三、改成多階段建置做第二版（動作 43）

v1 讀者只看得到原文。v2 先用 Node.js 跑 `npx quartz build` 把文章建成網頁，再把做好的網頁交給 nginx。

> [!note]- 點開看細節
> ```dockerfile
> FROM node:22-slim AS build
> WORKDIR /usr/src/app
> COPY package.json package-lock.json .npmrc ./
> RUN npm ci
> COPY . .
> RUN npx quartz build
>
> FROM nginx:alpine
> COPY web/default.conf /etc/nginx/conf.d/default.conf
> COPY --from=build /usr/src/app/public /usr/share/nginx/html
> RUN nginx -t
> EXPOSE 80
> ```
>
> - 第 1 行 `AS build`：幫第一階段取名字叫 build。
>
> - 第 1～6 行：在 Node.js 裡裝套件、建置網站，網頁會出現在 `public/`。
>
> - 第 8 行開始是第二階段，重新從 nginx 開始。
>
> - 第 10 行 `COPY --from=build`：只從第一階段拿 `public/` 這個資料夾。Node.js 和套件都不會留在最後的映像檔裡，所以會小很多。

![[附件/實作/容器5-1/43-01-多階段Dockerfile.jpg]]
*圖 8　v2 的 web/Dockerfile*

> [!note]- 點開看細節
> > [!bug] npm ci 失敗
> > 第一次建置卡在 `npm ci`。對照專案原本的 `Dockerfile.site`，發現它連 `.npmrc` 一起複製。第 3 行補上 `.npmrc` 之後就裝得起來了。
>
> ```bash
> docker build -t cxcxc-web:v2 -f web/Dockerfile .
> docker run -d --name cxcxc-web -p 8080:80 cxcxc-web:v2
> ```
>
> → 容器名稱一樣叫 `cxcxc-web`，所以 v1 的容器要先讓開。我沒有直接刪，留成 `cxcxc-web-backup-f7d19895`，萬一要回復可以用。

![[附件/實作/容器5-1/43-02-v2建置成功.jpg]]
*圖 9　Quartz 建置完成，網頁複製到 nginx，設定檢查也通過*

![[附件/實作/容器5-1/43-03-v2容器驗證.jpg]]
*圖 10　/healthz 回 ok，首頁和文章都回 HTTP 200*

用同一個 8080 打開，首頁已經變成部落格（圖 11）。左邊「探索」多了新文章，點進去是排好版的文章頁，有標題、日期、內文和目錄（圖 12）。

![[附件/實作/容器5-1/43-04-Quartz首頁.jpg]]
*圖 11　v2 首頁：小雲的學習部落格*

![[附件/實作/容器5-1/43-05-雲端與AI文章.jpg]]
*圖 12　/cloud-ai-big-picture 文章頁*

> [!note] v1 和 v2 差在哪
> v1 要打 `.md` 才看得到原文；v2 不用打副檔名，看到的是 Quartz 做好的網頁。

## 四、對照 Quartz 原本的 Dockerfile（動作 44）

```bash
cat Dockerfile
```

![[附件/實作/容器5-1/44-01-Quartz原附Dockerfile.jpg]]
*圖 13　專案根目錄的 Dockerfile*

| 比較 | 根目錄的 Dockerfile | 我寫的 web/Dockerfile（v2） |
|---|---|---|
| 第一階段 | 裝 Git、套件和 Quartz 外掛 | 裝套件，建好靜態網頁 |
| 第二階段 | 還是 Node.js，複製專案和建置環境 | 換成 nginx，只拿 `public/` |
| 怎麼啟動 | `CMD` 執行 `npx quartz build --serve` | 用 nginx 映像檔本來的啟動方式 |
| 連接埠 | 沒寫 `EXPOSE`，執行時一樣可以 `-p` | `EXPOSE 80`，執行時加 `-p 8080:80` |

> [!note]- 點開看細節
> > [!summary] 我的理解
> > 原本那份是「預覽版」：容器開起來才用 Quartz 建置，一邊提供網頁。我寫的 v2 是「先做好再送」：建置的時候網頁就做完了，容器裡只剩 nginx 負責送檔案。

## 本章重點

- 第一版只用一個 FROM，把原文直接丟給 nginx，讀者看到的只是原始檔。
- 第二版用多階段建置：第一階段跑 Quartz 把文章轉成網頁，第二階段只把結果交給 nginx。
- 多階段建置讓最後的映像檔只留需要的東西，比較小也比較安全。
- 對照 Quartz 原本的 Dockerfile，可以看出正式版多做了哪些事。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[容器 4-2 用 compose 管理寫作環境]]
- 下一篇：[[容器 5-3 用 compose 讓兩個服務互相找到]]
- 回到目錄：[[容器實作紀錄總覽]]

## 相關筆記

- [[容器 3-2 建置快取、dockerignore 與正式版 v2]]：一樣是 nginx 送靜態網頁，那時用的是專案附的 Dockerfile.site
- [[容器 5-3 用 compose 讓兩個服務互相找到]]：下一節把這個 v2 網站放進 compose，再加一個檢查服務
- [[容器實作紀錄總覽]]
%% AI 管理區：結束 %%
