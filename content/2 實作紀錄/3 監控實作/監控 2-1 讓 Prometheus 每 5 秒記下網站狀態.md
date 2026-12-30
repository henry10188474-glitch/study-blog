---
title: 監控 2-1 讓 Prometheus 每 5 秒記下網站狀態
date: 2026-12-18
tags:
  - 實作
  - 雲端
description: "寫 prometheus.yml 告訴它抓誰、多久抓一次，把 Prometheus 加進 compose，再到 Target health 確認真的抓到"
aliases:
  - "監控實作/監控 2-1 讓 Prometheus 每 5 秒記下網站狀態"
draft: false
---

> [!abstract] 這篇在做什麼
> 9113 只有「這一秒」的數字。要讓 Prometheus 定時去抓、連時間一起存下來，得先告訴它抓誰、多久抓一次。

## 一、寫抓取設定（動作 11）

在 `prometheus` 資料夾新增 `prometheus.yml`：

```yaml
global:
  scrape_interval: 5s
  evaluation_interval: 5s

scrape_configs:
  - job_name: cxcxc-web
    static_configs:
      - targets: ["cxcxc-exporter:9113"]
```

- `scrape_interval: 5s`：每 5 秒抓一次。

- `evaluation_interval: 5s`：每 5 秒檢查一次告警規則，單元三才會用到。

- `job_name`：幫這組目標取名字，之後查詢時用它分辨是哪個網站。

- `targets`：只寫到 `cxcxc-exporter:9113`，Prometheus 會自己在後面加 `/metrics`。

![[附件/實作/監控2-1/11-01-prometheus設定.jpg]]
*圖 1　prometheus/prometheus.yml*

## 二、把 Prometheus 加進 compose（動作 12）

```yaml
  cxcxc-prometheus:
    image: prom/prometheus:v3.5.0
    ports:
      - "9090:9090"
    volumes:
      - ./prometheus:/etc/prometheus:ro
```

- `9090`：Prometheus 的網頁。

- `volumes`：把自己的 `prometheus` 資料夾掛到容器的 `/etc/prometheus`，Prometheus 啟動時會去那裡找 `prometheus.yml`。

![[附件/實作/監控2-1/12-01-compose加Prometheus.jpg]]
*圖 2　compose.yaml 加上 cxcxc-prometheus*

## 三、啟動，確認三個都在（動作 13）

```bash
docker compose up -d
docker compose ps
```

> [!bug] 服務名稱少打一個 e
> 第一次打成 `cxcxc-promtheus`，畫面雖然顯示 Started，但接著 ps 只剩 web 和 exporter，代表它一開就停掉了（圖 3）。把名稱改回 `cxcxc-prometheus` 再 `up -d` 一次。
>
> 所以看到 Started 不夠，一定要再 ps 確認容器真的還在。

![[附件/實作/監控2-1/13-01-服務名稱打錯.jpg]]
*圖 3　名稱打錯，Prometheus 容器沒有留下來*

![[附件/實作/監控2-1/13-02-三個容器Up.jpg]]
*圖 4　改好之後三個容器都是 Up*

web 和 exporter 沒有被重建，網站一直都在服務。

## 四、到 Target health 確認真的抓到（動作 14）

設定寫好不代表抓得到。打開 9090 → **Status → Target health**：

![[附件/實作/監控2-1/14-01-Target-health.jpg]]
*圖 5　Target health 顯示 1 / 1 up*

- Endpoint：`http://cxcxc-exporter:9113/metrics`

- 標籤有 `instance` 和 `job="cxcxc-web"`

- State：UP

> [!note] Last scrape 是負數
> 是 Codespaces 和我電腦的時鐘有一點誤差，不影響。

## 本章重點

- prometheus.yml 告訴 Prometheus 要抓誰、多久抓一次。
- 把 Prometheus 加進 compose，跟網站、exporter 一起啟動。
- 設定寫好不代表抓得到，要到 Target health 確認狀態是 UP。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[監控 1-2 讓網站自己報出狀態數字]]
- 下一篇：[[監控 2-2 用查詢和圖看出網站有多忙]]
- 回到目錄：[[監控實作紀錄總覽]]

## 相關筆記

- [[監控 1-2 讓網站自己報出狀態數字]]：這節抓的就是那時開的 9113
- [[監控 2-2 用查詢和圖看出網站有多忙]]：下一節用存下來的數字做查詢
- [[監控實作紀錄總覽]]
%% AI 管理區：結束 %%
