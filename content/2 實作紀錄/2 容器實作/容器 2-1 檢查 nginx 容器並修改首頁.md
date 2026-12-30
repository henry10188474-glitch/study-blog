---
title: 容器 2-1 檢查 nginx 容器並修改首頁
date: 2026-12-17
tags:
  - 實作
  - 虛擬化/Docker
description: "看容器的日誌、進到容器裡面，把預設首頁改成施工頁"
aliases:
  - "容器 2-1 檢查 nginx 容器並修改首頁"
  - "容器實作/容器 2-1 檢查 nginx 容器並修改首頁"
draft: false
---

> [!abstract] 這篇在做什麼
> 網站跑起來之後，怎麼知道它在做什麼？這節先看日誌，再進到容器裡面，直接改首頁。

## 一、看日誌（動作 12）

```bash
docker logs web
```

→ 列出容器印出來的訊息。看到 `"GET / HTTP/1.1" 200`，代表有人打開首頁，而且成功了（圖 1）。

另外有一筆 404，是瀏覽器自動來要網站圖示 `/favicon.ico`，nginx 沒有這個檔案，不影響網站。

![[附件/實作/容器2-1/12-docker-logs.png]]
*圖 1　首頁請求回傳 200（來源 IP 已遮住）*

## 二、進到容器裡（動作 13）

```bash
docker exec -it web sh
```

→ 在執行中的容器裡開一個終端機。`-it` 是讓我可以互動打字，`sh` 是要執行的程式。提示字元變成 `#`，就代表在容器裡面了。

```bash
ls /usr/share/nginx/html
```

→ 這是 nginx 放網頁的地方，裡面有 50x.html 和 index.html（圖 2）。

![[附件/實作/容器2-1/13a-進入容器列出檔案.png]]
*圖 2　容器裡的網頁目錄*

```bash
cat /usr/share/nginx/html/index.html
```

→ 讀出首頁的內容，標題就是剛剛看到的 Welcome to nginx!（圖 3）。我第一次把 `share` 打成 `shere`，出現 No such file or directory，改對就好了。

![[附件/實作/容器2-1/13b-讀取預設首頁.png]]
*圖 3　預設首頁的 HTML*

## 三、改成施工頁（動作 14）

```bash
echo "<h1>Blog under construction</h1>" > /usr/share/nginx/html/index.html
exit
```

→ `>` 會把文字寫進檔案，原本的內容整個蓋掉。`exit` 離開容器，回到 Codespaces（圖 4）。

![[附件/實作/容器2-1/14a-寫入施工頁.jpg]]
*圖 4　把施工頁寫進 index.html*

重新整理 8080，首頁變成 Blog under construction（圖 5）。

![[附件/實作/容器2-1/14b-施工頁畫面.png]]
*圖 5　瀏覽器看到新的首頁*

## 本章重點

- 網站有問題，先看 `docker logs`。

- `docker exec -it 名稱 sh` 可以進到容器裡面看。

- 這樣改只改到這一個容器，刪掉就沒了，下一節會看到。

上一節：[[容器 1-2 啟動、停止並重啟 nginx 網站]]｜下一節：[[容器 2-2 重建容器與掛載主機資料夾]]

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[容器 1-2 啟動、停止並重啟 nginx 網站]]
- 下一篇：[[容器 2-2 重建容器與掛載主機資料夾]]
- 回到目錄：[[容器實作紀錄總覽]]

## 相關筆記

- [[雲端 10 資料庫課堂白板圖解，用 Compose 架 PostgreSQL 和 SQL 的 CRUD]]
- [[雲端 5 DevOps 課堂白板圖解]]
- [[雲端 9 Git、Docker 和 GitHub Actions 指令速查]]
%% AI 管理區：結束 %%
