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

> [!abstract] 這篇在做什麼
> 企業新事業部上雲的 AWS 實作，照講義第一～十章：專案與預算、邀請團隊、驗收網站、S3 照片、VPC、EC2 上線、監控、事件調查、收尾清理，目錄和踩過的坑。
>
> 每一篇在做什麼列在 [[2 實作紀錄/4 AWS實作/index|AWS 實作]] 的目錄，這篇只放整個架構、資源名稱和踩過的坑。

情境是幫一個「認證課程事業部」把課程網站搬上 AWS：先把工程師拉進專案，驗收他交來的網站，照片放 S3，規劃好 VPC，最後用 EC2 讓外面打得開。區域用雪梨 ap-southeast-2。筆記照講義的章節編號，第一章到第十章都整理好了。

AWS 各個服務是做什麼的，可以先看 [[AWS 1 全景架構圖和常用服務]]。

## 一、整個架構

```mermaid
%%{init: {'flowchart': {'curve': 'step'}}}%%
flowchart LR
  U[訪客瀏覽器]:::aws_plain -- HTTP 80 --> IGW[course-site-igw]:::aws_network
  subgraph VPC[course-site-vpc 10.0.0.0/16]
    subgraph PUB[public1 子網路]
      EC2[EC2 course-site-web<br/>nginx 容器]:::aws_compute
    end
  end
  IGW --> EC2
  EC2 -- course-site-role<br/>S3 唯讀 --> S3[(S3<br/>course-site-photos-xxxxx)]:::aws_storage
  GH[GitHub course-site]:::aws_plain -- 開機時 git clone --> EC2
  classDef aws_compute fill:#ED7100,stroke:#ED7100,color:#ffffff
  classDef aws_network fill:#8C4FFF,stroke:#8C4FFF,color:#ffffff
  classDef aws_plain fill:#ffffff,stroke:#232f3e,color:#16191f
  classDef aws_storage fill:#7AA116,stroke:#7AA116,color:#ffffff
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


## 二、每個資源的名字

| 資源 | 名字 |
|---|---|
| 專案 | coures-site（建立時打錯，講義是 course-site） |
| S3 儲存貯體 | course-site-photos- 加五位數字 |
| VPC | course-site-vpc |
| 安全群組 | course-site-web |
| IAM 角色 | course-site-role |
| EC2 | course-site-web |
| 標籤 | Project = course-site（每個資源都有貼） |

## 三、踩過的坑

- 警報條件選錯：第七章狀態檢查設成「大於 1」，這個指標只有 0 和 1，永遠不會響；第八章錯誤次數也差點設錯，都改成「大於等於」。

- 專案名稱和 docker build 的標籤都把 course 打成 coures，指令前後一致的話還是能跑，但看起來就是錯的。

- EC2 開在私有子網路，就算有公有 IP 也連不到，因為路由表沒有往網際網路閘道的路。

- 從 PDF 複製 User Data，長指令被斷成 `--outp` 和 `ut text`，照片同步就失敗了。看 EC2 的系統日誌就找得到。

- S3 照片是私有的，直接開網址會 AccessDenied，這是正常的。網站是靠 EC2 的 IAM 角色把照片同步下來。

## 四、演練：複習 AWS 實作

兩個遊戲都用第 1～10 章真的做過、踩過的事出題，答錯的題目會記在你的瀏覽器，下次先考。

**🕵️ AWS 除錯偵探**：每個案件附上症狀和證據（警示紀錄、系統日誌、CloudTrail 事件），點出關鍵的那一行。像是警報設成「大於 1」永遠不響、EC2 開在私有子網路、User Data 被斷行、誰刪了 80 埠、記憶體指標放在哪、VPC 為什麼刪不掉。

> [!example] 🎮 到演練場玩：[[14 AWS 除錯偵探|AWS 除錯偵探]]
**📟 AWS 十分鐘救火**：課程網站上線後的值班，儀表板上有 CPU、金絲雀成功率、錯誤次數和本月花費，狀況一個接一個跳出來（金絲雀逾時、CPU 警報、警報沒響、照片破圖、記憶體看不到、一堆 404、預算警示），先點狀況再選對策，有些要兩步。

> [!example] 🎮 到演練場玩：[[15 AWS 十分鐘救火|AWS 十分鐘救火]]
> [!tip] 想照章節看用到哪些服務
> [[AWS 1 全景架構圖和常用服務|AWS 全景架構圖]]最上面按「🧭 照課程看 → AWS 實作 第 1～10 章」，一章一章亮出用到的服務。

## 本章重點

- 照講義第一到十章，把課程網站從建專案、驗收、放照片、核對網路，一路搬上 EC2。
- 上線之後再加上監控和事件調查，最後把資源清乾淨。
- 每個資源的名字都整理成表，清理時可以照著對。
- 警報條件要看清楚指標的值，例如只有 0 和 1 的指標要設「大於等於 1」。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 第一篇：[[AWS 第 1 章 建課程專案，設定每月 5 美元預算]]
- 回到目錄：[[2 實作紀錄/4 AWS實作/index|AWS 實作]]

## 相關筆記

- [[AWS 1 全景架構圖和常用服務]]
- [[雲端 1 雲端運算的服務模式與部署模式]]
- [[AWS 1 全景架構圖和常用服務]]
%% AI 管理區：結束 %%
