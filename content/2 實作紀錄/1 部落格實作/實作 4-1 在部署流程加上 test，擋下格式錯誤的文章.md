---
title: 實作 4-1 在部署流程加上 test，擋下格式錯誤的文章
date: 2026-12-16
tags:
  - 實作
  - CI-CD
description: "在 test 站加一條規則：每篇文章都要有 title 和 date，少一個就擋下來不讓它上線"
aliases:
  - "實作 4-1 在部署流程加上 test，擋下格式錯誤的文章"
  - "部落格實作/實作 4-1 在部署流程加上 test，擋下格式錯誤的文章"
draft: false
---

> [!abstract] 這篇在做什麼
> 在 build 和 deploy 中間的 test 站多加一條規則：每篇文章都要有 title 和 date，少一個就停下來，不讓網站上線。然後推一篇沒有標題的文章，確認規則真的擋得住。

> [!info]- 實作狀況
> - 動作 54～60 都做完了，test 站多了「每篇都要有 title 和 date」的檢查。
> - 首頁一開始打成 date:2016-12-16（少空格、年份錯），build 直接紅叉。
> - push 被拒絕過一次（fetch first），學到改之前要先 git pull。

**流程：** 54 首頁 先補 date ➜ 55～57 加上檢查 看差異、推送 ➜ 58～59 推沒標題的文章 test 紅叉 ➜ 60 補標題 刪掉練習文章

> [!note] 跟講義不一樣的地方
> 我的部落格在 3-1 就已經有 test 站了（檢查每篇文章的網頁有沒有做出來），所以這節不用整段重打 test，只要在原本的 test 站裡多加一個「每篇都要有 title 和 date」的步驟。deploy 本來就是 `needs: test`，也不用改。

## 一、先替首頁補上日期（動作 54）

等一下的規則是每篇都要有 date，首頁原本只有 title，不先補的話連首頁都會被擋。

> [!note]- 點開看細節
> ```powershell
> notepad .\content\index.md
> ```
>
> → 在 title 下面加一行 date: 2026-12-16。
>
> ```powershell
> git commit -am "首頁補上date"
> ```

> [!warning]
> **我卡住的地方：**第一次我打成 `date:2016-12-16`，冒號後面少一個空格，年份也打錯。推上去之後 build 直接紅叉，錯誤是 `expected ':' after a mapping key`。frontmatter 的冒號後面一定要空一格，改成 `date: 2026-12-16` 才過（圖 1）。

![[附件/實作/4-1/54-首頁補上date.jpg]]
*圖 1　紅色是錯的那行（少空格、年份錯），綠色是改好的*

## 二、在 test 站加上檢查（動作 55）

```powershell
notepad .github\workflows\deploy.yml
```

→ 找到 test 站裡的 - uses: actions/checkout@v7，在下一行加上這段，空格要對齊：

> [!note]- 點開看細節
> ```
>       - name: 每篇都要有 title 和 date
>         run: |
>           find content -name '*.md' | while read -r f; do
>             grep -q '^title:' "$f" || { echo "::error::缺 title：$f"; exit 1; }
>             grep -q '^date:' "$f" || { echo "::error::缺 date：$f"; exit 1; }
>           done
> ```
>
> 逐行翻譯：
>
> ```powershell
> find content -name '*.md' | while read -r f; do
> ```
>
> → 找出 content 裡所有 .md 檔，一個一個拿出來檢查，檔名放在 f。
>
> ```powershell
> grep -q '^title:' "$f" || { echo "::error::缺 title：$f"; exit 1; }
> ```
>
> → 找這個檔案有沒有用 title: 開頭的一行；沒有的話印出錯誤，並且讓這一站失敗。
>
> ```powershell
> grep -q '^date:' "$f" || { echo "::error::缺 date：$f"; exit 1; }
> ```
>
> → 一樣的方法檢查 date。

## 三、推送前先看差異（動作 56）

```powershell
git diff
```

→ 流程檔改錯一行，網站可能就上不去，所以推之前要看清楚改了哪幾行。前面是 + 的就是新加的（圖 2）。

> [!note] 小提醒
> 第一次我用記事本打開 deploy.yml，但 git diff 什麼都沒出現，代表其實沒改到、也沒存到。git diff 沒東西的時候，commit 也會說 nothing added to commit。

![[附件/實作/4-1/55-56-test站加上檢查的差異.jpg]]
*圖 2　deploy.yml 多了 6 行，就是「每篇都要有 title 和 date」這個步驟*

## 四、存一筆紀錄並推送（動作 57）

```powershell
git commit -am "加上 test 站：每篇都要有 title 和 date"
git push
```

→ 推完去 Actions 看，build、test、deploy 三站依序變綠（圖 3）。

> [!note]- 點開看細節
> > [!note] push 被拒絕的時候
> > 如果出現 `rejected (fetch first)`，是因為 GitHub 上有我電腦沒有的紀錄。先 `git pull --rebase` 再 push。以後開始改東西之前，先 `git pull` 一次比較保險。

![[附件/實作/4-1/57-推送後三站依序變綠.jpg]]
*圖 3　加上檢查之後，現有的文章都有 title 和 date，三站全綠*

## 五、推一篇沒有標題的文章試試（動作 58）

```powershell
notepad .\content\練習沒標題.md
```

→ frontmatter 只寫 date，故意不寫 title（圖 4）。

> [!note]- 點開看細節
> ```
> ---
> date: 2026-12-16
> ---
>
> 這篇沒有標題。
> ```
> ```powershell
> git add .\content\練習沒標題.md
> git commit -m "練習：沒有標題"
> git push
> ```

> [!warning]
> **又被 Obsidian 弄壞：**這篇一開始我在 Obsidian 裡寫，`---` 又變成 `\---`。改 frontmatter 一定要用記事本。

![[附件/實作/4-1/58-推一篇沒有標題的文章.jpg]]
*圖 4　練習沒標題.md 只有 date，旁邊的紅叉 1/3 代表三站裡只過了一站*

## 六、test 失敗，deploy 沒有執行（動作 59）

這次跟 3-2 不一樣：**build 是綠的**，因為少了 title 的文章 Quartz 還是做得出網頁（會拿檔名當標題）。擋下來的是 **test**，展開紅叉的「每篇都要有 title 和 date」，紀錄寫 `缺 title：content/練習沒標題.md`。deploy 沒有跑，網站上也不會出現這篇（圖 5）。

![[附件/實作/4-1/59-test紅叉deploy沒執行.jpg]]
*圖 5　build 綠、test 紅叉、deploy 沒跑；錯誤訊息直接寫出是哪個檔案缺 title*

## 七、補上標題，再收掉練習文章（動作 60）

```powershell
notepad .\content\練習沒標題.md
```

→ 在 date 上面補一行 title（圖 6）。

```powershell
git commit -am "補上標題"
git push
```

→ 這次三站全綠（圖 7）。

![[附件/實作/4-1/60a-補上title.jpg]]
*圖 6　補上 title: 補上標題，旁邊變成綠勾 3/3*

![[附件/實作/4-1/60b-補上標題後三站全綠.jpg]]
*圖 7　補上標題後，Status 是 Success，三站都過了*

> [!note]- 點開看細節
> ```powershell
> git rm .\content\練習沒標題.md
> ```
>
> → 練習結束，刪掉檔案，同時把「刪除」放進存檔清單。
>
> ```powershell
> git commit -m "刪除練習文章"
> git push
> ```
>
> → 一樣三站全綠，練習文章從網站上消失（圖 8）。

![[附件/實作/4-1/60c-刪掉練習文章.jpg]]
*圖 8　「刪除練習文章」通過 3/3，練習沒標題.md 顯示 This file was deleted*

## 本章重點

- test 站可以自己加規則，規則沒過就不會 deploy，網站會停在上一版。
- 3-2 是 build 擋下（文章格式壞到做不出網頁），4-1 是 test 擋下（網頁做得出來，但不符合我定的規則）。
- 加規則之前，要先讓現有的檔案都符合規則（像首頁先補 date），不然一加上去就全部擋住。
- frontmatter 的冒號後面要空一格；改 frontmatter 用記事本，不要用 Obsidian 貼上。
- 改流程檔之前先 git pull，改完先 git diff 看差異，再 commit、push。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[實作 3-2 從 GitHub Actions 紀錄找出網站沒有更新的原因]]
- 下一篇：[[實作 5-1 用 branch 和 PR 安全地修改自己的部落格]]
- 回到目錄：[[部落格實作紀錄總覽]]

## 相關筆記

- [[雲端 4 DevOps 簡單介紹]]
- [[雲端 5 DevOps 課堂白板圖解]]
- [[雲端 6 AWS 課堂白板圖解]]
%% AI 管理區：結束 %%
