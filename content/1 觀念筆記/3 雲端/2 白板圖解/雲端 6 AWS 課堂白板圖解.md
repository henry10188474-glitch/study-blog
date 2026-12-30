---
title: 雲端 6 AWS 課堂白板圖解
date: 2026-12-22
tags:
  - 雲端
  - 實作
  - CI-CD
  - 資安/Trivy
description: "AWS 相關的圖解全部放這一篇，照上課順序分五部分：AWS 課堂白板（EC2、VPC、CloudWatch、部署權限）、白板（二）（VPC 大樓比喻、S3 儲存架構）、課程回顧（上雲五件事、CloudFormation、DevSecOps、Trivy、團隊協作），以及自己畫的 AWS 架構和工作環境架構圖"
aliases:
  - "1 觀念筆記/3 雲端/雲端 6 AWS 課堂白板圖解"
  - "雲端/AWS 課堂白板圖解（二），VPC 用大樓來比喻、在 S3 上搭儲存架構"
  - "雲端/AWS 課程回顧白板圖解，從架構、CloudFormation 到 DevSecOps"
  - "雲端/AWS 架構和部署流程圖，從地端上雲到 GitHub 自動部署"
  - "雲端/工作環境架構流程圖，我的學習環境和公司的開發到正式環境"
  - "雲端/AWS 課堂白板圖解"
draft: false
---

> [!abstract] 這篇在整理什麼
> AWS 相關的圖解全部放這一篇，照上課順序分五部分：AWS 課堂白板（EC2、VPC、CloudWatch、部署權限）、白板（二）（VPC 大樓比喻、S3 儲存架構）、課程回顧（上雲五件事、CloudFormation、DevSecOps、Trivy、團隊協作），以及自己畫的 AWS 架構和工作環境架構圖。

AWS 課的白板和我自己畫的架構圖原本分成 5 篇，現在全部合在這一篇，照上課順序排。服務的介紹在 [[雲端 2 AWS 常用服務整理]]，實際操作在 [[AWS 實作紀錄總覽]]，指令在 [[雲端 8 AWS 指令速查，EC2、VPC、S3、CloudWatch 和 CloudFormation]]。

> [!info] 怎麼看這篇
> - 每個主題都照同一個順序：老師白板原圖 → 流程圖 → 流程步驟解說 → 容易搞混的地方。只放看懂觀念需要的東西。
> - 流程圖的顏色：**紫色**是人，**藍色**是機器、本機或檔案，**綠色**是 AWS 的服務，**黃色**是自動執行的步驟或要做的決定，**紅色**是要特別注意的地方。
> - 老師白板原圖預設是收起來的，點一下標題就會展開。看不清楚的字會標「（看不清楚）」。照片裡同學和線上會議畫面已經裁掉。
> - 文章很長，用右邊的「目錄」可以直接跳到想看的主題。

## 一、這篇有哪些部分

| 編號 | 主題 |
|---|---|
| **第一部分** | **AWS 課堂白板（12/22）** |
| 01 | 虛擬機對照 EC2 |
| 02 | 一台 EC2 由哪些東西組成 |
| 03 | 一個請求怎麼走進 VPC |
| 04 | CloudWatch：從資料到警報 |
| 05 | 從 GitHub 部署到 EC2，權限和紀錄 |
| **第二部分** | **AWS 課堂白板（二）（12/25）** |
| 01 | VPC 的核心名詞，用大樓來比喻 |
| 02 | 在 S3 上搭儲存架構 |
| **第三部分** | **課程回顧白板（12/25）** |
| 01 | 一個服務上雲要顧的五件事 |
| 02 | CloudFormation 範本的三個區塊 |
| 03 | 堆疊、漂移和變更集 |
| 04 | 部署流水線，加上 IaC 和 DevSecOps |
| 05 | 成品的安全檢測：Trivy 掃描映像檔 |
| 06 | 多人加 Agent 的團隊協作和上線流程 |
| **第四部分** | **自己畫的 AWS 架構和部署流程圖** |
| 01 | 從地端搬上 AWS 的基本架構 |
| 02 | DevOps 的工作循環 |
| 03 | 用 GitHub Actions 把設定部署到 EC2 |
| **第五部分** | **自己畫的工作環境架構圖** |
| 01 | 我的學習環境 |
| 02 | 公司的開發到正式環境 |
| 03 | 兩個環境對照 |

---

## 二、AWS 課堂白板（12/22）

老師在 AWS 課畫的 7 張白板，整理成 5 個主題：虛擬機對照 EC2、EC2 的組成、請求怎麼走進 VPC、CloudWatch 監控，以及從 GitHub 部署到 EC2 時的權限和紀錄。

### 01　虛擬機對照 EC2

#### 老師白板原圖

> [!example]- 2757.jpg：虛擬機和 EC2 對照（點開展開）
> ![[附件/aws-whiteboards/原照/2757.jpg]]

#### 流程圖

```mermaid
flowchart LR
  subgraph vm [以前學的虛擬化]
    p[虛擬設備平台]:::local --> img[虛擬映像]:::local --> m[虛擬機]:::local
    m --> disk[虛擬硬碟]:::local
    m --> nic[網卡]:::local --> fw[防火牆]:::local
    m --- name[命名]:::local
  end
  subgraph aws [AWS 的說法]
    mk[Marketplace]:::cloud --> ami[AMI]:::cloud --> ins[Instance]:::cloud
    ins --> ebs[EBS]:::cloud
    ins --> eni[ENI 彈性網路介面]:::cloud --> sg[Security Group]:::cloud
    ins --- tag[Tag]:::cloud
    kp[Key pair]:::bad --> sg
  end
  classDef local fill:#dbeafe,stroke:#2563eb,color:#172554
  classDef cloud fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef bad fill:#fee2e2,stroke:#dc2626,color:#450a0a
```

> [!tip]- 圖上的名詞看不懂？點開看註解
> - **Security Group（安全群組）**：掛在 EC2 上的防火牆，規定哪些埠、哪些來源可以連進來，預設全部擋掉
> - **ENI（彈性網路介面）**：EC2 的虛擬網卡，IP 和安全群組其實是綁在它身上
> - **Instance（執行個體）**：用 EC2 開出來的「一台」主機就叫一個 Instance
> - **AMI**：Amazon Machine Image，開 EC2 用的系統映像檔，裡面已經裝好作業系統（例如 Ubuntu），開機就用它複製出一台主機
> - **Marketplace**：AWS 的映像檔商店，可以找到別人做好的 AMI（例如已經裝好 WordPress 的系統），有些要付費
> - **Key pair（金鑰對）**：用 SSH 登入 EC2 用的一組鑰匙，公鑰放在主機上，私鑰自己保管，弄丟就登不進去
> - **EBS**：Elastic Block Store，掛在 EC2 上的雲端硬碟，主機關機資料還在，也可以拔下來接到別台
> - **Tag（標籤）**：貼在資源上的「名稱＝值」標記，例如 Project=course-site，可以用來找資源、分攤帳單

> [!abstract]- 流程步驟解說（點開看每一步）
> 1. 老師把左邊（以前學 VirtualBox 那套）和右邊（AWS）並排寫，一個一個對起來。
>
> 2. 虛擬設備平台 → **Marketplace**：去哪裡挑系統。
>
> 3. 虛擬映像 → **AMI**：開機要用的系統映像檔。
>
> 4. 虛擬機 → **Instance**（就是 EC2 的一台機器）。
>
> 5. 虛擬硬碟 → **EBS**；網卡 → **ENI**；防火牆 → **Security Group**；命名 → **Tag**。
>
> 6. 多出來的是 **Key pair**：AWS 上連進機器要用金鑰，不是帳號密碼。

#### 容易搞混的地方

- **Tag 不只是取名字**：`Name` 只是其中一個標籤，後面帳務、權限也會用到標籤（見 02）。

- **Security Group 掛在網卡上**：所以它管的是進出這張網卡的流量，不是整個子網路。

---

### 02　一台 EC2 由哪些東西組成

#### 老師白板原圖

老師是一邊講一邊往上加，所以有三張，越後面越完整。

> [!example]- 2758.jpg：EC2 剛開始畫（點開展開）
> ![[附件/aws-whiteboards/原照/2758.jpg]]

> [!example]- 2759.jpg：加上 IP、租賃方式和備份（點開展開）
> ![[附件/aws-whiteboards/原照/2759.jpg]]

> [!example]- 2760.jpg：完整版，加上 User data、Metadata、Instance store、帳務（點開展開）
> ![[附件/aws-whiteboards/原照/2760.jpg]]

#### 流程圖

```mermaid
flowchart TD
  mk[Marketplace]:::cloud --> ami[AMI]:::cloud --> ins[Instance]:::local
  ins -->|開機自動化| ud[User data 自動化安裝]:::step
  ud --> meta[Metadata 169.254.169.254<br/>取得自己的資訊]:::step
  ins --> buy[機器租賃<br/>On-Demand / Reservation / Spot]:::cloud
  ins --> size[機器規格<br/>micro 等，CPU 和記憶體]:::cloud
  ins --> ebs[EBS 硬碟<br/>關機資料還在]:::cloud
  ins --> store[Instance store<br/>關機資料就沒了]:::bad
  ebs --> bak[備份策略]:::cloud
  ins --> eni[ENI]:::cloud --> ip[IP]:::cloud
  ip --> ip1[臨時外部 IP]:::cloud
  ip --> ip2[彈性外部 IP]:::cloud
  eni --> sg[Security Group]:::cloud
  kp[Key pair]:::bad --> login([系統連線]):::person
  ins --> tag[Tag]:::cloud
  tag --> perm[權限]:::cloud
  tag --> bill[帳務<br/>cost allocation by tag]:::cloud
  classDef person fill:#ede9fe,stroke:#7c3aed,color:#2e1065
  classDef local fill:#dbeafe,stroke:#2563eb,color:#172554
  classDef cloud fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef step fill:#fef3c7,stroke:#d97706,color:#451a03
  classDef bad fill:#fee2e2,stroke:#dc2626,color:#450a0a
```

> [!tip]- 圖上的名詞看不懂？點開看註解
> - **Security Group（安全群組）**：掛在 EC2 上的防火牆，規定哪些埠、哪些來源可以連進來，預設全部擋掉
> - **ENI（彈性網路介面）**：EC2 的虛擬網卡，IP 和安全群組其實是綁在它身上
> - **Elastic IP（彈性外部 IP）**：固定不變的公有 IP，主機停機再開機也不會變；沒有綁在主機上會另外收費
> - **臨時外部 IP**：EC2 開機時自動拿到的公有 IP，停機再開機就會換一個
> - **Instance（執行個體）**：用 EC2 開出來的「一台」主機就叫一個 Instance
> - **AMI**：Amazon Machine Image，開 EC2 用的系統映像檔，裡面已經裝好作業系統（例如 Ubuntu），開機就用它複製出一台主機
> - **Marketplace**：AWS 的映像檔商店，可以找到別人做好的 AMI（例如已經裝好 WordPress 的系統），有些要付費
> - **機器規格（Instance type）**：主機的大小，例如 t3.micro 是 2 顆虛擬 CPU、1GB 記憶體，越大越貴
> - **On-Demand／Reservation／Spot**：三種付費方式：隨開隨付最彈性；預約一到三年比較便宜；Spot 撿 AWS 的空閒機器最便宜，但可能被收回
> - **Key pair（金鑰對）**：用 SSH 登入 EC2 用的一組鑰匙，公鑰放在主機上，私鑰自己保管，弄丟就登不進去
> - **User data**：開 EC2 時先寫好的一段腳本，主機第一次開機會自動執行，例如自動裝 Docker
> - **Metadata（169.254.169.254）**：EC2 內部才連得到的特殊網址，主機可以從這裡查到自己的 ID、IP、角色權限
> - **EBS**：Elastic Block Store，掛在 EC2 上的雲端硬碟，主機關機資料還在，也可以拔下來接到別台
> - **Instance store**：主機本身附的暫存硬碟，速度快，但主機停機資料就沒了
> - **Tag（標籤）**：貼在資源上的「名稱＝值」標記，例如 Project=course-site，可以用來找資源、分攤帳單

> [!abstract]- 流程步驟解說（點開看每一步）
> 1. **從 Marketplace 挑 AMI**，用 AMI 開出一台 Instance。
>
> 2. **選怎麼租**：On-Demand 用多少付多少；Reservation 先約定長期用，比較便宜；Spot 撿便宜的閒置機器，但隨時可能被收回。
>
> 3. **選規格**：像 t3.micro 這種小台的，CPU、記憶體比較少。
>
> 4. **硬碟**：EBS 是另外接上去的硬碟，關機資料還在，要規劃備份；Instance store 是機器本身的暫存空間，關機就沒了。
>
> 5. **網路**：ENI 上面有 IP。臨時的外部 IP 停機再開會換；要固定就用彈性 IP。外面進來要先過 Security Group。
>
> 6. **連進去**：用 Key pair 才能連進系統。
>
> 7. **開機自動化**：User data 是開機時自動跑的腳本，用來自動安裝。腳本裡可以去問 Metadata（`169.254.169.254`）拿這台機器自己的資訊。
>
> 8. **Tag**：拿來分權限，也拿來分帳，可以照標籤算出每個專案花多少錢。

#### 容易搞混的地方

- **停止再啟動，外部 IP 會變**：第九章網站連不上時，我第一件查的事就是 IP 有沒有換。要固定 IP 才需要彈性 IP。

- **User data 只在第一次開機跑**：我在第六章就是因為從 PDF 複製腳本被斷行，照片同步才失敗，事後要進機器自己修。

- **Instance store 不是 EBS**：要留下來的資料不能放在 Instance store。

- 白板左上角還有 DMZ、單一（看不清楚）這幾個字，老師是在講對外服務要放在哪一區，這張沒有展開講。

---

### 03　一個請求怎麼走進 VPC

#### 老師白板原圖

> [!example]- 2756.jpg：VPC 網路（點開展開）
> ![[附件/aws-whiteboards/原照/2756.jpg]]

#### 流程圖

```mermaid
flowchart TB
  req([使用者的請求]):::person --> net[Internet 網際網路]:::person
  net <--> igw
  subgraph vpc [AWS VPC 虛擬私有網路]
    igw[Internet Gateway<br/>網際網路閘道]:::cloud
    subgraph pub [Public Subnet 公有子網路]
      rt1[公有子網路的路由表]:::cloud --> nacl[NACL<br/>子網路的防火牆]:::cloud --> sg[Security Group]:::cloud --> web[EC2 網頁伺服器]:::local
      nat[NAT Gateway]:::cloud
    end
    subgraph pri [Private Subnet 私有子網路]
      app[EC2 應用程式伺服器]:::local
    end
    rt2[私有子網路的路由表]:::cloud
    ep[VPC Endpoint]:::cloud
    web -->|內部連線| app
    app --> rt2
    rt2 -->|要連外| nat
    nat -->|經過大門出去| igw
    rt2 -->|要連 S3| ep
  end
  igw --> rt1
  ep --> s3[(Amazon S3<br/>在 VPC 外面)]:::cloud
  subgraph more [VPC 還可以搭配]
    direction TB
    peer[VPC Peering<br/>跟其他 VPC 走內網互通<br/>例如廠商的 VPC]:::cloud
    share[VPC Sharing<br/>把子網路共用給<br/>組織內其他 AWS 帳號]:::cloud
    logs[VPC Flow Logs<br/>記錄進出 VPC 的流量]:::step
  end
  vpc -.- more
  classDef person fill:#ede9fe,stroke:#7c3aed,color:#2e1065
  classDef local fill:#dbeafe,stroke:#2563eb,color:#172554
  classDef cloud fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef step fill:#fef3c7,stroke:#d97706,color:#451a03
```

> [!tip]- 圖上的名詞看不懂？點開看註解
> - **VPC**：Virtual Private Cloud，在 AWS 上圈出一塊自己的私有網路，裡面的主機預設跟別人隔開
> - **Subnet（子網路）**：把 VPC 再切成小塊；公有子網路可以直接連網際網路，私有子網路外面連不進來
> - **Route Table（路由表）**：子網路的「交通指引」，決定封包要往哪裡送，例如往網際網路就送到 Internet Gateway
> - **Internet Gateway**：VPC 通往網際網路的大門，公有子網路要靠它才能上網
> - **NAT Gateway**：讓私有子網路的機器可以「主動連出去」（例如下載更新），但外面還是連不進來
> - **Security Group（安全群組）**：掛在 EC2 上的防火牆，規定哪些埠、哪些來源可以連進來，預設全部擋掉
> - **NACL**：Network ACL，掛在子網路上的防火牆，比安全群組多一層，可以設定「允許」和「拒絕」
> - **VPC Endpoint**：讓 VPC 裡的機器不經過網際網路，直接走 AWS 內部網路連到 S3 這類服務
> - **Public Subnet／Private Subnet**：公有子網路的路由表有通往 Internet Gateway 的路，外面連得進來；私有子網路沒有，外面連不進來
> - **EC2 網頁伺服器／應用程式伺服器**：常見的兩層架構，網頁伺服器負責接客人，應用程式伺服器負責真正的運算，放在私有子網路比較安全
> - **VPC Peering**：把兩個 VPC 接起來，讓它們用內部網路互相連線，例如連到廠商的 VPC
> - **VPC Sharing**：同一個公司裡，把一個 VPC 的子網路分享給其他部門的帳號一起用
> - **VPC Flow Logs**：記錄進出 VPC 的連線（誰連誰、允許還是拒絕），出事時用來查
> - **S3**：Simple Storage Service，放檔案的雲端倉庫，照片、備份、網站檔案都可以放，不用開主機

> [!abstract]- 流程步驟解說（點開看每一步）
> 1. 外面的請求經過網際網路，先到 **Internet Gateway**，這是 VPC 對外的大門。
>
> 2. **公有子網路的路由表**決定封包往哪裡送。路由表是查方向用的「地圖」，不是一台真的設備，這裡照老師白板畫成一站，方便看順序。
>
> 3. 進子網路前先過 **NACL**，這是整個子網路的防火牆。
>
> 4. 到了機器前面再過 **Security Group**，才會到 **EC2 網頁伺服器**。
>
> 5. 網頁伺服器透過**內部連線**，把工作交給放在**私有子網路**的 **EC2 應用程式伺服器**，外面的人直接連不到它。
>
> 6. 應用程式伺服器要連外（例如更新套件），先查**私有子網路的路由表**，送到放在**公有子網路**的 **NAT Gateway**，再從 **Internet Gateway** 出去；外面的人還是連不進來。
>
> 7. 要連 S3，私有子網路的路由表會把它導到 **VPC Endpoint**，走 AWS 內部網路，不用繞到網際網路。S3 本身不在 VPC 裡面，Endpoint 只是通往它的內部通道。
>
> 8. VPC 還可以搭配：跟廠商的 VPC 互通用 **VPC Peering**；把子網路分給組織內其他帳號用 **VPC Sharing**；用 **VPC Flow Logs** 記下進出的流量，出事時可以查。

> [!abstract]- 路由表和防火牆對照（點開）
> > [!note] 這一段是我補充的
> > 白板上沒有寫，是為了把以前學的路由、ACL 串起來另外整理的。網段 10.0.0.0/16 只是舉例。
>
> **公有子網路的路由表**
>
> | 目的地（Destination） | 下一站（Target） | 意思 |
> | --- | --- | --- |
> | 10.0.0.0/16 | local | VPC 裡面的機器互相連，直接走內部 |
> | 0.0.0.0/0 | Internet Gateway | 其他所有地方，都從大門出去 |
>
> **私有子網路的路由表**
>
> | 目的地（Destination） | 下一站（Target） | 意思 |
> | --- | --- | --- |
> | 10.0.0.0/16 | local | VPC 裡面的機器互相連，直接走內部 |
> | 0.0.0.0/0 | NAT Gateway | 要連外，先交給 NAT Gateway 代連 |
> | S3 的網段清單（Prefix List） | VPC Endpoint（Gateway 型） | 要連 S3，走內部通道 |
>
> 所以同一台私有 EC2，跑 `apt update` 下載套件會走 NAT Gateway，讀 S3 的檔案會走 VPC Endpoint，是路由表幫它分開的。
>
> **NACL 和 Security Group 比一比**
>
> | 比較 | NACL | Security Group |
> | --- | --- | --- |
> | 管的範圍 | 整個子網路 | 單一台機器的網卡 |
> | 規則 | 可以「允許」也可以「拒絕」 | 只能「允許」，沒寫到的都擋 |
> | 回程的流量 | 不會記得連線（Stateless），回程也要另外開規則 | 會記得連線（Stateful），進來的連線回程自動放行 |
>
> NACL 跟以前在 Cisco 設的 ACL 很像，規則照編號由小到大比對。

#### 容易搞混的地方

- **NACL 和 Security Group**：NACL 管整個子網路，Security Group 管單一台機器的網卡。第九章刪掉的是 Security Group 的 80 埠規則，所以只有那台機器連不到。

- **有公有 IP 不代表連得到**：路由表要有往 Internet Gateway 的路。我第六章把 EC2 開在 private1 就是這樣連不到。

- **VPC Peering 不是接上就通**：兩邊的路由表都要加往對方網段的路，兩個 VPC 的網段也不能重疊。而且不能「借道」：A 接 B、B 接 C，A 還是連不到 C。

- **VPC Sharing 要透過 AWS RAM**：在 Resource Access Manager 裡把子網路分享出去，對象是同一個 AWS Organizations 裡的其他帳號。

- **VPC Flow Logs 只記「誰連誰」**：記的是來源、目的地、埠號、允許還是拒絕，不會記封包內容。連不到的時候看到 REJECT，就知道是被 NACL 或 Security Group 擋掉的。

- 白板右下角還畫了幾個小圖（Chandler（看不清楚）等），老師是補充講的，這裡沒有整理。

---

### 04　CloudWatch：從資料到警報

#### 老師白板原圖

> [!example]- 2761.jpg：CloudWatch 流程（點開展開）
> ![[附件/aws-whiteboards/原照/2761.jpg]]

#### 流程圖

```mermaid
flowchart LR
  subgraph ec2 [EC2]
    app[APP]:::local --> log[Log]:::local
    agent[Agent]:::step
    log --> agent
  end
  ec2 -->|主機指標| data[Data]:::cloud
  agent -->|記憶體、Log| data
  data --> metric[Metric]:::cloud
  metric --> alarm{Alarm}:::bad
  alarm --> mail([Email 通知]):::person
  alarm --> auto[自動處理]:::step --> event[Event<br/>Event-Driven Architecture]:::step
  metric --> dash[Dashboard<br/>決定一個應用要看哪些指標]:::cloud
  classDef person fill:#ede9fe,stroke:#7c3aed,color:#2e1065
  classDef local fill:#dbeafe,stroke:#2563eb,color:#172554
  classDef cloud fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef step fill:#fef3c7,stroke:#d97706,color:#451a03
  classDef bad fill:#fee2e2,stroke:#dc2626,color:#450a0a
```

> [!tip]- 圖上的名詞看不懂？點開看註解
> - **EC2**：Elastic Compute Cloud，AWS 的虛擬主機，可以想成租一台雲端上的電腦
> - **Agent（代理程式）**：裝在主機上的小程式，幫忙收集資料再送出去，例如 CloudWatch Agent 收記憶體和 Log
> - **Metric（指標）**：一直在變的數字，例如 CPU 使用率、在線人數，可以畫成折線圖
> - **Log（日誌）**：程式一行一行寫下的紀錄，例如誰連進來、哪裡出錯
> - **Alarm（警報）**：設定一個門檻，例如 CPU 超過 80%，超過就寄信或通知
> - **Dashboard（儀表板）**：把好幾個指標的圖表放在同一頁，一眼看出系統狀態
> - **Event-Driven（事件驅動）**：「發生某件事就自動做某件事」的設計，例如主機被停機就自動寄信

> [!abstract]- 流程步驟解說（點開看每一步）
> 1. EC2 本身會送出 CPU 這類主機指標。
>
> 2. 機器裡面的記憶體、應用程式的 Log，要先裝 **Agent** 才收得到。
>
> 3. 收進來的資料變成 **Metric**（指標）。
>
> 4. 指標超過門檻就觸發 **Alarm**，可以寄 **Email**，也可以接**自動處理**。自動處理再延伸下去就是事件驅動架構（Event-Driven Architecture）。
>
> 5. 一個應用要看的指標很多，所以要做 **Dashboard** 把它們排在一起看。

#### 容易搞混的地方

- **記憶體不是 EC2 原本就有的指標**：要裝 CloudWatch Agent。第八章我就是裝了 Agent 之後，才多出 CWAgent 底下的 mem_used_percent。

- **警報條件的「大於」和「大於等於」**：我在第七章把狀態檢查設成大於 1，這個指標只有 0 和 1，永遠不會響；第八章錯誤次數也差一點設錯。

- 白板左下角寫「CloudWatch → 監控、設定、使用」（有一個字看不清楚），老師是在說 CloudWatch 是整個監控的入口。

---

### 05　從 GitHub 部署到 EC2，權限和紀錄

#### 老師白板原圖

> [!example]- 2762.jpg：部署、權限和紀錄（點開展開）
> ![[附件/aws-whiteboards/原照/2762.jpg]]

## 三、AWS 課堂白板（二）（12/25）

同一門課的另外 3 張白板：一張用大樓比喻 VPC 的核心名詞（請求怎麼一關一關走，看第一部分的 03），兩張講在 S3 上搭儲存架構。

### 01　VPC 的核心名詞，用大樓來比喻

#### 老師白板原圖

> [!example]- 2753.jpg：VPC 的核心名詞（點開展開）
> ![[附件/aws-whiteboards/原照/2753.jpg]]

#### 流程圖

```mermaid
flowchart LR
  p[人]:::person --> gate[大門<br/>Internet Gateway]:::cloud --> road[社區的路<br/>Route Table]:::cloud --> floor[樓層門禁<br/>NACL]:::cloud
  subgraph vpc [大樓＝VPC 10.0.0.0/16]
    subgraph sub [樓層＝Subnet]
      floor --> door[房門＝Security Group]:::cloud --> room[房間＝EC2]:::local
    end
  end
  classDef person fill:#ede9fe,stroke:#7c3aed,color:#2e1065
  classDef local fill:#dbeafe,stroke:#2563eb,color:#172554
  classDef cloud fill:#dcfce7,stroke:#16a34a,color:#052e16
```

> [!tip]- 圖上的名詞看不懂？點開看註解
> - **VPC**：Virtual Private Cloud，在 AWS 上圈出一塊自己的私有網路，裡面的主機預設跟別人隔開
> - **10.0.0.0/16**：這個 VPC 可以用的 IP 範圍，/16 代表前兩段固定，後面大約 6 萬 5 千個 IP 可以分給子網路
> - **Subnet（子網路）**：把 VPC 再切成小塊；公有子網路可以直接連網際網路，私有子網路外面連不進來
> - **Internet Gateway**：VPC 通往網際網路的大門，公有子網路要靠它才能上網
> - **Route Table（路由表）**：子網路的「交通指引」，決定封包要往哪裡送
> - **NACL**：Network Access Control List，掛在子網路上的防火牆，可以設定「允許」和「拒絕」
> - **Security Group（安全群組）**：掛在 EC2 上的防火牆，規定哪些埠、哪些來源可以連進來，預設全部擋掉
> - **EC2**：AWS 的虛擬主機，可以想成租一台雲端上的電腦

> [!abstract]- 流程步驟解說（點開看每一步）
> 1. 白板左上寫「VPC 網路設計 → 核心名詞」，老師先用一棟**大樓**來比喻：整棟大樓是 **VPC**，一層一層的**樓層**是 **Subnet**，一樓有**大門**。
>
> 2. 中間那張把大樓換成真的 VPC：外框寫著 **10.0.0.0/16**，裡面切成四塊 **Subnet**，左邊的 **Gateway** 就是大門，下面寫「路由」。
>
> 3. 右上紅字是一個請求走進來的順序：**Internet Gateway → network → Route Table → NACL → Subnet → SG → EC2**，旁邊藍字把 NACL 寫完整：**Network Access Control List**。
>
> 4. 右邊那張是同一個順序畫成圖：VPC 邊上是 Internet Gateway，下面有一張 Route Table，Subnet 的邊上是 NACL，EC2 外面再包一層 **Security group**。
>
> 5. 最下面一排是大樓的版本：人 → 大門 → …… → 樓層 → …… → 房間（中間幾個字看不清楚），意思是從外面走到自己的房間，要經過好幾道關卡，對應上面那串 AWS 名詞。

#### 容易搞混的地方

- **NACL 和 Security Group 都是防火牆，但管的範圍不同**：NACL 像樓層的門禁，管整個子網路；Security Group 像每個房間的門鎖，管一台 EC2。

- **Route Table 不是防火牆**：它只決定「往哪裡走」，不決定「能不能進」。路沒接到 Internet Gateway，就算防火牆全開也出不去。

---

### 02　在 S3 上搭儲存架構

#### 老師白板原圖

> [!example]- 2752.jpg：S3 儲存架構，寫滿的版本（點開展開）
> ![[附件/aws-whiteboards/原照/2752.jpg]]

> [!example]- 2751.jpg：S3 儲存架構，比較早的版本（點開展開）
> ![[附件/aws-whiteboards/原照/2751.jpg]]

%% AI 管理區：開始 %%

#### 流程圖

```mermaid
flowchart LR
  u[人]:::person --> obj[Object<br/>要放的檔案]:::local --> bk[Bucket<br/>桶子]:::cloud
  obj --> size{檔案大小}:::step
  size --> b1[瀏覽器上傳]:::local
  size --> b2[指令<br/>Multipart upload]:::local
  size --> b3[量非常大<br/>AWS Snow family]:::bad
  bk --> reg[儲存地區]:::step
  bk --> type[Bucket 種類<br/>General Purpose]:::step
  bk --> enc[資料加密<br/>KMS]:::step
  bk --> prot[資料保護<br/>Versioning]:::step
  freq[存取頻率]:::step --> cls[儲存類別<br/>Standard／Standard-IA／One Zone-IA]:::cloud --> cost[儲存成本＋操作成本]:::bad
  perm[存取權限]:::bad -.-> bk
  classDef person fill:#ede9fe,stroke:#7c3aed,color:#2e1065
  classDef local fill:#dbeafe,stroke:#2563eb,color:#172554
  classDef cloud fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef step fill:#fef3c7,stroke:#d97706,color:#451a03
  classDef bad fill:#fee2e2,stroke:#dc2626,color:#450a0a
```

> [!tip]- 圖上的名詞看不懂？點開看註解
> - **S3**：Simple Storage Service，放檔案的雲端倉庫，照片、備份、網站檔案都可以放，不用開主機
> - **Object（物件）**：放進 S3 的每一個檔案，加上它的名稱和一些說明資料
> - **Bucket（桶子）**：裝物件的容器，名稱全世界不能重複，建立時要選放在哪個區域
> - **Multipart upload（分段上傳）**：把大檔案切成很多小塊分開上傳，斷線只要重傳那一塊；S3 一次上傳最多 5GB，更大的檔案一定要用它
> - **AWS Snow family**：資料多到用網路傳要好幾個月時，AWS 寄實體的儲存設備給你，裝滿再寄回去（2025 年 11 月起已不接受新客戶，新客戶改用線上傳輸的 DataSync）
> - **General Purpose**：一般用途的桶子，最常見的種類，課堂上建的都是這種
> - **KMS**：Key Management Service，AWS 幫你管加密用的鑰匙；S3 可以用它把檔案加密後再存
> - **Versioning（版本控制）**：同一個檔案被覆蓋或刪掉時，舊版本還留著，可以救回來
> - **Standard**：最常用的儲存類別，常常要讀的檔案放這裡，存放比較貴、讀取不另外收費
> - **Standard-IA**：IA 是 Infrequent Access，不常讀的檔案放這裡，存放比較便宜，但每次讀取要另外付錢
> - **One Zone-IA**：跟 Standard-IA 一樣不常讀，但資料只放在一個可用區，更便宜，那個機房出事資料可能就不見

> [!abstract]- 流程步驟解說（點開看每一步）
> 1. 白板標題是「在 AWS 上搭建儲存架構」。最中間畫一個**桶子（Bucket）**，人手上拿著要放進去的**檔案（Object）**。
>
> 2. **檔案大小**決定怎麼上傳：一般的用**瀏覽器**上傳；比較大的用**指令**，搭配 **Multipart upload** 分段上傳；量非常大的就用 **AWS Snow family**。白板上這幾個圈圈裡有寫數字，但看不清楚。
>
> 3. 建桶子時要決定四件事：**儲存地區**、**Bucket 種類**（一般用 General Purpose）、**資料加密**（可以用 KMS）、**資料保護**（打開 Versioning）。
>
> 4. 左邊寫**存取權限**和**存取頻率**：權限決定誰能讀寫這個桶子；頻率決定要選哪個**儲存類別**。
>
> 5. 上方紅字列出三種儲存類別：**Standard、Standard-IA、One Zone-IA**，旁邊寫要看兩種錢：**儲存成本**（放著就要付）和**操作成本**（每次讀寫要付）。
>
> 6. 桶子右邊連著一個寫「**成本**」的標籤，意思是幫桶子貼標籤（Tag），帳單就能照專案分開算。

> [!abstract]- 我自己整理的版本（點開）
> 照白板重新整理一次，改成「先建 Bucket → 再上傳檔案 → 存放之後」三段，順序比較接近實際操作：
>
> ```mermaid
> flowchart TD
>   user[地端電腦／使用者]:::person
>   subgraph setup [① 先建立 Bucket：基本設定]
>     region[Region 儲存區域]:::cfg --> bk[建立 Bucket 儲存貯體]:::cfg
>     bk --> type[Bucket 種類：General Purpose]:::cfg
>     bk --> perm[存取權限<br/>預設封鎖公開存取]:::sec
>     bk --> prot[資料保護設定]:::sec
>     prot --> ver[Versioning 版本管理]:::sec
>     prot --> enc[Encryption 加密<br/>預設 SSE-S3]:::sec
>     enc -.-> kms[KMS 金鑰管理（選用）]:::sec
>   end
>   user --> region
>   subgraph up [② 準備並上傳檔案]
>     obj[準備檔案 Object]:::file --> cls{選擇儲存類別<br/>沒選就是 Standard}:::step
>     cls -->|經常使用| std[S3 Standard]:::store
>     cls -->|較少使用| ia[S3 Standard-IA]:::store
>     cls -->|較少使用且資料可重建| oz[S3 One Zone-IA]:::store
>     std --> size
>     ia --> size
>     oz --> size
>     size{檔案大小、資料量<br/>及網路條件}:::step
>     size -->|一般檔案| b1[瀏覽器或 AWS CLI 上傳]:::file
>     size -->|大型檔案| b2[Multipart Upload 分段上傳]:::file
>     size -->|大量資料及頻寬受限| b3[離線移轉：Snow Family]:::file
>     b1 --> chk[存取權限檢查]:::sec
>     b2 --> chk
>     b3 --> chk
>     chk --> store[Object 儲存至 S3 Bucket]:::store
>   end
>   bk ==>|建好之後| obj
>   perm -.-> chk
>   subgraph after [③ 存放之後]
>     lc[生命週期規則<br/>一段時間後自動轉換類別]:::step
>     c1[Standard：儲存成本＋操作成本]:::cost
>     c2[IA 類：儲存成本＋操作成本＋取回費用<br/>最少收 30 天、小於 128KB 照 128KB 算]:::cost
>   end
>   store -.-> lc
>   store --> c1
>   store --> c2
>   classDef person fill:#ede9fe,stroke:#7c3aed,color:#2e1065
>   classDef cfg fill:#fef3c7,stroke:#d97706,color:#451a03
>   classDef sec fill:#ede9fe,stroke:#7c3aed,color:#2e1065
>   classDef file fill:#dbeafe,stroke:#2563eb,color:#172554
>   classDef step fill:#fef9c3,stroke:#ca8a04,color:#422006
>   classDef store fill:#dcfce7,stroke:#16a34a,color:#052e16
>   classDef cost fill:#fee2e2,stroke:#dc2626,color:#450a0a
> ```
>
> > [!tip]- 圖上的名詞看不懂？點開看註解
> > - **Region（區域）**：AWS 在世界各地的機房群，桶子建在哪個區域，資料就放在那裡
> > - **Bucket（桶子）**：裝檔案的容器，名稱全世界不能重複
> > - **General Purpose**：一般用途的桶子，最常見的種類
> > - **Object（物件）**：放進 S3 的每一個檔案，加上它的名稱和說明資料
> > - **Versioning（版本控制）**：檔案被覆蓋或刪掉時，舊版本還留著，可以救回來
> > - **SSE-S3**：S3 預設的加密方式，金鑰由 S3 自己管理，不用另外設定
> > - **KMS**：Key Management Service，想自己管加密金鑰、留下使用紀錄時才用
> > - **S3 Standard**：常常要讀的檔案放這裡，存放比較貴、讀取不另外收費
> > - **S3 Standard-IA**：不常讀的檔案放這裡，存放便宜，但每次讀取要另外付錢
> > - **S3 One Zone-IA**：跟 Standard-IA 一樣不常讀，但只放在一個可用區，更便宜，機房出事資料可能不見
> > - **Multipart Upload（分段上傳）**：大檔案切成很多小塊分開上傳，斷線只要重傳那一塊；一次上傳最多 5GB，更大的一定要用它
> > - **Snow Family**：AWS 寄實體儲存設備給你，裝滿資料再寄回去，適合網路傳不完的大量資料（2025 年 11 月起已不接受新客戶，新客戶改用線上傳輸的 DataSync）
> > - **Lifecycle（生命週期規則）**：設定上傳幾天後自動轉到比較便宜的儲存類別，或自動刪除，不用手動搬
>
> 跟白板比，我調整了這幾個地方：
>
> - **先建 Bucket 再上傳**：桶子的區域、權限、版本控制、加密都要先設定好，檔案才有地方放
>
> - **儲存類別在上傳時就選**：沒選就是 Standard；之後要換，通常交給「生命週期規則」在一段時間後自動轉
>
> - **加密預設就開著**：新上傳的檔案預設用 S3 自己管的金鑰加密（SSE-S3），想自己管金鑰、留稽核紀錄才用 KMS
>
> - **IA 類的隱藏規則**：最少收 30 天的儲存費，小於 128KB 的檔案也照 128KB 算，所以很快就會刪掉的小檔案不適合放 IA

#### 容易搞混的地方

- **IA 不是比較慢，是讀取要另外付錢**：讀的速度跟 Standard 差不多，但每次讀都要付費，所以只適合放很少用到的檔案，例如舊的備份。常常要讀的檔案放 IA，反而會更貴。

- **Versioning 會讓容量變大**：每次覆蓋都會多留一個舊版本，舊版本也要付儲存費。我在 CloudFormation 單元二開過版本控制，練完要記得清空才刪得掉桶子。

- **右上角那張小圖和左邊兩個圈圈我看不懂**：右上角像是一個網路圖，下面有「權限」和兩個人；左邊圈圈裡的字和最後一張照片左邊的 9:00～11:30、12:30～19:00，可能是在舉「什麼時段會存取資料」的例子，但我不確定，先不寫進流程圖。

---

## 四、課程回顧白板（12/25）

老師在課程回顧時用同一塊白板一邊講一邊往上加，把這幾週學的 AWS、CloudFormation 和 DevOps 串成一條線，7 張照片整理成 6 個主題。

### 01　一個服務上雲要顧的五件事

#### 老師白板原圖

> [!example]- 2765.jpg：上雲的五件事和範本結構（點開展開）
> ![[附件/aws-whiteboards/原照/2765.jpg]]

#### 流程圖

沿著白板右上角的線，想像有人打開相簿。實線表示網站請求或管理操作，虛線標示權限和監控。相簿是用來說明白板的例子。

```mermaid
flowchart TB
  u[使用者開啟相簿]:::person --> net
  subgraph vpc [VPC 網路環境]
    net[網站入口]:::cloud --> srv[EC2 網頁伺服器]:::local
  end
  srv -->|讀取照片| data[S3 儲存桶]:::cloud
  perm[IAM 角色與權限]:::bad -.->|允許讀取指定照片| srv
  srv -.->|CPU 使用率| cw[CloudWatch 效能監控]:::step
  admin[管理員]:::person -->|調整安全群組| net
  admin -.->|記錄變更操作| trail[CloudTrail 操作紀錄]:::step
  classDef local fill:#dbeafe,stroke:#2563eb,color:#172554
  classDef person fill:#ede9fe,stroke:#7c3aed,color:#2e1065
  classDef cloud fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef step fill:#fef3c7,stroke:#d97706,color:#451a03
  classDef bad fill:#fee2e2,stroke:#dc2626,color:#450a0a
```

> [!tip]- 圖上的名詞看不懂？點開看註解
> - **IAM**：Identity and Access Management，管「誰可以對哪些資源做什麼事」，例如只能讀 S3、不能刪

> [!abstract]- 流程步驟解說（點開看每一步）
> 1. 使用者從外面連進來，先碰到外面那個大框，也就是**網路架構設計**：VPC、子網路、安全群組，決定誰連得進來。
>
> 2. 裡面的方塊是**伺服器作業**，例如一台 EC2。
>
> 3. 伺服器要把資料放在某個地方，這是**資料儲存**，例如 S3、EBS。
>
> 4. 整個框外面還有兩件事要一直顧著：**權限管理**（誰可以操作這些資源，就是 IAM）和**監控**。
>
> 5. 白板把**監控**分成軟硬體和行為。假設昨天還能開相簿，今天突然看不到照片，可以從下面兩個方向查。
>
> | 遇到的情況 | 先看哪裡 | 想確認什麼 |
> |---|---|---|
> | 相簿打得開，卻要等很久 | CloudWatch 的 EC2 指標 | 變慢的時段，CPU 使用率有沒有升高？ |
> | 網站突然連不上，懷疑有人改了網路規則 | CloudTrail 的事件歷史紀錄 | 何時、哪個身分修改了安全群組？ |
>
> 如果網頁能開、只有照片讀不到，先檢查物件名稱和 EC2 使用的 IAM 角色是否有讀取權限。

#### 容易搞混的地方

- **監控不是只有看 CPU**：「行為」那一半要靠 CloudTrail 這種紀錄，出事時才查得到是誰改的。暖身賽主機被刪，就是靠 CloudTrail 查出來的。

- **權限是包住整個架構的**：不是只管某一台主機，網路、儲存、監控的設定也都要有權限才能改。

---

### 02　CloudFormation 範本的三個區塊

#### 老師白板原圖

> [!example]- 2763.jpg：範本結構、資源清點和部署流程（點開展開）
> ![[附件/aws-whiteboards/原照/2763.jpg]]

#### 流程圖

```mermaid
flowchart LR
  subgraph tpl [同一份 template.yaml]
    p[Parameters 輸入參數・選填]:::local
    r[Resources 要建的資源・必填]:::local
    o[Outputs 顯示結果・選填]:::local
  end
  tpl --> cf[CloudFormation]:::cloud --> stack[堆疊中的資源]:::cloud
  classDef person fill:#ede9fe,stroke:#7c3aed,color:#2e1065
  classDef local fill:#dbeafe,stroke:#2563eb,color:#172554
  classDef cloud fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef step fill:#fef3c7,stroke:#d97706,color:#451a03
```

> [!tip]- 圖上的名詞看不懂？點開看註解
> - **CloudFormation**：AWS 的 IaC 服務，照一份範本（YAML）一次建好整套資源
> - **範本的 Parameter／Resource／Output**：範本的三個區塊：參數（每次可以填不同的值）、要建的資源、建好後要顯示的結果

> [!abstract]- 流程步驟解說（點開看每一步）
> 1. 對照 01 白板左下角的紅字和這張白板左側的三個框。它們是**同一份範本的三個區塊**，可以先從中間的 **Resources** 讀起，找出要建什麼。
> 2. 往上看 **Parameters**，找出哪些值可以換。往下看 **Outputs**，確認部署完成後會顯示哪些結果。
> 3. 範本寫的是預期配置。要清點真正建好的資源，可以到 CloudFormation 的堆疊裡查看資源清單。變更前怎麼確認影響，接著看 03。
>
> 以建立 EC2 為例，Parameters 讓你選主機規格，Resources 描述要開的主機，Outputs 顯示主機 ID。完整 YAML 和 S3 範例放在 [[雲端 8 AWS 指令速查，EC2、VPC、S3、CloudWatch 和 CloudFormation#三、課程回顧白板|指令速查的課程回顧第 02 節]]。

#### 容易搞混的地方

- **Parameter 和 Output 都可以不寫**：最小的範本只要有 Resources 就能建。

- **範本只管它建出來的東西**：在主控台另外手動建的資源，不會出現在這張清單裡。

---

### 03　堆疊、漂移和變更集

#### 老師白板原圖

> [!example]- 2764.jpg：堆疊、漂移和變更集（點開展開）
> ![[附件/aws-whiteboards/原照/2764.jpg]]

#### 流程圖

這張圖把 01 白板下方的「變更的正常程序」接到變更集實作。原照右下綠字看不清楚，驗收和回滾是補充說明。

```mermaid
flowchart TB
  me[管理員提出變更]:::person --> tpl[修改範本]:::local
  tpl --> verify[確認權限與驗證範本]:::step --> cs[建立變更集 Change Set]:::cloud
  cs --> review{變更符合預期嗎？}:::step
  review -->|否| tpl
  review -->|是| run[執行變更集]:::cloud
  run --> result{堆疊更新成功嗎？}:::step
  result -->|是| done[驗收服務與監控]:::step
  result -->|否| fail[查堆疊事件與回滾狀態]:::bad
  manual[手動修改資源]:::person -.->|可能造成| drift[漂移 Drift]:::bad
  drift -.->|核對差異後決定怎麼改| me
  classDef person fill:#ede9fe,stroke:#7c3aed,color:#2e1065
  classDef local fill:#dbeafe,stroke:#2563eb,color:#172554
  classDef cloud fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef step fill:#fef3c7,stroke:#d97706,color:#451a03
  classDef bad fill:#fee2e2,stroke:#dc2626,color:#450a0a
```

> [!tip]- 圖上的名詞看不懂？點開看註解
> - **VPC**：Virtual Private Cloud，在 AWS 上圈出一塊自己的私有網路，裡面的主機預設跟別人隔開
> - **S3**：Simple Storage Service，放檔案的雲端倉庫，照片、備份、網站檔案都可以放，不用開主機
> - **CloudFormation**：AWS 的 IaC 服務，照一份範本（YAML）一次建好整套資源
> - **Stack（堆疊）**：CloudFormation 依照範本建出來的一整組資源；刪掉堆疊，裡面的資源會一起刪掉
> - **Change set（變更集）**：改範本後先產生的「預覽」，列出會改哪些資源、會不會重建，確認後才真的執行
> - **Drift（漂移）**：有人沒透過範本、直接在主控台改設定，實際狀態就跟範本對不上

> [!abstract]- 流程步驟解說（點開看每一步）
> 1. 人寫好範本，交給 CloudFormation，建出一個 **Stack（堆疊）**，白板上畫的堆疊裡面有一個 VPC 和一個 S3。
>
> 2. 紅色圈起來的地方：有人不透過範本，直接在**主控台**改設定，實際的資源就跟範本對不上，這叫做**漂移**。
>
> 3. 正確的改法在右下：先改範本，建一個 **change set（變更集）**，先看清楚會改到哪些資源、會不會重建，確認後才套用到 AWS 上的堆疊。
>
> 4. 更新成功後，實際打開相簿，確認照片能正常顯示。更新失敗時，先看堆疊事件，找出第一個失敗的資源，再確認回滾是否完成。若回滾也失敗，仍需處理失敗原因。

#### 容易搞混的地方

- **漂移偵測不會自己改回去**：它只會告訴你哪裡不一樣，要自己修正後再偵測一次。我在 CloudFormation 單元二手動把 S3 版本控制改成暫停，偵測結果就是 MODIFIED，改回來再偵測才變成 IN_SYNC。

- **變更集不是改完才看**：它是「執行之前的預覽」，看到 Replacement 是 True 就要小心，代表要用新資源取代舊資源。先確認資料備份、遷移方式與舊資源的保留設定。

---

### 04　部署流水線，加上 IaC 和 DevSecOps

#### 老師白板原圖

白板原圖跟 02 是同一張（2763.jpg），下半部就是這條流水線。

#### 流程圖

先沿著 Quartz 那一支看這篇文章怎麼上線。再看 AWS 那一支，想想如果成品換成 Docker 映像檔，誰會負責儲存、誰會負責執行？

```mermaid
flowchart TB
  dev[工程師在地端修改檔案]:::person -->|git push| repo[GitHub 儲存庫]:::local
  repo --> actions[GitHub Actions 讀取工作流程]:::step
  subgraph blog [這個部落格實際走的路]
    build[Quartz 建置靜態網頁]:::step --> artifact[保存網站成品]:::local
    artifact --> test[檢查首頁和文章]:::step -->|通過| pages[GitHub Pages 發布]:::local
  end
  subgraph demo [AWS 容器部署範例]
    image[測試程式並建置 Docker 映像檔]:::step --> scan[掃描映像檔]:::bad
    scan -->|通過後 docker push| ecr[Amazon ECR 儲存映像檔]:::cloud
    ecr -->|部署新版| ecs[Amazon ECS 執行容器]:::cloud
    ecs --> mon[CloudWatch 監控]:::cloud
  end
  actions -->|目前的 deploy.yml| build
  actions -->|另設工作流程| image
  tpl[基礎設施範本 template.yaml]:::local --> cf[CloudFormation]:::cloud
  cf -.->|預先建立儲存庫| ecr
  cf -.->|配置執行環境| ecs
  classDef person fill:#ede9fe,stroke:#7c3aed,color:#2e1065
  classDef local fill:#dbeafe,stroke:#2563eb,color:#172554
  classDef cloud fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef step fill:#fef3c7,stroke:#d97706,color:#451a03
  classDef bad fill:#fee2e2,stroke:#dc2626,color:#450a0a
```

> [!tip]- 圖上的名詞看不懂？點開看註解
> - **ECR**：AWS 的映像檔倉庫，存放打包好的應用程式
> - **ECS**：管理容器的服務，負責讓指定版本的應用程式跑起來
> - **IaC（基礎設施即程式碼）**：Infrastructure as Code，把主機、網路這些設定寫成程式碼（例如 YAML），用程式碼建，不用手動點
> - **CloudFormation**：AWS 的 IaC 服務，照一份範本（YAML）一次建好整套資源
> - **yml（YAML）**：一種用縮排表示階層的設定檔格式，GitHub Actions、CloudFormation、compose 都用它
> - **CI（持續整合）**：Continuous Integration，每次 push 就自動建置和測試，盡早發現改壞的地方
> - **部署（Deploy）**：把做好的程式或網站放到伺服器上，讓使用者可以用
> - **GitHub Pages**：GitHub 免費幫你架靜態網站的服務，這個部落格就是放在這裡
> - **DevSecOps**：在 DevOps 流水線的每一關都加上資安檢查，不要等上線才檢查

> [!abstract]- 流程步驟解說（點開看每一步）
> 1. **先看白板中間的藍字**。建置、測試、保存成品、部署，每一步都可以交給工具執行。圖中的兩條路代表不同專案，這個部落格只跑 GitHub Pages 那條。
> 2. **改一篇筆記**。推到 `main` 後，GitHub Actions 按照 `.github/workflows/deploy.yml` 執行。建置工作把 Markdown 轉成網頁並保存成品，測試工作下載成品、檢查首頁和文章。通過後才發布到 GitHub Pages。
> 3. **換成容器應用程式**。老師白板畫的是虛擬機，這裡補一個 ECS 範例。先準備好 ECR 儲存庫與執行環境，再建置、掃描並上傳映像檔。部署工作指定新版映像檔，更新 ECS 服務，最後看 CloudWatch 的監控結果。
> 4. **再看紅字**。IaC 讓網路、主機和權限設定也能放進 Git 審查。DevSecOps 則把安全檢查放進每一關，例如合併前檢查金鑰、部署前掃描映像檔、上線後監控異常。

#### 容易搞混的地方

- **兩個 push 送的東西不同**。這裡的 `git push` 送 Git 提交到 GitHub，`docker push` 送映像檔到 ECR。

- **DevSecOps 不是另一套流程**：還是同一條 DevOps 流水線，只是每一關都多一道安全檢查，例如掃描程式碼和映像檔、不把金鑰放進 repo。

- **IaC 和 CI/CD 管的東西不同**：CI/CD 管「程式」怎麼上線，IaC 管「主機、網路這些基礎設施」怎麼建。兩個可以放在同一條流水線裡。

---

### 05　成品的安全檢測：Trivy 掃描映像檔

#### 老師白板原圖

老師先在左邊寫下這次的作業方向（成品的安全檢測、用 AI + GitHub Issue 完成團隊協作），再用中間的圖講 Trivy 怎麼檢查一個映像檔。

> [!example]- 2772.jpg：全景，左邊藍字是作業方向，中間是 Trivy 的檢查圖（點開展開）
> ![[附件/aws-whiteboards/原照/2772.jpg]]

> [!example]- 2773.jpg：近照，Image 的來源、套件包 package.json、分等級（點開展開）
> ![[附件/aws-whiteboards/原照/2773.jpg]]

> [!example]- 2771.jpg：近照，暫不檢測、Dockerfile、底層 Linux 和資料庫（點開展開）
> ![[附件/aws-whiteboards/原照/2771.jpg]]

#### 流程圖

先看中間的 Image 是由哪三樣東西組成，再看 Trivy 掃完之後，常見的問題會出在哪裡。

```mermaid
flowchart LR
  subgraph src [Image 由什麼組成]
    pkg[源碼的套件庫<br/>package.json]:::local
    df[Dockerfile]:::local
    base[底層引用的 Image<br/>舊版的底層 Linux]:::bad
  end
  pkg --> image[(Image 映像檔)]:::local
  df --> image
  base --> image
  image --> trivy[Trivy 掃描]:::step
  trivy <-->|比對| db[(弱點資料庫<br/>AVD 網站)]:::cloud
  trivy --> grade[找到很多問題<br/>分等級]:::step
  grade --> problems
  subgraph problems [案例：常見的問題]
    env[程式碼的環境變數<br/>金鑰寫在檔案裡]:::bad
    root[用 root 身分執行]:::bad
    hc[沒有做健康檢查]:::bad
  end
  root -.->|評估後| skip[暫不檢測<br/>留下理由]:::step
  classDef local fill:#dbeafe,stroke:#2563eb,color:#172554
  classDef cloud fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef step fill:#fef3c7,stroke:#d97706,color:#451a03
  classDef bad fill:#fee2e2,stroke:#dc2626,color:#450a0a
```

> [!tip]- 圖上的名詞看不懂？點開看註解
> - **Image（映像檔）**：把程式和執行環境打包好的檔案，Docker 用它開出容器
> - **package.json**：Node.js 專案記錄「用了哪些套件」的檔案，就是白板上的「套件包」
> - **Dockerfile**：寫「映像檔要怎麼做」的檔案，第一行 `FROM` 決定用哪個底層映像檔
> - **底層 Image**：Dockerfile 用 `FROM` 引用的基底映像檔，裡面帶著一套 Linux 系統套件
> - **Trivy**：免費的安全掃描工具，可以掃映像檔、專案資料夾和設定檔
> - **弱點資料庫**：記錄所有已公開漏洞（CVE）的資料庫，Trivy 拿套件版本來比對
> - **AVD**：Aqua 的漏洞資料庫網站，Trivy 報告裡每個漏洞都附這裡的說明連結
> - **root**：Linux 的最高權限帳號，容器用 root 跑，被入侵時影響比較大
> - **健康檢查（HEALTHCHECK）**：讓 Docker 定期確認服務還活著

> [!abstract]- 流程步驟解說（點開看每一步）
> 1. **一個 Image 有三個來源**：程式用到的套件（package.json）、Dockerfile 的寫法，以及 Dockerfile 用 `FROM` 引用的底層 Image。舊版的底層 Image 會帶著舊版的 Linux，漏洞常常就是從這裡來的。
>
> 2. **Trivy 掃描 Image**：把裡面的套件和版本拿去跟弱點資料庫比對，比對到的漏洞可以到 AVD 網站看說明。
>
> 3. **找到的問題分等級**：從 LOW 到 CRITICAL，先處理最嚴重、而且有修補方法的。
>
> 4. **白板上的案例**：程式碼的環境變數（金鑰被寫進 .env 這類檔案）、用 root 身分執行、沒有做健康檢查、舊版的底層 Linux。這四個在 Trivy 實作裡都遇到了。
>
> 5. **暫不檢測**：「用 root 身分」那條拉到上面的「暫不檢測」。有些問題評估後修了反而更糟，可以先不修，但要寫進例外清單、留下理由。
>
> 6. **左下角的紅字**：還沒上線的軟體（看不清楚）用 Trivy 做靜態掃描；那有沒有動態掃描？三大雲有沒有方案？這是老師留給我們想的問題。

#### 容易搞混的地方

- **靜態掃描和動態掃描不一樣**：Trivy 是靜態掃描，只看上線前的映像檔、資料夾和設定檔；容器跑起來之後有人連進來做什麼，要靠動態掃描或執行期監控，Trivy 看不到。

- **漏洞不一定是自己寫的程式造成的**：大部分是底層 Image 帶進來的系統套件，所以先看 Dockerfile 的 `FROM`。

- **暫不檢測不等於忽略**：要寫進例外清單、寫清楚理由，讓團隊和資安都看得到。

- 2773 右下角還有一行粉紅色的字（Human Agent ready？看不清楚），這次沒有整理。

### 06　多人加 Agent 的團隊協作和上線流程

#### 老師白板原圖

05 的白板左邊寫的作業方向之一是「用 AI + GitHub Issue 完成團隊協作」，這張就是把它畫出來，再接上前面學過的封裝、安全檢測、IaC 和 AWS。

> [!example]- 2774.jpg：人和 Agent 都交到 GitHub，用 Issue 追蹤，一路部署到 AWS，最後用 CloudTrail 和 AWS Config 留紀錄（點開展開）
> ![[附件/aws-whiteboards/原照/2774.jpg]]

#### 流程圖

左邊是團隊怎麼分工，中間是程式怎麼一路變成 AWS 上的容器，右邊是上線之後怎麼留下紀錄。

```mermaid
flowchart LR
  subgraph team [團隊分工]
    p1[組員 A＋Agent]:::person
    p2[組員 B＋Agent]:::person
    lead[負責看進度的人<br/>（看不清楚）]:::person
  end
  p1 --> gh[GitHub]:::local
  p2 --> gh
  gh --> issue[Issue 追蹤<br/>流程動態]:::step
  issue --> lead
  subgraph pipe [程式怎麼上線]
    t[測試]:::step --> pk[封裝]:::step --> img[Image]:::local --> sec[安全檢測<br/>Trivy]:::step --> hub[(Docker Hub)]:::local
  end
  gh --> t
  cfn[CloudFormation 範本<br/>IaC]:::local -->|放在| gh
  hub --> aws[AWS 上的容器]:::cloud
  cfn -->|建出資源| aws
  subgraph record [上線之後留下紀錄]
    ops[好幾個人<br/>操作 AWS]:::person --> trail[CloudTrail<br/>誰、幾點、做了什麼]:::cloud
    ops --> cfg[AWS Config<br/>設定變成什麼樣子]:::cloud
  end
  aws --- ops
  classDef person fill:#ede9fe,stroke:#7c3aed,color:#2e1065
  classDef local fill:#dbeafe,stroke:#2563eb,color:#172554
  classDef cloud fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef step fill:#fef3c7,stroke:#d97706,color:#451a03
```

> [!tip]- 圖上的名詞看不懂？點開看註解
> - **Agent**：可以自己動手做事的 AI 助手，例如幫忙寫程式、開 PR、整理 Issue
> - **Issue**：GitHub 上的工作單，一件事開一張，寫清楚要做什麼、誰負責、做到哪裡
> - **流程動態**：從 Issue 的狀態（還沒開始、進行中、完成）就看得出整個專案走到哪裡
> - **封裝**：把程式和執行環境打包成 Image
> - **Docker Hub**：放 Image 的公開倉庫，部署時從這裡下載
> - **IaC**：Infrastructure as Code，把要建的雲端資源寫成範本檔，AWS 用的是 CloudFormation
> - **CloudTrail**：記錄 AWS 帳號裡每一個 API 動作：誰、什麼時候、從哪裡、做了什麼
> - **AWS Config**：記錄資源的設定和變更歷史，可以看某個資源「之前長什麼樣子、什麼時候被改」

> [!abstract]- 流程步驟解說（點開看每一步）
> 1. **每個人帶著自己的 Agent 分工**：組員和 Agent 做出來的東西都交到 GitHub，不在各自的電腦裡傳來傳去。
>
> 2. **用 Issue 追蹤流程動態**：每件工作開一張 Issue，負責看進度的人（白板上那兩個字看不清楚，像是「主管」或「老師」）只要看 Issue 就知道誰在做什麼、卡在哪裡。
>
> 3. **程式上線的路線**：GitHub 上的程式經過測試、封裝成 Image、安全檢測，再推到 Docker Hub。安全檢測就是 05 的 Trivy。
>
> 4. **用 IaC 建 AWS 資源**：AWS 上要用的資源寫成 CloudFormation 範本，範本也放在 GitHub 管理，改設定就改範本，不用手動按。
>
> 5. **部署到 AWS**：AWS 從 Docker Hub 拿 Image，跑在 CloudFormation 建好的環境裡。
>
> 6. **上線後留下紀錄**：好幾個人都能動 AWS，所以用 CloudTrail 記下每個動作和時間（白板寫了 12:08 當例子），需要的時候可以回頭追查；AWS Config 則記下資源設定的變化。

#### 容易搞混的地方

- **CloudTrail 和 AWS Config 看的東西不一樣**：CloudTrail 回答「誰在幾點做了什麼動作」，AWS Config 回答「這個資源的設定現在和以前長什麼樣子」。查「安全群組是誰改的」看 CloudTrail，查「安全群組原本開了哪些埠」看 Config，兩個常常一起用。

- **Agent 做的事也要留在 GitHub**：Agent 寫的程式一樣要開 Issue、走 PR，讓人看過再合併，不能讓 Agent 直接改正式環境。

- **Issue 是給人看的進度表**：重點是讓團隊不用一直開會問進度，所以每張 Issue 的狀態要隨時更新。

---

### 串起來看

雲端架構（01）要用 IaC 寫成範本（02），透過堆疊和變更集安全地改，避免漂移（03），再放進 DevOps 流水線自動部署和監控，每一關都要顧到安全（04），上線前用 Trivy 檢查成品（05），最後由人和 Agent 透過 GitHub 分工，上線後用 CloudTrail 和 AWS Config 留下紀錄（06）。

---

## 五、自己畫的 AWS 架構和部署流程圖

不是白板，是我自己整理的三張圖：地端搬上 AWS 的基本架構、DevOps 的工作循環，以及拿暖身賽的 Luanti 伺服器當例子，看設定怎麼從 GitHub 自動部署到 EC2。

### 01　從地端搬上 AWS 的基本架構

#### 流程圖

```mermaid
flowchart LR
  onprem[地端機房<br/>舊伺服器、資料]:::local
  user[使用者<br/>瀏覽器、手機]:::person
  subgraph region [AWS 區域，例如雪梨]
    subgraph vpc [VPC 私有網路]
      pub[公有子網路<br/>EC2 網站主機]:::cloud --> pri[私有子網路<br/>RDS 資料庫]:::cloud
    end
    s3[S3<br/>檔案、照片、備份]:::cloud
    cw[CloudWatch<br/>監控與警報]:::cloud
    iam[IAM<br/>誰能做什麼]:::bad
  end
  onprem -->|搬資料、搬程式| pub
  onprem -->|上傳檔案| s3
  user --> pub
  classDef person fill:#ede9fe,stroke:#7c3aed,color:#2e1065
  classDef local fill:#dbeafe,stroke:#2563eb,color:#172554
  classDef cloud fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef bad fill:#fee2e2,stroke:#dc2626,color:#450a0a
```

> [!tip]- 圖上的名詞看不懂？點開看註解
> - **區域（Region）**：AWS 在世界各地的機房群，例如雪梨 ap-southeast-2；資源開在哪個區域，就跑在那裡的機房
> - **地端（On-premises）**：放在公司自己機房裡的伺服器，相對於租用的雲端
> - **VPC**：Virtual Private Cloud，在 AWS 上圈出一塊自己的私有網路，裡面的主機預設跟別人隔開
> - **Subnet（子網路）**：把 VPC 再切成小塊；公有子網路可以直接連網際網路，私有子網路外面連不進來
> - **EC2**：Elastic Compute Cloud，AWS 的虛擬主機，可以想成租一台雲端上的電腦
> - **S3**：Simple Storage Service，放檔案的雲端倉庫，照片、備份、網站檔案都可以放，不用開主機
> - **RDS**：Relational Database Service，AWS 幫你管好的資料庫（例如 MySQL），備份、更新都由 AWS 處理
> - **IAM**：Identity and Access Management，管「誰可以對哪些資源做什麼事」，例如只能讀 S3、不能刪
> - **CloudWatch**：AWS 的監控服務，收集 CPU、記憶體、Log 這些數字，超過門檻就發警報
> - **Alarm（警報）**：設定一個門檻，例如 CPU 超過 80%，超過就寄信或通知

> [!abstract]- 流程步驟解說（點開看每一步）
> 1. **規劃**：先決定要放哪個區域（離使用者近的），開一個 **VPC**，切出公有、私有子網路，設好安全群組（防火牆）。
>
> 2. **搬資料**：檔案、照片丟到 **S3**；資料庫可以匯出再匯入 **RDS**。資料量很大的話，AWS 也有專門的搬移服務。
>
> 3. **搬程式**：在 **EC2** 開主機，把原本的程式裝上去。現在更常見的做法是先包成 Docker 映像檔，到雲端直接跑。
>
> 4. **上線後**：用 **CloudWatch** 監控、出事寄信；用 **IAM** 控管誰可以動哪些東西；用 **CloudTrail** 記錄誰做了什麼。
>
> 用搬家來想：VPC 是新房子的圍牆和格局，EC2 是房間裡的電腦，S3 是倉庫，IAM 是鑰匙，CloudWatch 是監視器。

#### 容易搞混的地方

- **網站放公有子網路，資料庫放私有子網路**：使用者只需要連得到網站，資料庫只讓網站主機連，外面連不進去比較安全。

- **S3 不在 VPC 裡面**：S3 是區域層級的服務，不用開主機，也不屬於某個子網路。

---

### 02　DevOps 的工作循環

#### 流程圖

```mermaid
flowchart LR
  subgraph dev [Dev 開發]
    plan[計畫<br/>需求、分工]:::person --> code[寫程式<br/>Git、GitHub]:::local --> ci[建置、測試<br/>GitHub Actions]:::step
  end
  subgraph ops [Ops 維運]
    deploy[部署<br/>Docker、AWS、GCP]:::step --> run[維運<br/>主機、容器運作]:::cloud --> mon[監控<br/>Prometheus、CloudWatch]:::cloud
  end
  ci --> deploy
  mon -.->|回饋給下一輪| plan
  classDef person fill:#ede9fe,stroke:#7c3aed,color:#2e1065
  classDef local fill:#dbeafe,stroke:#2563eb,color:#172554
  classDef cloud fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef step fill:#fef3c7,stroke:#d97706,color:#451a03
```

> [!tip]- 圖上的名詞看不懂？點開看註解
> - **CloudWatch**：AWS 的監控服務，收集 CPU、記憶體、Log 這些數字，超過門檻就發警報
> - **Prometheus**：開源的監控工具，定時去各個服務「拉」數字回來存，再用規則判斷要不要告警
> - **Git**：版本控制工具，把每次修改存成一個版本，改壞了可以回到之前的版本
> - **GitHub**：放 Git 儲存庫的網站，可以多人一起改、審查、備份程式碼
> - **GitHub Actions**：GitHub 內建的自動化工具，push 之後自動執行 yml 檔寫好的步驟，例如建置、測試、部署
> - **部署（Deploy）**：把做好的程式或網站放到伺服器上，讓使用者可以用
> - **Dev／Staging／Prod**：開發環境給工程師隨便試，測試環境設定跟正式一樣、用來驗收，正式環境是真正的使用者在用
> - **Docker**：把程式和它需要的環境打包成「容器」的工具，在哪台電腦跑結果都一樣
> - **Container（容器）**：用映像檔跑起來的一個執行中的程式，彼此隔開，砍掉重開很快

> [!abstract]- 流程步驟解說（點開看每一步）
> 以前開發和維運是分開的：開發寫好程式「丟過牆」給維運，出了問題兩邊互踢皮球。DevOps 想解決的就是這道牆，重點有三個：
>
> 1. **小步快跑**：每次只改一點點，改完馬上測試、上線，出問題也容易找到是哪一次改壞的。
>
> 2. **能自動就自動**：建置、測試、部署都交給流水線，比較不會漏步驟。
>
> 3. **用數據說話**：上線後一直監控，出了問題第一時間知道，再回到「計畫」改進。
>
> 前半段叫 **CI（持續整合）**：push 程式碼就自動建置和測試。後半段叫 **CD（持續部署）**：測試通過就自動部署上線。這個部落格就是一個例子：push 到 GitHub → Actions 跑 build、test → deploy 到 GitHub Pages。

#### 容易搞混的地方

- **DevOps 是工作方法，雲端是程式跑的地方**：換一家雲端，方法不變，只是換工具。

| 階段 | AWS | GCP | Azure |
|---|---|---|---|
| 自動建置、部署 | CodePipeline、CodeBuild | Cloud Build | Azure DevOps |
| 跑容器 | ECS、EKS | Cloud Run、GKE | AKS |
| 監控 | CloudWatch | Cloud Monitoring | Azure Monitor |

- **Prometheus 和 CloudWatch 不衝突**：CloudWatch 是 AWS 內建的，Prometheus 是開源的、哪裡都能裝。暖身賽就是 Luanti 吐出 Prometheus 格式的指標，再由 CloudWatch agent 收進 CloudWatch 告警。

---

### 03　用 GitHub Actions 把設定部署到 EC2

#### 流程圖

```mermaid
flowchart LR
  subgraph gh [GitHub 這邊]
    edit[改設定<br/>docker-compose.yml]:::person --> push[git push<br/>合併到 main]:::local --> act[GitHub Actions<br/>檢查、觸發部署]:::step
  end
  subgraph aws [AWS 這邊]
    role[IAM 角色<br/>OIDC 臨時權限]:::bad --> ssm[SSM Run Command<br/>不用開 SSH]:::cloud --> ec2[EC2 主機<br/>更新並重啟容器]:::cloud
  end
  act --> role
  classDef person fill:#ede9fe,stroke:#7c3aed,color:#2e1065
  classDef local fill:#dbeafe,stroke:#2563eb,color:#172554
  classDef cloud fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef step fill:#fef3c7,stroke:#d97706,color:#451a03
  classDef bad fill:#fee2e2,stroke:#dc2626,color:#450a0a
```

> [!tip]- 圖上的名詞看不懂？點開看註解
> - **EC2**：Elastic Compute Cloud，AWS 的虛擬主機，可以想成租一台雲端上的電腦
> - **IAM**：Identity and Access Management，管「誰可以對哪些資源做什麼事」，例如只能讀 S3、不能刪
> - **IAM Role（角色）**：一組可以「暫時借用」的權限，不用帳號密碼；例如讓 EC2 或 GitHub Actions 扮演這個角色去存取 S3
> - **OIDC**：一種身分證明的標準，GitHub Actions 用它向 AWS 證明「我是哪個 repo」，換到幾分鐘就過期的臨時權限，不用存密碼或金鑰
> - **SSM Run Command**：Systems Manager 的功能，從 AWS 對 EC2 下指令，不用開 SSH 22 埠，也不用登入主機
> - **Git**：版本控制工具，把每次修改存成一個版本，改壞了可以回到之前的版本
> - **commit／push／pull**：commit 是在本機存一個版本，push 是把版本推上 GitHub，pull 是把 GitHub 上的新版本拉下來
> - **GitHub**：放 Git 儲存庫的網站，可以多人一起改、審查、備份程式碼
> - **GitHub Actions**：GitHub 內建的自動化工具，push 之後自動執行 yml 檔寫好的步驟，例如建置、測試、部署
> - **yml（YAML）**：一種用縮排表示階層的設定檔格式，GitHub Actions、CloudFormation、compose 都用它
> - **部署（Deploy）**：把做好的程式或網站放到伺服器上，讓使用者可以用
> - **Docker**：把程式和它需要的環境打包成「容器」的工具，在哪台電腦跑結果都一樣
> - **Container（容器）**：用映像檔跑起來的一個執行中的程式，彼此隔開，砍掉重開很快

#### 為什麼要自動部署

暖身賽其實是手動部署：改 GitHub 上的 `server/docker-compose.yml` 之後，還要用 Session Manager 登入主機，再用 vim 改一次 `/opt/luanti/docker-compose.yml`，然後重啟容器。這樣有兩個問題：

- **GitHub 和主機上的檔案可能不一樣**，改了一邊忘了另一邊

- **手動改容易出錯**，那次就是 vim 開著又打了指令，檔案被打亂

這張圖是把手動步驟交給 GitHub Actions 的做法，**暖身賽當時沒有這樣做**，是事後整理的改進方式。

> [!abstract]- 流程步驟解說（點開看每一步）
> 1. **改設定**：在 branch 上改 compose，開 PR 給組員看過再合併到 main。
>
> 2. **GitHub Actions 先檢查**：先跑 `docker compose config`，寫錯就停下來，不會把壞掉的設定推到主機上。
>
> 3. **用 OIDC 拿臨時權限**：GitHub 向 AWS 證明「我是這個 repo 的 main 分支」，AWS 才發一組幾分鐘就過期的權限，repo 裡**不放任何存取金鑰**。
>
> 4. **用 SSM Run Command 下指令**：主機本來就裝了 SSM agent（Session Manager 就是靠它），不用開 SSH 22 埠，安全群組維持只開遊戲用的 UDP 30000。
>
> 5. **主機更新**：把新的 compose 寫進 `/opt/luanti`，再執行 `docker compose up -d`。Docker 發現設定變了，就會重建容器，世界存檔在另外的碟，不受影響。

#### workflow 的重點

```yaml
on:
  push:
    branches: [main]
    paths: ['server/docker-compose.yml']
```
→ 只有 main 分支上的 compose 檔有變動才執行，改 README 不會觸發部署

```yaml
permissions:
  id-token: write
```
→ 允許這個 workflow 拿 OIDC 身分證明，去跟 AWS 換臨時權限

```yaml
- run: docker compose -f server/docker-compose.yml config -q
```
→ 檢查 compose 有沒有寫錯，有錯就停在這裡

```yaml
- uses: aws-actions/configure-aws-credentials@v6
  with:
    role-to-assume: ${{ secrets.AWS_DEPLOY_ROLE }}
    aws-region: ap-southeast-2
```
→ 用 OIDC 扮演 IAM 角色，區域是雪梨，角色的 ARN 放在 GitHub Secrets，不寫進 repo（寫這篇時官方最新版是 v6）

```yaml
- run: |
    B64=$(base64 -w0 server/docker-compose.yml)
    aws ssm send-command \
      --targets "Key=tag:Name,Values=luanti-server" \
      --document-name AWS-RunShellScript \
      --parameters commands="echo $B64 | base64 -d | sudo tee /opt/luanti/docker-compose.yml && cd /opt/luanti && sudo docker compose up -d"
```
→ 把 compose 轉成一串文字，用 SSM 送到標籤 Name 是 luanti-server 的主機，在主機上還原成檔案，再重啟容器

最後這一步是把檔案內容直接送過去，所以主機不用連 GitHub，repo 改成私人也不影響部署。

#### 容易搞混的地方

- **OIDC 和存取金鑰不一樣**：存取金鑰是一組長期有效的帳密，放進 repo 外洩就麻煩了；OIDC 每次都換一組很快就過期的權限，而且可以限定只有某個 repo 的某個分支能用。

- **事前要準備**：在 IAM 建 OIDC 提供者和部署用的角色，角色只給最小權限（只能對 luanti-server 執行 `ssm:SendCommand`），EC2 本身的角色也要有 SSM 權限。

---

## 六、自己畫的工作環境架構圖

上課用到的工具越來越多，常搞不清楚「現在在哪一台、哪個環境操作」。這部分先畫出我自己的學習環境，再對照一般公司的開發、測試、正式三套環境。

### 01　我的學習環境

#### 架構圖

```mermaid
flowchart LR
  me[我]:::person
  subgraph pc [我的筆電 Windows]
    obs[Obsidian<br/>寫部落格文章]:::local
    vb[VirtualBox、Vagrant<br/>Linux、K8s 練習 VM]:::local
    browser[瀏覽器<br/>AWS 主控台]:::local
  end
  subgraph gh [GitHub]
    repo[study-blog repo]:::local --> act[GitHub Actions<br/>build、test、deploy]:::step --> pages[GitHub Pages<br/>部落格網站]:::cloud
    lab[課程範本 repo]:::local --> cs[Codespaces<br/>Docker、Prometheus 練習]:::cloud
  end
  subgraph aws [AWS]
    mine[自己的練習帳號<br/>CloudFormation、EC2]:::cloud
    team[組上的帳號<br/>暖身賽 Luanti]:::bad
  end
  hub[Docker Hub<br/>映像檔]:::cloud
  me --> obs -->|git push| repo
  me --> browser --> mine
  browser --> team
  me --> vb
  cs -->|docker push| hub
  classDef person fill:#ede9fe,stroke:#7c3aed,color:#2e1065
  classDef local fill:#dbeafe,stroke:#2563eb,color:#172554
  classDef cloud fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef step fill:#fef3c7,stroke:#d97706,color:#451a03
  classDef bad fill:#fee2e2,stroke:#dc2626,color:#450a0a
```

> [!tip]- 圖上的名詞看不懂？點開看註解
> - **AWS Account（AWS 帳號）**：在 AWS 上的一個帳號，所有資源和帳單都算在這個帳號底下；公司常把開發和正式環境放在不同帳號
> - **EC2**：Elastic Compute Cloud，AWS 的虛擬主機，可以想成租一台雲端上的電腦
> - **Prometheus**：開源的監控工具，定時去各個服務「拉」數字回來存，再用規則判斷要不要告警
> - **CloudFormation**：AWS 的 IaC 服務，照一份範本（YAML）一次建好整套資源
> - **Git**：版本控制工具，把每次修改存成一個版本，改壞了可以回到之前的版本
> - **commit／push／pull**：commit 是在本機存一個版本，push 是把版本推上 GitHub，pull 是把 GitHub 上的新版本拉下來
> - **GitHub**：放 Git 儲存庫的網站，可以多人一起改、審查、備份程式碼
> - **repo（儲存庫）**：一個專案的所有檔案和每次修改的紀錄
> - **GitHub Actions**：GitHub 內建的自動化工具，push 之後自動執行 yml 檔寫好的步驟，例如建置、測試、部署
> - **部署（Deploy）**：把做好的程式或網站放到伺服器上，讓使用者可以用
> - **GitHub Pages**：GitHub 免費幫你架靜態網站的服務，這個部落格就是放在這裡
> - **Codespaces**：GitHub 提供的雲端開發環境，打開瀏覽器就有一台裝好工具的 Linux 可以用
> - **Docker**：把程式和它需要的環境打包成「容器」的工具，在哪台電腦跑結果都一樣
> - **Image（映像檔）**：容器的模板，裡面有程式和執行環境；用同一個映像檔可以開出很多個容器
> - **Docker Hub／ECR（映像檔倉庫）**：放映像檔的地方，push 上去之後換一台電腦也能 pull 下來用；ECR 是 AWS 的映像檔倉庫
> - **Obsidian**：寫 Markdown 筆記的軟體，可以用 [[ ]] 讓文章互相連結
> - **VirtualBox／Vagrant**：VirtualBox 在電腦上開虛擬機；Vagrant 用一個設定檔自動幫你開好、設定好虛擬機

#### 每一塊在做什麼

1. **筆電（本機）**：用 Obsidian 寫文章，存在 `study-blog` 資料夾；VirtualBox 和 Vagrant 開 Linux 和 K8s 的練習 VM；瀏覽器登入 AWS 主控台。

2. **GitHub**：

   - **部落格**：在本機用 `git add`、`commit`、`push` 推上 `study-blog`，GitHub Actions 自動跑 build、test、deploy，發布到 GitHub Pages

   - **課程練習**：從老師的範本建 repo，開 **Codespaces**（雲端上的開發環境）練 Docker 和 Prometheus，不用在筆電上裝一堆東西

3. **AWS 有兩個帳號，要分清楚**：

   - **自己的練習帳號**：CloudFormation、EC2 這些照講義做的實作，用免費方案，做完要自己刪乾淨

   - **組上的帳號**：暖身賽的 Luanti 伺服器，大家共用，動之前要想清楚會不會影響組員

4. **Docker Hub**：在 Codespaces 建好的部落格映像檔推到這裡，換一台電腦也能拉下來跑。

#### 容易搞混的地方

- **筆電和 GitHub 上的部落格不一定一樣**：在別的地方（例如請 AI 幫忙）直接推上 GitHub 的話，筆電要先 `git pull` 才會拿到最新版，不然下次 push 會被擋。

- **Codespaces 是雲端上的電腦**：在裡面跑的指令不會動到筆電，關掉也要記得停止，免得用完免費時數。

- **登入 AWS 前先看右上角是哪個帳號、哪個區域**：在組上的帳號誤刪東西，影響的是整組。

---

### 02　公司的開發到正式環境

#### 架構圖

```mermaid
flowchart LR
  dev[工程師]:::person --> br[feature branch]:::local --> pr[PR 審查<br/>合併到 main]:::local
  pr --> ci[CI 建置、測試<br/>建一次映像檔]:::step --> reg[映像檔倉庫<br/>例如 ECR]:::cloud
  subgraph envs [三套環境，最好分開帳號或 VPC]
    d[開發環境 Dev<br/>隨便試]:::cloud --> s[測試環境 Staging<br/>跟正式一樣的設定]:::cloud --> p[正式環境 Prod<br/>真正的使用者]:::bad
  end
  reg --> d
  reg --> s
  ok[人工確認<br/>或自動測試通過]:::person -.-> p
  reg --> p
  p --> mon[監控、警報]:::step
  classDef person fill:#ede9fe,stroke:#7c3aed,color:#2e1065
  classDef local fill:#dbeafe,stroke:#2563eb,color:#172554
  classDef cloud fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef step fill:#fef3c7,stroke:#d97706,color:#451a03
  classDef bad fill:#fee2e2,stroke:#dc2626,color:#450a0a
```

> [!tip]- 圖上的名詞看不懂？點開看註解
> - **AWS Account（AWS 帳號）**：在 AWS 上的一個帳號，所有資源和帳單都算在這個帳號底下；公司常把開發和正式環境放在不同帳號
> - **VPC**：Virtual Private Cloud，在 AWS 上圈出一塊自己的私有網路，裡面的主機預設跟別人隔開
> - **Alarm（警報）**：設定一個門檻，例如 CPU 超過 80%，超過就寄信或通知
> - **branch（分支）**：從主線分出一條支線來改東西，改好再合併回 main，不會影響正在用的版本
> - **PR（Pull Request）**：「請把我分支上的修改合併進 main」的申請，組員可以先審查再按合併
> - **CI（持續整合）**：Continuous Integration，每次 push 就自動建置和測試，盡早發現改壞的地方
> - **Dev／Staging／Prod**：開發環境給工程師隨便試，測試環境設定跟正式一樣、用來驗收，正式環境是真正的使用者在用
> - **Image（映像檔）**：容器的模板，裡面有程式和執行環境；用同一個映像檔可以開出很多個容器
> - **Docker Hub／ECR（映像檔倉庫）**：放映像檔的地方，push 上去之後換一台電腦也能 pull 下來用；ECR 是 AWS 的映像檔倉庫

#### 三套環境差在哪

| | 開發環境 Dev | 測試環境 Staging | 正式環境 Prod |
|---|---|---|---|
| 給誰用 | 工程師自己 | QA、主管驗收 | 真正的使用者 |
| 資料 | 假資料 | 接近真實的測試資料 | 真實資料 |
| 規格 | 小台、省錢 | 盡量跟正式一樣 | 依流量決定，可能多台 |
| 誰能改 | 工程師都可以 | 部分人 | 很少人，改之前要審查 |
| 壞了怎樣 | 沒關係，重來 | 擋住問題，不要上正式 | 影響客戶，要馬上處理 |

> [!abstract]- 流程步驟解說（點開看每一步）
> 1. **工程師在 feature branch 開發**，寫完開 PR，請同事審查後再合併到 main。這跟部落格實作 5-1、6-2 練的 branch 和 PR 是同一套。
>
> 2. **CI 自動建置和測試**，通過後**只建一次映像檔**，放進映像檔倉庫（AWS 上通常是 ECR）。
>
> 3. **同一個映像檔依序部署到三套環境**：先到開發環境，再到測試環境驗收，確認沒問題才放到正式環境。三套環境跑的是同一個映像檔，差別只在設定（資料庫位址、密碼、機器大小）。
>
> 4. **上正式環境前多一道關卡**：可能要主管按核准，或是自動測試全部通過才放行。
>
> 5. **正式環境一定要監控**：出問題第一時間通知，必要時退回上一版。

#### 容易搞混的地方

- **不要每個環境各自重新建映像檔**：要在測試環境驗收過的那一個，原封不動放上正式環境，不然測試等於白測。

- **設定和程式要分開**：密碼、資料庫位址這些放在環境變數或 Secrets Manager，同一份程式碼才能用在三套環境。這跟 K8s 用 ConfigMap 和 Secret 是一樣的想法。

- **基礎設施也用 IaC 建**：三套環境用同一份 CloudFormation 範本，只換參數（例如 Dev 用 t3.micro、Prod 用比較大的機型），環境之間才不會「長得不一樣」。

---

### 03　兩個環境對照

| 項目 | 我的學習環境 | 公司的做法 |
|---|---|---|
| 環境數量 | 練習帳號和組上帳號 | 開發、測試、正式至少三套 |
| 部署方式 | 部落格自動；暖身賽手動 | 幾乎全部自動，正式環境多一道核准 |
| 權限 | 自己的帳號什麼都能做 | 每個人只給需要的權限 |
| 設定管理 | 寫在 compose 檔裡 | 環境變數、Secrets Manager |

暖身賽的主機被誤刪，原因之一就是大家在同一個帳號、同一套環境裡建攻擊用的堆疊又維運遊戲主機。公司把環境分開、權限收緊，就是為了避免這種事。

---

%% AI 管理區：開始 %%

## 本章重點

- EC2 就是雲端上的虛擬機，由映像檔、執行個體類型、儲存、網路和安全群組組成。
- VPC 可以用大樓來想：大門是 Internet Gateway、樓層指示牌是路由表、房門的鎖是安全群組。
- S3 適合放靜態檔案和備份，搭配權限設定決定誰能讀。
- 課程回顧把上雲、CloudFormation、DevSecOps、Trivy 和團隊協作串成一條線。
- 自己畫的工作環境圖，用來分清楚現在是在哪一台、哪個環境操作。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
#### 流程圖

```mermaid
flowchart LR
  dev([工程師]):::person -->|add、commit| local[本機分支]:::local
  local -->|PR 合併| gh[(GitHub)]:::cloud
  gh --> ci[測試、打包、儲存]:::step --> deploy[部署]:::step
  subgraph acct [AWS Account]
    prod[EC2 正式]:::local
    test[EC2 測試]:::local
    role[IAM Role 權限]:::cloud
    s3[(S3 資料)]:::cloud
  end
  deploy --> prod
  deploy --> test
  role --> prod
  role --> s3
  out([外人]):::person -->|只開必要的門| prod
  prod --> cw[CloudWatch<br/>硬體指標、軟體 Log、Filter、Dashboard]:::cloud
  acct --> ct[CloudTrail<br/>行為紀錄]:::step
  tag[預算、項目 Tag]:::cloud --> acct
  manager([有權限的人]):::person -.->|Email 通知| acct
  classDef person fill:#ede9fe,stroke:#7c3aed,color:#2e1065
  classDef local fill:#dbeafe,stroke:#2563eb,color:#172554
  classDef cloud fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef step fill:#fef3c7,stroke:#d97706,color:#451a03
```

> [!tip]- 圖上的名詞看不懂？點開看註解
> - **AWS Account（AWS 帳號）**：在 AWS 上的一個帳號，所有資源和帳單都算在這個帳號底下；公司常把開發和正式環境放在不同帳號
> - **EC2**：Elastic Compute Cloud，AWS 的虛擬主機，可以想成租一台雲端上的電腦
> - **S3**：Simple Storage Service，放檔案的雲端倉庫，照片、備份、網站檔案都可以放，不用開主機
> - **IAM**：Identity and Access Management，管「誰可以對哪些資源做什麼事」，例如只能讀 S3、不能刪
> - **IAM Role（角色）**：一組可以「暫時借用」的權限，不用帳號密碼；例如讓 EC2 或 GitHub Actions 扮演這個角色去存取 S3
> - **CloudWatch**：AWS 的監控服務，收集 CPU、記憶體、Log 這些數字，超過門檻就發警報
> - **CloudTrail**：記錄「誰在什麼時候對 AWS 做了什麼操作」，例如誰刪了主機，出事時拿來查
> - **Metric（指標）**：一直在變的數字，例如 CPU 使用率、在線人數，可以畫成折線圖
> - **Log（日誌）**：程式一行一行寫下的紀錄，例如誰連進來、哪裡出錯
> - **Dashboard（儀表板）**：把好幾個指標的圖表放在同一頁，一眼看出系統狀態
> - **Filter（篩選）**：從一大堆 Log 裡挑出符合條件的，例如只看狀態碼 404 的
> - **Tag（標籤）**：貼在資源上的「名稱＝值」標記，例如 Project=course-site，可以用來找資源、分攤帳單
> - **commit／push／pull**：commit 是在本機存一個版本，push 是把版本推上 GitHub，pull 是把 GitHub 上的新版本拉下來
> - **GitHub**：放 Git 儲存庫的網站，可以多人一起改、審查、備份程式碼
> - **branch（分支）**：從主線分出一條支線來改東西，改好再合併回 main，不會影響正在用的版本
> - **PR（Pull Request）**：「請把我分支上的修改合併進 main」的申請，組員可以先審查再按合併
> - **部署（Deploy）**：把做好的程式或網站放到伺服器上，讓使用者可以用

> [!abstract]- 流程步驟解說（點開看每一步）
> 1. 工程師在本機開分支、`add`、`commit`，再用 PR 合併回 GitHub。
>
> 2. GitHub 那邊自動做測試、打包、儲存，接著部署到 EC2。
>
> 3. 部署分兩台：**正式**和**測試**。
>
> 4. EC2 要讀 S3 這類資源，靠 **IAM Role** 給權限，不在機器上放金鑰。
>
> 5. 外面的人只能從開放的門進來（安全群組）。
>
> 6. 機器的狀況送到 **CloudWatch**：硬體看指標，軟體看 Log，用 Filter 挑出錯誤，再做 Dashboard。
>
> 7. 帳號裡誰做了什麼，**CloudTrail** 都會留下紀錄。
>
> 8. 整個帳號用**預算**和**項目 Tag** 管錢，出事時寄 Email 給有權限的人。

#### 容易搞混的地方

- **IAM Role 給的是機器的權限，不是人的**：第六章的 course-site-role 就是讓 EC2 讀 S3 照片用的。

- **CloudWatch 和 CloudTrail 名字很像**：CloudWatch 看「機器現在好不好」；CloudTrail 記「誰在什麼時候改了什麼」。第九章就是用 CloudTrail 找到刪 80 埠規則的那筆紀錄。

- 白板左上角還有 Prometheus → 圖表，是對照之前上過的 Prometheus，跟 CloudWatch 做的是同一類事情。

---

## 系列導覽

- 上一篇：[[雲端 5 DevOps 課堂白板圖解]]
- 下一篇：[[雲端 7 雲端與 DevOps 全流程圖，把四篇白板圖解串成一條路]]
- 回到目錄：[[1 觀念筆記/3 雲端/2 白板圖解/index|白板圖解]]

## 相關筆記

- [[雲端 7 雲端與 DevOps 全流程圖，把四篇白板圖解串成一條路]]：把這篇和其他白板圖解串成一張大流程圖
- [[雲端 5 DevOps 課堂白板圖解]]：DevOps 課的白板，Git、Actions、Docker 可以跟第一部分 05、第三部分 04 對照
- [[CloudFormation 的五種用途]]：第三部分 02、03 的 CloudFormation 對照做過的實作
- [[雲端 2 AWS 常用服務整理]]
- [[AWS 實作紀錄總覽]]
- [[雲端 8 AWS 指令速查，EC2、VPC、S3、CloudWatch 和 CloudFormation]]
- [[暖身賽 R2 建置篇，在 AWS 上開 Luanti 遊戲伺服器]]：第四部分 03 用的就是這台主機
- [[VPC 1 怎麼運作，封包從網際網路走到 EC2]]：第一部分 03 和第二部分 01 的 VPC，整理成互動動畫
%% AI 管理區：結束 %%
