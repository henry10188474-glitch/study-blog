---
title: RDS 8-1 留最終快照，把收費的資源清乾淨
date: 2026-12-30
tags:
  - 實作
  - 雲端/RDS
description: "照順序刪掉複本、資料庫、政策、群組和堆疊，先留最終快照，最後檢查資料庫、快照、備份、主機和磁碟都是 0（動作 1～5）"
draft: false
---

> [!abstract] 這篇在做什麼
> 專案結束了，要先留一份備份，再把會收費的東西照順序刪掉。順序不對的話，會刪到一半卡住。對照 Amazon RDS 講義的 8-1。

## 一、這篇的流程

```mermaid
%%{init: {'flowchart': {'curve': 'step'}}}%%
flowchart TB
  a["① 刪唯讀複本"]:::aws_database --> b["② 刪主要資料庫<br/>先留最終快照 cxcxc-reviews-final"]:::aws_database
  b --> c["③ 移除自己加的<br/>IAM 政策、子網路群組、安全群組"]:::aws_security
  c --> d["④ 刪 CloudFormation 堆疊<br/>主機、網路、角色一起刪"]:::aws_mgmt
  d --> e["⑤ 不需要的快照和範本也刪掉"]:::aws_plain
  e --> f["檢查：全部都是 0"]:::aws_plain
  classDef aws_database fill:#3B48CC,stroke:#3B48CC,color:#ffffff
  classDef aws_mgmt fill:#E7157B,stroke:#E7157B,color:#ffffff
  classDef aws_plain fill:#ffffff,stroke:#232f3e,color:#16191f
  classDef aws_security fill:#DD344C,stroke:#DD344C,color:#ffffff
```

## 二、先刪複本（動作 1）

從後面加上去的開始刪。選 cxcxc-reviews-db-replica，按「動作」選「刪除」（圖 1），輸入「刪除我」（圖 2）。複本的資料跟主要資料庫一樣，所以不用另外留。

![[附件/實作/rds/8-1-01.jpg]]
*圖 1　先選複本*

![[附件/實作/rds/8-1-02.jpg]]
*圖 2　輸入「刪除我」*

## 三、留最終快照，再刪資料庫（動作 2）

等複本消失，cxcxc-reviews-db 是「可用」，再刪它。留著「建立最後的快照」，名稱填 cxcxc-reviews-final，取消「保留自動備份」（圖 3）。

![[附件/實作/rds/8-1-03.jpg]]
*圖 3　留最終快照，取消自動備份*

大約 5 分鐘刪完，到「快照」頁確認 cxcxc-reviews-final 有做好（圖 4）。以後要查舊評論，可以從這份還原。

![[附件/實作/rds/8-1-04.jpg]]
*圖 4　最終快照做好了*

## 四、拿掉自己加的權限和群組（動作 3）

堆疊只會刪掉它自己建的東西，後來自己加的要先拿掉。先到 IAM 主機的角色，移除 ConnectReviewsDb，要輸入政策名稱（圖 5）。

![[附件/實作/rds/8-1-05.jpg]]
*圖 5　移除 ConnectReviewsDb*

到 RDS 的「子網路群組」，刪掉 cxcxc-rds-subnets（圖 6）。

![[附件/實作/rds/8-1-06.jpg]]
*圖 6　刪除子網路群組*

到 VPC 的「安全群組」，刪掉 cxcxc-rds-sg（圖 7）。

![[附件/實作/rds/8-1-07.jpg]]
*圖 7　刪除安全群組*

## 五、刪掉整個堆疊（動作 4）

到 CloudFormation 選 cxcxc-rds-lab，按「刪除堆疊」，輸入堆疊名稱（圖 8）。大約 1 分鐘就刪完，主機、網路和角色都一起刪掉了。清單剩下的 course-site-stack 是之前課程的，不要動（圖 9）。

![[附件/實作/rds/8-1-08.jpg]]
*圖 8　輸入堆疊名稱再刪除*

![[附件/實作/rds/8-1-09.jpg]]
*圖 9　cxcxc-rds-lab 已經不見了*

## 六、檢查還有沒有東西在收費（動作 5）

這次只是練習，所以最終快照也刪掉，放著也會收費（圖 10）。

![[附件/實作/rds/8-1-10.jpg]]
*圖 10　不需要的快照也刪掉*

到 S3 的 cf-templates 儲存貯體，只刪自己上傳的 cxcxc-rds-lab.yaml。我上傳過兩次，所以有兩份，其他檔案不要動（圖 11）。

![[附件/實作/rds/8-1-11.jpg]]
*圖 11　只刪自己上傳的範本*

一項一項檢查，結果在下面的表。「自動備份」的「保留」分頁是 0（圖 12），EC2 執行中的執行個體是 0（圖 13）。

![[附件/實作/rds/8-1-12.jpg]]
*圖 12　保留的備份是 0*

![[附件/實作/rds/8-1-13.jpg]]
*圖 13　執行中的執行個體是 0*

EC2 的磁碟區還有 1 個，是之前課程的 course-site-web，那台目前是停止的。這次的 cxcxc-app-host 已經終止，過一陣子會自己從清單消失（圖 14）。

![[附件/實作/rds/8-1-14.jpg]]
*圖 14　這次的主機已經終止*

| 檢查項目 | 結果 |
|---|---|
| RDS 資料庫 | 0 |
| RDS 快照（手動、系統） | 0 |
| 保留的自動備份 | 0 |
| Secrets Manager 的機密 | 0 |
| 執行中的主機、彈性 IP | 0 |
| 堆疊 cxcxc-rds-lab | 已刪除 |

## 本章重點

- 刪資料庫之前先留最終快照，確認做好了再往下刪。

- 後來自己加的東西要先刪，再刪堆疊，才不會卡住。

- 快照和磁碟放著也會收費，不是只有開著的主機才要錢。

- 刪之前要看清楚名稱，帳號裡原本就有的東西不要動到。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[RDS 7-1 用唯讀複本分擔看評論的流量]]
- 回到目錄：[[2 實作紀錄/6 資料庫/RDS實作/index|RDS 實作]]

## 相關筆記

- [[AWS 第 10 章 收尾清理，把課程資源刪乾淨]]：另一個課程的清理
- [[RDS 1-1 用 CloudFormation 備好放資料庫的雲端環境]]：刪掉的堆疊是在這裡建的
%% AI 管理區：結束 %%
