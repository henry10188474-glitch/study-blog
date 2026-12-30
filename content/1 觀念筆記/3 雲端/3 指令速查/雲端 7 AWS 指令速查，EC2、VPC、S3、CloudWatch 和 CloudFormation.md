---
title: 雲端 7 AWS 指令速查，EC2、VPC、S3、CloudWatch 和 CloudFormation
date: 2026-12-27
tags:
  - 雲端
description: "AWS 三篇白板圖解每一張對應的 AWS CLI 指令和設定範例：EC2、User Data、CloudWatch、OIDC、VPC、S3、CloudFormation"
aliases:
  - "1 觀念筆記/3 雲端/3 指令速查/雲端 8 AWS 指令速查，EC2、VPC、S3、CloudWatch 和 CloudFormation"
  - "雲端 8 AWS 指令速查，EC2、VPC、S3、CloudWatch 和 CloudFormation"
  - "1 觀念筆記/3 雲端/雲端 8 AWS 指令速查，EC2、VPC、S3、CloudWatch 和 CloudFormation"
  - "指令速查/AWS 指令速查，EC2、VPC、S3、CloudWatch 和 CloudFormation"
draft: false
---

> [!abstract] 這篇在整理什麼
> AWS 三篇白板圖解每一張對應的 AWS CLI 指令和設定範例：EC2、User Data、CloudWatch、OIDC、VPC、S3、CloudFormation。

從 AWS 三篇白板圖解拆出來的指令和設定範例。這些大多不是白板上寫的，是我另外補充的實際操作；白板圖解只留看懂觀念需要的東西，要動手做的時候來這裡查。

> [!note] 怎麼用這篇
> - 每一段標題對應白板圖解的第幾張，觀念看不懂就回白板圖解那一篇看。
> - 指令裡的 ID、名稱、網段都是舉例，照自己的環境換掉。

---

## 一、AWS 白板

觀念在 [[雲端 5 AWS 課堂白板圖解]]。

### 01　虛擬機對照 EC2

以前在 VirtualBox 用滑鼠點的步驟，在 AWS 上都可以用指令（AWS CLI）做：

| 指令 | 用途 |
|---|---|
| `aws ec2 create-key-pair --key-name my-key --query KeyMaterial --output text > my-key.pem` | 建一組 Key pair，把私鑰存成檔案，之後連進機器用 |
| `aws ec2 describe-images --owners amazon --filters "Name=name,Values=al2023-ami-*-x86_64"` | 找 Amazon Linux 2023 的 AMI，等於以前去挑映像檔 |
| `aws ec2 run-instances --image-id ami-xxxx --instance-type t3.micro --key-name my-key --security-group-ids sg-xxxx --tag-specifications 'ResourceType=instance,Tags=[{Key=Name,Value=web}]'` | 用 AMI 開一台 Instance，同時指定規格、金鑰、安全群組和 Name 標籤 |
| `aws ec2 describe-volumes` | 看這個帳號有哪些 EBS 硬碟 |

### 02　一台 EC2 由哪些東西組成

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

### 04　CloudWatch：從資料到警報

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

### 05　從 GitHub 部署到 EC2，權限和紀錄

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

---

## 二、AWS 白板（二）

觀念在 [[雲端 5 AWS 課堂白板圖解|AWS 課堂白板圖解・第二部分]]。

### 01　VPC 的核心名詞，用大樓來比喻

照大樓的順序，用指令把一棟 VPC 蓋起來：

| 指令 | 大樓的比喻 | 用途 |
|---|---|---|
| `aws ec2 create-vpc --cidr-block 10.0.0.0/16` | 蓋一棟大樓 | 建 VPC，決定整棟的網段 |
| `aws ec2 create-subnet --vpc-id vpc-xxxx --cidr-block 10.0.1.0/24` | 隔出一層樓 | 在 VPC 裡切一個子網路 |
| `aws ec2 create-internet-gateway` | 做一扇大門 | 建 Internet Gateway |
| `aws ec2 attach-internet-gateway --vpc-id vpc-xxxx --internet-gateway-id igw-xxxx` | 把大門裝到大樓上 | 大門要接到 VPC 才有用 |
| `aws ec2 create-route --route-table-id rtb-xxxx --destination-cidr-block 0.0.0.0/0 --gateway-id igw-xxxx` | 在樓層貼出口指示 | 路由表加一條「往外走大門」 |
| `aws ec2 associate-route-table --route-table-id rtb-xxxx --subnet-id subnet-xxxx` | 指示牌貼到哪一層 | 把路由表綁到子網路，這一層才變成公有子網路 |

### 02　在 S3 上搭儲存架構

| 指令 | 用途 |
|---|---|
| `aws s3 mb s3://my-bucket --region ap-southeast-2` | 建桶子，同時決定儲存地區 |
| `aws s3api put-bucket-versioning --bucket my-bucket --versioning-configuration Status=Enabled` | 打開 Versioning，檔案被蓋掉還能找回舊版 |
| `aws s3 cp photo.jpg s3://my-bucket/ --storage-class STANDARD_IA` | 上傳時直接指定儲存類別，沒寫就是 Standard |
| `aws s3 cp big.iso s3://my-bucket/` | 大檔案用 CLI 上傳，CLI 會自動切成 Multipart 分段傳 |
| `aws s3api put-bucket-tagging --bucket my-bucket --tagging 'TagSet=[{Key=project,Value=course-site}]'` | 幫桶子貼成本標籤，帳單可以照專案分開 |
| `aws s3api put-bucket-encryption --bucket my-bucket --server-side-encryption-configuration '{"Rules":[{"ApplyServerSideEncryptionByDefault":{"SSEAlgorithm":"aws:kms"}}]}'` | 預設加密從 SSE-S3 改成用 KMS 的金鑰 |

---

## 三、課程回顧白板

觀念在 [[雲端 5 AWS 課堂白板圖解|AWS 課堂白板圖解・第三部分]]。

### 01　一個服務上雲要顧的五件事

把五件事各對到一個「先看這個」的指令，接手一個環境時可以照順序檢查：

| 要顧的事 | AWS 服務 | 先看這個 |
|---|---|---|
| 網路架構設計 | VPC、安全群組 | `aws ec2 describe-security-groups` |
| 伺服器作業 | EC2 | `aws ec2 describe-instances` |
| 資料儲存 | S3、EBS | `aws s3 ls`、`aws ec2 describe-volumes` |
| 權限管理 | IAM | `aws sts get-caller-identity`、`aws iam list-roles` |
| 監控（軟硬體） | CloudWatch | `aws cloudwatch describe-alarms` |
| 監控（行為） | CloudTrail | `aws cloudtrail lookup-events --max-results 5` |

### 02　CloudFormation 範本的三個區塊

**範例一｜建立 S3 儲存桶**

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

試著把上面的 `!Ref` 讀成「取出這個值」。`!Ref ProjectName` 取出專案名稱，預設是 `course-site`，用來替桶子加上標籤。`!Ref PhotoBucket` 取出 S3 實際的桶子名稱，所以最後看到的名稱可能跟專案名稱不同。

**範例二｜建立 EC2，輸出主機 ID**

把下面這段另外存成 `ec2.yaml`。先從 Resources 找到 MyServer，再順著每個 `!Ref` 往回找它的來源。

```yaml
AWSTemplateFormatVersion: "2010-09-09"

# 1. 輸入主機規格、映像檔和子網路
Parameters:
  InstanceType:
    Type: String
    Default: t3.micro
  ImageId:
    Type: AWS::EC2::Image::Id
  SubnetId:
    Type: AWS::EC2::Subnet::Id

# 2. 用上面的參數建立一台 EC2
Resources:
  MyServer:
    Type: AWS::EC2::Instance
    Properties:
      InstanceType: !Ref InstanceType
      ImageId: !Ref ImageId
      SubnetId: !Ref SubnetId

# 3. 在堆疊輸出顯示主機 ID
Outputs:
  ServerID:
    Value: !Ref MyServer
```

兩個範例都用了 `!Ref`。對 S3 的 PhotoBucket 取值，得到桶子名稱。對 EC2 的 MyServer 取值，得到像 `i-...` 的執行個體 ID。

**先練習驗證範本**。在存放檔案的目錄執行下列指令，只檢查範本，不會建立 EC2。

```bash
aws cloudformation validate-template --template-body file://ec2.yaml
```

> [!warning] 實際建立堆疊前
> 請選同一區域的子網路與相容的 AMI。使用範例規格時選 x86_64 映像檔。範本只建立主機，未安裝網站或額外開放連入。部署可能產生費用，練習結束後記得刪除測試堆疊並檢查剩餘資源。

**常用指令**

| 指令 | 用途 |
|---|---|
| `aws cloudformation validate-template --template-body file://template.yaml` | 檢查範本格式有沒有寫錯 |
| `cfn-lint template.yaml` | 更嚴格的檢查，連屬性名稱打錯都抓得到 |

### 03　堆疊、漂移和變更集

| 指令 | 用途 |
|---|---|
| `aws cloudformation deploy --template-file template.yaml --stack-name course-site-stack` | 用範本建出堆疊 |
| `aws cloudformation detect-stack-drift --stack-name course-site-stack` | 開始做漂移偵測 |
| `aws cloudformation describe-stack-resource-drifts --stack-name course-site-stack` | 看哪個資源被手動改過（MODIFIED） |
| `aws cloudformation create-change-set --stack-name course-site-stack --change-set-name cs-v2 --template-body file://v2.yaml` | 用新版範本建變更集 |
| `aws cloudformation describe-change-set --stack-name course-site-stack --change-set-name cs-v2` | 先看會新增、修改還是重建哪些資源 |
| `aws cloudformation execute-change-set --stack-name course-site-stack --change-set-name cs-v2` | 確認沒問題才真的套用 |

### 04　部署流水線，加上 IaC 和 DevSecOps

**在 Git Bash 打 Docker 指令，上傳到 AWS 一定要 YAML 嗎？**

手動推送映像檔到 ECR 不需要 YAML。假設已登入 ECR、建好儲存庫，並將儲存庫 URI 存在 `ECR_URI`，就可以這樣做：

```bash
# 在有 Dockerfile 的目錄打包，標上 v1
docker build -t "$ECR_URI:v1" .

# 把這個版本送到 ECR
docker push "$ECR_URI:v1"
```

這時 ECR 裡多了 v1，正在運行的網站還沒切換版本。要讓 ECS 使用 v1，還要在任務定義指定這個映像檔，再更新服務。

**看到 YAML，先找誰會讀它**

| 檔案範例 | 誰來讀 | 它決定什麼 |
|---|---|---|
| `.github/workflows/deploy.yml` | GitHub Actions | 何時開始、要跑哪些工作 |
| `compose.yaml` | Docker Compose | 哪些容器一起啟動、怎麼連線 |
| `template.yaml` | CloudFormation | 要建立哪些 AWS 資源，見 02 |
| `deployment.yaml` | Kubernetes | Pod 使用哪個映像檔、維持幾個副本 |

同一個專案可以只用其中幾種。下面是可以加進流水線的檢查範例，這個部落格目前沒有執行 Docker 或 AWS 部署。

| 關卡 | 工具或指令 | 檢查什麼 |
|---|---|---|
| 送出程式碼 | GitHub 的 PR 審查 | 有人看過才能合併 |
| 自動化建置測試 | `.github/workflows/*.yml` | 每次 push 自動跑測試 |
| 檢查 IaC | `cfn-lint template.yaml` | CloudFormation 範本有沒有寫錯 |
| 成品儲存 | `docker build`、`docker push` | 做出映像檔放到倉庫 |
| 資安檢查 | `trivy image my-app:latest` | 掃描映像檔裡有沒有已知漏洞 |
| 部署 | `aws cloudformation deploy` | 用範本改架構，不手動點 |
| 監控 | CloudWatch 警報 | 上線之後出事第一個知道 |

## 本章重點

- 這篇是指令速查，照 AWS 三篇白板圖解的順序排，每張白板對應一組 AWS CLI 指令。
- 涵蓋 EC2、User Data、CloudWatch、OIDC、VPC、S3、CloudFormation。
- 觀念先看雲端 6，要實際操作時再回來查指令。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 下一篇：[[雲端 8 Git、Docker 和 GitHub Actions 指令速查]]
- 回到目錄：[[1 觀念筆記/3 雲端/3 指令速查/index|指令速查]]

## 相關筆記

- [[雲端 5 AWS 課堂白板圖解]]
- [[雲端 5 AWS 課堂白板圖解|AWS 課堂白板圖解・第二部分]]
- [[雲端 5 AWS 課堂白板圖解|AWS 課堂白板圖解・第三部分]]
%% AI 管理區：結束 %%
