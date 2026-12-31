---
title: 雲端 6 雲端與 DevOps 全流程圖，把四篇白板圖解串成一條路
date: 2026-12-26
tags:
  - 雲端
  - CI-CD
description: "把白板圖解的主題整合成一張大流程圖：從 Git 寫程式和團隊分工、GitHub Actions 自動建置、部署上線，到 AWS 的 VPC、EC2、S3、監控和 CloudFormation，再到資料庫，最後補上業界最常見的部署方式"
aliases:
  - "1 觀念筆記/3 雲端/2 白板圖解/雲端 7 雲端與 DevOps 全流程圖，把四篇白板圖解串成一條路"
  - "雲端 7 雲端與 DevOps 全流程圖，把四篇白板圖解串成一條路"
  - "1 觀念筆記/3 雲端/雲端 7 雲端與 DevOps 全流程圖，把四篇白板圖解串成一條路"
  - "雲端/雲端與 DevOps 全流程圖，把四篇白板圖解串成一條路"
draft: false
---

> [!abstract] 這篇在整理什麼
> 把白板圖解的主題整合成一張大流程圖：從 Git 寫程式和團隊分工、GitHub Actions 自動建置、部署上線，到 AWS 的 VPC、EC2、S3、監控和 CloudFormation，再到資料庫，最後補上業界最常見的部署方式。

每一篇白板圖解各自講一段，這篇把它們接起來，看一次就知道每一段在整條路上的哪個位置。每一區的細節，回到原本那篇看。

> [!info] 怎麼看這篇
> - 流程圖的顏色：**紫色**是人，**藍色**是在自己電腦上做的事，**綠色**是雲端上的服務，**黃色**是自動執行的步驟，**紅色**是容易出錯的地方。
> - 第一張是整條路，第二張是業界最常見的部署方式。
> - 之後有新的白板，會一起更新到這張圖。

| 區塊 | 內容 | 細節在哪一篇 |
|---|---|---|
| ① 寫程式和版本控制 | Git 的四個位置、分支和 PR，人和 Agent 用 Issue 分工 | [[雲端 4 DevOps 課堂白板圖解]] 02、03、[[雲端 5 AWS 課堂白板圖解]] 第三部分 06 |
| ② 自動化建置 | GitHub Actions、Docker 映像檔 | [[雲端 4 DevOps 課堂白板圖解]] 04、05 |
| ③ 部署上線 | GitHub Pages、主機拉映像檔、SSM 部署到 EC2 | [[雲端 4 DevOps 課堂白板圖解]] 07～09、[[雲端 5 AWS 課堂白板圖解]] 第一部分 05 |
| ④ 網路 | 請求怎麼走進 VPC | [[雲端 5 AWS 課堂白板圖解]] 第一部分 03、第二部分 01 |
| ⑤ 主機和儲存 | EC2 的組成、Elastic IP、S3 | [[雲端 5 AWS 課堂白板圖解]] 第一部分 01、02、第二部分 02 |
| ⑥ 監控和稽核 | CloudWatch、SNS、CloudTrail、AWS Config、預算 | [[雲端 5 AWS 課堂白板圖解]] 第一部分 04、05、第三部分 06 |
| ⑦ IaC 和 DevSecOps | CloudFormation 範本、堆疊、漂移、變更集，上線前用 Trivy 檢查成品 | [[雲端 5 AWS 課堂白板圖解]] 第三部分 01～05 |
| ⑧ 資料庫 | Compose 架 PostgreSQL、pgAdmin 連線、SQL 的 CRUD 和交易，搬上雲改用 RDS | [[資料庫 1 課堂白板圖解，用 Compose 架 PostgreSQL 和 SQL 的 CRUD\|資料庫課堂白板圖解]] 01～04 |

---

## 一、整條路：從寫程式到 AWS 上線

### 先看動畫：一分鐘走完八段

按「播放」看一段程式碼從自己的電腦出發，一路走到 AWS 和資料庫。也可以直接點方塊跳到那一段，下面會出現說明和細節連結。

<iframe src="../../../static/animations/cloud-devops-flow.html" width="100%" height="620" style="border:0;border-radius:8px" loading="lazy" title="雲端與 DevOps 全流程互動動畫"></iframe>

### 看完考考自己：演練

🚀 你是剛加入 DevOps 團隊的新人：走一遍八段流程、翻牌把工具和工作配對，再站立會議快問快答。

> [!example] 🎮 到演練場玩：[[3 雲端與 DevOps 全流程|雲端與 DevOps 全流程]]
### 完整流程圖

```mermaid
%%{init: {'flowchart': {'curve': 'step'}}}%%
flowchart TB
  subgraph s1 [① 寫程式和版本控制]
    direction LR
    g1[寫程式<br/>工作目錄]:::aws_plain --> g2[暫存區<br/>git add]:::aws_plain --> g3[本機儲存庫<br/>git commit]:::aws_plain --> g4[GitHub<br/>git push]:::aws_plain --> g5[開分支、發 PR<br/>審查後合併]:::aws_plain
    c1[組員和 Agent<br/>分工]:::aws_mgmt --> c2[Issue 追蹤<br/>流程動態]:::aws_plain --> g1
  end
  subgraph s2 [② 自動化建置]
    direction LR
    a1[自動測試<br/>沒過就停]:::aws_plain --> a2[建置映像檔<br/>docker build]:::aws_compute --> a3[上傳倉庫<br/>docker push]:::aws_plain --> a4[(Docker Hub)]:::aws_plain
    a1 --> a5[建置部落格<br/>Quartz 轉網頁]:::aws_plain
  end
  subgraph s3 [③ 部署上線]
    direction LR
    d1[路線 A<br/>GitHub Pages]:::aws_plain
    d2[路線 B<br/>主機 docker pull、run]:::aws_plain
    d3[路線 C<br/>SSM 部署到 EC2<br/>OIDC 借 IAM Role]:::aws_compute
    d4([使用者看網站<br/>或連進遊戲]):::aws_plain
    d1 --> d4
    d2 --> d4
  end
  subgraph s4 [④ 網路 VPC]
    direction LR
    v1([使用者]):::aws_plain --> v2[Internet Gateway]:::aws_network --> v3[公有子網路路由表]:::aws_network --> v4[NACL]:::aws_network --> v5[Security Group]:::aws_security --> v6[EC2 網頁伺服器]:::aws_compute
    v6 -->|內部連線| v7[私有子網路的機器]:::aws_network
    v7 -->|連外| v8[NAT Gateway]:::aws_network
    v7 -->|連 S3| v9[VPC Endpoint]:::aws_network
  end
  subgraph s5 [⑤ 主機和儲存]
    direction LR
    h1[EC2 主機<br/>AMI、EBS、ENI、Key pair<br/>User Data、IAM Role]:::aws_compute
    h2[Elastic IP<br/>停機再開 IP 不變]:::aws_plain
    h3[User Data 只在<br/>第一次開機執行]:::aws_bad
    h4[(S3 儲存桶<br/>在 VPC 外面)]:::aws_storage
    h1 --- h2
    h1 --- h3
  end
  subgraph s6 [⑥ 監控和稽核]
    direction LR
    m1[CloudWatch<br/>指標、Log、Dashboard]:::aws_mgmt --> m2[警報 Alarm]:::aws_mgmt --> m3[SNS 寄 Email]:::aws_mgmt
    m4[CloudTrail<br/>誰改了什麼]:::aws_mgmt
    m5[預算和 Tag<br/>照專案分帳]:::aws_plain
    m6[AWS Config<br/>設定變成什麼樣子]:::aws_plain
  end
  subgraph s7 [⑦ IaC 和 DevSecOps]
    direction LR
    i1[寫範本<br/>Parameters、Resources、Outputs]:::aws_plain --> i2[CloudFormation]:::aws_mgmt --> i3[Stack 堆疊]:::aws_mgmt
    i3 -.-> i4[有人在主控台手動改<br/>漂移 MODIFIED]:::aws_bad --> i5[改範本、建變更集<br/>確認才套用]:::aws_mgmt
    t1[建好的映像檔<br/>和專案資料夾]:::aws_compute --> t2[Trivy 掃描<br/>系統層、專案層、封裝層]:::aws_plain --> t3[有修補方法的嚴重問題<br/>修好才上線]:::aws_bad
  end
  s1 -->|合併進 main，觸發自動流程| s2
  s2 -->|建置好的網頁和映像檔| s3
  s3 -->|路線 C 部署到 EC2| s5
  s4 -->|請求走到主機| s5
  s5 -->|送指標和 Log| s6
  subgraph s8 [⑧ 資料庫]
    direction LR
    b1[docker-compose.yml<br/>和 .env 密碼]:::aws_plain --> b2[(PostgreSQL 容器<br/>資料存 volume)]:::aws_database
    b3[pgAdmin]:::aws_plain -->|5432 port| b2
    b2 --> b4[建表 + CRUD<br/>INSERT、SELECT、UPDATE、DELETE]:::aws_plain --> b5[危險動作包進交易<br/>BEGIN → COMMIT 或 ROLLBACK]:::aws_bad
    b2 -.搬上雲.-> b6[(RDS 代管<br/>備份、Multi-AZ 交給 AWS)]:::aws_database
  end
  s6 ~~~ s7
  s7 ~~~ s8
  style s4 fill:#ffffff,stroke:#248814,color:#248814
  classDef aws_bad fill:#fdf3f1,stroke:#d91515,color:#a4101d,stroke-dasharray:4 3
  classDef aws_compute fill:#ED7100,stroke:#ED7100,color:#ffffff
  classDef aws_database fill:#3B48CC,stroke:#3B48CC,color:#ffffff
  classDef aws_mgmt fill:#E7157B,stroke:#E7157B,color:#ffffff
  classDef aws_network fill:#8C4FFF,stroke:#8C4FFF,color:#ffffff
  classDef aws_plain fill:#ffffff,stroke:#232f3e,color:#16191f
  classDef aws_security fill:#DD344C,stroke:#DD344C,color:#ffffff
  classDef aws_storage fill:#7AA116,stroke:#7AA116,color:#ffffff
  style s4 fill:#ffffff,stroke:#248814,color:#248814
```

> [!tip]- 圖上的名詞看不懂？點開看註解
> - **工作目錄、暫存區、本機儲存庫**：Git 的三個位置。改檔案在工作目錄，`git add` 放進暫存區，`git commit` 存成一個版本
> - **PR**：Pull Request，請同事審查你的修改，同意了才合併
> - **GitHub Actions**：GitHub 的自動化工具，push 之後照 yml 設定檔自動測試、建置、部署
> - **Docker Hub**：放 Docker 映像檔的公開倉庫
> - **Quartz**：把 Markdown 筆記轉成網頁的工具，這個部落格就是用它做的
> - **SSM**：Systems Manager，可以不開 22 埠就連進 EC2，或叫 EC2 執行指令
> - **OIDC**：讓 GitHub Actions 暫時借用 AWS 的 IAM Role，不用把金鑰存在 GitHub
> - **Internet Gateway**：VPC 對外的大門
> - **NACL**：子網路的防火牆，可以設允許和拒絕
> - **Security Group**：網卡的防火牆，只能設允許
> - **NAT Gateway**：讓私有子網路的機器可以主動連外，外面還是連不進來
> - **VPC Endpoint**：VPC 裡的機器走 AWS 內部網路連到 S3，不用繞到網際網路
> - **AMI**：開機用的系統映像檔
> - **EBS**：接在 EC2 上的硬碟，關機資料還在
> - **ENI**：EC2 的網卡，IP 和安全群組都掛在上面
> - **User Data**：EC2 第一次開機時自動執行的腳本
> - **Elastic IP**：固定的公有 IP，申請了就會收錢
> - **CloudWatch**：AWS 的監控服務，收指標和 Log、設警報
> - **SNS**：通知服務，警報響的時候寄 Email
> - **CloudTrail**：記錄帳號裡誰在什麼時候做了什麼
> - **CloudFormation**：把 AWS 資源寫成範本，照範本一次建好
> - **Stack（堆疊）**：用一份範本建出來的一整組資源
> - **漂移**：有人不透過範本直接改資源，實際狀況跟範本對不上
> - **變更集**：改範本之後，先看會新增、修改還是重建哪些資源，確認才套用
> - **Trivy**：免費的安全掃描工具，上線前掃映像檔、專案資料夾和 Dockerfile
> - **Issue**：GitHub 上的工作單，一件事開一張，看得出誰在做什麼、做到哪裡
> - **AWS Config**：記錄資源的設定和變更歷史
> - **PostgreSQL**：常用的開源關聯式資料庫
> - **pgAdmin**：PostgreSQL 的網頁管理介面，預設透過 5432 連線
> - **CRUD**：對資料最基本的四個動作：新增、查詢、修改、刪除
> - **交易**：把幾個動作綁成一組，確認才 COMMIT，出錯就 ROLLBACK

> [!abstract]- 流程步驟解說（點開看每一步）
> 1. **① 寫程式**：團隊裡每個人帶著自己的 Agent 分工，每件工作開一張 Issue 追蹤進度。在自己電腦改檔案，`git add`、`git commit` 存成版本，再 `git push` 推上 GitHub，開分支發 PR，審查過才合併進 main。
>
> 2. **② 自動化建置**：合併進 main 會觸發 GitHub Actions。先跑自動測試，沒過就停下來，不會上線；過了才建置映像檔、推到 Docker Hub，或把部落格轉成網頁。
>
> 3. **③ 部署上線**：有三條路。部落格走路線 A 發布到 GitHub Pages；容器可以走路線 B，主機自己拉映像檔來跑；也可以走路線 C，用 OIDC 借 IAM Role，再用 SSM 叫 EC2 更新。
>
> 4. **④ 網路**：使用者的請求從 Internet Gateway 進來，查路由表、過 NACL 和 Security Group，才到 EC2。私有子網路的機器要連外走 NAT Gateway，連 S3 走 VPC Endpoint。
>
> 5. **⑤ 主機和儲存**：一台 EC2 由 AMI、EBS、ENI、Key pair 組成，開機用 User Data 自動安裝，用 IAM Role 拿權限；Elastic IP 讓 IP 固定。S3 在 VPC 外面，用來放檔案。
>
> 6. **⑥ 監控和稽核**：EC2 把指標和 Log 送到 CloudWatch，超過門檻就響警報，透過 SNS 寄信。CloudTrail 記錄誰在幾點改了什麼，AWS Config 記錄資源設定的變化，預算和 Tag 管錢。
>
> 7. **⑦ IaC**：上面這些 AWS 資源可以寫成 CloudFormation 範本，一次建成一個堆疊。有人直接在主控台改，就會漂移；正確的改法是改範本、建變更集，確認之後才套用。DevSecOps 則是在上線前用 Trivy 掃描成品，把映像檔、專案資料夾和 Dockerfile 都檢查過，有修補方法的嚴重問題先修好。
>
> 8. **⑧ 資料庫**：用 docker-compose.yml 開 PostgreSQL，密碼放 .env、資料放 volume，再用 pgAdmin 透過 5432 連進去。用 SQL 建表，對資料做新增、查詢、修改、刪除，刪除這種危險動作先 BEGIN，確認才 COMMIT，出錯就 ROLLBACK。搬上雲端改用 RDS 時，SQL 一樣寫，機器、備份、高可用交給 AWS，權限和索引還是自己顧。

### 容易搞混的地方

- **路線 B 和路線 C 的差別**：路線 B 是主機自己去拉映像檔；路線 C 是 GitHub Actions 主動叫主機更新。路線 C 才是 push 之後全自動部署。

- **S3 不在 VPC 裡面**：VPC Endpoint 只是 VPC 裡通往 S3 的內部通道。

- **User Data 只在第一次開機執行**：第一行一定要是 `#!/bin/bash`，不然整份都不會執行。改了內容再重開機也不會重跑，要開一台新的主機。

- **CloudWatch 和 CloudTrail**：CloudWatch 看「機器現在好不好」，CloudTrail 記「誰在什麼時候改了什麼」。

---

## 二、業界最常見的部署方式：所有變更都從 Git 開始

上面那張是課堂上學的做法。到了公司，最常見的是程式碼走 CI/CD、架構走 IaC、前端用託管平台，三條線都從 Git 開始。

```mermaid
%%{init: {'flowchart': {'curve': 'step'}}}%%
flowchart TB
  subgraph app [程式碼：CI/CD 自動化]
    direction LR
    p1[開分支寫程式<br/>git push]:::aws_plain --> p2[發 PR<br/>審查後合併]:::aws_plain --> p3[CI 自動測試]:::aws_plain --> p4[建置映像檔<br/>掃描漏洞]:::aws_compute --> p5[(映像檔倉庫<br/>ECR、Docker Hub)]:::aws_compute --> p6[CD 自動部署<br/>Kubernetes、ECS]:::aws_compute --> p7[滾動更新<br/>藍綠、金絲雀]:::aws_mgmt --> p8[上線後監控<br/>出事退回]:::aws_plain
  end
  subgraph infra [架構：IaC]
    direction LR
    r1[架構寫成範本<br/>Terraform、CloudFormation]:::aws_mgmt --> r2[發 PR<br/>先看會改什麼]:::aws_plain --> r3[合併後自動套用]:::aws_plain --> r4[建出 VPC<br/>容器叢集、資料庫]:::aws_network
  end
  subgraph web [前端網站、部落格：託管平台]
    direction LR
    w1[push 到 GitHub]:::aws_plain --> w2[平台自動建置上線<br/>GitHub Pages、Vercel]:::aws_plain
  end
  app ~~~ infra
  infra ~~~ web
  classDef aws_compute fill:#ED7100,stroke:#ED7100,color:#ffffff
  classDef aws_mgmt fill:#E7157B,stroke:#E7157B,color:#ffffff
  classDef aws_network fill:#8C4FFF,stroke:#8C4FFF,color:#ffffff
  classDef aws_plain fill:#ffffff,stroke:#232f3e,color:#16191f
```

> [!tip]- 圖上的名詞看不懂？點開看註解
> - **CI**：持續整合，每次合併程式都自動測試、建置
> - **CD**：持續部署，測試過了就自動部署上線
> - **ECR**：Elastic Container Registry，AWS 的映像檔倉庫
> - **Kubernetes**：管理很多容器的平台，會自動重啟壞掉的容器、分配流量
> - **ECS**：Elastic Container Service，AWS 自己的容器平台
> - **滾動更新**：好幾台主機一台一台換成新版，不用整個停機
> - **藍綠部署**：先建一套新環境，測好再把流量切過去，出事馬上切回
> - **金絲雀部署**：先讓一小部分使用者用新版，沒問題再慢慢放大
> - **Terraform**：跨雲端的 IaC 工具，AWS、GCP、Azure 都能用
> - **Vercel**：前端網站的託管平台，連上 GitHub 就自動部署

### 容易搞混的地方

- **手動部署不是不能用**：自己練習、出事要緊急排查的時候還是會用，但正式環境通常不讓工程師直接改。緊急手動改了，事後要補回 Git 和範本，不然就會漂移。

- **暖身賽不是路線 C**：暖身賽的範本放在 GitHub，但是手動拿去 CloudFormation 建堆疊，主機上的設定也是用 SSM 進去改，沒有 push 之後自動部署。

## 本章重點

- 一段程式碼從自己的電腦出發，經過 Git、GitHub Actions、部署，一路走到 AWS 和資料庫。
- 每一段都可以點回對應的白板圖解和實作看細節。
- 業界最常見的做法是所有變更都從 Git 開始，連基礎設施也用範本放進 Git 管理。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[雲端 5 AWS 課堂白板圖解]]
- 回到目錄：[[1 觀念筆記/3 雲端/2 白板圖解/index|白板圖解]]

## 相關筆記

- [[雲端 4 DevOps 課堂白板圖解]]
- [[雲端 5 AWS 課堂白板圖解]]：AWS 的白板和架構圖，五個部分都在這一篇
- [[暖身賽 R2 建置篇，在 AWS 上開 Luanti 遊戲伺服器]]
- [[VPC 1 怎麼運作，封包從網際網路走到 EC2]]：第 ④ 段網路的細節，附動畫和演練
%% AI 管理區：結束 %%
