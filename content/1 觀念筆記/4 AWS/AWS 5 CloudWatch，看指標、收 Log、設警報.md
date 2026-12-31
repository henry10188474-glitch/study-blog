---
title: AWS 5 CloudWatch，看指標、收 Log、設警報
date: 2026-12-30
tags:
  - 雲端/AWS
  - 雲端/CloudWatch
  - 監控
description: "CloudWatch 是 AWS 的監控中心：指標看數字（CPU、狀態檢查），Agent 把記憶體和 Log 送上來，Logs Insights 查 Log，篩選條件把錯誤次數變成指標，再用警報在出事時通知"
draft: false
---

> [!abstract] 這篇在整理什麼
> CloudWatch 是 AWS 的監控中心：指標看數字（CPU、狀態檢查），Agent 把記憶體和 Log 送上來，Logs Insights 查 Log，篩選條件把錯誤次數變成指標，再用警報在出事時通知。

第 7、8 章整套監控都在 CloudWatch：CPU 和狀態檢查警報、每 5 分鐘開一次網站的金絲雀、用 Agent 收 nginx 的 Log。

> [!info] 怎麼看這篇
> 先看比喻和流程圖知道它在做什麼，再看動畫一步一步跑一次，最後做演練考自己。設定和容易搞混的地方放在中間，要查再看。

## 一、CloudWatch 在做什麼

像醫院的監測儀：指標是心跳血壓的數字，Log 是護理紀錄，警報是數字超標時響的那個鈴，金絲雀是定時去按門鈴看有沒有人應門。

```mermaid
%%{init: {'flowchart': {'curve': 'step'}}}%%
flowchart LR
  ec2[EC2]:::aws_compute -->|CPU、狀態檢查| met[指標 Metrics]:::aws_plain
  agent[CloudWatch Agent]:::aws_mgmt -->|記憶體| met
  agent -->|nginx Log| logs[Log 群組]:::aws_plain
  logs -->|篩選條件：狀態碼 ≥ 400| met
  logs --> ins[Logs Insights<br/>查詢統計]:::aws_mgmt
  can[金絲雀<br/>每 5 分鐘開網站]:::aws_mgmt --> met
  met --> al[警報 Alarm]:::aws_mgmt --> sns[SNS 寄信]:::aws_mgmt
  classDef aws_compute fill:#ED7100,stroke:#ED7100,color:#ffffff
  classDef aws_mgmt fill:#E7157B,stroke:#E7157B,color:#ffffff
  classDef aws_plain fill:#ffffff,stroke:#232f3e,color:#16191f
```

## 二、互動動畫

<iframe src="../../static/animations/cw-flow.html" width="100%" height="600" style="border:0;border-radius:8px" loading="lazy" title="CloudWatch 指標、Log 和警報互動動畫"></iframe>

## 三、要決定的設定

| 設定 | 是什麼 | 我在實作裡怎麼設 |
|---|---|---|
| 指標（Metric） | 一串隨時間變化的數字 | CPUUtilization、StatusCheckFailed |
| 命名空間 | 指標的分類 | AWS/EC2、Agent 送的在 CWAgent |
| Log 群組 | 放同一種 Log 的地方 | nginx 的 access 和 error log |
| 指標篩選條件 | 把 Log 裡符合條件的筆數變成指標 | 狀態碼 400 以上 |
| 警報條件 | 比較方式、門檻、要連續幾次 | StatusCheckFailed ≥ 1 |
| 金絲雀（Synthetics） | 從外面定時模擬使用者開網站 | 每 5 分鐘一次 |

## 四、容易搞混的地方

- **門檻要看指標會出現哪些值**：StatusCheckFailed 只會是 0 或 1，設「大於 1」永遠不會響，要用「大於等於 1」。

- **記憶體不是內建指標**：EC2 從外面看得到 CPU，看不到記憶體，要裝 Agent 才有，在 CWAgent 命名空間底下。

- **主機正常不代表網站正常**：安全群組被改掉時 CPU 一切正常，只有從外面開網站的金絲雀會發現。

- **CloudWatch 看狀況，CloudTrail 看誰做的**：警報告訴你出事了，要知道是誰改了設定，要去 CloudTrail 查。

## 五、我在哪裡動手做過

| 實作 | 做了什麼 |
|---|---|
| [[AWS 第 7 章 用 SNS 和 CloudWatch 警報，網站出事第一個知道]] | CPU、狀態檢查警報和金絲雀 |
| [[AWS 第 8 章 用 CloudWatch Agent 收集 Log，錯誤太多就通知]] | Agent、Logs Insights、篩選條件 |
| [[RDS 6-1 三種忙法看三個指標，CPU、連線數和剩餘空間]] | RDS 的指標 |
| [[雲端 2 監控的三種資料，指標、日誌、追蹤]] | 監控三種資料的觀念 |

## 六、演練：警報調校師

每一關給你一張真的會動的指標圖和一段事故描述，你要拉門檻、選比較方式和連續幾次，讓警報在出事時剛好響、平常不亂響。按「重播一天」看你的警報響了幾次。

> [!example] 🎮 到演練場玩：[[9 警報調校師|警報調校師]]
## 本章重點

- CloudWatch 收指標和 Log，再用警報在出事時通知。
- 記憶體和主機裡的 Log 要靠 Agent 送上來。
- 指標篩選條件把 Log 裡的錯誤變成數字，就能設警報。
- 設門檻前先想指標可能出現哪些值；主機正常不代表網站正常，要搭金絲雀。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[AWS 4 IAM，誰可以做什麼]]
- 下一篇：[[AWS 6 SNS，一則通知發給所有訂閱的人]]
- 回到目錄：[[1 觀念筆記/4 AWS/index|AWS]]

## 相關筆記

- [[AWS 1 全景架構圖和常用服務]]：CloudWatch 在 AWS 全景圖裡的位置
- [[雲端 5 AWS 課堂白板圖解]]：老師的 AWS 白板
%% AI 管理區：結束 %%
