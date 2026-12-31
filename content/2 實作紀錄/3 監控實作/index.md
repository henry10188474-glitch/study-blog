---
title: 監控實作
date: 2026-12-20
description: "Prometheus 監控實作 1-1～3-2，動作 01～29"
aliases:
  - "監控實作/index"
---

> [!note] 這個資料夾放什麼
> 在 GitHub Codespaces 用 Prometheus 監控一個 nginx 網站：讓網站交出狀態數字、定時記下來、用查詢看出忙不忙，最後設定網站掛掉和流量暴增的告警。先看監控實作紀錄總覽。

## 閱讀順序

```mermaid
flowchart TB
  subgraph R0[" "]
    direction LR
    n0["監控實作紀錄總覽"]:::a
    n1["監控 1-1<br/>開好練習網站"]:::a
    n2["監控 1-2<br/>讓網站自己報出狀態數字"]:::a
    n3["監控 2-1<br/>讓 Prometheus 每 …"]:::a
    n0 --> n1 --> n2 --> n3
  end
  subgraph R1[" "]
    direction LR
    n4["監控 2-2<br/>用查詢和圖看出網站有多忙"]:::a
    n5["監控 3-1<br/>網站掛了"]:::a
    n6["監控 3-2<br/>流量暴增"]:::a
    n4 --> n5 --> n6
  end
  n3 --> n4
  style R0 fill:none,stroke:none
  style R1 fill:none,stroke:none
  classDef a fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
  classDef f fill:#fef3c7,stroke:#d97706,color:#78350f
```

## 文章列表

| 文章 | 重點 | 動畫／演練 |
|---|---|---|
| [[監控實作紀錄總覽]] | Prometheus 監控實作 1-1～3-2 的目錄、整個架構和用到的查詢 | — |
| [[監控 1-1 開好練習網站，看懂哪裡可以被監控]] | 用老師的範本建 repo、在 Codespaces 開 nginx 網站…… | — |
| [[監控 1-2 讓網站自己報出狀態數字]] | nginx 開一個 8081 的內部狀態頁…… | — |
| [[監控 2-1 讓 Prometheus 每 5 秒記下網站狀態]] | 寫 prometheus.yml 告訴它抓誰、多久抓一次…… | — |
| [[監控 2-2 用查詢和圖看出網站有多忙]] | 在 Prometheus 查 nginx_up 和請求數，用 rate 換算成每秒請求數…… | — |
| [[監控 3-1 網站掛了，不用等客訴就知道]] | 寫告警規則：nginx_up 變 0 持續 30 秒就喊；故意停掉網站…… | 🎬 |
| [[監控 3-2 流量暴增，第一時間發現]] | 用 rate 寫第二條告警規則，用 while 迴圈製造大量請求，看流量告警升起來再退下去…… | — |

> [!tip] 怎麼看這張表
> 🎬 有互動動畫，🎮 有演練遊戲（在演練場）。每篇文章都是同一個順序：開頭「這篇在做什麼」→ 一、二、三的內文 → 本章重點 → 系列導覽和相關筆記。

## 跟其他分類的關係

| 想看什麼 | 去哪裡 |
|---|---|
| 指標、日誌、追蹤的觀念 | [[雲端 2 監控的三種資料，指標、日誌、追蹤]] |
| AWS 上的監控（CloudWatch） | [[2 實作紀錄/4 AWS實作/index\|AWS 實作]] |
| 資料庫的監控指標 | [[2 實作紀錄/6 資料庫/index\|資料庫]] |
