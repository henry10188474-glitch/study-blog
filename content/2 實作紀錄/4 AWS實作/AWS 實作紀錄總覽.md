---
title: AWS 實作紀錄總覽
date: 2026-12-21
tags:
  - 實作
  - 雲端
description: "企業新事業部上雲的 AWS 實作，照講義第一～十章：專案與預算、邀請團隊、驗收網站、S3 照片、VPC、EC2 上線、監控、事件調查、收尾清理，目錄和踩過的坑"
aliases:
  - "AWS實作/AWS 實作紀錄總覽"
draft: false
---

情境是幫一個「認證課程事業部」把課程網站搬上 AWS：先把工程師拉進專案，驗收他交來的網站，照片放 S3，規劃好 VPC，最後用 EC2 讓外面打得開。區域用雪梨 ap-southeast-2。筆記照講義的章節編號，第一章到第十章都整理好了。

AWS 各個服務是做什麼的，可以先看 [[雲端 2 AWS 常用服務整理]]。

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

> [!tip]- 圖上的名詞看不懂？點開看註解
> - **VPC**：Virtual Private Cloud，在 AWS 上圈出一塊自己的私有網路，裡面的主機預設跟別人隔開
> - **Subnet（子網路）**：把 VPC 再切成小塊；公有子網路可以直接連網際網路，私有子網路外面連不進來
> - **Internet Gateway**：VPC 通往網際網路的大門，公有子網路要靠它才能上網
> - **EC2**：Elastic Compute Cloud，AWS 的虛擬主機，可以想成租一台雲端上的電腦
> - **S3**：Simple Storage Service，放檔案的雲端倉庫，照片、備份、網站檔案都可以放，不用開主機
> - **Git**：版本控制工具，把每次修改存成一個版本，改壞了可以回到之前的版本
> - **GitHub**：放 Git 儲存庫的網站，可以多人一起改、審查、備份程式碼
> - **Container（容器）**：用映像檔跑起來的一個執行中的程式，彼此隔開，砍掉重開很快
> - **Nginx**：常用的網頁伺服器，負責把網頁送給瀏覽器；`nginx -t` 是檢查設定檔有沒有寫錯

## 目錄

| 講義 | 筆記 | 做了什麼 |
|---|---|---|
| 第一章 | [[AWS 第 1 章 建課程專案，設定每月 5 美元預算]] | 建專案、確認區域、設每月 5 美元預算 |
| 第二章 | [[AWS 第 2 章 邀請團隊成員，跟工程師共用同一個專案]] | 用信箱邀請工程師加入專案 |
| 第三章 | [[AWS 第 3 章 在 Codespaces 檢查工程師交來的課程網站]] | 在 Codespaces 建映像檔、跑起來驗收 |
| 第四章 | [[AWS 第 4 章 建 S3 儲存貯體，把課程照片放上雲端]] | 建儲存貯體、上傳照片、確認不公開 |
| 第五章 | [[AWS 第 5 章 核對網站要用的 VPC 和安全群組]] | 核對子網路、路由表、安全群組 |
| 第六章 | [[AWS 第 6 章 用 EC2 把課程網站跑起來，排除連不上和照片不見]] | IAM 角色、EC2、兩次排查 |
| 第七章 | [[AWS 第 7 章 用 SNS 和 CloudWatch 警報，網站出事第一個知道]] | SNS、CPU 和狀態檢查警報、金絲雀 |
| 第八章 | [[AWS 第 8 章 用 CloudWatch Agent 收集 Log，錯誤太多就通知]] | CloudWatch Agent、Logs Insights、錯誤次數警報 |
| 第九章 | [[AWS 第 9 章 網站突然連不上，用 CloudTrail 查出是誰改了設定]] | 模擬刪規則，用 CloudTrail 查原因 |
| 第十章 | [[AWS 第 10 章 收尾清理，把課程資源刪乾淨]] | 照順序刪掉所有課程資源 |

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

- 警報條件選錯：第七章狀態檢查設成「大於 1」，這個指標只有 0 和 1，永遠不會響；第八章錯誤次數也差點設錯，都改成「大於等於」。

- 專案名稱和 docker build 的標籤都把 course 打成 coures，指令前後一致的話還是能跑，但看起來就是錯的。

- EC2 開在私有子網路，就算有公有 IP 也連不到，因為路由表沒有往網際網路閘道的路。

- 從 PDF 複製 User Data，長指令被斷成 `--outp` 和 `ut text`，照片同步就失敗了。看 EC2 的系統日誌就找得到。

- S3 照片是私有的，直接開網址會 AccessDenied，這是正常的。網站是靠 EC2 的 IAM 角色把照片同步下來。

%% AI 管理區：開始 %%
## 系列導覽

- 第一篇：[[AWS 第 1 章 建課程專案，設定每月 5 美元預算]]
%% AI 管理區：結束 %%
