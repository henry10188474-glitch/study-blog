---
title: 實作 1-2 用 Git 追蹤一篇讀後筆記的每一次修改
date: 2026-12-16
tags:
  - 實作
  - Git
description: "寫一篇讀後筆記，練習存之前用 git diff 看改了哪裡、一件事存一筆，以及撤回存錯的那一筆"
aliases:
  - "實作 1-2 用 Git 追蹤一篇讀後筆記的每一次修改"
  - "部落格實作/實作 1-2 用 Git 追蹤一篇讀後筆記的每一次修改"
draft: false
---

> [!abstract] 這篇在做什麼
> 寫一篇讀後筆記，練習三件事：存之前用 `git diff` 看改了哪裡、一件事存成一筆、存錯了用 `git revert` 撤回，而且舊紀錄還留著。這節的紀錄都還只在自己電腦裡。

> [!info]- 實作狀況
> - 這個部落格早就在用 Git 了，所以這篇是照講義把「追蹤修改」的指令整理一遍。
> - 裡面標「範例」的輸出是示意，不是這個儲存庫真的跑出來的結果。

**流程：** 18～20 raw 放原文 content 寫筆記 wiki 做概念卡 ➜ 21～22 看 status 只存筆記 ➜ 23～24 改標籤 diff 後存一筆 ➜ 25～26 故意存錯 show 看錯在哪 ➜ 27～28 revert 撤回 舊紀錄還在

> [!note] 說明
> 這節的練習我還沒有在自己的部落格上實際做過，下面的指令已經照我的環境（Git Bash、文章放 `content/文章/`）改好，畫面裡的輸出是「範例」，等我做完再換成自己的截圖。

## 一、三層各放什麼（動作 18～20）

| 動作 | 放哪裡 | 放什麼 | 會上傳嗎 |
|---|---|---|---|
| 18 | `raw/` | 剪存的原文〈雲端證照該考哪張？〉 | 不會，被 .gitignore 擋住 |
| 19 | `content/文章/` | 自己寫的讀後筆記〈SAA和ACE差在哪〉 | **會**，這篇要放上網站 |
| 20 | `wiki/` | 概念卡「AWS SAA」、「Google Cloud ACE」 | 不會，被 .gitignore 擋住 |

> [!note]- 點開看細節
> 原文是別人的作品，不能出現在網站上；自己的心得才可以公開。我的 raw 裡現在放的是網路概論的講義 PPT，wiki 裡是 VLAN、AWS 這些概念卡，用法一樣。
>
> 讀後筆記的 frontmatter：
>
> ```powershell
> ---
> title: SAA 和 ACE 差在哪：我的讀後筆記
> date: 2026-12-16
> tags: [證照, AWS, GoogleCloud]
> draft: false
> ---
> ```
>
> → 冒號是半形，冒號後面空一格；日期用半形數字。我的部落格要多一行 draft: false 才會上網站。
>
> ```powershell
> 延伸閱讀：[[P01-1 一篇文章怎麼變成學習部落格]]
> ```
>
> → 雙中括號是 Obsidian 的連結寫法，Quartz 也看得懂，會變成可以點的連結。

## 二、存之前先看 Git 看到了什麼，只存讀後筆記（動作 21～22）

```powershell
git status
```

→ 這次動了 raw、content、wiki 三個地方，但清單裡應該只看得到讀後筆記，raw 和 wiki 不會出現。

```
Untracked files:
        content/文章/SAA和ACE差在哪.md
```

→ （範例）只有這一個，代表 raw 和 wiki 都有擋住。

```powershell
git add "content/文章/SAA和ACE差在哪.md"
```

→ 指定檔名，只把讀後筆記放進存檔清單。檔名有中文，用雙引號包起來比較保險。

```powershell
git commit -m "新增：SAA 和 ACE 差在哪"
```

→ 存成一筆。

## 三、修改標籤，比對改了哪裡（動作 23～24）

把標籤「證照」改成「雲端證照」，改完要確定只動到標籤，沒有手滑改到別的地方。

> [!note]- 點開看細節
> ```powershell
> git diff
> ```
>
> → 比對「現在的檔案」和「上一次存的版本」差在哪。
>
> ```
> -tags: [證照, AWS, GoogleCloud]
> +tags: [雲端證照, AWS, GoogleCloud]
> ```
>
> → （範例）前面是 - 的是舊的、+ 的是新的。只有這兩行，代表只改了標籤。畫面最下面出現 (END) 或冒號時，按 q 離開。
>
> ```powershell
> git commit -am "修正標籤：雲端證照"
> ```
>
> → -a 是把「已經在追蹤的檔案」改過的部分直接放進存檔清單，-m 寫說明，等於 add + commit 一次做完。新檔案不會被 -a 加進去。
>
> ```powershell
> git log --oneline
> ```
>
> → 會看到「新增」和「修正標籤」是兩筆，以後想退回標籤，也不會連文章一起退掉。
>
> > [!note] 我要注意的
> > -a 會把所有改過的已追蹤檔案都帶進去。我的 `.obsidian/app.json` 常常被 Obsidian 自動改到，用 -am 之前要先 git status 看一下，不想帶的就改用 git add 指定檔名。

## 四、故意存一筆錯的，撤回前先確認錯在哪（動作 25～26）

```powershell
notepad "content/文章/SAA和ACE差在哪.md"
```

→ 在文章最後加一行「測試用，等一下拿掉」，存檔關掉。

> [!note]- 點開看細節
> ```powershell
> git commit -am "測試：加一行"
> ```
>
> → 故意存成一筆錯的。
>
> ```powershell
> git log --oneline -3
> ```
>
> → 只看最新 3 筆，最上面就是錯的那一筆。
>
> ```powershell
> git show HEAD
> ```
>
> → 看最新那一筆到底改了什麼，前面有 + 的就是這一筆加的。HEAD 是「我現在所在的那一筆」。
>
> ```powershell
> tail -n 3 "content/文章/SAA和ACE差在哪.md"
> ```
>
> → 看文章最後 3 行，確認「測試用」真的在（PowerShell 是 Get-Content ... -Tail 3 -Encoding UTF8）。

## 五、撤回錯的那一筆，確認舊紀錄還在（動作 27～28）

```powershell
git revert HEAD --no-edit
```

→ 新增一筆紀錄，內容剛好把上一筆做的事反過來。--no-edit 是直接用預設的說明，不會跳出編輯器。

> [!note]- 點開看細節
> ```powershell
> tail -n 3 "content/文章/SAA和ACE差在哪.md"
> ```
>
> → 「測試用」那行不見了。
>
> ```powershell
> git log --oneline -3
> ```
>
> → 錯的那一筆和撤回的那一筆都在：
>
> ```
> e4f5a6b Revert "測試：加一行"
> c3d4e5f 測試：加一行
> a1b2c3d 修正標籤：雲端證照
> ```
>
> → （範例，版本號每個人不同）撤回不是刪除，做錯過的事也查得到。
>
> ```powershell
> git show HEAD
> ```
>
> → 看撤回那一筆做了什麼：這次前面是 - 的那行就是被拿掉的「測試用」。

### revert 和 reset 差在哪

|  | git revert HEAD | git reset HEAD~1 |
|---|---|---|
| 做什麼 | 新增一筆「反過來」的紀錄 | 直接把最後一筆拿掉 |
| 舊紀錄 | 還在，查得到 | 不見了 |
| 什麼時候用 | 已經 push 過的，一定用 revert | 只能用在還沒 push 的 |

> [!note]- 點開看細節
> > [!note] 我用過的
> > 我曾經不小心把作業 PDF commit 進去，還好還沒 push，就用 `git reset HEAD~2` 退回兩筆再重做。如果已經推上 GitHub，就不能 reset，要用 revert，因為別人可能已經拉過那一筆了。

## 本章重點

- 存之前先 git status 看清單、git diff 看改了哪幾行。
- 一件事一筆：新增文章、改標籤分開存，以後退回才不會連帶退掉別的。
- git commit -am 只對已追蹤的檔案有效，新檔案還是要先 git add。
- 存錯了用 git revert 撤回，紀錄不會消失；git show 可以看任何一筆改了什麼。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[實作 1-1 用 Git 開始第一個部落格版控資料夾]]
- 下一篇：[[實作 2-1 把本機的部落格版控資料夾推上 GitHub 遠端儲存庫]]
- 回到目錄：[[部落格實作紀錄總覽]]

## 相關筆記

- [[P01-1 一篇文章怎麼變成學習部落格]]
- [[雲端 8 Git、Docker 和 GitHub Actions 指令速查]]
- [[P01-3 Git GUI 和 Git 指令對照]]
%% AI 管理區：結束 %%
