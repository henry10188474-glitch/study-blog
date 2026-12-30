---
title: AWS 2 EC2，雲端上租一台主機
date: 2026-12-30
tags:
  - 雲端/AWS
  - 雲端/EC2
description: "EC2 是 AWS 租給你的虛擬主機：開一台要決定映像檔、機型、放哪個子網路、安全群組和 IAM 角色，User Data 讓它開機自己裝好網站；連不上時照封包的路一站一站查"
draft: false
---

> [!abstract] 這篇在整理什麼
> EC2 是 AWS 租給你的虛擬主機：開一台要決定映像檔、機型、放哪個子網路、安全群組和 IAM 角色，User Data 讓它開機自己裝好網站；連不上時照封包的路一站一站查。

EC2 就是在 AWS 上租一台電腦。課程網站最後就是跑在一台 EC2 上，第 6 章我還開錯了一次子網路，連不上查了好久。

> [!info] 怎麼看這篇
> 先看比喻和流程圖知道它在做什麼，再看動畫一步一步跑一次，最後玩小遊戲考自己。設定和容易搞混的地方放在中間，要查再看。

## 一、EC2 在做什麼

像租一間套房：映像檔是房間的裝潢（裝好什麼系統），機型是坪數，子網路是蓋在哪一區，安全群組是大門的門禁，IAM 角色是房客的通行證。

```mermaid
flowchart LR
  ami[映像檔 AMI<br/>Amazon Linux 2023]:::key --> ec2[EC2 主機<br/>t3.micro]:::db
  type[機型]:::key --> ec2
  sub[子網路<br/>公有才連得到]:::key --> ec2
  sg[安全群組<br/>開 80 和 22]:::key --> ec2
  role[IAM 角色<br/>讀 S3 的權限]:::key --> ec2
  ud[User Data<br/>開機自動跑的腳本]:::step --> ec2
  ec2 --> site[課程網站上線]:::person
  classDef key fill:#dbeafe,stroke:#1d4ed8,stroke-width:3px,color:#172554
  classDef db fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef step fill:#fef3c7,stroke:#d97706,color:#451a03
  classDef bad fill:#fee2e2,stroke:#dc2626,color:#450a0a
  classDef person fill:#ede9fe,stroke:#7c3aed,color:#2e1065
  classDef note fill:#f3f4f6,stroke:#9ca3af,color:#374151
```

## 二、互動動畫

<iframe src="../../static/animations/ec2-flow.html" width="100%" height="620" style="border:0;border-radius:8px" loading="lazy" title="EC2 開機和連線互動動畫"></iframe>

## 三、要決定的設定

| 設定 | 是什麼 | 我在實作裡怎麼設 |
|---|---|---|
| AMI（映像檔） | 開機用的系統範本 | Amazon Linux 2023（x86） |
| 機型 | CPU、記憶體多大 | t3.micro（免費方案） |
| 子網路 | 放在 VPC 的哪一格 | 公有子網路，自動給公有 IP |
| 安全群組 | 主機外面那層防火牆 | 只開 HTTP 80 和 Instance Connect 的 SSH 22 |
| IAM 角色 | 主機的身分，用來跟 AWS 拿權限 | course-site-role，能讀 S3 |
| User Data | 第一次開機自動執行的腳本 | 裝 Docker、Git，下載網站，從 S3 同步照片 |

## 四、容易搞混的地方

- **公有、私有子網路差在路由表**：差在路由表有沒有通往網際網路閘道的路，不是差在主機有沒有公有 IP。我第一次就是選到私有子網路，怎麼樣都連不上。

- **連線逾時通常是防火牆**：安全群組擋掉是「逾時」，不是「拒絕連線」。看到一直轉圈圈，先查安全群組和路由表。

- **權限給角色，不要放金鑰**：主機要讀 S3，掛 IAM 角色就好，機器上不要放任何存取金鑰。

- **開機腳本有沒有成功看系統日誌**：User Data 跑失敗網站還是會開機，只是東西沒裝好。我是從系統日誌看到同步指令被斷行，照片才不見。

## 五、我在哪裡動手做過

| 實作 | 做了什麼 |
|---|---|
| [[AWS 第 6 章 用 EC2 把課程網站跑起來，排除連不上和照片不見]] | 開 EC2、子網路選錯、照片不見 |
| [[AWS 第 5 章 核對網站要用的 VPC 和安全群組]] | 開機器之前先核對網路 |
| [[AWS 第 9 章 網站突然連不上，用 CloudTrail 查出是誰改了設定]] | 安全群組被改掉，網站逾時 |
| [[CloudFormation 單元 3 用變更集加上 IAM 角色和 EC2]] | 用範本開 EC2 |

## 六、小遊戲：連不上急診室

病人（網站）一個一個送進來，每個都有症狀。你手上有限的檢查次數，點封包路上的關卡做檢查，找出卡在哪一站再開藥。檢查得越少分數越高。

<iframe src="../../static/animations/ec2-game.html" width="100%" height="640" style="border:0;border-radius:8px" loading="lazy" title="連不上急診室小遊戲"></iframe>

## 本章重點

- EC2 是雲端上的虛擬主機，開一台要選 AMI、機型、子網路、安全群組和 IAM 角色。
- 連得到要三件事都對：公有子網路（路由表通往網際網路閘道）、公有 IP、安全群組有開那個埠。
- 主機要用其他 AWS 服務，掛 IAM 角色，不要放金鑰。
- User Data 讓主機開機自己裝好網站，失敗看系統日誌。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[AWS 1 全景架構圖和常用服務]]
- 下一篇：[[AWS 3 S3，放檔案的儲存貯體]]
- 回到目錄：[[1 觀念筆記/4 AWS/index|AWS]]

## 相關筆記

- [[AWS 1 全景架構圖和常用服務]]：EC2 在 AWS 全景圖裡的位置
- [[雲端 5 AWS 課堂白板圖解]]：老師的 AWS 白板
%% AI 管理區：結束 %%
