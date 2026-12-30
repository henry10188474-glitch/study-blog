---
title: AWS 第 6 章 用 EC2 把課程網站跑起來，排除連不上和照片不見
date: 2026-12-21
tags:
  - 實作
  - 雲端
description: "建 IAM 角色讓 EC2 讀 S3，用 User Data 開機自動裝好網站；第一次選到私有子網路連不上，重開在公有子網路後，又從日誌找到同步指令被斷行，修好後照片才出現"
aliases:
  - "AWS實作/AWS 第六章 用 EC2 把課程網站跑起來，排除連不上和照片不見"
draft: false
---

> [!abstract] 這篇在做什麼
> 把課程網站放到 [[雲端 2 AWS 全景架構圖和常用服務|EC2]] 上，讓外面的人用瀏覽器打得開，而且課堂照片要從 S3 同步過來。這章我卡了兩次，後半段是排查紀錄。對照講義第六章。

## 一、建 IAM 角色，讓 EC2 可以讀 S3

照片在 S3 是私有的，EC2 要有權限才能拿。做法是給 EC2 一個角色，不是把金鑰放到機器上。

> [!note]- 點開看細節
> 1. 到 IAM 的「角色」，按建立角色。
>
> 2. 可信實體選「AWS 服務」，服務和使用案例都選 EC2。
>
> 3. 權限選 AWS 受管的 `AmazonS3ReadOnlyAccess`，只能讀、不能改。
>
> 4. 角色名字取 `course-site-role`，確認信任政策是允許 EC2 來扮演這個角色。

![[附件/實作/aws-ch6/01-iam角色清單.jpg]]
*圖 1　IAM 角色清單，按建立角色*

![[附件/實作/aws-ch6/02-信任實體ec2.jpg]]
*圖 2　可信實體選 AWS 服務、EC2*

![[附件/實作/aws-ch6/03-s3唯讀政策.jpg]]
*圖 3　勾 AmazonS3ReadOnlyAccess*

![[附件/實作/aws-ch6/04-角色名稱.jpg]]
*圖 4　角色名稱和信任政策*

![[附件/實作/aws-ch6/05-角色建好.jpg]]
*圖 5　course-site-role 建好了*

## 二、第一次開 EC2（失敗）

1. AMI 選 Amazon Linux 2023（x86），類型選 t3.micro。

> [!note]- 點開看細節
> 2. 網路選 course-site-vpc，子網路我選到了 **private1**。
>
> 3. 進階詳細資訊的 IAM 執行個體設定檔選 `course-site-role`。
>
> 4. User Data 貼上講義的啟動腳本：裝 Docker 和 Git、下載課程網站、從 S3 同步照片。

![[附件/實作/aws-ch6/06-第一次ami與類型.jpg]]
*圖 6　Amazon Linux 2023、t3.micro*

![[附件/實作/aws-ch6/07-選到private1.jpg]]
*圖 7　子網路選到 private1（問題在這）*

![[附件/實作/aws-ch6/08-iam設定檔.jpg]]
*圖 8　IAM 設定檔選 course-site-role*

![[附件/實作/aws-ch6/09-user-data.jpg]]
*圖 9　貼上啟動腳本*

啟動成功，執行個體也在跑，但摘要上看得到它還是在 private1。

![[附件/實作/aws-ch6/10-啟動成功.jpg]]
*圖 10　啟動成功*

![[附件/實作/aws-ch6/11-還在private1.jpg]]
*圖 11　摘要顯示在 private1*

> [!note]- 點開看細節
> > [!failure] 為什麼選到 private1 就連不到
> > 就算「自動分配公有 IP」有開，private1 的路由表只有 `10.0.0.0/16 → local`，沒有往網際網路閘道的路（[[AWS 第 5 章 核對網站要用的 VPC 和安全群組]] 第五節）。封包回不去，瀏覽器就連不上。
>
> 所以我把這台終止掉，重開一台。

![[附件/實作/aws-ch6/12-舊主機終止.jpg]]
*圖 12　舊的那台已終止*

## 三、第二次開 EC2（開在公有子網路）

1. 名稱和標籤：`Name = course-site-web`、`Project = course-site`。

> [!note]- 點開看細節
> 2. 一樣是 Amazon Linux 2023（x86）和 t3.micro。
>
> 3. 子網路改選 **public1**，自動分配公有 IP 啟用，安全群組選現有的 `course-site-web`。
>
> 4. IAM 設定檔一樣選 `course-site-role`。
>
> 5. User Data 貼一樣的啟動腳本。

![[附件/實作/aws-ch6/13-名稱與標籤.jpg]]
*圖 13　Name 和 Project 標籤*

![[附件/實作/aws-ch6/14-第二次ami與類型.jpg]]
*圖 14　AMI 和類型*

![[附件/實作/aws-ch6/15-改選public1.jpg]]
*圖 15　改選 public1、用 course-site-web 安全群組*

![[附件/實作/aws-ch6/16-iam設定檔.jpg]]
*圖 16　一樣掛 course-site-role*

![[附件/實作/aws-ch6/17-user-data.jpg]]
*圖 17　啟動腳本（後來發現這裡貼壞了）*

新主機啟動了，摘要上：正在運行、有公有 IPv4、在 public1、有掛 course-site-role。

![[附件/實作/aws-ch6/18-新主機啟動.jpg]]
*圖 18　新主機啟動成功*

![[附件/實作/aws-ch6/19-新主機摘要.jpg]]
*圖 19　新主機摘要*

## 四、排查一：網站打不開

一開始用瀏覽器開，出現 `ERR_CONNECTION_TIMED_OUT`。

![[附件/實作/aws-ch6/20-連線逾時.jpg]]
*圖 20　連線逾時*

> [!note]- 點開看細節
> 我照這個順序查：
>
> 1. **機器在哪個子網路**：已經是 public1，有公有 IPv4。如果還是逾時，下一步就是看公有子網路的路由表，和安全群組有沒有開 HTTP 80。這次安全群組沒有改。
>
> 2. **網站本身有沒有起來**：看 EC2 的系統日誌，Git 和 Docker 有裝好、網站映像檔有建好、容器是用 80:80 啟動的。
>
> 3. **網址打對**：改用明確的 `http://` 加公有 IP 和頁面路徑，頁面就出來了。
>
> ```text
> http://<EC2 公有 IPv4>/aws-saa.html
> ```
>
> > [!note] 老實說
> > 從這些紀錄沒辦法確定那次逾時是哪一個原因造成的。我能確定的是：改用 `http://` 加完整路徑之後，頁面就打得開了。

## 五、排查二：網站開了，照片沒出來

課程頁有了，可是「課堂照片」那邊是破圖。回去看系統日誌，有兩個錯誤：

> [!note]- 點開看細節
> - AWS CLI 說 `--output` 這個參數少了值。
>
> - `ut: command not found`。
>
> 用 EC2 Instance Connect 連進去，打開 `/usr/local/bin/sync-photos.sh`，發現 `--output text` 被拆成兩行：第一行最後是 `--outp`，下一行才是 `ut text`。是我從 PDF 複製貼上的時候被斷行了，跟 [[AWS 第 3 章 在 Codespaces 檢查工程師交來的課程網站]] 的 git log 寫的是同一個問題。
>
> 修正的步驟：
>
> 1. 先備份原本的腳本。
>
> 2. 把 `--outp` 和 `ut text` 接回同一行。
>
> 3. 用 `bash -n` 檢查語法，沒有錯才換上去。
>
> 4. 重新跑一次同步，再確認兩張照片都在：
>
> ```bash
> sudo /usr/local/bin/sync-photos.sh
> ls -lh /srv/course-site-photos/aws-saa/class-{01,02}.jpg
> ```

## 六、驗證通過

重新整理 AWS 課程頁，「課堂照片」兩張都正常顯示了。左邊是課程宣傳圖，右邊是教室照片（細節打了馬賽克）。

![[附件/實作/aws-ch6/21-照片出現.jpg]]
*圖 21　兩張照片都出來了*

> [!warning] 只修到這一台
> 我修的是這台機器上的腳本。以後再開新的 EC2，User Data 要貼沒有斷行的版本，不然會再壞一次。

## 本章重點

- 公有、私有子網路差在路由表有沒有往網際網路閘道的路，不是差在有沒有公有 IP。

- 給 EC2 權限用 IAM 角色，機器上不用放任何金鑰。

- 開機腳本有沒有跑成功，看 EC2 的系統日誌最快。

- 從 PDF 複製長指令很容易被斷行，貼上之後要看一下。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[AWS 第 5 章 核對網站要用的 VPC 和安全群組]]
- 下一篇：[[AWS 第 7 章 用 SNS 和 CloudWatch 警報，網站出事第一個知道]]
- 回到目錄：[[AWS 實作紀錄總覽]]

## 相關筆記

- [[AWS 實作紀錄總覽]]
- [[AWS 第 4 章 建 S3 儲存貯體，把課程照片放上雲端]]：照片的來源
- [[AWS 第 5 章 核對網站要用的 VPC 和安全群組]]：public1、private1 的路由表和安全群組
- [[AWS 第 3 章 在 Codespaces 檢查工程師交來的課程網站]]：git log 早就提到斷行的問題
- [[雲端 2 AWS 全景架構圖和常用服務]]：EC2、IAM 那段
- [[AWS 第 7 章 用 SNS 和 CloudWatch 警報，網站出事第一個知道]]：下一章
- [[VPC 2 自己建一個 VPC，從規劃網段到連不上時怎麼查]]：連不上時一關一關查的完整順序
%% AI 管理區：結束 %%
