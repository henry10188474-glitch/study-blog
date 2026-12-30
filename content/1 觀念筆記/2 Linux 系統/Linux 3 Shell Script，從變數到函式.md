---
title: Linux 3 Shell Script，從變數到函式
date: 2026-12-26
tags:
  - Linux
  - 程式
description: "Shell Script 課 1-1～3-2 的精簡整理：shell 和變數、轉向與引號、exit code、test、if、case、for、陣列和參數傳遞、while、until、function，以及常用的網路和文字指令"
aliases:
  - "Linux 系統/Shell Script，從變數到函式"
draft: false
---

> [!abstract] 這篇在整理什麼
> Shell Script 課的 6 個單元，每個單元只留語法重點和一個小例子。用的是 bash。

## 一、1-1　shell、指令、變數、工作控制

- **shell** 是使用者和核心之間的翻譯，我們打的指令由它解讀後交給核心。常見有 bash、zsh、sh。

> [!note]- 點開看細節
> - **指令分兩種**：內部指令（shell 自己就有，例如 `cd`、`echo`）和外部指令（`/usr/bin` 底下的程式），用 `type 指令` 分辨。
>
> - **設定檔**：登入時讀 `~/.bash_profile`，開新視窗讀 `~/.bashrc`，個人的別名和變數寫在這裡。
>
> - **變數**：
>
> ```bash
> name="Henry"     # 等號兩邊不能有空白
> echo $name       # 取值
> export name      # 變成環境變數，子程式也看得到
> unset name       # 刪除變數
> ```
>
> - **工作控制**：`&` 放背景、`Ctrl + Z` 暫停、`jobs`、`fg`、`bg`、`kill %1`。

## 二、1-2　轉向、引號、第一支 Script

- **轉向**：`>`、`>>`、`2>`、`&>`，`tee` 可以一邊顯示一邊寫檔。

> [!note]- 點開看細節
> - **三種引號**：
>
> | 引號 | 效果 | 例子 → 結果 |
> |---|---|---|
> | 單引號 `' '` | 全部照字面，不換變數 | `'$HOME'` → `$HOME` |
> | 雙引號 `" "` | 會換變數 | `"$HOME"` → `/home/henry` |
> | 反引號 `` ` ` `` 或 `$( )` | 先執行裡面的指令 | `$(date)` → 現在時間 |
>
> - **第一支 Script**：
>
> ```bash
> #!/bin/bash
> echo "Hello World!"
> ```
>
> 第一行指定用 bash 執行，存檔後 `chmod +x hello.sh` 再 `./hello.sh`。
>
> - **讀輸入**：`read -p "請輸入姓名：" name`，加 `-s` 輸入時不顯示（打密碼用）。
>
> - **exit code**：每個指令結束都會回傳一個數字，`0` 代表成功，其他代表失敗，用 `echo $?` 查。

## 三、2-1　判斷和 for 迴圈

```mermaid
flowchart LR
  a{"[ -f 檔案 ] 成立？"}:::o -- 是 --> b[then 那段]:::g
  a -- 否 --> c[else 那段]:::r
  b --> d[fi 結束]:::gray
  c --> d
  classDef a fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
  classDef g fill:#dcfce7,stroke:#16a34a,color:#14532d
  classDef o fill:#fef3c7,stroke:#d97706,color:#78350f
  classDef p fill:#ede9fe,stroke:#7c3aed,color:#3b0764
  classDef r fill:#fee2e2,stroke:#dc2626,color:#7f1d1d
  classDef gray fill:#f1f5f9,stroke:#64748b,color:#0f172a
```

- **test**：`[ -f 檔案 ]`（檔案存在）、`[ -d 目錄 ]`、`[ $a -eq $b ]`（數字相等）、`[ "$a" = "$b" ]`（字串相等）。中括號兩邊一定要有空白。

> [!note]- 點開看細節
> - **if**：
>
> ```bash
> if [ -f "$file" ]; then
>   echo "存在"
> else
>   echo "不存在"
> fi
> ```
>
> - **case**：適合一個值對很多種選項，例如判斷星期幾。
>
> ```bash
> case $day in
>   Sat|Sun) echo "休假日" ;;
>   *)       echo "上班日" ;;
> esac
> ```
>
> - **for**：
>
> ```bash
> for i in $(seq 1 10); do
>   echo $i
> done
> ```
>
> - **計算**：`expr 3 + 5`、`let a=a+1`、`$((a + 1))`。
>
> - **除錯**：`bash -x script.sh` 一行一行印出執行過程。

## 四、2-2　變數處理、陣列、參數傳遞

- **字串處理**：`${#var}`（長度）、`${var#*/}`（從左邊刪）、`${var%/*}`（從右邊刪）、`${var:0:3}`（切片）。例如從網址取出網域。

> [!note]- 點開看細節
> - **陣列**：
>
> ```bash
> score=(90 85 70)
> echo ${score[0]}    # 第一個
> echo ${score[@]}    # 全部
> echo ${#score[@]}   # 幾個
> ```
>
> - **參數**：執行 `./add.sh 3 5` 時，`$1`、`$2` 是 3 和 5，`$#` 是參數個數，`$@` 是全部參數。
>
> - **呼叫另一支 script**：`bash 另一支.sh` 會開新的 shell，變數要 `export` 才傳得過去；`source 另一支.sh` 在同一個 shell 執行，變數直接共用。

## 五、3-1　while、until、function

```mermaid
flowchart LR
  w{"while：條件成立？"}:::o -- 成立 --> wb[做一次]:::g --> w
  w -- 不成立 --> we[離開]:::gray
  u{"until：條件成立？"}:::o -- 不成立 --> ub[做一次]:::g --> u
  u -- 成立 --> ue[離開]:::gray
  classDef a fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
  classDef g fill:#dcfce7,stroke:#16a34a,color:#14532d
  classDef o fill:#fef3c7,stroke:#d97706,color:#78350f
  classDef p fill:#ede9fe,stroke:#7c3aed,color:#3b0764
  classDef r fill:#fee2e2,stroke:#dc2626,color:#7f1d1d
  classDef gray fill:#f1f5f9,stroke:#64748b,color:#0f172a
```

- **while**：條件成立就一直做。

> [!note]- 點開看細節
> ```bash
> i=1
> while [ $i -le 10 ]; do
>   echo $i
>   i=$((i + 1))
> done
> ```
>
> - **until**：跟 while 相反，條件不成立就一直做，成立才停。適合「等到某件事發生」，例如等某個帳號登入。
>
> - **跳出**：`continue`（跳過這一圈）、`break`（整個迴圈結束）。
>
> - **function**：
>
> ```bash
> add() {
>   local sum=$(( $1 + $2 ))   # local：只在函式裡有效
>   echo $sum
> }
> add 3 5
> ```
>
> 函式也用 `$1`、`$2` 接參數，`return` 回傳的是 exit code（0～255），不是計算結果。

## 六、3-2　常用指令和小遊戲

- **網路**：`ping -c 1` 加迴圈可以掃描區網哪些主機在線；`ip` 指令可以寫成快速切換網路設定的程式。

- **亂數**：`$RANDOM` 會給 0～32767 的隨機數，`$((RANDOM % 6 + 1))` 就是擲骰子。課堂上用它寫了猜數字、撲克牌比大小。

- **文字處理**：`grep`（找字）、`cut`（切欄位）、`head`、`tail`、`sort`、`uniq`。

- **時間**：`date +%Y-%m-%d` 自訂格式。

- **排程**：寫好的 script 放進 `crontab -e`，就能定時自動執行。

## 本章重點

- Shell 是使用者和核心之間的翻譯，Script 就是把一串指令寫進檔案一次執行。
- 每個指令結束都有 exit code，0 代表成功，可以拿來判斷下一步要做什麼。
- 判斷用 test、if、case，重複用 for、while、until。
- 陣列和參數傳遞讓 Script 可以處理很多筆資料、接收外面給的值。
- 重複用到的動作可以寫成 function。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[Linux 2 基礎（下），從帳號管理到排程和遠端服務]]
- 下一篇：[[Linux 4 網路服務整合，防火牆到監控和備份]]
- 回到目錄：[[1 觀念筆記/2 Linux 系統/index|Linux 系統]]

## 相關筆記

- 這篇目前沒有直接相關的其他文章
%% AI 管理區：結束 %%
