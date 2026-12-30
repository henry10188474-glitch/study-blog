---
title: 實作 3-2 從 GitHub Actions 紀錄找出網站沒有更新的原因
date: 2026-12-16
tags:
  - 實作
  - CI-CD
description: "網站沒更新時，從 Actions 的紀錄找出是哪一站、哪一行出錯"
aliases:
  - "實作 3-2 從 GitHub Actions 紀錄找出網站沒有更新的原因"
  - "部落格實作/實作 3-2 從 GitHub Actions 紀錄找出網站沒有更新的原因"
draft: false
---

> [!abstract] 這篇在做什麼
> 先正常推一篇文章，看 Actions 的燈號怎麼看；再故意推一篇 frontmatter 壞掉的文章，看 build 紅叉的時候 deploy 會不會跑，然後從紀錄裡找出錯在哪、修好、再刪掉練習文章。

> [!info]- 實作狀況
> - 動作 44～53 都做完了。
> - 卡最久的是 Obsidian 貼上會把 --- 變成 \---，frontmatter 失效，結果紅叉的是 test 不是 build，改用記事本才做出講義要的 build 紅叉。

**流程：** 44～47 正常推一篇 看燈號、點紀錄 ➜ 48～50 故意弄壞 build 紅叉 ➜ 51 從紀錄 找出錯誤 ➜ 52～53 修好重推 刪掉練習文章

> [!note] 跟講義不一樣的地方
> 我只維護一個部落格，儲存庫名稱跟講義一樣叫 study-blog（儲存庫原本叫 network-notes，12/17 改名成 study-blog，跟講義一樣）。我的文章放在 `content\文章\` 裡，不是直接放在 `content\`，所以檔案路徑都多一層「文章」。

## 一、寫一篇短文（動作 44）

先要有一次正常的推送，等一下才有東西可以比較。我新增「三站筆記.md」，title 寫「推上去之後的三站」（圖 1）。

![[附件/實作/3-2/44-三站筆記的frontmatter.jpg]]
*圖 1　檔案放在 content/文章，上面紅框是路徑，下面紅框是 frontmatter*

## 二、存一筆紀錄並推送（動作 45）

```powershell
git add content/文章/三站筆記.md
```

→ 只把這篇放進存檔清單。

> [!note]- 點開看細節
> ```powershell
> git commit -m "新增:三站筆記"
> ```
>
> → 存一筆紀錄。
>
> ```powershell
> git push
> ```
>
> → 推到 GitHub，推完 GitHub 就會自己開始跑流程（圖 2）。

![[附件/實作/3-2/45-推送後的commit紀錄.jpg]]
*圖 2　存檔列表裡的「新增:三站筆記」，旁邊綠勾 3/3 是三站都過了*

## 三、到 Actions 看燈號（動作 46）

倉庫上方點 Actions，會多一筆 run，名字就是剛剛 commit 的說明。綠色勾勾代表成功（圖 3）。

![[附件/實作/3-2/46-Actions燈號.jpg]]
*圖 3　Actions 分頁，「新增:三站筆記」這筆是綠燈*

## 四、一層一層點開紀錄（動作 47）

點這筆 run → 左邊點 build → 展開 Build Quartz，可以看到 Quartz 讀了 11 個 Markdown 檔，做出 204 個檔案放進 public（圖 4）。以後出錯就是來這裡找。

![[附件/實作/3-2/47-點開build步驟紀錄.jpg]]
*圖 4　左邊點 build，展開 Build Quartz 看它印出來的紀錄*

## 五、故意寫一篇格式壞掉的文章（動作 48）

```powershell
notepad .\content\文章\練習壞掉.md
```

→ 用記事本新增練習文章，title 的結尾引號故意不打（圖 5）。

```
---
title: "壞掉的標題
date: 2026-12-16
---

這篇是練習，等一下會刪掉。
```

> [!warning]
> **我卡住的地方：**第一次我是從 Obsidian 貼上的，結果 `---` 前面被自動加了反斜線變成 `\---`。這樣 Quartz 根本不會把它當成 frontmatter，少引號也不會出錯，所以 build 一直是綠的，反而是 test 站紅叉（因為網頁標題變成檔名「練習壞掉」，跟 title 對不上）。後來改用記事本自己打一次，build 才真的壞掉。

![[附件/實作/3-2/48-故意少引號的練習文章.jpg]]
*圖 5　第 3 行 title 少了結尾引號，--- 前面沒有反斜線*

## 六、存一筆紀錄並推送（動作 49）

Git 不會檢查文章內容，壞掉的文章一樣存得進去、推得上去。

> [!note]- 點開看細節
> ```powershell
> git add .\content\文章\練習壞掉.md
> ```
>
> → 會跳出 LF will be replaced by CRLF，是換行符號的提醒，不是錯誤。
>
> ```powershell
> git commit -m "練習:壞掉的標題"
> git push
> ```
>
> → 推完去 GitHub，存檔列表這一筆旁邊變成紅叉 0/3（圖 6）。

![[附件/實作/3-2/49-推送後存檔列表出現紅叉.jpg]]
*圖 6　倉庫的存檔列表，「練習:壞掉的標題」這筆是紅叉*

## 七、build 失敗，deploy 沒有執行（動作 50）

點進這筆 run，Status 是 Failure。流程圖上 build 是紅叉，test 和 deploy 是灰色的，代表根本沒有跑（圖 7）。deploy 沒跑，所以網站還是上一版，沒有被壞掉的文章弄壞。

![[附件/實作/3-2/50-build失敗deploy沒執行.jpg]]
*圖 7　build 紅叉，test、deploy 都沒執行*

## 八、從紀錄找出錯誤（動作 51）

點 build → 展開紅叉的 Build Quartz。最下面那行 `Error: Process completed with exit code 1` 只是說這一步失敗了，真正的原因要往上看（圖 8）：

> [!note]- 點開看細節
> ```powershell
> Failed to process markdown `content/文章/練習壞掉.md`: Invalid frontmatter: deficient indentation (5:1)
> ```
>
> → 練習壞掉.md 的 frontmatter 有問題。
>
> ```powershell
> 3 | title: "壞掉的標題
> ```
>
> → 第 3 行的引號沒有關起來，Quartz 一直讀到第 5 行才發現不對，所以錯誤寫 (5:1)。

![[附件/實作/3-2/51-從紀錄找出錯誤.jpg]]
*圖 8　錯誤訊息寫出是哪個檔案、哪一行*

## 九、修正後重新推送（動作 52）

```powershell
notepad .\content\文章\練習壞掉.md
```

→ 把第 3 行補上結尾引號，變成 title: "壞掉的標題"（圖 9）。

> [!note]- 點開看細節
> ```powershell
> git commit -am "修好引號"
> ```
>
> → -a 會把所有改過的檔案一起存，不用先 add。但也會把其他不小心改到的檔案一起存進去，要注意。
>
> ```powershell
> git push
> ```
>
> → 推完回 Actions 看，這次三站全綠（圖 10）。

![[附件/實作/3-2/52a-補上結尾引號.jpg]]
*圖 9　title 補上結尾引號*

![[附件/實作/3-2/52b-修正後三站全綠.jpg]]
*圖 10　修好之後 Status 是 Success，build、test、deploy 都過了*

## 十、刪掉練習文章（動作 53）

```powershell
git rm .\content\文章\練習壞掉.md
```

→ 刪掉檔案，同時把「刪除」這件事放進存檔清單。

```powershell
git commit -m "刪掉練習文章"
git push
```

→ 推上去之後一樣三站全綠，網站上的練習文章也不見了（圖 11）。

![[附件/實作/3-2/53-刪掉練習文章.jpg]]
*圖 11　「刪掉練習文章」這筆 3/3 通過，練習壞掉.md 顯示 This file was deleted*

## 本章重點

- 網站沒更新，先去 Actions 看是哪一站紅叉，再點進那一站看紀錄。
- build 失敗的話 test 和 deploy 都不會跑，網站會停在上一版，不會被弄壞。
- 紀錄最後一行的 exit code 1 只是結果，真正的原因要往上找，通常會寫出檔名和第幾行。
- Git 不會幫忙檢查文章內容，壞掉的文章一樣推得上去，要靠 Actions 擋下來。
- Obsidian 貼上會把 --- 變成 \---，frontmatter 就失效了，寫 frontmatter 最好用記事本自己打。
- commit -am 會把所有改過的檔案一起存，只想存一個檔案的話用 git add 指定檔名。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[實作 3-1 用 GitHub Actions 讓部落格自動建置並上線]]
- 下一篇：[[實作 4-1 在部署流程加上 test，擋下格式錯誤的文章]]
- 回到目錄：[[部落格實作紀錄總覽]]

## 相關筆記

- [[雲端 4 DevOps 簡單介紹]]
- [[雲端 5 DevOps 課堂白板圖解]]
- [[雲端 6 AWS 課堂白板圖解]]
%% AI 管理區：結束 %%
