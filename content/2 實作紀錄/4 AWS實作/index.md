---
title: AWS 實作
date: 2026-12-21
description: "企業新事業部上雲的 AWS 實作，講義第一～十章"
aliases:
  - "AWS實作/index"
---

> [!note] 這個資料夾放什麼
> 幫課程事業部把網站搬上 AWS 的實作紀錄：建專案設預算、邀請團隊成員、在 Codespaces 驗收網站、S3 放照片、核對 VPC、用 EC2 讓網站上線，再加上監控、事件調查和收尾清理。先看 AWS 實作紀錄總覽。
>
> 另外兩篇「暖身賽 R2」是考前暖身課在 AWS 維運 Luanti 遊戲伺服器的紀錄（建置篇、演練篇）。

## 閱讀順序

```mermaid
flowchart TB
  subgraph R0[" "]
    direction LR
    n0["AWS 實作紀錄總覽"]:::a
    n1["AWS 第 1 章<br/>建課程專案"]:::a
    n2["AWS 第 2 章<br/>邀請團隊成員"]:::a
    n3["AWS 第 3 章<br/>在 Codespaces 檢查…"]:::a
    n0 --> n1 --> n2 --> n3
  end
  subgraph R1[" "]
    direction LR
    n4["AWS 第 4 章<br/>建 S3 儲存貯體"]:::a
    n5["AWS 第 5 章<br/>核對網站要用的 VPC 和安全…"]:::a
    n6["AWS 第 6 章<br/>用 EC2 把課程網站跑起來"]:::a
    n7["AWS 第 7 章<br/>用 SNS 和 CloudWa…"]:::a
    n4 --> n5 --> n6 --> n7
  end
  subgraph R2[" "]
    direction LR
    n8["AWS 第 8 章<br/>用 CloudWatch Ag…"]:::a
    n9["AWS 第 9 章<br/>網站突然連不上"]:::a
    n10["AWS 第 10 章<br/>收尾清理"]:::a
    n11["暖身賽 R2 建置篇"]:::a
    n8 --> n9 --> n10 --> n11
  end
  subgraph R3[" "]
    direction LR
    n12["暖身賽 R2 演練篇"]:::a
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
| [[AWS 實作紀錄總覽]] | 企業新事業部上雲的 AWS 實作，照講義第一～十章：專案與預算、邀請團隊、驗收網站…… | 🎮 |
| [[AWS 第 1 章 建課程專案，設定每月 5 美元預算]] | 用新版 AWS 設定建課程專案 coures-site，確認區域和免費方案…… | — |
| [[AWS 第 2 章 邀請團隊成員，跟工程師共用同一個專案]] | 在新版 AWS 設定的「團隊」頁，用電子郵件邀請工程師加入 course-site 專案…… | — |
| [[AWS 第 3 章 在 Codespaces 檢查工程師交來的課程網站]] | 上雲之前先驗貨：看 course-site 的 Dockerfile 和 courses.j…… | — |
| [[AWS 第 4 章 建 S3 儲存貯體，把課程照片放上雲端]] | 在雪梨區建 course-site-photos 儲存貯體、貼上 Project 標籤…… | — |
| [[AWS 第 5 章 核對網站要用的 VPC 和安全群組]] | 開機器之前先把網路檢查一遍：VPC 標籤、4 個子網路和路由表、公有子網路自動給公有 IP…… | — |
| [[AWS 第 6 章 用 EC2 把課程網站跑起來，排除連不上和照片不見]] | 建 IAM 角色讓 EC2 讀 S3，用 User Data 開機自動裝好網站…… | — |
| [[AWS 第 7 章 用 SNS 和 CloudWatch 警報，網站出事第一個知道]] | 建 SNS 通知主題，設 CPU 和狀態檢查兩個警報、加一個每 5 分鐘檢查網站的金絲雀…… | — |
| [[AWS 第 8 章 用 CloudWatch Agent 收集 Log，錯誤太多就通知]] | 幫主機角色加 CloudWatch 權限、裝代理程式…… | — |
| [[AWS 第 9 章 網站突然連不上，用 CloudTrail 查出是誰改了設定]] | 故意刪掉安全群組的 80 埠規則，看金絲雀警報怎麼響…… | — |
| [[AWS 第 10 章 收尾清理，把課程資源刪乾淨]] | 照順序刪掉金絲雀和警報、終止 EC2、刪日誌群組、VPC、S3 儲存貯體和主機角色…… | — |
| [[暖身賽 R2 建置篇，在 AWS 上開 Luanti 遊戲伺服器]] | 暖身賽擔任 R2 主機工程師：用 CloudFormation 開 EC2…… | — |
| [[暖身賽 R2 演練篇，主機被刪、重建、停機和灌記憶體]] | 演練當天遊戲主機的堆疊被刪，用 CloudTrail 查原因、接回舊存檔碟重建…… | — |

> [!tip] 怎麼看這張表
> 🎬 有互動動畫，🎮 有演練遊戲（在演練場）。每篇文章都是同一個順序：開頭「這篇在做什麼」→ 一、二、三的內文 → 本章重點 → 系列導覽和相關筆記。

## 跟其他分類的關係

| 想看什麼 | 去哪裡 |
|---|---|
| AWS 服務的介紹和全景圖 | [[1 觀念筆記/3 雲端/index\|雲端與 DevOps]] |
| VPC 怎麼運作 | [[1 觀念筆記/4 AWS/1 VPC/index\|VPC 網路]] |
| 用範本建同樣的東西 | [[2 實作紀錄/5 CloudFormation實作/index\|CloudFormation 實作]] |
| AWS 上的資料庫 | [[2 實作紀錄/6 資料庫/RDS實作/index\|RDS 實作]] |
