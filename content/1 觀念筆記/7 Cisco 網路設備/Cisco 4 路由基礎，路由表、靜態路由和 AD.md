---
title: Cisco 4 路由基礎，路由表、靜態路由和 AD
date: 2026-12-30
tags:
  - 網路
  - Cisco
  - 路由
description: "路由器怎麼一跳一跳送封包、最長前綴比對、靜態路由和預設路由、路由協定的分類、Metric 和 AD 怎麼比，附路由動畫和封包快遞員小遊戲"
draft: false
---

> [!abstract] 這篇在整理什麼
> 交換器負責同一個網段裡的事，要到別的網段就要靠路由器。這篇整理路由器怎麼查路由表、遇到好幾筆都符合時選哪一筆，以及靜態路由和動態路由的差別。

## 一、Hop-by-Hop：每一站都重新查

```mermaid
flowchart LR
  pc["💻 PC"]:::b --> r1["R1<br/>查表 → R2"]:::o --> r2["R2<br/>查表 → R3"]:::o --> r3["R3<br/>直連，直接送"]:::o --> sv["🖥️ 伺服器"]:::g
  classDef b fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
  classDef o fill:#fef3c7,stroke:#d97706,color:#78350f
  classDef g fill:#dcfce7,stroke:#16a34a,color:#14532d
```

- 每台路由器只看**目的 IP**，查自己的路由表，決定從哪個介面、交給哪個下一跳
- 查到就轉送，**查不到就丟掉**
- 直連的網段路由器自己就知道；不是直連的，要靠**手動設定（靜態）**或**路由協定學（動態）**
- 去程通了不代表回得來，回程也要有路由

## 二、最長前綴比對

> [!important] 好幾筆都符合時，選前綴最長的
> 目的地 192.168.16.2，路由表有 /21、/24、/26、/27 四筆都符合，選 **/27**。範圍越小越精準。預設路由 0.0.0.0/0 前綴最短，永遠是最後的選擇。

## 三、看動畫：查表、最長前綴、預設路由、查不到

<iframe src="../../static/animations/route-flow.html" width="100%" height="640" style="border:0;border-radius:8px" loading="lazy" title="路由器送封包互動動畫"></iframe>

## 四、靜態路由和動態路由

| | 靜態路由 | 動態路由 |
|---|---|---|
| 怎麼來 | 管理員手動輸入 | 路由器之間互相交換學到 |
| 拓樸變了 | 要手動改 | 自動調整 |
| 優點 | 精準控制、比較安全、不佔頻寬 | 省事、適合大網路 |
| 適合 | 小網路、只有一個出口的末端網路 | 中大型網路 |

- **預設路由**：0.0.0.0/0，「其他全部往這裡送」，最常用在公司接 ISP
- **浮動靜態路由**：故意把 AD 設得比主要路由大，平常不用，主線斷了才頂上當備援
- 靜態路由的下一跳一定要到得了，這筆路由才有效

## 五、路由協定怎麼分類

```mermaid
flowchart TB
  rp["路由協定"]:::g
  rp --> e["依範圍"]:::q
  e --> igp["IGP：AS 裡面<br/>RIP、EIGRP、OSPF、IS-IS"]:::b
  e --> egp["EGP：AS 之間<br/>BGP"]:::o
  rp --> t["依原理"]:::q
  t --> dv["距離向量<br/>RIP、EIGRP"]:::b
  t --> ls["鏈路狀態<br/>OSPF、IS-IS"]:::p
  rp --> m["依更新內容"]:::q
  m --> cf["Classful：不帶遮罩<br/>RIPv1（不支援 VLSM）"]:::r
  m --> cl["Classless：帶遮罩<br/>RIPv2、OSPF、EIGRP"]:::ok
  classDef g fill:#f1f5f9,stroke:#64748b,color:#0f172a
  classDef q fill:#ccfbf1,stroke:#0d9488,color:#134e4a
  classDef b fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
  classDef o fill:#fef3c7,stroke:#d97706,color:#78350f
  classDef p fill:#ede9fe,stroke:#7c3aed,color:#3b0764
  classDef r fill:#fee2e2,stroke:#dc2626,color:#7f1d1d
  classDef ok fill:#dcfce7,stroke:#16a34a,color:#14532d
```

## 六、Metric 和 AD

- **Metric**：同一種協定裡，用來比哪條路比較好，越小越好
  - RIP：跳數
  - OSPF：cost（10⁸ ÷ 頻寬）
  - EIGRP：最慢那段的頻寬 ＋ 沿路延遲的總和
- **AD（管理距離）**：同一個網段被**不同來源**學到時，比誰比較可信，越小越可信

| 來源 | 預設 AD |
|---|---|
| 直連 | 0 |
| 靜態路由 | 1 |
| 外部 BGP | 20 |
| EIGRP | 90 |
| OSPF | 110 |
| RIP | 120 |

> [!note]- 點開看選路的順序
> 1. 先看**最長前綴**：/24 和 /16 是不同的路由，兩筆都會留在表裡，轉送時選最長的
> 2. 同一個網段、同樣長度，被不同協定學到：比 **AD**，例如 EIGRP（90）贏 OSPF（110），就算 OSPF 的 metric 比較小也一樣
> 3. 同一個協定學到好幾條：比 **metric**，一樣的話就負載平衡

## 七、小遊戲：封包快遞員

照路由表在拓樸上送封包、判斷最長前綴、翻牌配對 AD、派件前快問快答。

<iframe src="../../static/animations/route-game.html" width="100%" height="520" style="border:0;border-radius:8px" loading="lazy" title="封包快遞員小遊戲"></iframe>

## 本章重點

- 每一跳都只看目的 IP、重新查一次表；查不到就丟
- 好幾筆符合選最長前綴，0.0.0.0/0 最後才用
- 靜態路由精準但要手動改；動態路由會自己調整
- 不同來源比 AD（越小越可信），同一協定比 metric

> [!tip] 指令先不放
> 這系列只整理觀念，設定指令之後做 Packet Tracer 實作時再補。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[Cisco 3 VLAN、Trunk 和 Inter-VLAN 路由]]
- 下一篇：[[Cisco 5 動態路由，RIP 和 OSPF]]
- 回到目錄：[[1 觀念筆記/7 Cisco 網路設備/index|Cisco 網路設備]]

## 相關筆記

- 子網路和 CIDR：[[3-1 VLAN 與子網路切割]]
- 雲端對照：[[VPC 1 怎麼運作，封包從網際網路走到 EC2]]（VPC 路由表也是最長前綴比對）
%% AI 管理區：結束 %%
