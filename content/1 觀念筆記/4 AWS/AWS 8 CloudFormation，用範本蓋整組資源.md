---
title: AWS 8 CloudFormation，用範本蓋整組資源
date: 2026-12-30
tags:
  - 雲端/AWS
  - 雲端/CloudFormation
description: "CloudFormation 把要建的 AWS 資源寫成範本，一次建成一個堆疊；改東西先建變更集看會 Add、Modify 還是 Replace，手動改過的用漂移偵測抓出來，刪堆疊就整組一起收掉"
draft: false
---

> [!abstract] 這篇在整理什麼
> CloudFormation 把要建的 AWS 資源寫成範本，一次建成一個堆疊；改東西先建變更集看會 Add、Modify 還是 Replace，手動改過的用漂移偵測抓出來，刪堆疊就整組一起收掉。

CloudFormation 三個單元我用一份範本建出 S3 和整套 VPC，再用變更集開版本控制、加 IAM 角色和 EC2。暖身賽的遊戲主機也是用範本開的。

> [!info] 怎麼看這篇
> 先看比喻和流程圖知道它在做什麼，再看動畫一步一步跑一次，最後玩小遊戲考自己。設定和容易搞混的地方放在中間，要查再看。

## 一、CloudFormation 在做什麼

像蓋房子的設計圖：範本是設計圖，堆疊是照圖蓋好的房子，變更集是改圖前先看「哪面牆要拆」，漂移偵測是比對房子跟設計圖有沒有被偷改。

```mermaid
flowchart LR
  tpl[範本 YAML]:::key --> stack[堆疊 Stack<br/>一次建好整組]:::db
  tpl2[改過的範本]:::key --> cs[變更集<br/>Add / Modify / Replace]:::step --> stack
  hand[有人在主控台手動改]:::bad -.-> stack
  drift[漂移偵測]:::step -.->|DRIFTED| stack
  stack -->|刪堆疊| gone[整組一起刪掉]:::note
  classDef key fill:#dbeafe,stroke:#1d4ed8,stroke-width:3px,color:#172554
  classDef db fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef step fill:#fef3c7,stroke:#d97706,color:#451a03
  classDef bad fill:#fee2e2,stroke:#dc2626,color:#450a0a
  classDef person fill:#ede9fe,stroke:#7c3aed,color:#2e1065
  classDef note fill:#f3f4f6,stroke:#9ca3af,color:#374151
```

## 二、互動動畫

<iframe src="../../static/animations/cfn-flow.html" width="100%" height="520" style="border:0;border-radius:8px" loading="lazy" title="CloudFormation 變更集和漂移互動動畫"></iframe>

## 三、要決定的設定

| 設定 | 是什麼 | 我在實作裡怎麼設 |
|---|---|---|
| 範本 | 用 YAML 寫要建哪些資源 | v1_s3_vpc.yaml |
| 堆疊 | 照範本建出來的整組資源 | course-site-stack |
| 參數／輸出 | 建的時候填的值／建好之後拿出來的值 | 4 筆輸出：VPC ID、子網路等 |
| 變更集 | 套用新範本前先預覽會改什麼 | 加版本控制是 Modify，不會重建 |
| 漂移偵測 | 比對範本和實際設定有沒有不一樣 | 手動暫停版本控制被抓到 MODIFIED |
| IAM 確認 | 範本會建 IAM 資源時要勾選確認 | 單元 3 建角色時要勾 |

## 四、容易搞混的地方

- **Modify 和 Replace 差很多**：Modify 是原地改設定；Replace 是砍掉重建一個新的，資料可能不見。變更集要看 Replacement 那欄。

- **不要在主控台手動改**：手動改了範本不知道，下次更新可能被蓋回去，漂移偵測會抓到 DRIFTED。

- **更新失敗會自動退回**：失敗時預設回復所有資源，堆疊回到更新前的樣子。

- **刪堆疊會刪掉整組**：方便收尾，但裡面有資料的資源（S3、資料庫）要先想清楚。

## 五、我在哪裡動手做過

| 實作 | 做了什麼 |
|---|---|
| [[CloudFormation 單元 1 第一次部署，用一份範本建出 S3 和 VPC]] | 第一次建堆疊 |
| [[CloudFormation 單元 2 用變更集開版本控制，再用漂移偵測抓出手動修改]] | 變更集和漂移偵測 |
| [[CloudFormation 單元 3 用變更集加上 IAM 角色和 EC2]] | 加角色和 EC2 |
| [[CloudFormation 的五種用途]] | 建立、變更、稽核、復原、自動化 |
| [[RDS 1-1 用 CloudFormation 備好放資料庫的雲端環境]] | 用範本備 RDS 的環境 |

## 六、小遊戲：變更集預言家

每一關給你一份範本改了哪幾行，你要在按下「執行」之前預言每個資源會 Add、Modify、Replace 還是 Remove。猜中 Replace 最重要，因為那代表資源會被砍掉重建。最後一關要抓漂移。

<iframe src="../../static/animations/cfnplan-game.html" width="100%" height="640" style="border:0;border-radius:8px" loading="lazy" title="變更集預言家小遊戲"></iframe>

## 本章重點

- CloudFormation 把資源寫成範本，一次建成一個堆疊，刪堆疊整組一起收。
- 改東西先建變更集，看是 Add、Modify、Replace 還是 Remove。
- Replace 會砍掉重建，有資料的資源要特別小心。
- 不要手動改，漂移偵測會抓出跟範本不一樣的地方。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[AWS 7 CloudTrail，查誰在什麼時候改了什麼]]
- 回到目錄：[[1 觀念筆記/4 AWS/index|AWS]]

## 相關筆記

- [[AWS 1 全景架構圖和常用服務]]：CloudFormation 在 AWS 全景圖裡的位置
- [[雲端 5 AWS 課堂白板圖解]]：老師的 AWS 白板
%% AI 管理區：結束 %%
