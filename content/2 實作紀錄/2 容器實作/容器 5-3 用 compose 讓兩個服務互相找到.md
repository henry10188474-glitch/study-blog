---
title: 容器 5-3 用 compose 讓兩個服務互相找到
date: 2026-12-18
tags:
  - 實作
  - 虛擬化/Docker
description: "網站和檢查服務放進同一份 compose，用服務名稱互相連線，再停站、復站看檢查結果怎麼變"
aliases:
  - "容器實作/容器 5-3 用 compose 讓兩個服務互相找到"
draft: false
---

> [!abstract] 這篇在做什麼
> 把 5-1 做好的網站和一個「每 10 秒檢查一次網站」的服務放進同一份 compose。重點是：容器之間要用**服務名稱**找對方，不能用 localhost。

## 一、寫編排檔，啟動兩個服務（動作 45～46）

先把 5-1 手動開的網站容器移掉，不然名稱會撞到：

```bash
docker rm -f cxcxc-web
```

![[附件/實作/容器5-3/45-01-移除舊網站容器.jpg]]
*圖 1　移除手動啟動的 cxcxc-web*

在專案根目錄新增 `compose.cxcxc.yaml`。原本的 `compose.yaml` 不動，所以之後每個指令都要用 `-f` 指定這份。

```yaml
name: cxcxc
services:
  cxcxc-web:
    container_name: cxcxc-web
    build:
      context: .
      dockerfile: web/Dockerfile
    ports:
      - "8080:80"

  cxcxc-checker:
    container_name: cxcxc-checker
    image: curlimages/curl
    command: sh -c 'while true; do curl -s -o /dev/null -w "%{http_code}\n" http://localhost:8080/healthz; sleep 10; done'
```

- `cxcxc-web`：用 5-1 的 `web/Dockerfile` 建置，主機 8080 接到容器 80。

- `cxcxc-checker`：用只裝了 curl 的小映像檔，每 10 秒呼叫一次 `/healthz`，只印出 HTTP 狀態碼。

```bash
docker compose -f compose.cxcxc.yaml up -d
docker compose -f compose.cxcxc.yaml ps
```

> [!bug] up 0d
> 第一次把 `up -d` 打成 `up 0d`，改回來就好。

ps 看到 `cxcxc-web` 和 `cxcxc-checker` 都是 Up（圖 2）。

![[附件/實作/容器5-3/46-01-compose啟動兩個服務.jpg]]
*圖 2　兩個服務都啟動了*

## 二、檢查服務一直印 000（動作 47）

```bash
docker compose -f compose.cxcxc.yaml logs cxcxc-checker
```

![[附件/實作/容器5-3/47-01-檢查服務回傳000.jpg]]
*圖 3　檢查服務一直印出 000*

000 代表根本連不上。原因是：**在 cxcxc-checker 裡面，localhost 指的是 checker 自己**，不是網站。checker 裡沒有東西在聽 8080，當然連不到。

## 三、改用服務名稱（動作 48）

把第 14 行的網址改成：

```
http://cxcxc-web/healthz
```

- `cxcxc-web`：同一份 compose 裡的服務會在同一個網路，Docker 會幫忙把服務名稱轉成對方的 IP。

- 沒有寫埠號，因為是容器對容器，直接連網站容器裡面的 80。8080 是給主機（我們自己）用的。

![[附件/實作/容器5-3/48-01-改用服務名稱.jpg]]
*圖 4　檢查網址改成服務名稱*

```bash
docker compose -f compose.cxcxc.yaml up -d
docker compose -f compose.cxcxc.yaml logs cxcxc-checker
docker network ls
```

→ 重新 `up -d`，網站繼續跑、checker 重新建立。新的紀錄出現 200，`docker network ls` 也看得到 `cxcxc_default` 這個網路（圖 5）。

![[附件/實作/容器5-3/48-02-回到200與網路清單.jpg]]
*圖 5　檢查結果回到 200，網路清單有 cxcxc_default*

> [!note] 8080 和 80 什麼時候用哪個
> - 從**主機**（或瀏覽器）連：`localhost:8080`
> - 從**另一個容器**連：`cxcxc-web`（預設 80）

## 四、只停網站，看檢查服務發現（動作 49）

> [!bug] 第一次停錯
> 第一次測試的時候不小心把檢查服務也停了，這樣就沒人在看網站。兩個都開回來之後，這次只停網站。

```bash
docker compose -f compose.cxcxc.yaml stop cxcxc-web
```

![[附件/實作/容器5-3/49-07-只停止網站.jpg]]
*圖 6　只停 cxcxc-web*

等十幾秒再看紀錄，出現連續三筆 000，然後把網站開回來：

```bash
docker compose -f compose.cxcxc.yaml logs cxcxc-checker
docker compose -f compose.cxcxc.yaml start cxcxc-web
```

![[附件/實作/容器5-3/49-08-停站出現000.jpg]]
*圖 7　停站時出現三筆 000，接著 start 網站*

再查一次，最後一筆回到 200（圖 8）。

![[附件/實作/容器5-3/49-09-復站回到200.jpg]]
*圖 8　200 → 000 → 200*

> [!tip] 要看最下面
> logs 會把以前的紀錄全部印出來，判斷「現在」的狀態要看最下面那幾筆，不然會被上面舊的 000 騙到。

## 五、收工（動作 50）

```bash
docker compose -f compose.cxcxc.yaml down
docker ps -a
```

→ 一樣要 `-f` 指定這份檔案。down 顯示 3/3：兩個容器和 `cxcxc_default` 網路都移除了。checker 大約花了 10 秒才停掉，講義說這是正常的（它在 sleep 10）。

![[附件/實作/容器5-3/50-01-down收工.jpg]]
*圖 9　down 之後的容器清單*

清單裡還剩 `cxcxc-web-backup-f7d19895`、`web`、`sleepy_liskov`，這三個都已經停止，而且不是這次 compose 開的，所以 down 不會動到它們。

## 本章重點

- 同一份 compose 裡的服務會在同一個網路，可以直接用服務名稱連線。
- 檢查服務一直印 000，是因為一開始用 localhost 找不到網站容器。
- 改用服務名稱 cxcxc-web 之後就連得到。
- 只停網站，檢查服務馬上就發現連不到，再開回來又恢復。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[容器 5-1 從零寫 Dockerfile，單階段到多階段建置]]
- 回到目錄：[[容器實作紀錄總覽]]

## 相關筆記

- [[容器 5-1 從零寫 Dockerfile，單階段到多階段建置]]：這節用的網站就是 5-1 做好的 v2
- [[容器 4-2 用 compose 管理寫作環境]]：第一次用 compose，當時只有一個服務
- [[監控 1-2 讓網站自己報出狀態數字]]：一樣是用服務名稱讓容器互相連線
- [[容器實作紀錄總覽]]
%% AI 管理區：結束 %%
