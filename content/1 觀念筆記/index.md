---
title: 觀念筆記
date: 2026-12-30
description: "上課內容、老師白板和講義觀念的整理，照網路 → Linux → 雲端 → VPC → 容器 → 部落格 → Cisco 的順序排"
---

> [!note] 這個資料夾放什麼
> 觀念的整理，不是一步一步的操作紀錄。想看動手做的過程，到 [[2 實作紀錄/index|實作紀錄]]。有些文章附互動動畫和小遊戲，標題後面會註明。

## 閱讀順序

```mermaid
flowchart TB
  subgraph R0[" "]
    direction LR
    n0["網路與資安<br/>8 篇"]:::f
    n1["Linux 系統<br/>4 篇"]:::f
    n2["雲端與 DevOps<br/>10 篇"]:::f
    n3["VPC 網路<br/>2 篇"]:::f
    n0 --> n1 --> n2 --> n3
  end
  subgraph R1[" "]
    direction LR
    n4["容器與 Kubernetes<br/>7 篇"]:::f
    n5["部落格建置<br/>3 篇"]:::f
    n6["Cisco 網路設備<br/>8 篇"]:::f
    n7["資料庫<br/>2 篇"]:::f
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
| 📁 [[1 觀念筆記/1 網路與資安/index\|網路與資安]] | 網路概論課的筆記 1-1～3-2，以及封包分析和資訊安全課的重點整理（8 篇） | 🎬🎮 |
| 📁 [[1 觀念筆記/2 Linux 系統/index\|Linux 系統]] | Linux 基礎、Shell Script、Linux 網路服務整合三門課的重點整理（4 篇） | — |
| 📁 [[1 觀念筆記/3 雲端/index\|雲端與 DevOps]] | 雲端服務、DevOps 和監控的觀念筆記，白板圖解、全流程圖，以及動手做時查的指令速查（10 篇） | 🎬🎮 |
| 📁 [[1 觀念筆記/4 VPC/index\|VPC 網路]] | AWS VPC 的觀念整理：封包怎麼從網際網路走到主機、建 VPC 要做哪些事、連不上時怎麼查，附互動動畫和小遊戲（2 篇） | 🎬🎮 |
| 📁 [[1 觀念筆記/5 容器與 Kubernetes/index\|容器與 Kubernetes]] | 容器和 Kubernetes 的觀念整理：虛擬機和容器的差別、K8s 架構、常用物件……（7 篇） | 🎬🎮 |
| 📁 [[1 觀念筆記/6 部落格建置/index\|部落格建置]] | 這個部落格怎麼設計的：三層架構、AI 分工、Git GUI 對照（3 篇） | — |
| 📁 [[1 觀念筆記/7 Cisco 網路設備/index\|Cisco 網路設備]] | Cisco 課程的觀念整理：IOS、交換器、VLAN、路由、RIP 和 OSPF、ACL、NAT、IPSec VPN……（8 篇） | 🎬🎮 |
| 📁 [[1 觀念筆記/8 資料庫/index\|資料庫]] | 資料庫的觀念：老師的資料庫白板（Compose 架 PostgreSQL、SQL 的 CRUD 和交易、RDS）……（2 篇） | 🎬🎮 |

> [!tip] 怎麼看這張表
> 🎬 有互動動畫，🎮 有小遊戲。每篇文章都是同一個順序：開頭「這篇在整理什麼」→ 一、二、三的內文 → 本章重點 → 系列導覽和相關筆記。

## 跟其他分類的關係

| 想看什麼 | 去哪裡 |
|---|---|
| 動手做的紀錄 | [[2 實作紀錄/index\|實作紀錄]] |
| 回到首頁 | [[index\|網工班學習歷程]] |
