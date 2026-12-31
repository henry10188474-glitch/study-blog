---
title: RDS 1-2 開一座外人連不進來的資料庫
date: 2026-12-30
tags:
  - 實作
  - 雲端/RDS
description: "建安全群組和子網路群組，在私有子網路開一台 RDS PostgreSQL 18.7，密碼交給 Secrets Manager；從自己的主機連得到、從 CloudShell 連不到（動作 1～10）"
aliases:
  - "資料庫/RDS實作/RDS 1-2 開一座外人連不進來的資料庫"
draft: false
---

> [!abstract] 這篇在做什麼
> 1-1 把環境準備好了，這次把資料庫建起來。資料庫放在私有子網路，只有 `cxcxc-app-host` 這台主機可以連，外面連不進來。最後從裡面、外面各測一次，證明真的是這樣。對照 Amazon RDS 講義的 1-2。

## 一、這篇的流程

```mermaid
%%{init: {'flowchart': {'curve': 'step'}}}%%
flowchart TB
  a["① 安全群組 cxcxc-rds-sg<br/>只讓主機的安全群組連 5432"]:::aws_security --> b["② 子網路群組 cxcxc-rds-subnets<br/>兩個私有子網路（2a、2b）"]:::aws_network
  b --> c["③～⑦ 建立 RDS<br/>PostgreSQL 18.7、db.t4g.micro、不公開"]:::aws_database
  c --> d[("⑧ cxcxc-reviews-db<br/>狀態：可用")]:::aws_plain
  d --> e["⑨ 從 cxcxc-app-host 測<br/>accepting connections"]:::aws_plain
  d --> f["⑩ 從 CloudShell 測<br/>no response"]:::aws_bad
  classDef aws_bad fill:#fdf3f1,stroke:#d91515,color:#a4101d,stroke-dasharray:4 3
  classDef aws_database fill:#3B48CC,stroke:#3B48CC,color:#ffffff
  classDef aws_network fill:#8C4FFF,stroke:#8C4FFF,color:#ffffff
  classDef aws_plain fill:#ffffff,stroke:#232f3e,color:#16191f
  classDef aws_security fill:#DD344C,stroke:#DD344C,color:#ffffff
```

## 二、先決定誰能連進來（動作 1）

到 VPC 的「安全群組」按「建立安全群組」，名稱 `cxcxc-rds-sg`，VPC 選 `cxcxc-rds-vpc`（圖 1）。

![[附件/實作/rds/1-2-01.jpg]]
*圖 1　安全群組的名稱和 VPC*

傳入規則類型選 PostgreSQL，連接埠自動變成 5432。**來源不是填 IP，是選主機的安全群組 `cxcxc-app-sg`**（圖 2），這樣只有掛著這個群組的主機可以連。

![[附件/實作/rds/1-2-02.jpg]]
*圖 2　只讓主機的安全群組連 5432*

> [!tip] 來源填安全群組的好處
> 主機重開或換一台，IP 會變；但只要它掛著 `cxcxc-app-sg`，規則就不用改。

## 三、決定放在哪裡（動作 2）

到 RDS 的「子網路群組」，按「建立資料庫子網路群組」（圖 3）。名稱 `cxcxc-rds-subnets`，VPC 一樣選 `cxcxc-rds-vpc`（圖 4）。

![[附件/實作/rds/1-2-03.jpg]]
*圖 3　建立資料庫子網路群組*

![[附件/實作/rds/1-2-04.jpg]]
*圖 4　子網路群組的名稱和 VPC*

可用區域選 2a、2b，子網路選 private1、private2（圖 5）。public1 是對外的，不要選到。

![[附件/實作/rds/1-2-05.jpg]]
*圖 5　兩個私有子網路，分別在 2a 和 2b*

## 四、選對資料庫和版本（動作 3）

到「資料庫」按「建立資料庫」，選「完整組態」（圖 6）。

![[附件/實作/rds/1-2-06.jpg]]
*圖 6　選完整組態*

> [!warning] 引擎預設是 Aurora
> 要自己改成 PostgreSQL（圖 7）。

![[附件/實作/rds/1-2-07.jpg]]
*圖 7　引擎選 PostgreSQL*

部署選「單一可用區域」，只有一台，比較省錢，但是沒有備援（圖 8）。版本選 PostgreSQL 18.7，跟評論的備份檔同一版，之後才搬得順（圖 9）。

![[附件/實作/rds/1-2-08.jpg]]
*圖 8　單一可用區域，一個執行個體*

![[附件/實作/rds/1-2-09.jpg]]
*圖 9　版本 18.7，識別符 cxcxc-reviews-db*

## 五、取名字，密碼交給 AWS 保管（動作 4）

資料庫執行個體識別符填 `cxcxc-reviews-db`（圖 9 下面那一格）。使用者名稱維持 `postgres`，密碼選「以 AWS Secrets Manager 管理」，就不用自己記密碼，也不會寫在任何檔案裡（圖 10）。這一項會另外收費。

![[附件/實作/rds/1-2-10.jpg]]
*圖 10　密碼交給 Secrets Manager 管理*

## 六、規格選小的，關掉自動加大（動作 5）

類型選 `db.t4g.micro`，儲存改成 gp3、20 GiB（圖 11）。

![[附件/實作/rds/1-2-11.jpg]]
*圖 11　儲存選 gp3、20 GiB（這時自動擴展還沒取消）*

「啟用儲存自動擴展」預設是勾選的，要取消（圖 12）。沒取消的話，資料一多磁碟會自己加大，費用也跟著變多。

![[附件/實作/rds/1-2-12.jpg]]
*圖 12　取消啟用儲存自動擴展*

## 七、放進外面連不到的地方（動作 6）
> [!note]- 點開看細節
> > [!bug] VPC 預設選錯
> > 圖 13 是還沒改之前的畫面，VPC 預設選到之前 AWS 實作的 `course-site-vpc`，要改成 `cxcxc-rds-vpc`。**資料庫建好之後 VPC 就不能改了**，選錯只能砍掉重建。

![[附件/實作/rds/1-2-13.jpg]]
*圖 13　還沒改之前的 VPC；公開存取選「否」*

子網路群組用 `cxcxc-rds-subnets`，公開存取選「否」，安全群組只留 `cxcxc-rds-sg`（圖 14）。

![[附件/實作/rds/1-2-14.jpg]]
*圖 14　安全群組只留 cxcxc-rds-sg*

## 八、最後幾項，按下建立（動作 7）

監控選「標準」，監控資料保留 7 天，不另外收費（圖 15）。打開「其他組態」，初始資料庫名稱填 `reviews`，沒填的話 RDS 不會幫你建資料庫（圖 16）。

![[附件/實作/rds/1-2-15.jpg]]
*圖 15　監控選標準，保留 7 天*

![[附件/實作/rds/1-2-16.jpg]]
*圖 16　初始資料庫名稱 reviews*

備份保留期間是 1 天（圖 17），免費方案最多就 1 天，選 7 天會被擋。

![[附件/實作/rds/1-2-17.jpg]]
*圖 17　備份保留 1 天（建好後在「修改」頁面確認）*

> [!note] 兩個「保留天數」不一樣
> 監控保留 7 天是「看圖表的資料留多久」；備份保留 1 天是「可以還原到多久以前」。

最後拉到最下面，按「建立資料庫」。

## 九、等它可用，拿到連線位址（動作 8）

狀態變成「可用」，類別是 db.t4g.micro（圖 18）。

![[附件/實作/rds/1-2-18.jpg]]
*圖 18　資料庫的狀態是可用*

往下看「連線與安全性」：端點就是資料庫的位址，連接埠 5432；VPC 是 `cxcxc-rds-vpc`，可公開存取是「否」（圖 19）。

![[附件/實作/rds/1-2-19.jpg]]
*圖 19　端點、VPC 和公開存取*

## 十、從自己的主機連，要連得到（動作 9）

連進 `cxcxc-app-host`：

> [!note]- 點開看細節
> ```bash
> getent hosts 端點
> pg_isready -h 端點 -p 5432
> ```
>
> - `getent hosts`：查端點對應到哪個 IP，得到 `10.20.11.103`，是自己 VPC 裡的私有 IP。
>
> - `pg_isready`：只問資料庫「準備好了嗎」，不用帳號密碼。回 `accepting connections` 就是連得到。

![[附件/實作/rds/1-2-20.jpg]]
*圖 20　從主機測試，連得到*

## 十一、從外面連，要連不到（動作 10）

換成在 CloudShell 跑同一個 `pg_isready`，結果是 `no response`（圖 21）。CloudShell 不在這個 VPC 裡，所以連不到，**這是對的結果**。

![[附件/實作/rds/1-2-21.jpg]]
*圖 21　從 CloudShell 測試，連不到*

## 本章重點

- 安全群組的來源可以填另一個安全群組，主機的 IP 換了也不用改規則。

- 預設選項要一個一個看，像 Aurora、自動擴展和 VPC，沒注意就會選錯或多花錢。

- 監控保留和備份保留是兩個設定，監控是 7 天，備份是 1 天。

- 連不到不一定是壞掉，這次就是故意不讓外面連進來，所以要「連得到」和「連不到」兩邊都測。

- 資料庫和主機都會計費，不繼續做的話要記得清掉。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[RDS 1-1 用 CloudFormation 備好放資料庫的雲端環境]]
- 下一篇：[[RDS 2-1 管理密碼交給 Secrets Manager，不再到處傳]]
- 回到目錄：[[2 實作紀錄/6 資料庫/RDS實作/index|RDS 實作]]

## 相關筆記

- [[資料庫 2 自己架 PostgreSQL 和 RDS 的差異]]：自己架是用 compose 網路擋，RDS 是用私有子網路加安全群組擋
- [[PostgreSQL 2-1 用 pgAdmin 確認連線，交出別人連得上的資訊]]：自己架那邊的「確認連線」
- [[AWS 第 5 章 核對網站要用的 VPC 和安全群組]]：安全群組和子網路的基本觀念
- [[VPC 1 怎麼運作，封包從網際網路走到 EC2]]：動畫情境 ④「外人想直接連資料庫」就是這篇的架構
%% AI 管理區：結束 %%
