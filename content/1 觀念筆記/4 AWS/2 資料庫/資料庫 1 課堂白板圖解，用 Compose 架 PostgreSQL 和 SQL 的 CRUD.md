---
title: 資料庫 1 課堂白板圖解，用 Compose 架 PostgreSQL 和 SQL 的 CRUD
date: 2026-12-28
tags:
  - 資料庫
  - 資料庫/PostgreSQL
  - 虛擬化/Docker
description: "把資料庫課的 6 張白板整理成 4 個主題：用 Docker Compose 和 .env 架 PostgreSQL、用 pgAdmin 透過 5432 連進資料庫，SQL 的建表、CRUD 和交易（BEGIN、COMMIT、ROLLBACK），以及 RDS 和自己架資料庫的差異"
aliases:
  - "1 觀念筆記/8 資料庫/資料庫 1 課堂白板圖解，用 Compose 架 PostgreSQL 和 SQL 的 CRUD"
  - "1 觀念筆記/3 雲端/2 白板圖解/雲端 10 資料庫課堂白板圖解，用 Compose 架 PostgreSQL 和 SQL 的 CRUD"
  - "雲端 10 資料庫課堂白板圖解，用 Compose 架 PostgreSQL 和 SQL 的 CRUD"
  - "1 觀念筆記/3 雲端/雲端 10 資料庫課堂白板圖解，用 Compose 架 PostgreSQL 和 SQL 的 CRUD"
  - "2 實作紀錄/6 資料庫/資料庫 1 課堂白板圖解，用 Compose 架 PostgreSQL 和 SQL 的 CRUD"
  - "雲端/資料庫課堂白板圖解，用 Compose 架 PostgreSQL 和 SQL 的 CRUD"
  - "資料庫/資料庫課堂白板圖解，用 Compose 架 PostgreSQL 和 SQL 的 CRUD"
draft: false
---

> [!abstract] 這篇在整理什麼
> 把資料庫課的 6 張白板整理成 4 個主題：用 Docker Compose 和 .env 架 PostgreSQL、用 pgAdmin 透過 5432 連進資料庫，SQL 的建表、CRUD 和交易（BEGIN、COMMIT、ROLLBACK），以及 RDS 和自己架資料庫的差異。

老師在資料庫課先用 Docker Compose 在 Codespace 架一套 PostgreSQL，再用 pgAdmin 連進去，再講 SQL 怎麼對一張表做新增、查詢、修改和刪除，最後比較 AWS 的 RDS 跟自己架資料庫差在哪。我把 6 張照片整理成 4 個主題。

> [!info] 怎麼看這篇
> - 每個主題都照同一個順序：老師白板原圖 → 流程圖 → 流程步驟解說 → 容易搞混的地方。這篇只放看懂觀念需要的東西。
> - 流程圖的顏色：**紫色**是人，**藍色**是機器或檔案，**綠色**是資料庫，**黃色**是動作，**紅色**是要特別注意的地方。
> - 老師白板原圖預設是收起來的，點一下標題就會展開。白板字是手寫的，看不清楚的地方會用「（看不清楚）」標出來。
> - 照片裡同學的背影和右邊的線上會議畫面已經模糊或裁掉。

| 編號 | 主題 | 相關實作 |
|---|---|---|
| 01 | 用 Docker Compose 架 PostgreSQL | [[容器 4-2 用 compose 管理寫作環境]] |
| 02 | 用 pgAdmin 連進資料庫 | [[容器 5-3 用 compose 讓兩個服務互相找到]] |
| 03 | SQL 的建表、CRUD 和交易 |  |
| 04 | RDS 和自己架資料庫的差異 | [[資料庫 2 自己架 PostgreSQL 和 RDS 的差異]]、[[RDS 實作總覽，從建立到清理的完整流程\|RDS 實作總覽]] |

---

## 一、用 Docker Compose 架 PostgreSQL

### 老師白板原圖

> [!example]- 2775.jpg：GitHub → Codespace → docker-compose.yml，右邊是 up 之後怎麼讀 .env 和 volume（點開展開）
> ![[附件/db-whiteboards/2775.jpg]]

### 流程圖

```mermaid
flowchart LR
  gh[GitHub 儲存庫]:::local --> cs[Codespace]:::local
  cs --> yml[docker-compose.yml<br/>寫好資料庫和 pgAdmin]:::local
  yml --> up[docker compose up]:::step
  env[.env<br/>root user 和密碼]:::bad -->|up 的時候讀進來| up
  up --> db[(PostgreSQL 容器)]:::db
  db <--> vol[(volume<br/>資料存在這裡)]:::db
  user[使用者]:::person -->|帶帳號密碼| db
  classDef person fill:#ede9fe,stroke:#7c3aed,color:#2e1065
  classDef local fill:#dbeafe,stroke:#2563eb,color:#172554
  classDef db fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef step fill:#fef3c7,stroke:#d97706,color:#451a03
  classDef bad fill:#fee2e2,stroke:#dc2626,color:#450a0a
```

> [!tip]- 圖上的名詞看不懂？點開看註解
> - **Codespace**：GitHub 提供的雲端開發環境，開起來就是一台裝好工具的 Linux
> - **docker-compose.yml**：把好幾個容器的設定寫在一起的檔案，一行指令就能全部開起來
> - **PostgreSQL**：常用的開源關聯式資料庫，簡稱 Postgres 或 pg
> - **.env**：放環境變數的檔案，密碼這類不想寫進程式的值放這裡
> - **root user**：資料庫的管理員帳號
> - **volume**：Docker 用來存資料的地方，容器刪掉重建，資料還在

> [!abstract]- 流程步驟解說（點開看每一步）
> 1. **從 GitHub 開 Codespace**：在 Codespace 裡跑容器，用連接埠轉送從瀏覽器打開。
>
> 2. **docker-compose.yml 寫好兩個服務**：PostgreSQL 資料庫和管理介面 pgAdmin。
>
> 3. **docker compose up**：開容器的時候，會讀 .env 裡的管理員帳號和密碼，設定到資料庫裡。
>
> 4. **資料存在 volume**：資料庫的資料放在 volume，容器砍掉重開也不會不見。
>
> 5. **使用者連進資料庫**：要帶著帳號密碼才進得去。

### 容易搞混的地方

- **密碼放 .env，不要寫死在 compose 檔裡**：compose 檔會推上 GitHub，.env 要加進 `.gitignore`。Trivy 實作就掃到把金鑰寫在 .env 推上去的問題。

- **沒有 volume，資料會跟著容器消失**：跟 [[容器 2-2 重建容器與掛載主機資料夾]] 遇到的是同一件事。

---

## 二、用 pgAdmin 連進資料庫

### 老師白板原圖

> [!example]- 2776.jpg：左邊是搭建和連線兩個步驟，中間是 pgAdmin 透過 5432 連進資料庫，資料庫裡有 Database、schema 和 table（點開展開）
> ![[附件/db-whiteboards/2776.jpg]]

### 流程圖

```mermaid
flowchart LR
  you[我]:::person --> pga[pgAdmin<br/>客戶端]:::local
  pga -->|5432 port| pg
  pga -.->|depends_on<br/>等資料庫先開| pg
  subgraph pg [PostgreSQL 伺服器端]
    d1[(Database<br/>例如 Reviews)]:::db
    d1 --> sc[schema]:::db
    sc --> tb[table<br/>一張一張的表]:::db
  end
  classDef person fill:#ede9fe,stroke:#7c3aed,color:#2e1065
  classDef local fill:#dbeafe,stroke:#2563eb,color:#172554
  classDef db fill:#dcfce7,stroke:#16a34a,color:#052e16
```

> [!tip]- 圖上的名詞看不懂？點開看註解
> - **pgAdmin**：PostgreSQL 的網頁管理介面，可以用滑鼠看資料表、下 SQL
> - **客戶端／伺服器端**：pgAdmin 是去連線的一方（客戶端），PostgreSQL 是被連的一方（伺服器端）
> - **5432**：PostgreSQL 預設使用的連接埠
> - **depends_on**：compose 的設定，讓某個服務等另一個服務先啟動
> - **Database／schema／table**：資料庫裡的三層，像是「一棟大樓／一個樓層／一個房間」

> [!abstract]- 流程步驟解說（點開看每一步）
> 1. **先搭建資料庫（伺服器端）**：就是 01 用 compose 開起來的 PostgreSQL。
>
> 2. **再連線（客戶端）**：打開 pgAdmin，填入資料庫的位址、5432 和帳號密碼連進去。
>
> 3. **depends_on**：pgAdmin 要連資料庫，所以在 compose 裡設定它等資料庫先開。
>
> 4. **看資料庫裡的層次**：一個 PostgreSQL 可以有好幾個 Database，Database 裡有 schema，schema 裡才是 table。

### 容易搞混的地方

- **depends_on 只管「誰先開」，不管「準備好了沒」**：資料庫容器開了，不代表已經可以連，要確認準備好，得另外加健康檢查。

- **在 compose 裡，pgAdmin 連資料庫要填服務名稱，不是 localhost**：跟 [[容器 5-3 用 compose 讓兩個服務互相找到]] 一樣，同一份 compose 裡的服務用名稱互相找。

- **PostgreSQL 的 schema 是 Database 裡的一層**：MySQL 裡 schema 和 database 幾乎是同一個意思，換資料庫時名詞會對不上，白板上寫「Database（schema）」就是在提醒這件事。

- 白板最下面藍框裡是一張表的樣子，旁邊橘色的字看不清楚，這次沒有整理。

---

## 三、SQL 的建表、CRUD 和交易

### 老師白板原圖

> [!example]- 2779.jpg：全景，左邊是 PC 裡的資料庫，中間是五個步驟，右邊是 02 的連線圖（點開展開）
> ![[附件/db-whiteboards/2779.jpg]]

> [!example]- 2780.jpg：近照，五個步驟和 BEGIN、COMMIT、ROLLBACK（點開展開）
> ![[附件/db-whiteboards/2780.jpg]]

> [!example]- 2778.jpg：近照，CRUD 和建表、插入、查詢（點開展開）
> ![[附件/db-whiteboards/2778.jpg]]

### 流程圖

```mermaid
flowchart TB
  ct[① 建表<br/>CREATE TABLE]:::step --> ins
  subgraph crud [CRUD：對表裡的資料做四件事]
    ins[② 插入資料<br/>INSERT]:::step
    sel[③ 查詢資料<br/>SELECT]:::step
    upd[④ 更新資料<br/>UPDATE]:::step
    del[⑤ 刪除資料<br/>DELETE]:::bad
  end
  ins ~~~ sel ~~~ upd ~~~ del
  del --> begin[BEGIN<br/>先開始一筆交易]:::step
  begin --> ok{確認沒問題？}
  ok -->|確認| commit[COMMIT<br/>真的寫進去]:::db
  ok -->|取消| rollback[ROLLBACK<br/>回到 BEGIN 之前]:::bad
  classDef db fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef step fill:#fef3c7,stroke:#d97706,color:#451a03
  classDef bad fill:#fee2e2,stroke:#dc2626,color:#450a0a
```

> [!tip]- 圖上的名詞看不懂？點開看註解
> - **SQL**：操作關聯式資料庫的語言
> - **CRUD**：Create（新增）、Read（查詢）、Update（修改）、Delete（刪除），對資料最基本的四個動作
> - **CREATE TABLE**：建一張新的表，決定有哪些欄位、每個欄位放什麼型別
> - **交易（Transaction）**：把幾個動作綁成一組，要嘛全部成功，要嘛全部取消
> - **BEGIN／COMMIT／ROLLBACK**：開始交易／確認寫入／取消並回到開始前

> [!abstract]- 流程步驟解說（點開看每一步）
> 1. **建表（CREATE TABLE）**：先有一張表，才能放資料。
>
> 2. **插入資料（INSERT）**：把一筆一筆資料放進表裡。
>
> 3. **查詢資料（SELECT）**：把資料讀出來，可以加條件只看想要的。
>
> 4. **更新資料（UPDATE）**：修改已經存在的資料。
>
> 5. **刪除資料（DELETE）**：把資料刪掉。
>
> 6. **交易**：刪除這種很危險的動作，先下 `BEGIN` 再刪。確認沒問題就 `COMMIT`；發現刪錯了就 `ROLLBACK`，全部回到 BEGIN 之前的樣子。

### 容易搞混的地方

- **白板寫的「CRUP」是筆誤，正確是 CRUD**：D 是 Delete。

- **CRUD 的 C 是 INSERT，不是 CREATE TABLE**：建表是在建放資料的容器，不算操作資料。老師把建表放在第一步，是因為要先有表，後面四件事才做得了，所以可以記成「建表 + CRUD 四個動作」。

- **UPDATE 和 DELETE 忘了加 WHERE，會改到或刪到整張表**：這就是要先 BEGIN 的原因，出錯還能 ROLLBACK。

- **COMMIT 之後就不能 ROLLBACK 了**：ROLLBACK 只能取消還沒 COMMIT 的動作。

### 看動畫：每一句 SQL 對資料表做了什麼

上面切換五種情境：CRUD、交易、索引、權限、鎖定。按播放，或按「下一步」慢慢看。

<iframe src="../../../static/animations/sql-flow.html" width="100%" height="640" style="border:0;border-radius:8px" loading="lazy" title="SQL 怎麼動資料互動動畫"></iframe>

### 做演練：資料庫管理員的一天

拼 SQL、指令配對、快問快答、看錯誤訊息找原因。

> [!example] 🎮 到演練場玩：[[1 SQL 的 CRUD|SQL 的 CRUD]]
---

## 四、RDS 和自己架資料庫的差異

### 老師白板原圖

> [!example]- 2785.jpg：中間是 RDS，往外分成建立、連線、權限、資料操作、效能監控、優化、備份還原七個分支（點開展開）
> ![[附件/db-whiteboards/2785.jpg]]

### 流程圖

```mermaid
%%{init: {'flowchart': {'curve': 'step'}}}%%
flowchart TB
  rds[(RDS<br/>AWS 代管的資料庫)]:::aws_database
  rds --> c1[建立<br/>選引擎和規格就開好]:::aws_plain
  rds --> c2[連線<br/>帳密，或 IAM 驗證]:::aws_security
  rds --> c3[權限<br/>GRANT 加上 IAM、安全群組]:::aws_security
  rds --> c4[資料操作<br/>一樣寫 SQL]:::aws_plain
  rds --> c5[效能監控<br/>CloudWatch、Performance Insights]:::aws_mgmt
  rds --> c6[優化<br/>索引、Parameter group、Option group]:::aws_plain
  rds --> c7[備份還原<br/>快照、時間點還原]:::aws_plain
  c7 --> h1[高可用<br/>Multi-AZ 自動切換]:::aws_plain
  c7 --> h2[讀寫分離<br/>唯讀副本]:::aws_database
  classDef aws_database fill:#3B48CC,stroke:#3B48CC,color:#ffffff
  classDef aws_mgmt fill:#E7157B,stroke:#E7157B,color:#ffffff
  classDef aws_plain fill:#ffffff,stroke:#232f3e,color:#16191f
  classDef aws_security fill:#DD344C,stroke:#DD344C,color:#ffffff
```

> [!tip]- 圖上的名詞看不懂？點開看註解
> - **IAM Authentication**：不用固定密碼，用 AWS 的 IAM 身分換一個暫時的登入權杖連資料庫
> - **Performance Insights**：RDS 內建的工具，看哪些查詢最吃資源
> - **Parameter group**：RDS 的資料庫設定值放在這裡，等於自己架時的設定檔
> - **Option group**：開關資料庫的額外功能
> - **快照（Snapshot）**：某個時間點整台資料庫的備份
> - **時間點還原（Point-in-Time Recovery）**：用備份還原到指定的某一秒，會開出一台新的資料庫
> - **Multi-AZ**：在另一個可用區放一台備用資料庫，主機壞了自動切過去
> - **唯讀副本（Read Replica）**：複製一台只能讀的資料庫，讀取的流量分過去

### 跟自己架差在哪

SQL 是語言、RDS 是服務，兩個不是同一層。
把白板的七個分支跟 01～03 自己架的做法一項一項比，整理在 [[資料庫 2 自己架 PostgreSQL 和 RDS 的差異]]。一句話記：**SQL、GRANT、索引都一樣，機器、備份、高可用交給 AWS。**

---

## 五、串起來看

先用 Docker Compose 和 .env 把 PostgreSQL 架起來，資料存在 volume（01），再用 pgAdmin 透過 5432 連進去，看懂 Database、schema、table 三層（02），再用 SQL 建表，對資料做 CRUD，危險的動作包在交易裡（03）。搬上雲端改用 RDS，SQL 一樣寫，但機器、備份和高可用交給 AWS，權限和索引還是自己顧（04）。

## 本章重點

- 用 Docker Compose 架 PostgreSQL，密碼放 .env，資料存在 volume 才不會不見。
- pgAdmin 透過 5432 埠連進資料庫；depends_on 只管誰先開，不管資料庫準備好了沒。
- SQL 的基本動作是 CRUD：新增、查詢、修改、刪除。
- 交易用 BEGIN 開始、COMMIT 確定、ROLLBACK 反悔，要嘛全部成功、要嘛全部不算。
- RDS 是 AWS 代管的資料庫服務，SQL 照樣用，只是機器交給 AWS 顧。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 下一篇：[[資料庫 2 自己架 PostgreSQL 和 RDS 的差異]]
- 回到目錄：[[1 觀念筆記/4 AWS/2 資料庫/index|資料庫]]

## 相關筆記

- [[容器 4-2 用 compose 管理寫作環境]]：compose 的基本用法
- [[容器 5-3 用 compose 讓兩個服務互相找到]]：compose 裡的服務用名稱互相連線
- [[容器 2-2 重建容器與掛載主機資料夾]]：為什麼資料要放 volume
- [[容器 6-2 Trivy 上線前資安檢查（下），軟體專案層和封裝層]]：.env 金鑰被推上 GitHub 的例子
- [[RDS 實作總覽，從建立到清理的完整流程]]：RDS 實作 1-1 到 8-1 的流程，有動畫和演練
- [[雲端 6 雲端與 DevOps 全流程圖，把四篇白板圖解串成一條路]]：所有白板圖解串成的大流程圖
%% AI 管理區：結束 %%
