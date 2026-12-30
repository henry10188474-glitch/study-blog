---
title: Linux 1 基礎（上），從認識 Linux 到檔案權限
date: 2026-12-26
tags:
  - Linux
description: "Linux 基礎課 1-1～4-2 的精簡整理：Linux 和授權、準備虛擬機、終端機與目錄、檔案輸出和管線、vim 與網路設定、三種安裝套件方式、基本權限和特殊權限"
aliases:
  - "Linux 系統/Linux 基礎（上），從認識 Linux 到檔案權限"
draft: false
---

> [!abstract] 這篇在整理什麼
> Linux 基礎課前半的 8 個單元，每個單元只留重點和最常用的指令。指令照講義用 Ubuntu 和 CentOS 練習，兩邊不一樣的地方會標出來。

## 一、1-1　認識 Linux

- **作業系統的家譜**：Multics → Unix（1969）→ BSD；1991 年 Linus Torvalds 寫出 Linux 核心，再加上 GNU 的工具，才是我們用的 Linux。

> [!note]- 點開看細節
> - **核心 vs 發行版**：Linux 本身只是核心，Ubuntu、CentOS、Debian 這些是「核心＋套件＋安裝程式」包好的發行版。
>
> - **常見授權**：
>
> | 授權 | 重點 |
> |---|---|
> | GPL | 改了再發布，也要公開原始碼（Linux 核心用這個） |
> | LGPL | 函式庫用，別的程式拿去連結不用跟著公開 |
> | BSD、MIT | 很寬鬆，留著版權聲明就能商用、改成封閉 |
> | Apache | 寬鬆，另外有專利授權的條款 |
> | 創用 CC | 給文章、圖片這類作品用，不是給程式 |

## 二、1-2　準備練習用的伺服器

> [!note]- 點開看練習環境
> - 用 VirtualBox 開兩台「母機」：**CentOS Server** 和 **Ubuntu Server**，之後的練習都從母機複製出來，壞了就再複製一台。
>
> - **開機流程**：BIOS/UEFI 自我檢查 → 讀開機磁碟 → 開機程式（GRUB）→ 載入核心 → 啟動 systemd → 登入畫面。

## 三、2-1　終端機、目錄和找檔案

- **控制台切換**：`Ctrl + Alt + F1～F6`，圖形介面下也一樣。

> [!note]- 點開看細節
> - **關機和重開機**：`poweroff`、`reboot`、`shutdown -h now`。
>
> - **查指令用法**：`指令 --help`、`man 指令`、`info 指令`。
>
> - **目錄**：`pwd` 看在哪、`ls -la` 列出（含隱藏檔）、`cd` 切換。路徑分**絕對路徑**（從 `/` 開始）和**相對路徑**（從現在位置開始）。
>
> - **檔案操作**：`mkdir -p`、`touch`、`cp -r`、`mv`、`rm -r`。
>
> - **四種找檔案的方式**：`which`（找指令）、`whereis`、`locate`（查資料庫，快）、`find`（真的去翻，最完整）。
>
> - **省力技巧**：`Tab` 自動補齊；萬用字元 `*`（任意長度）、`?`（一個字）、`[abc]`（其中一個）。

## 四、2-2　看檔案內容、轉向和管線

```mermaid
flowchart LR
  in[鍵盤或檔案<br/>stdin 0]:::gray --> cmd[指令]:::a
  cmd -->|"stdout 1：> 覆蓋、>> 附加"| out[螢幕或檔案]:::g
  cmd -->|"stderr 2：2> 另外存"| err[錯誤訊息]:::r
  cmd -->|"管線 #124; 交給下一個"| nx[下一個指令<br/>例如 grep]:::o
  classDef a fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
  classDef g fill:#dcfce7,stroke:#16a34a,color:#14532d
  classDef o fill:#fef3c7,stroke:#d97706,color:#78350f
  classDef p fill:#ede9fe,stroke:#7c3aed,color:#3b0764
  classDef r fill:#fee2e2,stroke:#dc2626,color:#7f1d1d
  classDef gray fill:#f1f5f9,stroke:#64748b,color:#0f172a
```

- **看內容**：`cat`、`more`、`less`、`head`、`tail -f`（持續看新增的內容，看日誌很好用）。

> [!note]- 點開看細節
> - **擷取和統計**：`cut`、`sort`、`uniq`、`wc -l`。
>
> - **打包壓縮**：`tar -czvf 檔名.tar.gz 目錄`（打包＋壓縮）、`tar -xzvf`（解開）。
>
> - **轉向**：
>
> | 寫法 | 意思 |
> |---|---|
> | `>` | 輸出寫進檔案（覆蓋） |
> | `>>` | 輸出加到檔案後面 |
> | `2>` | 錯誤訊息寫進檔案 |
> | `&>` | 正常和錯誤全部寫進去 |
> | `<` | 從檔案讀進來當輸入 |
>
> - **管線** `|`：把前一個指令的輸出交給下一個，例如 `cat /etc/passwd | cut -d: -f1 | sort`。
>
> - **連續指令**：`;`（不管成敗都繼續）、`&&`（前面成功才做）、`||`（前面失敗才做）。

## 五、3-1　vim 和網路設定

- **vim 三種模式**：一般模式（移動、刪除、複製）→ 按 `i` 進**插入模式**打字 → 按 `Esc` 回來，再打 `:wq` 存檔離開、`:q!` 不存離開。

> [!note]- 點開看細節
> - **比較檔案**：`diff`、`vimdiff`。
>
> - **網路指令**：舊的 `ifconfig`、`route`（net-tools），新的 `ip addr`、`ip route`（iproute2）。
>
> - **DNS 設定**：寫在 `/etc/resolv.conf`。
>
> - **網路設定工具，不同版本不一樣**：Ubuntu 用 **Netplan**（`/etc/netplan/*.yaml`，改完 `netplan apply`）；CentOS 用 **NetworkManager**（`nmcli`、`nmtui`）。

## 六、3-2　三種安裝套件的方式

| 方式 | 怎麼做 | 優缺點 |
|---|---|---|
| 原始碼編譯 | `./configure` → `make` → `make install` | 最彈性，但要自己處理相依套件 |
| 預編譯套件 | `rpm -ivh`（CentOS）、`dpkg -i`（Ubuntu） | 快，但相依套件還是要自己裝 |
| 套件管理工具 | `dnf/yum install`、`apt install` | 自動從套件庫下載並處理相依，最常用 |

> [!note]- 點開看細節
> - 更新系統：Ubuntu `apt update && apt upgrade`；CentOS `dnf update`。
>
> - **DNF** 是 YUM 的新版，CentOS 8 以後預設用 DNF。

## 七、4-1　基本權限

```mermaid
flowchart LR
  s["-rwxr-xr--"]:::gray --> t["-<br/>一般檔案"]:::gray
  s --> u["rwx = 4+2+1<br/>擁有者 7"]:::a
  s --> g["r-x = 4+0+1<br/>群組 5"]:::g
  s --> o["r-- = 4+0+0<br/>其他人 4"]:::o
  classDef a fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
  classDef g fill:#dcfce7,stroke:#16a34a,color:#14532d
  classDef o fill:#fef3c7,stroke:#d97706,color:#78350f
  classDef p fill:#ede9fe,stroke:#7c3aed,color:#3b0764
  classDef r fill:#fee2e2,stroke:#dc2626,color:#7f1d1d
  classDef gray fill:#f1f5f9,stroke:#64748b,color:#0f172a
```

- `ls -l` 看到的 `-rwxr-xr--`：第一個字是檔案類型（`-` 一般檔、`d` 目錄、`l` 連結），後面三組是**擁有者、群組、其他人**的讀（r=4）、寫（w=2）、執行（x=1）。

> [!note]- 點開看細節
> - **改權限**：`chmod 754 檔案` 或 `chmod u+x 檔案`。
>
> - **改擁有者和群組**：`chown 使用者:群組 檔案`、`chgrp 群組 檔案`。
>
> - **權限遮罩** `umask`：決定新檔案的預設權限，常見 `022` → 新檔案 644、新目錄 755。
>
> - **隱藏屬性**：`chattr +i 檔案`（連 root 都不能改、不能刪）、`lsattr` 查詢。

## 八、4-2　特殊權限和 ACL

| 特殊權限 | 數字 | 效果 | 例子 |
|---|---|---|---|
| SUID | 4 | 執行時暫時變成檔案擁有者的身分 | `/usr/bin/passwd` |
| SGID | 2 | 目錄裡新建的檔案自動繼承目錄的群組 | 部門共用資料夾 |
| SBIT | 1 | 目錄裡的檔案只有擁有者能刪 | `/tmp` |

> [!note]- 點開看細節
> - **ACL**：一般權限只能設「一個擁有者、一個群組」，ACL 可以再針對個別使用者設權限。`setfacl -m u:帳號:rwx 檔案` 設定、`getfacl 檔案` 查詢。
>
> - **SELinux**（補充）：CentOS 內建的強制存取控制，每個檔案和程序都有標籤，`getenforce` 看模式、`setenforce 0` 暫時改成寬鬆模式。

## 本章重點

- Linux 是開放原始碼的作業系統核心，各家發行版（Ubuntu、Rocky）在核心外面包上自己的工具。
- 在終端機裡用 cd、ls、find 移動和找檔案，用轉向和管線把指令串起來。
- vim 有一般、插入、指令三種模式，記住 i 打字、Esc 回來、:wq 存檔離開。
- 安裝套件有三種方式：用套件管理工具、裝套件檔、從原始碼編譯。
- 權限分擁有者、群組、其他人三組，每組有讀、寫、執行三種。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 下一篇：[[Linux 2 基礎（下），從帳號管理到排程和遠端服務]]
- 回到目錄：[[1 觀念筆記/2 Linux 系統/index|Linux 系統]]

## 相關筆記

- [[容器 1-1 建立環境與確認 Docker]]：Linux 指令在容器裡一樣用得到
%% AI 管理區：結束 %%
