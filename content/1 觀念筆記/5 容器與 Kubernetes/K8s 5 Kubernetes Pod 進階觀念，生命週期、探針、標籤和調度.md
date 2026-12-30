---
title: K8s 5 Kubernetes Pod 進階觀念，生命週期、探針、標籤和調度
date: 2026-12-25
tags:
  - 虛擬化
description: "指令型和聲明型管理、Pod 的五種狀態和重啟策略、存活和就緒探針、Label 和 Annotation、Namespace，以及 nodeSelector、親和性、污點和容忍怎麼決定 Pod 放哪台"
aliases:
  - "容器與 Kubernetes/Kubernetes Pod 進階觀念，生命週期、探針、標籤和調度"
draft: false
---

> [!abstract] 這篇在整理什麼
> 「常用物件」那篇講的是 Pod、Deployment、Service 各是什麼。這篇整理講義裡更細的部分：Pod 什麼時候會被重開、K8s 怎麼知道 Pod 有沒有壞、怎麼決定 Pod 要放在哪一台。觀念整理自講義，我還沒有實際操作過。

## 一、指令型和聲明型

講義先分兩種管理方式：

> [!note]- 點開看細節
> - **指令型（Imperative）**：告訴系統「怎麼做」。例如「在 Server1 開一個 A、在 Server2 開一個 B」，一步一步下命令
>
> - **聲明型（Declarative）**：告訴系統「我要什麼」。例如「服務 A 要 5 個、服務 B 要 3 個」，怎麼做交給系統
>
> kubectl 對應三種用法：
>
> | 用法 | 例子 | 類型 |
> |---|---|---|
> | 命令式指令 | `kubectl create deployment nginx --image nginx` | 指令型 |
> | 命令式＋設定檔 | `kubectl create -f nginx.yaml` | 指令型 |
> | 聲明式＋設定檔 | `kubectl apply -f nginx.yaml` | 聲明型 |
>
> `create` 是「幫我建出來」，已經存在就會報錯；`apply` 是「讓它變成檔案寫的樣子」，不存在就建、存在就更新。K8s 最核心的「期望狀態」就是聲明型的想法。

## 二、Pod 自己不會復活

- **Pod 是 K8s 裡最小的單位**，不是容器。一個 Pod 可以有一個或多個容器，同一個 Pod 裡的容器共用網路和儲存

> [!note]- 點開看細節
> - **Pod 本身沒有自我修復的能力**。直接建一個 Pod，它被刪掉就沒了；要用 Deployment、ReplicaSet 這類控制器，照著 Pod 模板一直維持指定的數量，才會自動補回來
>
> 這點跟我之前以為的不一樣：自我修復靠的是控制器，不是 Pod 本身。

## 三、Pod 的五種狀態和重啟策略

### Pod 的狀態（phase）

| 狀態 | 意思 |
|---|---|
| Pending（擱置） | Pod 已經建立，但還有容器沒準備好，可能在等排節點或下載映像檔 |
| Running（運行中） | 已經放到某個節點上，至少有一個容器在跑 |
| Succeeded（成功） | 所有容器都正常結束，不會再重啟 |
| Failed（失敗） | 所有容器都結束了，而且至少有一個是失敗結束 |
| Unknown（未知） | 拿不到 Pod 的狀態，通常是跟那個節點連不上 |

### 重啟策略（restartPolicy）

容器掛掉之後要不要重開，由節點上的 kubelet 照這個設定處理：

> [!note]- 點開看細節
> - **Always**（預設）：不管怎麼結束都重開
>
> - **OnFailure**：失敗結束才重開
>
> - **Never**：都不重開
>
> 長期跑的服務（Deployment、DaemonSet）要用 Always；跑完就結束的工作（Job）用 OnFailure 或 Never。這跟 Docker compose 的 `restart: unless-stopped` 是類似的概念。

## 四、探針：K8s 怎麼知道容器壞了

容器「還在跑」不代表「正常」，程式可能卡住了。**探針（Probe）** 就是 kubelet 定期去檢查容器，有三種檢查方式：

> [!note]- 點開看細節
> - **ExecAction**：在容器裡執行一個指令，回傳 0 就算成功
>
> - **TCPSocketAction**：檢查某個埠有沒有開
>
> - **HTTPGetAction**：對某個網址發 HTTP 請求，狀態碼 200～399 就算成功
>
> 用途分兩種：
>
> | 探針 | 問的問題 | 失敗會怎樣 |
> |---|---|---|
> | livenessProbe（存活探針） | 這個容器還活著嗎？ | 把容器砍掉，照重啟策略重開 |
> | readinessProbe（就緒探針） | 這個容器可以接客了嗎？ | 不砍容器，但先從 Service 拿掉，不把流量送給它 |
>
> 講義的例子：容器啟動時建一個 `/tmp/healthy`，30 秒後刪掉；存活探針每 5 秒檢查這個檔案在不在，30 秒後檢查失敗，容器就被重開。
>
> ```yaml
> livenessProbe:
>   exec:
>     command: ["cat", "/tmp/healthy"]
>   initialDelaySeconds: 5
>   periodSeconds: 5
> ```
>
> - `initialDelaySeconds: 5`：容器啟動後等 5 秒才開始檢查
>
> - `periodSeconds: 5`：之後每 5 秒檢查一次
>
> 兩種探針可以一起用：就緒探針確保流量不會送到還沒準備好的容器，存活探針確保卡住的容器會被重開。

## 五、Label 和 Annotation

兩個都是 `key=value` 的標記，差在「K8s 會不會拿來用」：

> [!note]- 點開看細節
> - **Label（標籤）**：有辨識度，K8s 會用它來**篩選**。例如 Service 用 Label 找到要轉送的 Pod，也可以用 `-l` 篩選資源
>
> - **Annotation（註釋）**：沒有辨識度，K8s **不會**拿來篩選，只是給人看的備註，例如發行版本、負責人
>
> ```bash
> kubectl label nodes node1 env=dev --overwrite   # 加上或覆寫標籤
> kubectl label nodes node1 env-                  # key 後面加 - 是移除
> kubectl get nodes -l "env notin (stage)"        # 用標籤篩選
> kubectl annotate node master owner=695          # 加註釋
> ```
>
> 這跟 AWS 的標籤很像：暖身賽用 `Project=luanti-warmup` 篩出全組資源，就是 Label 的用法。

## 六、Namespace

**命名空間**是把一個叢集切成好幾個「虛擬的小叢集」，可以照專案或團隊分開：

> [!note]- 點開看細節
> - 同一個叢集裡，命名空間的名字不能重複
>
> - 可以用 Resource Quotas 限制一個命名空間能用多少資源。預設 K8s 不限制 Pod 的 CPU 和記憶體，一個 Pod 可能把整台節點吃滿
>
> - **刪掉命名空間，裡面所有的資源也會一起刪掉**，這點要小心，就跟暖身賽刪掉 CloudFormation 堆疊，裡面的主機一起不見是一樣的道理

## 七、調度：Pod 要放在哪一台

決定 Pod 放哪個節點的是控制平面的 **kube-scheduler**。預設它會自己算，但可以加條件：

```mermaid
flowchart LR
  pod[新的 Pod]:::step --> sch[kube-scheduler]:::cloud
  sch --> ns{nodeSelector<br/>標籤要符合}:::local
  sch --> na{nodeAffinity<br/>硬條件或偏好}:::local
  sch --> taint{有污點的節點<br/>Pod 要能容忍}:::bad
  ns --> node[選出節點]:::cloud
  na --> node
  taint --> node
  classDef local fill:#dbeafe,stroke:#2563eb,color:#172554
  classDef cloud fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef step fill:#fef3c7,stroke:#d97706,color:#451a03
  classDef bad fill:#fee2e2,stroke:#dc2626,color:#450a0a
```

### nodeSelector：指定節點

在 Pod 寫 `nodeSelector: env: prod`，就只會被放到有 `env=prod` 標籤的節點。最簡單，但只能「一定要符合」。

### 親和性（Affinity）：條件更彈性

- **nodeAffinity**：選節點，可以用 In、NotIn、Exists、Gt、Lt 這些條件

> [!note]- 點開看細節
>   - `requiredDuringScheduling...`：**硬條件**，不符合就不排
>
>   - `preferredDuringScheduling...`：**軟條件**，盡量排到符合的節點，可以設權重 1～100
>
> - **podAffinity**：想跟某些 Pod 放在一起（例如網站和快取放同一區，比較快）
>
> - **podAntiAffinity**：不想跟某些 Pod 放在一起（例如同一個服務的兩個副本分開放，一台掛了另一台還在）

### 污點（Taints）和容忍（Tolerations）

親和性是把 Pod「吸」到某些節點，污點剛好相反，是把 Pod「推」開：

> [!note]- 點開看細節
> - 節點被標上**污點**之後，Pod 除非有對應的**容忍**，否則不會被排過去
>
> - 污點的效果有三種：**NoSchedule**（不排過來）、**PreferNoSchedule**（盡量不排）、**NoExecute**（不排過來，而且已經在上面、沒有容忍的 Pod 也會被趕走）
>
> - **master 節點預設就有污點**，所以一般的 Pod 不會被放到 master 上，保留給 K8s 自己的元件。講義的練習是把這個污點拿掉，再觀察 Pod 會不會開始被排到 master

## 本章重點

- 指令型是一個一個下命令，聲明型是寫好 YAML 交給 Kubernetes，實務上用聲明型。
- Pod 自己不會復活，要靠 Deployment 這類控制器重建。
- 存活探針判斷要不要重開容器，就緒探針判斷能不能開始接流量。
- Label 用來分類和挑選 Pod，Annotation 放給人或工具看的說明。
- nodeSelector、親和性、污點和容忍決定 Pod 放到哪一台節點。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[K8s 3 Kubernetes 安裝方式比較，minikube、kubeadm、kind 和 Vagrant]]
- 下一篇：[[K8s 7 在 Kubernetes 上架 WordPress，ConfigMap、Secret、HostPath 和 Service 怎麼串]]
- 回到目錄：[[1 觀念筆記/5 容器與 Kubernetes/index|容器與 Kubernetes]]

## 相關筆記

- [[K8s 4 Kubernetes 常用物件和 kubectl 指令]]：Pod、Deployment、Service 基本介紹和 Pod 狀態排錯表
- [[K8s 2 Kubernetes 入門，架構和為什麼需要它]]：kube-scheduler、kubelet 是哪一層的元件
- [[K8s 3 Kubernetes 安裝方式比較，minikube、kubeadm、kind 和 Vagrant]]：多節點的叢集才練得到調度
- [[K8s 6 從 Docker Compose 到 Kubernetes]]：compose 的 healthcheck 對照探針
%% AI 管理區：結束 %%
