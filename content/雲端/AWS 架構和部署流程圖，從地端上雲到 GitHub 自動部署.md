---
title: AWS 架構和部署流程圖，從地端上雲到 GitHub 自動部署
date: 2026-12-25
tags:
  - 雲端
  - CI-CD
description: "三張流程圖：地端搬上 AWS 的基本架構、DevOps 從計畫到監控的循環，以及用 GitHub Actions 把暖身賽的 Luanti 設定自動部署到 EC2"
draft: false
---

> [!abstract] 這篇在整理什麼
> 剛開始學 AWS 時，最常卡在「這些服務到底怎麼接在一起」。這篇用三張流程圖，從最基本的架構，到 DevOps 的工作方式，最後拿暖身賽的 Luanti 伺服器當例子，看程式碼怎麼從 GitHub 自動部署到 AWS。

> [!info] 怎麼看這篇
> 流程圖的顏色：**紫色**是人，**藍色**是本機、檔案或 GitHub，**綠色**是 AWS 的服務，**黃色**是自動執行的步驟，**紅色**是要特別注意的地方。

| 編號 | 主題 |
|---|---|
| 01 | 從地端搬上 AWS 的基本架構 |
| 02 | DevOps 的工作循環 |
| 03 | 用 GitHub Actions 把設定部署到 EC2 |

---

## 01　從地端搬上 AWS 的基本架構

### 流程圖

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

### 流程步驟解說

1. **規劃**：先決定要放哪個區域（離使用者近的），開一個 **VPC**，切出公有、私有子網路，設好安全群組（防火牆）。

2. **搬資料**：檔案、照片丟到 **S3**；資料庫可以匯出再匯入 **RDS**。資料量很大的話，AWS 也有專門的搬移服務。

3. **搬程式**：在 **EC2** 開主機，把原本的程式裝上去。現在更常見的做法是先包成 Docker 映像檔，到雲端直接跑。

4. **上線後**：用 **CloudWatch** 監控、出事寄信；用 **IAM** 控管誰可以動哪些東西；用 **CloudTrail** 記錄誰做了什麼。

用搬家來想：VPC 是新房子的圍牆和格局，EC2 是房間裡的電腦，S3 是倉庫，IAM 是鑰匙，CloudWatch 是監視器。

### 容易搞混的地方

- **網站放公有子網路，資料庫放私有子網路**：使用者只需要連得到網站，資料庫只讓網站主機連，外面連不進去比較安全。

- **S3 不在 VPC 裡面**：S3 是區域層級的服務，不用開主機，也不屬於某個子網路。

---

## 02　DevOps 的工作循環

### 流程圖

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

### 流程步驟解說

以前開發和維運是分開的：開發寫好程式「丟過牆」給維運，出了問題兩邊互踢皮球。DevOps 想解決的就是這道牆，重點有三個：

1. **小步快跑**：每次只改一點點，改完馬上測試、上線，出問題也容易找到是哪一次改壞的。

2. **能自動就自動**：建置、測試、部署都交給流水線，比較不會漏步驟。

3. **用數據說話**：上線後一直監控，出了問題第一時間知道，再回到「計畫」改進。

前半段叫 **CI（持續整合）**：push 程式碼就自動建置和測試。後半段叫 **CD（持續部署）**：測試通過就自動部署上線。這個部落格就是一個例子：push 到 GitHub → Actions 跑 build、test → deploy 到 GitHub Pages。

### 容易搞混的地方

- **DevOps 是工作方法，雲端是程式跑的地方**：換一家雲端，方法不變，只是換工具。

| 階段 | AWS | GCP | Azure |
|---|---|---|---|
| 自動建置、部署 | CodePipeline、CodeBuild | Cloud Build | Azure DevOps |
| 跑容器 | ECS、EKS | Cloud Run、GKE | AKS |
| 監控 | CloudWatch | Cloud Monitoring | Azure Monitor |

- **Prometheus 和 CloudWatch 不衝突**：CloudWatch 是 AWS 內建的，Prometheus 是開源的、哪裡都能裝。暖身賽就是 Luanti 吐出 Prometheus 格式的指標，再由 CloudWatch agent 收進 CloudWatch 告警。

---

## 03　用 GitHub Actions 把設定部署到 EC2

### 流程圖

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

### 為什麼要自動部署

暖身賽其實是手動部署：改 GitHub 上的 `server/docker-compose.yml` 之後，還要用 Session Manager 登入主機，再用 vim 改一次 `/opt/luanti/docker-compose.yml`，然後重啟容器。這樣有兩個問題：

- **GitHub 和主機上的檔案可能不一樣**，改了一邊忘了另一邊

- **手動改容易出錯**，那次就是 vim 開著又打了指令，檔案被打亂

這張圖是把手動步驟交給 GitHub Actions 的做法，**暖身賽當時沒有這樣做**，是事後整理的改進方式。

### 流程步驟解說

1. **改設定**：在 branch 上改 compose，開 PR 給組員看過再合併到 main。

2. **GitHub Actions 先檢查**：先跑 `docker compose config`，寫錯就停下來，不會把壞掉的設定推到主機上。

3. **用 OIDC 拿臨時權限**：GitHub 向 AWS 證明「我是這個 repo 的 main 分支」，AWS 才發一組幾分鐘就過期的權限，repo 裡**不放任何存取金鑰**。

4. **用 SSM Run Command 下指令**：主機本來就裝了 SSM agent（Session Manager 就是靠它），不用開 SSH 22 埠，安全群組維持只開遊戲用的 UDP 30000。

5. **主機更新**：把新的 compose 寫進 `/opt/luanti`，再執行 `docker compose up -d`。Docker 發現設定變了，就會重建容器，世界存檔在另外的碟，不受影響。

### workflow 的重點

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

### 容易搞混的地方

- **OIDC 和存取金鑰不一樣**：存取金鑰是一組長期有效的帳密，放進 repo 外洩就麻煩了；OIDC 每次都換一組很快就過期的權限，而且可以限定只有某個 repo 的某個分支能用。

- **事前要準備**：在 IAM 建 OIDC 提供者和部署用的角色，角色只給最小權限（只能對 luanti-server 執行 `ssm:SendCommand`），EC2 本身的角色也要有 SSM 權限。

%% AI 管理區：開始 %%
## 相關筆記

- [[AWS 常用服務整理]]：圖上每個服務的介紹
- [[AWS 課堂白板圖解]]：05 是老師畫的從 GitHub 部署到 EC2
- [[AWS 課程回顧白板圖解，從架構、CloudFormation 到 DevSecOps]]：上雲五件事和部署流水線
- [[DevOps]]：用工廠出貨對照 DevOps
- [[實作 3-1 用 GitHub Actions 讓部落格自動建置並上線]]：這個部落格自己的 CI/CD
- [[暖身賽 R2 建置篇，在 AWS 上開 Luanti 遊戲伺服器]]：03 用的就是這台主機
- [[工作環境架構流程圖，我的學習環境和公司的開發到正式環境]]：我的學習環境和公司的開發到正式環境
%% AI 管理區：結束 %%
