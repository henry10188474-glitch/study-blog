---
title: Cisco 2 交換器怎麼運作，學 MAC 和 Port Security
date: 2026-12-30
tags:
  - 網路
  - Cisco
description: "交換器怎麼從來源 MAC 學位址、什麼時候洪泛、碰撞網域和廣播網域的差別、Port Security 三種違規處理，附 MAC 學習動畫和我是交換器小遊戲"
draft: false
---

> [!abstract] 這篇在整理什麼
> 交換器是第二層設備，看的是 MAC 位址。這篇整理它怎麼自己學會「誰接在哪個埠」，以及怎麼用 Port Security 擋掉亂插網路線的人。乙太網路和 MAC 的基本觀念在 [[2-1 乙太網路]]。

## 一、Hub、Bridge、Switch、Router 差在哪

| 設備 | 層 | 碰撞網域 | 廣播網域 |
|---|---|---|---|
| Hub 集線器 | 第一層 | 全部共用一個 | 一個 |
| Bridge 橋接器 | 第二層 | 每個埠一個（通常 4 埠以內） | 一個 |
| Switch 交換器 | 第二層 | 每個埠一個 | 一個（切 VLAN 才會分開） |
| Router 路由器 | 第三層 | 每個介面一個 | **每個介面一個** |

- Hub 大家**共享頻寬**，交換器每個埠**獨享頻寬**
- 交換器用硬體晶片（ASIC）轉送，比用軟體的 Bridge 快很多

## 二、交換器的三個動作

```mermaid
flowchart TB
  in["封包從某個埠進來"]:::a --> learn["① 學習：記下「來源 MAC 在這個埠」"]:::g --> chk{"② 查目的 MAC"}:::q
  chk -->|"表裡沒有，或是廣播"| fl["洪泛：送給進來的埠以外的所有埠"]:::o
  chk -->|"查到在別的埠"| fw["轉送：只送那個埠"]:::ok
  chk -->|"就在進來的同一個埠"| ft["過濾：不送"]:::r
  classDef a fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
  classDef g fill:#ede9fe,stroke:#7c3aed,color:#3b0764
  classDef q fill:#f1f5f9,stroke:#64748b,color:#0f172a
  classDef o fill:#fef3c7,stroke:#d97706,color:#78350f
  classDef ok fill:#dcfce7,stroke:#16a34a,color:#14532d
  classDef r fill:#fee2e2,stroke:#dc2626,color:#7f1d1d
```

- 剛開機 MAC 表是空的，**兩台電腦一來一回各傳一次**，中間所有交換器就都學到雙方位置
- MAC 表的項目 **300 秒**沒更新就會被清掉（老化）
- 一台 2960 交換器最多可以記 8,192 個 MAC

## 三、看動畫：洪泛、轉送、廣播、Port Security

<iframe src="../../static/animations/switch-flow.html" width="100%" height="640" style="border:0;border-radius:8px" loading="lazy" title="交換器學 MAC互動動畫"></iframe>

## 四、Port Security

會議室、大廳這種公共網路孔，可以限制「這個埠只允許哪幾台電腦」。

```mermaid
flowchart LR
  pc["有設備插上"]:::a --> c{"MAC 在允許清單？<br/>數量超過上限？"}:::q
  c -->|正常| ok["照常轉送"]:::ok
  c -->|違規| v["違規處理"]:::r
  v --> p["protect<br/>只丟封包"]:::g
  v --> rs["restrict<br/>丟封包＋記錄次數"]:::o
  v --> sd["shutdown（預設）<br/>關埠變 err-disabled"]:::r
  classDef a fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
  classDef q fill:#f1f5f9,stroke:#64748b,color:#0f172a
  classDef ok fill:#dcfce7,stroke:#16a34a,color:#14532d
  classDef r fill:#fee2e2,stroke:#dc2626,color:#7f1d1d
  classDef g fill:#ede9fe,stroke:#7c3aed,color:#3b0764
  classDef o fill:#fef3c7,stroke:#d97706,color:#78350f
```

> [!note]- 點開看 Port Security 的細節
> - 只能設在 **Access 埠**，不能設在 Trunk 埠
> - 允許的 MAC 可以手動一台一台寫，也可以用 **sticky**：讓交換器把學到的 MAC 自動「黏」進設定裡
> - 預設最多允許 1 個 MAC，違規預設是 shutdown
> - 埠變成 err-disabled 後，要管理員手動把埠關掉再打開才會恢復

> [!note]- 點開看交換器的其他預設值和建議
> - 2960 出廠時：沒有管理 IP、CDP 開著、速度和雙工自動協商、Spanning Tree 開著、Console 沒有密碼
> - 二層交換器只能在一個管理用的 VLAN 介面上設 IP，還要設預設閘道，不然封包「過得去、回不來」
> - 設備之間的線（路由器接交換器、交換器接交換器）建議把速度和雙工固定，不然容易出現雙工不匹配，連線變慢、一直出錯
> - MTU 一般是 1500 bytes；太小會讓封包一直被切碎再重組，CPU 飆高

## 五、小遊戲：我是交換器

你是一台剛上架的交換器：判斷封包要洪泛還是轉送、翻牌配對設備特色、抓可疑筆電、尖峰時段快問快答。

<iframe src="../../static/animations/switch-game.html" width="100%" height="520" style="border:0;border-radius:8px" loading="lazy" title="我是交換器小遊戲"></iframe>

## 本章重點

- 交換器看**來源 MAC 學**、看**目的 MAC 送**
- 不認識的目的地和廣播都會洪泛
- 交換器切開碰撞網域，但整台還是同一個廣播網域
- Port Security 三種處理：protect、restrict、shutdown（預設）

> [!tip] 指令先不放
> 這系列只整理觀念，設定指令之後做 Packet Tracer 實作時再補。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[Cisco 1 IOS 和設備開機，記憶體和操作模式]]
- 下一篇：[[Cisco 3 VLAN、Trunk 和 Inter-VLAN 路由]]
- 回到目錄：[[1 觀念筆記/7 Cisco 網路設備/index|Cisco 網路設備]]

## 相關筆記

- 基礎觀念：[[2-1 乙太網路]]（MAC、ARP、CSMA/CD）
%% AI 管理區：結束 %%
