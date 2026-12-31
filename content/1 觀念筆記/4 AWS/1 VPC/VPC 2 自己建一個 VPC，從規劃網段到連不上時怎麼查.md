---
title: VPC 2 自己建一個 VPC，從規劃網段到連不上時怎麼查
date: 2026-12-30
tags:
  - 雲端
  - 網路
description: "自己建一個 VPC 的七個步驟：規劃網段、切子網路、IGW、路由表、NAT、安全群組、開主機；連不上時照順序一關一關查，最後有封包過關和網路救火演練"
aliases:
  - "1 觀念筆記/4 VPC/VPC 2 自己建一個 VPC，從規劃網段到連不上時怎麼查"
  - "VPC/建 VPC 要做什麼，從規劃網段到連不上時怎麼查"
  - "VPC/VPC 2 自己建一個 VPC，從規劃網段到連不上時怎麼查"
draft: false
---

> [!abstract] 這篇在整理什麼
> 上一篇 [[VPC 1 怎麼運作，封包從網際網路走到 EC2]] 講每個元件在做什麼，這篇講實際要做的事：從零建一個「網站在公有、資料庫在私有」的 VPC，要照什麼順序做，還有連不上的時候要怎麼查。

## 一、要建的樣子

```mermaid
%%{init: {'flowchart': {'curve': 'step'}}}%%
flowchart TB
  net[網際網路]:::aws_plain --> igw[Internet Gateway]:::aws_network
  subgraph vpc [VPC 10.0.0.0/16]
    subgraph pubA [公有子網路 10.0.1.0/24（可用區 a）]
      web[EC2 網站<br/>web-sg：80]:::aws_compute
      nat[NAT Gateway<br/>＋Elastic IP]:::aws_network
    end
    subgraph privA [私有子網路 10.0.11.0/24（可用區 a）]
      app[EC2 後端<br/>app-sg]:::aws_compute
      rds[(RDS<br/>rds-sg：5432 只給 app-sg)]:::aws_database
    end
    subgraph privB [私有子網路 10.0.12.0/24（可用區 b）]
      rdsb[RDS 子網路群組<br/>需要第二個可用區]:::aws_database
    end
  end
  igw --> web
  app --> nat --> igw
  app --> rds
  style vpc fill:#ffffff,stroke:#248814,color:#248814
  style pubA fill:none,stroke:#147EBA,stroke-dasharray:5 4,color:#147EBA
  style privA fill:none,stroke:#147EBA,stroke-dasharray:5 4,color:#147EBA
  style privB fill:none,stroke:#147EBA,stroke-dasharray:5 4,color:#147EBA
  classDef aws_compute fill:#ED7100,stroke:#ED7100,color:#ffffff
  classDef aws_database fill:#3B48CC,stroke:#3B48CC,color:#ffffff
  classDef aws_network fill:#8C4FFF,stroke:#8C4FFF,color:#ffffff
  classDef aws_plain fill:#ffffff,stroke:#232f3e,color:#16191f
  style vpc fill:#ffffff,stroke:#248814,color:#248814
  style pubA fill:none,stroke:#147EBA,stroke-dasharray:5 4,color:#147EBA
  style privA fill:none,stroke:#147EBA,stroke-dasharray:5 4,color:#147EBA
  style privB fill:none,stroke:#147EBA,stroke-dasharray:5 4,color:#147EBA
```

網站要給外面看，放公有子網路；後端和資料庫不用給外面直接連，放私有子網路。RDS 的子網路群組至少要兩個不同可用區的子網路，所以私有子網路切兩個。

## 二、七個步驟

```mermaid
%%{init: {'flowchart': {'curve': 'step'}}}%%
flowchart LR
  s1["① 規劃網段"]:::aws_plain --> s2["② 建 VPC<br/>切子網路"]:::aws_network --> s3["③ 掛 IGW"]:::aws_network --> s4["④ 路由表"]:::aws_network --> s5["⑤ NAT<br/>（需要時）"]:::aws_network --> s6["⑥ 安全群組"]:::aws_security --> s7["⑦ 開主機<br/>驗收"]:::aws_plain
  classDef aws_network fill:#8C4FFF,stroke:#8C4FFF,color:#ffffff
  classDef aws_plain fill:#ffffff,stroke:#232f3e,color:#16191f
  classDef aws_security fill:#DD344C,stroke:#DD344C,color:#ffffff
```

| 步驟 | 要做什麼 | 容易漏掉的地方 |
|---|---|---|
| ① 規劃網段 | 決定 VPC 用 10.0.0.0/16，子網路用 /24 | 之後如果要跟公司或別的 VPC 接，網段不能重疊，一開始就要想好 |
| ② 建 VPC、切子網路 | 公有一個、私有兩個，私有的放在不同可用區 | 公有子網路要打開「自動指派公有 IPv4」，不然主機沒有公有 IP |
| ③ 掛 Internet Gateway | 建 IGW，**連接到 VPC** | 建好沒連接等於沒有，狀態要是 Attached |
| ④ 設路由表 | 公有路由表加 `0.0.0.0/0 → igw`，並**關聯到公有子網路** | 沒關聯的子網路會用主路由表；主路由表最好保持私有 |
| ⑤ NAT Gateway | 私有主機要下載更新才需要。建在公有子網路、配 Elastic IP，私有路由表加 `0.0.0.0/0 → nat` | 按小時收費，做完實作要刪；只連 S3 的話用 Endpoint 就好 |
| ⑥ 安全群組 | web-sg 開 80（來源 0.0.0.0/0）；app-sg 只給 web-sg；rds-sg 的 5432 只給 app-sg | SSH 22 不要對 0.0.0.0/0 開，可以改用 Instance Connect 或 SSM |
| ⑦ 開主機、驗收 | 網站主機選公有子網路，用 `http://公有IP` 測 | 選錯子網路是最常見的錯，AWS 第六章我就選到私有的 |

> [!tip] 主控台的「VPC and more」
> 建 VPC 的頁面選「VPC and more」，可以一次把子網路、路由表、IGW、NAT 都建好，畫面右邊會畫出預覽圖。熟了之後更好的做法是寫成 CloudFormation 範本，像 [[CloudFormation 單元 1 第一次部署，用一份範本建出 S3 和 VPC|CloudFormation 單元一]] 那樣，一份 YAML 建出整套，要重建也一樣。

## 三、連不上的時候，照順序查

網站打不開、出現 `ERR_CONNECTION_TIMED_OUT`，就照封包走的方向一關一關查。逾時通常是網路層被擋；如果是「拒絕連線」，比較可能是主機上的服務沒起來。

```mermaid
flowchart TB
  q1{主機在公有子網路嗎？}:::q -- 不是 --> f1[換到公有子網路<br/>或前面加負載平衡器]:::fix
  q1 -- 是 --> q2{有公有 IP 或<br/>Elastic IP 嗎？}:::q -- 沒有 --> f2[綁 Elastic IP]:::fix
  q2 -- 有 --> q3{路由表有<br/>0.0.0.0/0 → IGW？}:::q -- 沒有 --> f3[加路由，確認有關聯子網路]:::fix
  q3 -- 有 --> q4{NACL 進出都放行？<br/>出站含 1024～65535}:::q -- 沒有 --> f4[補 NACL 規則]:::fix
  q4 -- 有 --> q5{Security Group<br/>開了那個埠？}:::q -- 沒有 --> f5[加允許規則]:::fix
  q5 -- 有 --> q6{主機上的服務<br/>有起來嗎？}:::q -- 沒有 --> f6[看系統日誌、docker ps]:::fix
  q6 -- 有 --> f7[檢查網址：http 還是 https、埠號、路徑]:::fix
  classDef q fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
  classDef fix fill:#dcfce7,stroke:#16a34a,color:#14532d
```

查的時候可以搭配這兩個工具：

- **VPC Flow Logs**：看到 REJECT，就知道是被 Security Group 或 NACL 擋掉的。
- **CloudTrail**：本來好好的突然不通，查最近誰改了路由表或安全群組。[[AWS 第 9 章 網站突然連不上，用 CloudTrail 查出是誰改了設定|AWS 第九章]] 就是這樣查出 80 埠規則被刪掉的。

## 四、私有子網路的常見問題

| 症狀 | 原因 | 怎麼改 |
|---|---|---|
| 私有主機 `apt update` 逾時 | 私有路由表只有 local | 加 `0.0.0.0/0 → NAT Gateway` |
| 加了 NAT 還是出不去 | NAT 建在私有子網路 | NAT 要放公有子網路 |
| 讀 S3 的 NAT 流量費很高 | 連 S3 全部走 NAT | 加 S3 閘道端點 |
| 後端連不到 RDS | rds-sg 來源填了別的 IP | 來源改成後端主機的安全群組 |

## 五、演練：VPC 工地

👷 工地上有一個空的 VPC，你要把 Internet Gateway、NAT Gateway、路由表、Security Group、端點放到對的位置，再按「執行」看封包走不走得通，卡住的地方會亮紅色。四關需求：網站連得到、私有主機出得去、資料庫只給網站連、讀 S3 不走網際網路，每關都有預算。

> [!example] 🎮 到演練場玩：[[8 VPC 工地|VPC 工地]]
## 本章重點

- 建 VPC 的順序：網段 → 子網路 → IGW（要連接）→ 路由表（要關聯）→ NAT（需要時）→ 安全群組 → 開主機。
- 網站放公有、資料庫放私有；RDS 要兩個不同可用區的私有子網路。
- 連不上就照封包方向查：子網路 → 公有 IP → 路由表 → NACL → Security Group → 主機上的服務。
- 做完實作記得刪 NAT Gateway 和 Elastic IP，它們沒在用也會收錢。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[VPC 1 怎麼運作，封包從網際網路走到 EC2]]
- 回到目錄：[[1 觀念筆記/4 AWS/1 VPC/index|VPC 網路]]

## 相關筆記

- [[1 觀念筆記/4 AWS/1 VPC/index|回到 VPC 網路目錄]]
- [[VPC 1 怎麼運作，封包從網際網路走到 EC2]]：上一篇，每個元件在做什麼，附動畫
- [[AWS 第 6 章 用 EC2 把課程網站跑起來，排除連不上和照片不見]]：選到私有子網路連不上的真實排查
- [[RDS 1-2 開一座外人連不進來的資料庫]]：安全群組來源填安全群組、子網路群組
- [[AWS 第 10 章 收尾清理，把課程資源刪乾淨]]：VPC 相關資源要照什麼順序刪
- [[雲端 7 AWS 指令速查，EC2、VPC、S3、CloudWatch 和 CloudFormation]]：VPC 的 AWS CLI 指令
%% AI 管理區：結束 %%
