---
title: K8s 3 Kubernetes 安裝方式比較，minikube、kubeadm、kind 和 Vagrant
date: 2026-12-25
tags:
  - 虛擬化
description: "整理講義裡四種建 K8s 練習環境的方法：minikube 單機、kubeadm 自己架三台叢集、kind 用容器當節點、Vagrant 一次開好三台 VM，各適合什麼情況"
aliases:
  - "容器與 Kubernetes/Kubernetes 安裝方式比較，minikube、kubeadm、kind 和 Vagrant"
draft: false
---

> [!abstract] 這篇在整理什麼
> 講義的「kubernetes 安裝」那一章，一口氣介紹了好幾種建 K8s 的方法，第一次看很容易搞混。這篇把它們放在一起比較，觀念和步驟整理自講義，我還沒有實際照著裝過。

## 一、為什麼有這麼多種裝法

K8s 本身是一群元件（API Server、etcd、kubelet……），要讓它們跑起來，至少要有「控制平面」和「工作節點」。差別只在這些節點放在哪裡：

> [!note]- 點開看細節
> | 方法 | 節點是什麼 | 節點數 | 適合 |
> |---|---|---|---|
> | minikube | 一台 VM 或一個容器 | 1 台 | 自己電腦上快速練習 |
> | kubeadm | 真的 VM 或實體機 | 自己決定，講義用 3 台 | 想了解叢集怎麼組起來，最接近正式環境 |
> | kind | Docker 容器假裝成節點 | 講義用 3 個（1 控制平面＋2 工作節點） | 一台主機就能模擬多節點，開很快 |
> | Vagrant＋腳本 | Vagrant 開的 VM | 3 台 | 課堂用，一次把環境準備好 |

```mermaid
flowchart LR
  subgraph one [一台就好]
    mk[minikube]:::local
  end
  subgraph multi [模擬多台]
    kind[kind<br/>容器當節點]:::local
  end
  subgraph real [真的多台 VM]
    kadm[kubeadm<br/>自己一步一步裝]:::cloud
    vg[Vagrant＋腳本<br/>一次開好]:::cloud
  end
  mk -->|想練多節點| kind -->|想懂叢集怎麼組| kadm
  vg -.->|背後也是用 kubeadm| kadm
  classDef local fill:#dbeafe,stroke:#2563eb,color:#172554
  classDef cloud fill:#dcfce7,stroke:#16a34a,color:#052e16
```

## 二、minikube：一台就能練

minikube 會在主機上開一個單節點的 K8s，控制平面和工作節點都在同一台。

> [!note]- 點開看細節
> 講義提到兩種開法：
>
> - **用 KVM 開一台 VM**：`minikube start --vm-driver kvm2`，主機要先裝好 KVM 相關套件
>
> - **用 Docker 開**：`minikube start --driver=docker`，不用另外開 VM，比較簡單
>
> 另外要裝 **kubectl**，這是用來跟叢集溝通的指令工具，不管哪種裝法都需要。想重來的話，把家目錄裡的 `.minikube` 資料夾刪掉再重新 start。
>
> minikube 適合第一次碰 K8s、只想練 `kubectl` 指令，但它只有一個節點，練不到「Pod 被排到不同節點」這種事。

## 三、kubeadm：自己架一個三台的叢集

這是講義 Lab8 的做法，準備三台 VM：一台 master（控制平面），兩台 node（工作節點）。步驟最多，但最能看懂叢集是怎麼組起來的。

### 1. 三台都要做的環境準備

- **關掉 swap**：`swapoff -a`，kubelet 預設不允許開著 swap

> [!note]- 點開看細節
> - **關掉 SELinux 和防火牆**：練習環境先關掉，避免擋到元件之間的連線
>
> - **調整系統參數**：讓橋接的流量會經過 iptables、開啟 IP 轉發（`net.ipv4.ip_forward = 1`）
>
> - **載入核心模組**：`br_netfilter`，以及 kube-proxy 要用 ipvs 模式時的 `ip_vs` 系列
>
> - **裝容器執行環境**和 **kubeadm、kubelet、kubectl** 三個套件，並把 kubelet 設成開機啟動

### 2. 在 master 初始化

```bash
kubeadm init --service-cidr 10.96.0.0/12 --pod-network-cidr <Pod 用的網段>
```

- `--service-cidr`：Service 的虛擬 IP 要從哪個網段發

> [!note]- 點開看細節
> - `--pod-network-cidr`：Pod 的 IP 要從哪個網段發
>
> 初始化完成後，畫面會印出兩樣重要的東西：一是把設定檔（kubeconfig）複製到使用者家目錄的指令，二是一行 `kubeadm join ...`，**要留下來**，工作節點加入叢集時要用。

### 3. 裝 Pod 網路，再讓 node 加入

master 初始化完，還要裝一個 Pod 網路外掛（CNI），Pod 之間才連得到。接著在兩台 node 執行剛剛留下的 `kubeadm join`，最後在 master 用 `kubectl get nodes` 看到三台都是 Ready 就完成了。

> [!warning] 講義裡要注意的地方
> - 講義這一章的版本號不太一致：repo 設定寫 1.24，安裝指令卻是 `kubelet-1.18.0`。照著做的時候，三個套件和 repo 的版本要統一。
> - K8s 從 1.24 開始拿掉了直接接 Docker Engine 的元件（dockershim），用 1.24 以後的版本時，容器執行環境要用 containerd，或另外裝轉接的元件。講義前面寫的是裝 docker-ce，這裡要特別留意。
> - 1.24 不是最新版，自己練的時候可以先查官方文件目前支援的版本。

## 四、kind：用容器假裝成節點

kind 是 **Kubernetes in Docker** 的縮寫，每個「節點」其實是一個 Docker 容器。所以一台主機就能開出三個節點的叢集，而且建立和刪除都很快，Codespaces 也能用。

> [!note]- 點開看細節
> 講義 Lab10 用一個設定檔開出三個節點：
>
> ```yaml
> kind: Cluster
> apiVersion: kind.x-k8s.io/v1alpha4
> networking:
>   kubeProxyMode: "ipvs"
> nodes:
> - role: control-plane
>   extraPortMappings:
>   - containerPort: 30000
>     hostPort: 30000
> - role: worker
> - role: worker
> ```
>
> （講義的檔案比較長，這裡只留重點。）
>
> - `nodes`：一個 `control-plane`、兩個 `worker`，就是一台 master 兩台 node
>
> - `extraPortMappings`：節點是容器，外面連不進去，要把主機的埠對應到節點的埠。之後 Service 用 NodePort 開 30000 埠，主機的 30000 才連得到
>
> - 講義的檔案還有 `extraMounts`，把主機的 `/data` 掛進節點，讓之後的資料可以存在主機上
>
> 建立叢集只要一行：
>
> ```bash
> kind create cluster --config kind-three-node-cluster.yaml
> ```

## 五、Vagrant：課堂上一次開好三台

課堂的做法是用 Vagrant 在 VirtualBox 上自動開三台 VM（master、node1、node2），再到 master 執行老師準備好的腳本：

> [!note]- 點開看細節
> 1. 第一個腳本設定三台的環境，就是第三段的那些準備工作
>
> 2. 第二個腳本部署 K8s 叢集，背後一樣是 kubeadm
>
> 3. 最後用 `kubectl get nodes` 確認三台都 Ready
>
> 好處是不用一行一行打，壞了可以砍掉重開。不過也因為都是腳本做的，自己最好看過一次 kubeadm 的手動流程，才知道腳本在做什麼。

## 本章重點

- **只想練指令**：minikube 或 kind

> [!note]- 點開看細節
> - **想練多節點、調度、Service**：kind，一台主機就夠
>
> - **想真的懂叢集怎麼組**：照 kubeadm 手動裝一次
>
> - **不管哪一種**：kubectl 的版本最好跟叢集一樣，或只差一個小版本

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[K8s 6 從 Docker Compose 到 Kubernetes]]
- 下一篇：[[K8s 5 Kubernetes Pod 進階觀念，生命週期、探針、標籤和調度]]
- 回到目錄：[[1 觀念筆記/5 容器與 Kubernetes/index|容器與 Kubernetes]]

## 相關筆記

- [[K8s 2 Kubernetes 入門，架構和為什麼需要它]]：控制平面和工作節點各有哪些元件
- [[K8s 5 Kubernetes Pod 進階觀念，生命週期、探針、標籤和調度]]：叢集裝好之後，Pod 怎麼被排到節點上
- [[K8s 7 在 Kubernetes 上架 WordPress，ConfigMap、Secret、HostPath 和 Service 怎麼串]]：用三節點叢集架一個部落格
- [[容器 1-1 建立環境與確認 Docker]]：kind 和 minikube 的 Docker 模式都要先有 Docker
%% AI 管理區：結束 %%
