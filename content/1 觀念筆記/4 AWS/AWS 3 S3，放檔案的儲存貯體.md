---
title: AWS 3 S3，放檔案的儲存貯體
date: 2026-12-30
tags:
  - 雲端/AWS
  - 雲端/S3
description: "S3 是放檔案的雲端倉庫：儲存貯體名字全世界唯一、檔案用路徑（key）找、預設不公開，主機靠 IAM 角色讀；開了版本控制，刪錯或改錯還救得回來"
draft: false
---

> [!abstract] 這篇在整理什麼
> S3 是放檔案的雲端倉庫：儲存貯體名字全世界唯一、檔案用路徑（key）找、預設不公開，主機靠 IAM 角色讀；開了版本控制，刪錯或改錯還救得回來。

課程網站的照片放在 S3。第 4 章建儲存貯體、上傳照片，第 6 章讓 EC2 去拿，CloudFormation 單元 2 又幫它開了版本控制。

> [!info] 怎麼看這篇
> 先看比喻和流程圖知道它在做什麼，再看動畫一步一步跑一次，最後玩小遊戲考自己。設定和容易搞混的地方放在中間，要查再看。

## 一、S3 在做什麼

像一間倉庫：儲存貯體是整間倉庫（名字全世界不能撞），物件是一箱一箱的貨，key 是貨架上的位置標籤，版本控制是每箱貨都留舊版。

```mermaid
flowchart LR
  you[上傳照片]:::person --> bk[儲存貯體<br/>course-site-photos]:::db
  bk --> obj[物件<br/>photos/aws-saa/xxx.jpg]:::db
  out[外面的人直接開網址]:::bad -.->|403 拒絕| obj
  ec2[EC2 掛 IAM 角色]:::key -->|讀得到| obj
  ver[版本控制]:::key -.->|刪錯也能救| obj
  classDef key fill:#dbeafe,stroke:#1d4ed8,stroke-width:3px,color:#172554
  classDef db fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef step fill:#fef3c7,stroke:#d97706,color:#451a03
  classDef bad fill:#fee2e2,stroke:#dc2626,color:#450a0a
  classDef person fill:#ede9fe,stroke:#7c3aed,color:#2e1065
  classDef note fill:#f3f4f6,stroke:#9ca3af,color:#374151
```

## 二、互動動畫

<iframe src="../../static/animations/s3-flow.html" width="100%" height="600" style="border:0;border-radius:8px" loading="lazy" title="S3 存取和版本控制互動動畫"></iframe>

## 三、要決定的設定

| 設定 | 是什麼 | 我在實作裡怎麼設 |
|---|---|---|
| 儲存貯體名稱 | 全世界所有帳號都不能重複 | course-site-photos |
| 區域 | 資料放在哪個機房 | 雪梨區（跟其他資源同一區） |
| 物件 key | 檔案的完整路徑，資料夾只是 key 的一部分 | photos/aws-saa/照片.jpg |
| 封鎖公開存取 | 預設全部打開，不讓外人直接看 | 保持預設，照片不公開 |
| 版本控制 | 每次覆蓋或刪除都留舊版 | CloudFormation 單元 2 打開 |
| 標籤 | 標示這是哪個專案的資源 | Project = course-site |

## 四、容易搞混的地方

- **S3 沒有真的資料夾**：資料夾只是 key 前面那段路徑。網站程式寫的路徑跟 key 差一個字，照片就找不到。

- **外面開不到是正確的**：直接開照片網址被拒絕（Access Denied），代表封鎖公開存取有在作用，不是壞掉。

- **刪除不一定是真的刪掉**：開了版本控制之後，刪除只是蓋上一個「刪除標記」，舊版本還在，把標記拿掉就回來了。

- **刪儲存貯體之前要先清空**：裡面還有物件（包括舊版本）就刪不掉，第 10 章收尾時要先清空。

## 五、我在哪裡動手做過

| 實作 | 做了什麼 |
|---|---|
| [[AWS 第 4 章 建 S3 儲存貯體，把課程照片放上雲端]] | 建儲存貯體、上傳照片、確認不公開 |
| [[AWS 第 6 章 用 EC2 把課程網站跑起來，排除連不上和照片不見]] | EC2 用角色從 S3 同步照片 |
| [[CloudFormation 單元 2 用變更集開版本控制，再用漂移偵測抓出手動修改]] | 用變更集開版本控制 |
| [[AWS 第 10 章 收尾清理，把課程資源刪乾淨]] | 清空再刪儲存貯體 |

## 六、小遊戲：倉庫管理員

畫面是一個模擬的 S3 主控台，主管會一張一張丟工單給你：上傳到對的路徑、開版本控制、把刪錯的檔案救回來、判斷外人開網址會看到什麼。按錯按鈕會扣愛心。

<iframe src="../../static/animations/s3-game.html" width="100%" height="660" style="border:0;border-radius:8px" loading="lazy" title="倉庫管理員小遊戲"></iframe>

## 本章重點

- S3 用儲存貯體放檔案，名字全世界唯一，檔案用 key（完整路徑）找。
- 預設封鎖公開存取，外人直接開網址會被拒絕；主機要讀就掛 IAM 角色。
- 版本控制會留舊版，刪除只是加上刪除標記，救得回來。
- 刪儲存貯體之前要先清空，包括舊版本。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[AWS 2 EC2，雲端上租一台主機]]
- 下一篇：[[AWS 4 IAM，誰可以做什麼]]
- 回到目錄：[[1 觀念筆記/4 AWS/index|AWS]]

## 相關筆記

- [[AWS 1 全景架構圖和常用服務]]：S3 在 AWS 全景圖裡的位置
- [[雲端 5 AWS 課堂白板圖解]]：老師的 AWS 白板
%% AI 管理區：結束 %%
