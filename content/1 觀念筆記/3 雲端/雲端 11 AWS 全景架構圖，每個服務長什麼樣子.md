---
title: 雲端 11 AWS 全景架構圖，每個服務長什麼樣子
date: 2026-12-30
tags:
  - 雲端
description: "一張 AWS 全景架構圖，把 24 個常見服務放在一起：每個服務一句話、長什麼樣子（實作截圖）、自己的架構圖，以及在哪篇實作用過"
draft: false
---

> [!abstract] 這篇在整理什麼
> 上課和實作碰過的 AWS 服務越來越多，每次都只看到一小塊。這篇先用一張全景圖看它們在整個架構裡的位置，再一個一個看：它是做什麼的、主控台長什麼樣子、自己的架構圖。24 個服務裡有 15 個是我實作做過的，有附截圖；其他的先寫觀念。

## 一、全景圖：點一下就看那個服務

上面是整個架構：使用者從最上面進來，經過網路進到 VPC 裡的主機和資料庫，右邊是區域服務。點任何一個方塊，下面會出現它是什麼、長什麼樣子和它自己的架構圖。手機上方塊比較小，可以點全景圖下面的服務按鈕。

<iframe src="../../static/animations/aws-map.html" width="100%" height="1100" style="border:0;border-radius:8px" loading="lazy" title="AWS 全景架構圖互動版"></iframe>

## 二、整個架構用一句話講

```mermaid
flowchart LR
  u[使用者]:::gray --> dns[Route 53<br/>查網址]:::gray --> cdn[CloudFront<br/>快取]:::gray --> igw[Internet Gateway]:::purple --> alb[ALB<br/>分流]:::purple --> web[EC2／ECS<br/>跑程式]:::orange --> db[(RDS<br/>資料庫)]:::green
  web --> s3[(S3<br/>放檔案)]:::green
  web -. 指標和日誌 .-> cw[CloudWatch<br/>警報]:::pink --> sns[SNS<br/>寄信]:::pink
  dev[開發者] --> cf[CloudFormation<br/>用範本建資源]:::blue
  cf -. 建出 .-> igw
  classDef gray fill:#f1f5f9,stroke:#64748b,color:#0f172a
  classDef purple fill:#ede9fe,stroke:#7c3aed,color:#3b0764
  classDef orange fill:#fef3c7,stroke:#d97706,color:#78350f
  classDef green fill:#dcfce7,stroke:#16a34a,color:#14532d
  classDef pink fill:#fce7f3,stroke:#db2777,color:#831843
  classDef blue fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
```

| 類別 | 服務 |
|---|---|
| 全球服務 | Route 53、CloudFront、AWS Budgets（做過） |
| 網路 | VPC（做過）、Security Group（做過）、NAT Gateway、VPC Endpoint（做過）、ELB（ALB） |
| 運算和容器 | Auto Scaling、EC2（做過）、EBS（做過）、Lambda、ECR、ECS／EKS |
| 儲存和資料庫 | S3（做過）、RDS（做過） |
| 安全和權限 | IAM（做過）、Secrets Manager（做過） |
| 監控和稽核 | CloudWatch（做過）、SNS（做過）、CloudTrail（做過）、AWS Config |
| 部署和自動化 | Systems Manager（做過）、CloudFormation（做過） |

## 三、每個服務的架構圖

### 全球服務

#### Route 53：DNS 服務

把網址翻成 IP。也能註冊網域、做健康檢查，依地區或延遲把人導到不同的地方。

```mermaid
flowchart LR
  n0["使用者打網址"]:::c
  n1["Route 53 查 DNS 紀錄"]:::c
  n2["回傳 ALB 或 CloudFront 的位址"]:::c
  n3["瀏覽器連過去"]:::c
  n0 --> n1
  n1 --> n2
  n2 --> n3
  classDef c fill:#f1f5f9,stroke:#64748b,color:#0f172a
```

> [!note]- 長什麼樣子（點開）
> 主控台是一個「託管區域」，裡面一筆一筆 DNS 紀錄：A 紀錄指向 ALB 或 CloudFront、CNAME 指向另一個網址。

#### CloudFront：CDN 內容傳遞

把圖片、網頁快取在全世界的節點，離使用者近的節點直接回應，網站變快、也擋掉一部分攻擊。

```mermaid
flowchart LR
  n0["使用者"]:::c
  n1["最近的節點"]:::c
  n2["有快取：直接回"]:::c
  n0 --> n1
  n1 --> n2
  n3["沒有快取"]:::c
  n4["回原點拿（S3 或 ALB）"]:::c
  n5["存一份再回"]:::c
  n1 --> n3
  n3 --> n4
  n4 --> n5
  classDef c fill:#f1f5f9,stroke:#64748b,color:#0f172a
```

> [!note]- 長什麼樣子（點開）
> 主控台是「分配（Distribution）」清單：設定原點（S3 或 ALB）、快取規則、HTTPS 憑證。

#### AWS Budgets：預算和帳單警示　✅ 做過

設定每個月想花多少錢，快超過就寄信。第一件該做的事，免得忘了關機收到帳單。

```mermaid
flowchart LR
  n0["每天的花費"]:::c
  n1["Budgets 比對預算"]:::c
  n2["超過門檻（例如 80%）"]:::c
  n3["寄信通知"]:::c
  n0 --> n1
  n1 --> n2
  n2 --> n3
  classDef c fill:#f1f5f9,stroke:#64748b,color:#0f172a
```

> [!example]- 長什麼樣子（點開看我的實作截圖）
> ![[附件/實作/aws-ch1/06.jpg]]
> *填每月成本預算（AWS 第 1 章）*

實作或筆記：[[AWS 第 1 章 建課程專案，設定每月 5 美元預算]]

### 網路

#### VPC：自己的私有網路　✅ 做過

在 AWS 上圈出一塊自己的網路，切成公有和私有子網路，用路由表、NACL、Security Group 管流量。

```mermaid
flowchart LR
  n0["網際網路"]:::c
  n1["Internet Gateway"]:::c
  n2["路由表"]:::c
  n3["NACL"]:::c
  n4["Security Group"]:::c
  n5["EC2"]:::c
  n0 --> n1
  n1 --> n2
  n2 --> n3
  n3 --> n4
  n4 --> n5
  classDef c fill:#ede9fe,stroke:#7c3aed,color:#3b0764
```

> [!example]- 長什麼樣子（點開看我的實作截圖）
> ![[附件/實作/aws-ch5/02-資源地圖.jpg]]
> *VPC 的資源地圖：子網路、路由表和網路連線（AWS 第 5 章）*

實作或筆記：[[VPC 1 怎麼運作，封包從網際網路走到 EC2]]、[[AWS 第 5 章 核對網站要用的 VPC 和安全群組]]

#### Security Group：主機的防火牆　✅ 做過

掛在主機網卡上的防火牆，有狀態、只能寫允許。另一層 NACL 管整個子網路，無狀態、可以寫拒絕。

```mermaid
flowchart LR
  n0["請求進來"]:::c
  n1["比對規則：HTTP 80 來源 0.0.0.0/0"]:::c
  n2["符合才放行"]:::c
  n3["回應自動放出（有狀態）"]:::c
  n0 --> n1
  n1 --> n2
  n2 --> n3
  classDef c fill:#ede9fe,stroke:#7c3aed,color:#3b0764
```

> [!example]- 長什麼樣子（點開看我的實作截圖）
> ![[附件/實作/aws-ch5/08-安全群組.jpg]]
> *安全群組 course-site-web 的入站規則（AWS 第 5 章）*

實作或筆記：[[AWS 第 9 章 網站突然連不上，用 CloudTrail 查出是誰改了設定]]、[[VPC 2 自己建一個 VPC，從規劃網段到連不上時怎麼查]]

#### NAT Gateway：私有主機連外

放在公有子網路，讓私有子網路的主機可以連出去（例如下載更新），外面連不進來。按小時收費。

```mermaid
flowchart LR
  n0["私有 EC2"]:::c
  n1["私有路由表 0.0.0.0/0"]:::c
  n2["NAT Gateway（公有子網路）"]:::c
  n3["Internet Gateway"]:::c
  n4["網際網路"]:::c
  n0 --> n1
  n1 --> n2
  n2 --> n3
  n3 --> n4
  classDef c fill:#ede9fe,stroke:#7c3aed,color:#3b0764
```

> [!note]- 長什麼樣子（點開）
> 主控台是 NAT 閘道清單：所在子網路、配到的 Elastic IP、狀態。私有路由表要加一條 0.0.0.0/0 指向它。

實作或筆記：[[VPC 1 怎麼運作，封包從網際網路走到 EC2]]

#### VPC Endpoint：不出 VPC 連 S3　✅ 做過

讓 VPC 裡的主機走 AWS 內部連到 S3，不經過網際網路、也不用繞 NAT。閘道型的不收錢。

```mermaid
flowchart LR
  n0["私有 EC2"]:::c
  n1["路由表：S3 網段清單 → vpce"]:::c
  n2["Gateway Endpoint"]:::c
  n3["S3"]:::c
  n0 --> n1
  n1 --> n2
  n2 --> n3
  classDef c fill:#ede9fe,stroke:#7c3aed,color:#3b0764
```

> [!example]- 長什麼樣子（點開看我的實作截圖）
> ![[附件/實作/aws-ch5/03-沒有端點.jpg]]
> *終端節點清單（第 5 章時已經拿掉，所以是空的）*

實作或筆記：[[VPC 1 怎麼運作，封包從網際網路走到 EC2]]

#### ELB（ALB）：負載平衡器

放在公有子網路，把請求分給後面好幾台主機，會做健康檢查，壞掉的就不送。

```mermaid
flowchart LR
  n0["使用者"]:::c
  n1["ALB（跨兩個可用區）"]:::c
  n2["健康檢查"]:::c
  n3["送給健康的 EC2"]:::c
  n0 --> n1
  n1 --> n2
  n2 --> n3
  classDef c fill:#ede9fe,stroke:#7c3aed,color:#3b0764
```

> [!note]- 長什麼樣子（點開）
> 主控台是負載平衡器清單：DNS 名稱、監聽的埠（80／443）、目標群組裡每台主機的健康狀態。

### 運算和容器

#### Auto Scaling：自動調整主機數量

照指標自動加開或關掉主機，流量大多開幾台，流量小關掉省錢，壞掉的也會換新的。

```mermaid
flowchart LR
  n0["CloudWatch 指標"]:::c
  n1["CPU 超過 70%"]:::c
  n2["多開一台"]:::c
  n3["流量下降再關掉"]:::c
  n0 --> n1
  n1 --> n2
  n2 --> n3
  classDef c fill:#fef3c7,stroke:#d97706,color:#78350f
```

> [!note]- 長什麼樣子（點開）
> 主控台是 Auto Scaling 群組：最小、期望、最大台數，用哪個啟動範本，擴展政策（例如 CPU 超過 70%）。

#### EC2：虛擬主機　✅ 做過

雲端上的一台電腦。由 AMI（映像檔）、執行個體類型、EBS 硬碟、網卡、金鑰組成，開機可以跑 User Data。

```mermaid
flowchart LR
  n0["AMI 映像檔"]:::c
  n1["EC2 執行個體"]:::c
  n2["EBS 硬碟"]:::c
  n0 --> n1
  n1 --> n2
  n3["User Data"]:::c
  n4["開機自動安裝網站"]:::c
  n3 --> n4
  n5["IAM 角色"]:::c
  n6["拿權限讀 S3"]:::c
  n5 --> n6
  classDef c fill:#fef3c7,stroke:#d97706,color:#78350f
```

> [!example]- 長什麼樣子（點開看我的實作截圖）
> ![[附件/實作/aws-ch6/19-新主機摘要.jpg]]
> *新主機的摘要：公有 IP、子網路、IAM 角色（AWS 第 6 章）*

實作或筆記：[[AWS 第 6 章 用 EC2 把課程網站跑起來，排除連不上和照片不見]]、[[雲端 6 AWS 課堂白板圖解]]

#### EBS：主機的硬碟　✅ 做過

掛在 EC2 上的硬碟，跟主機在同一個可用區。主機刪掉，硬碟可以留下來接到新主機。

```mermaid
flowchart LR
  n0["EC2"]:::c
  n1["EBS 磁碟區（同一個 AZ）"]:::c
  n2["快照 Snapshot"]:::c
  n3["需要時還原成新硬碟"]:::c
  n0 --> n1
  n1 --> n2
  n2 --> n3
  classDef c fill:#fef3c7,stroke:#d97706,color:#78350f
```

> [!example]- 長什麼樣子（點開看我的實作截圖）
> ![[附件/實作/warmup/build-03.jpg]]
> *暖身賽主機的兩顆硬碟都是 gp3（ID 已遮蔽）*

實作或筆記：[[暖身賽 R2 演練篇，主機被刪、重建、停機和灌記憶體]]

#### Lambda：不用管主機的函式

只寫一段程式，有事件（上傳檔案、排程、API 請求）才執行，照執行時間收費，不用開主機。

```mermaid
flowchart LR
  n0["事件（上傳檔案、排程、API）"]:::c
  n1["Lambda 函式執行"]:::c
  n2["結果寫到 S3 或資料庫"]:::c
  n3["只算執行的時間"]:::c
  n0 --> n1
  n1 --> n2
  n2 --> n3
  classDef c fill:#fef3c7,stroke:#d97706,color:#78350f
```

> [!note]- 長什麼樣子（點開）
> 主控台是函式清單：程式碼編輯器、觸發條件、執行時間和記憶體設定、CloudWatch 日誌。

#### ECR：映像檔倉庫

AWS 的 Docker 映像檔倉庫，跟 Docker Hub 一樣 push、pull，權限用 IAM 管，也能掃描漏洞。

```mermaid
flowchart LR
  n0["docker build"]:::c
  n1["docker push"]:::c
  n2["ECR 儲存庫"]:::c
  n3["ECS／EKS／EC2 拉下來跑"]:::c
  n0 --> n1
  n1 --> n2
  n2 --> n3
  classDef c fill:#fef3c7,stroke:#d97706,color:#78350f
```

> [!note]- 長什麼樣子（點開）
> 主控台是儲存庫清單：每個映像檔的標籤、推送時間、大小、掃描結果。

實作或筆記：[[容器 4-1 把映像檔推上 Docker Hub]]

#### ECS／EKS：容器服務

幫你排程和管理很多個容器。ECS 是 AWS 自己的，EKS 是代管的 Kubernetes；底下可以用 EC2 或 Fargate。

```mermaid
flowchart LR
  n0["ECR 的映像檔"]:::c
  n1["ECS 或 EKS"]:::c
  n2["排程到 EC2 或 Fargate"]:::c
  n3["容器跑起來，掛了自動補"]:::c
  n0 --> n1
  n1 --> n2
  n2 --> n3
  classDef c fill:#fef3c7,stroke:#d97706,color:#78350f
```

> [!note]- 長什麼樣子（點開）
> 主控台是叢集和服務：每個服務要跑幾個任務（容器）、用哪個映像檔、目前健康的有幾個。

實作或筆記：[[K8s 2 Kubernetes 入門，架構和為什麼需要它]]

### 儲存和資料庫

#### S3：物件儲存　✅ 做過

放檔案的地方，容量不用先決定。在 VPC 外面，靠 IAM 和桶子政策管誰能讀寫，可以開版本控制。

```mermaid
flowchart LR
  n0["上傳檔案"]:::c
  n1["S3 儲存貯體"]:::c
  n2["版本控制、生命週期"]:::c
  n0 --> n1
  n1 --> n2
  n3["EC2（IAM 角色）"]:::c
  n4["讀照片"]:::c
  n5["顯示在網站上"]:::c
  n3 --> n4
  n4 --> n5
  classDef c fill:#dcfce7,stroke:#16a34a,color:#14532d
```

> [!example]- 長什麼樣子（點開看我的實作截圖）
> ![[附件/實作/aws-ch4/06-上傳成功.jpg]]
> *上傳照片到 photos 資料夾（AWS 第 4 章）*

實作或筆記：[[AWS 第 4 章 建 S3 儲存貯體，把課程照片放上雲端]]、[[CloudFormation 單元 2 用變更集開版本控制，再用漂移偵測抓出手動修改]]

#### RDS：代管的資料庫　✅ 做過

AWS 幫你顧的資料庫（PostgreSQL、MySQL…），備份、修補、Multi-AZ 交給 AWS，SQL 一樣自己寫。

```mermaid
flowchart LR
  n0["後端 EC2"]:::c
  n1["Security Group（只給 app-sg）"]:::c
  n2["RDS 主要（AZ a）"]:::c
  n0 --> n1
  n1 --> n2
  n3["RDS 主要"]:::c
  n4["同步複寫"]:::c
  n5["備用（AZ b，Multi-AZ）"]:::c
  n3 --> n4
  n4 --> n5
  classDef c fill:#dcfce7,stroke:#16a34a,color:#14532d
```

> [!example]- 長什麼樣子（點開看我的實作截圖）
> ![[附件/實作/rds/1-2-19.jpg]]
> *資料庫的端點、VPC 和公開存取：否（RDS 1-2）*

實作或筆記：[[RDS 1-2 開一座外人連不進來的資料庫]]、[[自己架 PostgreSQL 和 RDS 的差異]]

### 安全和權限

#### IAM：帳號和權限　✅ 做過

決定「誰可以對哪個資源做什麼」。使用者、群組、角色都靠政策（Policy）給權限，最小權限原則。

```mermaid
flowchart LR
  n0["使用者／群組"]:::c
  n1["附上政策 Policy"]:::c
  n2["只能做被允許的事"]:::c
  n0 --> n1
  n1 --> n2
  n3["EC2"]:::c
  n4["IAM 角色"]:::c
  n5["拿到臨時憑證"]:::c
  n6["讀 S3"]:::c
  n3 --> n4
  n4 --> n5
  n5 --> n6
  n7["GitHub Actions"]:::c
  n8["OIDC 證明身分"]:::c
  n9["借 IAM 角色"]:::c
  n10["部署，不用存金鑰"]:::c
  n7 --> n8
  n8 --> n9
  n9 --> n10
  classDef c fill:#fee2e2,stroke:#dc2626,color:#7f1d1d
```

> [!example]- 長什麼樣子（點開看我的實作截圖）
> ![[附件/實作/aws-ch6/02-信任實體ec2.jpg]]
> *建 IAM 角色時，信任實體選 EC2（AWS 第 6 章）*

實作或筆記：[[AWS 第 6 章 用 EC2 把課程網站跑起來，排除連不上和照片不見]]、[[AWS 第 8 章 用 CloudWatch Agent 收集 Log，錯誤太多就通知]]

#### Secrets Manager：密碼保險箱　✅ 做過

把資料庫密碼、API 金鑰加密存起來，程式用 IAM 權限去拿，還能自動輪換，不用寫死在程式裡。

```mermaid
flowchart LR
  n0["RDS 主密碼"]:::c
  n1["Secrets Manager 加密保存"]:::c
  n2["程式用 IAM 權限讀取"]:::c
  n3["定期自動輪換"]:::c
  n0 --> n1
  n1 --> n2
  n2 --> n3
  classDef c fill:#fee2e2,stroke:#dc2626,color:#7f1d1d
```

> [!example]- 長什麼樣子（點開看我的實作截圖）
> ![[附件/實作/rds/1-2-10.jpg]]
> *RDS 的主密碼交給 Secrets Manager 管理（RDS 1-2）*

實作或筆記：[[RDS 1-2 開一座外人連不進來的資料庫]]

### 監控和稽核

#### CloudWatch：監控和警報　✅ 做過

收集指標和日誌，超過門檻就響警報；金絲雀（Synthetics）每幾分鐘自己開一次網站，確認還活著。

```mermaid
flowchart LR
  n0["EC2 指標、Agent 收的日誌"]:::c
  n1["CloudWatch"]:::c
  n2["警報：超過門檻"]:::c
  n3["SNS 寄信"]:::c
  n0 --> n1
  n1 --> n2
  n2 --> n3
  n4["金絲雀"]:::c
  n5["每 5 分鐘開網站"]:::c
  n6["失敗就警報"]:::c
  n4 --> n5
  n5 --> n6
  classDef c fill:#fce7f3,stroke:#db2777,color:#831843
```

> [!example]- 長什麼樣子（點開看我的實作截圖）
> ![[附件/實作/aws-ch7/13.jpg]]
> *兩個主機警報都在列表上（AWS 第 7 章）*

實作或筆記：[[AWS 第 7 章 用 SNS 和 CloudWatch 警報，網站出事第一個知道]]、[[AWS 第 8 章 用 CloudWatch Agent 收集 Log，錯誤太多就通知]]

#### SNS：通知服務　✅ 做過

建一個「主題」，有事發布到主題，訂閱的人（Email、簡訊、Lambda）都會收到。

```mermaid
flowchart LR
  n0["CloudWatch 警報"]:::c
  n1["SNS 主題 course-site-alarms"]:::c
  n2["訂閱者：Email"]:::c
  n0 --> n1
  n1 --> n2
  classDef c fill:#fce7f3,stroke:#db2777,color:#831843
```

> [!example]- 長什麼樣子（點開看我的實作截圖）
> ![[附件/實作/aws-ch7/03.jpg]]
> *主題 course-site-alarms 建立完成（AWS 第 7 章）*

實作或筆記：[[AWS 第 7 章 用 SNS 和 CloudWatch 警報，網站出事第一個知道]]

#### CloudTrail：操作紀錄　✅ 做過

記錄每一次 API 操作：誰、幾點、從哪裡、對哪個資源做了什麼。出事時用來查是誰改的。

```mermaid
flowchart LR
  n0["主控台或 CLI 的任何操作"]:::c
  n1["CloudTrail 事件紀錄"]:::c
  n2["查誰、幾點、改了什麼"]:::c
  n0 --> n1
  n1 --> n2
  classDef c fill:#fce7f3,stroke:#db2777,color:#831843
```

> [!example]- 長什麼樣子（點開看我的實作截圖）
> ![[附件/實作/aws-ch9/11.jpg]]
> *CloudTrail 事件的時間，跟 assistant 說的一樣（AWS 第 9 章）*

實作或筆記：[[AWS 第 9 章 網站突然連不上，用 CloudTrail 查出是誰改了設定]]

#### AWS Config：設定紀錄和合規

記錄資源設定怎麼變化，用規則檢查合不合規定（例如 S3 不能公開），不合規就通知。

```mermaid
flowchart LR
  n0["資源設定改了"]:::c
  n1["AWS Config 記錄"]:::c
  n2["規則檢查"]:::c
  n3["不合規就通知"]:::c
  n0 --> n1
  n1 --> n2
  n2 --> n3
  classDef c fill:#fce7f3,stroke:#db2777,color:#831843
```

> [!note]- 長什麼樣子（點開）
> 主控台是資源清單和規則：每個資源的設定歷史時間軸、哪些規則不合規。

實作或筆記：[[雲端 6 AWS 課堂白板圖解]]

### 部署和自動化

#### Systems Manager：不用 SSH 管主機　✅ 做過

Session Manager 讓你不開 22 埠也能進主機，Run Command 可以一次對很多台下指令，部署也能用。

```mermaid
flowchart LR
  n0["你或 GitHub Actions"]:::c
  n1["SSM（Session Manager、Run Command）"]:::c
  n2["EC2 上的 SSM Agent"]:::c
  n3["不用開 22 埠"]:::c
  n0 --> n1
  n1 --> n2
  n2 --> n3
  classDef c fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
```

> [!note]- 長什麼樣子（點開）
> 主控台的 Session Manager 按「啟動工作階段」就直接進到主機的終端機，主機要裝 SSM Agent、角色要有權限。

實作或筆記：[[暖身賽 R2 建置篇，在 AWS 上開 Luanti 遊戲伺服器]]、[[雲端 7 雲端與 DevOps 全流程圖，把四篇白板圖解串成一條路]]

#### CloudFormation：用範本建資源　✅ 做過

把 VPC、S3、EC2 寫成一份 YAML 範本，一次建成堆疊；改設定用變更集，手動改會被漂移偵測抓到。

```mermaid
flowchart LR
  n0["YAML 範本"]:::c
  n1["建立堆疊"]:::c
  n2["一次建好 VPC、S3、EC2"]:::c
  n0 --> n1
  n1 --> n2
  n3["改範本"]:::c
  n4["建變更集"]:::c
  n5["確認後執行"]:::c
  n6["UPDATE_COMPLETE"]:::c
  n3 --> n4
  n4 --> n5
  n5 --> n6
  classDef c fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
```

> [!example]- 長什麼樣子（點開看我的實作截圖）
> ![[附件/實作/cloudformation/u1-05.jpg]]
> *Template studio 畫布上的 10 項資源（CloudFormation 單元 1）*

實作或筆記：[[CloudFormation 的五種用途]]、[[CloudFormation 單元 2 用變更集開版本控制，再用漂移偵測抓出手動修改]]

## 相關筆記

- [[雲端 2 AWS 常用服務整理]]：服務照用途分類，附 GCP、Azure 對照
- [[雲端 6 AWS 課堂白板圖解]]：老師的 AWS 白板改畫成流程圖
- [[VPC 1 怎麼運作，封包從網際網路走到 EC2]]：網路那一塊的細節，附動畫
- [[雲端 7 雲端與 DevOps 全流程圖，把四篇白板圖解串成一條路]]：從寫程式到 AWS 上線的整條路
