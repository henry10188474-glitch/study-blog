---
title: Cisco 5 動態路由，RIP 和 OSPF
date: 2026-12-30
tags:
  - 網路
  - Cisco
  - 路由
description: "距離向量和鏈路狀態的差別、RIP 怎麼互傳路由表、OSPF 怎麼變成鄰居、用 cost 選路、Area 和 Router ID，附動態路由動畫和 OSPF 導航員小遊戲"
draft: false
---

> [!abstract] 這篇在整理什麼
> 上一篇講到動態路由會自己學路、拓樸變了會自己調整。這篇用講義的兩個代表：RIPv2（距離向量）和 OSPFv2（鏈路狀態），看它們怎麼學、怎麼選路。

## 一、兩種想法

```mermaid
flowchart LR
  subgraph DV["距離向量（RIP）"]
    d1["只知道鄰居告訴我的：<br/>「往那邊走，幾跳」"]:::b
  end
  subgraph LS["鏈路狀態（OSPF）"]
    l1["每台都有整張地圖<br/>自己算最短路徑"]:::p
  end
  classDef b fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
  classDef p fill:#ede9fe,stroke:#7c3aed,color:#3b0764
```

- **距離向量**像問路：「往那邊走 3 個路口就到」，只知道方向和距離
- **鏈路狀態**像拿地圖：每台路由器都知道整個網路長怎樣，再用 SPF（Dijkstra）演算法自己算

## 二、看動畫：RIP 互傳、OSPF 變鄰居、用 cost 選路

<iframe src="../../static/animations/ospf-flow.html" width="100%" height="640" style="border:0;border-radius:8px" loading="lazy" title="RIP 和 OSPF互動動畫"></iframe>

## 三、RIP

- 用**跳數**當 metric，**最多 15 跳**，16 跳就當作到不了
- **每 30 秒**把整張路由表送給鄰居
- 跳數一樣的路可以負載平衡（預設最多 4 條，最多 6 條）
- RIPv1 是 Classful、用廣播；**RIPv2 是 Classless（帶遮罩、支援 VLSM）、用多點傳送 224.0.0.9**
- 缺點：只數跳數不看頻寬、收斂慢，只適合小網路

> [!note]- 點開看 Passive Interface
> 接電腦的那個介面後面沒有路由器，送路由更新過去只是浪費頻寬、還可能被偷聽。設成 **Passive Interface** 就不會從那個介面送更新，但那個網段一樣會被宣告出去。
> - RIP：不送、但會收
> - OSPF、EIGRP：不送 Hello，所以根本不會在那個介面建鄰居

## 四、OSPF

### 變成鄰居的七個狀態

```mermaid
flowchart LR
  a[Down]:::g --> b[Init]:::b --> c[2-Way]:::b --> d[ExStart]:::o --> e[Exchange]:::o --> f[Loading]:::o --> g2[Full]:::ok
  classDef g fill:#f1f5f9,stroke:#64748b,color:#0f172a
  classDef b fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
  classDef o fill:#fef3c7,stroke:#d97706,color:#78350f
  classDef ok fill:#dcfce7,stroke:#16a34a,color:#14532d
```

- 每 10 秒送 **Hello**；40 秒（Dead time）沒收到就當作鄰居掛了
- Hello 裡這些要**兩邊一樣**才會變鄰居：Hello/Dead 時間、Area ID、驗證、Stub 旗標、網段遮罩
- Router ID 不能重複

### cost 選路

- **cost ＝ 10⁸ ÷ 頻寬（bps）**，頻寬越大 cost 越小
- 100 Mbps → 1、10 Mbps → 10、1.544 Mbps（T1）→ 64
- 路上所有 cost 加起來最小的就是最佳路徑

> [!note]- 點開看 Area 和路由器角色
> 大網路如果全部放同一張地圖，算起來很慢，所以 OSPF 可以**分 Area**：
> - **Area 0 是骨幹**，其他 Area 都要接到 Area 0
> - **ABR**（區域邊界路由器）：同時在 Area 0 和其他 Area
> - **ASBR**（自治系統邊界路由器）：接到 OSPF 以外的網路（例如別的路由協定）
> - 好處：拓樸變動只影響自己的 Area，路由表也可以縮小

> [!note]- 點開看 Router ID 怎麼選和 DR/BDR
> **Router ID** 是 OSPF 用來認路由器的名字，長得像 IP，選法依序是：
> 1. 手動設定的
> 2. Loopback 介面裡最大的 IP（就算比實體介面小也一樣）
> 3. 啟用中的實體介面裡最大的 IP
>
> OSPF 已經在跑的話，改了 Router ID 要重新啟動 OSPF 程序或重開機才會生效。所以實務上習慣手動設，或用 Loopback（它不會因為線拔掉而 down）。
>
> **DR / BDR**：在乙太網路這種廣播網段上，大家都跟大家交換太亂了，所以選一個 DR（代表）和 BDR（備援），其他人只跟它們交換。

## 五、RIP 和 OSPF 比一比

| | RIP | OSPF |
|---|---|---|
| 類型 | 距離向量 | 鏈路狀態 |
| Metric | 跳數 | cost（頻寬） |
| 更新 | 每 30 秒送整張表 | 變動時才送、Hello 維持鄰居 |
| 規模 | 最多 15 跳，小網路 | 可以分 Area，大網路 |
| 收斂 | 慢 | 快 |
| AD | 120 | 110 |

## 六、小遊戲：OSPF 導航員

鄰居狀態排順序，接著在拓樸上**點出 cost 最低的路**，再來一條線斷掉要重算，最後分清楚 RIP 和 OSPF、選 Router ID。

<iframe src="../../static/animations/ospf-game.html" width="100%" height="520" style="border:0;border-radius:8px" loading="lazy" title="OSPF 導航員小遊戲"></iframe>

## 本章重點

- 距離向量只知道方向和距離；鏈路狀態有整張地圖自己算
- RIP：跳數、最多 15 跳、每 30 秒、適合小網路
- OSPF：cost ＝ 10⁸ ÷ 頻寬、七個鄰居狀態、Area 0 骨幹
- Router ID：手動 → Loopback 最大 → 實體介面最大

> [!tip] 指令先不放
> 這系列只整理觀念，設定指令之後做 Packet Tracer 實作時再補。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[Cisco 4 路由基礎，路由表、靜態路由和 AD]]
- 下一篇：[[Cisco 6 ACL 存取控制清單]]
- 回到目錄：[[1 觀念筆記/7 Cisco 網路設備/index|Cisco 網路設備]]

## 相關筆記

- 上一篇的 AD 和 Metric：[[Cisco 4 路由基礎，路由表、靜態路由和 AD]]
%% AI 管理區：結束 %%
