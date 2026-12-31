---
title: VPC 網路
date: 2026-12-30
description: "AWS VPC 的觀念整理：封包怎麼從網際網路走到主機、建 VPC 要做哪些事、連不上時怎麼查，附互動動畫和演練"
aliases:
  - "1 觀念筆記/4 VPC/index"
  - "1 觀念筆記/4 VPC"
  - "VPC/index"
---

> [!note] 這個資料夾放什麼
> VPC 是 AWS 上所有東西的地基：EC2、RDS、NAT Gateway 都要放在 VPC 裡。我在 AWS 實作、CloudFormation、RDS 都碰過 VPC，但每次都只看到一小塊，這裡把它整理成完整的一套。建議照順序讀：先看動畫懂它怎麼運作，再看建置步驟，最後做演練考自己。

## 閱讀順序

```mermaid
flowchart LR
  n0["VPC 1<br/>怎麼運作"]:::a
  n1["VPC 2<br/>自己建一個 VPC"]:::a
  n0 --> n1
  classDef a fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
  classDef f fill:#fef3c7,stroke:#d97706,color:#78350f
```

## 文章列表

| 文章 | 重點 | 動畫／演練 |
|---|---|---|
| [[VPC 1 怎麼運作，封包從網際網路走到 EC2]] | VPC、子網路、Internet Gateway、路由表、NACL…… | 🎬 |
| [[VPC 2 自己建一個 VPC，從規劃網段到連不上時怎麼查]] | 自己建一個 VPC 的七個步驟：規劃網段、切子網路、IGW、路由表、NAT、安全群組…… | 🎮 |

> [!tip] 怎麼看這張表
> 🎬 有互動動畫，🎮 有演練遊戲（在演練場）。每篇文章都是同一個順序：開頭「這篇在整理什麼」→ 一、二、三的內文 → 本章重點 → 系列導覽和相關筆記。

## 跟其他分類的關係

| 想看什麼 | 去哪裡 |
|---|---|
| CIDR、子網路怎麼切 | [[3-1 VLAN 與子網路切割]] |
| 路由表、ACL、NAT 在實體設備上怎麼做 | [[1 觀念筆記/7 Cisco 網路設備/index\|Cisco 網路設備]] |
| 實際核對一個 VPC | [[AWS 第 5 章 核對網站要用的 VPC 和安全群組]] |
| 用範本建 VPC | [[CloudFormation 單元 1 第一次部署，用一份範本建出 S3 和 VPC]] |
| 資料庫放私有子網路 | [[RDS 1-2 開一座外人連不進來的資料庫]] |
