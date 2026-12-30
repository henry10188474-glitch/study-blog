---
title: CloudFormation 單元 3 用變更集加上 IAM 角色和 EC2
date: 2026-12-25
tags:
  - 實作
  - 雲端
description: "在原本的 S3＋VPC 堆疊上，用變更集加上 IAM 角色、Instance Profile 和一台 EC2，確認原本的資源不會動到，再打開網頁驗證"
aliases:
  - "CloudFormation實作/CloudFormation 單元三 用變更集加上 IAM 角色和 EC2"
draft: false
---

> [!abstract] 這篇在做什麼
> 在原本的堆疊（S3＋VPC）上，再加一個 IAM 角色和一台 EC2 測試主機。一樣先用變更集看清楚會改什麼，確認原本的資源不會被動到，再執行。區域一樣在雪梨 ap-southeast-2。

## 一、範本多了哪三個資源

新範本 `v2_with_role_ec2.yaml` 是在單元二的範本上，再加這三個：

```yaml
  AppRole:
    Type: AWS::IAM::Role
    Properties:
      AssumeRolePolicyDocument:
        Statement:
          - Effect: Allow
            Principal:
              Service: ec2.amazonaws.com
            Action: sts:AssumeRole
      ManagedPolicyArns:
        - arn:aws:iam::aws:policy/AmazonS3ReadOnlyAccess

  AppInstanceProfile:
    Type: AWS::IAM::InstanceProfile
    Properties:
      Roles:
        - !Ref AppRole

  WebInstance:
    Type: AWS::EC2::Instance
    Properties:
      SubnetId: !Ref PublicSubnet
      IamInstanceProfile: !Ref AppInstanceProfile
      UserData: ...（開機時裝 httpd，放一頁驗證網頁）
```

- `AppRole`：IAM 角色。`Principal` 寫 `ec2.amazonaws.com`，意思是只有 EC2 可以戴上這個角色。權限只給 S3 唯讀。

- `AppInstanceProfile`：EC2 不能直接掛角色，要先把角色裝進 Instance Profile，再把 Instance Profile 給 EC2。

- `WebInstance`：一台 EC2，放在單元一建的公有子網路，開機時用 UserData 自動裝 httpd、放一頁網頁。

> [!note] 少打一個字母也建不起來
> 資料夾裡還有一份 `v2_typo.yaml`，跟這份只差在 `PublicSubnet` 打成 `PublicSubnt`。`!Ref` 指到不存在的名字，CloudFormation 會直接報錯，可以拿來練習用 cfn-lint 先抓錯字。

## 二、建立變更集，換成新範本

在 `course-site-stack` 按「建立變更集」，準備範本選「**取代現有範本**」，再上傳新範本（圖 1）。

![[附件/實作/cloudformation/u3-01.jpg]]
*圖 1　選取代現有範本，上傳 v2_with_role_ec2.yaml*

## 三、勾選會建立 IAM 資源

因為範本裡有 IAM 角色，最後一頁要勾「我確認 AWS CloudFormation 可能會建立 IAM 資源」，沒勾的話會建不起來（圖 2）。

![[附件/實作/cloudformation/u3-02.jpg]]
*圖 2　勾選確認建立 IAM 資源*

## 四、檢查變更集內容

變更集 `cs-add-role-ec2` 狀態是 CREATE_COMPLETE，資源變更一共 3 筆，都是 **Add**：AppInstanceProfile、AppRole、WebInstance（圖 3）。

![[附件/實作/cloudformation/u3-03.jpg]]
*圖 3　變更集只有 3 筆新增（帳號 ID 已遮蔽）*

> [!tip] 重點是「沒出現的」
> 原本的 S3、VPC 那些資源都沒有出現在清單裡，代表這次更新不會動到它們，桶子不會被重建。

## 五、執行變更集

> [!bug] 以為建好變更集就完成了
> 第一次我建好變更集就以為完成了，去事件分頁看，最新的紀錄還是前一天 17:56 的，才發現**建立變更集只是產生預覽**，還要再按「執行變更集」。

執行之後，18:15:20 WebInstance 出現 CREATE_COMPLETE，18:15:23 堆疊變成 UPDATE_COMPLETE（圖 4）。

![[附件/實作/cloudformation/u3-04.jpg]]
*圖 4　EC2 建立完成，堆疊更新完成*

## 六、看輸出、打開網頁

堆疊的輸出從單元一的 4 筆變成 7 筆，多了 AppRoleArn、WebPublicIp、WebUrl（圖 5）。

![[附件/實作/cloudformation/u3-05.jpg]]
*圖 5　輸出多了角色 ARN、主機 IP 和網址（帳號 ID 已遮蔽）*

點 WebUrl 的網址，瀏覽器出現「course-site 部署驗證成功」，代表 EC2 開機後有自動把網頁架起來（圖 6）。網址列顯示「不安全」是因為用的是 http，測試用沒關係。

![[附件/實作/cloudformation/u3-06.jpg]]
*圖 6　打開 WebUrl，看到部署驗證成功的網頁*

## 本章重點

- 建立變更集和執行變更集是**兩個步驟**。這次就是忘了按執行，看事件分頁的時間才發現。以後做完一步，要確認事件或狀態真的有變，不要以為按過就好了。

- EC2 不能直接掛 IAM 角色，要透過 Instance Profile，所以變更集裡才會多一個 AppInstanceProfile。

- EC2 開始會計費，練完要記得停機或刪掉堆疊。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[CloudFormation 單元 2 用變更集開版本控制，再用漂移偵測抓出手動修改]]
- 回到目錄：[[2 實作紀錄/5 CloudFormation實作/index|CloudFormation 實作]]

## 相關筆記

- [[AWS 第 6 章 用 EC2 把課程網站跑起來，排除連不上和照片不見]]：同樣是 EC2 加 IAM 角色，當時是在主控台手動設
- [[雲端 5 AWS 課堂白板圖解|AWS 課堂白板圖解・第三部分]]
%% AI 管理區：結束 %%
