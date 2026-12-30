---
title: Linux 2 基礎（下），從帳號管理到排程和遠端服務
date: 2026-12-26
tags:
  - Linux
description: "Linux 基礎課 5-1～9-2 的精簡整理：帳號群組、su 和 sudo、磁碟分割和掛載、LVM、開機流程和 systemd、系統和程序查詢、PAM 和連結、網路工具、排程和 rsync、SSH、chrony、NFS"
aliases:
  - "Linux 系統/Linux 基礎（下），從帳號管理到排程和遠端服務"
draft: false
---

> [!abstract] 這篇在整理什麼
> Linux 基礎課後半的 10 個單元，每個單元只留重點和最常用的指令。

## 一、5-1　帳號和群組

- **帳號種類**：root（UID 0）、系統帳號（給服務用，不能登入）、一般帳號（Ubuntu 從 1000 開始）。

> [!note]- 點開看細節
> - **三個重要的檔案**：
>
> | 檔案 | 放什麼 |
> |---|---|
> | `/etc/passwd` | 帳號、UID、GID、家目錄、登入的 shell |
> | `/etc/shadow` | 加密過的密碼、密碼期限（只有 root 能讀） |
> | `/etc/group` | 群組和群組成員 |
>
> - **帳號**：`useradd -m 帳號`、`passwd 帳號`、`usermod`、`userdel -r`。
>
> - **群組**：`groupadd`、`usermod -aG 群組 帳號`（加入群組，`-a` 不能漏，不然會把原本的群組洗掉）、`id 帳號` 查詢。

## 二、5-2　查帳號、切換身分、sudo

- **查詢**：`who`、`w`（誰在線上）、`last`（登入紀錄）、`lastb`（登入失敗紀錄）。

> [!note]- 點開看細節
> - **切換身分**：`su - 帳號`（要輸入對方的密碼，`-` 會一起換成對方的環境）。
>
> - **sudo**：用自己的密碼暫時借 root 權限，誰能用寫在 `/etc/sudoers`，要用 `visudo` 改，存檔時會先檢查語法。

## 三、6-1　磁碟、檔案系統、掛載

- **一顆硬碟變成能用的空間**：分割 → 格式化 → 掛載。

> [!note]- 點開看細節
> - **分割表**：MBR（舊，最多 4 個主要分割、單顆最大 2TB）vs GPT（新，128 個分割、支援超大硬碟）。
>
> - **工具**：`lsblk` 看硬碟、`fdisk` 或 `gdisk` 分割、`mkfs.ext4` 或 `mkfs.xfs` 格式化。
>
> - **掛載**：`mount /dev/sdb1 /data`、`umount /data`。要開機自動掛載，就寫進 `/etc/fstab`（靜態掛載），寫錯可能開不了機，建議加 `nofail`。

## 四、6-2　磁碟檢查和 LVM

```mermaid
flowchart LR
  d1[(實體磁碟 sdb)]:::gray --> pv1[PV]:::a
  d2[(實體磁碟 sdc)]:::gray --> pv2[PV]:::a
  pv1 --> vg[VG<br/>合起來的池子]:::o
  pv2 --> vg
  vg --> lv1[LV<br/>格式化、掛載]:::g
  vg --> lv2[LV<br/>不夠再加大]:::g
  classDef a fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
  classDef g fill:#dcfce7,stroke:#16a34a,color:#14532d
  classDef o fill:#fef3c7,stroke:#d97706,color:#78350f
  classDef p fill:#ede9fe,stroke:#7c3aed,color:#3b0764
  classDef r fill:#fee2e2,stroke:#dc2626,color:#7f1d1d
  classDef gray fill:#f1f5f9,stroke:#64748b,color:#0f172a
```

- **查詢**：`df -h`（每個分割用了多少）、`du -sh 目錄`（目錄多大）。

> [!note]- 點開看細節
> - **備份**：`dd` 可以整顆或整個分割複製；圖形化的有再生龍（Clonezilla）。
>
> - **LVM**：把好幾顆硬碟合成一個大池子，再切成邏輯磁碟，空間不夠可以直接加大，不用重新分割。
>
> | 名詞 | 意思 | 建立指令 |
> |---|---|---|
> | PV | 實體磁碟 | `pvcreate` |
> | VG | 把 PV 合起來的池子 | `vgcreate` |
> | LV | 從池子切出來、真正拿來格式化的磁碟 | `lvcreate` |
>
> - 加大：`lvextend -r -L +5G /dev/vg/lv`（`-r` 會順便把檔案系統一起放大）。

## 五、7-1　開機流程、核心、systemd

- **GRUB 2**：開機選單，設定改 `/etc/default/grub`，改完要重新產生設定檔才生效。

> [!note]- 點開看細節
> - **核心模組**：`lsmod` 查詢、`modprobe` 載入、`modprobe -r` 移除。
>
> - **systemd** 是現在的初始化系統，取代舊的 sysVinit：
>
> | 動作 | 指令 |
> |---|---|
> | 啟動、停止、重啟 | `systemctl start/stop/restart 服務` |
> | 開機自動啟動 | `systemctl enable 服務` |
> | 看狀態 | `systemctl status 服務` |

## 六、7-2　系統狀態、日誌、程序

- **記憶體**：`free -h`；記憶體不夠時會用到 **swap**（拿硬碟當記憶體，比較慢）。

> [!note]- 點開看細節
> - **日誌**：`journalctl`（systemd 的日誌）、`/var/log/` 底下的檔案。
>
> - **時間**：`timedatectl` 查詢和設定時區。
>
> - **程序**：`ps aux`、`top`、`pstree`；`kill PID`、`kill -9 PID`（強制）。
>
> - **優先順序**：NI 值 -20～19，越小越優先，`nice` 啟動時設定、`renice` 改正在跑的程序。
>
> - **工作控制**：指令後面加 `&` 放背景、`Ctrl + Z` 暫停、`jobs` 查看、`fg`、`bg` 切換前景和背景。

## 七、8-1　PAM、shell、別名、連結

```mermaid
flowchart LR
  h1[a.txt]:::a --> ino[(inode<br/>真正的資料)]:::gray
  h2[硬連結 b.txt]:::a --> ino
  s1[軟連結 c.txt]:::o -. 記的是路徑 .-> h1
  classDef a fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
  classDef g fill:#dcfce7,stroke:#16a34a,color:#14532d
  classDef o fill:#fef3c7,stroke:#d97706,color:#78350f
  classDef p fill:#ede9fe,stroke:#7c3aed,color:#3b0764
  classDef r fill:#fee2e2,stroke:#dc2626,color:#7f1d1d
  classDef gray fill:#f1f5f9,stroke:#64748b,color:#0f172a
```

- **PAM**：負責「登入時怎麼驗證」的模組，設定在 `/etc/pam.d/`，例如可以限制密碼強度、登入失敗幾次就鎖定。

> [!note]- 點開看細節
> - **shell**：`echo $SHELL` 看現在用哪個，`chsh` 更換。
>
> - **別名**：`alias ll='ls -l'`，寫進 `~/.bashrc` 才會一直有效。
>
> - **連結**：
>
> | | 硬連結 `ln` | 軟連結 `ln -s` |
> |---|---|---|
> | 原理 | 同一個 inode，兩個名字 | 像捷徑，記錄原本的路徑 |
> | 原檔刪掉 | 另一個還能用 | 連結會壞掉 |
> | 跨分割、連目錄 | 不行 | 可以 |
>
> - **登出後讓程式繼續跑**：`nohup 指令 &`，或用 `screen`。

## 八、8-2　網路工具

| 用途 | 工具 |
|---|---|
| 遠端連線 | `ssh`（Linux）、PuTTY（Windows） |
| 下載 | `wget`、`curl` |
| 加密傳檔 | `scp`、`sftp` |
| 測試連線 | `ping`、`traceroute` |
| 查詢 DNS | `nslookup`、`dig` |
| 看封包 | `tcpdump` |
| 掃描 | `nmap` |
| 看連線、測速 | `ss`、`iftop`、speedtest |

## 九、9-1　排程和 rsync

- **單次排程** `at`：`at 18:00` 指定時間跑一次，`atq` 查詢、`atrm` 取消。

> [!note]- 點開看細節
> - **循環排程** `cron`：`crontab -e` 編輯，格式是「分 時 日 月 星期 指令」，例如 `0 4 * * * 備份腳本` 是每天 4 點。誰能用由 `cron.allow`、`cron.deny` 決定。
>
> - **rsync 同步**：只傳有變動的部分，比 `cp` 快。三種模式：本機同步、透過 SSH 同步、透過 rsync 服務同步。常用 `rsync -av 來源/ 目的/`。

## 十、9-2　SSH、chrony、NFS

- **SSH**：遠端登入，設定在 `/etc/ssh/sshd_config`，常見調整是禁止 root 直接登入、改用金鑰登入（`ssh-keygen`、`ssh-copy-id`）。

> [!note]- 點開看細節
> - **chrony**：時間同步，伺服器時間不準會影響日誌和憑證，`chronyc sources` 查詢同步狀態。
>
> - **NFS**：把伺服器的目錄分享給其他 Linux 掛載。伺服器寫 `/etc/exports`，再 `exportfs -ra`；用戶端 `showmount -e 伺服器` 查詢、`mount` 掛載。

## 本章重點

- 帳號分 root、系統帳號和一般帳號，平常用一般帳號，要管理時用 sudo。
- 一顆硬碟要分割、格式化、掛載才能用；LVM 可以之後再調整空間大小。
- 開機流程是 BIOS/UEFI → GRUB → 核心 → systemd，服務由 systemctl 管。
- 排程用 cron，備份同步用 rsync。
- SSH 遠端登入建議禁止 root 直接登入、改用金鑰；chrony 對時、NFS 共用資料夾。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[Linux 1 基礎（上），從認識 Linux 到檔案權限]]
- 下一篇：[[Linux 3 Shell Script，從變數到函式]]
- 回到目錄：[[1 觀念筆記/2 Linux 系統/index|Linux 系統]]

## 相關筆記

- [[暖身賽 R2 演練篇，主機被刪、重建、停機和灌記憶體]]：fstab、systemctl enable、swap、OOM Killer 在真實維運遇到的情況
- [[K8s 7 在 Kubernetes 上架 WordPress，ConfigMap、Secret、HostPath 和 Service 怎麼串]]：一樣用到 NFS 讓每台節點看到同一份資料
%% AI 管理區：結束 %%
