---
title: 容器實作
date: 2026-12-18
description: "Docker 容器實作 1-1～5-3，動作 01～50；6-1、6-2 用 Trivy 做上線前資安檢查"
aliases:
  - "容器實作/index"
  - "資安實作/index"
---

> [!note] 這個資料夾放什麼
> 在 GitHub Codespaces 練習 Docker：從開容器、寫 Dockerfile，到推上 Docker Hub、用 compose 管理，再自己從零寫 Dockerfile、讓多個服務互相連線。先看容器實作紀錄總覽，裡面有指令表和踩過的坑。
>
> 6-1、6-2 是上線前的資安檢查：用 Trivy 掃映像檔、專案資料夾和 Dockerfile，把漏洞降到 0。

## 閱讀順序

```mermaid
flowchart TB
  subgraph R0[" "]
    direction LR
    n0["容器實作紀錄總覽"]:::a
    n1["容器 1-1<br/>建立環境與確認 Docker"]:::a
    n2["容器 1-2<br/>啟動、停止並重啟 nginx …"]:::a
    n3["容器 2-1<br/>檢查 nginx 容器並修改首頁"]:::a
    n0 --> n1 --> n2 --> n3
  end
  subgraph R1[" "]
    direction LR
    n4["容器 2-2<br/>重建容器與掛載主機資料夾"]:::a
    n5["容器 3-1<br/>查看 Dockerfile 並…"]:::a
    n6["容器 3-2<br/>建置快取、dockerigno…"]:::a
    n7["容器 4-1<br/>把映像檔推上 Docker H…"]:::a
    n4 --> n5 --> n6 --> n7
  end
  subgraph R2[" "]
    direction LR
    n8["容器 4-2<br/>用 compose 管理寫作環境"]:::a
    n9["容器 5-1<br/>從零寫 Dockerfile"]:::a
    n10["容器 5-3<br/>用 compose 讓兩個服務…"]:::a
    n11["容器 6-1<br/>Trivy 上線前資安檢查（上）"]:::a
    n8 --> n9 --> n10 --> n11
  end
  subgraph R3[" "]
    direction LR
    n12["容器 6-2<br/>Trivy 上線前資安檢查（下）"]:::a
  end
  n3 --> n4
  n7 --> n8
  n11 --> n12
  style R0 fill:none,stroke:none
  style R1 fill:none,stroke:none
  style R2 fill:none,stroke:none
  style R3 fill:none,stroke:none
  classDef a fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
  classDef f fill:#fef3c7,stroke:#d97706,color:#78350f
```

## 文章列表

| 文章 | 重點 | 動畫／演練 |
|---|---|---|
| [[容器實作紀錄總覽]] | Docker 容器實作 1-1～5-3 的目錄、指令整理和踩過的坑 | 🎮 |
| [[容器 1-1 建立環境與確認 Docker]] | 在 Codespaces 準備好環境，拉一個映像檔、執行一次、再清掉容器 | — |
| [[容器 1-2 啟動、停止並重啟 nginx 網站]] | 用一行指令開一個 nginx 網站，練習停止和重新啟動容器 | — |
| [[容器 2-1 檢查 nginx 容器並修改首頁]] | 看容器的日誌、進到容器裡面，把預設首頁改成施工頁 | — |
| [[容器 2-2 重建容器與掛載主機資料夾]] | 容器刪掉重建，裡面改的東西就不見；用 -v 掛載主機資料夾來解決 | — |
| [[容器 3-1 查看 Dockerfile 並建置映像檔]] | 看懂 Dockerfile，把 Quartz 部落格做成自己的映像檔 v1 並跑起來 | — |
| [[容器 3-2 建置快取、dockerignore 與正式版 v2]] | v1 有 1.53 GB，改用 nginx 只送靜態網頁後，v2 剩 105 MB | 🎬 |
| [[容器 4-1 把映像檔推上 Docker Hub]] | 把 v2 推上 Docker Hub，再用一台空白環境下載下來跑，模擬交付給同事 | — |
| [[容器 4-2 用 compose 管理寫作環境]] | 把一長串 docker run 的參數寫進 compose.yaml，一行指令啟動和收掉 | — |
| [[容器 5-1 從零寫 Dockerfile，單階段到多階段建置]] | 自己寫 Dockerfile：v1 只把原文丟給 nginx…… | — |
| [[容器 5-3 用 compose 讓兩個服務互相找到]] | 網站和檢查服務放進同一份 compose，用服務名稱互相連線，再停站、復站看檢查結果怎麼變 | — |
| [[容器 6-1 Trivy 上線前資安檢查（上），系統層把映像檔漏洞從 66 個降到 0]] | 用 Trivy 掃公司部落格的 Docker 映像檔，從 66 個漏洞開始…… | — |
| [[容器 6-2 Trivy 上線前資安檢查（下），軟體專案層和封裝層]] | 用 trivy fs 掃專案資料夾…… | — |

> [!tip] 怎麼看這張表
> 🎬 有互動動畫，🎮 有演練遊戲（在演練場）。每篇文章都是同一個順序：開頭「這篇在做什麼」→ 一、二、三的內文 → 本章重點 → 系列導覽和相關筆記。

## 跟其他分類的關係

| 想看什麼 | 去哪裡 |
|---|---|
| 虛擬機和容器、Kubernetes 的觀念 | [[1 觀念筆記/5 容器與 Kubernetes/index\|容器與 Kubernetes]] |
| Docker 的白板圖解 | [[雲端 4 DevOps 課堂白板圖解]] |
| Docker 指令速查 | [[雲端 8 Git、Docker 和 GitHub Actions 指令速查]] |
| 用 compose 架資料庫 | [[2 實作紀錄/6 資料庫/index\|資料庫]] |
