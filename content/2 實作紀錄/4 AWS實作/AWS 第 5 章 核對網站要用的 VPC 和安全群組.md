---
title: AWS 第 5 章 核對網站要用的 VPC 和安全群組
date: 2026-12-21
tags:
  - 實作
  - 雲端
description: "開機器之前先把網路檢查一遍：VPC 標籤、4 個子網路和路由表、公有子網路自動給公有 IP，以及安全群組只開 HTTP 80 和給 Instance Connect 的 SSH 22"
aliases:
  - "AWS實作/AWS 第五章 核對網站要用的 VPC 和安全群組"
draft: false
---

> [!abstract] 這篇在做什麼
> 開 EC2 之前，先確認事業部自己的 [[雲端 2 AWS 全景架構圖和常用服務|VPC]] 已經規劃好。這份是改好之後的核對紀錄，每一張都是「現在的狀態」。區域是雪梨 ap-southeast-2，對照講義第五章第 35～45 頁。

## 一、VPC 的標籤

在 VPC 的「標籤」分頁看到兩個標籤：

| 鍵 | 值 |
|---|---|
| Name | course-site-vpc |
| Project | course-site |

![[附件/實作/aws-ch5/01-vpc標籤.jpg]]
*圖 1　VPC 的 Name 和 Project 標籤*

## 二、資源地圖

打開「資源地圖」，一張圖就能看到整個 VPC 長怎樣：

- 子網路 4 個：兩個可用區（2a、2b）各有一個 public、一個 private。

- 路由表 4 個：有名字的都是 course-site 開頭，public 子網路共用 `course-site-rtb-public`。

- 網路連線只有 1 個：`course-site-igw`（網際網路閘道）。

![[附件/實作/aws-ch5/02-資源地圖.jpg]]
*圖 2　VPC 資源地圖*

## 三、S3 閘道端點已經拿掉

左邊選「終端節點」，清單顯示找不到終端節點。

![[附件/實作/aws-ch5/03-沒有端點.jpg]]
*圖 3　終端節點清單是空的*

## 四、公有路由表

打開 `course-site-rtb-public` 的路由，有兩條，都是作用中：

| 目的地 | 目標 | 意思 |
|---|---|---|
| 0.0.0.0/0 | 網際網路閘道 | 不是 VPC 裡面的，都往外面送 |
| 10.0.0.0/16 | local | VPC 裡面自己互通 |

有 0.0.0.0/0 指到網際網路閘道，這個子網路才算是「公有」。

![[附件/實作/aws-ch5/04-公有路由表.jpg]]
*圖 4　公有路由表的兩條路由*

## 五、兩個私有路由表

`course-site-rtb-private1-ap-southeast-2a` 和 `private2-ap-southeast-2b` 都只有一條 `10.0.0.0/16 → local`，沒有往外的路。

![[附件/實作/aws-ch5/05-private1路由.jpg]]
*圖 5　private1 只有 local*

![[附件/實作/aws-ch5/06-private2路由.jpg]]
*圖 6　private2 也只有 local*

> [!tip] 這張後來很重要
> 私有子網路沒有往外的路。我在第六章第一次開 EC2 就是選到 private1，所以網站從外面怎麼樣都連不到。

## 六、public1 會自動給公有 IP

看 `course-site-subnet-public1-ap-southeast-2a` 的詳細資訊，「自動指派公有 IPv4 地址」是「是」。之後開在這裡的機器會自動拿到一個公有 IP。

![[附件/實作/aws-ch5/07-public1自動公有ip.jpg]]
*圖 7　自動指派公有 IPv4：是*

## 七、網站的安全群組

安全群組 `course-site-web` 的入站規則有兩條：

| 類型 | 埠 | 來源 | 用途 |
|---|---|---|---|
| HTTP | 80 | 0.0.0.0/0 | 網站本來就要給所有人看 |
| SSH | 22 | pl-0e1bc5673b8a57acc | 只開給 AWS 的 Instance Connect |

![[附件/實作/aws-ch5/08-安全群組.jpg]]
*圖 8　安全群組和入站規則*

> [!warning] 描述跟講義不一樣
> 我的描述是 `course-site-web server:HTTP 80 and instance Connect`，講義第 42 頁是 `course-site web server: HTTP 80 and Instance Connect`。名稱、VPC 和規則都對，只有描述的字不一樣，不影響功能。

## 八、SSH 來源的前綴清單

點進 SSH 那條的來源，是 AWS 管理的前綴清單 `com.amazonaws.ap-southeast-2.ec2-instance-connect`，位址是 IPv4，擁有者是 AWS。

意思是 22 埠不是對全世界開，只有從主控台用 Instance Connect 連進去的才會通。

![[附件/實作/aws-ch5/09-前綴清單.jpg]]
*圖 9　Instance Connect 的前綴清單*

## 本章重點

- 開機器之前先把網路檢查一遍，不要等連不上才回頭找。
- VPC 有 2 個公有、2 個私有子網路；公有路由表有路通往 Internet Gateway，私有的沒有。
- 公有子網路要開「自動給公有 IP」，主機才連得到外面。
- 安全群組只開 HTTP 80，SSH 22 只開給 EC2 Instance Connect 的前綴清單。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[AWS 第 4 章 建 S3 儲存貯體，把課程照片放上雲端]]
- 下一篇：[[AWS 第 6 章 用 EC2 把課程網站跑起來，排除連不上和照片不見]]
- 回到目錄：[[AWS 實作紀錄總覽]]

## 相關筆記

- [[AWS 實作紀錄總覽]]
- [[AWS 第 4 章 建 S3 儲存貯體，把課程照片放上雲端]]：上一節
- [[AWS 第 6 章 用 EC2 把課程網站跑起來，排除連不上和照片不見]]：用這個 VPC 開機器
- [[3-1 VLAN 與子網路切割]]：CIDR 和子網路切割的算法
- [[雲端 2 AWS 全景架構圖和常用服務]]：VPC 在網路那段
- [[VPC 1 怎麼運作，封包從網際網路走到 EC2]]：這章核對的路由表、安全群組各在做什麼，附動畫
%% AI 管理區：結束 %%
