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
> - 每一張都分成五個部分：主題、流程圖、步驟解說、容易搞混的地方、老師白板原圖。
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

### 流程步驟解說

1. 老師把左邊（以前學 VirtualBox 那套）和右邊（AWS）並排寫，一個一個對起來。

2. 虛擬設備平台 → **Marketplace**：去哪裡挑系統。

3. 虛擬映像 → **AMI**：開機要用的系統映像檔。

4. 虛擬機 → **Instance**（就是 EC2 的一台機器）。

5. 虛擬硬碟 → **EBS**；網卡 → **ENI**；防火牆 → **Security Group**；命名 → **Tag**。

6. 多出來的是 **Key pair**：AWS 上連進機器要用金鑰，不是帳號密碼。

### 容易搞混的地方

- **Tag 不只是取名字**：`Name` 只是其中一個標籤，後面帳務、權限也會用到標籤（見 02）。

- **Security Group 掛在網卡上**：所以它管的是進出這張網卡的流量，不是整個子網路。

### 老師白板原圖

> [!example]- 2757.jpg：虛擬機和 EC2 對照（點開展開）
> ![[附件/aws-whiteboards/原照/2757.jpg]]

---

## 02　一台 EC2 由哪些東西組成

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

### 流程步驟解說

1. **從 Marketplace 挑 AMI**，用 AMI 開出一台 Instance。

2. **選怎麼租**：On-Demand 用多少付多少；Reservation 先約定長期用，比較便宜；Spot 撿便宜的閒置機器，但隨時可能被收回。

3. **選規格**：像 t3.micro 這種小台的，CPU、記憶體比較少。

4. **硬碟**：EBS 是另外接上去的硬碟，關機資料還在，要規劃備份；Instance store 是機器本身的暫存空間，關機就沒了。

5. **網路**：ENI 上面有 IP。臨時的外部 IP 停機再開會換；要固定就用彈性 IP。外面進來要先過 Security Group。

6. **連進去**：用 Key pair 才能連進系統。

7. **開機自動化**：User data 是開機時自動跑的腳本，用來自動安裝。腳本裡可以去問 Metadata（`169.254.169.254`）拿這台機器自己的資訊。

8. **Tag**：拿來分權限，也拿來分帳，可以照標籤算出每個專案花多少錢。

### 容易搞混的地方

- **停止再啟動，外部 IP 會變**：第九章網站連不上時，我第一件查的事就是 IP 有沒有換。要固定 IP 才需要彈性 IP。

- **User data 只在第一次開機跑**：我在第六章就是因為從 PDF 複製腳本被斷行，照片同步才失敗，事後要進機器自己修。

- **Instance store 不是 EBS**：要留下來的資料不能放在 Instance store。

- 白板左上角還有 DMZ、單一（看不清楚）這幾個字，老師是在講對外服務要放在哪一區，這張沒有展開講。

### 老師白板原圖

老師是一邊講一邊往上加，所以有三張，越後面越完整。

> [!example]- 2758.jpg：EC2 剛開始畫（點開展開）
> ![[附件/aws-whiteboards/原照/2758.jpg]]

> [!example]- 2759.jpg：加上 IP、租賃方式和備份（點開展開）
> ![[附件/aws-whiteboards/原照/2759.jpg]]

> [!example]- 2760.jpg：完整版，加上 User data、Metadata、Instance store、帳務（點開展開）
> ![[附件/aws-whiteboards/原照/2760.jpg]]

---

## 03　一個請求怎麼走進 VPC

### 流程圖

```mermaid
flowchart LR
  req([使用者的請求]):::person --> igw[Internet Gateway]:::cloud
  igw --> rt[Route Table]:::cloud --> nacl[NACL<br/>子網路的防火牆]:::cloud
  subgraph vpc [VPC]
    subgraph subnet [Subnet]
      nacl --> sg[Security Group]:::cloud --> app[Application]:::local
    end
    priv[私有子網路的機器]:::local -->|私網連外| nat[NAT Gateway]:::cloud
    priv -->|走內網| ep[VPC Endpoint]:::cloud --> s3[(S3 等 AWS 資源)]:::cloud
  end
  vpc -.->|流量紀錄| flow[VPC Flow Logs]:::step
  vpc <-->|VPC 之間走內網| peer[VPC Peering<br/>廠商的 VPC]:::cloud
  vpc <-->|組織內共享| share[VPC Sharing<br/>同企業其他部門]:::cloud
  classDef person fill:#ede9fe,stroke:#7c3aed,color:#2e1065
  classDef local fill:#dbeafe,stroke:#2563eb,color:#172554
  classDef cloud fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef step fill:#fef3c7,stroke:#d97706,color:#451a03
```

### 流程步驟解說

1. 外面的請求先到 **Internet Gateway**，這是 VPC 對外的大門。

2. **Route Table** 決定封包往哪個子網路送。

3. 進子網路前先過 **NACL**，這是整個子網路的防火牆。

4. 到了機器前面再過 **Security Group**，才會到應用程式。

5. **私有子網路**的機器要連外（例如更新套件），走 **NAT Gateway**，外面的人連不進來。

6. 要連 S3 這類 AWS 服務，可以走 **VPC Endpoint**，不用繞到網際網路。

7. **VPC Flow Logs** 會記下進出的流量，出事時可以查。

8. 兩個 VPC 要互通：跟廠商用 **VPC Peering**；同一家公司不同部門用 **VPC Sharing**。

### 容易搞混的地方

- **NACL 和 Security Group**：NACL 管整個子網路，Security Group 管單一台機器的網卡。第九章刪掉的是 Security Group 的 80 埠規則，所以只有那台機器連不到。

- **有公有 IP 不代表連得到**：路由表要有往 Internet Gateway 的路。我第六章把 EC2 開在 private1 就是這樣連不到。

- 白板右下角還畫了幾個小圖（Chandler（看不清楚）等），老師是補充講的，這裡沒有整理。

### 老師白板原圖

> [!example]- 2756.jpg：VPC 網路（點開展開）
> ![[附件/aws-whiteboards/原照/2756.jpg]]

---

## 04　CloudWatch：從資料到警報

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

### 流程步驟解說

1. EC2 本身會送出 CPU 這類主機指標。

2. 機器裡面的記憶體、應用程式的 Log，要先裝 **Agent** 才收得到。

3. 收進來的資料變成 **Metric**（指標）。

4. 指標超過門檻就觸發 **Alarm**，可以寄 **Email**，也可以接**自動處理**。自動處理再延伸下去就是事件驅動架構（Event-Driven Architecture）。

5. 一個應用要看的指標很多，所以要做 **Dashboard** 把它們排在一起看。

### 容易搞混的地方

- **記憶體不是 EC2 原本就有的指標**：要裝 CloudWatch Agent。第八章我就是裝了 Agent 之後，才多出 CWAgent 底下的 mem_used_percent。

- **警報條件的「大於」和「大於等於」**：我在第七章把狀態檢查設成大於 1，這個指標只有 0 和 1，永遠不會響；第八章錯誤次數也差一點設錯。

- 白板左下角寫「CloudWatch → 監控、設定、使用」（有一個字看不清楚），老師是在說 CloudWatch 是整個監控的入口。

### 老師白板原圖

> [!example]- 2761.jpg：CloudWatch 流程（點開展開）
> ![[附件/aws-whiteboards/原照/2761.jpg]]

---

## 05　從 GitHub 部署到 EC2，權限和紀錄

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

### 流程步驟解說

1. 工程師在本機開分支、`add`、`commit`，再用 PR 合併回 GitHub。

2. GitHub 那邊自動做測試、打包、儲存，接著部署到 EC2。

3. 部署分兩台：**正式**和**測試**。

4. EC2 要讀 S3 這類資源，靠 **IAM Role** 給權限，不在機器上放金鑰。

5. 外面的人只能從開放的門進來（安全群組）。

6. 機器的狀況送到 **CloudWatch**：硬體看指標，軟體看 Log，用 Filter 挑出錯誤，再做 Dashboard。

7. 帳號裡誰做了什麼，**CloudTrail** 都會留下紀錄。

8. 整個帳號用**預算**和**項目 Tag** 管錢，出事時寄 Email 給有權限的人。

### 容易搞混的地方

- **IAM Role 給的是機器的權限，不是人的**：第六章的 course-site-role 就是讓 EC2 讀 S3 照片用的。

- **CloudWatch 和 CloudTrail 名字很像**：CloudWatch 看「機器現在好不好」；CloudTrail 記「誰在什麼時候改了什麼」。第九章就是用 CloudTrail 找到刪 80 埠規則的那筆紀錄。

- 白板左上角還有 Prometheus → 圖表，是對照之前上過的 Prometheus，跟 CloudWatch 做的是同一類事情。

### 老師白板原圖

> [!example]- 2762.jpg：部署、權限和紀錄（點開展開）
> ![[附件/aws-whiteboards/原照/2762.jpg]]

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 相關筆記

- [[AWS 常用服務整理]]
- [[AWS 實作紀錄總覽]]
- [[DevOps 課堂白板圖解]]：DevOps 課的白板，Git、Actions、Docker 那幾張可以跟 05 對照
- [[AWS 課程回顧白板圖解，從架構、CloudFormation 到 DevSecOps]]：課程回顧的白板，接著這篇看
%% AI 管理區：結束 %%
