---
title: AWS 課堂白板圖解（二），VPC 用大樓來比喻、在 S3 上搭儲存架構
date: 2026-12-25
tags:
  - 雲端
description: "兩個主題：用大樓比喻 VPC 的核心名詞（Internet Gateway、Route Table、NACL、Subnet、Security Group），以及在 S3 上搭儲存架構要決定的事：儲存類別、上傳方式、地區、加密和版本控制"
draft: false
---

> [!abstract] 這篇在整理什麼
> 老師在 AWS 課畫的另外 3 張白板，一張講 VPC 的核心名詞，兩張講 S3 的儲存架構。照片跟 [[AWS 課堂白板圖解]] 的都不一樣，不過 VPC 那張跟那篇的 03「一個請求怎麼走進 VPC」主題相近，這篇只補白板上新的部分（大樓的比喻），請求怎麼一關一關走，看那篇就好。

> [!info] 怎麼看這篇
> - 每個主題都照同一個順序：老師白板原圖 → 流程圖 → 流程步驟解說 → 實際設定範例 → 容易搞混的地方。先看老師原本畫什麼，再看整理過的圖和說明，最後是實際怎麼做、哪裡容易弄錯。
> - 流程圖的顏色：**紫色**是人，**藍色**是比喻或檔案，**綠色**是 AWS 的服務，**黃色**是要做的決定，**紅色**是要特別注意的地方。
> - 白板字是手寫的，看不清楚的字我會標「（看不清楚）」，不自己猜。
> - 照片右邊的線上會議畫面和同學已經裁掉。

| 編號 | 主題 |
|---|---|
| 01 | VPC 的核心名詞，用大樓來比喻 |
| 02 | 在 S3 上搭儲存架構 |

---

## 01　VPC 的核心名詞，用大樓來比喻

### 老師白板原圖

> [!example]- 2753.jpg：VPC 的核心名詞（點開展開）
> ![[附件/aws-whiteboards/原照/2753.jpg]]

### 流程圖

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

### 流程步驟解說

1. 白板左上寫「VPC 網路設計 → 核心名詞」，老師先用一棟**大樓**來比喻：整棟大樓是 **VPC**，一層一層的**樓層**是 **Subnet**，一樓有**大門**。

2. 中間那張把大樓換成真的 VPC：外框寫著 **10.0.0.0/16**，裡面切成四塊 **Subnet**，左邊的 **Gateway** 就是大門，下面寫「路由」。

3. 右上紅字是一個請求走進來的順序：**Internet Gateway → network → Route Table → NACL → Subnet → SG → EC2**，旁邊藍字把 NACL 寫完整：**Network Access Control List**。

4. 右邊那張是同一個順序畫成圖：VPC 邊上是 Internet Gateway，下面有一張 Route Table，Subnet 的邊上是 NACL，EC2 外面再包一層 **Security group**。

5. 最下面一排是大樓的版本：人 → 大門 → …… → 樓層 → …… → 房間（中間幾個字看不清楚），意思是從外面走到自己的房間，要經過好幾道關卡，對應上面那串 AWS 名詞。

### 實際設定範例

> [!note] 這一段是我補充的
> 白板上沒有寫，是我另外整理的實際操作。ID、名稱、網段都是舉例，照自己的環境換掉。

照大樓的順序，用指令把一棟 VPC 蓋起來：

| 指令 | 大樓的比喻 | 用途 |
|---|---|---|
| `aws ec2 create-vpc --cidr-block 10.0.0.0/16` | 蓋一棟大樓 | 建 VPC，決定整棟的網段 |
| `aws ec2 create-subnet --vpc-id vpc-xxxx --cidr-block 10.0.1.0/24` | 隔出一層樓 | 在 VPC 裡切一個子網路 |
| `aws ec2 create-internet-gateway` | 做一扇大門 | 建 Internet Gateway |
| `aws ec2 attach-internet-gateway --vpc-id vpc-xxxx --internet-gateway-id igw-xxxx` | 把大門裝到大樓上 | 大門要接到 VPC 才有用 |
| `aws ec2 create-route --route-table-id rtb-xxxx --destination-cidr-block 0.0.0.0/0 --gateway-id igw-xxxx` | 在樓層貼出口指示 | 路由表加一條「往外走大門」 |
| `aws ec2 associate-route-table --route-table-id rtb-xxxx --subnet-id subnet-xxxx` | 指示牌貼到哪一層 | 把路由表綁到子網路，這一層才變成公有子網路 |

### 容易搞混的地方

- **NACL 和 Security Group 都是防火牆，但管的範圍不同**：NACL 像樓層的門禁，管整個子網路；Security Group 像每個房間的門鎖，管一台 EC2。

- **Route Table 不是防火牆**：它只決定「往哪裡走」，不決定「能不能進」。路沒接到 Internet Gateway，就算防火牆全開也出不去。

---

## 02　在 S3 上搭儲存架構

### 老師白板原圖

> [!example]- 2752.jpg：S3 儲存架構，寫滿的版本（點開展開）
> ![[附件/aws-whiteboards/原照/2752.jpg]]

> [!example]- 2751.jpg：S3 儲存架構，比較早的版本（點開展開）
> ![[附件/aws-whiteboards/原照/2751.jpg]]

%% AI 管理區：開始 %%

### 流程圖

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

### 流程步驟解說

1. 白板標題是「在 AWS 上搭建儲存架構」。最中間畫一個**桶子（Bucket）**，人手上拿著要放進去的**檔案（Object）**。

2. **檔案大小**決定怎麼上傳：一般的用**瀏覽器**上傳；比較大的用**指令**，搭配 **Multipart upload** 分段上傳；量非常大的就用 **AWS Snow family**。白板上這幾個圈圈裡有寫數字，但看不清楚。

3. 建桶子時要決定四件事：**儲存地區**、**Bucket 種類**（一般用 General Purpose）、**資料加密**（可以用 KMS）、**資料保護**（打開 Versioning）。

4. 左邊寫**存取權限**和**存取頻率**：權限決定誰能讀寫這個桶子；頻率決定要選哪個**儲存類別**。

5. 上方紅字列出三種儲存類別：**Standard、Standard-IA、One Zone-IA**，旁邊寫要看兩種錢：**儲存成本**（放著就要付）和**操作成本**（每次讀寫要付）。

6. 桶子右邊連著一個寫「**成本**」的標籤，意思是幫桶子貼標籤（Tag），帳單就能照專案分開算。

### 我自己整理的版本

照白板重新整理一次，改成「先建 Bucket → 再上傳檔案 → 存放之後」三段，順序比較接近實際操作：

```mermaid
flowchart TD
  user[地端電腦／使用者]:::person
  subgraph setup [① 先建立 Bucket：基本設定]
    region[Region 儲存區域]:::cfg --> bk[建立 Bucket 儲存貯體]:::cfg
    bk --> type[Bucket 種類：General Purpose]:::cfg
    bk --> perm[存取權限<br/>預設封鎖公開存取]:::sec
    bk --> prot[資料保護設定]:::sec
    prot --> ver[Versioning 版本管理]:::sec
    prot --> enc[Encryption 加密<br/>預設 SSE-S3]:::sec
    enc -.-> kms[KMS 金鑰管理（選用）]:::sec
  end
  user --> region
  subgraph up [② 準備並上傳檔案]
    obj[準備檔案 Object]:::file --> cls{選擇儲存類別<br/>沒選就是 Standard}:::step
    cls -->|經常使用| std[S3 Standard]:::store
    cls -->|較少使用| ia[S3 Standard-IA]:::store
    cls -->|較少使用且資料可重建| oz[S3 One Zone-IA]:::store
    std --> size
    ia --> size
    oz --> size
    size{檔案大小、資料量<br/>及網路條件}:::step
    size -->|一般檔案| b1[瀏覽器或 AWS CLI 上傳]:::file
    size -->|大型檔案| b2[Multipart Upload 分段上傳]:::file
    size -->|大量資料及頻寬受限| b3[離線移轉：Snow Family]:::file
    b1 --> chk[存取權限檢查]:::sec
    b2 --> chk
    b3 --> chk
    chk --> store[Object 儲存至 S3 Bucket]:::store
  end
  bk ==>|建好之後| obj
  perm -.-> chk
  subgraph after [③ 存放之後]
    lc[生命週期規則<br/>一段時間後自動轉換類別]:::step
    c1[Standard：儲存成本＋操作成本]:::cost
    c2[IA 類：儲存成本＋操作成本＋取回費用<br/>最少收 30 天、小於 128KB 照 128KB 算]:::cost
  end
  store -.-> lc
  store --> c1
  store --> c2
  classDef person fill:#ede9fe,stroke:#7c3aed,color:#2e1065
  classDef cfg fill:#fef3c7,stroke:#d97706,color:#451a03
  classDef sec fill:#ede9fe,stroke:#7c3aed,color:#2e1065
  classDef file fill:#dbeafe,stroke:#2563eb,color:#172554
  classDef step fill:#fef9c3,stroke:#ca8a04,color:#422006
  classDef store fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef cost fill:#fee2e2,stroke:#dc2626,color:#450a0a
```

> [!tip]- 圖上的名詞看不懂？點開看註解
> - **Region（區域）**：AWS 在世界各地的機房群，桶子建在哪個區域，資料就放在那裡
> - **Bucket（桶子）**：裝檔案的容器，名稱全世界不能重複
> - **General Purpose**：一般用途的桶子，最常見的種類
> - **Object（物件）**：放進 S3 的每一個檔案，加上它的名稱和說明資料
> - **Versioning（版本控制）**：檔案被覆蓋或刪掉時，舊版本還留著，可以救回來
> - **SSE-S3**：S3 預設的加密方式，金鑰由 S3 自己管理，不用另外設定
> - **KMS**：Key Management Service，想自己管加密金鑰、留下使用紀錄時才用
> - **S3 Standard**：常常要讀的檔案放這裡，存放比較貴、讀取不另外收費
> - **S3 Standard-IA**：不常讀的檔案放這裡，存放便宜，但每次讀取要另外付錢
> - **S3 One Zone-IA**：跟 Standard-IA 一樣不常讀，但只放在一個可用區，更便宜，機房出事資料可能不見
> - **Multipart Upload（分段上傳）**：大檔案切成很多小塊分開上傳，斷線只要重傳那一塊；一次上傳最多 5GB，更大的一定要用它
> - **Snow Family**：AWS 寄實體儲存設備給你，裝滿資料再寄回去，適合網路傳不完的大量資料（2025 年 11 月起已不接受新客戶，新客戶改用線上傳輸的 DataSync）
> - **Lifecycle（生命週期規則）**：設定上傳幾天後自動轉到比較便宜的儲存類別，或自動刪除，不用手動搬

跟白板比，我調整了這幾個地方：

- **先建 Bucket 再上傳**：桶子的區域、權限、版本控制、加密都要先設定好，檔案才有地方放

- **儲存類別在上傳時就選**：沒選就是 Standard；之後要換，通常交給「生命週期規則」在一段時間後自動轉

- **加密預設就開著**：新上傳的檔案預設用 S3 自己管的金鑰加密（SSE-S3），想自己管金鑰、留稽核紀錄才用 KMS

- **IA 類的隱藏規則**：最少收 30 天的儲存費，小於 128KB 的檔案也照 128KB 算，所以很快就會刪掉的小檔案不適合放 IA

### 實際設定範例

> [!note] 這一段是我補充的
> 白板上沒有寫，是我另外整理的實際操作。ID、名稱、網段都是舉例，照自己的環境換掉。

| 指令 | 用途 |
|---|---|
| `aws s3 mb s3://my-bucket --region ap-southeast-2` | 建桶子，同時決定儲存地區 |
| `aws s3api put-bucket-versioning --bucket my-bucket --versioning-configuration Status=Enabled` | 打開 Versioning，檔案被蓋掉還能找回舊版 |
| `aws s3 cp photo.jpg s3://my-bucket/ --storage-class STANDARD_IA` | 上傳時直接指定儲存類別，沒寫就是 Standard |
| `aws s3 cp big.iso s3://my-bucket/` | 大檔案用 CLI 上傳，CLI 會自動切成 Multipart 分段傳 |
| `aws s3api put-bucket-tagging --bucket my-bucket --tagging 'TagSet=[{Key=project,Value=course-site}]'` | 幫桶子貼成本標籤，帳單可以照專案分開 |
| `aws s3api put-bucket-encryption --bucket my-bucket --server-side-encryption-configuration '{"Rules":[{"ApplyServerSideEncryptionByDefault":{"SSEAlgorithm":"aws:kms"}}]}'` | 預設加密從 SSE-S3 改成用 KMS 的金鑰 |

### 容易搞混的地方

- **IA 不是比較慢，是讀取要另外付錢**：讀的速度跟 Standard 差不多，但每次讀都要付費，所以只適合放很少用到的檔案，例如舊的備份。常常要讀的檔案放 IA，反而會更貴。

- **Versioning 會讓容量變大**：每次覆蓋都會多留一個舊版本，舊版本也要付儲存費。我在 CloudFormation 單元二開過版本控制，練完要記得清空才刪得掉桶子。

- **右上角那張小圖和左邊兩個圈圈我看不懂**：右上角像是一個網路圖，下面有「權限」和兩個人；左邊圈圈裡的字和最後一張照片左邊的 9:00～11:30、12:30～19:00，可能是在舉「什麼時段會存取資料」的例子，但我不確定，先不寫進流程圖。

## 相關筆記

- [[AWS 課堂白板圖解]]：前一批 AWS 課的白板，03 是請求怎麼一關一關走進 VPC
- [[AWS 課程回顧白板圖解，從架構、CloudFormation 到 DevSecOps]]：課程回顧的白板
- [[AWS 常用服務整理]]：VPC、S3 的介紹
- [[AWS 第四章 建 S3 儲存貯體，把課程照片放上雲端]]：動手建 S3 桶子
- [[AWS 第五章 核對網站要用的 VPC 和安全群組]]：在主控台核對 VPC 和安全群組
%% AI 管理區：結束 %%
