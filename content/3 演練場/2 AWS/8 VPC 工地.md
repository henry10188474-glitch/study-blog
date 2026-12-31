---
title: 8 VPC 工地
date: 2026-12-31
tags:
  - 演練場
  - 雲端/AWS
description: "👷 工地上有一個空的 VPC，你要把 Internet Gateway、NAT Gateway、路由表、Security Group、端點放到對的位置，再按「執行」看封包走不走得通，卡住的地方會亮紅色。四關需求：網站連得到、私有主機出得去、資料庫只給網站連、讀 S3 不走網際網路，每關都有預算。"
draft: false
aliases:
  - "3 小遊戲/2 AWS/8 VPC 工地"
---

> [!abstract] 這個遊戲在玩什麼
> 👷 工地上有一個空的 VPC，你要把 Internet Gateway、NAT Gateway、路由表、Security Group、端點放到對的位置，再按「執行」看封包走不走得通，卡住的地方會亮紅色。四關需求：網站連得到、私有主機出得去、資料庫只給網站連、讀 S3 不走網際網路，每關都有預算。

> [!tip] 還沒看過觀念的話，先讀 [[VPC 2 自己建一個 VPC，從規劃網段到連不上時怎麼查]]

<iframe src="../../static/animations/vpc-game.html" width="100%" height="760" style="border:0;border-radius:8px" loading="lazy" title="VPC 工地"></iframe>

答錯的題目會記在這台瀏覽器裡，下次玩會先出。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一個：[[7 權限配給員]]
- 下一個：[[9 警報調校師]]
- 回到目錄：[[3 演練場/2 AWS/index|AWS]]

## 相關筆記

- [[VPC 2 自己建一個 VPC，從規劃網段到連不上時怎麼查]]：這個遊戲考的觀念
%% AI 管理區：結束 %%
