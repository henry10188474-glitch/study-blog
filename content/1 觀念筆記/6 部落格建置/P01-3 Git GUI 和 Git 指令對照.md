---
title: P01-3 Git GUI 和 Git 指令對照
date: 2026-12-14
tags:
  - Git
  - 部落格
description: "第一次架部落格的過程：同一個步驟用 Git GUI 按按鈕和打指令各怎麼做"
aliases:
  - "P01-3 Git GUI 和 Git 指令對照"
  - "部落格建置/P01-3 Git GUI 和 Git 指令對照"
draft: false
---

> [!abstract] 這篇在整理什麼
> 第一次上傳部落格是用 Git GUI 按按鈕完成的，後來改成打指令。其實兩種做的事一模一樣，Git GUI 的每個按鈕背後都是一行 git 指令，這篇把它們放在一起對照。

> [!note] 截圖是 12/14 拍的
> 當時的儲存庫叫 network-notes，現在改名成 study-blog。

## 一、先準備好 Obsidian 和 GitHub

1. Obsidian 左下角點儲存庫名稱，選「管理儲存庫」➜「開啟資料夾作為儲存庫」，選桌面的「網工班」資料夾（圖 1）。

> [!note]- 點開看細節
> 2. 到「設定 ➜ 模板」，把模板資料夾設成 `content/templates`（圖 2），之後新文章可以直接套用範本。
>
> 3. 在 GitHub 按右上角「+」➜「New repository」，選 Public，不要勾 README。免費帳號的 GitHub Pages 需要公開的儲存庫。

![[附件/實作/P01/Obsidian檔案結構.png]]
*圖 1　Obsidian 開啟「網工班」資料夾後的檔案結構*

![[附件/實作/P01/模板資料夾.png]]
*圖 2　模板資料夾設定成 content/templates*

![[附件/實作/P01/建立好的儲存庫.png]]
*圖 3　上傳完成後的儲存庫*

## 二、八個步驟對照表

| 步驟 | Git GUI 怎麼按 | 指令怎麼打 |
|---|---|---|
| 1. 變成 Git 資料夾 | Create New Repository | `git init` |
| 2. 設定自己是誰 | Edit ➜ Options | `git config user.name`、`user.email` |
| 3. 選要上傳的檔案 | Stage Changed | `git add .` |
| 4. 存一個版本 | 填 Commit Message ➜ Commit | `git commit -m "說明"` |
| 5. 分支改名 | Branch ➜ Rename | `git branch -M main` |
| 6. 設定遠端 | Remote ➜ Add | `git remote add origin 網址` |
| 7. 上傳 | Push | `git push -u origin main` |
| 8. 拉回新版本 | Remote ➜ Fetch from，再 Merge ➜ Local Merge | `git pull origin main` |

## 三、一步一步看

### 1. 把資料夾變成 Git 資料夾

GUI：選「Create New Repository」，Directory 填資料夾路徑，按 Create（圖 4）。

```powershell
git init
```

→ 讓 Git 開始管理這個資料夾，會多出一個隱藏的 `.git`。每個資料夾只要做一次。

![[附件/實作/P01/GUI-建立儲存庫.png]]
*圖 4　Create New Repository，路徑選網工班資料夾*

### 2. 設定自己是誰

GUI：第一次 commit 跳出「Please tell me who you are」，到 Edit ➜ Options 填帳號名稱和信箱（圖 5）。信箱用 GitHub 的隱藏信箱，真正的 email 不會公開。

> [!note]- 點開看細節
> ```powershell
> git config user.name "帳號"
> git config user.email "帳號@users.noreply.github.com"
> ```
>
> → 設定 commit 上的作者名字和信箱。加上 `--global` 的話，整台電腦都用這個設定。

![[附件/實作/P01/GUI-使用者設定.png]]
*圖 5　在 Options 設定 User Name 和 Email*

### 3. 選要上傳的檔案

GUI：按「Stage Changed」，問要不要加入 21 個新檔案，按「是」（圖 6）。跳出「LF will be replaced by CRLF」是換行符號的警告，按 Continue 就好。

> [!note]- 點開看細節
> ```powershell
> git add .
> git status
> ```
>
> → `git add .` 把所有改過的檔案放進暫存區；`git status` 看哪些改過、哪些已經 add，就是 Git GUI 左邊那兩格。

![[附件/實作/P01/GUI-StageChanged.png]]
*圖 6　Stage Changed，把 21 個檔案加入暫存區*

### 4. 存一個版本

GUI：Commit Message 打「第一次上傳」，按 Commit，狀態列出現 Created commit 就成功（圖 7）。

```powershell
git commit -m "第一次上傳"
```

→ 把暫存區存成一個版本。這一步還只在自己電腦。

![[附件/實作/P01/GUI-commit.png]]
*圖 7　狀態列顯示 Created commit 05d1e16d*

### 5. 把分支改名成 main

GUI：預設分支叫 master，但自動發布是看 main，所以用 Branch ➜ Rename 改名（圖 8）。

```powershell
git branch -M main
```

→ 把目前分支改名成 main。沒改的話推上去的是 master，網站不會自動更新。

![[附件/實作/P01/GUI-改名分支.png]]
*圖 8　把 master 改名為 main*

### 6. 告訴 Git 要傳到哪裡

GUI：Remote ➜ Add，Name 填 origin，Location 填儲存庫網址（圖 9）。

> [!note]- 點開看細節
> ```powershell
> git remote add origin https://github.com/帳號/儲存庫.git
> git remote -v
> ```
>
> → 幫 GitHub 儲存庫取代號 origin，只要設定一次。`git remote -v` 用來確認 origin 指向哪個網址。

![[附件/實作/P01/GUI-加遠端.png]]
*圖 9　新增遠端 origin*

### 7. 上傳

GUI：按 Push，第一次會跳出 GitHub 登入授權視窗，看到綠色 Success 就成功（圖 10）。

```powershell
git push -u origin main
```

→ 把本地 main 上傳到 origin。`-u` 是記住對應關係，之後只打 `git push` 就好。

![[附件/實作/P01/GUI-push.png]]
*圖 10　push 成功，main 分支上傳到 origin*

### 8. 拉回 GitHub 上的新版本

deploy.yml 是在 GitHub 網頁上加的，GitHub 比電腦多一個版本，直接 push 會被拒絕。

> [!note]- 點開看細節
> GUI 要做兩步：Remote ➜ Fetch from ➜ origin（圖 11），再 Merge ➜ Local Merge 選 origin/main（圖 12）。
>
> ```powershell
> git pull origin main
> ```
>
> → 一行就等於 fetch + merge。只想先看看、還不想合併時，才分開打 `git fetch` 和 `git merge origin/main`。

![[附件/實作/P01/GUI-fetch.png]]
*圖 11　fetch 成功，抓到 GitHub 上新的 commit*

![[附件/實作/P01/GUI-merge.png]]
*圖 12　Local Merge 成功，deploy.yml 也下載到電腦了*

最後到儲存庫的 Settings ➜ Pages，把 Source 改成 GitHub Actions，上面會顯示網站網址（圖 13）。

![[附件/實作/P01/Pages設定.png]]
*圖 13　Pages 的 Source 設成 GitHub Actions*

## 四、兩種方式比一比

| | Git GUI | 指令 |
|---|---|---|
| 好上手嗎 | 按鈕看得到，剛開始比較不怕按錯 | 要記指令，一開始要查 |
| 速度 | 要點好幾個選單和視窗 | 熟了以後打四行就好 |
| 看得懂在做什麼嗎 | 按鈕把指令藏起來 | 每一行在做什麼很清楚 |
| 出錯的時候 | 跳出視窗，有時候看不出原因 | 錯誤訊息印在畫面上，可以複製去查 |
| 中文顯示 | 預設編碼 cp950，中文檔案內容會變亂碼 | 正常 |
| 在伺服器上 | 通常沒有圖形介面，用不了 | 到哪台電腦都一樣能用 |

我的結論：兩種做的事一模一樣，差在「誰幫我打指令」。之後到雲端主機、Linux 伺服器上都沒有圖形介面，只能打指令，所以上課要學的是指令。Git GUI 拿來對照、幫自己看懂每一步就好。

## 五、實作時遇到的問題

| 問題 | 原因 | 怎麼解決 |
|---|---|---|
| Obsidian 開成另一個新的儲存庫 | 選到「建立新的儲存庫」 | 改用「開啟資料夾作為儲存庫」，把多出來的資料夾刪掉 |
| commit 出現 Please tell me who you are | 還沒設定 user.name、user.email | Edit ➜ Options 填好 |
| LF will be replaced by CRLF | Windows 和 Linux 換行符號不同 | 只是警告，按 Continue |
| 分支是 master 不是 main | Git GUI 預設用 master | Branch ➜ Rename 改成 main |
| You are in the middle of a change | Obsidian 自動排版了標籤表，有沒 commit 的修改 | 先 commit 那個修改，再 merge |
| `.github` 資料夾建不起來 | Obsidian 不能建立「.」開頭的資料夾 | 直接在 GitHub 網頁新增 deploy.yml |

## 本章重點

- 同一個步驟可以在 Git GUI 按按鈕，也可以打指令，兩種做的事一模一樣。
- 差別在誰幫我打指令：GUI 適合剛開始看得懂流程，指令適合熟了之後比較快。
- 先把 Obsidian 的儲存庫和 GitHub 準備好，再照八個步驟對照著做。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[P01-2 交給 AI 建好部落格、發出第一篇]]
- 下一篇：[[三站筆記]]
- 回到目錄：[[1 觀念筆記/6 部落格建置/index|部落格建置]]

## 相關筆記

- [[雲端 9 Git、Docker 和 GitHub Actions 指令速查]]
- [[實作 1-1 用 Git 開始第一個部落格版控資料夾]]
- [[實作 1-2 用 Git 追蹤一篇讀後筆記的每一次修改]]
%% AI 管理區：結束 %%
