---
title: AWS 第 3 章 在 Codespaces 檢查工程師交來的課程網站
date: 2026-12-21
tags:
  - 實作
  - 雲端
description: "上雲之前先驗貨：看 course-site 的 Dockerfile 和 courses.json、用 git log 確認版本，在 Codespaces 建映像檔跑起來，看完把 Codespace 刪掉"
aliases:
  - "AWS實作/AWS 第三章 在 Codespaces 檢查工程師交來的課程網站"
draft: false
---

> [!abstract] 這篇在做什麼
> 工程師把課程網站交過來了，放上 AWS 之前，先在 GitHub Codespaces 自己跑一次，確認網站真的能動。對照講義第三章第 16～25 頁。

## 一、打開課程儲存庫

到 GitHub 的 course-site 儲存庫，先看 main 分支有哪些檔案：aws、nginx、site 三個資料夾，還有 Dockerfile 和 README.md。

接著按綠色的 Code → Codespaces → Create codespace on main，開一個雲端的開發環境。

![[附件/實作/aws-ch3/01-course-site儲存庫.jpg]]
*圖 1　course-site 儲存庫的檔案清單*

> [!note] 這次沒截到
> Codespaces 的建立選單這次沒有截圖。

## 二、看 Dockerfile

點左邊的 Dockerfile，只有 5 行：

> [!note]- 點開看細節
> ```dockerfile
> FROM nginx:stable-alpine
> COPY nginx/default.conf /etc/nginx/conf.d/default.conf
> COPY site/ /usr/share/nginx/html/
> EXPOSE 80
> CMD ["nginx", "-g", "daemon off;"]
> ```
>
> - `FROM`：用 nginx 的 alpine 版當底，比較小。
>
> - 兩行 `COPY`：把 nginx 設定檔和 site 裡的網頁複製進去。
>
> - `EXPOSE 80`：容器裡的網站開在 80 埠。

![[附件/實作/aws-ch3/02-dockerfile.jpg]]
*圖 2　Dockerfile*

## 三、看課程資料檔 courses.json

依序點 site → data → courses.json。裡面有 AWS 和 GCP 兩門課，每門課有：

> [!note]- 點開看細節
> - `sessions`：開課梯次、時間、上課方式。
>
> - `reviews`：學員評價。
>
> - `photos`：課堂照片的路徑，例如 `photos/aws-saa/class-01.jpg`。這兩張照片之後會放到 S3。

![[附件/實作/aws-ch3/03-courses.json.jpg]]
*圖 3　courses.json，紅框是梯次和評價*

## 四、用 git log 看最新版本

在 Codespaces 的終端機打：

```bash
git log
```

最上面那筆就是最新的提交，可以看到作者、日期和說明。看完按 `q` 離開。

![[附件/實作/aws-ch3/04-git-log.jpg]]
*圖 4　git log，最新一筆在 main 上*

> [!note]- 點開看細節
> > [!tip] 這裡有個伏筆
> > 第二筆提交的說明有寫到：長的 list-buckets 那行指令被貼上時斷成 `--outp` 和 `ut text`，照片同步就失敗了。後來我在 [[AWS 第 6 章 用 EC2 把課程網站跑起來，排除連不上和照片不見]] 真的遇到一模一樣的問題。

## 五、建置映像檔

在專案根目錄執行：

> [!note]- 點開看細節
> ```bash
> docker build -t coures-site .
> ```
>
> 最後的 `.` 是「用目前這個資料夾」的意思。畫面會跑過載入 Dockerfile、下載 nginx、複製設定和網頁這幾步。

![[附件/實作/aws-ch3/05-docker-build.jpg]]
*圖 5　docker build*

> [!warning] 標籤打錯了
> 講義是 `course-site`，我打成 `coures-site`。下一步 run 的時候也用同一個名字，所以還是跑得起來，只是名字錯了。截圖也沒截到最後的 FINISHED，不過下一步容器有成功啟動。

## 六、啟動容器

```bash
docker run --rm -p 8080:80 coures-site
```

- `-p 8080:80`：Codespaces 的 8080 埠對到容器的 80 埠。

- `--rm`：停掉之後自動把容器刪掉，不會留垃圾。

看到 `start worker processes` 就代表 nginx 起來了。

![[附件/實作/aws-ch3/06-docker-run.jpg]]
*圖 6　nginx 啟動*

## 七、在瀏覽器看課程列表

到 Codespaces 的 Ports 分頁，按 8080 那一列的地球圖示打開預覽。網頁出現 AWS 和 GCP 兩個課程入口就對了。

![[附件/實作/aws-ch3/07-課程列表.jpg]]
*圖 7　課程列表*

## 八、停止容器

回到跑 Docker 的終端機按 `Ctrl+C`。nginx 收到 SIGINT 之後結束，工作程序的結束碼是 0，然後回到命令提示字元。

![[附件/實作/aws-ch3/08-ctrlc停止.jpg]]
*圖 8　Ctrl+C 停掉容器*

## 九、刪掉這次的 Codespace

驗完就沒用了，留著會一直吃 GitHub 的免費額度。到 GitHub 的 Codespaces 清單，先確認這個環境顯示 No changes（沒有沒存的修改），再按「⋯」→ Delete，在視窗裡按 Delete 確認。

![[附件/實作/aws-ch3/09-刪除codespace.jpg]]
*圖 9　確認是 No changes 再刪*

上面出現 deleted 的通知，清單裡也沒有這次的環境了。

![[附件/實作/aws-ch3/10-已刪除.jpg]]
*圖 10　Codespace 已刪除*

## 本章重點

- 上雲之前先驗貨：看 Dockerfile、課程資料檔和 git log 確認是最新版本。
- 在 Codespaces 建映像檔、啟動容器，從瀏覽器打開課程列表確認正常。
- 驗完記得停掉容器、刪掉 Codespace，不然會一直吃免費額度。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[AWS 第 2 章 邀請團隊成員，跟工程師共用同一個專案]]
- 下一篇：[[AWS 第 4 章 建 S3 儲存貯體，把課程照片放上雲端]]
- 回到目錄：[[AWS 實作紀錄總覽]]

## 相關筆記

- [[AWS 實作紀錄總覽]]
- [[AWS 第 2 章 邀請團隊成員，跟工程師共用同一個專案]]：上一節
- [[AWS 第 4 章 建 S3 儲存貯體，把課程照片放上雲端]]：下一節
- [[容器 3-1 查看 Dockerfile 並建置映像檔]]：之前練過 Dockerfile 和 build
- [[容器 1-2 啟動、停止並重啟 nginx 網站]]：之前練過 docker run -p
%% AI 管理區：結束 %%
