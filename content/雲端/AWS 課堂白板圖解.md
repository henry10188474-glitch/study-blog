---
title: AWS 課堂白板圖解
date: 2026-12-22
tags:
  - 雲端
  - 實作
description: "把 AWS 課老師的 7 張白板整理成 5 張流程圖：虛擬機對照 EC2、EC2 的組成、VPC 網路、CloudWatch 監控，以及從 GitHub 部署到 EC2 時的權限和紀錄"
draft: false
---

AWS 課上老師在白板畫了好幾張圖，我把 7 張照片整理成 5 個主題。服務的介紹在 [[AWS 常用服務整理]]，實際操作在 [[AWS 實作紀錄總覽]]，這篇專門放圖。

> [!info] 怎麼看這篇
> - 每個主題都照同一個順序：老師白板原圖 → 流程圖 → 流程步驟解說 → 實際設定範例 → 容易搞混的地方。先看老師原本畫什麼，再看整理過的圖和說明，最後是實際怎麼做、哪裡容易弄錯。
> - 流程圖的顏色：**紫色**是人，**藍色**是機器或本機，**綠色**是 AWS 的服務，**黃色**是自動執行的步驟，**紅色**是要特別注意的地方。
> - 老師白板原圖預設是收起來的，點一下標題就會展開。白板字是手寫的，有幾個字我看不太清楚，會用「（看不清楚）」標出來。

| 編號 | 主題 | 相關實作 |
|---|---|---|
| 01 | [虛擬機對照 EC2](#01虛擬機對照-ec2) | 觀念為主 |
| 02 | [一台 EC2 由哪些東西組成](#02一台-ec2-由哪些東西組成) | [[AWS 第六章 用 EC2 把課程網站跑起來，排除連不上和照片不見]] |
| 03 | [一個請求怎麼走進 VPC](#03一個請求怎麼走進-vpc) | [[AWS 第五章 核對網站要用的 VPC 和安全群組]] |
| 04 | [CloudWatch：從資料到警報](#04cloudwatch從資料到警報) | [[AWS 第七章 用 SNS 和 CloudWatch 警報，網站出事第一個知道\|第七章]]、[[AWS 第八章 用 CloudWatch Agent 收集 Log，錯誤太多就通知\|第八章]] |
| 05 | [從 GitHub 部署到 EC2，權限和紀錄](#05從-github-部署到-ec2權限和紀錄) | [[AWS 第九章 網站突然連不上，用 CloudTrail 查出是誰改了設定\|第九章]] |

---

## 01　虛擬機對照 EC2

### 老師白板原圖

> [!example]- 2757.jpg：虛擬機和 EC2 對照（點開展開）
> ![[附件/aws-whiteboards/原照/2757.jpg]]

### 流程圖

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

### 流程步驟解說

1. 老師把左邊（以前學 VirtualBox 那套）和右邊（AWS）並排寫，一個一個對起來。

2. 虛擬設備平台 → **Marketplace**：去哪裡挑系統。

3. 虛擬映像 → **AMI**：開機要用的系統映像檔。

4. 虛擬機 → **Instance**（就是 EC2 的一台機器）。

5. 虛擬硬碟 → **EBS**；網卡 → **ENI**；防火牆 → **Security Group**；命名 → **Tag**。

6. 多出來的是 **Key pair**：AWS 上連進機器要用金鑰，不是帳號密碼。

### 實際設定範例

> [!note] 這一段是我補充的
> 白板上沒有寫，是我另外整理的實際操作。ID、名稱、網段都是舉例，照自己的環境換掉。

以前在 VirtualBox 用滑鼠點的步驟，在 AWS 上都可以用指令（AWS CLI）做：

| 指令 | 用途 |
|---|---|
| `aws ec2 create-key-pair --key-name my-key --query KeyMaterial --output text > my-key.pem` | 建一組 Key pair，把私鑰存成檔案，之後連進機器用 |
| `aws ec2 describe-images --owners amazon --filters "Name=name,Values=al2023-ami-*-x86_64"` | 找 Amazon Linux 2023 的 AMI，等於以前去挑映像檔 |
| `aws ec2 run-instances --image-id ami-xxxx --instance-type t3.micro --key-name my-key --security-group-ids sg-xxxx --tag-specifications 'ResourceType=instance,Tags=[{Key=Name,Value=web}]'` | 用 AMI 開一台 Instance，同時指定規格、金鑰、安全群組和 Name 標籤 |
| `aws ec2 describe-volumes` | 看這個帳號有哪些 EBS 硬碟 |

### 容易搞混的地方

- **Tag 不只是取名字**：`Name` 只是其中一個標籤，後面帳務、權限也會用到標籤（見 02）。

- **Security Group 掛在網卡上**：所以它管的是進出這張網卡的流量，不是整個子網路。

---

## 02　一台 EC2 由哪些東西組成

### 老師白板原圖

老師是一邊講一邊往上加，所以有三張，越後面越完整。

> [!example]- 2758.jpg：EC2 剛開始畫（點開展開）
> ![[附件/aws-whiteboards/原照/2758.jpg]]

> [!example]- 2759.jpg：加上 IP、租賃方式和備份（點開展開）
> ![[附件/aws-whiteboards/原照/2759.jpg]]

> [!example]- 2760.jpg：完整版，加上 User data、Metadata、Instance store、帳務（點開展開）
> ![[附件/aws-whiteboards/原照/2760.jpg]]

### 流程圖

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

### 流程步驟解說

1. **從 Marketplace 挑 AMI**，用 AMI 開出一台 Instance。

2. **選怎麼租**：On-Demand 用多少付多少；Reservation 先約定長期用，比較便宜；Spot 撿便宜的閒置機器，但隨時可能被收回。

3. **選規格**：像 t3.micro 這種小台的，CPU、記憶體比較少。

4. **硬碟**：EBS 是另外接上去的硬碟，關機資料還在，要規劃備份；Instance store 是機器本身的暫存空間，關機就沒了。

5. **網路**：ENI 上面有 IP。臨時的外部 IP 停機再開會換；要固定就用彈性 IP。外面進來要先過 Security Group。

6. **連進去**：用 Key pair 才能連進系統。

7. **開機自動化**：User data 是開機時自動跑的腳本，用來自動安裝。腳本裡可以去問 Metadata（`169.254.169.254`）拿這台機器自己的資訊。

8. **Tag**：拿來分權限，也拿來分帳，可以照標籤算出每個專案花多少錢。

### 實際設定範例

> [!note] 這一段是我補充的
> 白板上沒有寫，是我另外整理的實際操作。ID、名稱、網段都是舉例，照自己的環境換掉。

**User data：開機自動裝 Apache**

```bash
#!/bin/bash
dnf install -y httpd
systemctl enable --now httpd
```

**在機器裡問 Metadata**（Amazon Linux 2023 預設要先拿 token，也就是 IMDSv2）

```bash
TOKEN=$(curl -s -X PUT "http://169.254.169.254/latest/api/token" -H "X-aws-ec2-metadata-token-ttl-seconds: 21600")
curl -s -H "X-aws-ec2-metadata-token: $TOKEN" http://169.254.169.254/latest/meta-data/instance-id
```

**常用指令**

| 指令 | 用途 |
|---|---|
| `ssh -i my-key.pem ec2-user@<公有 IP>` | 用 Key pair 連進 Amazon Linux，預設帳號是 ec2-user |
| `aws ec2 stop-instances --instance-ids i-xxxx` | 停止機器，EBS 的資料還在，外部 IP 會被收回 |
| `aws ec2 allocate-address` | 申請一個彈性 IP |
| `aws ec2 associate-address --instance-id i-xxxx --allocation-id eipalloc-xxxx` | 把彈性 IP 綁到機器上，停機再開 IP 也不會變 |

### 容易搞混的地方

- **停止再啟動，外部 IP 會變**：第九章網站連不上時，我第一件查的事就是 IP 有沒有換。要固定 IP 才需要彈性 IP。

- **User data 只在第一次開機跑**：我在第六章就是因為從 PDF 複製腳本被斷行，照片同步才失敗，事後要進機器自己修。

- **Instance store 不是 EBS**：要留下來的資料不能放在 Instance store。

- 白板左上角還有 DMZ、單一（看不清楚）這幾個字，老師是在講對外服務要放在哪一區，這張沒有展開講。

---

## 03　一個請求怎麼走進 VPC

### 老師白板原圖

> [!example]- 2756.jpg：VPC 網路（點開展開）
> ![[附件/aws-whiteboards/原照/2756.jpg]]

### 流程圖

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

### 流程步驟解說

1. 外面的請求經過網際網路，先到 **Internet Gateway**，這是 VPC 對外的大門。

2. **公有子網路的路由表**決定封包往哪裡送。路由表是查方向用的「地圖」，不是一台真的設備，這裡照老師白板畫成一站，方便看順序。

3. 進子網路前先過 **NACL**，這是整個子網路的防火牆。

4. 到了機器前面再過 **Security Group**，才會到 **EC2 網頁伺服器**。

5. 網頁伺服器透過**內部連線**，把工作交給放在**私有子網路**的 **EC2 應用程式伺服器**，外面的人直接連不到它。

6. 應用程式伺服器要連外（例如更新套件），先查**私有子網路的路由表**，送到放在**公有子網路**的 **NAT Gateway**，再從 **Internet Gateway** 出去；外面的人還是連不進來。

7. 要連 S3，私有子網路的路由表會把它導到 **VPC Endpoint**，走 AWS 內部網路，不用繞到網際網路。S3 本身不在 VPC 裡面，Endpoint 只是通往它的內部通道。

8. VPC 還可以搭配：跟廠商的 VPC 互通用 **VPC Peering**；把子網路分給組織內其他帳號用 **VPC Sharing**；用 **VPC Flow Logs** 記下進出的流量，出事時可以查。

### 實際設定範例

> [!note] 這一段是我補充的
> 白板上沒有寫，是為了把以前學的路由、ACL 串起來另外整理的。網段 10.0.0.0/16 只是舉例。

**公有子網路的路由表**

| 目的地（Destination） | 下一站（Target） | 意思 |
| --- | --- | --- |
| 10.0.0.0/16 | local | VPC 裡面的機器互相連，直接走內部 |
| 0.0.0.0/0 | Internet Gateway | 其他所有地方，都從大門出去 |

**私有子網路的路由表**

| 目的地（Destination） | 下一站（Target） | 意思 |
| --- | --- | --- |
| 10.0.0.0/16 | local | VPC 裡面的機器互相連，直接走內部 |
| 0.0.0.0/0 | NAT Gateway | 要連外，先交給 NAT Gateway 代連 |
| S3 的網段清單（Prefix List） | VPC Endpoint（Gateway 型） | 要連 S3，走內部通道 |

所以同一台私有 EC2，跑 `apt update` 下載套件會走 NAT Gateway，讀 S3 的檔案會走 VPC Endpoint，是路由表幫它分開的。

**NACL 和 Security Group 比一比**

| 比較 | NACL | Security Group |
| --- | --- | --- |
| 管的範圍 | 整個子網路 | 單一台機器的網卡 |
| 規則 | 可以「允許」也可以「拒絕」 | 只能「允許」，沒寫到的都擋 |
| 回程的流量 | 不會記得連線（Stateless），回程也要另外開規則 | 會記得連線（Stateful），進來的連線回程自動放行 |

NACL 跟以前在 Cisco 設的 ACL 很像，規則照編號由小到大比對。

### 容易搞混的地方

- **NACL 和 Security Group**：NACL 管整個子網路，Security Group 管單一台機器的網卡。第九章刪掉的是 Security Group 的 80 埠規則，所以只有那台機器連不到。

- **有公有 IP 不代表連得到**：路由表要有往 Internet Gateway 的路。我第六章把 EC2 開在 private1 就是這樣連不到。

- **VPC Peering 不是接上就通**：兩邊的路由表都要加往對方網段的路，兩個 VPC 的網段也不能重疊。而且不能「借道」：A 接 B、B 接 C，A 還是連不到 C。

- **VPC Sharing 要透過 AWS RAM**：在 Resource Access Manager 裡把子網路分享出去，對象是同一個 AWS Organizations 裡的其他帳號。

- **VPC Flow Logs 只記「誰連誰」**：記的是來源、目的地、埠號、允許還是拒絕，不會記封包內容。連不到的時候看到 REJECT，就知道是被 NACL 或 Security Group 擋掉的。

- 白板右下角還畫了幾個小圖（Chandler（看不清楚）等），老師是補充講的，這裡沒有整理。

---

## 04　CloudWatch：從資料到警報

### 老師白板原圖

> [!example]- 2761.jpg：CloudWatch 流程（點開展開）
> ![[附件/aws-whiteboards/原照/2761.jpg]]

### 流程圖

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

### 流程步驟解說

1. EC2 本身會送出 CPU 這類主機指標。

2. 機器裡面的記憶體、應用程式的 Log，要先裝 **Agent** 才收得到。

3. 收進來的資料變成 **Metric**（指標）。

4. 指標超過門檻就觸發 **Alarm**，可以寄 **Email**，也可以接**自動處理**。自動處理再延伸下去就是事件驅動架構（Event-Driven Architecture）。

5. 一個應用要看的指標很多，所以要做 **Dashboard** 把它們排在一起看。

### 實際設定範例

> [!note] 這一段是我補充的
> 白板上沒有寫，是我另外整理的實際操作。ID、名稱、網段都是舉例，照自己的環境換掉。

**建一個 CPU 太高就通知的警報**

```bash
aws cloudwatch put-metric-alarm \
  --alarm-name cpu-high \
  --namespace AWS/EC2 --metric-name CPUUtilization \
  --dimensions Name=InstanceId,Value=i-xxxx \
  --statistic Average --period 300 --evaluation-periods 1 \
  --threshold 80 --comparison-operator GreaterThanOrEqualToThreshold \
  --alarm-actions arn:aws:sns:ap-southeast-2:<帳號 ID>:alert-topic
```

**常用指令**

| 指令 | 用途 |
|---|---|
| `aws sns subscribe --topic-arn <主題 ARN> --protocol email --notification-endpoint you@example.com` | 讓警報寄 Email，要去信箱按確認才會生效 |
| `sudo dnf install -y amazon-cloudwatch-agent` | 在 EC2 上裝 CloudWatch Agent，才收得到記憶體和 Log |
| `aws cloudwatch describe-alarms --state-value ALARM` | 看現在有哪些警報在響 |

**比較條件怎麼選**

| 寫法 | 意思 |
|---|---|
| `GreaterThanThreshold` | 大於門檻才響 |
| `GreaterThanOrEqualToThreshold` | 大於或等於門檻就響，只有 0 和 1 的指標要用這個 |

### 容易搞混的地方

- **記憶體不是 EC2 原本就有的指標**：要裝 CloudWatch Agent。第八章我就是裝了 Agent 之後，才多出 CWAgent 底下的 mem_used_percent。

- **警報條件的「大於」和「大於等於」**：我在第七章把狀態檢查設成大於 1，這個指標只有 0 和 1，永遠不會響；第八章錯誤次數也差一點設錯。

- 白板左下角寫「CloudWatch → 監控、設定、使用」（有一個字看不清楚），老師是在說 CloudWatch 是整個監控的入口。

---

## 05　從 GitHub 部署到 EC2，權限和紀錄

### 老師白板原圖

> [!example]- 2762.jpg：部署、權限和紀錄（點開展開）
> ![[附件/aws-whiteboards/原照/2762.jpg]]

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%

### 流程圖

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

### 流程步驟解說

1. 工程師在本機開分支、`add`、`commit`，再用 PR 合併回 GitHub。

2. GitHub 那邊自動做測試、打包、儲存，接著部署到 EC2。

3. 部署分兩台：**正式**和**測試**。

4. EC2 要讀 S3 這類資源，靠 **IAM Role** 給權限，不在機器上放金鑰。

5. 外面的人只能從開放的門進來（安全群組）。

6. 機器的狀況送到 **CloudWatch**：硬體看指標，軟體看 Log，用 Filter 挑出錯誤，再做 Dashboard。

7. 帳號裡誰做了什麼，**CloudTrail** 都會留下紀錄。

8. 整個帳號用**預算**和**項目 Tag** 管錢，出事時寄 Email 給有權限的人。

### 實際設定範例

> [!note] 這一段是我補充的
> 白板上沒有寫，是我另外整理的實際操作。ID、名稱、網段都是舉例，照自己的環境換掉。

**GitHub Actions 用 OIDC 借 IAM Role，不放金鑰**

```yaml
permissions:
  id-token: write
  contents: read
steps:
  - uses: aws-actions/configure-aws-credentials@v6
    with:
      role-to-assume: arn:aws:iam::<帳號 ID>:role/github-deploy
      aws-region: ap-southeast-2
  - run: |
      aws ssm send-command --document-name AWS-RunShellScript \
        --targets Key=tag:Name,Values=web \
        --parameters 'commands=["cd /app && git pull"]'
```

**常用指令**

| 指令 | 用途 |
|---|---|
| `aws sts get-caller-identity` | 確認現在是用哪個身分在操作 |
| `aws cloudtrail lookup-events --lookup-attributes AttributeKey=EventName,AttributeValue=RevokeSecurityGroupIngress` | 查是誰刪了安全群組的規則，第九章就是這樣查的 |
| `aws ec2 describe-instances --filters Name=tag:project,Values=course-site` | 用 Tag 找出同一個專案的機器 |

### 容易搞混的地方

- **IAM Role 給的是機器的權限，不是人的**：第六章的 course-site-role 就是讓 EC2 讀 S3 照片用的。

- **CloudWatch 和 CloudTrail 名字很像**：CloudWatch 看「機器現在好不好」；CloudTrail 記「誰在什麼時候改了什麼」。第九章就是用 CloudTrail 找到刪 80 埠規則的那筆紀錄。

- 白板左上角還有 Prometheus → 圖表，是對照之前上過的 Prometheus，跟 CloudWatch 做的是同一類事情。

## 相關筆記

- [[AWS 常用服務整理]]
- [[AWS 實作紀錄總覽]]
- [[DevOps 課堂白板圖解]]：DevOps 課的白板，Git、Actions、Docker 那幾張可以跟 05 對照
- [[AWS 課程回顧白板圖解，從架構、CloudFormation 到 DevSecOps]]：課程回顧的白板，接著這篇看
- [[AWS 課堂白板圖解（二），VPC 用大樓來比喻、在 S3 上搭儲存架構]]：同一門課的另外 3 張白板（VPC 比喻、S3 儲存架構）
%% AI 管理區：結束 %%
