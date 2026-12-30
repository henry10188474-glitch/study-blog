---
title: K8s 4 Kubernetes 常用物件和 kubectl 指令
date: 2026-12-20
tags:
  - 虛擬化
description: "Pod、Deployment、Service、Ingress、ConfigMap、Secret、Namespace 和儲存各是什麼，一份 nginx 的 YAML 範例和常用 kubectl 指令"
aliases:
  - "容器與 Kubernetes/Kubernetes 常用物件和 kubectl 指令"
draft: false
---

> [!abstract] 這篇在整理什麼
> Kubernetes 裡的東西都叫「物件（Object）」，用 YAML 描述。這篇整理最常用的幾種，再用一個 nginx 網站當例子，最後是常用指令。

## 一、物件之間的關係

```mermaid
flowchart TB
  U[使用者] --> ING[Ingress<br/>照網址分流]
  ING --> SVC[Service<br/>固定的名字和入口]
  SVC --> P1[Pod]
  SVC --> P2[Pod]
  SVC --> P3[Pod]
  DEP[Deployment<br/>replicas: 3] --> RS[ReplicaSet]
  RS --> P1
  RS --> P2
  RS --> P3
  CM[ConfigMap / Secret] -.設定.-> P1
```

## 二、最常用的物件

**Pod**

- Kubernetes 能管理的**最小單位**，裡面放一個（偶爾多個）容器。

> [!note]- 點開看細節
> - 同一個 Pod 裡的容器共用網路，可以用 localhost 互連。
>
> - Pod 是「用完就丟」的，掛了不會修，是開一個新的取代，**IP 也會變**。所以通常不直接開 Pod，交給 Deployment 管。

**ReplicaSet**

- 確保同一種 Pod 隨時有指定的數量。通常不用自己寫，Deployment 會幫你建。

**Deployment**

- 最常用的物件。寫好要用哪個映像檔、要幾份（replicas），它負責開 Pod、維持數量、滾動更新和回到上一版。

**Service**

- Pod 的 IP 會一直變，Service 給它們一個**固定的名字和 IP**，再把流量分給後面的 Pod。

> [!note]- 點開看細節
> - 叢集裡的程式直接用 Service 名稱就連得到，跟 compose 用服務名稱互連的概念一樣。
>
> | Service 類型 | 誰連得到 | 用在哪 |
> |---|---|---|
> | ClusterIP（預設） | 只有叢集裡面 | 後端、資料庫 |
> | NodePort | 每台節點開一個埠（30000～32767） | 練習、測試 |
> | LoadBalancer | 雲端幫你開一個負載平衡器 | 在 EKS、GKE 上對外服務 |

**Ingress**

- 對外的 HTTP 入口，可以照網域或網址路徑分流，例如 `/api` 送到後端、`/` 送到前端，也可以在這裡設定 HTTPS 憑證。

- 要另外裝 Ingress Controller（例如 ingress-nginx）才會生效。

**ConfigMap 和 Secret**

- **ConfigMap**：放一般設定，例如環境變數、設定檔內容。

- **Secret**：放密碼、金鑰。

> [!warning] Secret 不是加密
> Secret 的內容預設只是 base64 **編碼**，任何人拿到都能直接解回來，不是加密。Secret 的 YAML 不要推上 GitHub，叢集的存取權限也要管好。

**Namespace**

- 把叢集切成好幾個區域，例如 `dev`、`prod`，名稱不會互相撞到，權限也可以分開設。

> [!note]- 點開看細節
> **儲存：PersistentVolume 和 PersistentVolumeClaim**
>
> - Pod 刪掉，裡面的檔案就不見，跟容器一樣（[[容器 2-2 重建容器與掛載主機資料夾]] 遇過）。
>
> - **PV（PersistentVolume）**：一塊真正的儲存空間，例如雲端硬碟。
>
> - **PVC（PersistentVolumeClaim）**：Pod 用來「申請」儲存空間的單子，寫要多大，Kubernetes 幫你找合適的 PV。

**其他會看到的**

| 物件 | 用途 |
|---|---|
| StatefulSet | 有狀態的服務（資料庫），每個 Pod 有固定的名字和自己的儲存 |
| DaemonSet | 每台節點都要跑一個，例如收日誌、監控的 node exporter |
| Job / CronJob | 跑一次就結束的工作，CronJob 是定時跑，例如每天半夜備份 |

## 三、YAML 範例：一個 nginx 網站
> [!note]- 點開看細節
> ```yaml
> apiVersion: apps/v1
> kind: Deployment
> metadata:
>   name: web
> spec:
>   replicas: 3
>   selector:
>     matchLabels:
>       app: web
>   template:
>     metadata:
>       labels:
>         app: web
>     spec:
>       containers:
>         - name: nginx
>           image: nginx:alpine
>           ports:
>             - containerPort: 80
> ---
> apiVersion: v1
> kind: Service
> metadata:
>   name: web
> spec:
>   selector:
>     app: web
>   ports:
>     - port: 80
>       targetPort: 80
> ```

- `apiVersion`、`kind`：這是哪一種物件。

> [!note]- 點開看細節
> - `metadata.name`：物件的名字。
>
> - `replicas: 3`：要 3 個 Pod。
>
> - `selector` 和 `labels`：用標籤配對。Deployment 靠 `app: web` 認得自己的 Pod，Service 也靠同一個標籤找到要送流量給誰。**標籤寫不一樣，Service 就找不到 Pod**，這是新手最常錯的地方。
>
> - `---`：一個檔案裡放好幾個物件，用三條線隔開。
>
> - Service 的 `port` 是 Service 自己的埠，`targetPort` 是 Pod 裡容器的埠。

## 四、常用 kubectl 指令

| 想做的事 | 指令 |
|---|---|
| 照 YAML 建立或更新 | `kubectl apply -f web.yaml` |
| 照 YAML 刪掉 | `kubectl delete -f web.yaml` |
| 看 Pod、Deployment、Service | `kubectl get pods`、`kubectl get deploy`、`kubectl get svc` |
| 一次看全部 | `kubectl get all` |
| 看詳細狀態和事件（找錯誤用） | `kubectl describe pod Pod名稱` |
| 看日誌 | `kubectl logs Pod名稱` |
| 進到容器裡 | `kubectl exec -it Pod名稱 -- sh` |
| 改份數 | `kubectl scale deploy web --replicas=5` |
| 換映像檔版本 | `kubectl set image deploy/web nginx=nginx:1.27-alpine` |
| 看更新進度／回到上一版 | `kubectl rollout status deploy/web`／`kubectl rollout undo deploy/web` |
| 從自己電腦連進叢集測試 | `kubectl port-forward svc/web 8080:80` |
| 指定 Namespace | 指令後面加 `-n 名稱` |

> [!note]- 點開看細節
> > [!tip] 跟 Docker 指令對照
> > `docker ps` → `kubectl get pods`；`docker logs` → `kubectl logs`；`docker exec -it` → `kubectl exec -it`。大部分都是換個開頭。

## 五、常見的 Pod 狀態

| 狀態 | 意思 | 先查什麼 |
|---|---|---|
| Pending | 還沒被排到節點上 | 資源不夠？`describe` 看事件 |
| ContainerCreating | 正在下載映像檔、建立容器 | 等一下，太久就 `describe` |
| Running | 正常在跑 | — |
| CrashLoopBackOff | 容器一開就掛，一直重開 | `kubectl logs` 看程式錯誤 |
| ImagePullBackOff | 映像檔抓不下來 | 名稱或標籤打錯？私有倉庫沒給權限？ |

## 六、小遊戲：Kubernetes 的元件和物件

☸️ 你是叢集維運新手：追蹤 Pod 怎麼生出來、把元件拖到控制平面或工作節點，再翻牌做物件小抄。

<iframe src="../../static/animations/k8s-game.html" width="100%" height="460" style="border:0;border-radius:8px" loading="lazy" title="Kubernetes 小遊戲"></iframe>

## 本章重點

- Pod 是最小單位，Deployment 管 Pod 要幾個、怎麼更新，Service 給 Pod 一個固定的入口。
- Ingress 把外面的網址導到不同的 Service。
- ConfigMap 放一般設定，Secret 放密碼這類敏感資料。
- Namespace 把一個叢集分成好幾個區域。
- 一份 YAML 寫清楚要什麼物件，再用 kubectl 套用和查看。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[K8s 2 Kubernetes 入門，架構和為什麼需要它]]
- 下一篇：[[K8s 6 從 Docker Compose 到 Kubernetes]]
- 回到目錄：[[1 觀念筆記/5 容器與 Kubernetes/index|容器與 Kubernetes]]

## 相關筆記

- [[K8s 2 Kubernetes 入門，架構和為什麼需要它]]
- [[K8s 6 從 Docker Compose 到 Kubernetes]]
- [[容器實作紀錄總覽]]
- [[K8s 5 Kubernetes Pod 進階觀念，生命週期、探針、標籤和調度]]：探針、Label、Namespace 和調度的細節
- [[K8s 7 在 Kubernetes 上架 WordPress，ConfigMap、Secret、HostPath 和 Service 怎麼串]]：用 ConfigMap、Secret、Service 架一個 WordPress
%% AI 管理區：結束 %%
