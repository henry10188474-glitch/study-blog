---
title: 網路與 Cisco
date: 2026-12-31
description: "網路概論和 Cisco 設備的演練：OSI、TCP/UDP、交換器、VLAN、路由、OSPF、ACL、NAT、IPSec"
aliases:
  - "3 小遊戲/1 網路與 Cisco/index"
  - "3 小遊戲/1 網路與 Cisco"
---

> [!note] 這個資料夾放什麼
> 網路概論和 Cisco 設備的演練：OSI、TCP/UDP、交換器、VLAN、路由、OSPF、ACL、NAT、IPSec。一個遊戲一頁，每頁最上面都有連到它考的那篇筆記。

## 建議的玩法順序

```mermaid
flowchart TB
  subgraph R0[" "]
    direction LR
    n0["1 OSI 七層"]:::a
    n1["2 TCP 和 UDP"]:::a
    n2["3 Cisco 機房實習生"]:::a
    n3["4 我是交換器"]:::a
    n0 --> n1 --> n2 --> n3
  end
  subgraph R1[" "]
    direction LR
    n4["5 大樓網管的 VLAN 任務"]:::a
    n5["6 封包快遞員"]:::a
    n6["7 OSPF 導航員"]:::a
    n7["8 ACL 防線"]:::a
    n4 --> n5 --> n6 --> n7
  end
  subgraph R2[" "]
    direction LR
    n8["9 NAT 櫃檯"]:::a
    n9["10 機密專線特派員"]:::a
    n8 --> n9
  end
  n3 --> n4
  n7 --> n8
  style R0 fill:none,stroke:none
  style R1 fill:none,stroke:none
  style R2 fill:none,stroke:none
  classDef a fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
  classDef f fill:#fef3c7,stroke:#d97706,color:#78350f
```

## 遊戲列表

| 遊戲 | 玩什麼 | |
|---|---|---|
| [[1 OSI 七層]] | 🧑‍🔧 你是新進網管，要在下班前整理好七層：疊出七層、把名詞拖進對的層…… | 🎮 |
| [[2 TCP 和 UDP]] | 🎮 你是遊戲公司的後端工程師：檢查交握流程、把功能拖到 TCP 或 UDP，最後限時面試考題 | 🎮 |
| [[3 Cisco 機房實習生]] | 開機、記憶體、提示字元、快問快答四個任務，有 3 顆愛心 | 🎮 |
| [[4 我是交換器]] | 你是一台剛上架的交換器：判斷封包要洪泛還是轉送、翻牌配對設備特色、抓可疑筆電…… | 🎮 |
| [[5 大樓網管的 VLAN 任務]] | 新玩法：在拓樸圖上一站一站點，把封包送到對的地方。接著設定埠、分配 VTP 角色…… | 🎮 |
| [[6 封包快遞員]] | 照路由表在拓樸上送封包、判斷最長前綴、翻牌配對 AD、派件前快問快答 | 🎮 |
| [[7 OSPF 導航員]] | 鄰居狀態排順序，接著在拓樸上點出 cost 最低的路，再來一條線斷掉要重算…… | 🎮 |
| [[8 ACL 防線]] | 💂 封包一個一個從左邊飛向路由器，你要照上面那張 ACL…… | 🎮 |
| [[9 NAT 櫃檯]] | 看轉換表換地址、分三種 NAT、翻牌記私有 IP 範圍、下班前快問快答 | 🎮 |
| [[10 機密專線特派員]] | 排出五步驟和第一階段的流程、分第一和第二階段、翻牌配對術語、分辨駭客的假消息 | 🎮 |

> [!tip] 怎麼看這張表
> 🎬 有互動動畫，🎮 有演練遊戲（在演練場）。每篇文章都是同一個順序：開頭「這篇在做什麼」→ 一、二、三的內文 → 本章重點 → 系列導覽和相關筆記。

