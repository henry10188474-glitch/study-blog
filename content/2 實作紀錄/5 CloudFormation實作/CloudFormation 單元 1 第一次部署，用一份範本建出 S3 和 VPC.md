---
title: CloudFormation 單元 1 第一次部署，用一份範本建出 S3 和 VPC
date: 2026-12-24
tags:
  - 實作
  - 雲端
description: "上傳 v1_s3_vpc.yaml 建立 course-site-stack，一次建出 S3 和整套 VPC，檢查 4 筆輸出，再用 Template studio 看 10 項資源的架構圖"
aliases:
  - "CloudFormation實作/CloudFormation 單元一 第一次部署，用一份範本建出 S3 和 VPC"
draft: false
---

> [!abstract] 這篇在做什麼
> 以前建 VPC、子網路、路由表、安全群組和 S3，要在主控台一個一個點。這篇改用 CloudFormation：把要建的東西寫在一份 YAML 範本裡，上傳一次就全部建好。對照 CloudFormation 講義的單元一。

> [!info] 區域說明
> 講義是在東京區做，不過我的練習帳號用新版「專案」介面，區域固定在雪梨（ap-southeast-2），沒辦法切換。雪梨區一樣有 CloudShell、Template studio 和 IaC 產生器，所以直接在雪梨做。

## 一、範本裡寫了什麼

範本 `v1_s3_vpc.yaml` 分成三塊：

> [!note]- 點開看細節
> - **Parameters（參數）**：`ProjectName`，預設是 `course-site`，用來當資源名稱的開頭和標籤
>
> - **Resources（資源）**：要建的 10 個東西，S3 桶子、VPC、Internet Gateway、兩個子網路、路由表和路由、安全群組
>
> - **Outputs（輸出）**：建好之後要顯示的 4 個值
>
> 範本裡最常出現兩個寫法：
>
> ```yaml
> BucketName: !Sub "${ProjectName}-photos-${AWS::AccountId}"
> ```
> → `!Sub` 是把 `${ }` 裡的東西換成實際的值，桶子名稱會變成 `course-site-photos-帳號ID`，因為 S3 名稱全世界不能重複，加上帳號 ID 就不會撞名
>
> ```yaml
> VpcId: !Ref AppVPC
> ```
> → `!Ref` 是拿另一個資源的 ID，子網路要知道自己屬於哪個 VPC，就用這個把它們接起來

## 二、進入 CloudFormation，建立堆疊

一開始堆疊清單是空的（堆疊 0），按「建立堆疊」開始。

![[附件/實作/cloudformation/u1-01.jpg]]
*圖 1　CloudFormation 堆疊清單，還沒有任何堆疊（單元一 動作 1）*

> [!note] 核對
> 建立前沒有任何堆疊，等一下建出來的就是唯一一個。

## 三、上傳範本 v1_s3_vpc.yaml

準備範本選「選擇現有範本」，範本來源選「上傳範本檔案」，上傳 `v1_s3_vpc.yaml`。下一步把堆疊名稱填 `course-site-stack`，參數 `ProjectName` 維持 `course-site`。

![[附件/實作/cloudformation/u1-02.jpg]]
*圖 2　選擇「上傳範本檔案」並上傳 v1_s3_vpc.yaml（單元一 動作 2）*

> [!note] 核對
> 堆疊名稱和參數都跟講義一樣。

## 四、追蹤建立進度

17:36:55 送出後，事件分頁出現 `course-site-stack` 的 CREATE_IN_PROGRESS，代表正在一個一個建資源。等一陣子就變成 CREATE_COMPLETE。

![[附件/實作/cloudformation/u1-03.jpg]]
*圖 3　course-site-stack 狀態為 CREATE_IN_PROGRESS（單元一 動作 3）*

> [!note] 核對
> 這一步沒有另外截 CREATE_COMPLETE 的畫面，不過單元二的堆疊清單上可以看到它已經是完成的狀態。

## 五、檢查 4 筆輸出

建立完成後切到「輸出」分頁，有 4 筆：`PhotoBucketName`、`PublicSubnetId`、`VpcId`、`WebSecurityGroupId`。

![[附件/實作/cloudformation/u1-04.jpg]]
*圖 4　堆疊輸出 4 筆（單元一 動作 4）*

> [!note] 核對
> 4 筆輸出跟講義一樣。S3 名稱後面是帳號 ID，分享版已經遮蔽。

## 六、用 Template studio 看架構

在「範本」分頁按「在範本工作室中開啟」，畫布上有 10 項資源：`PhotoBucket` 在 VPC 外面，`AppVPC` 裡面有 `PublicSubnet`、`PrivateSubnet`、`PublicRouteTable`、`WebSecurityGroup`，旁邊是 `InternetGateway`、`VPCGatewayAttachment`、`PublicDefaultRoute`、`PublicSubnetRouteTableAssociation`。

![[附件/實作/cloudformation/u1-05.jpg]]
*圖 5　Template studio 畫布上的 10 項資源（單元一 動作 5）*

> [!note] 核對
> 資源數量是 10 項，跟講義的「10 項資源圖」一樣。

## 本章重點

- 用一份 YAML 就能一次把 VPC、子網路、路由、安全群組和 S3 建好，不用一個一個手動點，比較不會漏設定。

- `!Ref` 負責把資源接起來，`!Sub` 負責組名稱，看懂這兩個，範本大部分就看得懂了。

- Template studio 的圖可以拿來確認資源之間有沒有連對，比讀 YAML 直觀。

- 之後收尾要刪堆疊時，一定要看清楚是 `course-site-stack` 再刪。刪堆疊會把裡面的資源一起刪掉，暖身賽的主機就是這樣不見的。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 下一篇：[[CloudFormation 單元 2 用變更集開版本控制，再用漂移偵測抓出手動修改]]
- 回到目錄：[[2 實作紀錄/5 CloudFormation實作/index|CloudFormation 實作]]

## 相關筆記

- [[雲端 6 AWS 課堂白板圖解|AWS 課堂白板圖解・第三部分]]：02 是範本的三個區塊
- [[AWS 第 5 章 核對網站要用的 VPC 和安全群組]]：之前在主控台手動核對的 VPC，這次用範本建
- [[RDS 1-1 用 CloudFormation 備好放資料庫的雲端環境]]：同樣的做法，這次多建了主機和 IAM 角色
- [[暖身賽 R2 演練篇，主機被刪、重建、停機和灌記憶體]]：刪堆疊會把資源一起刪掉的真實例子
- [[VPC 2 自己建一個 VPC，從規劃網段到連不上時怎麼查]]：範本裡那 10 項資源，手動建要照什麼順序
%% AI 管理區：結束 %%
