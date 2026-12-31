---
title: RDS 3-2 用 IAM 短效憑證連資料庫，網站不用存密碼
date: 2026-12-30
tags:
  - 實作
  - 雲端/RDS
description: "打開 RDS 的 IAM 驗證，讓主機用自己的身分換 15 分鐘的短效憑證登入，並比較打開前後的記憶體（動作 1～6）"
draft: false
---

> [!abstract] 這篇在做什麼
> 網站主機上如果放了資料庫密碼，就有可能外流。這次改用 IAM 驗證，主機用自己的身分換一張短效憑證，再拿憑證連資料庫。對照 Amazon RDS 講義的 3-2。

## 一、這篇的流程

```mermaid
%%{init: {'flowchart': {'curve': 'step'}}}%%
flowchart TB
  a["主機 cxcxc-app-host<br/>有 IAM 角色"]:::aws_security --> b["政策 ConnectReviewsDb<br/>准許用 cxcxc_app_iam 連這座資料庫"]:::aws_security
  b --> c["generate-db-auth-token<br/>短效憑證，15 分鐘到期"]:::aws_plain
  c --> d[("RDS 檢查憑證<br/>帳號要有 rds_iam")]:::aws_database
  d --> e["查詢成功，刪表一樣被擋"]:::aws_plain
  classDef aws_database fill:#3B48CC,stroke:#3B48CC,color:#ffffff
  classDef aws_plain fill:#ffffff,stroke:#232f3e,color:#16191f
  classDef aws_security fill:#DD344C,stroke:#DD344C,color:#ffffff
```

## 二、先看記憶體夠不夠（動作 1）

IAM 驗證不另外收費，但是會多用記憶體，所以打開前要先看。在「監控」分頁搜尋 FreeableMemory，從圖上看大約剩 140 MB（圖 1）。

![[附件/實作/rds/3-2-01.jpg]]
*圖 1　打開前的可用記憶體*

## 三、在 RDS 打開 IAM 驗證（動作 2）

按「修改」，展開「其他憑證設定」，選「密碼和 IAM 資料庫身份驗證」（圖 2）。原本用密碼的帳號還是可以用。

![[附件/實作/rds/3-2-02.jpg]]
*圖 2　選「密碼和 IAM 資料庫身份驗證」*

按「繼續」，確認只有這一項變更，選「立即套用」，再按「修改資料庫執行個體」（圖 3）。

![[附件/實作/rds/3-2-03.jpg]]
*圖 3　只改 IAM 驗證這一項，選「立即套用」*

## 四、開一個給 IAM 用的帳號（動作 3）

```bash
psql -c "CREATE ROLE cxcxc_app_iam LOGIN IN ROLE cxcxc_app;" \
     -c "GRANT rds_iam TO cxcxc_app_iam;"
```

> [!abstract]- 指令逐行說明（點開看）
> - `LOGIN IN ROLE cxcxc_app`：可以登入，而且繼承 `cxcxc_app` 的權限。
>
> - `GRANT rds_iam`：這個帳號改用 IAM 憑證登入。

建立 cxcxc_app_iam，用 IN ROLE 讓它繼承 cxcxc_app 的權限，再給它 rds_iam，代表用 IAM 憑證登入。出現 CREATE ROLE 和 GRANT ROLE 就成功了（圖 4）。

![[附件/實作/rds/3-2-04.jpg]]
*圖 4　建好給 IAM 用的帳號*

## 五、准許這台主機來連（動作 4）

到 IAM 找到主機的角色，選「建立內嵌政策」，切到 JSON，貼上政策（圖 5）。Resource 裡面的帳號 ID 和資源 ID 要換成自己的，最後面是 cxcxc_app_iam。

![[附件/實作/rds/3-2-05.jpg]]
*圖 5　貼上政策，帳號 ID 已經遮住*

政策名稱填 ConnectReviewsDb，按「建立政策」（圖 6）。

![[附件/實作/rds/3-2-06.jpg]]
*圖 6　政策名稱填 ConnectReviewsDb*

## 六、不用密碼，連進去（動作 5）

```bash
TOKEN=$(aws rds generate-db-auth-token --hostname "$PGHOST" --port 5432 --username cxcxc_app_iam)
PGPASSWORD="$TOKEN" psql -U cxcxc_app_iam -c "SELECT current_user, count(*) FROM reviews;"
```

> [!abstract]- 指令逐行說明（點開看）
> - 第一行：用主機的身分換一張短效憑證，存在 `TOKEN`。
>
> - 第二行：把憑證當成密碼，用 `cxcxc_app_iam` 登入查筆數。

用 `aws rds generate-db-auth-token` 產生憑證，再用它連線。帳號是 cxcxc_app_iam，查到 1000001 筆，過程中沒有輸入密碼（圖 7）。比搬完的時候多一筆，是 3-1 新增的那一筆。

![[附件/實作/rds/3-2-07.jpg]]
*圖 7　用短效憑證連線成功，刪表被擋*

試著刪表，出現 must be owner of table reviews，一樣被擋，權限沒有變大（圖 7）。

## 七、回頭看記憶體（動作 6）

再看一次 FreeableMemory，從圖上看降到大約 112 MB，比打開前少了大約 28 MB（圖 8）。練習還可以用，正式環境要先選大一點的規格。

![[附件/實作/rds/3-2-08.jpg]]
*圖 8　打開後的可用記憶體*

也看了 SwapUsage（交換空間）。原本接近 0，打開 IAM 驗證之後增加到 200 多 MB，代表記憶體不夠，要借用磁碟（圖 9）。圖是做完 4-1 才截的，後面又升到 434 MB，那段時間有跑壓測和建索引。圖上的時間是 UTC，加 8 小時才是台灣時間。

![[附件/實作/rds/3-2-09.jpg]]
*圖 9　交換空間在打開 IAM 驗證後增加*

## 本章重點

- 憑證 15 分鐘就到期，每次連線前要重新產生，比一直用同一組密碼安全。

- 要連得進去，資料庫的帳號和 IAM 的政策兩邊都要設好。

- 政策寫清楚哪台主機、用哪個帳號、連哪一座資料庫，其他的都不行。

- 功能免費不代表沒有影響，打開前後要比較記憶體。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[RDS 3-1 網站帳號只能新增和修改，刪不掉整張表]]
- 下一篇：[[RDS 4-1 找出拖慢網頁的查詢，用索引和數字證明變快]]
- 回到目錄：[[2 實作紀錄/6 資料庫/RDS實作/index|RDS 實作]]

## 相關筆記

- [[RDS 3-1 網站帳號只能新增和修改，刪不掉整張表]]：權限在這裡給的，IAM 只管能不能登入
- [[CloudFormation 單元 3 用變更集加上 IAM 角色和 EC2]]：主機的 IAM 角色怎麼來的
%% AI 管理區：結束 %%
