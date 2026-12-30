---
title: Cisco 網路設備
date: 2026-12-30
description: "Cisco 課程的觀念整理：IOS、交換器、VLAN、路由、RIP 和 OSPF、ACL、NAT、IPSec VPN，每篇都有互動動畫和小遊戲"
---

> [!note] 這個資料夾放什麼
> Cisco 課（CCNA 範圍）的講義重點整理。網路概論講的是「網路是什麼」，這裡講的是「交換器和路由器實際上怎麼做」。先只放觀念，**設定指令之後做 Packet Tracer 實作時再補**。每篇都有互動動畫，最後有一個故事關卡的小遊戲，部分遊戲是在拓樸圖上一站一站送封包的新玩法。

## 閱讀順序

```mermaid
flowchart TB
  subgraph R0[" "]
    direction LR
    n0["Cisco 1<br/>IOS 和設備開機"]:::a
    n1["Cisco 2<br/>交換器怎麼運作"]:::a
    n2["Cisco 3<br/>VLAN、Trunk 和 In…"]:::a
    n3["Cisco 4<br/>路由基礎"]:::a
    n0 --> n1 --> n2 --> n3
  end
  subgraph R1[" "]
    direction LR
    n4["Cisco 5<br/>動態路由"]:::a
    n5["Cisco 6<br/>ACL 存取控制清單"]:::a
    n6["Cisco 7<br/>NAT 和 PAT 位址轉換"]:::a
    n7["Cisco 8<br/>Site-to-Site IP…"]:::a
    n4 --> n5 --> n6 --> n7
  end
  n3 --> n4
  style R0 fill:none,stroke:none
  style R1 fill:none,stroke:none
  classDef a fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
  classDef f fill:#fef3c7,stroke:#d97706,color:#78350f
```

## 文章列表

| 文章 | 重點 | 動畫／小遊戲 |
|---|---|---|
| [[Cisco 1 IOS 和設備開機，記憶體和操作模式]] | Cisco 路由器和交換器開機時做了什麼、四種記憶體各放什麼、提示字元代表哪個模式…… | 🎬🎮 |
| [[Cisco 2 交換器怎麼運作，學 MAC 和 Port Security]] | 交換器怎麼從來源 MAC 學位址、什麼時候洪泛、碰撞網域和廣播網域的差別…… | 🎬🎮 |
| [[Cisco 3 VLAN、Trunk 和 Inter-VLAN 路由]] | VLAN 怎麼把一台交換器切成好幾個廣播網域、Trunk 和 802.1Q 標籤…… | 🎬🎮 |
| [[Cisco 4 路由基礎，路由表、靜態路由和 AD]] | 路由器怎麼一跳一跳送封包、最長前綴比對、靜態路由和預設路由、路由協定的分類…… | 🎬🎮 |
| [[Cisco 5 動態路由，RIP 和 OSPF]] | 距離向量和鏈路狀態的差別、RIP 怎麼互傳路由表、OSPF 怎麼變成鄰居…… | 🎬🎮 |
| [[Cisco 6 ACL 存取控制清單]] | ACL 從上往下比對、比到就停、最後隱含全部拒絕；標準型和擴充型的差別…… | 🎬🎮 |
| [[Cisco 7 NAT 和 PAT 位址轉換]] | 為什麼需要 NAT、私有 IP 範圍、Static NAT、Dynamic NAT…… | 🎬🎮 |
| [[Cisco 8 Site-to-Site IPSec VPN 五步驟]] | VPN 的分類、Site-to-Site 和 Remote Access 的差別…… | 🎬🎮 |

> [!tip] 怎麼看這張表
> 🎬 有互動動畫，🎮 有小遊戲。每篇文章都是同一個順序：開頭「這篇在整理什麼」→ 一、二、三的內文 → 本章重點 → 系列導覽和相關筆記。

## 跟其他分類的關係

| 想看什麼 | 去哪裡 |
|---|---|
| MAC、ARP、乙太網路訊框 | [[2-1 乙太網路]] |
| VLAN 基本觀念、子網路切割 | [[3-1 VLAN 與子網路切割]] |
| IPSec 原理：加密、HMAC、AH 和 ESP | [[VPN]] |
| 雲端上的路由表、NACL、NAT Gateway | [[1 觀念筆記/4 VPC/index\|VPC 網路]] |
