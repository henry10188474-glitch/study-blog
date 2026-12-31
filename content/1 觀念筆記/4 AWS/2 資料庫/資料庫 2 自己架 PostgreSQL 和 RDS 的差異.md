---
title: 資料庫 2 自己架 PostgreSQL 和 RDS 的差異
date: 2026-12-30
tags:
  - 資料庫
  - 雲端/RDS
description: "SQL 是語言、RDS 是服務；比較用 Docker 自己架 PostgreSQL 和交給 AWS RDS 代管，哪些一樣、哪些不一樣，誰要負責什麼"
aliases:
  - "1 觀念筆記/8 資料庫/資料庫 2 自己架 PostgreSQL 和 RDS 的差異"
  - "2 實作紀錄/6 資料庫/自己架 PostgreSQL 和 RDS 的差異"
  - "自己架 PostgreSQL 和 RDS 的差異"
  - "2 實作紀錄/6 資料庫/資料庫 2 自己架 PostgreSQL 和 RDS 的差異"
  - "資料庫/自己架 PostgreSQL 和 RDS 的差異"
draft: false
---

> [!abstract] 這篇在做什麼
> 資料庫我做了兩種：[[2 實作紀錄/6 資料庫/PostgreSQL實作/index|PostgreSQL 實作]]是在 Codespaces 用 Docker 自己架，[[2 實作紀錄/6 資料庫/RDS實作/index|RDS 實作]]是交給 AWS 代管。這篇把兩種放在一起比，看哪些一樣、哪些不一樣。白板原圖在[[資料庫 1 課堂白板圖解，用 Compose 架 PostgreSQL 和 SQL 的 CRUD|資料庫課堂白板圖解]]的 04。

## 一、先釐清：SQL 和 RDS 不是同一層

- **SQL** 是對資料庫下指令的「語言」：`CREATE TABLE`、`SELECT`、`INSERT`、`UPDATE`、`DELETE`、`GRANT`。

- **PostgreSQL** 是一種「資料庫軟體」，聽得懂 SQL。

- **RDS** 是 AWS 的「服務」，幫你把 PostgreSQL（或 MySQL 等）架好、顧好。

所以不管自己架還是用 RDS，裡面跑的都是 PostgreSQL，**寫的 SQL 都一樣**。差別在資料庫「外面」那些事是誰在做。

## 二、兩種做法的流程圖

```mermaid
%%{init: {'flowchart': {'curve': 'step'}}}%%
flowchart TB
  subgraph self [自己架：PostgreSQL 實作]
    direction TB
    a1[docker-compose.yml<br/>和 .env 密碼]:::aws_plain --> a2[(PostgreSQL 容器<br/>資料放 volume)]:::aws_database
    a3[pgAdmin 容器]:::aws_plain -->|服務名稱:5432| a2
  end
  subgraph cloud [AWS 代管：RDS 實作]
    direction TB
    b1[CloudFormation<br/>建 VPC、私有子網路]:::aws_mgmt --> b2[(RDS PostgreSQL<br/>放在私有子網路)]:::aws_database
    b3[連線主機 EC2<br/>Session Manager 連進去]:::aws_compute -->|安全群組只放行它| b2
  end
  a2 --> same[兩邊一樣<br/>寫 SQL、GRANT 權限、加索引]:::aws_plain
  b2 --> same
  classDef aws_compute fill:#ED7100,stroke:#ED7100,color:#ffffff
  classDef aws_database fill:#3B48CC,stroke:#3B48CC,color:#ffffff
  classDef aws_mgmt fill:#E7157B,stroke:#E7157B,color:#ffffff
  classDef aws_plain fill:#ffffff,stroke:#232f3e,color:#16191f
```

- 左邊：資料庫和 pgAdmin 都是自己用 Compose 開的容器，彼此用服務名稱連線。

- 右邊：資料庫由 AWS 開在外面連不到的私有子網路，只能從同一個 VPC 裡的連線主機連過去。

- 最下面：連進去之後，寫的東西完全一樣。

## 三、差異整理

| 項目 | 自己架（PostgreSQL 實作） | RDS（AWS 代管） |
|---|---|---|
| 怎麼開 | 寫 compose 檔，`docker compose up -d` | 主控台或 CloudFormation 選引擎和規格，幾分鐘開好 |
| 機器和作業系統 | 自己顧 | AWS 顧 |
| 資料庫軟體更新 | 自己換映像檔版本 | AWS 依維護時段更新 |
| 資料放哪 | volume，容器刪掉資料還在 | AWS 的磁碟，可以自動擴大 |
| 連線 | 帳號密碼 | 帳號密碼，或用 IAM 驗證換暫時的權杖 |
| 誰連得到 | 同一個 compose 網路的容器 | 安全群組放行的來源，通常只有自己的主機 |
| 資料庫裡的權限 | `GRANT` | 一樣用 `GRANT` |
| 寫 SQL、加索引 | 自己做 | 一樣自己做 |
| 改設定 | 直接改設定檔 | 改 Parameter group，額外功能用 Option group |
| 效能監控 | 自己用 `EXPLAIN ANALYZE`、自己裝監控 | 內建 CloudWatch 指標和 Performance Insights，`EXPLAIN` 一樣能用 |
| 備份還原 | 自己做備份、自己測還原 | 自動備份、快照、還原到某個時間點 |
| 高可用 | 自己架第二台、自己設同步 | 勾 Multi-AZ，壞了自動切到備用機 |
| 分擔讀取 | 自己設複寫 | 開唯讀副本 |
| 能不能進主機 | 可以 | **不行**，不能 SSH，也不能裝東西 |
| 費用 | Codespaces 的使用時數 | 開著就一直計費，練完要刪 |

## 四、誰要負責什麼

```mermaid
%%{init: {'flowchart': {'curve': 'step'}}}%%
flowchart LR
  subgraph aws [RDS：AWS 負責]
    direction TB
    x1[機器、磁碟]:::aws_plain
    x2[作業系統、資料庫軟體更新]:::aws_database
    x3[備份機制、Multi-AZ 切換]:::aws_plain
  end
  subgraph me [不管哪一種：自己負責]
    direction TB
    y1[資料本身]:::aws_bad
    y2[GRANT 給誰、帳號密碼]:::aws_bad
    y3[安全群組開給誰]:::aws_bad
    y4[SQL 寫法、索引]:::aws_bad
  end
  classDef aws_bad fill:#fdf3f1,stroke:#d91515,color:#a4101d,stroke-dasharray:4 3
  classDef aws_database fill:#3B48CC,stroke:#3B48CC,color:#ffffff
  classDef aws_plain fill:#ffffff,stroke:#232f3e,color:#16191f
```

自己架的時候，左右兩邊全部都是自己的事；用 RDS，左邊交給 AWS，右邊還是自己顧。這就是[[雲端 1 雲端運算的服務模式與部署模式|責任分擔模型]]。

## 五、容易搞混的地方

- **用了 RDS，權限和索引還是要自己做**：PostgreSQL 3-2 的專用帳號、4-1 的索引，到了 RDS 上幾乎一模一樣。

- **IAM 不會取代 GRANT**：IAM 和安全群組管「能不能連進來」，連進來之後能動哪些表，還是看資料庫裡的 `GRANT`。

- **時間點還原不是把原本那台倒回去**：是用備份另外開一台新的資料庫，還原完要確認程式連的是哪一台。

- **Multi-AZ 和唯讀副本目的不同**：Multi-AZ 是「壞了有人頂上」，備用機平常不接流量；唯讀副本是「分擔讀取」，平常就在接流量。

- **RDS 不是什麼都自動**：做完 [[RDS 實作總覽，從建立到清理的完整流程|RDS 實作]]之後核對，免費方案的自動備份最多只留 1 天；還原出來的資料庫，密碼代管和自動擴展的設定會跟原本不一樣，要自己再檢查。

## 六、演練：兩座資料庫的管理員

你同時顧一座自己架的 PostgreSQL 和一座 RDS：先在拓樸圖上走一次兩邊的連線路線，再分清楚哪些事只有一邊做得到、兩邊的做法怎麼對照，最後回答主管的問題、破解大家對 RDS 的誤會。

> [!example] 🎮 到演練場玩：[[2 兩座資料庫的管理員|兩座資料庫的管理員]]
## 本章重點

- SQL 是對資料庫下指令的語言，RDS 是 AWS 代管資料庫的服務，兩個不是同一層。
- 自己架要顧機器、備份、更新；用 RDS 這些交給 AWS。
- 權限、索引、資料內容不管哪一種都要自己顧。
- PostgreSQL 實作學的帳號權限和索引，到了 RDS 上幾乎一模一樣。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[資料庫 1 課堂白板圖解，用 Compose 架 PostgreSQL 和 SQL 的 CRUD]]
- 下一篇：[[資料庫 3 RDS 課堂白板圖解，建好之後要顧的六件事]]
- 回到目錄：[[1 觀念筆記/4 AWS/2 資料庫/index|資料庫]]

## 相關筆記

- [[資料庫 1 課堂白板圖解，用 Compose 架 PostgreSQL 和 SQL 的 CRUD]]：04 是這張比較的白板原圖
- [[RDS 實作總覽，從建立到清理的完整流程]]
- [[PostgreSQL 3-2 只給應用程式需要的權限，資料表刪不掉]]
- [[PostgreSQL 4-1 找出查詢慢在哪，用索引和數字證明變快了]]
%% AI 管理區：結束 %%
