---
title: CloudFormation 的五種用途
date: 2026-12-30
tags:
  - 雲端
description: "CloudFormation 拿來做什麼：建立、變更、稽核、復原、自動化五類，每一類對照我做過的實作"
aliases:
  - "CloudFormation實作/CloudFormation 的五種用途"
draft: false
---

> [!abstract] 這篇在做什麼
> CloudFormation 核心只有一件事：**把 AWS 的資源寫成一份範本（YAML），交給 AWS 照著建**。但我在好幾個實作裡都用到它，用法不太一樣。這篇照「拿來做什麼」分成五類，每一類連到做過的那篇。

## 一、一張圖看五種用途

```mermaid
flowchart TB
  t["範本 YAML<br/>把資源寫成一份清單"]:::local --> u1["① 建立<br/>一次建出整套環境"]:::step
  u1 --> u2["② 變更<br/>變更集先預覽再執行"]:::step
  u2 --> u3["③ 稽核<br/>漂移偵測抓出手動修改"]:::bad
  u3 --> u4["④ 復原<br/>壞了用同一份範本重建"]:::db
  t -.放進 Git.-> u5["⑤ 自動化<br/>IaC：PR 審查、合併後自動套用"]:::db
  u5 -.-> u1
  classDef local fill:#dbeafe,stroke:#2563eb,color:#172554
  classDef step fill:#fef3c7,stroke:#d97706,color:#451a03
  classDef db fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef bad fill:#fee2e2,stroke:#dc2626,color:#450a0a
```

## 二、五種用途對照表

| 用途 | 做什麼 | 用到的功能 | 我做過的實作 |
|---|---|---|---|
| ① 建立 | 上傳範本，一次建好 VPC、S3、EC2、IAM 角色 | 建立堆疊、輸出 | [[CloudFormation 單元 1 第一次部署，用一份範本建出 S3 和 VPC\|CF 單元一]]、[[RDS 1-1 用 CloudFormation 備好放資料庫的雲端環境\|RDS 1-1]]、[[暖身賽 R2 建置篇，在 AWS 上開 Luanti 遊戲伺服器\|暖身賽建置篇]] |
| ② 變更 | 改範本之後先看會新增、修改還是重建哪些資源 | 變更集 | [[CloudFormation 單元 2 用變更集開版本控制，再用漂移偵測抓出手動修改\|CF 單元二]]、[[CloudFormation 單元 3 用變更集加上 IAM 角色和 EC2\|CF 單元三]] |
| ③ 稽核 | 比對實際設定和範本，抓出有人在主控台手動改 | 漂移偵測 | [[CloudFormation 單元 2 用變更集開版本控制，再用漂移偵測抓出手動修改\|CF 單元二]] |
| ④ 復原 | 資源被刪或壞掉，用同一份範本重建 | 刪除堆疊、重新建立 | [[RDS 1-1 用 CloudFormation 備好放資料庫的雲端環境\|RDS 1-1]]（12/30 重建一次）；[[暖身賽 R2 演練篇，主機被刪、重建、停機和灌記憶體\|暖身賽演練篇]]是反例 |
| ⑤ 自動化 | 範本放進 GitHub，用 PR 審查架構的修改，合併後自動套用 | IaC、cfn-lint | [[雲端 5 AWS 課堂白板圖解\|課程回顧白板]]、[[雲端 6 雲端與 DevOps 全流程圖，把四篇白板圖解串成一條路\|全流程圖]] |

## 三、每一種在做什麼

### ① 建立：一次建好整套環境

- 不用在主控台一個一個點，上傳範本就全部建好。單元一一次建了 10 項資源。

> [!note]- 點開看細節
> - 範本裡有 IAM 角色的話，要勾「我確認 AWS CloudFormation 可能會建立 IAM 資源」，RDS 1-1 和單元三都遇到。
>
> - 建好之後看「輸出」分頁，後面要用的 ID（子網路、安全群組、網址）都列在那裡。

### ② 變更：先預覽，確認才執行

- 改範本之後不要直接更新，先建**變更集**，看每個資源是 Add、Modify 還是 Remove，取代（Replacement）是不是 True。

> [!note]- 點開看細節
> - Replacement 是 True 代表會砍掉重建，S3 這種有資料的資源要特別小心。單元二開版本控制是 Modify、不重建；單元三只有 3 筆 Add，原本的資源完全沒動。
>
> - **建立變更集只是預覽**，要再按「執行變更集」才會真的改。單元三就是忘了按執行，看事件時間才發現。

### ③ 稽核：誰偷改都看得出來

- **漂移偵測**比對「實際設定」和「範本」，有人在主控台手動改，就會顯示 MODIFIED。

> [!note]- 點開看細節
> - 它只會告訴你哪裡不一樣，不會自己改回去，修好之後要再偵測一次才會變回 IN_SYNC。
>
> - 這跟 [[AWS 第 9 章 網站突然連不上，用 CloudTrail 查出是誰改了設定|AWS 第九章]]用 CloudTrail 查誰改了安全群組是同一種想法：CloudTrail 查「誰改的」，漂移偵測查「改了什麼」。

### ④ 復原：壞了就重建

- 範本就是環境的紀錄，刪掉或壞掉，用同一份再建一次就回到一樣的樣子，不用靠記憶重做。

> [!note]- 點開看細節
> - RDS 1-1 就是 12/28 建好後刪掉，12/30 用同一份範本重建，3 分半就回到一樣的環境。
>
> - **暖身賽是反例**：堆疊被刪，主機、Elastic IP、安全群組一起消失。當時範本的 User Data 要從 GitHub 下載東西，沒辦法直接拿來重建，只好手動一步一步做，花了大約 2 小時。之後把範本改成不依賴外部下載，下次就能直接重建。所以**範本要能「隨時拿來重建」才算數**，平常就要真的重建一次測試看看。
>
> - 要注意：範本只管「資源長什麼樣子」，資料本身（遊戲存檔、資料庫內容）要另外備份。

### ⑤ 自動化：把架構當程式碼管（IaC）

- 範本是文字檔，可以放進 GitHub。改架構就跟改程式一樣：開 branch、發 PR、別人審查、合併後由 GitHub Actions 自動套用。

> [!note]- 點開看細節
> - 上線前可以用 cfn-lint 先檢查範本。單元三旁邊的 `v2_typo.yaml` 故意把 `PublicSubnet` 打成 `PublicSubnt`，就是拿來練習這個。
>
> - 好處是架構的每一次修改都有紀錄、可以審查、可以退回上一版。

## 四、容易搞混的地方

- **堆疊和範本**：範本是寫好的 YAML 檔；堆疊是 AWS 照著範本建出來的那一整組資源。同一份範本可以建好幾個堆疊。

> [!note]- 點開看細節
> - **刪除堆疊會把裡面的資源一起刪掉**：暖身賽就是這樣，堆疊一刪主機跟著不見。有資料的 S3 或資料庫要先確認，或在範本設定刪除時保留。
>
> - **用 CloudFormation 建的，就用 CloudFormation 改**：在主控台手動改，範本跟實際就對不上，下次更新可能被蓋回去。
>
> - **練完要刪堆疊**：EC2、RDS 開著就一直計費。

## 五、小遊戲：用範本管 AWS 資源

🧱 你接手了前同事的 AWS 環境：用變更集安全地改設定、限時檢查交接筆記，再抓出被手動改過的地方。

<iframe src="../../static/animations/cfn-game.html" width="100%" height="460" style="border:0;border-radius:8px" loading="lazy" title="CloudFormation 小遊戲"></iframe>

## 本章重點

- CloudFormation 的用途可以分成建立、變更、稽核、復原、自動化五類。
- 建立：上傳範本就一次建好全部資源；變更：用變更集先看會改到什麼。
- 稽核：用漂移偵測抓出有人在主控台手動改過的地方。
- 範本是寫好的 YAML 檔，堆疊是 AWS 照範本建出來的那一整組資源。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[CloudFormation 單元 3 用變更集加上 IAM 角色和 EC2]]
- 回到目錄：[[2 實作紀錄/5 CloudFormation實作/index|CloudFormation 實作]]

## 相關筆記

- [[CloudFormation 單元 1 第一次部署，用一份範本建出 S3 和 VPC]]
- [[CloudFormation 單元 2 用變更集開版本控制，再用漂移偵測抓出手動修改]]
- [[CloudFormation 單元 3 用變更集加上 IAM 角色和 EC2]]
- [[雲端 7 AWS 指令速查，EC2、VPC、S3、CloudWatch 和 CloudFormation]]：CloudFormation 的指令和範本範例
%% AI 管理區：結束 %%
