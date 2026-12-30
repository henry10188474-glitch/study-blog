---
title: 雲端 11 AWS 全景架構圖，每個服務長什麼樣子
date: 2026-12-30
tags:
  - 雲端
description: "一張 AWS 全景架構圖，24 個常見服務放在一起；點一個服務就在大圖上把它串出來，再看它自己的流程圖"
aliases:
  - "1 觀念筆記/3 雲端/雲端 11 AWS 全景架構圖，每個服務長什麼樣子"
draft: false
---

> [!abstract] 這篇在整理什麼
> 以一張大的 AWS 架構圖為主，看每個服務在整個架構裡的位置；點一個服務，大圖上跟它有關的線會亮起來，下面再接它自己的流程圖。24 個服務裡有 15 個是實作做過的。

## 一、AWS 全景架構圖

點大圖上任何一個服務（或下面的按鈕），跟它有關的線會亮起來、其他的變淡，下面出現它自己的流程圖。再點一次同一個服務，或點空白的地方，回到全部。

最上面的「🧭 照課程看」可以選 AWS 實作、CloudFormation、RDS 實作或暖身賽，一章一章看每一章用到了哪些服務：橘色是這一章用到的，虛線框是前面已經用過的，也可以按自動播放。

想用遊戲複習整個 AWS（猜服務、走請求的路、限時搶答、幫客戶挑架構），玩 [[雲端 2 AWS 常用服務整理|雲端 2]] 最後的「AWS 架構師之路」。

<iframe src="../../../static/animations/aws-map.html" width="100%" height="1000" style="border:0;border-radius:8px" loading="lazy" title="AWS 全景架構圖"></iframe>

> [!note]- 不能互動時看這張（靜態版的大圖）

> ```mermaid
> flowchart LR
>   user([👤 使用者]) --> r53[Route 53]:::net
>   user --> cf[CloudFront]:::net
>   subgraph cloud [AWS Cloud]
>     iam[IAM]:::sec
>     subgraph region [區域]
>       subgraph vpc [VPC]
>         igw[Internet Gateway]:::net
>         subgraph pub [公有子網路]
>           alb[ALB]:::net
>           ec2[EC2＋EBS]:::compute
>           nat[NAT Gateway]:::net
>         end
>         subgraph priv [私有子網路]
>           ecs[ECS 容器]:::compute
>           rds[(RDS 主要／備用)]:::db
>           vpce[VPC Endpoint]:::net
>         end
>       end
>       s3[(S3)]:::storage
>       ecr[ECR]:::compute
>       sm[Secrets Manager]:::sec
>       cw[CloudWatch]:::mgmt --> sns[SNS]:::mgmt
>       ct[CloudTrail]:::mgmt
>       ssm[Systems Manager]:::mgmt
>       cfn[CloudFormation]:::dev
>     end
>   end
>   cf --> igw --> alb --> ec2 --> ecs --> rds
>   ecs --> vpce --> s3
>   ecs -.-> nat -.-> igw
>   ecr -.-> ecs
>   sm -.-> rds
>   ec2 -.-> cw
>   dev([🧑‍💻 開發者]) --> gha[GitHub Actions] -. OIDC .-> iam
>   gha -.-> ssm -.-> ec2
>   dev -.-> cfn -. 建出 .-> vpc
>   classDef net fill:#8C4FFF,stroke:#8C4FFF,color:#fff
>   classDef compute fill:#ED7100,stroke:#ED7100,color:#fff
>   classDef storage fill:#7AA116,stroke:#7AA116,color:#fff
>   classDef db fill:#C925D1,stroke:#C925D1,color:#fff
>   classDef sec fill:#DD344C,stroke:#DD344C,color:#fff
>   classDef mgmt fill:#E7157B,stroke:#E7157B,color:#fff
>   classDef dev fill:#2E73B8,stroke:#2E73B8,color:#fff
>   style cloud fill:none,stroke:#232F3E,stroke-width:2px
>   style region fill:none,stroke:#00A4A6,stroke-dasharray:6 4
>   style vpc fill:none,stroke:#8C4FFF,stroke-width:2px
>   style pub fill:#7AA11615,stroke:#7AA116
>   style priv fill:#00A4A615,stroke:#00A4A6
> ```

服務分成四大類：網路、運算儲存和資料庫、安全和權限、監控管理和部署。方塊顏色照 AWS 架構圖的慣例（紫色網路、橘色運算、綠色儲存、桃紫色資料庫、紅色安全、粉紅色監控、藍色部署）。

## 二、每個服務單獨串出來

每張圖裡填滿顏色的是這個服務本身，白色的是它前後連到的東西。

### 網路

#### Route 53：DNS 服務

把網址翻成 IP，也能依地區、延遲或健康狀態把人導到不同的地方。

```mermaid
flowchart LR
  n0["使用者打網址"]:::o
  n1["Route 53 查 DNS"]:::hl
  n2["回傳 CloudFront 的位址"]:::o
  n3["連到 CloudFront"]:::o
  n0 --> n1
  n1 --> n2
  n2 --> n3
  classDef hl fill:#8C4FFF,stroke:#8C4FFF,color:#ffffff,stroke-width:3px
  classDef o fill:#ffffff,stroke:#879196,color:#232f3e
```

實作或筆記：[[雲端 2 AWS 常用服務整理]]

#### CloudFront：CDN 內容傳遞

把網頁和圖片快取在全世界的節點，離使用者最近的節點直接回應。

```mermaid
flowchart LR
  n0["使用者"]:::o
  n1["CloudFront 最近的節點"]:::hl
  n2["有快取：直接回"]:::o
  n0 --> n1
  n1 --> n2
  n3["沒快取：回原點拿"]:::o
  n4["S3 或 ALB"]:::o
  n1 --> n3
  n3 --> n4
  classDef hl fill:#8C4FFF,stroke:#8C4FFF,color:#ffffff,stroke-width:3px
  classDef o fill:#ffffff,stroke:#879196,color:#232f3e
```

實作或筆記：[[雲端 2 AWS 常用服務整理]]

#### VPC：自己的私有網路　✅ 做過

在 AWS 上圈出一塊自己的網路，切成公有和私有子網路，用路由表、NACL、Security Group 管流量。

```mermaid
flowchart LR
  n0["VPC 10.0.0.0/16"]:::hl
  n1["2 個公有子網路"]:::o
  n2["路由表 0.0.0.0/0 → IGW"]:::o
  n0 --> n1
  n1 --> n2
  n3["2 個私有子網路"]:::o
  n4["路由表只有 VPC 內部"]:::hl
  n0 --> n3
  n3 --> n4
  n5["CloudFormation 範本"]:::o
  n6["一次建好整套 VPC"]:::hl
  n5 --> n6
  n7["公有子網路"]:::o
  n8["自動給公有 IP"]:::o
  n9["EC2 連得到外面"]:::o
  n7 --> n8
  n8 --> n9
  classDef hl fill:#8C4FFF,stroke:#8C4FFF,color:#ffffff,stroke-width:3px
  classDef o fill:#ffffff,stroke:#879196,color:#232f3e
```

實作或筆記：[[VPC 1 怎麼運作，封包從網際網路走到 EC2]]、[[VPC 2 自己建一個 VPC，從規劃網段到連不上時怎麼查]]、[[AWS 第 5 章 核對網站要用的 VPC 和安全群組]]、[[CloudFormation 單元 1 第一次部署，用一份範本建出 S3 和 VPC]]、[[RDS 1-1 用 CloudFormation 備好放資料庫的雲端環境]]、[[AWS 第 10 章 收尾清理，把課程資源刪乾淨]]

#### ELB（ALB）：負載平衡器

放在公有子網路，把請求分給兩個可用區的主機，會做健康檢查，壞掉的就不送。

```mermaid
flowchart LR
  n0["IGW"]:::o
  n1["ALB"]:::hl
  n2["健康檢查"]:::o
  n3["EC2（可用區 A）"]:::o
  n0 --> n1
  n1 --> n2
  n2 --> n3
  n4["EC2（可用區 B）"]:::o
  n1 --> n4
  classDef hl fill:#8C4FFF,stroke:#8C4FFF,color:#ffffff,stroke-width:3px
  classDef o fill:#ffffff,stroke:#879196,color:#232f3e
```

實作或筆記：[[雲端 2 AWS 常用服務整理]]

#### NAT Gateway：私有主機連外

放在公有子網路，讓私有子網路的主機能連出去（例如下載更新），外面連不進來。

```mermaid
flowchart LR
  n0["私有子網路的 ECS"]:::o
  n1["路由表 0.0.0.0/0"]:::o
  n2["NAT Gateway"]:::hl
  n3["IGW"]:::o
  n4["網際網路"]:::o
  n0 --> n1
  n1 --> n2
  n2 --> n3
  n3 --> n4
  classDef hl fill:#8C4FFF,stroke:#8C4FFF,color:#ffffff,stroke-width:3px
  classDef o fill:#ffffff,stroke:#879196,color:#232f3e
```

實作或筆記：[[VPC 1 怎麼運作，封包從網際網路走到 EC2]]、[[雲端 2 AWS 常用服務整理]]

#### VPC Endpoint：不出 VPC 連 S3　✅ 做過

讓 VPC 裡的主機走 AWS 內部連到 S3，不經過網際網路、也不用繞 NAT。

```mermaid
flowchart LR
  n0["私有子網路的 ECS"]:::o
  n1["路由表：S3 網段清單"]:::o
  n2["VPC Endpoint"]:::hl
  n3["S3"]:::o
  n0 --> n1
  n1 --> n2
  n2 --> n3
  classDef hl fill:#8C4FFF,stroke:#8C4FFF,color:#ffffff,stroke-width:3px
  classDef o fill:#ffffff,stroke:#879196,color:#232f3e
```

實作或筆記：[[VPC 1 怎麼運作，封包從網際網路走到 EC2]]、[[AWS 第 5 章 核對網站要用的 VPC 和安全群組]]

### 運算、儲存和資料庫

#### Auto Scaling：自動調整主機數量

照指標自動加開或關掉主機：流量大多開幾台，流量小關掉省錢，壞掉的也會換新的。

```mermaid
flowchart LR
  n0["CloudWatch：CPU 超過 70%"]:::o
  n1["Auto Scaling"]:::hl
  n2["多開一台 EC2"]:::o
  n0 --> n1
  n1 --> n2
  n3["流量下降"]:::o
  n4["關掉多的 EC2"]:::o
  n3 --> n1
  n1 --> n4
  classDef hl fill:#ED7100,stroke:#ED7100,color:#ffffff,stroke-width:3px
  classDef o fill:#ffffff,stroke:#879196,color:#232f3e
```

實作或筆記：[[雲端 2 AWS 常用服務整理]]

#### EC2：虛擬主機　✅ 做過

雲端上的一台電腦，由 AMI、執行個體類型、EBS 硬碟、網卡組成，開機可以跑 User Data。

```mermaid
flowchart LR
  n0["IAM 角色（讀 S3）"]:::o
  n1["EC2"]:::hl
  n2["User Data 開機自動裝網站"]:::o
  n0 --> n1
  n1 --> n2
  n3["開在私有子網路"]:::o
  n4["連不上 → 改開在公有子網路"]:::o
  n1 --> n3
  n3 --> n4
  n5["Instance Connect／Session Manager"]:::o
  n6["不用開 22 埠也能進去"]:::o
  n1 --> n5
  n5 --> n6
  n7["CloudFormation 範本"]:::o
  n8["加上 EC2 和 Instance Profile"]:::hl
  n7 --> n8
  classDef hl fill:#ED7100,stroke:#ED7100,color:#ffffff,stroke-width:3px
  classDef o fill:#ffffff,stroke:#879196,color:#232f3e
```

實作或筆記：[[AWS 第 6 章 用 EC2 把課程網站跑起來，排除連不上和照片不見]]、[[CloudFormation 單元 3 用變更集加上 IAM 角色和 EC2]]、[[暖身賽 R2 建置篇，在 AWS 上開 Luanti 遊戲伺服器]]、[[AWS 第 10 章 收尾清理，把課程資源刪乾淨]]

#### EBS：主機的硬碟　✅ 做過

掛在 EC2 上的硬碟，跟主機在同一個可用區；主機刪掉，硬碟可以留下來接到新主機。

```mermaid
flowchart LR
  n0["EC2"]:::o
  n1["EBS 存檔碟（同一個可用區）"]:::hl
  n0 --> n1
  n2["堆疊被刪、主機不見"]:::o
  n3["EBS 存檔碟還在"]:::hl
  n4["接到新主機，存檔回來"]:::o
  n2 --> n3
  n3 --> n4
  classDef hl fill:#7AA116,stroke:#7AA116,color:#ffffff,stroke-width:3px
  classDef o fill:#ffffff,stroke:#879196,color:#232f3e
```

實作或筆記：[[暖身賽 R2 建置篇，在 AWS 上開 Luanti 遊戲伺服器]]、[[暖身賽 R2 演練篇，主機被刪、重建、停機和灌記憶體]]

#### ECS／EKS：容器服務

幫你排程、管理很多個容器；ECS 是 AWS 自己的，EKS 是代管的 Kubernetes。

```mermaid
flowchart LR
  n0["ECR 映像檔"]:::o
  n1["ECS／EKS 排程"]:::hl
  n2["容器跑起來"]:::o
  n0 --> n1
  n1 --> n2
  n3["EC2"]:::o
  n4["ECS 容器"]:::hl
  n5["RDS"]:::o
  n3 --> n4
  n4 --> n5
  classDef hl fill:#ED7100,stroke:#ED7100,color:#ffffff,stroke-width:3px
  classDef o fill:#ffffff,stroke:#879196,color:#232f3e
```

實作或筆記：[[K8s 2 Kubernetes 入門，架構和為什麼需要它]]、[[雲端 2 AWS 常用服務整理]]

#### ECR：映像檔倉庫

AWS 的 Docker 映像檔倉庫，跟 Docker Hub 一樣 push、pull，權限用 IAM 管。

```mermaid
flowchart LR
  n0["GitHub Actions：docker push"]:::o
  n1["ECR"]:::hl
  n2["ECS 拉映像檔"]:::o
  n0 --> n1
  n1 --> n2
  classDef hl fill:#ED7100,stroke:#ED7100,color:#ffffff,stroke-width:3px
  classDef o fill:#ffffff,stroke:#879196,color:#232f3e
```

實作或筆記：[[容器 4-1 把映像檔推上 Docker Hub]]、[[雲端 2 AWS 常用服務整理]]

#### Lambda：不用管主機的函式

只寫一段程式，有事件才執行，照執行時間收費，不用開主機。

```mermaid
flowchart LR
  n0["事件：上傳、排程、API"]:::o
  n1["Lambda 執行"]:::hl
  n2["結果寫到 S3"]:::o
  n0 --> n1
  n1 --> n2
  classDef hl fill:#ED7100,stroke:#ED7100,color:#ffffff,stroke-width:3px
  classDef o fill:#ffffff,stroke:#879196,color:#232f3e
```

實作或筆記：[[雲端 2 AWS 常用服務整理]]

#### S3：物件儲存　✅ 做過

放檔案的地方，在 VPC 外面，靠 IAM 和桶子政策管誰能讀寫，可以開版本控制。

```mermaid
flowchart LR
  n0["建儲存貯體"]:::o
  n1["貼 Project 標籤"]:::o
  n2["photos/aws-saa/ 上傳照片"]:::o
  n0 --> n1
  n1 --> n2
  n3["直接開照片網址"]:::o
  n4["被拒絕（預設不公開）"]:::o
  n3 --> n4
  n5["EC2 用 IAM 角色"]:::o
  n6["讀 S3 照片"]:::hl
  n7["網站顯示照片"]:::o
  n5 --> n6
  n6 --> n7
  n8["CloudFormation 變更集"]:::o
  n9["S3 開版本控制"]:::hl
  n10["手動暫停 → 漂移偵測抓到"]:::o
  n8 --> n9
  n9 --> n10
  n11["收尾"]:::o
  n12["先清空"]:::o
  n13["才能刪掉儲存貯體"]:::o
  n11 --> n12
  n12 --> n13
  classDef hl fill:#7AA116,stroke:#7AA116,color:#ffffff,stroke-width:3px
  classDef o fill:#ffffff,stroke:#879196,color:#232f3e
```

實作或筆記：[[AWS 第 4 章 建 S3 儲存貯體，把課程照片放上雲端]]、[[AWS 第 6 章 用 EC2 把課程網站跑起來，排除連不上和照片不見]]、[[CloudFormation 單元 1 第一次部署，用一份範本建出 S3 和 VPC]]、[[CloudFormation 單元 2 用變更集開版本控制，再用漂移偵測抓出手動修改]]、[[AWS 第 10 章 收尾清理，把課程資源刪乾淨]]

#### RDS：代管的資料庫　✅ 做過

AWS 幫你顧的資料庫，備份、修補、Multi-AZ 交給 AWS，SQL 一樣自己寫。

```mermaid
flowchart LR
  n0["ECS 容器"]:::o
  n1["Security Group"]:::o
  n2["RDS 主要（可用區 A）"]:::hl
  n0 --> n1
  n1 --> n2
  n3["同步複寫"]:::o
  n4["RDS 備用（可用區 B）"]:::hl
  n2 --> n3
  n3 --> n4
  n5["非同步複寫"]:::o
  n6["唯讀複本：分擔讀取"]:::o
  n2 --> n5
  n5 --> n6
  n7["RDS 自動備份"]:::hl
  n8["時間點還原"]:::o
  n9["另外開一座新的 RDS"]:::hl
  n7 --> n8
  n8 --> n9
  n10["Secrets Manager"]:::o
  n11["RDS 密碼"]:::hl
  n10 --> n11
  n12["CloudWatch"]:::o
  n13["RDS 的 CPU、連線數、剩餘空間"]:::hl
  n12 --> n13
  classDef hl fill:#C925D1,stroke:#C925D1,color:#ffffff,stroke-width:3px
  classDef o fill:#ffffff,stroke:#879196,color:#232f3e
```

實作或筆記：[[資料庫 2 自己架 PostgreSQL 和 RDS 的差異]]、[[RDS 實作總覽，從建立到清理的完整流程]]、[[RDS 1-2 開一座外人連不進來的資料庫]]、[[RDS 4-1 找出拖慢網頁的查詢，用索引和數字證明變快]]、[[RDS 5-1 整張表被誤刪，還原到刪除前那一刻]]、[[RDS 7-1 用唯讀複本分擔看評論的流量]]

### 安全和權限

#### Security Group：主機的防火牆　✅ 做過

掛在主機網卡上的防火牆，有狀態、只能寫允許；NACL 管整個子網路，無狀態、可以寫拒絕。

```mermaid
flowchart LR
  n0["網站的 Security Group"]:::hl
  n1["只開 HTTP 80"]:::o
  n2["訪客連網站"]:::o
  n0 --> n1
  n1 --> n2
  n3["Security Group"]:::hl
  n4["SSH 22 只給 Instance Connect 前綴清單"]:::o
  n5["管理員連主機"]:::o
  n3 --> n4
  n4 --> n5
  n6["有人刪掉 80 的規則"]:::o
  n7["金絲雀警報響"]:::o
  n8["CloudTrail 查是誰"]:::o
  n6 --> n7
  n7 --> n8
  n9["RDS 的 Security Group"]:::hl
  n10["只放行連線主機"]:::o
  n11["資料庫外人連不進來"]:::o
  n9 --> n10
  n10 --> n11
  classDef hl fill:#DD344C,stroke:#DD344C,color:#ffffff,stroke-width:3px
  classDef o fill:#ffffff,stroke:#879196,color:#232f3e
```

實作或筆記：[[AWS 第 5 章 核對網站要用的 VPC 和安全群組]]、[[AWS 第 9 章 網站突然連不上，用 CloudTrail 查出是誰改了設定]]、[[RDS 1-2 開一座外人連不進來的資料庫]]、[[VPC 2 自己建一個 VPC，從規劃網段到連不上時怎麼查]]

#### IAM：帳號和權限　✅ 做過

決定「誰可以對哪個資源做什麼」，使用者、群組、角色都靠政策給權限。

```mermaid
flowchart LR
  n0["IAM 角色"]:::hl
  n1["EC2 讀 S3"]:::o
  n0 --> n1
  n2["主機角色"]:::o
  n3["加 CloudWatch 權限"]:::o
  n4["Agent 送 Log"]:::o
  n2 --> n3
  n3 --> n4
  n5["CloudFormation 範本"]:::o
  n6["IAM 角色＋Instance Profile"]:::hl
  n5 --> n6
  n7["IAM 政策"]:::hl
  n8["RDS IAM 驗證"]:::hl
  n9["15 分鐘的短效憑證"]:::o
  n7 --> n8
  n8 --> n9
  n10["換了資料庫"]:::o
  n11["更新政策裡的資源 ID"]:::o
  n10 --> n11
  classDef hl fill:#DD344C,stroke:#DD344C,color:#ffffff,stroke-width:3px
  classDef o fill:#ffffff,stroke:#879196,color:#232f3e
```

實作或筆記：[[AWS 第 6 章 用 EC2 把課程網站跑起來，排除連不上和照片不見]]、[[AWS 第 8 章 用 CloudWatch Agent 收集 Log，錯誤太多就通知]]、[[CloudFormation 單元 3 用變更集加上 IAM 角色和 EC2]]、[[RDS 3-2 用 IAM 短效憑證連資料庫，網站不用存密碼]]、[[RDS 5-2 交換資料庫名稱，網站接回救回來的資料]]

#### Secrets Manager：密碼保險箱　✅ 做過

把資料庫密碼、金鑰加密存起來，程式用 IAM 權限去拿，可以自動輪換。

```mermaid
flowchart LR
  n0["建 RDS 時"]:::o
  n1["主密碼交給 Secrets Manager"]:::hl
  n0 --> n1
  n2["Secrets Manager"]:::hl
  n3["每 7 天自動輪換"]:::o
  n2 --> n3
  n4["db.sh 只放 ARN"]:::o
  n5["主機用 IAM 角色去拿"]:::o
  n6["PGPASSWORD 只在這個終端機"]:::o
  n4 --> n5
  n5 --> n6
  classDef hl fill:#DD344C,stroke:#DD344C,color:#ffffff,stroke-width:3px
  classDef o fill:#ffffff,stroke:#879196,color:#232f3e
```

實作或筆記：[[RDS 1-2 開一座外人連不進來的資料庫]]、[[RDS 2-1 管理密碼交給 Secrets Manager，不再到處傳]]

### 監控、管理和部署

#### CloudWatch：監控和警報　✅ 做過

收集指標和日誌，超過門檻就響警報，也能叫 Auto Scaling 加減主機。

```mermaid
flowchart LR
  n0["EC2 的 CPU、狀態檢查"]:::o
  n1["CloudWatch 警報"]:::hl
  n2["SNS 寄信"]:::o
  n0 --> n1
  n1 --> n2
  n3["金絲雀每 5 分鐘"]:::o
  n4["開一次網站"]:::o
  n5["打不開就響"]:::o
  n3 --> n4
  n4 --> n5
  n6["CloudWatch Agent"]:::hl
  n7["nginx Log 和記憶體"]:::o
  n8["Logs Insights 查錯誤次數"]:::o
  n6 --> n7
  n7 --> n8
  n9["RDS 的 CPU、連線數、剩餘空間"]:::o
  n10["看出是哪一種忙法"]:::o
  n9 --> n10
  n11["Database Insights"]:::o
  n12["找出最花時間的查詢"]:::o
  n11 --> n12
  classDef hl fill:#E7157B,stroke:#E7157B,color:#ffffff,stroke-width:3px
  classDef o fill:#ffffff,stroke:#879196,color:#232f3e
```

實作或筆記：[[AWS 第 7 章 用 SNS 和 CloudWatch 警報，網站出事第一個知道]]、[[AWS 第 8 章 用 CloudWatch Agent 收集 Log，錯誤太多就通知]]、[[AWS 第 9 章 網站突然連不上，用 CloudTrail 查出是誰改了設定]]、[[RDS 4-1 找出拖慢網頁的查詢，用索引和數字證明變快]]、[[RDS 6-1 三種忙法看三個指標，CPU、連線數和剩餘空間]]

#### SNS：通知服務　✅ 做過

建一個主題，有事發布到主題，訂閱的人（Email、簡訊、Lambda）都會收到。

```mermaid
flowchart LR
  n0["CloudWatch 警報"]:::o
  n1["SNS 主題 course-site-alarms"]:::hl
  n2["Email 確認訂閱"]:::o
  n3["收到警報信"]:::o
  n0 --> n1
  n1 --> n2
  n2 --> n3
  classDef hl fill:#E7157B,stroke:#E7157B,color:#ffffff,stroke-width:3px
  classDef o fill:#ffffff,stroke:#879196,color:#232f3e
```

實作或筆記：[[AWS 第 7 章 用 SNS 和 CloudWatch 警報，網站出事第一個知道]]、[[AWS 第 10 章 收尾清理，把課程資源刪乾淨]]

#### CloudTrail：操作紀錄　✅ 做過

記錄每一次 API 操作：誰、幾點、從哪裡、對哪個資源做了什麼。

```mermaid
flowchart LR
  n0["網站突然連不上"]:::o
  n1["CloudTrail 事件紀錄"]:::hl
  n2["查出誰、幾點、刪了哪條規則"]:::o
  n0 --> n1
  n1 --> n2
  n3["遊戲主機的堆疊被刪"]:::o
  n4["CloudTrail"]:::hl
  n5["查出是誰刪的"]:::o
  n3 --> n4
  n4 --> n5
  classDef hl fill:#E7157B,stroke:#E7157B,color:#ffffff,stroke-width:3px
  classDef o fill:#ffffff,stroke:#879196,color:#232f3e
```

實作或筆記：[[AWS 第 9 章 網站突然連不上，用 CloudTrail 查出是誰改了設定]]、[[暖身賽 R2 演練篇，主機被刪、重建、停機和灌記憶體]]

#### AWS Config：設定紀錄和合規

記錄資源設定怎麼變化，用規則檢查合不合規定，不合規就通知。

```mermaid
flowchart LR
  n0["VPC、S3 的設定改了"]:::o
  n1["AWS Config 記錄"]:::hl
  n2["規則檢查"]:::o
  n3["不合規就通知"]:::o
  n0 --> n1
  n1 --> n2
  n2 --> n3
  classDef hl fill:#E7157B,stroke:#E7157B,color:#ffffff,stroke-width:3px
  classDef o fill:#ffffff,stroke:#879196,color:#232f3e
```

實作或筆記：[[雲端 2 AWS 常用服務整理]]

#### Systems Manager：不用 SSH 管主機　✅ 做過

Session Manager 不開 22 埠也能進主機，Run Command 一次對很多台下指令。

```mermaid
flowchart LR
  n0["Session Manager"]:::o
  n1["不用開 22 埠"]:::o
  n2["進到主機下指令"]:::o
  n0 --> n1
  n1 --> n2
  n3["RDS 的連線主機"]:::o
  n4["Session Manager 連進去"]:::o
  n5["再連 RDS"]:::o
  n3 --> n4
  n4 --> n5
  classDef hl fill:#E7157B,stroke:#E7157B,color:#ffffff,stroke-width:3px
  classDef o fill:#ffffff,stroke:#879196,color:#232f3e
```

實作或筆記：[[暖身賽 R2 建置篇，在 AWS 上開 Luanti 遊戲伺服器]]、[[RDS 1-1 用 CloudFormation 備好放資料庫的雲端環境]]

#### CloudFormation：用範本建資源　✅ 做過

把 VPC、S3、EC2 寫成 YAML 範本，一次建成堆疊；改設定用變更集。

```mermaid
flowchart LR
  n0["上傳範本"]:::o
  n1["建立堆疊"]:::o
  n2["一次建好 S3 和 VPC"]:::o
  n0 --> n1
  n1 --> n2
  n3["變更集"]:::o
  n4["先看會改到什麼"]:::o
  n5["再執行"]:::o
  n3 --> n4
  n4 --> n5
  n6["主控台手動改"]:::o
  n7["漂移偵測"]:::o
  n8["抓出 MODIFIED"]:::o
  n6 --> n7
  n7 --> n8
  n9["範本加 IAM 角色和 EC2"]:::o
  n10["原本的資源不動"]:::o
  n9 --> n10
  classDef hl fill:#2E73B8,stroke:#2E73B8,color:#ffffff,stroke-width:3px
  classDef o fill:#ffffff,stroke:#879196,color:#232f3e
```

實作或筆記：[[CloudFormation 單元 1 第一次部署，用一份範本建出 S3 和 VPC]]、[[CloudFormation 單元 2 用變更集開版本控制，再用漂移偵測抓出手動修改]]、[[CloudFormation 單元 3 用變更集加上 IAM 角色和 EC2]]、[[CloudFormation 的五種用途]]、[[RDS 1-1 用 CloudFormation 備好放資料庫的雲端環境]]、[[暖身賽 R2 建置篇，在 AWS 上開 Luanti 遊戲伺服器]]

#### AWS Budgets：預算和帳單警示　✅ 做過

設定每個月想花多少錢，快超過就寄信，免得忘了關機收到帳單。

```mermaid
flowchart LR
  n0["每月 5 美元預算"]:::o
  n1["快超過"]:::o
  n2["寄信通知"]:::o
  n0 --> n1
  n1 --> n2
  n3["課程結束"]:::o
  n4["收尾清理"]:::o
  n5["確認沒有東西還在收費"]:::o
  n3 --> n4
  n4 --> n5
  classDef hl fill:#7AA116,stroke:#7AA116,color:#ffffff,stroke-width:3px
  classDef o fill:#ffffff,stroke:#879196,color:#232f3e
```

實作或筆記：[[AWS 第 1 章 建課程專案，設定每月 5 美元預算]]、[[AWS 第 10 章 收尾清理，把課程資源刪乾淨]]、[[RDS 8-1 留最終快照，把收費的資源清乾淨]]

## 本章重點

- 一張大圖放了 24 個常用的 AWS 服務，分成網路、運算儲存和資料庫、安全和權限、監控管理和部署四類。
- 點一個服務，大圖上跟它有關的線會亮起來，看得出它跟誰連在一起。
- 每個服務下面都有自己的流程圖，看它前後接了什麼。
- 不知道某個服務在整體裡的位置時，先回來看這張圖。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[雲端 4 DevOps 簡單介紹]]
- 回到目錄：[[1 觀念筆記/3 雲端/1 觀念整理/index|雲端觀念]]

## 相關筆記

- [[雲端 2 AWS 常用服務整理]]：服務照用途分類，附 GCP、Azure 對照
- [[雲端 6 AWS 課堂白板圖解]]：老師的 AWS 白板改畫成流程圖
- [[VPC 1 怎麼運作，封包從網際網路走到 EC2]]：網路那一塊的細節，附動畫
- [[雲端 7 雲端與 DevOps 全流程圖，把四篇白板圖解串成一條路]]：從寫程式到 AWS 上線的整條路
%% AI 管理區：結束 %%
