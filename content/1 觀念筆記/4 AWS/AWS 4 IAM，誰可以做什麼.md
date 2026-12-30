---
title: AWS 4 IAM，誰可以做什麼
date: 2026-12-30
tags:
  - 雲端/AWS
  - 雲端/IAM
  - 資安
description: "IAM 管「誰可以對哪個資源做什麼」：使用者給人用、角色給機器和服務扮演，權限寫在政策裡；照最小權限原則只給需要的，角色讓主機不用放金鑰"
draft: false
---

> [!abstract] 這篇在整理什麼
> IAM 管「誰可以對哪個資源做什麼」：使用者給人用、角色給機器和服務扮演，權限寫在政策裡；照最小權限原則只給需要的，角色讓主機不用放金鑰。

AWS 的每一個動作都要先過 IAM 這關。我在 EC2 掛角色讀 S3、幫角色加 CloudWatch 權限、CloudFormation 建角色、RDS 用 IAM 登入，全部都是 IAM。

> [!info] 怎麼看這篇
> 先看比喻和流程圖知道它在做什麼，再看動畫一步一步跑一次，最後玩小遊戲考自己。設定和容易搞混的地方放在中間，要查再看。

## 一、IAM 在做什麼

像公司的門禁系統：使用者是員工的識別證，角色是臨時通行證（誰拿到誰就有這些權限），政策是寫著「可以進哪幾間房、能做什麼」的規定。

```mermaid
flowchart LR
  user[使用者<br/>給人登入]:::person --> pol[政策 Policy<br/>允許／拒絕哪些動作]:::key
  ec2[EC2 主機]:::db -->|扮演| role[角色 Role<br/>短效憑證]:::key
  role --> pol
  pol -->|允許| ok[s3:GetObject<br/>讀照片]:::step
  pol -.->|沒寫到就拒絕| no[刪儲存貯體]:::bad
  classDef key fill:#dbeafe,stroke:#1d4ed8,stroke-width:3px,color:#172554
  classDef db fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef step fill:#fef3c7,stroke:#d97706,color:#451a03
  classDef bad fill:#fee2e2,stroke:#dc2626,color:#450a0a
  classDef person fill:#ede9fe,stroke:#7c3aed,color:#2e1065
  classDef note fill:#f3f4f6,stroke:#9ca3af,color:#374151
```

## 二、互動動畫

<iframe src="../../static/animations/iam-flow.html" width="100%" height="600" style="border:0;border-radius:8px" loading="lazy" title="IAM 角色和權限判斷互動動畫"></iframe>

## 三、要決定的設定

| 設定 | 是什麼 | 我在實作裡怎麼設 |
|---|---|---|
| 使用者（User） | 給人用的帳號 | 新版專案用團隊邀請加成員 |
| 角色（Role） | 給機器或服務扮演，拿到的是短效憑證 | course-site-role 給 EC2 扮演 |
| 信任政策 | 誰可以扮演這個角色 | 允許 EC2 服務來扮演 |
| 權限政策 | 扮演之後可以做什麼 | 讀 S3、送 Log 到 CloudWatch |
| Instance Profile | 把角色掛到 EC2 上的那層外殼 | CloudFormation 單元 3 一起建 |
| 最小權限 | 只給工作需要的權限 | 網站帳號刪不掉整張表 |

## 四、容易搞混的地方

- **預設全部拒絕**：政策沒寫到的動作一律不准，要明確寫「允許」才做得到；明確寫「拒絕」的比允許還大。

- **角色有兩份政策**：信任政策決定「誰能戴這張通行證」，權限政策決定「戴了能做什麼」，兩個都要對。

- **權限不夠和權限太多都是問題**：少給了服務會失敗（第 8 章沒加 CloudWatch 權限就送不了 Log）；多給了出事損失大。

- **共用角色要看 onBehalfOf**：新版專案大家共用同一個角色，CloudTrail 裡要看 onBehalfOf 才知道是哪個人做的。

## 五、我在哪裡動手做過

| 實作 | 做了什麼 |
|---|---|
| [[AWS 第 2 章 邀請團隊成員，跟工程師共用同一個專案]] | 邀請成員加入專案 |
| [[AWS 第 6 章 用 EC2 把課程網站跑起來，排除連不上和照片不見]] | 建角色讓 EC2 讀 S3 |
| [[AWS 第 8 章 用 CloudWatch Agent 收集 Log，錯誤太多就通知]] | 幫角色加 CloudWatch 權限 |
| [[CloudFormation 單元 3 用變更集加上 IAM 角色和 EC2]] | 用範本建角色 |
| [[RDS 3-2 用 IAM 短效憑證連資料庫，網站不用存密碼]] | 用 IAM 登入資料庫 |

## 六、小遊戲：權限配給員

每一關有一個工作要交給機器做。你從權限卡片裡挑出要給它的，按「上線測試」看結果：少給了工作會失敗，多給了稽核員會來找你。剛剛好才拿滿分。

<iframe src="../../static/animations/iam-game.html" width="100%" height="640" style="border:0;border-radius:8px" loading="lazy" title="權限配給員小遊戲"></iframe>

## 本章重點

- IAM 管誰可以對哪個資源做什麼，預設全部拒絕。
- 使用者給人用，角色給機器和服務扮演，拿到的是短效憑證。
- 角色要信任政策（誰能扮演）和權限政策（能做什麼）兩份都對。
- 照最小權限原則：給剛好夠用的，不多不少。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[AWS 3 S3，放檔案的儲存貯體]]
- 下一篇：[[AWS 5 CloudWatch，看指標、收 Log、設警報]]
- 回到目錄：[[1 觀念筆記/4 AWS/index|AWS]]

## 相關筆記

- [[AWS 1 全景架構圖和常用服務]]：IAM 在 AWS 全景圖裡的位置
- [[雲端 5 AWS 課堂白板圖解]]：老師的 AWS 白板
%% AI 管理區：結束 %%
