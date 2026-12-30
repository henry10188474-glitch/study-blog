---
title: 暖身賽 R2 建置篇，在 AWS 上開 Luanti 遊戲伺服器
date: 2026-12-25
tags:
  - 實作
  - 雲端
  - 虛擬化/Docker
description: "暖身賽擔任 R2 主機工程師：用 CloudFormation 開 EC2、Docker 跑 Luanti、拿掉 SSH、驗收 T02～T05、開 Prometheus 指標，以及停機測試"
aliases:
  - "暖身賽/暖身賽 R2 建置篇，在 AWS 上開 Luanti 遊戲伺服器"
  - "AWS實作/暖身賽 R2 建置篇，在 AWS 上開 Luanti 遊戲伺服器"
draft: false
---

> [!abstract] 這篇在做什麼
> 考前暖身課分組在 AWS 維運 Luanti 遊戲伺服器，我負責 R2 主機工程師。這篇是 12/21～12/23 把主機建好、驗收、接上監控的過程。

考試前的暖身課，老師讓我們分組在 AWS 上維運一台 Luanti 遊戲伺服器（Luanti 就是以前的 Minetest，類似 Minecraft 的開源遊戲）。前幾天先把伺服器、監控、備份建好，最後一天正式演練，其他組會來「攻擊」我們，我們要發現問題、把伺服器救回來。

組上分成六個角色，我負責 **R2 主機工程師**，任務是 T01～T05：

- T01：用 EC2 + Docker 開 Luanti 伺服器

- T02：Elastic IP，停機再開機後 IP 不能變

- T03：硬碟用 gp3、要加密，機型 t3.micro

- T04：主機開機後，伺服器要自己跑起來

- T05：所有資源貼上同一組標籤

這篇是 12/21～12/23 的建置過程，12/24 演練的部分寫在下一篇。

## 一、主機的基本設定

| 項目 | 設定 |
|---|---|
| 區域 | 雪梨 ap-southeast-2（全組資源都開在這） |
| 作業系統 | Ubuntu Server 24.04 |
| 機型 | t3.micro |
| 硬碟 | 系統碟 10 GiB、存檔碟 20 GiB（掛在 /data），都是 gp3 |
| 遊戲版本 | Luanti 5.18.1（客戶端也要裝 5.18.1 才連得進來） |
| 對外開的埠 | 只有 UDP 30000（遊戲用） |
| 標籤 | Project = luanti-warmup、Team = Token_running_Out |
| 管理方式 | Session Manager（不開 SSH） |

## 二、用 CloudFormation 開主機

主機是組員用 CloudFormation 開的，一個堆疊就把安全群組、EC2、兩顆硬碟、Elastic IP 一起建好。

> [!note]- 點開看細節
> 一開始遇到一個問題：範本的 User Data 會去 `git clone` 我們組的 repo 拿 `docker-compose.yml`，可是那時候 repo 是私人的，clone 失敗，伺服器沒有跑起來。後來組員手動把 `docker-compose.yml` 放到主機的 `/opt/luanti`，才把伺服器開起來。

## 三、docker-compose 設定

伺服器是用 linuxserver 做好的 Luanti 映像檔跑在 Docker 裡，設定都寫在 `/opt/luanti/docker-compose.yml`：

> [!note]- 點開看細節
> ```yaml
> services:
>   luanti:
>     image: lscr.io/linuxserver/luanti:5.18.1
>     container_name: luanti
>     environment:
>       - PUID=1000
>       - PGID=1000
>       - TZ=Asia/Taipei
>       - "CLI_ARGS=--gameid devtest"
>     volumes:
>       - /data/luanti:/config/.minetest
>     ports:
>       - "30000:30000/udp"
>       - "127.0.0.1:30001:30001"
>     restart: unless-stopped
> ```
>
> 幾個比較重要的地方：
>
> - `image` 指定 5.18.1，不用 latest，免得哪天映像檔更新了版本對不上
>
> - `CLI_ARGS=--gameid devtest`：開的是 Luanti 內建的測試用遊戲 devtest，這是照官方 README 的範例填的
>
> - `volumes`：世界存檔放在存檔碟 `/data/luanti`，就算容器砍掉重建，存檔也還在
>
> - `restart: unless-stopped`：主機重開機後 Docker 會自己把容器叫起來，T04 就是靠這一行
>
> - `127.0.0.1:30001`：給 Prometheus 指標用的，只有主機自己連得到（第七段會講）
>
> 用 `docker compose config` 可以檢查設定檔有沒有寫錯，有錯它會直接報錯（圖 1）。

![[附件/實作/warmup/build-01.jpg]]
*圖 1　docker compose config 檢查設定，紅框是遊戲種類、版本和 30001 埠*

## 四、確認伺服器有跑起來

用 `sudo docker logs --tail 20 luanti` 看容器的最後 20 行日誌，看到版本是 5.18.1，最後出現 `listening on [::]:30000`，代表伺服器已經在 30000 埠等玩家連線了（圖 2）。

![[附件/實作/warmup/build-02.jpg]]
*圖 2　Luanti 啟動日誌，版本 5.18.1、在 30000 埠監聽*

## 五、拿掉 SSH，改用 Session Manager

一開始安全群組除了 UDP 30000，還開了 TCP 22 給 EC2 Instance Connect 用，這不符合 T06（只能開遊戲需要的埠）。

> [!note]- 點開看細節
> 我改 CloudFormation 範本，把 22 埠那行拿掉再更新堆疊，現在只剩 UDP 30000。之後管理主機都用 **Session Manager**（EC2 → 連線 → Session Manager），不用開任何埠。
>
> 這裡學到一件事：既然主機是 CloudFormation 開的，要改防火牆就要改範本再更新堆疊，不要直接在主控台改，不然堆疊記錄的設定會跟實際對不上。

## 六、T02～T05 驗收

| 任務 | 怎麼驗收 | 結果 |
|---|---|---|
| T02 | 停機再開機，比對前後的 Elastic IP | 一樣 |
| T03 | 看兩顆硬碟的類型和加密 | 都是 gp3、已加密 |
| T04 | 停機再開機，不登入主機 | 伺服器自己起來 |
| T05 | 用標籤篩選資源 | EC2、兩顆硬碟、兩個 S3 桶都篩得出來 |

硬碟用 `Project` 標籤篩選，兩顆都是 gp3，大小 20 GiB 和 10 GiB（圖 3）。

![[附件/實作/warmup/build-03.jpg]]
*圖 3　兩顆硬碟都是 gp3（磁碟區 ID 和帳號已遮蔽）*

> [!note]- 點開看細節
> T05 用 Resource Explorer 搜 `Project=luanti-warmup`，除了我的 EC2 和硬碟，組員做的 S3、Flow Logs、告警、SNS 也都有貼同一組標籤（圖 4）。

![[附件/實作/warmup/build-04.jpg]]
*圖 4　用標籤搜到全組的資源（資源 ID 已遮蔽）*

## 七、User Data 不再從 GitHub 下載

原本 User Data 要從 GitHub 下載 repo，repo 一改成私人就會失敗。而且主機平常根本用不到 GitHub，為了開機多一個會出錯的地方很奇怪。

> [!note]- 點開看細節
> 所以我把範本改成直接把 compose 的內容寫在 User Data 裡，開機時放到 `/opt/luanti`，跟現在主機上的位置一樣。
>
> 不過這份範本還沒拿去更新堆疊，因為改 User Data 會讓 EC2 停機再開機，而且 User Data 只有新主機第一次開機才會跑，對現在這台沒有用，等要重建主機時再用。

## 八、開 Prometheus 指標給監控用

R5 監控工程師要用 CloudWatch 收遊戲的在線人數，所以要先讓 Luanti 吐出指標。

> [!note]- 點開看細節
> 1. 在 `minetest.conf` 打開 `prometheus_listener_address`，設成 `0.0.0.0:30001`（圖 5）
>
> 2. compose 加一行 `"127.0.0.1:30001:30001"`，只綁在主機自己身上，安全群組不用開新的埠
>
> 3. 重啟容器後用 curl 測試，`minetest_core_player_number` 就是在線人數（圖 6）

![[附件/實作/warmup/build-05.jpg]]
*圖 5　minetest.conf 打開 Prometheus 指標*

![[附件/實作/warmup/build-06.jpg]]
*圖 6　curl 取得在線人數，當時有 1 個人在線*

> [!note]- 點開看細節
> 改 compose 的時候出過一次包：vim 還開著，我又在同一個視窗打了指令，檔案內容被打亂。還好改完有先用 `cat` 和 `docker compose config` 檢查才重啟，遊戲沒有受影響。之後改設定檔都會先檢查再重啟。

## 九、12/23 的兩個測試

### 凌晨備份後伺服器有沒有自己起來

R4 的備份腳本每天 04:00 會先停 Luanti、備份、再重啟。早上檢查 `docker ps` 和日誌，04:00:01 開始備份，04:00:08 伺服器重新在 30000 埠監聽，只斷了大約 7 秒。所以 04:00 左右連不上是在備份，不是出事。

### Day 2 停機測試

跟 R5 一起測試停機時的告警，順便練習演練當天的 E1（主機被停機）：

> [!note]- 點開看細節
> | 時間 | 發生什麼事 |
> |---|---|
> | 15:38:32 | 在主控台按停止執行個體，馬上收到停機通知（stopping） |
> | 15:38:51 | 收到第二封通知（stopped），主機完全停好 |
> | 15:45:32 | heartbeat 告警響（連續沒收到指標） |
> | 15:46 左右 | 啟動執行個體 |
> | 15:47 | 伺服器重新上線 |
> | 15:49:32 | heartbeat 恢復 OK |
>
> 中斷了大約 9 分鐘，不過其中 7 分鐘是故意等 heartbeat 告警響，驗收 R5 的任務。結論是演練當天看到停機通知就直接開機，不用等 heartbeat，應該可以壓到 2～3 分鐘。
>
> 另外發現 heartbeat 的告警信被 Gmail 丟進垃圾信件，大家要記得建篩選器，不然演練當天會漏看。

## 十、全組的進度（從 Git 紀錄整理）

我們組的設定檔和紀錄都放在 GitHub，從 commit 紀錄可以看出大家的進度：

> [!note]- 點開看細節
> | 日期 | 進度 |
> |---|---|
> | 12/21 | 建 repo、compose、README；R1 規劃；R2 主機開好、拿掉 SSH、T02～T05 驗收；R5 寫 CloudWatch agent 設定 |
> | 12/22 | R2 開 Prometheus 指標；R3 網路紀錄；R5 做好儀表板和告警 |
> | 12/23 | R4 做好 S3 備份、EBS 快照、復原驗證；R2 備份確認和停機測試；R6 開始稽核紀錄 |
> | 12/24 | R6 更新備份告警（演練前最後一次 commit） |
>
> 每個人的工作用分支和 PR 合併進 main，有動到別人負責的東西會在紀錄裡標出來。

## 本章重點

- **設定檔改完先檢查再重啟**：`docker compose config` 很好用，打錯字它會直接告訴你

> [!note]- 點開看細節
> - **開幾個埠就有幾個風險**：SSH 拿掉、指標只綁 127.0.0.1，能不開就不開
>
> - **用 CloudFormation 開的東西，就用 CloudFormation 改**：不然範本跟實際對不上，之後很難查
>
> - **公開的 repo 不要放 IP、帳號 ID、資源 ID**：要給組員的資料改在群組裡講
>
> 建置的時候覺得都準備好了，結果演練當天主機直接整台被刪掉……那部分寫在下一篇。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 下一篇：[[暖身賽 R2 演練篇，主機被刪、重建、停機和灌記憶體]]
- 回到目錄：[[2 實作紀錄/4 AWS實作/index|AWS 實作]]

## 相關筆記

- [[暖身賽 R2 演練篇，主機被刪、重建、停機和灌記憶體]]：下一篇，12/24 演練當天
- [[容器 4-2 用 compose 管理寫作環境]]：compose 設定檔的寫法
- [[監控 1-2 讓網站自己報出狀態數字]]：一樣是讓服務吐出 Prometheus 指標
- [[AWS 第 8 章 用 CloudWatch Agent 收集 Log，錯誤太多就通知]]：CloudWatch Agent
%% AI 管理區：結束 %%
