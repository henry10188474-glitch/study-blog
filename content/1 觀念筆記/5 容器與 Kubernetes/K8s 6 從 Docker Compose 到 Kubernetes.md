---
title: K8s 6 從 Docker Compose 到 Kubernetes
date: 2026-12-20
tags:
  - 虛擬化
  - 虛擬化/Docker
description: "compose.yaml 的每個設定在 Kubernetes 裡對應什麼，拿容器 5-3 的網站和檢查服務改寫成 Kubernetes 的 YAML"
aliases:
  - "容器與 Kubernetes/從 Docker Compose 到 Kubernetes"
draft: false
---

> [!abstract] 這篇在整理什麼
> 已經會寫 compose.yaml 了，學 Kubernetes 最快的方法就是拿熟悉的東西對照。這篇把 compose 的設定一個一個對到 Kubernetes，再拿 [[容器 5-3 用 compose 讓兩個服務互相找到]] 的例子改寫一次。

## 一、設定對照表

```mermaid
flowchart LR
  subgraph compose [compose.yaml]
    s1[services 裡的一個服務]:::a
    e1[environment]:::a
    v1[volumes]:::a
    b1[build]:::a
  end
  subgraph k8s [Kubernetes]
    d[Deployment<br/>跑起來、維持數量]:::g
    sv[Service<br/>固定名字、分流]:::g
    cm[ConfigMap／Secret]:::g
    pvc[PVC]:::g
    no[沒有對應<br/>映像檔要先推到倉庫]:::r
  end
  s1 --> d
  s1 --> sv
  e1 --> cm
  v1 --> pvc
  b1 --> no
  classDef a fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
  classDef g fill:#dcfce7,stroke:#16a34a,color:#14532d
  classDef o fill:#fef3c7,stroke:#d97706,color:#78350f
  classDef p fill:#ede9fe,stroke:#7c3aed,color:#3b0764
  classDef r fill:#fee2e2,stroke:#dc2626,color:#7f1d1d
  classDef gray fill:#f1f5f9,stroke:#64748b,color:#0f172a
```

| compose.yaml | Kubernetes | 差在哪 |
|---|---|---|
| `services:` 底下的一個服務 | 一個 **Deployment** + 一個 **Service** | Kubernetes 把「跑起來」和「讓別人找到」拆成兩個物件 |
| `image:` | Pod 範本裡的 `image:` | 一樣 |
| `build:` | **沒有** | Kubernetes 不幫你建置，映像檔要先推到倉庫（Docker Hub、ECR） |
| `ports: "8080:80"` | Service 的 `port` / `targetPort`，對外再用 NodePort、LoadBalancer 或 Ingress | 不會直接佔用主機的埠 |
| `environment:` | `env:`，或放在 **ConfigMap**、**Secret** | 設定和映像檔分開管 |
| `volumes:` 掛主機資料夾 | **PVC**，或把設定檔放 ConfigMap 掛進去 | Pod 可能被排到任何一台節點，不能依賴某台主機的資料夾 |
| `depends_on:` | **沒有直接對應** | 改用 readinessProbe、initContainer，或讓程式自己重試 |
| `restart: always` | 預設就會 | Deployment 本來就會一直維持 Pod 數量 |
| `healthcheck:` | `livenessProbe`、`readinessProbe` | 分成「活著嗎」和「準備好接流量了嗎」兩種 |
| 用服務名稱互連（`http://cxcxc-web`） | 用 **Service 名稱**互連 | 概念一樣，叢集 DNS 會解析 Service 名稱 |
| 沒有 | `replicas: 3` | 一個設定就能開好幾份 |
| `docker compose up -d` | `kubectl apply -f 檔案` | — |
| `docker compose down` | `kubectl delete -f 檔案` | — |

## 二、拿容器 5-3 改寫

原本的 compose：

```yaml
services:
  cxcxc-web:
    build:
      context: .
      dockerfile: web/Dockerfile
    ports:
      - "8080:80"
  cxcxc-checker:
    image: curlimages/curl
    command: sh -c 'while true; do curl -s -o /dev/null -w "%{http_code}\n" http://cxcxc-web/healthz; sleep 10; done'
```

改成 Kubernetes：

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: cxcxc-web
spec:
  replicas: 2
  selector:
    matchLabels:
      app: cxcxc-web
  template:
    metadata:
      labels:
        app: cxcxc-web
    spec:
      containers:
        - name: web
          image: 自己的帳號/cxcxc-web:v2
          ports:
            - containerPort: 80
          readinessProbe:
            httpGet:
              path: /healthz
              port: 80
---
apiVersion: v1
kind: Service
metadata:
  name: cxcxc-web
spec:
  selector:
    app: cxcxc-web
  ports:
    - port: 80
      targetPort: 80
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: cxcxc-checker
spec:
  replicas: 1
  selector:
    matchLabels:
      app: cxcxc-checker
  template:
    metadata:
      labels:
        app: cxcxc-checker
    spec:
      containers:
        - name: checker
          image: curlimages/curl
          command: ["sh", "-c", "while true; do curl -s -o /dev/null -w '%{http_code}\\n' http://cxcxc-web/healthz; sleep 10; done"]
```

- **`build` 不見了**：映像檔要先 `docker build`、`docker push` 推上倉庫，就是 [[容器 4-1 把映像檔推上 Docker Hub]] 做的事。`image` 寫倉庫裡的名字。

- **`replicas: 2`**：網站開兩份，Service 會把 checker 的請求分給這兩個 Pod，一個掛了另一個還在。

- **Service 名稱叫 `cxcxc-web`**：所以 checker 裡的網址 `http://cxcxc-web/healthz` 完全不用改，這就是 compose 和 Kubernetes 最像的地方。

- **readinessProbe**：Kubernetes 會自己去打 `/healthz`，回 200 才把流量送進來。等於把 5-1 做的健康檢查交給 Kubernetes 用。

- **8080 不見了**：Service 預設只在叢集裡面。要從自己電腦看，可以用 `kubectl port-forward svc/cxcxc-web 8080:80`。

> [!note] 這份 YAML 我還沒實際跑過
> 這篇是照 compose 對照整理的寫法，之後課程練到 Kubernetes 再實際跑一次，有出入再回來修正。

## 三、什麼時候該換到 Kubernetes

- **Compose 就夠了**：只有一台主機、服務不多、自己練習或小型專案。

- **該考慮 Kubernetes**：要跑在很多台機器上、要不停機更新、要自動擴展、團隊很多人一起維護很多服務。

> [!tip] 有轉換工具
> 有一個叫 Kompose 的工具，可以把 compose.yaml 自動轉成 Kubernetes 的 YAML。轉出來的通常還要自己調整，但拿來對照學習很方便。

## 本章重點

- compose.yaml 的每個設定在 Kubernetes 裡都有對應的物件，例如 services 對應 Deployment 加 Service。
- 拿容器 5-3 的網站和檢查服務改寫，服務名稱一樣可以拿來互相連線。
- 只有一台主機、服務不多時 Compose 就夠了，要跨多台、要自我修復時再換 Kubernetes。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[K8s 4 Kubernetes 常用物件和 kubectl 指令]]
- 下一篇：[[K8s 3 Kubernetes 安裝方式比較，minikube、kubeadm、kind 和 Vagrant]]
- 回到目錄：[[1 觀念筆記/5 容器與 Kubernetes/index|容器與 Kubernetes]]

## 相關筆記

- [[容器 5-3 用 compose 讓兩個服務互相找到]]：原本的 compose 版本
- [[K8s 4 Kubernetes 常用物件和 kubectl 指令]]
- [[K8s 2 Kubernetes 入門，架構和為什麼需要它]]
- [[K8s 7 在 Kubernetes 上架 WordPress，ConfigMap、Secret、HostPath 和 Service 怎麼串]]：另一個兩個服務互連的例子：WordPress＋MariaDB
%% AI 管理區：結束 %%
