---
title: AWS 實作紀錄總覽
date: 2026-12-21
tags:
  - 實作
  - 雲端
description: "企業新事業部上雲的 AWS 實作，照講義第二～六章：邀請團隊、驗收網站、S3 照片、VPC、EC2 上線，目錄和踩過的坑"
draft: false
---

情境是幫一個「認證課程事業部」把課程網站搬上 AWS：先把工程師拉進專案，驗收他交來的網站，照片放 S3，規劃好 VPC，最後用 EC2 讓外面打得開。區域用雪梨 ap-southeast-2。筆記照講義的章節編號，第一章（建專案、預算）和第七～十章還沒整理。

AWS 各個服務是做什麼的，可以先看 [[AWS 常用服務整理]]。

## 整個架構

```mermaid
flowchart LR
  U[訪客瀏覽器] -- HTTP 80 --> IGW[course-site-igw]
  subgraph VPC[course-site-vpc 10.0.0.0/16]
    subgraph PUB[public1 子網路]
      EC2[EC2 course-site-web<br/>nginx 容器]
    end
  end
  IGW --> EC2
  EC2 -- course-site-role<br/>S3 唯讀 --> S3[(S3<br/>course-site-photos-xxxxx)]
  GH[GitHub course-site] -- 開機時 git clone --> EC2
```

## 目錄

| 講義 | 筆記 | 做了什麼 |
|---|---|---|
| 第二章 | [[AWS 第二章 邀請團隊成員，跟工程師共用同一個專案]] | 用信箱邀請工程師加入專案 |
| 第三章 | [[AWS 第三章 在 Codespaces 檢查工程師交來的課程網站]] | 在 Codespaces 建映像檔、跑起來驗收 |
| 第四章 | [[AWS 第四章 建 S3 儲存貯體，把課程照片放上雲端]] | 建儲存貯體、上傳照片、確認不公開 |
| 第五章 | [[AWS 第五章 核對網站要用的 VPC 和安全群組]] | 核對子網路、路由表、安全群組 |
| 第六章 | [[AWS 第六章 用 EC2 把課程網站跑起來，排除連不上和照片不見]] | IAM 角色、EC2、兩次排查 |

## 每個資源的名字

| 資源 | 名字 |
|---|---|
| 專案 | coures-site（建立時打錯，講義是 course-site） |
| S3 儲存貯體 | course-site-photos- 加五位數字 |
| VPC | course-site-vpc |
| 安全群組 | course-site-web |
| IAM 角色 | course-site-role |
| EC2 | course-site-web |
| 標籤 | Project = course-site（每個資源都有貼） |

## 踩過的坑

- 專案名稱和 docker build 的標籤都把 course 打成 coures，指令前後一致的話還是能跑，但看起來就是錯的。

- EC2 開在私有子網路，就算有公有 IP 也連不到，因為路由表沒有往網際網路閘道的路。

- 從 PDF 複製 User Data，長指令被斷成 `--outp` 和 `ut text`，照片同步就失敗了。看 EC2 的系統日誌就找得到。

- S3 照片是私有的，直接開網址會 AccessDenied，這是正常的。網站是靠 EC2 的 IAM 角色把照片同步下來。
