---
title: VPC 1 怎麼運作，封包從網際網路走到 EC2
date: 2026-12-30
tags:
  - 雲端
  - 網路
description: "VPC、子網路、Internet Gateway、路由表、NACL、Security Group、NAT Gateway、VPC Endpoint 各管什麼，用互動動畫看使用者連網站、私有主機連外、讀 S3、外人連資料庫四種情境"
aliases:
  - "1 觀念筆記/4 VPC/VPC 1 怎麼運作，封包從網際網路走到 EC2"
  - "VPC/VPC 怎麼運作，封包從網際網路走到 EC2"
  - "VPC/VPC 1 怎麼運作，封包從網際網路走到 EC2"
draft: false
---

> [!abstract] 這篇在整理什麼
> 在 AWS 實作第五、六章，我一直在看路由表和安全群組，但其實不太清楚封包到底是先過哪一關。這篇把 VPC 裡每個元件的工作講清楚，再用動畫看封包怎麼一關一關走。

## 一、VPC 是什麼

VPC（Virtual Private Cloud）就是在 AWS 上圈出一塊**自己的私有網路**。老師用大樓來比喻：

> [!note]- 點開看細節
> | 大樓 | VPC 裡的東西 | 負責什麼 |
> |---|---|---|
> | 整棟大樓 | VPC（例如 10.0.0.0/16） | 一塊跟別人隔開的網路，有自己的 IP 範圍 |
> | 樓層 | 子網路（Subnet） | 把 VPC 再切小塊，每個子網路在一個可用區 |
> | 大門 | Internet Gateway（IGW） | VPC 跟網際網路之間唯一的出入口 |
> | 樓層指示牌 | 路由表（Route Table） | 告訴封包「要去哪裡，往哪走」 |
> | 樓層門禁 | NACL | 整個子網路的防火牆 |
> | 房門的鎖 | Security Group（SG） | 每台主機自己的防火牆 |
> | 代收代寄的櫃檯 | NAT Gateway | 讓裡面的人寄得出去，外面的人找不到他 |
> | 員工專用通道 | VPC Endpoint | 不出大樓，直接走內部通道到 S3 |
>
> 10.0.0.0/16 的意思是前兩段（10.0）固定，後面兩段可以用，大約 6 萬 5 千個 IP。再切成 10.0.1.0/24、10.0.2.0/24 這樣的子網路，一個子網路 256 個 IP，但 AWS 會保留 5 個，實際能用 251 個。

## 二、先看動畫：四種情境

上面可以切換四種情境，按播放看封包怎麼走，或按「下一步」慢慢看。點圖上的任何一個元件，下面會出現它的說明。

<iframe src="../../../static/animations/vpc-flow.html" width="100%" height="700" style="border:0;border-radius:8px" loading="lazy" title="VPC 怎麼運作互動動畫"></iframe>

## 三、使用者連網站，封包經過的五關

```mermaid
%%{init: {'flowchart': {'curve': 'step'}}}%%
flowchart LR
  u[使用者]:::aws_plain --> igw[Internet Gateway<br/>大門]:::aws_network --> rt[路由表<br/>往哪走]:::aws_network --> nacl[NACL<br/>子網路門禁]:::aws_network --> sg[Security Group<br/>房門的鎖]:::aws_security --> ec2[EC2 網站]:::aws_compute
  classDef aws_compute fill:#ED7100,stroke:#ED7100,color:#ffffff
  classDef aws_network fill:#8C4FFF,stroke:#8C4FFF,color:#ffffff
  classDef aws_plain fill:#ffffff,stroke:#232f3e,color:#16191f
  classDef aws_security fill:#DD344C,stroke:#DD344C,color:#ffffff
```

1. **Internet Gateway**：外面的請求先到大門。一個 VPC 只掛一個 IGW。
2. **路由表**：封包要給 10.0.1.x，路由表的 `10.0.0.0/16 → local` 把它送進子網路。回應要出去時，靠的是 `0.0.0.0/0 → IGW` 那條。
3. **NACL**：進子網路前先過門禁。規則照編號由小到大比對，比到第一條符合的就照做。
4. **Security Group**：到主機網卡前再過一次。例如 HTTP 80 來源 0.0.0.0/0。
5. **EC2**：主機要有公有 IP 或 Elastic IP，外面的人才有位址可以連。

回應回去的時候，Security Group 和 NACL 的處理方式不一樣，這是最容易搞混的地方。

## 四、Security Group 和 NACL 差在哪

| | Security Group | NACL |
|---|---|---|
| 管的範圍 | 一台主機的網卡 | 整個子網路 |
| 有沒有狀態 | **有狀態**：進來放行的連線，回應自動放出去 | **無狀態**：進、出各檢查一次 |
| 能寫的規則 | 只能寫「允許」 | 「允許」和「拒絕」都能寫 |
| 規則怎麼比對 | 全部規則一起看，有一條允許就過 | 照編號由小到大，第一條符合的就決定 |
| 預設 | 進來全部拒絕，出去全部允許 | 預設的 NACL 全部允許；自己新建的全部拒絕 |
| 什麼時候用 | 平常主要靠它 | 要擋特定 IP、或整個子網路加一層保護 |

> [!warning] NACL 的回應埠
> 使用者的瀏覽器是用一個臨時埠（1024～65535）連到網站的 80。回應從 80 回到那個臨時埠，NACL 不會記得剛才的連線，所以**出站要允許 1024～65535**，不然請求進得來、回應出不去，網頁會一直轉圈圈。

## 五、公有和私有子網路，差在路由表

公有、私有不是子網路的一個開關，而是看**路由表有沒有往 IGW 的路**：

> [!note]- 點開看細節
> | | 公有子網路 | 私有子網路 |
> |---|---|---|
> | 路由表 | `10.0.0.0/16 → local`<br/>`0.0.0.0/0 → igw-xxx` | `10.0.0.0/16 → local`<br/>（要連外再加 `0.0.0.0/0 → nat-xxx`） |
> | 外面連得進來嗎 | 可以（主機還要有公有 IP） | 不行 |
> | 自己連得出去嗎 | 可以 | 透過 NAT Gateway 才可以 |
> | 放什麼 | 網站主機、負載平衡器、NAT Gateway | 後端主機、資料庫 |
>
> 我在 [[AWS 第 6 章 用 EC2 把課程網站跑起來，排除連不上和照片不見|AWS 第六章]] 第一次開 EC2 就是選到 private1，它的路由表只有 local 一條，所以外面怎麼連都逾時。

## 六、私有子網路要連外，或要連 S3

```mermaid
%%{init: {'flowchart': {'curve': 'step'}}}%%
flowchart LR
  app[私有子網路的 EC2]:::aws_network --> rt{私有路由表}:::aws_network
  rt -- "0.0.0.0/0" --> nat[NAT Gateway<br/>在公有子網路]:::aws_network --> igw[Internet Gateway]:::aws_network --> net[網際網路<br/>套件來源]:::aws_plain
  rt -- "S3 的網段清單" --> ep[VPC Endpoint<br/>閘道端點]:::aws_network --> s3[(S3<br/>在 VPC 外面)]:::aws_storage
  classDef aws_network fill:#8C4FFF,stroke:#8C4FFF,color:#ffffff
  classDef aws_plain fill:#ffffff,stroke:#232f3e,color:#16191f
  classDef aws_storage fill:#7AA116,stroke:#7AA116,color:#ffffff
```

- **NAT Gateway**：私有主機只出不進。NAT 自己要放在**公有子網路**、配一個 Elastic IP，按小時和流量收費，不用的時候要記得刪。
- **VPC Endpoint（Gateway 型）**：S3 和 DynamoDB 可以用，免費。建好後路由表會多一條「S3 的網段清單 → vpce」，比 0.0.0.0/0 更精準，所以連 S3 會優先走這條，不經過網際網路，也不經過 NAT。
- 同一台私有主機，`apt update` 走 NAT，讀 S3 走 Endpoint，是路由表幫它分開的。

## 七、還會碰到的幾個名詞

- **Elastic IP**：固定的公有 IP，主機停止再開也不會變。
- **VPC Peering**：把兩個 VPC 接起來走內網。兩邊網段不能重疊，兩邊路由表都要加往對方的路，而且不能借道（A 接 B、B 接 C，A 不會因此通到 C）。
- **VPC Flow Logs**：記錄進出網卡的連線，誰連誰、哪個埠、ACCEPT 還是 REJECT，不記封包內容。
- **CloudTrail**：記錄誰對 VPC 做了什麼設定變更。Flow Logs 看連線，CloudTrail 看操作，兩個用途不一樣。

## 本章重點

- 封包進來的順序：**IGW → 路由表 → NACL → Security Group → 主機**。
- 公有子網路＝路由表有 `0.0.0.0/0 → IGW`；主機還要有公有 IP。
- Security Group 有狀態、只能允許；NACL 無狀態、能拒絕，出站記得開 1024～65535。
- 私有主機連外靠 NAT Gateway（放公有子網路），連 S3 靠 VPC Endpoint。

下一篇 [[VPC 2 自己建一個 VPC，從規劃網段到連不上時怎麼查]] 整理實際要做的步驟和排查順序，最後有演練可以考自己。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 下一篇：[[VPC 2 自己建一個 VPC，從規劃網段到連不上時怎麼查]]
- 回到目錄：[[1 觀念筆記/4 AWS/1 VPC/index|VPC 網路]]

## 相關筆記

- [[1 觀念筆記/4 AWS/1 VPC/index|回到 VPC 網路目錄]]
- [[3-1 VLAN 與子網路切割]]：CIDR 和子網路切割的算法
- [[雲端 5 AWS 課堂白板圖解]]：第一部分 03「一個請求怎麼走進 VPC」、第二部分 01「VPC 用大樓來比喻」
- [[AWS 第 5 章 核對網站要用的 VPC 和安全群組]]：一張一張核對公有、私有路由表和安全群組
- [[雲端 6 雲端與 DevOps 全流程圖，把四篇白板圖解串成一條路]]：VPC 在整條流程裡是第 ④ 段
%% AI 管理區：結束 %%
