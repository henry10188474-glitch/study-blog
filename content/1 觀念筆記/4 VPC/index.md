---
title: VPC 網路
date: 2026-12-30
description: "AWS VPC 的觀念整理：封包怎麼從網際網路走到主機、建 VPC 要做哪些事、連不上時怎麼查，附互動動畫和小遊戲"
aliases:
  - "VPC/index"
---

> [!note] 這個資料夾放什麼
> VPC 是 AWS 上所有東西的地基：EC2、RDS、NAT Gateway 都要放在 VPC 裡。我在 AWS 實作、CloudFormation、RDS 都碰過 VPC，但每次都只看到一小塊，這裡把它整理成完整的一套。建議照順序讀：先看動畫懂它怎麼運作，再看建置步驟，最後玩小遊戲考自己。

## 閱讀順序

```mermaid
flowchart LR
  a["① VPC 怎麼運作<br/>互動動畫：四種情境"]:::step --> b["② 自己建一個 VPC<br/>七個步驟＋排查順序"]:::step --> c["小遊戲<br/>封包過關、網路救火"]:::auto
  classDef step fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
  classDef auto fill:#fef3c7,stroke:#d97706,color:#78350f
```

- [[VPC 1 怎麼運作，封包從網際網路走到 EC2]]：VPC、子網路、IGW、路由表、NACL、Security Group、NAT Gateway、Endpoint 各管什麼，用動畫看四種情境的封包怎麼走
- [[VPC 2 自己建一個 VPC，從規劃網段到連不上時怎麼查]]：從規劃網段到開主機的七個步驟、公有和私有怎麼分、連不上時一關一關查，最後有小遊戲

## 跟其他分類的關係

```mermaid
flowchart TB
  net["網路概論<br/>IP、子網路切割"]:::base --> vpc["VPC 網路<br/>（這個資料夾）"]:::main
  vpc --> aws["AWS 實作<br/>第五章核對 VPC、第六章連不上排查"]:::link
  vpc --> cf["CloudFormation 實作<br/>用範本一次建好 VPC"]:::link
  vpc --> db["資料庫<br/>RDS 放私有子網路"]:::link
  vpc --> cloud["雲端與 DevOps<br/>白板圖解、全流程圖 ④"]:::link
  classDef base fill:#f1f5f9,stroke:#64748b,color:#0f172a
  classDef main fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
  classDef link fill:#dcfce7,stroke:#16a34a,color:#14532d
```

| 想看什麼 | 去哪裡 |
|---|---|
| CIDR、子網路怎麼切 | [[3-1 VLAN 與子網路切割]] |
| 實際核對一個 VPC 的路由表和安全群組 | [[AWS 第 5 章 核對網站要用的 VPC 和安全群組]] |
| 主機開在私有子網路連不上的真實例子 | [[AWS 第 6 章 用 EC2 把課程網站跑起來，排除連不上和照片不見]] |
| 規則被刪，用 CloudTrail 查是誰改的 | [[AWS 第 9 章 網站突然連不上，用 CloudTrail 查出是誰改了設定]] |
| 用範本建 VPC，不用一個一個點 | [[CloudFormation 單元 1 第一次部署，用一份範本建出 S3 和 VPC]] |
| 資料庫放私有子網路，只讓主機連 | [[RDS 1-2 開一座外人連不進來的資料庫]] |
| 老師的 VPC 白板（大樓比喻、請求怎麼走） | [[雲端 6 AWS 課堂白板圖解]] 第一部分 03、第二部分 01 |
| VPC 相關的 AWS CLI 指令 | [[雲端 8 AWS 指令速查，EC2、VPC、S3、CloudWatch 和 CloudFormation]] |
