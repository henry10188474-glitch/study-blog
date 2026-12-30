---
title: 實作 3-1 用 GitHub Actions 讓部落格自動建置並上線
date: 2026-12-16
tags:
  - 實作
  - CI-CD
description: "寫 deploy.yml，讓每次 push 到 main 都自動建置網站並放上 GitHub Pages"
aliases:
  - "三站筆記"
  - "部落格建置/三站筆記"
  - "1 觀念筆記/6 部落格建置/三站筆記"
  - "實作 3-1 用 GitHub Actions 讓部落格自動建置並上線"
  - "部落格實作/實作 3-1 用 GitHub Actions 讓部落格自動建置並上線"
draft: false
---

> [!abstract] 這篇在做什麼
> 前面已經會把文章 push 到 GitHub，但網站還是不會自己更新。這節是放一份「流程檔」進儲存庫，讓 GitHub 每次收到 push 就自動把筆記做成網站、放上 GitHub Pages。

> [!info]- 實作狀況
> - deploy.yml 換成課程的版本：分支用 main、用 node quartz/bootstrap-cli.mjs 建置，build → test → deploy 三站。
> - test 站一開始拿檔名比對網頁標題，遇到 frontmatter 有寫 title 的文章就失敗，後來改成先讀 title 再比對。

**流程：** 36～37 複製官方流程檔 改三個地方 ➜ 38 存成一筆 commit ➜ 39 Pages 來源 選 GitHub Actions ➜ 40～41 push 看 Actions 跑 ➜ 42～43 打開網站驗收 看懂有幾站

> [!note] 我的環境跟講義不一樣的地方
> 講義用 PowerShell、資料夾在 `C:\study-blog`；我用 Git Bash，部落格放在桌面的「網工班」，儲存庫叫 `study-blog`（儲存庫原本叫 network-notes，12/17 改名成 study-blog，跟講義一樣）。所以下面的指令我都照自己的環境改過，路徑用 `/`。

## 一、到 Quartz 官方文件複製流程檔（動作 36）

要讓 GitHub 自動做網站，要給它一份寫好步驟的流程檔。Quartz 官方已經寫好了，打開 `https://quartz.jzhao.xyz/hosting`，往下找到「GitHub Pages」，把 `.github/workflows/deploy.yml` 那一整段複製起來（圖 1）。

![[附件/實作/3-1/s36_hosting_r.png]]
*圖 1　Quartz 官方文件的 GitHub Pages 範例：上面紅框是檔名，下面紅框是要改的 v5*

## 二、把流程檔放進儲存庫，改三個地方（動作 37）

GitHub 只會去 `.github/workflows/` 這個資料夾找流程檔，放錯地方就不會動。

> [!note]- 點開看細節
> ```powershell
> mkdir -p .github/workflows
> ```
>
> → 建立 .github 底下的 workflows 資料夾。-p 是連上一層一起建，已經有的話也不會報錯（講義 PowerShell 版是 mkdir .github\workflows）。
>
> ```powershell
> notepad .github/workflows/deploy.yml
> ```
>
> → 用記事本開一個新檔，把剛剛複製的範例貼進去。
>
> 貼上之後要改三個地方：
>
> | 位置 | 官方範例寫 | 改成 |
> |---|---|---|
> | `on: push: branches:` | `- v5` | `- main` |
> | Install Quartz plugins | `npx quartz plugin install` | `node quartz/bootstrap-cli.mjs plugin install` |
> | Build Quartz | `npx quartz build` | `node quartz/bootstrap-cli.mjs build` |
>
> ```powershell
> on:
>   push:
>     branches:
>       - main
> ```
>
> → 只要有東西 push 到 main，流程就開工。範例寫 v5 是 Quartz 作者自己的分支名稱，我的主線叫 main，不改的話永遠不會觸發（圖 2）。
>
> ```powershell
> run: node quartz/bootstrap-cli.mjs plugin install
> ```
>
> → 安裝 Quartz 的外掛。
>
> ```powershell
> run: node quartz/bootstrap-cli.mjs build
> ```
>
> → 把 content 裡的筆記建置成網頁，放進 public 資料夾（圖 3）。
>
> > [!note] 為什麼不用 npx quartz
> > 在 Windows 存檔時，quartz 這個啟動檔會失去「可以執行」的標記，第一次推剛好會過，之後 Actions 就會紅叉，紀錄寫 `quartz: Permission denied`。直接用 node 跑同一個檔，就不需要那個標記。

![[附件/實作/3-1/s37_branch_r.png]]
*圖 2　我的 deploy.yml：第 7～8 行分支改成 main*

![[附件/實作/3-1/s37_node_r.png]]
*圖 3　第 38～43 行：npm ci 安裝套件，兩行 npx quartz 都改成 node quartz/bootstrap-cli.mjs*

## 三、把流程檔存成獨立的一筆（動作 38）

```powershell
git add .github/workflows/deploy.yml
```

→ 只把流程檔放進存檔清單。一件事一筆，以後想撤回自動部署，也不會連文章一起撤掉。

> [!note]- 點開看細節
> ```powershell
> git commit -m "加上自動部署"
> ```
>
> → 存成一筆紀錄。
>
> ```powershell
> git log --oneline
> ```
>
> → 確認最上面多了「加上自動部署」這一筆。

## 四、開啟 GitHub Pages（動作 39）

流程檔會把網站做出來，但 GitHub 還不知道網站要由流程檔來發布，要自己去設定：

> [!note]- 點開看細節
> 1. GitHub 儲存庫頁 → 上面的 **Settings**。
> 2. 左邊選 **Pages**。
> 3. Build and deployment 的 **Source** 選 **GitHub Actions**，下面的卡片都不用按（圖 4）。

![[附件/實作/3-1/s39_pages_r.png]]
*圖 4　Settings → Pages：Source 選 GitHub Actions，上面顯示網站網址*

## 五、推送，第一次觸發流程（動作 40）

```powershell
git push
```

→ 這次推上去的紀錄裡有流程檔，GitHub 一收到 push 到 main，就照著流程檔開工。

> [!note]- 點開看細節
> ```
> To https://github.com/henry10188474-glitch/study-blog
>    dfc5df5..a0a628b  main -> main
> ```
>
> → 看到 main -> main 就是推上去了（這是我推三站筆記那次的畫面）。

## 六、看網站在雲端被做出來（動作 41）

到 GitHub 儲存庫頁 → **Actions**，點最上面那一筆。中間的圖會看到每一站，跑完會變成綠色勾勾（圖 5）。

![[附件/實作/3-1/s41_run_r.png]]
*圖 5　Actions 的執行紀錄：左邊和中間紅框是每一站，全部綠勾代表成功*

> [!note]- 點開看細節
> > [!note] 我的流程是三站
> > 講義 3-1 只有 build、deploy 兩站。我的流程檔已經先加了 4-1 才會教的 test 站，所以是 build → test → deploy 三站。

## 七、打開網站驗收（動作 42）

瀏覽器打開 `https://henry10188474-glitch.github.io/study-blog/`，確認：首頁打得開、左邊看得到文章、點文章不會 404（圖 6）。

![[附件/實作/3-1/s42_home_r.png]]
*圖 6　部落格首頁：紅框是已經發布的文章*

> [!note]- 點開看細節
> > [!note] 我踩過的坑
> > 網址一定要帶 `/study-blog/`。一開始 `quartz.config.yaml` 沒設 `baseUrl`，點文章全部 404，要寫成 `baseUrl: henry10188474-glitch.github.io/study-blog` 才正常。

## 八、打開流程檔，看有哪幾站（動作 43）

```powershell
notepad .github/workflows/deploy.yml
```

→ 只看不改，關掉時選「不要儲存」。

> [!note]- 點開看細節
> | 站 | 什麼時候跑 | 做什麼 |
> |---|---|---|
> | build | 一收到 push 就跑 | npm ci 裝套件 → 裝外掛 → 建置網頁 → 打包成 artifact |
> | test | build 成功才跑（needs: build） | 檢查首頁和每篇文章的網頁都有產生 |
> | deploy | test 成功才跑（needs: test） | 把打包好的網頁放上 GitHub Pages |
>
> 出事的時候，先看是哪一站紅叉，就知道去哪裡找原因：build 紅叉是網頁做不出來，deploy 紅叉是放不上 Pages。

## 本章重點

- 流程檔一定要放在 `.github/workflows/`，GitHub 才找得到。
- 官方範例要改三個地方：分支 v5 → main、兩行 npx quartz → node quartz/bootstrap-cli.mjs。
- Settings → Pages 的 Source 要選 GitHub Actions。
- needs 決定順序：前一站沒過，後面就不會跑，網站也不會被換成壞掉的版本。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[實作 2-1 把本機的部落格版控資料夾推上 GitHub 遠端儲存庫]]
- 下一篇：[[實作 3-2 從 GitHub Actions 紀錄找出網站沒有更新的原因]]
- 回到目錄：[[部落格實作紀錄總覽]]

## 相關筆記

- [[雲端 3 DevOps 簡單介紹]]
- [[雲端 4 DevOps 課堂白板圖解]]
- [[雲端 5 AWS 課堂白板圖解]]
%% AI 管理區：結束 %%
