---
title: Cisco 3 VLAN、Trunk 和 Inter-VLAN 路由
date: 2026-12-30
tags:
  - 網路
  - Cisco
  - VLAN
description: "VLAN 怎麼把一台交換器切成好幾個廣播網域、Trunk 和 802.1Q 標籤、Native VLAN 不一致的問題、VTP 三種角色、單臂路由讓不同 VLAN 互通，附 VLAN 動畫和大樓網管小遊戲"
draft: false
---

> [!abstract] 這篇在整理什麼
> 網路概論 [[3-1 VLAN 與子網路切割]] 講過 VLAN 是什麼，這篇接著整理 Cisco 課教的部分：VLAN 怎麼跨交換器（Trunk）、怎麼統一管理（VTP），以及不同 VLAN 要怎麼互通（Inter-VLAN 路由）。

## 一、一句話記住 VLAN

> [!important] 一個 VLAN ＝ 一個廣播網域 ＝ 一個 IP 網段

不用管員工坐在幾樓，同部門就放同一個 VLAN。好處是：**安全**（部門之間預設不通）、**切小廣播網域**、**彈性**（搬位置不用重拉線）。

## 二、Access 埠和 Trunk 埠

```mermaid
flowchart LR
  pc1["💻 業務<br/>VLAN 10"]:::r -- "Access" --- s1["🔀 SW1"]:::g
  pc2["💻 人事<br/>VLAN 20"]:::p -- "Access" --- s1
  s1 == "Trunk<br/>帶 802.1Q 標籤" === s2["🔀 SW2"]:::g
  s2 -- "Access" --- pc3["💻 業務<br/>VLAN 10"]:::r
  s2 -- "Access" --- pc4["💻 人事<br/>VLAN 20"]:::p
  classDef r fill:#fee2e2,stroke:#dc2626,color:#7f1d1d
  classDef p fill:#ede9fe,stroke:#7c3aed,color:#3b0764
  classDef g fill:#dcfce7,stroke:#16a34a,color:#14532d
```

| | Access 埠 | Trunk 埠 |
|---|---|---|
| 接什麼 | 電腦、印表機 | 交換器、單臂路由的路由器 |
| 屬於幾個 VLAN | 一個 | 全部（預設） |
| 封包有沒有標籤 | 沒有 | 有（Native VLAN 除外） |

- **802.1Q**：IEEE 標準，在封包裡插入 4 bytes 的標籤，裡面 12 bits 是 VLAN ID
- **ISL**：Cisco 自己的舊格式，整個封包外面再包一層，現在 2960 只支援 802.1Q
- 電腦根本不知道自己在哪個 VLAN，標籤是交換器在 Trunk 上加的

## 三、看動畫：跨交換器、不同 VLAN、單臂路由、Native VLAN

<iframe src="../../static/animations/vlan-flow.html" width="100%" height="640" style="border:0;border-radius:8px" loading="lazy" title="VLAN 和 Trunk互動動畫"></iframe>

## 四、Native VLAN

> [!warning] 兩端一定要一樣
> Trunk 上 Native VLAN 的封包**不加標籤**，預設是 VLAN 1。兩端設得不一樣，Trunk 還是會建起來，但兩個 VLAN 會被混成同一個廣播網域，設備會跳 Native VLAN mismatch 警告，駭客也可能利用這點跳到別的 VLAN。

## 五、VTP：統一管理 VLAN

交換器的 VLAN 資料庫裡沒有某個 VLAN，就處理不了那個標籤的封包，所以**每台交換器都要有全部的 VLAN**。台數一多，一台一台建很麻煩，就用 VTP 同步。

| 模式 | 能建、改、刪 VLAN | 跟著同步 | 轉傳 VTP 訊息 |
|---|---|---|---|
| **Server**（預設） | ✔（全網） | ✔ | ✔ |
| **Client** | ✘ | ✔ | ✔ |
| **Transparent** | ✔（只有自己） | ✘ | ✔ |

> [!note]- 點開看 VTP 怎麼同步
> - VTP 訊息只在 Trunk 埠上傳，用多點傳送，每 5 分鐘或有變動時送一次
> - 靠**修訂版號（Revision）**判斷誰比較新：Server 新增一個 VLAN，版號 +1，大家看到比較大的版號就跟著同步
> - **VTP Pruning**：只把某個 VLAN 的廣播送到真的有那個 VLAN 的交換器，省頻寬
> - 大型網路設定 VLAN 四部曲：① 啟動 VTP → ② 啟動 Trunk 埠 → ③ 建 VLAN → ④ 把 Access 埠指派到 VLAN
> - 交換器預設所有埠都在 VLAN 1；要把埠指派到一個還沒建立的 VLAN，2960 會直接拒絕

## 六、Inter-VLAN 路由（單臂路由）

不同 VLAN 要互通，一定要經過三層設備。單臂路由是讓路由器**一條實體線分成好幾個子介面**，每個子介面對應一個 VLAN，並當作那個 VLAN 的預設閘道。

```mermaid
flowchart TB
  r["🛜 路由器<br/>子介面 .10 → VLAN 10 的閘道<br/>子介面 .20 → VLAN 20 的閘道<br/>子介面 .99 → Native VLAN（不加標籤）"]:::o
  r == "Trunk" === s["🔀 交換器"]:::g
  s --- a["💻 VLAN 10<br/>10.1.12.0/28"]:::r
  s --- b["💻 VLAN 20<br/>10.1.13.0/29"]:::p
  classDef o fill:#fef3c7,stroke:#d97706,color:#78350f
  classDef g fill:#dcfce7,stroke:#16a34a,color:#14532d
  classDef r fill:#fee2e2,stroke:#dc2626,color:#7f1d1d
  classDef p fill:#ede9fe,stroke:#7c3aed,color:#3b0764
```

- 封包從 VLAN 10 上去、換成 VLAN 20 的標籤下來，同一條線進出，所以叫「單臂」
- 子介面和 VLAN 是一對一的關係；Native VLAN 那個沒標籤的封包也要有一個子介面接
- L3 交換器可以直接在交換器裡做這件事，不用另外接路由器

## 七、小遊戲：大樓網管

新玩法：在拓樸圖上**一站一站點**，把封包送到對的地方。接著設定埠、分配 VTP 角色，最後老闆驗收。

<iframe src="../../static/animations/vlan-game.html" width="100%" height="520" style="border:0;border-radius:8px" loading="lazy" title="大樓網管的 VLAN 任務小遊戲"></iframe>

## 本章重點

- 一個 VLAN ＝ 一個廣播網域 ＝ 一個 IP 網段
- Access 接電腦、Trunk 接交換器；Trunk 用 802.1Q 標籤分 VLAN
- Native VLAN 不加標籤，兩端要一樣
- VTP：Server 能改、Client 只同步、Transparent 自己玩
- 不同 VLAN 要靠路由器（單臂路由）或 L3 交換器

> [!tip] 指令先不放
> 這系列只整理觀念，設定指令之後做 Packet Tracer 實作時再補。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[Cisco 2 交換器怎麼運作，學 MAC 和 Port Security]]
- 下一篇：[[Cisco 4 路由基礎，路由表、靜態路由和 AD]]
- 回到目錄：[[1 觀念筆記/7 Cisco 網路設備/index|Cisco 網路設備]]

## 相關筆記

- 基礎觀念：[[3-1 VLAN 與子網路切割]]（VLAN、子網路切割、VLSM）
- 雲端對照：[[VPC 1 怎麼運作，封包從網際網路走到 EC2]]（雲端上用子網路分區）
%% AI 管理區：結束 %%
