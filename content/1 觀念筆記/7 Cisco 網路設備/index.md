---
title: Cisco 網路設備
date: 2026-12-30
description: "Cisco 課程的觀念整理：IOS、交換器、VLAN、路由、RIP 和 OSPF、ACL、NAT、IPSec VPN，每篇都有互動動畫和小遊戲"
---

> [!note] 這個資料夾放什麼
> Cisco 課（CCNA 範圍）的講義重點整理。網路概論講的是「網路是什麼」，這裡講的是「交換器和路由器實際上怎麼做」。先只放觀念，**設定指令之後做 Packet Tracer 實作時再補**。每篇都有互動動畫，最後有一個故事關卡的小遊戲，部分遊戲是在拓樸圖上一站一站送封包的新玩法。

## 閱讀順序

```mermaid
flowchart LR
  subgraph P1["第一部分：路由與交換"]
    a["1 IOS<br/>和開機"]:::b --> b["2 交換器"]:::b --> c["3 VLAN<br/>和 Trunk"]:::b --> d["4 路由基礎"]:::b --> e["5 RIP<br/>和 OSPF"]:::b
  end
  subgraph P2["第二部分：網路資安"]
    f["6 ACL"]:::r --> g["7 NAT"]:::r --> h["8 IPSec VPN"]:::r
  end
  e --> f
  classDef b fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
  classDef r fill:#fee2e2,stroke:#dc2626,color:#7f1d1d
```

| 文章 | 重點 | 小遊戲 |
|---|---|---|
| [[Cisco 1 IOS 和設備開機，記憶體和操作模式\|1. IOS 和開機]] | 四種記憶體、開機流程、操作模式、存檔 | 機房實習生 |
| [[Cisco 2 交換器怎麼運作，學 MAC 和 Port Security\|2. 交換器]] | 學 MAC、洪泛、碰撞和廣播網域、Port Security | 我是交換器 |
| [[Cisco 3 VLAN、Trunk 和 Inter-VLAN 路由\|3. VLAN 和 Trunk]] | 802.1Q、Native VLAN、VTP、單臂路由 | 大樓網管（拓樸送封包） |
| [[Cisco 4 路由基礎，路由表、靜態路由和 AD\|4. 路由基礎]] | 查路由表、最長前綴、靜態和預設路由、AD | 封包快遞員（拓樸送封包） |
| [[Cisco 5 動態路由，RIP 和 OSPF\|5. 動態路由]] | RIP、OSPF 鄰居狀態、cost、Area、Router ID | OSPF 導航員（找最低 cost） |
| [[Cisco 6 ACL 存取控制清單\|6. ACL]] | 比對規則、標準和擴充、Wildcard Mask | 防火牆守門員 |
| [[Cisco 7 NAT 和 PAT 位址轉換\|7. NAT]] | 私有 IP、Static、Dynamic、PAT | NAT 櫃檯 |
| [[Cisco 8 Site-to-Site IPSec VPN 五步驟\|8. IPSec VPN]] | 五步驟、IKE 兩階段、DMVPN | 機密專線特派員 |

## 跟其他分類的關係

| 想看什麼 | 去哪裡 |
|---|---|
| MAC、ARP、乙太網路訊框 | [[2-1 乙太網路]] |
| VLAN 基本觀念、子網路切割、VLSM | [[3-1 VLAN 與子網路切割]] |
| IPSec 原理：加密、HMAC、AH 和 ESP | [[VPN]] |
| 雲端上的路由表、NACL、NAT Gateway | [[VPC 1 怎麼運作，封包從網際網路走到 EC2]] |
