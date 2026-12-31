---
title: Linux 系統
date: 2026-12-26
description: "Linux 基礎、Shell Script、Linux 網路服務整合三門課的重點整理"
aliases:
  - "Linux 系統/index"
---

> [!note] 這個資料夾放什麼
> 上課講義的精簡整理，一個單元一小段，只留重點和常用指令，方便複習。建議順序：Linux 基礎（上）→ Linux 基礎（下）→ Shell Script → Linux 網路服務整合。

## 閱讀順序

```mermaid
flowchart LR
  n0["Linux 1<br/>基礎（上）"]:::a
  n1["Linux 2<br/>基礎（下）"]:::a
  n2["Linux 3<br/>Shell Script"]:::a
  n3["Linux 4<br/>網路服務整合"]:::a
  n0 --> n1 --> n2 --> n3
  classDef a fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
  classDef f fill:#fef3c7,stroke:#d97706,color:#78350f
```

## 文章列表

| 文章 | 重點 | 動畫／演練 |
|---|---|---|
| [[Linux 1 基礎（上），從認識 Linux 到檔案權限]] | Linux 基礎課 1-1～4-2 的精簡整理：Linux 和授權、準備虛擬機…… | — |
| [[Linux 2 基礎（下），從帳號管理到排程和遠端服務]] | Linux 基礎課 5-1～9-2 的精簡整理：帳號群組、su 和 sudo…… | — |
| [[Linux 3 Shell Script，從變數到函式]] | Shell Script 課 1-1～3-2 的精簡整理：shell 和變數、轉向與引號…… | — |
| [[Linux 4 網路服務整合，防火牆到監控和備份]] | Linux 網路服務整合課 1-1～5-1 的精簡整理：pfSense 防火牆、DHCP…… | — |

> [!tip] 怎麼看這張表
> 🎬 有互動動畫，🎮 有演練遊戲（在演練場）。每篇文章都是同一個順序：開頭「這篇在整理什麼」→ 一、二、三的內文 → 本章重點 → 系列導覽和相關筆記。

## 跟其他分類的關係

| 想看什麼 | 去哪裡 |
|---|---|
| 在容器裡用 Linux 指令 | [[2 實作紀錄/2 容器實作/index\|容器實作]] |
| 雲端主機（EC2）上的 Linux | [[2 實作紀錄/4 AWS實作/index\|AWS 實作]] |
| Linux 網路服務的網路基礎 | [[1 觀念筆記/1 網路與資安/index\|網路與資安]] |
| 容器為什麼靠 Linux 核心做隔離 | [[K8s 1 虛擬機和容器差在哪]] |
