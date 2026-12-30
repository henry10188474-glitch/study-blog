---
title: 容器 6-2 Trivy 上線前資安檢查（下），軟體專案層和封裝層
date: 2026-12-28
tags:
  - 實作
  - 資安
  - 資安/Trivy
  - 虛擬化/Docker
description: "用 trivy fs 掃專案資料夾，抓出 .env 裡的 Stripe 金鑰並移出 repo；再用 trivy config 檢查 Dockerfile，補上 HEALTHCHECK，暫時不修的 DS-0002 寫進 .trivyignore，三層都歸零"
aliases:
  - "資安實作/Trivy 上線前資安檢查（下），軟體專案層和封裝層"
draft: false
---

> [!abstract] 這篇在做什麼
> [[容器 6-1 Trivy 上線前資安檢查（上），系統層把映像檔漏洞從 66 個降到 0|上一篇]]把映像檔的系統漏洞清零了，這篇接著檢查兩層：專案資料夾裡的套件和金鑰（軟體專案層），以及 Dockerfile 的寫法（封裝層）。對照講義「上線前資安檢查的主流路線－Trivy」的動作 11～16。

## 一、軟體專案層：掃專案資料夾（動作 11）

映像檔裡只放了建好的網頁，建置時用的套件清單（`package-lock.json`）和 repo 裡的其他檔案，`trivy image` 都看不到，所以要另外掃：

```bash
trivy fs .
```
→ `fs` 是 filesystem，掃資料夾；最後的 `.` 代表目前這個資料夾，也就是整個專案

![[附件/實作/trivy/t11a.jpg]]
*圖 1　套件漏洞 0，.env 有 1 個 CRITICAL 機密（動作 11）*

![[附件/實作/trivy/t11b.jpg]]
*圖 2　.env 第 3 行是 Stripe 金鑰（動作 11）*

> [!note]- 點開看細節
> > [!note] 核對
> > `package-lock.json` 套件漏洞 0（乾淨也是一種要記下來的結果），`.env` 第 3 行 `STRIPE_SECRET_KEY` 是 CRITICAL，跟講義一樣。這是範例用的假金鑰。
> >
> > 中間那行 WARN 是說 `quartz/util/emojimap.json` 有 14 MB，掃起來比較吃記憶體，可以用 `--skip-files` 跳過，不是錯誤。

## 二、把金鑰移出 repo（動作 12、13）

只要拿得到這個 repo 的人，都看得到 `.env` 裡的金鑰。刪掉檔案，再在 `.gitignore` 最後面加一行 `.env`，以後不小心建了也不會被 commit 上去。

```bash
rm .env
```
→ 刪掉 .env

![[附件/實作/trivy/t12.jpg]]
*圖 3　.gitignore 第 14 行加上 .env，並刪掉 .env（動作 12）*

> [!warning] 刪掉檔案不等於金鑰安全了
> 刪掉之後只是目前版本看不到，金鑰還留在 Git 以前的 commit 裡，翻歷史紀錄就找得到。真實專案遇到這種情況，要**馬上到 Stripe 把那組金鑰作廢、重新申請一組**。金鑰一旦被 commit 進 Git，就當作已經外洩。

刪掉之後再掃一次，`.env` 那一列不見了：

![[附件/實作/trivy/t13.jpg]]
*圖 4　軟體專案層歸零（動作 13）*

## 三、封裝層：檢查 Dockerfile（動作 14）

映像檔沒有漏洞，不代表打包方式就安全。

```bash
trivy config web/
```
→ `config` 檢查設定檔的寫法，這裡掃 `web/` 資料夾裡的 Dockerfile

![[附件/實作/trivy/t14a.jpg]]
*圖 5　27 項檢查，25 項通過、2 項沒過（動作 14）*

![[附件/實作/trivy/t14b.jpg]]
*圖 6　沒過的是 DS-0002 和 DS-0026（動作 14）*

> [!note]- 點開看細節
> | 規則 | 嚴重程度 | 問題是什麼 |
> |---|---|---|
> | DS-0002 | HIGH | 沒有用 `USER` 指定非 root 使用者，容器預設用 root 跑，被入侵時比較容易逃出容器 |
> | DS-0026 | LOW | 沒有 `HEALTHCHECK`，網站卡住了 Docker 也不會知道 |
>
> 看結果時的重點是：**規則編號、嚴重程度、對應到 Dockerfile 第幾行**。

## 四、補上健康檢查（動作 15）

`web/default.conf` 本來就有 `/healthz`（上一篇動作 10 測過會回傳 ok），所以在 Dockerfile 第二段加上：

> [!note]- 點開看細節
> ```dockerfile
> HEALTHCHECK CMD wget -qO- http://127.0.0.1/healthz || exit 1
> ```
> → Docker 定期用 wget 去問 `/healthz`，問不到（`|| exit 1`）就算不健康

![[附件/實作/trivy/t15a.jpg]]
*圖 7　Dockerfile 第 16 行加上 HEALTHCHECK（動作 15）*

> [!note]- 點開看細節
> > [!tip] 為什麼寫 127.0.0.1 不寫 localhost
> > 在這個 Alpine 環境裡，`localhost` 會先走 IPv6，連不到 nginx，狀態會一直卡在 starting。
>
> 重新建置、啟動，再看狀態：
>
> ```bash
> docker compose build
> docker compose up -d
> docker compose ps
> ```

![[附件/實作/trivy/t15b.jpg]]
*圖 8　重新建置完成（動作 15）*

![[附件/實作/trivy/t15c.jpg]]
*圖 9　剛啟動時是 health: starting（動作 15）*

剛啟動時是 `health: starting`，代表 Docker 還在做第一次檢查，不是失敗。過一陣子再看：

![[附件/實作/trivy/t15d.jpg]]
*圖 10　STATUS 變成 healthy（動作 15）*

## 五、暫時不修的寫進例外清單（動作 16）

要解決 DS-0002，要換成不用 root 的 `nginx-unprivileged:alpine`，但講義實測那個映像檔反而掃出一百多個漏洞，還有 CRITICAL，換了更糟。所以先不修，但不能每次都報錯，也不能偷偷忽略，要寫進 `.trivyignore` 並留下理由：

> [!note]- 點開看細節
> ```text
> # 改用無 root 映像檔（nginx-unprivileged:alpine）漏洞反而超過百個，暫緩切換待上游收斂
> DS-0002
> ```
> → `#` 開頭是註解，寫理由；下一行是要放行的規則編號

> [!warning] 遇到的問題：.trivyignore 放錯資料夾
> 第一次我把 `.trivyignore` 建在 `web/` 資料夾裡面，再掃一次 DS-0002 還是在。Trivy 是從**下指令的位置**（專案根目錄）找 `.trivyignore`，放在 `web/` 它找不到。

![[附件/實作/trivy/t16a.jpg]]
*圖 11　.trivyignore 放到 web 資料夾裡了（動作 16）*

![[附件/實作/trivy/t16b.jpg]]
*圖 12　放錯位置，DS-0002 還是被報出來（動作 16）*

> [!note]- 點開看細節
> 搬到根目錄再掃一次：
>
> ```bash
> mv web/.trivyignore .trivyignore
> trivy config web/
> ```
> → 把檔案從 web/ 搬到目前的資料夾（專案根目錄），再檢查一次

![[附件/實作/trivy/t16c.jpg]]
*圖 13　封裝層歸零（動作 16）*

## 本章重點

三層都歸零了：

> [!note]- 點開看細節
> | 檢查層 | 一開始 | 現在 |
> |---|---|---|
> | 系統層 `trivy image` | 66 個漏洞 | 0 |
> | 軟體專案層 `trivy fs .` | 1 個 CRITICAL 機密 | 0 |
> | 封裝層 `trivy config web/` | 2 項沒過 | 0（DS-0002 有理由放進例外清單） |
>
> - **trivy image 看不到 repo 裡的檔案**，專案資料夾要用 `trivy fs` 另外掃
>
> - **金鑰 commit 進 Git 就當作外洩**，要作廢重發，不能只刪檔案
>
> - **不是每個問題都要馬上修**，修了更糟的可以先不修，但理由要寫下來讓大家看得到
>
> - **設定檔要放在工具找得到的位置**，放錯了就跟沒寫一樣
>
> 下一步是動作 17、18：三層一起存成報告檔，`git push` 交出去。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[容器 6-1 Trivy 上線前資安檢查（上），系統層把映像檔漏洞從 66 個降到 0]]
- 下一篇：[[容器實作紀錄總覽]]
- 回到目錄：[[2 實作紀錄/2 容器實作/index|容器實作]]

## 相關筆記

- [[容器 6-1 Trivy 上線前資安檢查（上），系統層把映像檔漏洞從 66 個降到 0]]
- [[容器 4-2 用 compose 管理寫作環境]]
- [[K8s 5 Kubernetes Pod 進階觀念，生命週期、探針、標籤和調度]]：K8s 的探針跟 HEALTHCHECK 是同一個觀念
- [[雲端 6 AWS 課堂白板圖解|AWS 課堂白板圖解・第三部分]]
%% AI 管理區：結束 %%
