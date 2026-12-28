---
title: Trivy 上線前資安檢查（上），系統層把映像檔漏洞從 66 個降到 0
date: 2026-12-28
tags:
  - 實作
  - 資安
  - 資安/Trivy
  - 虛擬化/Docker
description: "用 Trivy 掃公司部落格的 Docker 映像檔，從 66 個漏洞開始，換新版基底映像檔、再用 apk upgrade 補上上游還沒跟上的修補，系統層歸零，最後確認網站和 /healthz 都正常"
draft: false
---

> [!abstract] 這篇在做什麼
> 公司部落格 cxcxc-web 要上線，資安規定上線前要交掃描結果，有修補方法的嚴重問題要先處理。這篇用 Trivy 掃映像檔裡的作業系統套件（系統層），把漏洞從 66 個一路降到 0。對照講義「上線前資安檢查的主流路線－Trivy」的動作 1～10。

> [!info] 三層檢查
> | 檢查層 | 檢查什麼 | 指令 | 在哪一篇 |
> |---|---|---|---|
> | 系統層 | 映像檔裡的作業系統套件漏洞 | `trivy image cxcxc-web` | 這篇 |
> | 軟體專案層 | 專案用的套件，和不該放進 repo 的金鑰 | `trivy fs .` | [[Trivy 上線前資安檢查（下），軟體專案層和封裝層]] |
> | 封裝層 | Dockerfile 的寫法和保護設定 | `trivy config web/` | [[Trivy 上線前資安檢查（下），軟體專案層和封裝層]] |
>
> Trivy 只檢查上線前的靜態東西（映像檔、資料夾、設定檔），容器跑起來之後有人連進去做什麼，不在這次範圍。

## 一、準備環境（動作 1、2）

到老師的範本 `cxcxc-io/cxcxc-security-lab`，按 **Use this template → Create a new repository** 在自己帳號建一份，再從自己的 repo 開 Codespaces。之後的指令都在 Codespaces 的終端機打，不是自己電腦。

![[附件/實作/trivy/t01.jpg]]
*圖 1　從範本建立自己的 repo（動作 1）*

> [!warning] 遇到的問題：too many codespaces running
> 第一次開 Codespaces 時出現「You have too many codespaces running」，是以前上課開的 Codespaces 還在跑。到 github.com/codespaces 把舊的 **Stop** 掉就好。Stop 只是關機，Delete 才會把沒 push 的東西刪掉。

Trivy 今年 3 月出過惡意版本的事件，所以安裝時要自己指定版本，照講義裝 **v0.77.0**。第一次照抄指令，出現 `Permission denied`：

![[附件/實作/trivy/t02a.jpg]]
*圖 2　沒有權限寫入 /usr/local/bin（動作 2）*

`/usr/local/bin` 是系統資料夾，要管理員權限，所以在 `sh` 前面加上 `sudo`：

```bash
curl -sfL https://raw.githubusercontent.com/aquasecurity/trivy/v0.77.0/contrib/install.sh | sudo sh -s -- -b /usr/local/bin v0.77.0
trivy --version
```
→ 下載 v0.77.0 的安裝腳本，用管理員權限裝到 `/usr/local/bin`，再確認版本

![[附件/實作/trivy/t02b.jpg]]
*圖 3　加 sudo 之後安裝成功，版本是 0.77.0（動作 2）*

## 二、建映像檔、第一次掃描（動作 3、4）

`compose.yaml` 已經寫好照 `web/Dockerfile` 建置。Dockerfile 分兩段：第一段用 Quartz 把 Markdown 轉成網頁，第二段放進 nginx，第二段才是真正上線的那一包。

```bash
docker compose build
```
→ 照 compose.yaml 建出映像檔 cxcxc-web

![[附件/實作/trivy/t03.jpg]]
*圖 4　映像檔 cxcxc-web 建置完成（動作 3）*

```bash
trivy image cxcxc-web
```
→ 掃描映像檔裡的已知漏洞，第一次會先下載漏洞資料庫

![[附件/實作/trivy/t04.jpg]]
*圖 5　基底是 alpine 3.17.7，總共 66 個漏洞（動作 4）*

> [!note] 核對
> 66 個（LOW 28、MEDIUM 25、HIGH 11、CRITICAL 2），跟講義一樣。上面那行 WARN 是說這版 Alpine 官方已經不支援、不會再出安全更新。

## 三、先看最要緊的（動作 5）

清單太長，先只看高風險和嚴重的：

```bash
trivy image --severity HIGH,CRITICAL cxcxc-web
```
→ `--severity` 只篩出 HIGH 和 CRITICAL

![[附件/實作/trivy/t05a.jpg]]
*圖 6　篩選後剩 13 個（動作 5）*

| 欄位 | 怎麼看 |
|---|---|
| Library | 出問題的系統套件，例如 curl、libssl3 |
| Vulnerability | 漏洞編號（CVE），右邊有 AVD 說明連結 |
| Severity | 嚴重程度 |
| Installed Version | 映像檔裡現在裝的版本 |
| Fixed Version | 已經出修補的版本，**這欄有值就代表有辦法修** |

![[附件/實作/trivy/t05b.jpg]]
*圖 7　curl 現在是 8.5.0-r0，修補版是 8.9.0-r0（動作 5）*

![[附件/實作/trivy/t05c.jpg]]
*圖 8　OpenSSL 的 libssl3 現在是 3.0.12-r4，修補版是 3.0.15-r0（動作 5）*

## 四、找出漏洞從哪來，換新基底（動作 6、7）

13 個全部是 Alpine 系統套件，不是部落格自己寫的程式。打開 `web/Dockerfile`，第二段寫死了舊的 `nginx:1.24-alpine`，連帶把舊版 Alpine 也鎖住了。把它改成：

```dockerfile
FROM nginx:1.30.9-alpine
```
→ 換成新版 nginx，而且寫固定版號，每次建出來才會一樣

![[附件/實作/trivy/t06.jpg]]
*圖 9　Dockerfile 第二段改成 nginx:1.30.9-alpine（動作 6）*

> [!warning] 遇到的問題：FROM: command not found
> 一開始我把 `FROM nginx:1.30.9-alpine` 打在終端機，出現 `FROM: command not found`。這行是要寫進 Dockerfile 的內容，不是指令。講義寫「直接複製貼上（檔名）」的是改檔案，寫「在終端機打」的才是打指令。

改完重新建置、再掃一次：

```bash
docker compose build
trivy image --severity HIGH,CRITICAL cxcxc-web
```

![[附件/實作/trivy/t07a.jpg]]
*圖 10　重新建置完成（動作 7）*

![[附件/實作/trivy/t07b.jpg]]
*圖 11　基底換成 alpine 3.24.4，CRITICAL 歸零，剩 9 個 HIGH（動作 7）*

## 五、補上上游還沒跟上的修補（動作 8、9）

剩下的 9 個都跟 busybox 有關，分在 busybox、busybox-binsh、ssl_client 三個套件。現在裝的是 1.37.0-r31，Fixed Version 是 r32、r33、r35，代表 Alpine 已經出修補版了。

![[附件/實作/trivy/t08a.jpg]]
*圖 12　busybox 現在是 1.37.0-r31，修補版到 1.37.0-r35（動作 8）*

![[附件/實作/trivy/t08b.jpg]]
*圖 13　busybox-binsh 也是同樣的漏洞（動作 8）*

講義要點開 AVD 連結看說明，再到 Alpine 安全追蹤網站（security.alpinelinux.org）對照。結論是 Alpine 修好了，只是上游的 nginx 映像檔還沒重建，修補還沒傳到我們這一層。上線不能乾等，所以在 Dockerfile 第二段 FROM 下面加一行：

```dockerfile
RUN apk upgrade --no-cache
```
→ 建置時把系統套件升級到最新；`--no-cache` 是不把套件清單快取留在映像檔裡，映像檔才不會變大

![[附件/實作/trivy/t09a.jpg]]
*圖 14　FROM 下面加上 RUN apk upgrade --no-cache（動作 9）*

![[附件/實作/trivy/t09b.jpg]]
*圖 15　建置時多了 apk upgrade 這一步（動作 9）*

再掃一次，這次不加篩選：

![[附件/實作/trivy/t09c.jpg]]
*圖 16　全部等級的漏洞都是 0，系統層歸零（動作 9）*

## 六、確認網站還正常（動作 10）

升級套件後要確認網站沒被改壞：

```bash
docker compose up -d
```
→ 在背景啟動容器，主機的 8080 埠接到容器的 80 埠

![[附件/實作/trivy/t10a.jpg]]
*圖 17　容器 cxcxc-web 啟動（動作 10）*

到下方「連接埠」分頁打開 8080 的轉送網址（網址已遮蔽）：

![[附件/實作/trivy/t10b.jpg]]
*圖 18　連接埠分頁的 8080（動作 10）*

![[附件/實作/trivy/t10c.jpg]]
*圖 19　部落格首頁正常顯示（動作 10）*

網址後面加上 `/healthz`，畫面只出現 `ok`，代表 nginx 的健康檢查也正常，下一篇動作 15 會用到它。

![[附件/實作/trivy/t10d.jpg]]
*圖 20　/healthz 回傳 ok（動作 10）*

## 七、小結

系統層的漏洞 66 → 13（只看高風險）→ 9（換新基底）→ 0（apk upgrade）。

- **漏洞大多來自基底映像檔**，不是自己寫的程式，所以先看 Dockerfile 的 `FROM`

- **基底映像檔要寫固定版號**，建置結果才會每次一樣

- **修完一定要再掃一次、再確認網站能開**，不能只看數字

%% AI 管理區：開始 %%
## 相關筆記

- [[Trivy 上線前資安檢查（下），軟體專案層和封裝層]]：接著掃專案資料夾和 Dockerfile
- [[容器 4-1 把映像檔推上 Docker Hub]]
- [[DevOps 課堂白板圖解]]
- [[AWS 課程回顧白板圖解，從架構、CloudFormation 到 DevSecOps]]：DevSecOps 的「每一關都檢查安全」
%% AI 管理區：結束 %%
