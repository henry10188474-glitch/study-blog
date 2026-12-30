---
title: 雲端 3 DevOps 簡單介紹
date: 2026-12-14
tags:
  - 雲端
  - CI-CD
description: 用傳統工廠接單到出貨的流程，對照 DevOps 從寫程式到上線的軟體生產流程
aliases:
  - "1 觀念筆記/3 雲端/1 觀念整理/雲端 4 DevOps 簡單介紹"
  - "雲端 4 DevOps 簡單介紹"
  - "1 觀念筆記/3 雲端/雲端 4 DevOps 簡單介紹"
  - "DevOps"
  - "雲端/DevOps"
---

> [!abstract] 這篇在整理什麼
> 用傳統工廠接單到出貨的流程，對照 DevOps 從寫程式到上線的軟體生產流程。

**DevOps** 是軟體開發（Development）與 IT 維運（Operations）的結合，強調透過文化協作、流程自動化與工具整合，讓軟體更快、更穩定地交付與更新。

## 一、為什麼需要 DevOps

```mermaid
flowchart LR
  a[需求]:::gray --> b[寫程式<br/>Codespaces、VS Code]:::a --> c[放進儲存庫<br/>GitHub]:::a --> d[自動測試<br/>GitHub Actions]:::o --> e[打包<br/>Docker 映像檔]:::o --> f[部署上線<br/>AWS、Linux 主機]:::g
  d -. 沒過就退回 .-> b
  classDef a fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
  classDef g fill:#dcfce7,stroke:#16a34a,color:#14532d
  classDef o fill:#fef3c7,stroke:#d97706,color:#78350f
  classDef p fill:#ede9fe,stroke:#7c3aed,color:#3b0764
  classDef r fill:#fee2e2,stroke:#dc2626,color:#7f1d1d
  classDef gray fill:#f1f5f9,stroke:#64748b,color:#0f172a
```

以前開發人員寫完程式，就整包丟給維運人員去安裝上線，兩邊各做各的。程式一出問題，開發說是環境沒裝好，維運說是程式寫壞了，常常互相推。

DevOps 就是把這兩邊接起來，從寫程式到上線變成一條生產線，中間的測試、打包、部署盡量交給工具自動跑。

## 二、傳統工廠 vs [[DevOps概念|DevOps]]

| 傳統工廠 | DevOps | 工具 |
| ---- | ---- | ---- |
| 客戶需求、規格、訂單 | 需求、要寫什麼功能 | — |
| 加工廠做零件 | 開發人員寫程式 | GitHub Codespaces、VS Code |
| 倉庫集中放料 | 程式碼放進共享儲存庫 | [[GitHub]]、GitLab |
| 品管檢驗 | 自動測試（單元測試、整合測試） | [[GitHub Actions]] |
| 包裝成成品、入庫 | 打包成執行檔／映像檔存起來 | [[Docker Registry]] |
| 物流配送給客戶 | 安裝部署到正式環境 | [[AWS 1 全景架構圖和常用服務\|AWS]]、Linux 主機 |

## 三、CI/CD 是哪一段

```mermaid
flowchart LR
  subgraph CI [CI 持續整合]
    p[push 程式]:::a --> t[自動測試]:::o
  end
  subgraph CD [CD 持續交付／部署]
    k[自動打包]:::o --> dp[自動部署]:::g
  end
  t --> k
  classDef a fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
  classDef g fill:#dcfce7,stroke:#16a34a,color:#14532d
  classDef o fill:#fef3c7,stroke:#d97706,color:#78350f
  classDef p fill:#ede9fe,stroke:#7c3aed,color:#3b0764
  classDef r fill:#fee2e2,stroke:#dc2626,color:#7f1d1d
  classDef gray fill:#f1f5f9,stroke:#64748b,color:#0f172a
```

- **CI（Continuous Integration，持續整合）**：每次把程式放進共享儲存庫，就自動做測試。對應上面的「品管檢驗」。
- **CD（Continuous Delivery／Deployment，持續交付／部署）**：測試通過後，自動打包、自動部署到正式環境。對應上面的「包裝入庫」和「物流配送」。

## 四、我的部落格就是一條小型 CI/CD

```mermaid
flowchart LR
  o[Obsidian 寫文章]:::a --> g[git push]:::a --> ac[GitHub Actions<br/>Quartz 轉成網頁]:::o --> pg[GitHub Pages<br/>網站更新]:::g
  classDef a fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
  classDef g fill:#dcfce7,stroke:#16a34a,color:#14532d
  classDef o fill:#fef3c7,stroke:#d97706,color:#78350f
  classDef p fill:#ede9fe,stroke:#7c3aed,color:#3b0764
  classDef r fill:#fee2e2,stroke:#dc2626,color:#7f1d1d
  classDef gray fill:#f1f5f9,stroke:#64748b,color:#0f172a
```

這個部落格本身就是用 DevOps 的方式在運作：

1. 在 Obsidian 寫文章（寫程式）
2. `git push` 到 GitHub（放進共享儲存庫）
3. GitHub Actions 自動用 Quartz 把筆記轉成網頁（自動打包）
4. 自動部署到 GitHub Pages，網站就更新了（自動部署）

我只負責寫和 push，後面全部是自動的。

## 五、DevOps 課堂白板圖解

老師在白板畫的 10 張流程，我改畫成流程圖，每張都有步驟、指令和容易搞混的地方：[[雲端 4 DevOps 課堂白板圖解]]

## 本章重點

- DevOps 是讓開發和維運一起合作，把寫程式到上線變成一條順暢的流程。
- 可以用工廠從接單、生產、檢驗到出貨，對照軟體從寫程式、建置、測試到上線。
- CI 是每次改程式就自動測試，CD 是測試通過就自動部署。
- 這個部落格本身就是一條小型 CI/CD：推上 GitHub 就自動建置、測試、發布。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[雲端 2 監控的三種資料，指標、日誌、追蹤]]
- 回到目錄：[[1 觀念筆記/3 雲端/1 觀念整理/index|雲端觀念]]

## 相關筆記

- 概念：[[DevOps概念|DevOps]]、[[GitHub]]、[[GitHub Actions]]、[[Docker Registry]]、[[AWS 1 全景架構圖和常用服務|AWS]]
%% AI 管理區：結束 %%
