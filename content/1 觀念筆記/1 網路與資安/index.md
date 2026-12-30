---
title: 網路與資安
date: 2026-12-18
description: "網路概論課的筆記 1-1～3-2、VPN，以及封包分析和資訊安全課的重點整理"
aliases:
  - "網路與資安/index"
---

> [!note] 這個資料夾放什麼
> 網路概論課的上課筆記，照講義單元編號排，建議從 1-1 依序讀到 3-2；VPN 是後面另外上的，同時跟網路和資安有關。最後兩篇是封包分析（Wireshark）和資訊安全課的重點整理。

## 閱讀順序

```mermaid
flowchart TB
  subgraph R0[" "]
    direction LR
    n0["1-1<br/>網路的起源與組成"]:::a
    n1["1-2<br/>OSI 七層模型"]:::a
    n2["2-1<br/>乙太網路"]:::a
    n3["2-2<br/>IP、TCP、UDP"]:::a
    n0 --> n1 --> n2 --> n3
  end
  subgraph R1[" "]
    direction LR
    n4["3-1<br/>VLAN 與子網路切割"]:::a
    n5["3-2<br/>無線網路"]:::a
    n6["VPN 與 IPSec VPN"]:::a
    n7["封包分析"]:::a
    n4 --> n5 --> n6 --> n7
  end
  subgraph R2[" "]
    direction LR
    n8["資訊安全"]:::a
  end
  n3 --> n4
  n7 --> n8
  style R0 fill:none,stroke:none
  style R1 fill:none,stroke:none
  style R2 fill:none,stroke:none
  classDef a fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
  classDef f fill:#fef3c7,stroke:#d97706,color:#78350f
```

## 文章列表

| 文章 | 重點 | 動畫／小遊戲 |
|---|---|---|
| [[1-1 網路的起源與組成]] | 從傳統通訊到 ARPANET，整理類比與數位訊號、傳輸模式、常見網路設備與線材…… | — |
| [[1-2 OSI 七層模型]] | OSI 七層各自負責什麼、封裝與解封裝、每層的 PDU 名稱與對應設備…… | 🎬🎮 |
| [[2-1 乙太網路]] | 乙太網路的歷史與特性、10Base 標準命名、訊框結構、MAC 位址格式…… | — |
| [[2-2 IP、TCP、UDP]] | IP 的特性與 IPv4 位址分類、私有 IP、特殊位址、Ping 與 ICMP…… | 🎬🎮 |
| [[3-1 VLAN 與子網路切割]] | VLAN 解決什麼問題、802.1Q Tag 與 Access／Trunk Port…… | — |
| [[3-2 無線網路]] | 無線網路的特性與問題、CSMA/CA 與 RTS/CTS、AP 與無線路由器等設備…… | — |
| [[VPN]] | VPN 是在公共網路上建立加密通道；整理 IPSec 三大安全特色、對稱與非對稱加密…… | — |
| [[封包分析，用 Wireshark 看懂網路在傳什麼]] | 封包分析課 1-1～2-2 的精簡整理：Wireshark 和過濾語法…… | — |
| [[資訊安全，從資訊蒐集到個人防護]] | 資訊安全課 1-1～4-2 的精簡整理：Kali Linux、主動和被動資訊蒐集…… | — |

> [!tip] 怎麼看這張表
> 🎬 有互動動畫，🎮 有小遊戲。每篇文章都是同一個順序：開頭「這篇在整理什麼」→ 一、二、三的內文 → 本章重點 → 系列導覽和相關筆記。

## 跟其他分類的關係

| 想看什麼 | 去哪裡 |
|---|---|
| 交換器、VLAN、路由的實際做法 | [[1 觀念筆記/7 Cisco 網路設備/index\|Cisco 網路設備]] |
| 雲端上的網路（子網路、路由表、防火牆） | [[1 觀念筆記/4 VPC/index\|VPC 網路]] |
| Linux 上的網路服務（DHCP、DNS、防火牆） | [[Linux 4 網路服務整合，防火牆到監控和備份]] |
| AWS 上的 Site-to-Site VPN | [[雲端 2 AWS 常用服務整理]] |
