---
title: K8s 7 在 Kubernetes 上架 WordPress，ConfigMap、Secret、HostPath 和 Service 怎麼串
date: 2026-12-25
tags:
  - 虛擬化
description: "整理講義的 WordPress＋MariaDB 範例：用 NFS 讓每台節點看到同一份資料、ConfigMap 和 Secret 變成環境變數、HostPath 存資料、Service 讓兩個 Pod 互相找到，以及備份還原和範例裡要注意的地方"
aliases:
  - "容器與 Kubernetes/在 Kubernetes 上架 WordPress，ConfigMap、Secret、HostPath 和 Service 怎麼串"
draft: false
---

> [!abstract] 這篇在整理什麼
> 講義最後用一個部落格當練習：一個 WordPress 網站加一個 MariaDB 資料庫，把前面學的 ConfigMap、Secret、Volume、Service 全部用上。我還沒有實際做過這個 Lab，這篇是把流程和觀念先整理起來，最後也列出範例裡我覺得要注意的地方。

## 一、整個架構

```mermaid
flowchart LR
  user[瀏覽器]:::person --> websvc[Service myweb<br/>NodePort]:::cloud --> web[Pod myweb<br/>WordPress]:::local
  web --> dbsvc[Service mydb<br/>3306]:::cloud --> db[Pod mydb<br/>MariaDB]:::local
  cm[ConfigMap]:::step -.-> web
  sec[Secret]:::step -.-> db
  web --> d1[/data/wordpress/]:::bad
  db --> d2[/data/db/]:::bad
  classDef person fill:#ede9fe,stroke:#7c3aed,color:#2e1065
  classDef local fill:#dbeafe,stroke:#2563eb,color:#172554
  classDef cloud fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef step fill:#fef3c7,stroke:#d97706,color:#451a03
  classDef bad fill:#fee2e2,stroke:#dc2626,color:#450a0a
```

- 瀏覽器連到 **Service myweb**（NodePort），再轉到 WordPress 的 Pod

> [!note]- 點開看細節
> - WordPress 要連資料庫時，連的是 **Service mydb** 這個名字，不是資料庫 Pod 的 IP
>
> - 帳號密碼這些設定，從 **ConfigMap** 和 **Secret** 變成容器的環境變數
>
> - 兩個 Pod 的資料都存在節點的 `/data` 底下（**HostPath**），Pod 重建資料也還在
>
> 如果對照 [[容器 4-2 用 compose 管理寫作環境|compose]]，就是把 compose 裡的 `environment`、`volumes`、`ports` 拆成 K8s 的幾種物件。

## 二、先準備共用資料夾：NFS

Pod 可能被排到任何一台節點，如果資料只存在某一台的 `/data`，Pod 換到別台就讀不到了。講義的做法是：

> [!note]- 點開看細節
> 1. 在 master 建 `/data/db` 和 `/data/wordpress`，用 NFS 分享出去
>
> 2. 兩台 node 都把 master 的 `/data` 掛到自己的 `/data`（寫進 `/etc/fstab`，開機自動掛）
>
> 3. 這樣三台看到的 `/data` 是同一份，Pod 不管排到哪台，資料都一樣

## 三、資料庫：MariaDB

### 1. 先準備設定和密碼

- **ConfigMap**：放不敏感的設定，例如時區 `TZ=Asia/Taipei`

> [!note]- 點開看細節
> - **Secret**：放密碼，例如資料庫的 root 密碼
>
> ```bash
> kubectl create configmap mydb-env --from-literal=TZ="Asia/Taipei"
> kubectl create secret generic mydb-pwd --from-literal=MYSQL_ROOT_PASSWORD=<密碼>
> ```
>
> ConfigMap 的名字要小寫字母開頭，而且不能有底線 `_`，所以檔名是 `mydb_env`，物件名稱要寫成 `mydb-env`。

### 2. 建立 Deployment，第一次會失敗

```bash
kubectl create deployment mydb --image=mariadb:10.5
```

這樣建出來的 Pod 會起不來，因為 MariaDB 一定要有 root 密碼，而我們還沒給它。這是講義故意安排的：要學會用 `kubectl describe pod` 和 `kubectl logs` 看出原因。

### 3. 把密碼和設定變成環境變數

在 Deployment 的容器設定裡加上 `env`，從 Secret 和 ConfigMap 拿值：

> [!note]- 點開看細節
> ```yaml
> env:
> - name: MYSQL_ROOT_PASSWORD
>   valueFrom:
>     secretKeyRef:
>       name: mydb-pwd
>       key: MYSQL_ROOT_PASSWORD
> - name: TZ
>   valueFrom:
>     configMapKeyRef:
>       name: mydb-env
>       key: TZ
> ```
>
> `secretKeyRef` 是從 Secret 拿，`configMapKeyRef` 是從 ConfigMap 拿，YAML 裡不會出現密碼本身。

### 4. 資料存到節點上（HostPath）

> [!note]- 點開看細節
> ```yaml
> volumeMounts:
> - mountPath: /var/lib/mysql
>   name: mydb-data
> volumes:
> - name: mydb-data
>   hostPath:
>     path: /data/db
>     type: Directory
> ```

容器裡 MariaDB 存資料的 `/var/lib/mysql`，對應到節點的 `/data/db`。之後進到容器建一個 WordPress 要用的資料庫：

```bash
kubectl exec -it <mydb 的 Pod 名稱> -- bash
mysql -uroot -p
create database wp;
```

### 5. 開 Service

```bash
kubectl expose deployment mydb --port=3306
```

這樣叢集裡就有一個叫 `mydb` 的 Service，WordPress 用 `mydb` 這個名字就能連到資料庫，就算資料庫的 Pod 重建、IP 變了也沒關係。

## 四、網站：WordPress

1. **ConfigMap 放連線設定**：資料庫名稱 `wp`、使用者、主機 `mydb`（就是剛剛的 Service 名字）

> [!note]- 點開看細節
> 2. **建立 Deployment**：`kubectl create deployment myweb --image=wordpress`，再用 `configMapKeyRef` 把設定變成環境變數
>
> 3. **資料存到節點**：容器的 `/var/www/html` 對應到節點的 `/data/wordpress`
>
> 4. **開 Service 並改成 NodePort**：`kubectl expose deployment myweb --port=80`，再用 `kubectl edit svc myweb` 把 type 從 ClusterIP 改成 NodePort
>
> 5. **打開網站**：`kubectl get svc` 看系統配給的埠號，用瀏覽器連「任一台節點的 IP：那個埠號」，三台都連得到
>
> 因為資料庫的設定都從環境變數帶進去了，WordPress 的安裝畫面不會再問資料庫要怎麼連，直接進到設定網站的步驟。

## 五、備份和還原

講義最後一個 Lab 練的是把設定匯出成 YAML，刪掉再還原：

> [!note]- 點開看細節
> ```bash
> kubectl get deployments mydb -o yaml > deploy-mydb.yaml    # 備份
> kubectl delete deployment mydb                              # 刪掉，網站會連不上
> kubectl apply -f deploy-mydb.yaml                           # 還原
> ```
>
> 因為資料存在節點的 `/data`，Deployment 刪掉再還原，文章和資料庫內容都還在。這跟暖身賽很像：主機被刪了，但存檔碟還在，重建後世界就回來了。

## 六、範例裡要注意的地方

講義的目的是練習，有些寫法照抄到正式環境會有問題：

> [!note]- 點開看細節
> - **WordPress 的資料庫密碼放在 ConfigMap**：ConfigMap 是給不敏感的設定用的，密碼應該跟 MariaDB 一樣放 Secret。講義 Lab13 的 YAML 裡，MariaDB 的密碼也變成從 ConfigMap 拿，跟 Lab12 用 Secret 的寫法不一致，照做的時候要選一種統一
>
> - **Secret 不是加密**：Secret 的內容只是用 base64 編碼，講義也示範了一行指令就能解回原本的密碼。有權限讀 Secret 的人就看得到，所以要搭配權限控管
>
> - **HostPath 適合練習**：正式環境通常用 PersistentVolume 和 PersistentVolumeClaim，讓 K8s 自己管儲存，不用綁在節點的某個資料夾
>
> - **資料庫不要用 NodePort**：講義 Lab14 有把 mydb 改成 NodePort，這樣叢集外也連得到資料庫。WordPress 在叢集裡面，用 ClusterIP 就夠了
>
> - **映像檔版本**：講義有的地方寫 `mariadb:10.5`，有的寫 `mariadb:latest`。最好固定版本，免得哪天 latest 更新了行為不一樣，這跟暖身賽把 Luanti 固定在 5.18.1 是同一個道理

## 本章重點

- Pod 可能被排到任何一台節點，所以先用 NFS 讓每台都看得到同一份資料。
- ConfigMap 放一般設定、Secret 放密碼，兩個都變成容器的環境變數。
- WordPress 用 Service 的名字連到 MariaDB，不用管對方的 IP。
- 把設定匯出成 YAML，就能刪掉再還原。
- 講義的寫法是練習用的，正式環境要注意密碼存放和資料存放的方式。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[K8s 5 Kubernetes Pod 進階觀念，生命週期、探針、標籤和調度]]
- 回到目錄：[[1 觀念筆記/5 容器與 Kubernetes/index|容器與 Kubernetes]]

## 相關筆記

- [[K8s 6 從 Docker Compose 到 Kubernetes]]：compose 的設定在 K8s 對應哪個物件
- [[K8s 4 Kubernetes 常用物件和 kubectl 指令]]：ConfigMap、Secret、Service 的基本介紹
- [[K8s 3 Kubernetes 安裝方式比較，minikube、kubeadm、kind 和 Vagrant]]：講義用三節點叢集跑這個範例
- [[容器 5-3 用 compose 讓兩個服務互相找到]]：用服務名稱互相連線，跟 Service 的道理一樣
- [[暖身賽 R2 演練篇，主機被刪、重建、停機和灌記憶體]]：資料放在另外的碟，主機重建資料還在
%% AI 管理區：結束 %%
