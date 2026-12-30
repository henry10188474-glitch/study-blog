---
title: 實作 5-1 用 branch 和 PR 安全地修改自己的部落格
date: 2026-12-16
tags:
  - 實作
  - Git
description: "改東西先開 branch，用 PR 檢查差異再合併，main 一直保持可以上線的狀態"
aliases:
  - "實作 5-1 用 branch 和 PR 安全地修改自己的部落格"
  - "部落格實作/實作 5-1 用 branch 和 PR 安全地修改自己的部落格"
draft: false
---

> [!abstract] 這篇在做什麼
> main 一推上去網站就會更新，所以寫到一半的東西不能直接放在 main。先開一條自己的 branch 寫「關於我」，推上 GitHub 發 PR，自己看過差異再合併，最後把用完的 branch 收掉。

> [!info]- 實作狀況
> - 動作 61～71 都做完了，PR#1「新增：關於我」已經合併，網站上有「關於我」。
> - 終端機截圖是在雲端的同一個儲存庫副本跑的；網頁部分是在 GitHub 上操作。
> - 網頁合併會用帳號的 Gmail 當作者，所以改用指令合併，保持用 noreply 信箱。

**流程：** 61～65 開 branch 寫、存、切換 ➜ 66～68 推上遠端 發 PR、審查 ➜ 69 合併 網站更新 ➜ 70～71 同步本機 刪掉 branch

> [!note] 說明
> 這節的指令是在雲端的同一個儲存庫副本執行的，終端機截圖的提示字是 `henry@雲端 ~/network-notes`（儲存庫當時的名字，現在叫 study-blog），指令跟在自己電腦 PowerShell 打的一樣。網頁部分是在 GitHub 上操作的截圖。

## 一、先看動畫：整個流程一次看完

第一個情境是這篇的流程（開 branch → commit → push → PR → 合併），第二個情境是下一節 6-2 會遇到的合併衝突。

<iframe src="../../static/animations/git-flow.html" width="100%" height="600" style="border:0;border-radius:8px" loading="lazy" title="Git 分支、PR 和合併衝突互動動畫"></iframe>

## 二、開一條自己的 branch（動作 61）

```powershell
git switch -c update-about
```

→ switch 是切換分支，-c 是先建立再切過去。名字用英文。

```powershell
git branch
```

→ 列出所有分支，前面有 * 的是我現在站的那一條（圖 1）。

![[附件/實作/5-1/61-開一條branch.png]]
*圖 1　建立 update-about 並切過去，* 移到 update-about*

## 三、寫「關於我」初稿（動作 62）

```powershell
notepad .\content\關於我.md
```

→ frontmatter 一樣要有 title 和 date，4-1 加的 test 站會檢查（圖 2）。

> [!warning]
> **我卡住的地方：**我第一次是複製貼上的，結果 `---` 變成 `\---`、`[介紹]` 變成 `\[介紹]`，每行中間還多了空行。test 站只檢查有沒有 title: 和 date: 這兩行，所以不會擋，但網頁上會把 frontmatter 當成內文印出來。frontmatter 一定要自己打，不要從有格式的畫面複製。

![[附件/實作/5-1/62-寫關於我初稿.png]]
*圖 2　正確的內容，第一行是乾淨的 ---*

## 四、在 branch 上存一筆（動作 63）

```powershell
git add content/關於我.md
git commit -m "新增：關於我"
```

→ 中括號裡寫的是 update-about，代表這筆只存在這條 branch 上（圖 3）。

> [!note]- 點開看細節
> ```powershell
> git log --oneline --graph --all -3
> ```
>
> → HEAD 和 update-about 在新的那一筆，main 和 origin/main 還留在上一筆（圖 4）。

![[附件/實作/5-1/63-在branch上存一筆.png]]
*圖 3　commit 存在 update-about 上*

![[附件/實作/5-1/63b-看線長什麼樣子.png]]
*圖 4　update-about 比 main 多一筆*

## 五、切回 main 確認沒有受影響（動作 64）

```powershell
git switch main
ls content
```

→ main 的 content 裡沒有關於我.md，正式版完全沒被動到（圖 5）。

![[附件/實作/5-1/64-切回main確認沒受影響.png]]
*圖 5　在 main 上看不到關於我.md*

## 六、切回 update-about（動作 65）

```powershell
git switch update-about
ls content
```

→ 切回來，關於我.md 又出現了（圖 6）。同一個資料夾，換 branch 就換成那條線的內容。

![[附件/實作/5-1/65-切回update-about.png]]
*圖 6　回到 update-about，關於我.md 回來了*

## 七、把 branch 推上遠端（動作 66）

```powershell
git push -u origin update-about
```

→ 第一次推這條線要加 -u，讓本機的 update-about 記住要對應 GitHub 上的 update-about，之後直接 git push 就好（圖 7）。

![[附件/實作/5-1/66-把branch推上遠端.png]]
*圖 7　GitHub 上多了 update-about；git branch -vv 顯示它對應 origin/update-about*

## 八、發 PR，申請合進 main（動作 67）

推上去之後，倉庫首頁出現黃色提示（圖 8），點 Compare & pull request，填標題和說明（圖 9），再按 Create pull request，PR#1 就建好了（圖 10）。

![[附件/實作/5-1/67a-出現黃色提示.jpg]]
*圖 8　update-about had recent pushes，旁邊是 Compare & pull request*

![[附件/實作/5-1/67b-填PR標題和說明.jpg]]
*圖 9　base 是 main、compare 是 update-about，顯示 Able to merge*

![[附件/實作/5-1/67c-PR建立完成.jpg]]
*圖 10　PR#1 狀態是 Open，要把 1 筆 commit 合進 main*

## 九、自己審查修改的差異（動作 68）

合進 main 就會上線，所以合之前點 Files changed 一行一行看。這次只新增 1 個檔案、8 行，frontmatter 格式正確（圖 11）。

![[附件/實作/5-1/68-審查Files-changed.jpg]]
*圖 11　Files changed 裡綠色 + 的就是這次新增的內容*

## 十、合併 PR，刪掉遠端 branch（動作 69）

PR 頁面顯示 No conflicts with base branch，可以直接合併（圖 12）。

![[附件/實作/5-1/69a-沒有衝突可以合併.jpg]]
*圖 12　沒有衝突，可以按 Merge pull request*

> [!warning]
> **要注意的地方：**按下 Merge pull request 之後，確認畫面寫著 `This commit will be authored by （自己的 Gmail）`，在網頁上合併會把私人信箱寫進公開的紀錄。所以這次按 Cancel，改用指令合併，作者用的是 GitHub 的 noreply 信箱（圖 13）。推上去之後 GitHub 一樣會把 PR 標成 Merged（圖 14）。想在網頁直接合併的話，可以先到 GitHub 的 Settings → Emails 打開「Keep my email addresses private」。

> [!note]- 點開看細節
> ```powershell
> git switch main
> git merge --no-ff update-about -m "Merge pull request #1 from henry10188474-glitch/update-about"
> ```
>
> → --no-ff 是一定要留下一筆「合併」紀錄，跟網頁按 Merge 的效果一樣。
>
> ```powershell
> git push origin main
> ```

![[附件/實作/5-1/69b-合併PR.png]]
*圖 13　用指令合併並推上 main*

![[附件/實作/5-1/69c-PR已合併.jpg]]
*圖 14　PR#1 變成紫色的 Merged*

接著按 Delete branch，GitHub 上的 update-about 就刪掉了（圖 15）。合併等於在 main 多一筆紀錄，Actions 自動跑了三站，網站更新（圖 16）。

![[附件/實作/5-1/69d-刪掉遠端branch.jpg]]
*圖 15　deleted the update-about branch*

![[附件/實作/5-1/69e-合併後網站自動更新.jpg]]
*圖 16　合併後 build、test、deploy 全綠*

## 十一、回到 main，拉下最新版本（動作 70）

```powershell
git switch main
git pull
```

→ 合併如果是在 GitHub 上做的，電腦的 main 還不知道，要 pull 下來。這次是在本機合併的，所以顯示 Already up to date（圖 17）。

![[附件/實作/5-1/70-回到main拉下最新.png]]
*圖 17　main 已經是最新*

## 十二、刪掉用完的 branch（動作 71）

```powershell
git branch -d update-about
```

→ 刪掉電腦上的 update-about。-d 只會刪已經合併過的 branch，比較安全。

> [!note]- 點開看細節
> ```powershell
> git fetch --prune
> ```
>
> → 請 Git 把 GitHub 上已經刪掉的 branch 紀錄也清掉。
>
> ```powershell
> git log --oneline --graph -5
> ```
>
> → 可以看到線從 e2b15cd 分出去，在 7437dbe 合回來（圖 18）。

![[附件/實作/5-1/71-刪掉用完的branch.png]]
*圖 18　branch 刪掉了，但分出去又合回來的紀錄還留在 main 裡*

## 十三、小遊戲：用 branch 安全地改文章

👩‍💻 你是小組部落格的組長：示範一次 PR、翻牌做指令小抄，再幫組員解決各種求救。

<iframe src="../../static/animations/git-game.html" width="100%" height="460" style="border:0;border-radius:8px" loading="lazy" title="Git 分支和 PR 小遊戲"></iframe>

## 本章重點

- 改東西先開 branch，main 和網站完全不受影響，寫壞了也只壞在自己的 branch。
- 同一個資料夾，git switch 換 branch，看到的檔案就跟著換。
- 第一次推新 branch 要 git push -u origin 名字。
- PR 是合併前的檢查站：先看 Files changed，確認沒問題再合併。
- 網頁合併會用帳號的 email 當作者，不想公開私人信箱要先設定 Keep my email addresses private。
- branch 用完就刪：遠端在 PR 頁按 Delete branch，本機用 git branch -d 加 git fetch --prune。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[實作 4-1 在部署流程加上 test，擋下格式錯誤的文章]]
- 下一篇：[[實作 5-2 不小心推出敏感檔案時的補救]]
- 回到目錄：[[部落格實作紀錄總覽]]

## 相關筆記

- [[雲端 9 Git、Docker 和 GitHub Actions 指令速查]]
- [[P01-3 Git GUI 和 Git 指令對照]]
%% AI 管理區：結束 %%
