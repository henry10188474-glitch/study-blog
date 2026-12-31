---
title: 部落格實作
date: 2026-12-18
description: "照講義把部落格一節一節做起來：Git、GitHub、GitHub Actions、branch 和 PR，1-1～6-2"
aliases:
  - "部落格實作/index"
---

> [!note] 這個資料夾放什麼
> 照老師講義的動作編號做的紀錄，每篇最上面有「實作狀況」。先看部落格實作紀錄總覽，裡面有每節的狀況和學到的事。

## 閱讀順序

```mermaid
flowchart TB
  subgraph R0[" "]
    direction LR
    n0["部落格實作紀錄總覽（1-1～6-2）"]:::a
    n1["實作 1-1<br/>用 Git 開始第一個部落格版…"]:::a
    n2["實作 1-2<br/>用 Git 追蹤一篇讀後筆記的…"]:::a
    n3["實作 2-1<br/>把本機的部落格版控資料夾推上 …"]:::a
    n0 --> n1 --> n2 --> n3
  end
  subgraph R1[" "]
    direction LR
    n4["實作 3-1<br/>用 GitHub Action…"]:::a
    n5["實作 3-2<br/>從 GitHub Action…"]:::a
    n6["實作 4-1<br/>在部署流程加上 test"]:::a
    n7["實作 5-1<br/>用 branch 和 PR 安…"]:::a
    n4 --> n5 --> n6 --> n7
  end
  subgraph R2[" "]
    direction LR
    n8["實作 5-2<br/>不小心推出敏感檔案時的補救"]:::a
    n9["實作 6-1<br/>建立小組部落格名錄"]:::a
    n10["實作 6-2<br/>審查組員的 PR"]:::a
    n8 --> n9 --> n10
  end
  n3 --> n4
  n7 --> n8
  style R0 fill:none,stroke:none
  style R1 fill:none,stroke:none
  style R2 fill:none,stroke:none
  classDef a fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
  classDef f fill:#fef3c7,stroke:#d97706,color:#78350f
```

## 文章列表

| 文章 | 重點 | 動畫／演練 |
|---|---|---|
| [[部落格實作紀錄總覽]] | 照講義把部落格一節一節做起來的目錄：1-1～6-2 每節的狀況和一路上學到的事 | — |
| [[實作 1-1 用 Git 開始第一個部落格版控資料夾]] | 把 Quartz 範本複製成自己的版控資料夾，設定 raw、wiki 不公開…… | — |
| [[實作 1-2 用 Git 追蹤一篇讀後筆記的每一次修改]] | 寫一篇讀後筆記，練習存之前用 git diff 看改了哪裡、一件事存一筆…… | — |
| [[實作 2-1 把本機的部落格版控資料夾推上 GitHub 遠端儲存庫]] | 在 GitHub 開儲存庫、設定 origin，把本機的版本 push 上去…… | — |
| [[實作 3-1 用 GitHub Actions 讓部落格自動建置並上線]] | 寫 deploy.yml，讓每次 push 到 main 都自動建置網站並放上 GitHub…… | — |
| [[實作 3-2 從 GitHub Actions 紀錄找出網站沒有更新的原因]] | 網站沒更新時，從 Actions 的紀錄找出是哪一站、哪一行出錯 | — |
| [[實作 4-1 在部署流程加上 test，擋下格式錯誤的文章]] | 在 test 站加一條規則：每篇文章都要有 title 和 date…… | — |
| [[實作 5-1 用 branch 和 PR 安全地修改自己的部落格]] | 改東西先開 branch，用 PR 檢查差異再合併，main 一直保持可以上線的狀態 | 🎬🎮 |
| [[實作 5-2 不小心推出敏感檔案時的補救]] | 密碼或金鑰推上 GitHub 之後的補救順序：先作廢、再移除、再擋住 | — |
| [[實作 6-1 建立小組部落格名錄，用 PR 加入自己的資料]] | 開一個小組共用的儲存庫，每個人用自己的 branch 和 PR 加入名錄 | — |
| [[實作 6-2 審查組員的 PR，並解決合併衝突]] | 審查組員的 PR，兩個人改到同一個地方時怎麼解決合併衝突 | — |

> [!tip] 怎麼看這張表
> 🎬 有互動動畫，🎮 有演練遊戲（在演練場）。每篇文章都是同一個順序：開頭「這篇在做什麼」→ 一、二、三的內文 → 本章重點 → 系列導覽和相關筆記。

## 跟其他分類的關係

| 想看什麼 | 去哪裡 |
|---|---|
| 部落格為什麼這樣設計 | [[1 觀念筆記/6 部落格建置/index\|部落格建置]] |
| Git 和 GitHub Actions 的白板圖解 | [[雲端 4 DevOps 課堂白板圖解]] |
| Git 指令速查 | [[雲端 8 Git、Docker 和 GitHub Actions 指令速查]] |
