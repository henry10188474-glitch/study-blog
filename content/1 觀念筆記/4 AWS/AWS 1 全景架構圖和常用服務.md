---
title: AWS 1 全景架構圖和常用服務
date: 2026-12-30
tags:
  - 雲端
  - 雲端/AWS
description: "一張可以點的 AWS 全景架構圖（24 個服務、照課程看），常用服務照用途分類和 GCP、Azure 對照，最後有四個複習整個 AWS 的演練"
aliases:
  - "1 觀念筆記/3 雲端/1 觀念整理/雲端 2 AWS 全景架構圖和常用服務"
  - "雲端 2 AWS 全景架構圖和常用服務"
  - "1 觀念筆記/3 雲端/雲端 2 AWS 常用服務整理"
  - "雲端/AWS 常用服務整理"
  - "1 觀念筆記/3 雲端/1 觀念整理/雲端 2 AWS 常用服務整理"
  - "雲端 2 AWS 常用服務整理"
  - "1 觀念筆記/3 雲端/雲端 11 AWS 全景架構圖，每個服務長什麼樣子"
  - "1 觀念筆記/3 雲端/1 觀念整理/雲端 11 AWS 全景架構圖，每個服務長什麼樣子"
  - "雲端 11 AWS 全景架構圖，每個服務長什麼樣子"
draft: false
---

> [!abstract] 這篇在整理什麼
> AWS 的服務有好幾百個，名字又很像。這篇先用一張大的全景架構圖看每個服務在整個架構裡的位置，點一個服務就把它串出來；再照「拿來做什麼」分類整理最常用的服務、附上 GCP 和 Azure 的對照；最後用四個演練複習。

## 一、AWS 全景架構圖

點大圖上任何一個服務（或下面的按鈕），跟它有關的線會亮起來、其他的變淡，下面出現它自己的流程圖。再點一次同一個服務，或點空白的地方，回到全部。

最上面的「🧭 照課程看」可以選 AWS 實作、CloudFormation、RDS 實作或暖身賽，一章一章看每一章用到了哪些服務：橘色是這一章用到的，虛線框是前面已經用過的，也可以按自動播放。

<iframe src="../../static/animations/aws-map.html" width="100%" height="1000" style="border:0;border-radius:8px" loading="lazy" title="AWS 全景架構圖"></iframe>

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

## 二、運算：讓程式跑起來

- **EC2（Elastic Compute Cloud）**：租一台虛擬機，自己選作業系統、CPU、記憶體。屬於 IaaS。

> [!note]- 點開看細節
> - **Auto Scaling**：照負載自動加開或關掉 EC2，例如 CPU 超過 70% 就多開一台。
>
> - **ELB（Elastic Load Balancing）**：負載平衡器，把進來的流量平均分給後面好幾台機器。其中 ALB 看 HTTP 網址分流，NLB 處理 TCP/UDP。
>
> - **Lambda**：Serverless，上傳一段程式，有事件（例如有人上傳檔案、有 HTTP 請求）才執行，照執行時間收費。
>
> - **Elastic Beanstalk**：PaaS，把程式丟上去，它幫你開 EC2、負載平衡、Auto Scaling。

## 三、儲存：把檔案放好

| 服務 | 類型 | 像什麼 | 用在哪 |
|---|---|---|---|
| S3 | 物件儲存 | 無限大的網路硬碟，一個檔案一個網址 | 圖片、備份、靜態網站 |
| EBS | 區塊儲存 | 插在 EC2 上的硬碟 | EC2 的系統碟、資料碟 |
| EFS | 檔案儲存 | 很多台 EC2 可以一起掛的共用資料夾 | 共用檔案 |

> [!warning] S3 權限
> S3 的檔案預設是私有的。新聞上常看到的「資料外洩」，很多都是有人把 S3 設成公開。對照 [[雲端 1 雲端運算的服務模式與部署模式|責任分擔模型]]，這是使用者自己的責任。

## 四、網路：機器之間怎麼連

- **VPC（Virtual Private Cloud）**：在雲端圈出一塊自己的私有網路，自己決定 IP 範圍（例如 `10.0.0.0/16`）。

> [!note]- 點開看細節
> - **子網路（Subnet）**：VPC 再切小，切法跟 [[3-1 VLAN 與子網路切割|子網路切割]] 一樣。能直接連網際網路的叫公有子網路，連不到的叫私有子網路（資料庫通常放這裡）。
>
> - **Internet Gateway**：VPC 對外的大門，公有子網路要靠它上網。
>
> - **NAT Gateway**：讓私有子網路的機器可以「出去」下載更新，但外面連不進來。
>
> - **安全群組（Security Group）**：綁在 EC2 上的防火牆，只寫「允許」的規則，而且會記住連線狀態（有狀態，回應的封包自動放行）。
>
> - **網路 ACL（NACL）**：綁在子網路上的防火牆，可以寫允許和拒絕，不記狀態（無狀態，進出都要各寫一條）。
>
> - **Route 53**：DNS 服務，把網域名稱對應到 IP。
>
> - **CloudFront**：CDN，把網站內容快取到世界各地的節點，讓使用者從最近的地方拿。

```mermaid
%%{init: {'flowchart': {'curve': 'step'}}}%%
flowchart LR
  U[使用者]:::aws_plain --> IGW[Internet Gateway]:::aws_network
  subgraph VPC 10.0.0.0/16
    subgraph 公有子網路
      ALB[負載平衡器]:::aws_plain --> EC2a[EC2]:::aws_compute
      ALB --> EC2b[EC2]:::aws_compute
      NAT[NAT Gateway]:::aws_network
    end
    subgraph 私有子網路
      DB[(RDS 資料庫)]:::aws_database
    end
    EC2a --> DB
    EC2b --> DB
  end
  IGW --> ALB
  style VPC fill:#ffffff,stroke:#248814,color:#248814
  style 公有子網路 fill:#E9F3E6,stroke:#E9F3E6,color:#248814
  style 私有子網路 fill:#E6F2F8,stroke:#E6F2F8,color:#147EBA
  classDef aws_compute fill:#ED7100,stroke:#ED7100,color:#ffffff
  classDef aws_database fill:#3B48CC,stroke:#3B48CC,color:#ffffff
  classDef aws_network fill:#8C4FFF,stroke:#8C4FFF,color:#ffffff
  classDef aws_plain fill:#ffffff,stroke:#232f3e,color:#16191f
  style VPC fill:#ffffff,stroke:#248814,color:#248814
  style 公有子網路 fill:#E9F3E6,stroke:#E9F3E6,color:#248814
  style 私有子網路 fill:#E6F2F8,stroke:#E6F2F8,color:#147EBA
```

> [!tip]- 圖上的名詞看不懂？點開看註解
> - **VPC**：Virtual Private Cloud，在 AWS 上圈出一塊自己的私有網路，裡面的主機預設跟別人隔開
> - **Subnet（子網路）**：把 VPC 再切成小塊；公有子網路可以直接連網際網路，私有子網路外面連不進來
> - **Internet Gateway**：VPC 通往網際網路的大門，公有子網路要靠它才能上網
> - **NAT Gateway**：讓私有子網路的機器可以「主動連出去」（例如下載更新），但外面還是連不進來
> - **負載平衡器（Load Balancer）**：站在多台主機前面，把使用者的連線平均分給後面的主機，一台壞了就不送給它
> - **EC2**：Elastic Compute Cloud，AWS 的虛擬主機，可以想成租一台雲端上的電腦
> - **RDS**：Relational Database Service，AWS 幫你管好的資料庫（例如 MySQL），備份、更新都由 AWS 處理

## 五、資料庫

- **RDS**：託管的關聯式資料庫（MySQL、PostgreSQL 等），備份、更新、故障切換 AWS 幫你處理。

- **DynamoDB**：NoSQL 的鍵值資料庫，不用管伺服器，讀寫很快。

- **ElastiCache**：放在記憶體裡的快取（Redis 等），讓常用的資料不用每次都去查資料庫。

## 六、帳號和權限：IAM

**IAM（Identity and Access Management）** 管「誰可以做什麼」，是最重要、也最容易設錯的服務。

> [!note]- 點開看細節
> - **使用者（User）**：一個人或一支程式的帳號。
>
> - **群組（Group）**：把權限一樣的使用者放在一起，權限設在群組上。
>
> - **角色（Role）**：給「服務」用的身分。例如讓 EC2 可以讀 S3，就給 EC2 一個角色，不要把金鑰寫在程式裡。
>
> - **政策（Policy）**：一份 JSON，寫允許或拒絕哪些動作。
>
> > [!tip] 幾個一定要做的
> > - **根帳號（root）不要拿來日常使用**，開好 MFA 之後就收起來。
> > - **最小權限原則**：只給剛好夠用的權限，不要一開始就給 `AdministratorAccess`。
> > - 金鑰不要推上 GitHub，推上去了要先作廢，順序可以看 [[實作 5-2 不小心推出敏感檔案時的補救]]。

## 七、監控和紀錄

- **CloudWatch**：看 CPU、流量這些指標、收日誌、設告警。概念跟 [[監控實作紀錄總覽|Prometheus]] 很像，只是 AWS 幫你架好了。

- **CloudTrail**：記錄「誰在什麼時候對帳號做了什麼操作」，出事的時候查是誰改的。

## 八、容器相關

- **ECR**：放映像檔的倉庫，跟 Docker Hub 一樣的角色，只是在 AWS 裡面。

- **ECS**：AWS 自己的容器管理服務。

- **EKS**：AWS 託管的 Kubernetes，詳細看 [[K8s 2 Kubernetes 入門，架構和為什麼需要它]]。

- **Fargate**：搭配 ECS 或 EKS，連跑容器的機器都不用管。

## 九、三家雲端對照

| 用途 | AWS | GCP | Azure |
|---|---|---|---|
| 虛擬機 | EC2 | Compute Engine | Virtual Machines |
| 物件儲存 | S3 | Cloud Storage | Blob Storage |
| 私有網路 | VPC | VPC | Virtual Network |
| 關聯式資料庫 | RDS | Cloud SQL | Azure SQL Database |
| Serverless | Lambda | Cloud Functions | Azure Functions |
| 託管 Kubernetes | EKS | GKE | AKS |
| 映像檔倉庫 | ECR | Artifact Registry | Container Registry |
| 監控 | CloudWatch | Cloud Monitoring | Azure Monitor |
| 帳號權限 | IAM | IAM | Entra ID + RBAC |
| DNS | Route 53 | Cloud DNS | Azure DNS |

> [!note]- 點開看細節
> > [!note] 價錢和名稱會變
> > 雲端服務更新很快，名稱和收費方式都有可能改。真的要用之前，以官方文件為準。
>
> > [!tip] 全景圖
> > 這些服務放在同一張架構圖裡長什麼樣子，可以看 [[AWS 1 全景架構圖和常用服務]]，每個服務都能點開看自己的架構圖。

## 十、動手做的紀錄

每個常用服務都有單獨一篇，各有一個互動動畫和一個玩法不一樣的演練：

| 服務 | 單獨一篇 | 演練玩法 |
|---|---|---|
| EC2 | [[AWS 2 EC2，雲端上租一台主機]] | 連不上急診室：用有限的檢查找出卡在哪一站 |
| S3 | [[AWS 3 S3，放檔案的儲存貯體]] | 倉庫管理員：在模擬主控台處理工單 |
| IAM | [[AWS 4 IAM，誰可以做什麼]] | 權限配給員：權限給剛好，不多不少 |
| CloudWatch | [[AWS 5 CloudWatch，看指標、收 Log、設警報]] | 警報調校師：拉門檻讓警報剛好響 |
| SNS | [[AWS 6 SNS，一則通知發給所有訂閱的人]] | 通知配線員：把警報、主題和人接起來 |
| CloudTrail | [[AWS 7 CloudTrail，查誰在什麼時候改了什麼]] | 事件紀錄調查員：用最少篩選抓到兇手 |
| CloudFormation | [[AWS 8 CloudFormation，用範本蓋整組資源]] | 變更集預言家：預言 Add、Modify、Replace |
| VPC | [[1 觀念筆記/4 AWS/1 VPC/index\|VPC 網路]] | VPC 工地：自己蓋網路再模擬 |
| RDS | [[資料庫 3 RDS 課堂白板圖解，建好之後要顧的六件事]] | 事故分流台：把狀況丟到對的分支 |

照這篇的 IAM、S3、VPC、EC2、CloudWatch、CloudTrail 實際做一次的紀錄，在 [[2 實作紀錄/4 AWS實作/index|AWS 實作]]，每一章做了什麼都列在那個目錄裡。

## 十一、演練：複習整個 AWS

不是考實作步驟，是複習 AWS 每個服務做什麼、請求怎麼走、架構怎麼組。四個遊戲分開玩，想複習哪一塊就玩哪一個；答錯的題目會記在你的瀏覽器，下次先考。服務的資料跟上面的全景架構圖是同一套。

### 🔎 AWS 猜猜我是誰

線索從模糊到明顯一條一條打開，從 24 個服務裡猜是哪一個，越早猜中分數越高。

> [!example] 🎮 到演練場玩：[[1 AWS 猜猜我是誰|AWS 猜猜我是誰]]
### 🗺️ AWS 請求的旅程

在 AWS 架構圖上依序點出一個請求經過的服務：使用者看網頁、自動部署、警報通知、自動擴展、私有主機連外、讀 S3 不出 VPC、先拿密碼再連資料庫、用範本建環境。

> [!example] 🎮 到演練場玩：[[2 AWS 請求的旅程|AWS 請求的旅程]]
### ⚡ AWS 這件事交給誰

需求一個一個跳出來，10 秒內點出負責的服務，連續答對有加分。

> [!example] 🎮 到演練場玩：[[3 AWS 這件事交給誰|AWS 這件事交給誰]]
### 📐 AWS 架構師接案

幫三位客戶（課程網站、縮圖小工具、容器 API）挑服務，有時候答案是「不需要」，交件後每一格都會說明為什麼。

> [!example] 🎮 到演練場玩：[[4 AWS 架構師接案|AWS 架構師接案]]
## 本章重點

- 運算看 EC2、Lambda，儲存看 S3、EBS，網路看 VPC、Route 53、CloudFront。
- 資料庫最常用的是 RDS，AWS 幫忙處理備份、更新和故障切換。
- IAM 管「誰可以做什麼」，是最重要也最容易設錯的服務。
- CloudWatch 看指標、收日誌、設告警；CloudTrail 記錄誰做了什麼操作。
- GCP 和 Azure 都有對應的服務，名字不同但觀念一樣。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
- 一張大圖放了 24 個常用的 AWS 服務，分成網路、運算儲存和資料庫、安全和權限、監控管理和部署四類。
- 點一個服務，大圖上跟它有關的線會亮起來，看得出它跟誰連在一起。
- 每個服務下面都有自己的流程圖，看它前後接了什麼。
- 不知道某個服務在整體裡的位置時，先回來看這張圖。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 下一篇：[[AWS 2 EC2，雲端上租一台主機]]
- 回到目錄：[[1 觀念筆記/4 AWS/index|AWS]]

## 相關筆記

- [[雲端 1 雲端運算的服務模式與部署模式]]
- [[雲端 2 監控的三種資料，指標、日誌、追蹤]]
- [[K8s 2 Kubernetes 入門，架構和為什麼需要它]]
%% AI 管理區：結束 %%
