---
title: CloudFormation 實作
date: 2026-12-25
description: "用 CloudFormation 範本管理 AWS 資源的實作紀錄"
aliases:
  - "CloudFormation實作/index"
---

> [!note] 這個資料夾放什麼
> 用 CloudFormation 把 S3、VPC 這些資源寫成一份範本來建，再練習用變更集安全地改設定、用漂移偵測抓出手動修改，最後加上 IAM 角色和 EC2。照單元順序看，做完一個單元放一篇。想先知道 CloudFormation 可以拿來做什麼，先看「CloudFormation 的五種用途」。

## 閱讀順序

```mermaid
flowchart LR
  n0["CloudFormation 單元…"]:::a
  n1["CloudFormation 單元…"]:::a
  n2["CloudFormation 單元…"]:::a
  n3["CloudFormation 的五…"]:::a
  n0 --> n1 --> n2 --> n3
  classDef a fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
  classDef f fill:#fef3c7,stroke:#d97706,color:#78350f
```

## 文章列表

| 文章 | 重點 | 動畫／演練 |
|---|---|---|
| [[CloudFormation 單元 1 第一次部署，用一份範本建出 S3 和 VPC]] | 上傳 v1_s3_vpc.yaml 建立 course-site-stack…… | — |
| [[CloudFormation 單元 2 用變更集開版本控制，再用漂移偵測抓出手動修改]] | 用變更集預覽並幫 S3 開版本控制，再故意到主控台手動暫停…… | 🎬 |
| [[CloudFormation 單元 3 用變更集加上 IAM 角色和 EC2]] | 在原本的 S3＋VPC 堆疊上，用變更集加上 IAM 角色…… | — |
| [[CloudFormation 的五種用途]] | CloudFormation 拿來做什麼：建立、變更、稽核、復原、自動化五類…… | 🎮 |

> [!tip] 怎麼看這張表
> 🎬 有互動動畫，🎮 有演練遊戲（在演練場）。每篇文章都是同一個順序：開頭「這篇在做什麼」→ 一、二、三的內文 → 本章重點 → 系列導覽和相關筆記。

## 跟其他分類的關係

| 想看什麼 | 去哪裡 |
|---|---|
| 手動建同樣資源的紀錄 | [[2 實作紀錄/4 AWS實作/index\|AWS 實作]] |
| VPC 怎麼運作 | [[1 觀念筆記/4 AWS/1 VPC/index\|VPC 網路]] |
| CloudFormation 指令速查 | [[雲端 7 AWS 指令速查，EC2、VPC、S3、CloudWatch 和 CloudFormation]] |
| RDS 實作用範本備好環境 | [[RDS 1-1 用 CloudFormation 備好放資料庫的雲端環境]] |
