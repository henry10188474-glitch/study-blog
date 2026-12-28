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
> - 每個主題都照同一個順序：老師白板原圖 → 流程圖 → 流程步驟解說 → 容易搞混的地方。這篇只放看懂觀念需要的東西，相關指令另外整理在 [[AWS 指令速查，EC2、VPC、S3、CloudWatch 和 CloudFormation]]。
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

### 流程步驟解說

1. 使用者從外面連進來，先碰到外面那個大框，也就是**網路架構設計**：VPC、子網路、安全群組，決定誰連得進來。

2. 裡面的方塊是**伺服器作業**，例如一台 EC2。

3. 伺服器要把資料放在某個地方，這是**資料儲存**，例如 S3、EBS。

4. 整個框外面還有兩件事要一直顧著：**權限管理**（誰可以操作這些資源，就是 IAM）和**監控**。

5. 白板把**監控**分成軟硬體和行為。假設昨天還能開相簿，今天突然看不到照片，可以從下面兩個方向查。

| 遇到的情況 | 先看哪裡 | 想確認什麼 |
|---|---|---|
| 相簿打得開，卻要等很久 | CloudWatch 的 EC2 指標 | 變慢的時段，CPU 使用率有沒有升高？ |
| 網站突然連不上，懷疑有人改了網路規則 | CloudTrail 的事件歷史紀錄 | 何時、哪個身分修改了安全群組？ |

如果網頁能開、只有照片讀不到，先檢查物件名稱和 EC2 使用的 IAM 角色是否有讀取權限。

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

### 流程步驟解說

1. 對照 01 白板左下角的紅字和這張白板左側的三個框。它們是**同一份範本的三個區塊**，可以先從中間的 **Resources** 讀起，找出要建什麼。
2. 往上看 **Parameters**，找出哪些值可以換。往下看 **Outputs**，確認部署完成後會顯示哪些結果。
3. 範本寫的是預期配置。要清點真正建好的資源，可以到 CloudFormation 的堆疊裡查看資源清單。變更前怎麼確認影響，接著看 03。

以建立 EC2 為例，Parameters 讓你選主機規格，Resources 描述要開的主機，Outputs 顯示主機 ID。完整 YAML 和 S3 範例放在 [[AWS 指令速查，EC2、VPC、S3、CloudWatch 和 CloudFormation#課程回顧白板|指令速查的課程回顧第 02 節]]。

### 容易搞混的地方

- **Parameter 和 Output 都可以不寫**：最小的範本只要有 Resources 就能建。

- **範本只管它建出來的東西**：在主控台另外手動建的資源，不會出現在這張清單裡。

---

## 03　堆疊、漂移和變更集

### 老師白板原圖

> [!example]- 2764.jpg：堆疊、漂移和變更集（點開展開）
> ![[附件/aws-whiteboards/原照/2764.jpg]]

### 流程圖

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

### 流程步驟解說

1. 人寫好範本，交給 CloudFormation，建出一個 **Stack（堆疊）**，白板上畫的堆疊裡面有一個 VPC 和一個 S3。

2. 紅色圈起來的地方：有人不透過範本，直接在**主控台**改設定，實際的資源就跟範本對不上，這叫做**漂移**。

3. 正確的改法在右下：先改範本，建一個 **change set（變更集）**，先看清楚會改到哪些資源、會不會重建，確認後才套用到 AWS 上的堆疊。

4. 更新成功後，實際打開相簿，確認照片能正常顯示。更新失敗時，先看堆疊事件，找出第一個失敗的資源，再確認回滾是否完成。若回滾也失敗，仍需處理失敗原因。

### 容易搞混的地方

- **漂移偵測不會自己改回去**：它只會告訴你哪裡不一樣，要自己修正後再偵測一次。我在 CloudFormation 單元二手動把 S3 版本控制改成暫停，偵測結果就是 MODIFIED，改回來再偵測才變成 IN_SYNC。

- **變更集不是改完才看**：它是「執行之前的預覽」，看到 Replacement 是 True 就要小心，代表要用新資源取代舊資源。先確認資料備份、遷移方式與舊資源的保留設定。

---

## 04　部署流水線，加上 IaC 和 DevSecOps

### 老師白板原圖

白板原圖跟 02 是同一張（2763.jpg），下半部就是這條流水線。

### 流程圖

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

### 流程步驟解說

1. **先看白板中間的藍字**。建置、測試、保存成品、部署，每一步都可以交給工具執行。圖中的兩條路代表不同專案，這個部落格只跑 GitHub Pages 那條。
2. **改一篇筆記**。推到 `main` 後，GitHub Actions 按照 `.github/workflows/deploy.yml` 執行。建置工作把 Markdown 轉成網頁並保存成品，測試工作下載成品、檢查首頁和文章。通過後才發布到 GitHub Pages。
3. **換成容器應用程式**。老師白板畫的是虛擬機，這裡補一個 ECS 範例。先準備好 ECR 儲存庫與執行環境，再建置、掃描並上傳映像檔。部署工作指定新版映像檔，更新 ECS 服務，最後看 CloudWatch 的監控結果。
4. **再看紅字**。IaC 讓網路、主機和權限設定也能放進 Git 審查。DevSecOps 則把安全檢查放進每一關，例如合併前檢查金鑰、部署前掃描映像檔、上線後監控異常。

### 容易搞混的地方

- **兩個 push 送的東西不同**。這裡的 `git push` 送 Git 提交到 GitHub，`docker push` 送映像檔到 ECR。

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
- [[AWS 指令速查，EC2、VPC、S3、CloudWatch 和 CloudFormation]]：這篇提到的指令和設定範例

## 補充白板照

### Trivy 與容器映像檔掃描

**橘字重點**。沿著「套件 → Dockerfile → 映像檔」看，就能知道 Trivy 的掃描結果要回到哪裡處理。

- **程式用到的套件**。白板以 `package.json` 為例。它列出專案宣告的套件，排查時可沿著套件名稱確認實際裝進映像檔的版本。
- **Dockerfile 與基底映像檔**。看 Dockerfile 的 `FROM` 引用了哪個基底映像檔。基底的 Linux 系統套件也會隨映像檔一起帶入。
- **掃描結果與分級**。Trivy 掃描建好的映像檔，將辨識出的套件和版本對照弱點資料庫，再依嚴重程度整理結果。看報告時，先確認有問題的是應用程式套件，還是基底映像檔的系統套件。

橘字近照

![[附件/aws-whiteboards/原照/2773.jpg]]

全景

![[附件/aws-whiteboards/原照/2772.jpg]]

近照可對照 Dockerfile、基底映像檔與弱點資料庫。

![[附件/aws-whiteboards/原照/2771.jpg]]

%% AI 管理區：結束 %%
