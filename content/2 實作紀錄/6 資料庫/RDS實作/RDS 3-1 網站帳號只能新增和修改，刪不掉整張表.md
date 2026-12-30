---
title: RDS 3-1 網站帳號只能新增和修改，刪不掉整張表
date: 2026-12-30
tags:
  - 實作
  - 雲端/RDS
description: "替網站另外開 cxcxc_app 帳號，只給 SELECT、INSERT、UPDATE，再實際測試能做的和不能做的（動作 1～4）"
draft: false
---

> [!abstract] 這篇在做什麼
> 管理帳號 postgres 什麼都能做，網站如果用它，程式出一次錯，整張評論表就可能不見。所以要另外開一個帳號給網站，只給需要的權限。對照 Amazon RDS 講義的 3-1。

## 一、這篇的流程

```mermaid
flowchart TB
  a["CREATE ROLE cxcxc_app<br/>一開始什麼都不能做"]:::step --> b["新增評論<br/>permission denied"]:::bad
  b --> c["GRANT SELECT, INSERT, UPDATE"]:::step
  c --> d["新增評論：成功"]:::ok
  c --> e["刪整張表：must be owner"]:::bad
  classDef step fill:#fef3c7,stroke:#d97706,color:#451a03
  classDef db fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef ok fill:#dbeafe,stroke:#2563eb,color:#172554
  classDef bad fill:#fee2e2,stroke:#dc2626,color:#450a0a
```

## 二、替網站開一個帳號（動作 1）

用 `CREATE ROLE cxcxc_app LOGIN;` 建立帳號，再用 `\password cxcxc_app` 設密碼。密碼不要直接打在指令裡，會留在紀錄中。

建立的時候沒有截到圖，所以用查詢確認。rolcanlogin 是 t，代表可以登入；rolsuper 是 f，代表不是超級使用者（圖 1）。

![[附件/實作/rds/3-1-01.jpg]]
*圖 1　查詢 cxcxc_app 帳號*

## 三、先試一次，確認什麼都不能做（動作 2）

用 cxcxc_app 連進去新增一筆評論，出現 permission denied for table reviews，被擋下來了（圖 2）。新帳號一開始沒有權限，這是對的結果。

![[附件/實作/rds/3-1-02.jpg]]
*圖 2　還沒給權限，新增被擋*

## 四、只給需要的權限（動作 3）

```bash
psql -c "GRANT SELECT, INSERT, UPDATE ON reviews TO cxcxc_app;"
```

> [!abstract]- 指令逐行說明（點開看）
> - `GRANT SELECT, INSERT, UPDATE`：給查詢、新增、修改三種權限。
>
> - `ON reviews`：只限這張表。
>
> - `TO cxcxc_app`：給網站用的帳號。

輸入 `\q` 離開，換回管理帳號，用 GRANT 給 SELECT、INSERT、UPDATE 三種權限，出現 GRANT 就成功了（圖 3 上面）。顯示評論要 SELECT，收新評論要 INSERT，改審核狀態要 UPDATE。沒有給 DELETE，所以它不能刪評論。

![[附件/實作/rds/3-1-03.jpg]]
*圖 3　給權限之後，新增成功，刪表被擋*

## 五、再試一次，該過的過，該擋的擋（動作 4）

再用 cxcxc_app 新增一次，這次成功，編號是 1000001，狀態是待審核（圖 3 中間）。

試著刪掉整張表，出現 must be owner of table reviews，被擋下來了（圖 3 下面）。

## 六、遇到的問題

第一次輸入 INSERT 的時候，第一行最後多打了一個單引號，按 Enter 都沒有反應，提示字元變成 reviews'>。這代表引號沒有成對，psql 還在等我打完。取消後重新輸入就好了。

## 本章重點

- 帳號只給做事需要的權限，程式出錯的時候影響比較小。

- 給了哪些權限，要自己測，能做的和不能做的都要試。

- 測試刪表之前，要先確認是用哪個帳號連進去的。用管理帳號的話，會真的刪掉。

- 提示字元不是 reviews=> 的時候，代表指令還沒結束。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[RDS 2-2 把 100 萬筆評論搬上 RDS，用數字核對]]
- 下一篇：[[RDS 3-2 用 IAM 短效憑證連資料庫，網站不用存密碼]]
- 回到目錄：[[2 實作紀錄/6 資料庫/RDS實作/index|RDS 實作]]

## 相關筆記

- [[PostgreSQL 3-2 只給應用程式需要的權限，資料表刪不掉]]：在自己架的容器做過一次，SQL 一樣
%% AI 管理區：結束 %%
