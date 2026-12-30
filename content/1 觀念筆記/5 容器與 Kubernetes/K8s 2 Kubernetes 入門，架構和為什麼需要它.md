---
title: K8s 2 Kubernetes 入門，架構和為什麼需要它
date: 2026-12-20
tags:
  - 虛擬化
description: "Docker 管一台主機，Kubernetes 管一群主機：期望狀態、自我修復、擴展和滾動更新，控制平面和工作節點各有哪些元件"
aliases:
  - "K8s"
  - "Kubernetes"
  - "容器與 Kubernetes/Kubernetes 入門，架構和為什麼需要它"
draft: false
---

> [!abstract] 這篇在整理什麼
> 容器實作都是在一台 Codespaces 上跑。真的上線，容器可能有幾十、幾百個，散在很多台機器上，這時候就需要 Kubernetes。

## 一、Kubernetes 是什麼

**Kubernetes**（常寫成 **K8s**，K 和 s 中間有 8 個字母）是一個**容器編排（Container Orchestration）** 系統，原本是 Google 開發，現在由 CNCF 維護。

> [!note]- 點開看細節
> 用一句話分：
>
> - **Docker / Docker Compose**：在**一台**主機上開容器。
>
> - **Kubernetes**：在**一群**主機（叢集，Cluster）上管理容器，決定放哪台、壞了重開、不夠就加。

## 二、為什麼需要它

只用 Docker 的話，這些事都要自己來：

> [!note]- 點開看細節
> | 狀況 | 只用 Docker | 用 Kubernetes |
> |---|---|---|
> | 容器掛了 | 要有人發現、手動重開 | 自動重開（自我修復） |
> | 整台主機掛了 | 上面的容器全部不見 | 自動搬到其他主機 |
> | 流量變大 | 手動多開幾個 | 改一個數字，或設定自動擴展 |
> | 更新版本 | 停舊的、開新的，中間會斷線 | 滾動更新，一個一個換，不停機 |
> | 新版有問題 | 手動換回來 | 一行指令回到上一版 |
> | 容器之間要互相找 | 記 IP 或用 compose 的服務名稱 | Service 給一個固定名字，自動分流 |

## 三、最核心的觀念：期望狀態（Desired State）

在 Kubernetes 裡，你不是下「開一個容器」這種命令，而是寫一份 YAML 告訴它：**「我要的狀態是 nginx 隨時有 3 個在跑。」**

Kubernetes 會一直比對「現在的狀態」跟「你要的狀態」，不一樣就自己修：

```mermaid
flowchart LR
  A[你寫的 YAML<br/>replicas: 3] --> B{現在有幾個？}
  B -- 只有 2 個 --> C[再開 1 個]
  B -- 有 4 個 --> D[關掉 1 個]
  B -- 剛好 3 個 --> E[不用動]
  C --> B
  D --> B
  E --> B
```

這個一直檢查、一直修正的動作叫**調和迴圈（Reconciliation Loop）**。跟 Prometheus 告警有點像，只是 Kubernetes 發現不對會自己動手修。

## 四、叢集的架構

一個 Kubernetes 叢集分成兩種角色：

```mermaid
flowchart TB
  K[kubectl<br/>我下指令的地方] --> API
  subgraph 控制平面 Control Plane
    API[kube-apiserver<br/>所有請求的入口]
    ETCD[(etcd<br/>存整個叢集的狀態)]
    SCH[kube-scheduler<br/>決定 Pod 放哪台]
    CM[kube-controller-manager<br/>一直比對、修正狀態]
    API --- ETCD
    API --- SCH
    API --- CM
  end
  subgraph 工作節點 Worker Node
    KL[kubelet<br/>照指示開容器、回報狀態]
    KP[kube-proxy<br/>處理網路轉送]
    RT[容器執行環境<br/>containerd]
    P1[Pod]
    P2[Pod]
    KL --> RT --> P1
    RT --> P2
  end
  API --> KL
```

> [!note]- 點開看細節
> **控制平面（Control Plane）**：大腦，負責做決定。
>
> - **kube-apiserver**：所有操作都要經過它，`kubectl` 也是在跟它講話。
>
> - **etcd**：一個鍵值資料庫，存整個叢集現在的狀態和設定。它壞了整個叢集就失憶，所以一定要備份。
>
> - **kube-scheduler**：新的 Pod 要放哪一台節點，看哪台還有空間。
>
> - **kube-controller-manager**：跑各種控制器，就是上面說的調和迴圈。
>
> **工作節點（Worker Node）**：手腳，真的跑容器的機器。
>
> - **kubelet**：每台節點上的管家，接到 apiserver 的指示就開容器，並回報狀態。
>
> - **kube-proxy**：設定網路規則，讓流量能送到對的 Pod。
>
> - **容器執行環境（Container Runtime）**：真的負責開容器的程式，現在常見的是 containerd。
>
> > [!note] Kubernetes 還吃 Docker 的映像檔嗎？
> > 吃。新版 Kubernetes 不再直接用 Docker 引擎開容器，改用 containerd 這類執行環境，但用 Docker 建出來的映像檔格式是共通的標準，一樣可以用。

### 動畫：開 Pod 和自我修復

三個情境：kubectl apply 開 3 個 Pod、一個 Pod 掛掉自己補回來、整台節點掛掉。

<iframe src="../../static/animations/k8s-flow.html" width="100%" height="640" style="border:0;border-radius:8px" loading="lazy" title="Kubernetes 開 Pod 和自我修復互動動畫"></iframe>

## 五、要怎麼開始練

| 工具 | 說明 |
|---|---|
| minikube | 在自己電腦開一個單節點的練習叢集 |
| kind | Kubernetes in Docker，用 Docker 容器假裝成節點，開得很快，Codespaces 也能用 |
| k3s | 輕量版 Kubernetes，小機器、樹莓派也跑得動 |
| EKS / GKE / AKS | AWS、GCP、Azure 託管的 Kubernetes，控制平面雲端廠商幫你顧 |

## 六、要小心的地方

- Kubernetes 很強，但也很複雜。只有一兩個容器的小專案，用 Docker Compose 就夠了。

- YAML 寫錯縮排一樣會出事，跟 [[容器 4-2 用 compose 管理寫作環境]] 踩到的坑一樣。

- 權限和 Secret 要顧好，叢集的管理權限等於整個系統的鑰匙。

## 本章重點

- Docker 管一台主機上的容器，Kubernetes 管一群主機上的容器。
- 最核心的觀念是期望狀態：寫下想要的樣子，Kubernetes 會一直把現況拉回去。
- 所以它會自我修復、可以擴展數量，也可以滾動更新不停機。
- 叢集分成控制平面（API Server、etcd、Scheduler、Controller）和工作節點（kubelet、kube-proxy）。
- Kubernetes 很強但也很複雜，小專案不一定需要。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[K8s 1 虛擬機和容器差在哪]]
- 下一篇：[[K8s 4 Kubernetes 常用物件和 kubectl 指令]]
- 回到目錄：[[1 觀念筆記/5 容器與 Kubernetes/index|容器與 Kubernetes]]

## 相關筆記

- [[K8s 4 Kubernetes 常用物件和 kubectl 指令]]：Pod、Deployment、Service 這些實際怎麼寫
- [[K8s 6 從 Docker Compose 到 Kubernetes]]：拿實作的 compose 對照看
- [[K8s 1 虛擬機和容器差在哪]]
- [[K8s 3 Kubernetes 安裝方式比較，minikube、kubeadm、kind 和 Vagrant]]：裝一個自己的叢集有哪些方法
- [[K8s 5 Kubernetes Pod 進階觀念，生命週期、探針、標籤和調度]]：元件之外，Pod 的生命週期和調度
%% AI 管理區：結束 %%
