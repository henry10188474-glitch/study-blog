---
title: RDS 2-1 管理密碼交給 Secrets Manager，不再到處傳
date: 2026-12-30
tags:
  - 實作
  - 雲端/RDS
description: "看管理密碼放在 Secrets Manager 哪裡、多久輪換一次，再寫一個 db.sh 讓主機每次連線自己去拿密碼（動作 1～3）"
draft: false
---

> [!abstract] 這篇在做什麼
> 資料庫的管理密碼在 1-2 已經交給 Secrets Manager 保管。這次要確認密碼放在哪裡，再做一個設定檔，讓主機每次連線都自己去拿密碼。對照 Amazon RDS 講義的 2-1。

## 一、這篇的流程

```mermaid
%%{init: {'flowchart': {'curve': 'step'}}}%%
flowchart TB
  a["source ~/db.sh<br/>檔案裡只有 ARN，沒有密碼"]:::aws_plain --> b["Secrets Manager<br/>用主機的 IAM 角色去拿密碼"]:::aws_security
  b --> c["PGPASSWORD<br/>只放在這個終端機的環境變數"]:::aws_plain
  c --> d[("cxcxc-reviews-db<br/>psql 連線成功")]:::aws_plain
  e["每 7 天自動換一次密碼"]:::aws_bad -.-> b
  classDef aws_bad fill:#fdf3f1,stroke:#d91515,color:#a4101d,stroke-dasharray:4 3
  classDef aws_plain fill:#ffffff,stroke:#232f3e,color:#16191f
  classDef aws_security fill:#DD344C,stroke:#DD344C,color:#ffffff
```

## 二、看密碼放在哪裡（動作 1）

點進 cxcxc-reviews-db 的「組態」分頁，複製「主憑證 ARN」（圖 1）。ARN 只是告訴我密碼放在哪裡，不是密碼。

![[附件/實作/rds/2-1-01.jpg]]
*圖 1　「組態」分頁的主憑證 ARN*

按「在 Secrets Manager 中管理」，切到「輪換」分頁，狀態是已啟用，每 7 天會自動換一次密碼（圖 2）。

![[附件/實作/rds/2-1-02.jpg]]
*圖 2　輪換已啟用，每 7 天換一次*

這一頁有「擷取機密值」，按了密碼會直接出現在畫面上，所以不要按。

## 三、把連線設定存起來（動作 2）

```bash
export AWS_DEFAULT_REGION=ap-southeast-2
export PGHOST=端點
export PGUSER=postgres PGDATABASE=reviews PGSSLMODE=require
export SECRET='主憑證 ARN'
export PGPASSWORD=$(aws secretsmanager get-secret-value \
  --secret-id "$SECRET" --query SecretString --output text \
  | python3 -c 'import json,sys; print(json.load(sys.stdin)["password"])')
```

> [!abstract]- 指令逐行說明（點開看）
> - `PGHOST`、`PGUSER`、`PGDATABASE`：psql 會自動讀這幾個變數，之後打指令就不用一直重填。
>
> - `PGSSLMODE=require`：連線一定要加密。
>
> - `SECRET='主憑證 ARN'`：密碼放在哪裡，不是密碼本身。
>
> - `aws secretsmanager get-secret-value`：去 Secrets Manager 把密碼拿回來。
>
> - `python3 -c ...`：拿回來的是 JSON，只取出 `password` 那一欄。

先把整段貼到記事本，換掉端點和主憑證 ARN 兩個地方（圖 3）。

![[附件/實作/rds/2-1-03.jpg]]
*圖 3　在記事本換好端點和 ARN（第一次存的內容）*

整段複製，貼進主機的終端機，就會存成 db.sh。檔案裡只有密碼的位置，沒有密碼。

ARN 裡面有驚嘆號，講義提醒前後要有單引號，不然可能會出現 event not found。圖 3 是第一次存的內容，當時漏了單引號。後來有補上，再用 grep 檢查，找到 1 行有單引號（圖 6）。

![[附件/實作/rds/2-1-06.jpg]]
*圖 6　檢查 SECRET 的單引號，結果是 1 行*

## 四、載入設定，連線看看（動作 3）

輸入 `source ~/db.sh` 載入設定，再用 psql 查帳號和版本。帳號是 postgres，版本是 18.7，連線成功（圖 4）。中間的 cd~ 少打一個空格，改成 cd ~ 就可以了。

![[附件/實作/rds/2-1-04.jpg]]
*圖 4　存成 db.sh，載入之後連線成功*

重新載入一次再連，結果一樣，畫面上都沒有出現密碼（圖 5）。

![[附件/實作/rds/2-1-05.jpg]]
*圖 5　重新載入，再連一次*

## 本章重點

- 密碼不用寫在檔案或訊息裡，需要的時候再去 Secrets Manager 拿。

- 密碼每 7 天會換，但是 db.sh 每次載入都會重新拿，所以不用改檔案。

- 換新的終端機，要先打 bash，再載入一次 db.sh。

- 主機拿得到密碼，是因為它的 IAM 角色有權限，誰可以拿還是要自己管。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[RDS 1-2 開一座外人連不進來的資料庫]]
- 下一篇：[[RDS 2-2 把 100 萬筆評論搬上 RDS，用數字核對]]
- 回到目錄：[[2 實作紀錄/6 資料庫/RDS實作/index|RDS 實作]]

## 相關筆記

- [[PostgreSQL 2-1 用 pgAdmin 確認連線，交出別人連得上的資訊]]：自己架的時候，密碼是放在 `.env`
- [[RDS 3-2 用 IAM 短效憑證連資料庫，網站不用存密碼]]：網站帳號連密碼都不用存
%% AI 管理區：結束 %%
