---
title: 實作 2-1 把本機的部落格版控資料夾推上 GitHub 遠端儲存庫
date: 2026-12-16
tags:
  - 實作
  - Git
description: "在 GitHub 開儲存庫、設定 origin，把本機的版本 push 上去，再用 pull 拿回網頁上的修改"
aliases:
  - "實作 2-1 把本機的部落格版控資料夾推上 GitHub 遠端儲存庫"
  - "部落格實作/實作 2-1 把本機的部落格版控資料夾推上 GitHub 遠端儲存庫"
draft: false
---

> [!abstract] 這篇在做什麼
> 在 GitHub 開一個遠端儲存庫，把電腦裡的紀錄推上去；也練習反過來：在 GitHub 網頁上改了東西，要怎麼拉回電腦。

> [!info]- 實作狀況
> - 部落格一開始就已經推上 GitHub，動作 29～35（開遠端、連 origin、push、pull）等於早就做完了。
> - 這篇是照講義把流程整理一遍，標「範例」的輸出是示意。

**流程：** 29～30 開遠端儲存庫 登記成 origin ➜ 31～32 push -u 上 GitHub 確認 ➜ 33 在網頁上 直接修改 ➜ 34～35 fetch 問一下 pull 拉回來

我的電腦（本機）

網工班資料夾：寫筆記、commit

push ↓　　↑ pull

GitHub（遠端 origin）

study-blog 儲存庫

## 一、在 GitHub 開一個空的遠端儲存庫（動作 29）

1. 登入 GitHub → 右上角 **＋** → **New repository**。
2. 名稱填 `study-blog`（儲存庫原本叫 network-notes，12/17 改名成 study-blog，跟講義一樣），選 **Public**。
3. 其他都不要勾，README 也不要，要一個空的儲存庫 → **Create repository**。

> [!note] 為什麼要空的
> 如果勾了 README，GitHub 上就先有一筆紀錄，電腦裡的紀錄推上去會跟它對不起來，要先 pull 合併才推得上去。

## 二、讓電腦知道遠端儲存庫在哪（動作 30）

```powershell
git remote -v
```

→ 看目前登記了哪些遠端。剛開始是空的。

> [!note]- 點開看細節
> ```powershell
> git remote add origin https://github.com/henry10188474-glitch/study-blog.git
> ```
>
> → 把 GitHub 儲存庫的網址登記成 origin，之後打 origin 就代表這個網址。
>
> ```powershell
> git remote -v
> ```
>
> → 再看一次，會出現 origin 的 fetch 和 push 兩行。
>
> > [!note] 如果已經有 origin
> > 改打 `git remote set-url origin 網址`，把舊網址換掉。講義用 Quartz 範本建站時，還會看到一個 upstream，那是範本原本的家，不用管它，我們只推 origin。

## 三、把紀錄推上遠端（動作 31）

```powershell
git push -u origin main
```

→ 把電腦的 main 推到 origin。-u 是「綁定」：以後這條 main 就固定跟 origin/main 配對，直接打 git push、git pull 就好。第一次會跳出瀏覽器要我登入 GitHub。

我第一次是用 Git GUI 推的，Git GUI 沒有幫我加 -u，所以後來在 Git Bash 打 `git push` 就出錯了（圖 1）：

![[附件/實作/2-1/u31_noup_r.png]]
*圖 1　沒有綁定時打 git push：main 沒有上游分支，Git 建議加 --set-upstream*

> [!note]- 點開看細節
> ```powershell
> git branch -u origin/main
> ```
>
> → 補上綁定，效果跟 push -u 一樣，只要做一次。之後 git pull、git push 都不用再寫 origin main（圖 5 第一個紅框）。

## 四、在 GitHub 上確認推上去的內容（動作 32）

推完要親眼確認兩件事：雲端真的有紀錄嗎？raw 和 wiki 有沒有不小心跟著上去？

![[附件/實作/2-1/r32_repo_r.png]]
*圖 2　儲存庫首頁的檔案列表：紅框裡沒有 raw 和 wiki，代表 .gitignore 有擋住*

![[附件/實作/2-1/r32_commits_r.png]]
*圖 3　Commits 頁：每一筆紀錄的說明、作者和時間都在雲端了*

## 五、在 GitHub 網頁上直接修改（動作 33）

在學校或手機上發現錯字，可以直接在 GitHub 網頁改：打開檔案 → 右上角**鉛筆** → 修改 → **Commit changes**。這樣雲端就會比電腦多一筆。

![[附件/實作/2-1/r33_diff_r.png]]
*圖 4　我在 GitHub 網頁上改 quartz.config.yaml，紅框是新加的 baseUrl（綠色 + 是加的，紅色 - 是刪的）*

> [!note]- 點開看細節
> > [!note] 我實際遇到的
> > 部落格點文章都 404，原因是 quartz.config.yaml 少了 baseUrl。我直接在 GitHub 網頁上補了這一行，所以雲端多了一筆「Update quartz.config.yaml」，電腦裡的還是舊的。

## 六、先問遠端有沒有新紀錄（動作 34）

```powershell
git fetch
```

→ 去雲端看看有沒有新紀錄，只下載紀錄，不動我的檔案。

> [!note]- 點開看細節
> ```powershell
> git status
> ```
>
> → fetch 之後才準：
>
> ```
> Your branch is behind 'origin/main' by 1 commit
> ```
>
> → 意思是雲端比我多一筆，下一步把它拉下來。

> [!warning] 一定要先 fetch
> 電腦不會自己去問雲端。沒 fetch 之前，git status 只會拿電腦記得的舊消息比，就算雲端多了一筆，它也說 up to date。

## 七、把遠端的修改拉回本機（動作 35）

```powershell
git pull
```

→ 把雲端的新紀錄拿回電腦，合併進我的 main。等於 git fetch + git merge。

```powershell
git log --oneline -1
```

→ 看最新一筆，應該就是在網頁上改的那一筆。

![[附件/實作/2-1/u35_pull_r.png]]
*圖 5　我實際打的指令：第一個紅框是補綁定，第二個是 pull 拉下雲端的新版本（ab874c5..b46d2f4），第三個是 push 成功（main -> main）*

> [!note]- 點開看細節
> > [!note] pull 時雙方都有新紀錄
> > 圖 5 那次，雲端多了一筆（DevOps 改版），我電腦也多了一筆（VPN 筆記），所以 pull 會出現 `Merge made by the 'ort' strategy`，Git 自動把兩邊合在一起，多一筆合併紀錄，再 push 就成功了。如果沒先 pull 就 push，GitHub 會拒絕。

## 本章重點

- 遠端儲存庫要開空的；用 git remote add origin 網址 登記。
- 第一次推用 git push -u origin main，-u 綁定之後就只要打 git push、git pull。
- 推完上 GitHub 確認：紀錄都在，raw、wiki 沒有被推上去。
- 在網頁上改過東西，回電腦先 git fetch + git status 看落後幾筆，再 git pull。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[實作 1-2 用 Git 追蹤一篇讀後筆記的每一次修改]]
- 下一篇：[[實作 3-1 用 GitHub Actions 讓部落格自動建置並上線]]
- 回到目錄：[[部落格實作紀錄總覽]]

## 相關筆記

- [[雲端 8 Git、Docker 和 GitHub Actions 指令速查]]
- [[P01-3 Git GUI 和 Git 指令對照]]
%% AI 管理區：結束 %%
