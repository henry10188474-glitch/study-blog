---
title: 容器與 Kubernetes
date: 2026-12-20
description: "容器和 Kubernetes 的觀念整理：虛擬機和容器的差別、K8s 架構、常用物件，以及從 compose 對照到 K8s"
aliases:
  - "容器與 Kubernetes/index"
---

> [!note] 這個資料夾放什麼
> 觀念整理，不是照講義做的實作。想看動手做的紀錄，在容器實作資料夾。建議照這個順序讀：虛擬機和容器差在哪 → Kubernetes 入門 → 安裝方式比較 → 常用物件和指令 → Pod 進階觀念 → 從 Docker Compose 到 Kubernetes → 在 Kubernetes 上架 WordPress。

## 閱讀順序

```mermaid
flowchart TB
  subgraph R0[" "]
    direction LR
    n0["K8s 1<br/>虛擬機和容器差在哪"]:::a
    n1["K8s 2<br/>Kubernetes 入門"]:::a
    n2["K8s 3<br/>Kubernetes 安裝方式…"]:::a
    n3["K8s 4<br/>Kubernetes 常用物件…"]:::a
    n0 --> n1 --> n2 --> n3
  end
  subgraph R1[" "]
    direction LR
    n4["K8s 5<br/>Kubernetes Pod …"]:::a
    n5["K8s 6<br/>從 Docker Compos…"]:::a
    n6["K8s 7<br/>在 Kubernetes 上架…"]:::a
    n4 --> n5 --> n6
  end
  n3 --> n4
  style R0 fill:none,stroke:none
  style R1 fill:none,stroke:none
  classDef a fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
  classDef f fill:#fef3c7,stroke:#d97706,color:#78350f
```

## 文章列表

| 文章 | 重點 | 動畫／演練 |
|---|---|---|
| [[K8s 1 虛擬機和容器差在哪]] | 虛擬機和容器的架構差異、Hypervisor 的兩種類型…… | — |
| [[K8s 2 Kubernetes 入門，架構和為什麼需要它]] | Docker 管一台主機，Kubernetes 管一群主機：期望狀態、自我修復…… | 🎬 |
| [[K8s 3 Kubernetes 安裝方式比較，minikube、kubeadm、kind 和 Vagrant]] | 整理講義裡四種建 K8s 練習環境的方法：minikube 單機…… | — |
| [[K8s 4 Kubernetes 常用物件和 kubectl 指令]] | Pod、Deployment、Service、Ingress、ConfigMap…… | 🎮 |
| [[K8s 5 Kubernetes Pod 進階觀念，生命週期、探針、標籤和調度]] | 指令型和聲明型管理、Pod 的五種狀態和重啟策略、存活和就緒探針…… | — |
| [[K8s 6 從 Docker Compose 到 Kubernetes]] | compose.yaml 的每個設定在 Kubernetes 裡對應什麼…… | — |
| [[K8s 7 在 Kubernetes 上架 WordPress，ConfigMap、Secret、HostPath 和 Service 怎麼串]] | 整理講義的 WordPress＋MariaDB 範例：用 NFS 讓每台節點看到同一份資料…… | — |

> [!tip] 怎麼看這張表
> 🎬 有互動動畫，🎮 有演練遊戲（在演練場）。每篇文章都是同一個順序：開頭「這篇在整理什麼」→ 一、二、三的內文 → 本章重點 → 系列導覽和相關筆記。

## 跟其他分類的關係

| 想看什麼 | 去哪裡 |
|---|---|
| 動手做 Docker 的紀錄 | [[2 實作紀錄/2 容器實作/index\|容器實作]] |
| Docker 的白板圖解 | [[雲端 4 DevOps 課堂白板圖解]] |
| 容器背後的 Linux | [[1 觀念筆記/2 Linux 系統/index\|Linux 系統]] |
