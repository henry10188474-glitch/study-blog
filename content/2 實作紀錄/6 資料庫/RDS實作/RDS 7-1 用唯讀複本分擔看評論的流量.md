---
title: RDS 7-1 用唯讀複本分擔看評論的流量
date: 2026-12-30
tags:
  - 實作
  - 雲端/RDS
description: "建立唯讀複本 cxcxc-reviews-db-replica，確認只能查不能寫、0.148 秒就看得到新評論，壓測每秒 7069 次都由複本處理（動作 1～5）"
draft: false
---

> [!abstract] 這篇在做什麼
> 看評論的人比寫評論的人多很多。這次另外開一座唯讀複本專門給人看，寫評論還是走原本那一座。對照 Amazon RDS 講義的 7-1。

## 一、這篇的流程

```mermaid
%%{init: {'flowchart': {'curve': 'step'}}}%%
flowchart TB
  w["寫評論"]:::aws_plain --> p[("主要資料庫<br/>cxcxc-reviews-db")]:::aws_database
  p -->|"RDS 自動複製<br/>這次 0.148 秒就看得到"| r[("唯讀複本<br/>cxcxc-reviews-db-replica")]:::aws_database
  v["看評論的人很多"]:::aws_plain --> r
  x["想寫到複本"]:::aws_bad -->|"read-only transaction"| r
  classDef aws_bad fill:#fdf3f1,stroke:#d91515,color:#a4101d,stroke-dasharray:4 3
  classDef aws_database fill:#3B48CC,stroke:#3B48CC,color:#ffffff
  classDef aws_plain fill:#ffffff,stroke:#232f3e,color:#16191f
```

## 二、建立唯讀複本（動作 1）

選 cxcxc-reviews-db，按「動作」，選「建立僅供讀取複本」（圖 1）。

![[附件/實作/rds/7-1-01.jpg]]
*圖 1　「動作」選「建立僅供讀取複本」*

名稱填 cxcxc-reviews-db-replica，類型維持 db.t4g.micro（圖 2）。

![[附件/實作/rds/7-1-02.jpg]]
*圖 2　名稱和規格*

「其他監控設定」裡的「啟用 Enhanced Monitoring」預設是勾選的，要取消，它需要另外準備權限（圖 3）。

![[附件/實作/rds/7-1-03.jpg]]
*圖 3　取消「啟用 Enhanced Monitoring」*

大約 15 分鐘之後，兩座都是「可用」，角色分別是「主要」和「複本」（圖 4）。講義是 10 分鐘左右，這次等比較久。免費方案最多同時 2 座，所以 5-2 要先把 -old 刪掉。

![[附件/實作/rds/7-1-04.jpg]]
*圖 4　主要資料庫和複本都可用*

## 三、確認只能看，不能改（動作 2）

```bash
REPLICA=複本的端點
psql -h $REPLICA -c "SELECT count(*) FROM reviews;"
psql -h $REPLICA -c "INSERT INTO reviews (course, reviewer, content) VALUES ('aws-saa', 'student-e', 'replica test');"
```

> [!abstract]- 指令逐行說明（點開看）
> - `REPLICA=...`：把複本的端點存起來，後面比較好打。
>
> - `psql -h $REPLICA`：`-h` 是指定要連哪一台，沒寫就會連到主要資料庫。
>
> - `INSERT ...`：故意試著寫入，應該要被擋。

複本有自己的端點。用複本的端點去查，1000004 筆都在；試著新增，出現 cannot execute INSERT in a read-only transaction，被擋下來了（圖 5）。要寫就要回主要資料庫。

![[附件/實作/rds/7-1-05.jpg]]
*圖 5　複本可以查，不能寫*

## 四、看新評論多久會出現（動作 3）

先寫一筆到主要資料庫，馬上到複本查。0.148 秒之後就查得到了（圖 6）。雖然很快，還是有一點點時間差，寫完馬上要看到的畫面，不要去讀複本。

![[附件/實作/rds/7-1-06.jpg]]
*圖 6　0.148 秒後，複本就查得到*

## 五、把看評論的流量移過去（動作 4）

```bash
pgbench -n -h $REPLICA -c 10 -j 2 -T 30 -f ~/cxcxc-rds-lab/bench/latest20.sql
```

> [!abstract]- 指令逐行說明（點開看）
> - `-h $REPLICA`：這次的壓測打在複本上，主要資料庫不受影響。
>
> - `-T 30`：跑 30 秒。

RDS 不會自動分流，要改網站程式去連複本的端點。這裡用壓測代替看評論的人，跑 30 秒，每秒處理 7069 次，平均 1.415 毫秒，都由複本處理（圖 7）。

![[附件/實作/rds/7-1-07.jpg]]
*圖 7　查詢都由複本處理*

## 六、看複本有沒有跟上（動作 5）

打開複本的「監控」分頁，搜尋 ReplicaLag，圖形像鋸齒（圖 8）。沒有人寫入的時候，數字會自己慢慢變大，最高到 4.6 分鐘，之後又降下來，這不是壞掉。一直有人寫入，數字還是很大，才要處理。

![[附件/實作/rds/7-1-08.jpg]]
*圖 8　ReplicaLag 會自己變大再降下來*

## 本章重點

- 複本只能查，不能改，適合看評論和查報表。

- 複製資料是 RDS 做的，哪些查詢要走複本，要由網站程式決定。

- 複本會晚一點點，寫完馬上要看的內容還是要讀主要資料庫。

- 複本是另一座資料庫，會多一份費用，用不到就要刪掉。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[RDS 6-1 三種忙法看三個指標，CPU、連線數和剩餘空間]]
- 下一篇：[[RDS 8-1 留最終快照，把收費的資源清乾淨]]
- 回到目錄：[[2 實作紀錄/6 資料庫/RDS實作/index|RDS 實作]]

## 相關筆記

- [[資料庫 2 自己架 PostgreSQL 和 RDS 的差異]]：唯讀副本和 Multi-AZ 的目的不一樣
- [[RDS 6-1 三種忙法看三個指標，CPU、連線數和剩餘空間]]：先確定是查詢太多，再考慮加複本
%% AI 管理區：結束 %%
