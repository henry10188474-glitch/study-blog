---
title: Cisco 1 IOS 和設備開機，記憶體和操作模式
date: 2026-12-30
tags:
  - 網路
  - Cisco
description: "Cisco 路由器和交換器開機時做了什麼、四種記憶體各放什麼、提示字元代表哪個模式、為什麼一定要存檔，附開機動畫和機房實習生小遊戲"
draft: false
---

> [!abstract] 這篇在整理什麼
> Cisco 的路由器和交換器都跑 IOS 作業系統。剛開始上 Cisco 課最容易搞混的是：設定到底存在哪、為什麼重開機設定不見了。這篇用開機流程把四種記憶體串起來。

## 一、四種記憶體

| 記憶體 | 放什麼 | 斷電後 |
|---|---|---|
| **ROM** | 開機自我檢查（POST）、開機引導程式、救援用的 ROMMON | 還在（唯讀） |
| **Flash** | IOS 作業系統的映像檔，就像電腦的硬碟 | 還在 |
| **NVRAM** | 開機組態檔 startup-config | 還在 |
| **RAM** | 正在跑的 IOS、執行組態檔 running-config、路由表、MAC 表 | **不見** |

> [!warning] 最重要的一句
> 改設定改的是 RAM 裡的 running-config，馬上生效但斷電就沒了。**存檔**就是把它複製到 NVRAM 變成 startup-config。

## 二、開機流程

```mermaid
flowchart LR
  p[通電]:::a --> post["ROM：POST<br/>檢查硬體"]:::g --> bs["Bootstrap<br/>找 IOS"]:::g --> fl{"Flash 有 IOS？"}:::q
  fl -->|有| ram["IOS 載入 RAM"]:::b --> nv{"NVRAM 有<br/>startup-config？"}:::q
  fl -->|沒有| tf["改找 TFTP"]:::t -->|也沒有| rm["ROMMON 救援模式"]:::r
  nv -->|有| run["複製成 running-config<br/>出現 Router>"]:::ok
  nv -->|沒有| su["Setup Mode<br/>問答設定"]:::a
  classDef a fill:#fef3c7,stroke:#d97706,color:#78350f
  classDef g fill:#f1f5f9,stroke:#64748b,color:#0f172a
  classDef b fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
  classDef q fill:#ede9fe,stroke:#7c3aed,color:#3b0764
  classDef t fill:#ccfbf1,stroke:#0d9488,color:#134e4a
  classDef r fill:#fee2e2,stroke:#dc2626,color:#7f1d1d
  classDef ok fill:#dcfce7,stroke:#16a34a,color:#14532d
```

## 三、看動畫：開機、找不到東西、存檔

<iframe src="../../static/animations/cisco-ios-flow.html" width="100%" height="640" style="border:0;border-radius:8px" loading="lazy" title="Cisco 開機和操作模式互動動畫"></iframe>

## 四、操作模式

```mermaid
flowchart LR
  u["Router><br/>一般用戶模式"]:::b --> p["Router#<br/>特權模式"]:::p --> g["Router(config)#<br/>全域設定模式"]:::o --> i["Router(config-if)#<br/>介面設定模式"]:::g
  g --> l["Router(config-line)#<br/>Console、遠端登入的設定"]:::g
  classDef b fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
  classDef p fill:#ede9fe,stroke:#7c3aed,color:#3b0764
  classDef o fill:#fef3c7,stroke:#d97706,color:#78350f
  classDef g fill:#dcfce7,stroke:#16a34a,color:#14532d
```

- 看提示字元就知道自己在哪：**`>` 只能看、`#` 什麼都能做**
- 一般用戶模式權限等級 1，特權模式權限等級 15
- 要看組態檔、存檔，都要在特權模式

> [!note]- 點開看密碼和連線方式
> - **Console**：用 Console 線實體接在設備上（舊款是 DB9 轉 RJ45，新款是 USB 轉 RJ45），新機設定一定從這裡開始
> - **遠端登入**：設好 IP 和遠端登入的密碼之後，可以用 Telnet 或 SSH 從網路連進來
> - **enable password 和 enable secret**：都是進特權模式的密碼。secret 會被雜湊打亂比較安全，兩個同時存在時以 secret 為準，建議兩個不要設一樣
> - 其他密碼預設是明碼，可以用 Cisco 的 type 7 加密整個藏起來（但 type 7 很容易被破解，只是防偷看）

> [!note]- 點開看介面編號怎麼讀
> - 固定式路由器：種類 + 編號，例如 serial 0
> - 模組式路由器（2800、2900 系列）：插槽/小插槽/埠，例如 s0/0/1
> - 路由器的埠從 0 開始數，交換器的埠從 1 開始數（例如 fa0/1）

## 五、小遊戲：機房實習生

開機、記憶體、提示字元、快問快答四個任務，有 3 顆愛心。

<iframe src="../../static/animations/cisco-ios-game.html" width="100%" height="520" style="border:0;border-radius:8px" loading="lazy" title="Cisco 機房實習生小遊戲"></iframe>

## 本章重點

- ROM 開機、Flash 放 IOS、NVRAM 放 startup-config、RAM 放 running-config
- 改完設定要存檔，不然重開機就沒了
- 找不到 IOS → TFTP → ROMMON；沒有組態檔 → Setup Mode
- `>` 一般用戶模式、`#` 特權模式

> [!tip] 指令先不放
> 這系列只整理觀念，設定指令之後做 Packet Tracer 實作時再補。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 下一篇：[[Cisco 2 交換器怎麼運作，學 MAC 和 Port Security]]
- 回到目錄：[[1 觀念筆記/7 Cisco 網路設備/index|Cisco 網路設備]]

## 相關筆記

- 網路基礎：[[1-2 OSI 七層模型]]、[[2-1 乙太網路]]
%% AI 管理區：結束 %%
