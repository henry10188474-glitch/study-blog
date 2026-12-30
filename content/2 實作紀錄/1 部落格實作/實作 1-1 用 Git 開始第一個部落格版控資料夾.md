---
title: 實作 1-1 用 Git 開始第一個部落格版控資料夾
date: 2026-12-16
tags:
  - 實作
  - Git
description: "把 Quartz 範本複製成自己的版控資料夾，設定 raw、wiki 不公開，安裝套件並在本機預覽"
aliases:
  - "實作 1-1 用 Git 開始第一個部落格版控資料夾"
  - "部落格實作/實作 1-1 用 Git 開始第一個部落格版控資料夾"
draft: false
---

> [!abstract] 這篇在做什麼
> 把現成的部落格範本 Quartz 複製下來，變成自己的版控資料夾，設定好 raw、wiki 不公開，再留下第一筆紀錄。做完東西都還只在自己電腦裡。

> [!info]- 實作狀況
> - 這一節是在另一個練習資料夾 C:\study-blog 照講義從頭做一次的，截圖都是當時的 PowerShell 畫面。
> - 這個練習資料夾後來刪掉了，沒有推上 GitHub；我實際在用的部落格儲存庫後來也改名成 study-blog，跟講義一樣。
> - 卡住的地方：PowerShell 執行原則擋住 npm、PowerShell 的 rm 不能加 -rf、指令打錯字（git intit）。

**流程：** 01～02 確認工具 設定簽名 ➜ 03～06 複製範本 變成自己的倉庫 ➜ 07～10 裝套件、預覽 寫第一篇 ➜ 11～14 raw、wiki 不公開清單 ➜ 15～17 add、commit 第一筆紀錄

> [!note] 先講清楚用哪個終端機
> 講義的指令是給 **PowerShell** 的，提示字前面會有 `PS`。我一開始用 Git Bash 打 `cd C:\`，結果 `\` 被當成「接下一行」，下一行的 clone 跟著被吃掉；後來又不小心開到「命令提示字元」（cmd），`Remove-Item` 也不能用。最後改用 PowerShell，指令就能照抄了。

## 一、確認工具都裝好了（動作 01）

```powershell
git --version
```

→ 顯示 Git 的版本，有版本號就是裝好了。

> [!note]- 點開看細節
> ```powershell
> node -v
> ```
>
> → 顯示 Node.js 的版本，我的是 v26.15.0。
>
> ```powershell
> npm -v
> ```
>
> → 顯示 npm 的版本，npm 是跟 Node.js 一起裝的（圖 1）。

## 二、在紀錄上簽名（動作 02）

```powershell
git config --global user.name "暱稱"
```

→ 設定名字，每一筆紀錄都會蓋上這個簽名。

> [!note]- 點開看細節
> ```powershell
> git config --global user.email "信箱"
> ```
>
> → 設定信箱。
>
> ```powershell
> git config --global core.quotepath false
> ```
>
> → 讓中文檔名正常顯示，不然會變成 \345\260\217 這種亂碼。
>
> ```powershell
> git config --global --list
> ```
>
> → 列出設定，確認三個都在。

![[附件/實作/1-1/a01.png]]
*圖 1　node、npm 的版本，和 --global --list 裡的 core.quotepath=false（這張是之前在 Git Bash 截的）*

> [!warning] 要注意信箱會公開
> commit 上的信箱，推上公開的 GitHub 後任何人都看得到。我改用 GitHub 提供的匿名信箱 `帳號@users.noreply.github.com`，不用自己的 Gmail。

## 三、複製部落格範本 Quartz（動作 03）

```powershell
cd C:\
```

→ 先到 C 槽最外層。路徑要全英文，所以不放桌面或下載。

> [!note]- 點開看細節
> ```powershell
> git clone https://github.com/jackyzha0/quartz.git study-blog
> ```
>
> → 從 GitHub 把 Quartz 複製下來，資料夾取名 study-blog。PowerShell 會把進度印成紅字，最後沒有 fatal 就是成功。
>
> ```powershell
> cd study-blog
> ```
>
> → 走進資料夾，提示字變成 PS C:\study-blog>（圖 2）。

![[附件/實作/1-1/a03.png]]
*圖 2　一開始在使用者資料夾打 cd study-blog 找不到（紅字），先 cd C:\ 再進去就成功了（紅框）*

## 四、清掉範本的舊紀錄、自動化流程，變成自己的倉庫（動作 04～06）

```powershell
Remove-Item -Recurse -Force .git
```

→ 刪掉 Quartz 作者幾千筆的舊紀錄。-Recurse 是連裡面一起刪，-Force 是隱藏的也照刪。

> [!note]- 點開看細節
> ```powershell
> git log
> ```
>
> → 出現 fatal: not a git repository，代表舊紀錄已經不在了，正常（圖 3 第一個紅框）。
>
> ```powershell
> Remove-Item -Recurse -Force .github
> ```
>
> → 刪掉作者自己用的自動化流程，不然推上 GitHub 後會在我的儲存庫亂跑。
>
> ```powershell
> Test-Path .github
> ```
>
> → 問「.github 還在嗎」，回答 False 就是刪掉了（第二個紅框）。
>
> ```powershell
> git init -b main
> ```
>
> → 把資料夾變成自己的倉庫，主線叫 main。
>
> ```powershell
> git log
> ```
>
> → 出現 does not have any commits yet，因為還沒有任何紀錄，正常（第三個紅框）。

![[附件/實作/1-1/a04.png]]
*圖 3　動作 04～07：前三個紅框是成功的結果，最下面紅框是 npm 被擋住的錯誤*

> [!note]- 點開看細節
> > [!note] 我踩過的坑
> > ①在 PowerShell 打 `rm -rf .github` 會紅字，因為 PowerShell 的 rm 是 Remove-Item 的別名，看不懂 -rf；②打成 `git intit`，Git 會提示最像的指令是 init。

## 五、安裝套件、建立內容資料夾、本機預覽（動作 07～09）

第一次打 `npm i` 出現紅字（圖 3 最下面）：「因為這個系統上已停用指令碼執行，所以無法載入 npm.ps1」。PowerShell 預設不讓電腦執行 .ps1 腳本，npm 剛好是用 npm.ps1 啟動的。

> [!note]- 點開看細節
> ```powershell
> Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
> ```
>
> → 只對自己的帳號開放：自己電腦上的腳本可以跑，網路下載的要有簽章。問「是否要變更」輸入 Y。
>
> ```powershell
> npm i
> ```
>
> → 照 package.json 的清單，把 Quartz 要用的套件下載到 node_modules，出現 added ... packages 就好了。
>
> ```powershell
> npx quartz create
> ```
>
> → 問三題：Obsidian → Empty Quartz → 網址填 henry10188474-glitch.github.io/study-blog。
>
> ```powershell
> npx quartz build --serve
> ```
>
> → 在自己電腦做出網站。終端機會一直印出 [200] /...，代表有人打開網頁它就回應（圖 4）。看完按 Ctrl + C 結束。

![[附件/實作/1-1/a09s.png]]
*圖 4　本機預覽在運作：[200] / 是首頁被打開了*

![[附件/實作/1-1/a09w.png]]
*圖 5　瀏覽器打開 http://localhost:8080，首頁是範本預設的「Welcome to Quartz」*

## 六、寫第一篇文章（動作 10）

```powershell
notepad content\我的學習部落格會怎麼運作.md
```

→ 用記事本在 content 新增第一篇，貼上講義的範例。

> [!note]- 點開看細節
> ```powershell
> ---
> title: 我的學習部落格會怎麼運作
> date: 2026-12-16
> tags: [學習筆記]
> ---
> ```
>
> → 最上面兩條 --- 夾住的叫 frontmatter：title 標題、date 日期、tags 標籤。冒號半形，後面空一格。
>
> 本機預覽還開著的時候存檔，重新整理網頁，左邊 Explorer 就多了這一篇（圖 6）。

![[附件/實作/1-1/a10.png]]
*圖 6　第一篇文章出現在本機預覽的 Explorer（紅框）*

## 七、建立 raw、wiki，寫進不公開清單（動作 11～14）

```powershell
mkdir raw
```

→ raw 放別人的原文、講義、截圖這類原始素材。

> [!note]- 點開看細節
> ```powershell
> mkdir wiki
> ```
>
> → wiki 放自己整理的概念卡。
>
> ```powershell
> ls
> ```
>
> → 確認 content、raw、wiki 三層都在。
>
> ```powershell
> notepad .gitignore
> ```
>
> → 在最後加三行：# 只留在我電腦的資料夾、raw/、wiki/。
>
> ```powershell
> echo 測試 > raw/測試不公開.md
> ```
>
> → 在 raw 放一個測試檔。
>
> ```powershell
> git status
> ```
>
> → 清單裡沒有 raw 和 wiki，就代表擋住了。
>
> > [!note] 小提醒
> > Quartz 的 .gitignore 第一行寫了 .gitignore 自己，所以這個檔不會被存進去，git status 也看不到它改過，但規則一樣有效。

## 八、存檔、留下第一筆紀錄（動作 15～17）

```powershell
git add .
```

→ 把所有沒被擋住的檔案放進存檔清單。會跳出很多 LF will be replaced by CRLF，是換行符號的提醒，可以不理。

> [!note]- 點開看細節
> ```powershell
> git status
> ```
>
> → 再看一次清單，確認裡面沒有 raw、wiki。
>
> ```powershell
> git commit -m "建立學習部落格：網站、第一篇、不公開清單"
> ```
>
> → 留下第一筆紀錄，畫面會列出一長串 create mode ...，就是這次存進去的檔案（圖 7）。
>
> ```powershell
> git log --oneline
> ```
>
> → 一筆一行，最新的在最上面。HEAD -> main 代表我現在在 main 的這一筆。
>
> ```powershell
> git status
> ```
>
> → 出現 nothing to commit, working tree clean，代表都存好了（圖 8）。

![[附件/實作/1-1/a16.png]]
*圖 7　commit 成功列出的檔案（上面紅框）；中間兩段紅字是我少打了 git，只打 log --oneline*

![[附件/實作/1-1/a17.png]]
*圖 8　第一筆紀錄 7ebf7ed，git status 顯示 working tree clean*

## 本章重點

- 講義的指令要在 PowerShell 打（提示字有 PS），Git Bash、cmd 的寫法不一樣。
- npm 被擋住是 PowerShell 的執行原則，用 Set-ExecutionPolicy -Scope CurrentUser RemoteSigned 開放自己的帳號。
- 複製範本後刪掉 .git、.github，再 git init -b main 開始自己的紀錄。
- raw、wiki 寫進 .gitignore，存之前先 git status 確認沒被帶進去。
- git 的指令前面一定要有 git，只打 log 會變成 PowerShell 不認得的指令。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 下一篇：[[實作 1-2 用 Git 追蹤一篇讀後筆記的每一次修改]]
- 回到目錄：[[部落格實作紀錄總覽]]

## 相關筆記

- [[雲端 9 Git、Docker 和 GitHub Actions 指令速查]]
- [[P01-3 Git GUI 和 Git 指令對照]]
%% AI 管理區：結束 %%
