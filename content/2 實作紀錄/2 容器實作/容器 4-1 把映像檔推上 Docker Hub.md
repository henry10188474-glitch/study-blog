---
title: 容器 4-1 把映像檔推上 Docker Hub
date: 2026-12-17
tags:
  - 實作
  - 虛擬化/Docker
description: "把 v2 推上 Docker Hub，再用一台空白環境下載下來跑，模擬交付給同事"
aliases:
  - "容器 4-1 把映像檔推上 Docker Hub"
  - "容器實作/容器 4-1 把映像檔推上 Docker Hub"
draft: false
---

> [!abstract] 這篇在做什麼
> 把做好的 v2 放上 Docker Hub，再開一台全新的環境，確認別人只靠一行指令就能把網站跑起來。

**流程：** 28～29 登入 Docker Hub ➜ 30 貼標籤 ➜ 31 推送 ➜ 32 在空白環境下載執行 ➜ 33 登出

## 一、確認帳號（動作 28）

Docker Hub 就像映像檔的 GitHub。在 My Hub 左側確認帳號是 `henryckc102`，之後的映像檔名稱要用它開頭（圖 1）。

![[附件/實作/容器4-1/28-DockerHub帳號.jpg]]
*圖 1　Docker Hub 的個人帳號*

## 二、登入（動作 29）

```bash
docker login
```

→ 顯示 Login Succeeded，可是仔細看，Username 是 `codespacesdev`（圖 2）。這是 Codespaces 原本就有的登入憑證，不是我的帳號。

![[附件/實作/容器4-1/29a-登入沿用舊憑證.jpg]]
*圖 2　登入成功，但用的是 codespacesdev 的憑證*

> [!bug] 登入成功，卻推不上去
> 再登入一次還是 codespacesdev（圖 3），第一次推送因為權限不足失敗。後來改用自己帳號的個人權杖登入，才推得上去。要換帳號，照畫面的提示先 `docker logout` 再 `docker login`。

## 三、貼上自己帳號的標籤（動作 30）

```bash
docker tag study-blog:v2 henryckc102/study-blog:v2
docker images
```

→ 推到 Docker Hub 的名稱要是「帳號/名稱:標籤」。`docker tag` 不會複製一份，只是多取一個名字，所以兩列的 ID 都是 `e7ae2eb2fa7c`（圖 4）。

![[附件/實作/容器4-1/29b-再次登入與標籤指令.jpg]]
*圖 3　再次登入還是舊帳號，下面是貼標籤的指令*

![[附件/實作/容器4-1/30-v2標籤與ID.jpg]]
*圖 4　兩個名字，同一個映像檔 ID*

## 四、推送（動作 31）

```bash
docker push henryckc102/study-blog:v2
```

→ 每一層都顯示 Pushed，最後一行列出 digest，就是推送成功（圖 5）。digest 像映像檔的指紋，內容一樣才會一樣。

![[附件/實作/容器4-1/31a-推送成功.jpg]]
*圖 5　v2 推送成功*

到 Docker Hub 確認：儲存庫是 Public，別人才下載得到（圖 6）；Tags 裡有 v2（圖 7）。

![[附件/實作/容器4-1/31b-儲存庫公開.jpg]]
*圖 6　儲存庫的 Visibility 是 Public*

![[附件/實作/容器4-1/31c-v2標籤.jpg]]
*圖 7　Tags 區塊列出 v2*

## 五、用空白環境模擬同事的電腦（動作 32）

從 GitHub 的 Blank 範本開第二個 Codespace，裡面沒有部落格的任何檔案（圖 8）。

![[附件/實作/容器4-1/32a-空白環境.jpg]]
*圖 8　全新的空白 Codespace*

```bash
docker run -d -p 8080:80 henryckc102/study-blog:v2
```

→ 這台沒有這個映像檔，所以會自動從 Docker Hub 下載。digest 跟剛剛推送的一樣，代表拿到的是同一份（圖 9）。

![[附件/實作/容器4-1/32b-下載並啟動v2.jpg]]
*圖 9　下載 v2 並啟動容器*

![[附件/實作/容器4-1/32c-新環境首頁.jpg]]
*圖 10　新環境的 8080 打開部落格，三篇文章都在*

## 六、登出（動作 33）

```bash
docker logout
```

→ 回到原本的 Codespace，移除 Docker Hub 的登入憑證（圖 11）。在共用或雲端的環境，用完就登出比較安全。

![[附件/實作/容器4-1/33-登出.jpg]]
*圖 11　登入憑證已移除*

## 本章重點

- 推送前映像檔名稱要有自己的帳號，用 `docker tag` 貼上去。

- 看到 Login Succeeded 還要看 Username，確認是不是自己。

- 交付的時候不用給原始碼，也不用教對方裝環境，給映像檔名稱就好。

上一節：[[容器 3-2 建置快取、dockerignore 與正式版 v2]]｜下一節：[[容器 4-2 用 compose 管理寫作環境]]

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[容器 3-2 建置快取、dockerignore 與正式版 v2]]
- 下一篇：[[容器 4-2 用 compose 管理寫作環境]]
- 回到目錄：[[容器實作紀錄總覽]]

## 相關筆記

- [[雲端 10 資料庫課堂白板圖解，用 Compose 架 PostgreSQL 和 SQL 的 CRUD]]
- [[雲端 5 DevOps 課堂白板圖解]]
- [[雲端 9 Git、Docker 和 GitHub Actions 指令速查]]
%% AI 管理區：結束 %%
