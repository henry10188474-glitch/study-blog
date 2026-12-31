---
title: 資料庫 3 RDS 課堂白板圖解，建好之後要顧的六件事
date: 2026-12-30
tags:
  - 資料庫
  - 資料庫/RDS
  - 雲端/AWS
description: "把 RDS 課的白板整理成六條分支：搭建（選資料庫引擎）、連線（VPC 和 Subnet group）、帳號權限（Secrets Manager 和 IAM 角色）、系統監控（CloudWatch 和 DB Insights）、資料庫優化（索引和讀寫分離）、系統備份與還原（快照、Point In Time、域名切換）"
aliases:
  - "1 觀念筆記/8 資料庫/資料庫 3 RDS 課堂白板圖解，建好之後要顧的六件事"
draft: false
---

> [!abstract] 這篇在整理什麼
> 把 RDS 課的白板整理成六條分支：搭建（選資料庫引擎）、連線（VPC 和 Subnet group）、帳號權限（Secrets Manager 和 IAM 角色）、系統監控（CloudWatch 和 DB Insights）、資料庫優化（索引和讀寫分離）、系統備份與還原（快照、Point In Time、域名切換）。

老師在白板中間畫一顆 RDS，往外拉出六條線，每一條就是 RDS 開起來之後要顧的一件事。白板上**藍字是重點**，黑字是補充的細節。這篇照著六條分支各整理一張流程圖，每一條都對到 RDS 實作的哪一篇。

> [!info] 怎麼看這篇
> - 每條分支都照同一個順序：流程圖 → 名詞註解 → 容易搞混的地方 → 對到哪篇實作。第一段有互動動畫，最後有演練。
> - 流程圖的顏色：**藍色粗框**是白板上的藍字重點，**綠色**是資料庫，**黃色**是動作，**灰色**是黑字補充，**紅色**是要特別注意的地方。
> - 老師白板原圖預設是收起來的，點一下標題就會展開。

| 編號 | 分支（白板藍字） | 黑字補充 | 相關實作 |
|---|---|---|---|
| 01 | 搭建 → 資料庫引擎 |  | [[RDS 1-2 開一座外人連不進來的資料庫]] |
| 02 | 連線 | 網路結構、Subnet group | [[RDS 1-1 用 CloudFormation 備好放資料庫的雲端環境]] |
| 03 | 帳號權限 | Secrets Manager、Role、RDS_IAM | [[RDS 2-1 管理密碼交給 Secrets Manager，不再到處傳]]、[[RDS 3-2 用 IAM 短效憑證連資料庫，網站不用存密碼]] |
| 04 | 系統監控 → 四種忙法、SQL 查詢 | CloudWatch、DB Insight | [[RDS 6-1 三種忙法看三個指標，CPU、連線數和剩餘空間]]、[[RDS 4-2 評論送不出去，找出是誰鎖住資料]] |
| 05 | 資料庫優化 → 索引、讀寫分離 | Index、主／唯讀副本、同步 | [[RDS 4-1 找出拖慢網頁的查詢，用索引和數字證明變快]]、[[RDS 7-1 用唯讀複本分擔看評論的流量]] |
| 06 | 系統備份與還原 → 備份週期、還原 | 快照、Point In Time、域名切換 | [[RDS 5-1 整張表被誤刪，還原到刪除前那一刻]]、[[RDS 5-2 交換資料庫名稱，網站接回救回來的資料]] |

---

## 一、整張白板：RDS 的六條分支

### 老師白板原圖

> [!example]- 2787.jpg：整面白板，中間是 RDS，往外拉出六條藍字分支（點開展開）
> ![[附件/db-whiteboards/2787.jpg]]

> [!example]- 2786.jpg：近拍，看得到右上的讀寫分離圖和下方的 Secrets Manager、CloudWatch（點開展開）
> ![[附件/db-whiteboards/2786.jpg]]

### 流程圖

```mermaid
%%{init: {'flowchart': {'curve': 'step'}}}%%
flowchart LR
  rds[(RDS)]:::aws_database
  rds --> a[搭建]:::aws_plain --> a1[資料庫引擎]:::aws_database
  rds --> b[連線]:::aws_plain --> b1[網路結構<br/>Subnet group]:::aws_network
  rds --> c[帳號權限]:::aws_plain --> c1[Secrets Manager<br/>Role、RDS_IAM]:::aws_security
  rds --> d[系統監控]:::aws_plain --> d1[四種忙法<br/>SQL 查詢]:::aws_plain
  rds --> e[資料庫優化]:::aws_database --> e1[索引<br/>讀寫分離]:::aws_plain
  rds --> f[系統備份與還原]:::aws_plain --> f1[備份週期<br/>還原]:::aws_plain
  classDef aws_database fill:#3B48CC,stroke:#3B48CC,color:#ffffff
  classDef aws_network fill:#8C4FFF,stroke:#8C4FFF,color:#ffffff
  classDef aws_plain fill:#ffffff,stroke:#232f3e,color:#16191f
  classDef aws_security fill:#DD344C,stroke:#DD344C,color:#ffffff
```

### 互動動畫

三個情境：網站怎麼連進來、讀太多怎麼做讀寫分離、誤刪怎麼還原和切換。

<iframe src="../../../static/animations/rds6-flow.html" width="100%" height="620" style="border:0;border-radius:8px" loading="lazy" title="RDS 建好之後要顧的事互動動畫"></iframe>

六條可以分成兩半看：**搭建、連線、帳號權限**是開起來之前就要決定好的；**系統監控、資料庫優化、系統備份與還原**是開起來之後每天要顧的。

---

## 二、搭建：選資料庫引擎

### 流程圖

```mermaid
%%{init: {'flowchart': {'curve': 'step'}}}%%
flowchart LR
  you[建立 RDS]:::aws_database --> eng{選資料庫引擎}:::aws_database
  eng --> pg[PostgreSQL]:::aws_database
  eng --> my[MySQL / MariaDB]:::aws_database
  eng --> au[Aurora]:::aws_database
  eng --> ot[Oracle / SQL Server]:::aws_plain
  pg --> same[SQL 照原本的寫法用]:::aws_plain
  classDef aws_database fill:#3B48CC,stroke:#3B48CC,color:#ffffff
  classDef aws_plain fill:#ffffff,stroke:#232f3e,color:#16191f
```

> [!tip]- 圖上的名詞看不懂？點開看註解
> - **資料庫引擎**：資料庫用的是哪一套軟體。RDS 只是幫你顧機器，裡面跑的還是 PostgreSQL、MySQL 這些
> - **Aurora**：AWS 自己做的引擎，相容 MySQL 和 PostgreSQL

### 容易搞混的地方

- **RDS 不是一種新的資料庫**：它是「代管」的服務，引擎選 PostgreSQL，SQL 就跟 [[資料庫 1 課堂白板圖解，用 Compose 架 PostgreSQL 和 SQL 的 CRUD]] 寫的一樣。差在哪可以看 [[資料庫 2 自己架 PostgreSQL 和 RDS 的差異]]。

---

## 三、連線：網路結構和 Subnet group

### 流程圖

```mermaid
%%{init: {'flowchart': {'curve': 'step'}}}%%
flowchart TB
  subgraph vpc[VPC]
    subgraph pub[公有子網路 ×2]
      ap[網站 AP]:::aws_plain
    end
    subgraph sg[Subnet group：私有子網路 ×2]
      db1[(RDS 主)]:::aws_database
      db2[(備援)]:::aws_plain
    end
  end
  ap -->|5432 只開給 AP| db1
  out[外面的人]:::aws_bad -.->|連不進來| db1
  style vpc fill:#ffffff,stroke:#248814,color:#248814
  style pub fill:#E9F3E6,stroke:#E9F3E6,color:#248814
  style sg fill:#E6F2F8,stroke:#E6F2F8,color:#147EBA
  classDef aws_bad fill:#fdf3f1,stroke:#d91515,color:#a4101d,stroke-dasharray:4 3
  classDef aws_database fill:#3B48CC,stroke:#3B48CC,color:#ffffff
  classDef aws_plain fill:#ffffff,stroke:#232f3e,color:#16191f
  style vpc fill:#ffffff,stroke:#248814,color:#248814
  style pub fill:#E9F3E6,stroke:#E9F3E6,color:#248814
  style sg fill:#E6F2F8,stroke:#E6F2F8,color:#147EBA
```

> [!tip]- 圖上的名詞看不懂？點開看註解
> - **網路結構**：白板左下畫的是一個 VPC，上面兩個子網路、下面兩個子網路
> - **Subnet group**：白板橘色圈起來的部分。建立 RDS 時要給它一組子網路（至少跨兩個可用區），RDS 只會開在這組子網路裡

### 容易搞混的地方

- **Subnet group 要放私有子網路**：資料庫不需要讓網路上的人直接連，放私有子網路、安全群組只開給網站那台，外面就連不進來。原理可以回去看 [[1 觀念筆記/4 AWS/1 VPC/index|VPC 網路]]。

- **為什麼要兩個子網路**：AWS 要求 Subnet group 跨兩個可用區，主的那台壞了，備援可以在另一個可用區接手。

---

## 四、帳號權限：Secrets Manager 和 IAM 角色

### 流程圖

```mermaid
%%{init: {'flowchart': {'curve': 'step'}}}%%
flowchart LR
  ap[網站 AP]:::aws_plain -->|路線一：拿帳密| sm[Secrets Manager]:::aws_security
  sm -->|帳號密碼| db[(RDS_IAM)]:::aws_database
  ap -->|路線二：靠角色| role[IAM Role]:::aws_security
  role -->|短效憑證| db
  classDef aws_database fill:#3B48CC,stroke:#3B48CC,color:#ffffff
  classDef aws_plain fill:#ffffff,stroke:#232f3e,color:#16191f
  classDef aws_security fill:#DD344C,stroke:#DD344C,color:#ffffff
```

> [!tip]- 圖上的名詞看不懂？點開看註解
> - **Secrets Manager**：AWS 存密碼的保險箱。網站要連資料庫時去這裡拿，密碼不用寫在程式或 .env 裡
> - **Role（IAM 角色）**：掛在機器上的身分，有這個角色就能跟 AWS 拿權限
> - **RDS_IAM**：白板上寫在資料庫旁邊，意思是資料庫開了 IAM 驗證，可以用 IAM 發的短效憑證登入，不用密碼

### 容易搞混的地方

- **兩條路線都是為了「不要把密碼寫死」**：Secrets Manager 是把密碼收起來統一管；IAM 驗證是乾脆不用密碼，憑證幾分鐘就過期。

- **權限只給需要的**：網站的帳號只要能新增和修改就好，刪不掉整張表，就算被入侵損失也比較小。實作在 [[RDS 3-1 網站帳號只能新增和修改，刪不掉整張表]]。

---

## 五、系統監控：CloudWatch 和 DB Insights

### 流程圖

```mermaid
%%{init: {'flowchart': {'curve': 'step'}}}%%
flowchart LR
  db[(RDS)]:::aws_database --> m[系統監控]:::aws_plain
  m --> busy[四種忙法]:::aws_plain
  busy --> b1[大量讀寫]:::aws_plain
  busy --> b2[大量連線佔用]:::aws_plain
  busy --> b3[硬碟讀寫]:::aws_plain
  busy --> b4[暫存使用率]:::aws_plain
  b1 & b2 & b3 & b4 --> cw[CloudWatch<br/>看數字、設警報]:::aws_mgmt
  m --> sql[SQL 查詢]:::aws_plain --> ins[DB Insight<br/>找出是哪一句 SQL 在拖]:::aws_plain
  classDef aws_database fill:#3B48CC,stroke:#3B48CC,color:#ffffff
  classDef aws_mgmt fill:#E7157B,stroke:#E7157B,color:#ffffff
  classDef aws_plain fill:#ffffff,stroke:#232f3e,color:#16191f
```

> [!tip]- 圖上的名詞看不懂？點開看註解
> - **CloudWatch**：AWS 的監控服務，RDS 的 CPU、連線數、剩餘空間這些數字都會送到這裡，可以畫圖、設警報
> - **DB Insight（Database Insights）**：看「資料庫在忙什麼」，可以拆到是哪一句 SQL、在等什麼（例如等鎖）

### 容易搞混的地方

- **CloudWatch 告訴你「很忙」，DB Insight 告訴你「誰害的」**：白板上四種忙法是圈起來接到 CloudWatch，SQL 查詢則是另外拉一條到 DB Insight。

- **四種忙法對到實作的指標**：大量讀寫看 CPU 和讀寫次數、大量連線佔用看連線數、硬碟讀寫看延遲、暫存使用率對到實作 6-1 看的剩餘空間（白板字是「暫存」，實作看的是儲存空間）。

---

## 六、資料庫優化：索引和讀寫分離

### 流程圖

```mermaid
flowchart LR
  ap[網站 AP]:::local -->|寫| main[(主)]:::db
  main -->|同步| rep[(唯讀副本)]:::db
  ap -->|讀| rep
  idx[索引 Index<br/>查詢不用整張表翻]:::key -.-> main
  rw[讀寫分離]:::key -.-> rep
  classDef key fill:#dbeafe,stroke:#1d4ed8,stroke-width:3px,color:#172554
  classDef local fill:#e0e7ff,stroke:#4f46e5,color:#1e1b4b
  classDef db fill:#dcfce7,stroke:#16a34a,color:#052e16
```

> [!tip]- 圖上的名詞看不懂？點開看註解
> - **索引（Index）**：像書後面的索引，查資料時直接跳到那幾行，不用從頭翻到尾
> - **讀寫分離**：寫入都進主資料庫，讀取分給唯讀副本，主的那台壓力就小了
> - **同步**：主資料庫的變動會複製到唯讀副本

### 容易搞混的地方

- **索引不是越多越好**：加索引查詢變快，但每次寫入都要多更新索引，寫入會變慢。PostgreSQL 實作 [[PostgreSQL 4-2 索引的代價，加索引時網站也不用暫停]] 有測過。

- **唯讀副本只能讀**：寫入還是要進主的那台。副本的資料是同步過來的，可能會慢一點點。

---

## 七、系統備份與還原：快照、Point In Time、域名切換

### 流程圖

```mermaid
%%{init: {'flowchart': {'curve': 'step'}}}%%
flowchart LR
  db[(RDS)]:::aws_database --> cyc[備份週期]:::aws_plain
  cyc --> snap[快照]:::aws_plain
  cyc --> pit[Point In Time<br/>還原到某一秒]:::aws_plain
  snap & pit --> rs[還原]:::aws_plain
  rs --> new[(新的一座 RDS<br/>新的端點)]:::aws_database
  new --> sw[域名切換<br/>網站改連這座]:::aws_plain
  classDef aws_database fill:#3B48CC,stroke:#3B48CC,color:#ffffff
  classDef aws_plain fill:#ffffff,stroke:#232f3e,color:#16191f
```

> [!tip]- 圖上的名詞看不懂？點開看註解
> - **備份週期**：自動備份要保留幾天，在這幾天內都能還原
> - **快照**：某一個時間點整座資料庫的備份，可以自己手動拍
> - **Point In Time**：時間點還原，可以指定還原到保留期間內的某一秒，例如誤刪前一分鐘
> - **域名切換**：還原出來的是另一座新資料庫，端點（網址）不一樣，要讓網站改連過去

### 容易搞混的地方

- **還原不會蓋掉原本那座**：RDS 還原一定是開一座新的，所以才需要域名切換。實作 5-2 是用交換資料庫名稱的方式，讓網站不用改設定就接回來。

- **刪資源前先留最終快照**：之後還想救回來就靠它，實作在 [[RDS 8-1 留最終快照，把收費的資源清乾淨]]。

---

## 八、演練：事故分流台

狀況卡會一張一張掉下來，在掉到底之前丟進六條分支裡對的那一格。答錯的卡會記在這台瀏覽器，下次先出。

> [!example] 🎮 到演練場玩：[[3 事故分流台|事故分流台]]
## 九、串起來看

先選好**資料庫引擎**把 RDS 搭起來（02），放進私有子網路的 Subnet group，只讓網站連得到（03），帳密交給 Secrets Manager 或改用 IAM 角色（04）。開起來之後，用 CloudWatch 看四種忙法、用 DB Insight 找慢的 SQL（05），慢就加索引、讀太多就做讀寫分離（06），再靠備份週期留快照和 Point In Time，出事時還原成新的一座再做域名切換（07）。

## 本章重點

- RDS 是代管服務，裡面跑的還是選好的資料庫引擎，SQL 照樣寫。
- 資料庫放 Subnet group 的私有子網路，跨兩個可用區，外面連不進來。
- 帳密交給 Secrets Manager，或用 IAM 角色拿短效憑證，不要把密碼寫死。
- CloudWatch 看出很忙，DB Insight 找出是哪一句 SQL 害的。
- 查詢慢加索引，讀太多做讀寫分離；還原一定是新的一座，要做域名切換。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[資料庫 2 自己架 PostgreSQL 和 RDS 的差異]]
- 回到目錄：[[1 觀念筆記/4 AWS/2 資料庫/index|資料庫]]

## 相關筆記

- [[RDS 實作總覽，從建立到清理的完整流程]]：RDS 實作 1-1 到 8-1 的流程，有動畫和演練
- [[AWS 1 全景架構圖和常用服務]]：RDS 在 AWS 全景圖裡的位置
- [[1 觀念筆記/4 AWS/1 VPC/index|VPC 網路]]：私有子網路和安全群組的原理
%% AI 管理區：結束 %%
