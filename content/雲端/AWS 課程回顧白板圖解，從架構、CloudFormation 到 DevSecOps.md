---
title: AWS 課程回顧白板圖解，從架構、CloudFormation 到 DevSecOps
date: 2026-12-25
tags:
  - 雲端
  - 實作
description: "把課程回顧的 3 張白板整理成 4 張流程圖：上雲要顧的五件事、CloudFormation 範本結構、堆疊／漂移／變更集，以及加上 IaC 和 DevSecOps 的部署流水線"
draft: false
---

老師在課程回顧時，用同一塊白板一邊講一邊往上加，把這幾週學的 AWS、CloudFormation 和 DevOps 串成一條線。我把 3 張照片整理成 4 個主題。前一批白板在 [[AWS 課堂白板圖解]]，這篇接著放。

> [!info] 怎麼看這篇
> - 每個主題都照同一個順序：老師白板原圖 → 流程圖 → 流程步驟解說 → 實際設定範例 → 容易搞混的地方。先看老師原本畫什麼，再看整理過的圖和說明，最後是實際怎麼做、哪裡容易弄錯。
> - 流程圖的顏色：**紫色**是人，**藍色**是機器或檔案，**綠色**是 AWS 的服務，**黃色**是自動執行的步驟，**紅色**是要特別注意的地方。
> - 老師白板原圖預設是收起來的，點一下標題就會展開。白板字是手寫的，有幾個字我看不太清楚，會用「（看不清楚）」標出來。
> - 照片右邊的線上會議畫面有同學的名字，已經裁掉。

| 編號 | 主題 | 相關實作 |
|---|---|---|
| 01 | 一個服務上雲要顧的五件事 | [[暖身賽 R2 建置篇，在 AWS 上開 Luanti 遊戲伺服器\|暖身賽]]的六個角色就是照這樣分 |
| 02 | CloudFormation 範本的三個區塊 | CloudFormation 單元一 |
| 03 | 堆疊、漂移和變更集 | CloudFormation 單元二 |
| 04 | 部署流水線，加上 IaC 和 DevSecOps | [[實作 3-1 用 GitHub Actions 讓部落格自動建置並上線]] |

---

## 01　一個服務上雲要顧的五件事

### 老師白板原圖

> [!example]- 2765.jpg：上雲的五件事和範本結構（點開展開）
> ![[附件/aws-whiteboards/原照/2765.jpg]]

### 流程圖

```mermaid
flowchart LR
  u[使用者]:::person --> net
  subgraph vpc [網路架構設計]
    net[連線入口]:::cloud --> srv[伺服器作業]:::cloud
    srv --> data[資料儲存]:::cloud
  end
  perm[權限管理]:::bad -.-> vpc
  mon[監控]:::step -.-> vpc
  mon --> hw[軟硬體]:::step
  mon --> act[行為]:::step
  classDef person fill:#ede9fe,stroke:#7c3aed,color:#2e1065
  classDef cloud fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef step fill:#fef3c7,stroke:#d97706,color:#451a03
  classDef bad fill:#fee2e2,stroke:#dc2626,color:#450a0a
```

> [!tip]- 圖上的名詞看不懂？點開看註解
> - **IAM**：Identity and Access Management，管「誰可以對哪些資源做什麼事」，例如只能讀 S3、不能刪

### 流程步驟解說

1. 使用者從外面連進來，先碰到外面那個大框，也就是**網路架構設計**：VPC、子網路、安全群組，決定誰連得進來。

2. 裡面的方塊是**伺服器作業**，例如一台 EC2。

3. 伺服器要把資料放在某個地方，這是**資料儲存**，例如 S3、EBS。

4. 整個框外面還有兩件事要一直顧著：**權限管理**（誰可以操作這些資源，就是 IAM）和**監控**。

5. 監控分成兩種：**軟硬體**（CPU、記憶體、主機活著沒）和**行為**（誰在什麼時候做了什麼）。

### 實際設定範例

> [!note] 這一段是我補充的
> 白板上沒有寫，是我另外整理的實際操作。ID、名稱、網段都是舉例，照自己的環境換掉。

把五件事各對到一個「先看這個」的指令，接手一個環境時可以照順序檢查：

| 要顧的事 | AWS 服務 | 先看這個 |
|---|---|---|
| 網路架構設計 | VPC、安全群組 | `aws ec2 describe-security-groups` |
| 伺服器作業 | EC2 | `aws ec2 describe-instances` |
| 資料儲存 | S3、EBS | `aws s3 ls`、`aws ec2 describe-volumes` |
| 權限管理 | IAM | `aws sts get-caller-identity`、`aws iam list-roles` |
| 監控（軟硬體） | CloudWatch | `aws cloudwatch describe-alarms` |
| 監控（行為） | CloudTrail | `aws cloudtrail lookup-events --max-results 5` |

### 容易搞混的地方

- **監控不是只有看 CPU**：「行為」那一半要靠 CloudTrail 這種紀錄，出事時才查得到是誰改的。暖身賽主機被刪，就是靠 CloudTrail 查出來的。

- **權限是包住整個架構的**：不是只管某一台主機，網路、儲存、監控的設定也都要有權限才能改。

---

## 02　CloudFormation 範本的三個區塊

### 老師白板原圖

> [!example]- 2763.jpg：範本結構、資源清點和部署流程（點開展開）
> ![[附件/aws-whiteboards/原照/2763.jpg]]

### 流程圖

```mermaid
flowchart LR
  p[Parameter 參數]:::local --> r[Resource 資源]:::local --> o[Output 輸出]:::local
  r --> cf[CloudFormation]:::cloud --> list[系統資源清點]:::cloud
  chg[變更的正常程序]:::person --> cfg[權限、配置、驗證]:::step --> log[紀錄、稽核]:::step
  classDef person fill:#ede9fe,stroke:#7c3aed,color:#2e1065
  classDef local fill:#dbeafe,stroke:#2563eb,color:#172554
  classDef cloud fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef step fill:#fef3c7,stroke:#d97706,color:#451a03
```

> [!tip]- 圖上的名詞看不懂？點開看註解
> - **CloudFormation**：AWS 的 IaC 服務，照一份範本（YAML）一次建好整套資源
> - **範本的 Parameter／Resource／Output**：範本的三個區塊：參數（每次可以填不同的值）、要建的資源、建好後要顯示的結果

### 流程步驟解說

1. 第一張左下的紅框寫的是範本內容的結構，分成三塊：

   - **Parameter**：參數，每次建堆疊可以填不一樣的值，例如專案名稱

   - **Resource**：要建哪些資源，例如 VPC、S3、EC2，這是範本裡唯一一定要有的區塊

   - **Output**：建好之後要顯示的結果，例如桶子名稱、VPC ID

2. 第三張左上把 EC2 的細節寫進範本，交給 AWS，就變成一張**系統資源清單**：打開範本就知道建了什麼，不用一個一個去主控台找。

3. 第一張中間那排字是「變更的正常程序 → 權限、配置、驗證（看不清楚）→ 紀錄、稽核…（看不清楚）」，意思是要改東西，就要照流程走、留下紀錄。

### 實際設定範例

> [!note] 這一段是我補充的
> 白板上沒有寫，是我另外整理的實際操作。ID、名稱、網段都是舉例，照自己的環境換掉。

**最小的三區塊範本**

```yaml
AWSTemplateFormatVersion: "2010-09-09"
Parameters:
  ProjectName:
    Type: String
    Default: course-site
Resources:
  PhotoBucket:
    Type: AWS::S3::Bucket
    Properties:
      Tags:
        - Key: project
          Value: !Ref ProjectName
Outputs:
  BucketName:
    Value: !Ref PhotoBucket
```

**常用指令**

| 指令 | 用途 |
|---|---|
| `aws cloudformation validate-template --template-body file://template.yaml` | 檢查範本格式有沒有寫錯 |
| `cfn-lint template.yaml` | 更嚴格的檢查，連屬性名稱打錯都抓得到 |

### 容易搞混的地方

- **Parameter 和 Output 都可以不寫**：最小的範本只要有 Resource 就能建。

- **範本只管它建出來的東西**：在主控台另外手動建的資源，不會出現在這張清單裡。

---

## 03　堆疊、漂移和變更集

### 老師白板原圖

> [!example]- 2764.jpg：堆疊、漂移和變更集（點開展開）
> ![[附件/aws-whiteboards/原照/2764.jpg]]

### 流程圖

```mermaid
flowchart LR
  me[人]:::person --> tpl[範本]:::local --> cf[CloudFormation]:::cloud --> st[Stack 堆疊<br/>VPC、S3]:::cloud
  con[主控台手動改]:::bad -.-> st
  st -.-> drift[漂移 drift]:::bad
  tpl2[改範本]:::local --> cs[change set 變更集]:::step --> st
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

### 流程步驟解說

1. 人寫好範本，交給 CloudFormation，建出一個 **Stack（堆疊）**，白板上畫的堆疊裡面有一個 VPC 和一個 S3。

2. 紅色圈起來的地方：有人不透過範本，直接在**主控台**改設定，實際的資源就跟範本對不上，這叫做**漂移**。

3. 正確的改法在右下：先改範本，建一個 **change set（變更集）**，先看清楚會改到哪些資源、會不會重建，確認後才套用到 AWS 上的堆疊。

### 實際設定範例

> [!note] 這一段是我補充的
> 白板上沒有寫，是我另外整理的實際操作。ID、名稱、網段都是舉例，照自己的環境換掉。

| 指令 | 用途 |
|---|---|
| `aws cloudformation deploy --template-file template.yaml --stack-name course-site-stack` | 用範本建出堆疊 |
| `aws cloudformation detect-stack-drift --stack-name course-site-stack` | 開始做漂移偵測 |
| `aws cloudformation describe-stack-resource-drifts --stack-name course-site-stack` | 看哪個資源被手動改過（MODIFIED） |
| `aws cloudformation create-change-set --stack-name course-site-stack --change-set-name cs-v2 --template-body file://v2.yaml` | 用新版範本建變更集 |
| `aws cloudformation describe-change-set --stack-name course-site-stack --change-set-name cs-v2` | 先看會新增、修改還是重建哪些資源 |
| `aws cloudformation execute-change-set --stack-name course-site-stack --change-set-name cs-v2` | 確認沒問題才真的套用 |

### 容易搞混的地方

- **漂移偵測不會自己改回去**：它只會告訴你哪裡不一樣，要自己修正後再偵測一次。我在 CloudFormation 單元二手動把 S3 版本控制改成暫停，偵測結果就是 MODIFIED，改回來再偵測才變成 IN_SYNC。

- **變更集不是改完才看**：它是「執行之前的預覽」，看到 Replacement 是 True 就要小心，代表資源會被砍掉重建，S3 這種資源重建會掉資料。

---

## 04　部署流水線，加上 IaC 和 DevSecOps

### 老師白板原圖

白板原圖跟 02 是同一張（2763.jpg），下半部就是這條流水線。

### 流程圖

```mermaid
flowchart LR
  ci[自動化建置測試<br/>yml]:::step --> art[成品儲存]:::step --> dep[部署]:::step
  dep --> gp[GitHub Pages]:::local
  dep --> vm[虛擬機]:::cloud --> mon[監控]:::cloud
  chg[變更]:::person --> iac[IaC 基礎設施即程式碼]:::bad --> cfn[CloudFormation]:::cloud --> vm
  sec[DevSecOps<br/>每一關都檢查安全]:::bad -.-> ci
  sec -.-> dep
  classDef person fill:#ede9fe,stroke:#7c3aed,color:#2e1065
  classDef local fill:#dbeafe,stroke:#2563eb,color:#172554
  classDef cloud fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef step fill:#fef3c7,stroke:#d97706,color:#451a03
  classDef bad fill:#fee2e2,stroke:#dc2626,color:#450a0a
```

> [!tip]- 圖上的名詞看不懂？點開看註解
> - **IaC（基礎設施即程式碼）**：Infrastructure as Code，把主機、網路這些設定寫成程式碼（例如 YAML），用程式碼建，不用手動點
> - **CloudFormation**：AWS 的 IaC 服務，照一份範本（YAML）一次建好整套資源
> - **yml（YAML）**：一種用縮排表示階層的設定檔格式，GitHub Actions、CloudFormation、compose 都用它
> - **CI（持續整合）**：Continuous Integration，每次 push 就自動建置和測試，盡早發現改壞的地方
> - **部署（Deploy）**：把做好的程式或網站放到伺服器上，讓使用者可以用
> - **GitHub Pages**：GitHub 免費幫你架靜態網站的服務，這個部落格就是放在這裡
> - **DevSecOps**：在 DevOps 流水線的每一關都加上資安檢查，不要等上線才檢查

### 流程步驟解說

1. 藍字是 DevOps 的流水線：**自動化建置測試**（下面寫 yml，就是 GitHub Actions 的設定檔）→ **成品儲存**（例如建好的 Docker 映像檔）→ **部署**。

2. 部署往下分兩條路：一條到 **GitHub Pages**，就是這個部落格；另一條到**虛擬機**，部署完要接著**監控**。

3. 紅字加了第一個觀念 **IaC（Infrastructure as Code，基礎設施即程式碼）**：主機和網路也不用手點，寫成程式碼交給 **CloudFormation** 建，所以也可以放進 Git 做版本控制、用 PR 審查。

4. 紅字的第二個觀念是 **DevSecOps**：在 Dev 和 Ops 中間加上 Sec（資安），白板上那行我看起來像「檢驗每一關的安全性」（看不清楚），意思是流水線的每一關都要檢查安全，不要等上線才檢查。

5. 右邊紅圈圈的是「變更」和「權限操作」，箭頭連到 IaC，意思是要改架構，也要走程式碼和權限這條路。

### 實際設定範例

> [!note] 這一段是我補充的
> 白板上沒有寫，是我另外整理的實際操作。ID、名稱、網段都是舉例，照自己的環境換掉。

流水線每一關可以放的檢查：

| 關卡 | 工具或指令 | 檢查什麼 |
|---|---|---|
| 送出程式碼 | GitHub 的 PR 審查 | 有人看過才能合併 |
| 自動化建置測試 | `.github/workflows/*.yml` | 每次 push 自動跑測試 |
| 檢查 IaC | `cfn-lint template.yaml` | CloudFormation 範本有沒有寫錯 |
| 成品儲存 | `docker build`、`docker push` | 做出映像檔放到倉庫 |
| 資安檢查 | `trivy image my-app:latest` | 掃描映像檔裡有沒有已知漏洞 |
| 部署 | `aws cloudformation deploy` | 用範本改架構，不手動點 |
| 監控 | CloudWatch 警報 | 上線之後出事第一個知道 |

### 容易搞混的地方

- **DevSecOps 不是另一套流程**：還是同一條 DevOps 流水線，只是每一關都多一道安全檢查，例如掃描程式碼和映像檔、不把金鑰放進 repo。

- **IaC 和 CI/CD 管的東西不同**：CI/CD 管「程式」怎麼上線，IaC 管「主機、網路這些基礎設施」怎麼建。兩個可以放在同一條流水線裡。

---

## 串起來看

雲端架構（01）要用 IaC 寫成範本（02），透過堆疊和變更集安全地改，避免漂移（03），再放進 DevOps 流水線自動部署和監控，每一關都要顧到安全（04）。

%% AI 管理區：開始 %%
## 相關筆記

- [[AWS 課堂白板圖解]]：前一批 AWS 課的白板
- [[DevOps 課堂白板圖解]]：DevOps 課的白板，可以跟 04 對照
- [[AWS 常用服務整理]]
- [[暖身賽 R2 演練篇，主機被刪、重建、停機和灌記憶體]]：刪堆疊會把資源一起刪掉的真實例子
- [[AWS 架構和部署流程圖，從地端上雲到 GitHub 自動部署]]：把架構和部署流水線畫成三張流程圖
%% AI 管理區：結束 %%
