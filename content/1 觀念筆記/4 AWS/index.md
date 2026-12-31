---
title: AWS
date: 2026-12-30
description: "AWS 服務的觀念整理：全景架構圖和四個複習遊戲，加上 EC2、S3、IAM、CloudWatch、SNS、CloudTrail、CloudFormation 各一篇（都有動畫和演練），VPC 和資料庫（RDS）放在子資料夾"
---

> [!note] 這個資料夾放什麼
> 課程裡動手用過的 AWS 服務，一個服務一篇，每篇都有一個互動動畫和一個玩法不一樣的演練。建議先看 AWS 1 全景架構圖，知道每個服務在整張圖的哪裡，再一篇一篇看；VPC 和資料庫（RDS）內容比較多，各自放在子資料夾。動手做的紀錄在 [[2 實作紀錄/4 AWS實作/index|AWS 實作]]。

## 閱讀順序

```mermaid
flowchart TB
  subgraph R0[" "]
    direction LR
    n0["VPC 網路<br/>2 篇"]:::f
    n1["資料庫<br/>3 篇"]:::f
    n2["AWS 1<br/>全景架構圖和常用服務"]:::a
    n3["AWS 2<br/>EC2"]:::a
    n0 --> n1 --> n2 --> n3
  end
  subgraph R1[" "]
    direction LR
    n4["AWS 3<br/>S3"]:::a
    n5["AWS 4<br/>IAM"]:::a
    n6["AWS 5<br/>CloudWatch"]:::a
    n7["AWS 6<br/>SNS"]:::a
    n4 --> n5 --> n6 --> n7
  end
  subgraph R2[" "]
    direction LR
    n8["AWS 7<br/>CloudTrail"]:::a
    n9["AWS 8<br/>CloudFormation"]:::a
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

## 文章列表

| 文章 | 重點 | 動畫／演練 |
|---|---|---|
| 📁 [[1 觀念筆記/4 AWS/1 VPC/index\|VPC 網路]] | AWS VPC 的觀念整理：封包怎麼從網際網路走到主機、建 VPC 要做哪些事、連不上時怎麼查，附互動動畫和演練（2 篇） | 🎬🎮 |
| 📁 [[1 觀念筆記/4 AWS/2 資料庫/index\|資料庫]] | 資料庫的觀念：老師的資料庫白板（Compose 架 PostgreSQL、SQL 的 CRUD 和交易、RDS）……（3 篇） | 🎬🎮 |
| [[AWS 1 全景架構圖和常用服務]] | 一張可以點的 AWS 全景架構圖（24 個服務、照課程看），常用服務照用途分類和 GCP…… | 🎬🎮 |
| [[AWS 2 EC2，雲端上租一台主機]] | EC2 是 AWS 租給你的虛擬主機：開一台要決定映像檔、機型、放哪個子網路…… | 🎬🎮 |
| [[AWS 3 S3，放檔案的儲存貯體]] | S3 是放檔案的雲端倉庫：儲存貯體名字全世界唯一、檔案用路徑（key）找、預設不公開…… | 🎬🎮 |
| [[AWS 4 IAM，誰可以做什麼]] | IAM 管「誰可以對哪個資源做什麼」：使用者給人用、角色給機器和服務扮演，權限寫在政策裡…… | 🎬🎮 |
| [[AWS 5 CloudWatch，看指標、收 Log、設警報]] | CloudWatch 是 AWS 的監控中心：指標看數字（CPU、狀態檢查）…… | 🎬🎮 |
| [[AWS 6 SNS，一則通知發給所有訂閱的人]] | SNS 是 AWS 的通知中心：建一個主題，誰要收通知就訂閱它；警報只要發到主題…… | 🎬🎮 |
| [[AWS 7 CloudTrail，查誰在什麼時候改了什麼]] | CloudTrail 記下 AWS 帳號裡每一個 API 動作：誰、什麼時候、從哪裡…… | 🎬🎮 |
| [[AWS 8 CloudFormation，用範本蓋整組資源]] | CloudFormation 把要建的 AWS 資源寫成範本，一次建成一個堆疊…… | 🎬🎮 |

> [!tip] 怎麼看這張表
> 🎬 有互動動畫，🎮 有演練遊戲（在演練場）。每篇文章都是同一個順序：開頭「這篇在整理什麼」→ 一、二、三的內文 → 本章重點 → 系列導覽和相關筆記。

## 跟其他分類的關係

| 想看什麼 | 去哪裡 |
|---|---|
| 照講義把網站搬上 AWS 的每一步 | [[2 實作紀錄/4 AWS實作/index\|AWS 實作]] |
| 用範本建 AWS 資源 | [[2 實作紀錄/5 CloudFormation實作/index\|CloudFormation 實作]] |
| RDS 動手做 1-1～8-1 | [[2 實作紀錄/6 資料庫/RDS實作/index\|RDS 實作]] |
| 老師的 AWS 白板 | [[雲端 5 AWS 課堂白板圖解]] |
| 監控的觀念 | [[雲端 2 監控的三種資料，指標、日誌、追蹤]] |
