---
title: 網工班學習歷程
date: 2026-12-16
description: "雲端與資安工程師培訓班的學習筆記和實作紀錄，依分類整理"
---

這裡記錄我在雲端與資安工程師培訓班的學習筆記和實作心得，下面照主題分類，每篇後面是一句話的說明。

> [!tip] 怎麼找文章
> - 照下面的分類看，或點文章上方的標籤，會列出同一類的所有文章；所有分類在[[tags/|分類總覽]]。
> - 手機或視窗比較窄時，左邊的文章清單會收進左上角的「☰」。
> - 右上角的搜尋可以找關鍵字。
> - 系列文章的最下面有「系列導覽」，可以直接跳到上一篇、下一篇或回到目錄。

## 📚 分類一覽

文章分成兩大類：**觀念筆記**是上課內容和白板的整理，**實作紀錄**是照講義一步一步動手做的過程。

### 📖 觀念筆記

上課內容、老師白板和講義觀念的整理，照「網路與系統 → 雲端與 DevOps → 部落格」排。

| 大項 | 分類 | 內容 | 篇數 |
|---|---|---|---|
| 🌐 網路與系統 | [[網路與資安/index\|網路概論]] | 網路概論、封包分析、資安 | 9 |
| | [[Linux 系統/index\|Linux 系統]] | Linux 基礎、Shell Script、網路服務 | 4 |
| ☁️ 雲端與 DevOps | [雲端與 DevOps](./雲端/) | 雲端觀念、白板圖解、流程圖 | 11 |
| | [[容器與 Kubernetes/index\|容器與 Kubernetes]] | 容器和 K8s 觀念 | 7 |
| | [[指令速查/index\|指令速查]] | 白板圖解對應的指令和設定範例 | 2 |
| 📝 部落格 | [[部落格建置/index\|這個部落格怎麼建的]] | 部落格的設計和分工 | 4 |

### 🛠️ 實作紀錄

照講義一個動作一個動作做的紀錄，大致照上課順序排。

| 分類 | 內容 | 篇數 |
|---|---|---|
| [[部落格實作/index\|部落格實作]] | Git、GitHub Actions | 11 |
| [[容器實作/index\|容器實作]] | Docker | 11 |
| [[監控實作/index\|監控實作]] | Prometheus | 7 |
| [[AWS實作/index\|AWS 實作]] | AWS 上雲 | 11 |
| [[CloudFormation實作/index\|CloudFormation 實作]] | 用範本建 AWS 資源 | 4 |
| [[資料庫/index\|資料庫（SQL 和 RDS）]] | 白板觀念、PostgreSQL 實作、RDS 實作和兩者差異 | 11 |
| [[資安實作/index\|資安實作]] | Trivy 上線前資安檢查 | 2 |
| [[暖身賽/index\|暖身賽]] | Luanti 伺服器維運 | 2 |

## 📖 觀念筆記

### 🌐 網路概論

上課筆記，建議照順序讀；最後兩篇是封包分析和資訊安全課的重點整理。分類：[[tags/網路|網路]]

- [[1-1 網路的起源與組成]]：從傳統通訊到 ARPANET，整理類比與數位訊號、傳輸模式、常見網路設備與線材，以及 PAN、LAN、MAN、WAN 的差別
- [[1-2 OSI 七層模型]]：OSI 七層各自負責什麼、封裝與解封裝、每層的 PDU 名稱與對應設備，以及路由種類和四種網路拓樸
- [[2-1 乙太網路]]：乙太網路的歷史與特性、10Base 標準命名、訊框結構、MAC 位址格式、CSMA/CD 和 ARP 怎麼查到對方的 MAC
- [[2-2 IP、TCP、UDP]]：IP 的特性與 IPv4 位址分類、私有 IP、特殊位址、Ping 與 ICMP，UDP 和 TCP 的差別、三次交握，以及 DHCP、DNS、HTTP 和 IPv6 入門
- [[3-1 VLAN 與子網路切割]]：VLAN 解決什麼問題、802.1Q Tag 與 Access／Trunk Port；進制轉換、網路遮罩的用途，以及子網路切割、VLSM、CIDR 的算法和練習
- [[3-2 無線網路]]：無線網路的特性與問題、CSMA/CA 與 RTS/CTS、AP 與無線路由器等設備、頻段與頻道、Wi-Fi 4～7 標準，以及 WEP 到 WPA3 的加密演進
- [[VPN]]：VPN 是在公共網路上建立加密通道；整理 IPSec 三大安全特色、對稱與非對稱加密、HMAC、AH 與 ESP，以及 Cisco 和 AWS 的差別
- [[封包分析，用 Wireshark 看懂網路在傳什麼]]：用 Wireshark 過濾和拆解封包，看懂 ARP、ICMP、DNS、TCP 交握、FTP 和 HTTP
- [[資訊安全，從資訊蒐集到個人防護]]：資訊蒐集、常見網路攻擊、後門和漏洞、中間人、密碼破解、弱點掃描，每一種都附防禦方式

### 🐧 Linux 系統

上課講義的精簡整理，一個單元一小段。分類：[[tags/Linux|Linux]]

- [[Linux 基礎（上），從認識 Linux 到檔案權限]]：Linux 的由來和授權、目錄和找檔案、轉向和管線、vim、三種裝套件的方式、基本和特殊權限
- [[Linux 基礎（下），從帳號管理到排程和遠端服務]]：帳號群組、sudo、磁碟和 LVM、systemd、程序、連結、網路工具、cron、SSH、NFS
- [[Shell Script，從變數到函式]]：變數、引號、exit code、if、case、for、陣列、參數傳遞、while、function
- [[Linux 網路服務整合，防火牆到監控和備份]]：pfSense、DHCP、DNS、nginx 負載平衡、fail2ban、RAID 和 NAS、LibreNMS 監控、再生龍備份

### ☁️ 雲端與 DevOps

觀念整理和老師白板改畫的流程圖，流程圖下面都有收合的名詞註解；白板圖解裡的指令另外放在指令速查。分類：[[tags/雲端|雲端]]

#### 觀念整理

- [[雲端運算的服務模式與部署模式]]：IaaS、PaaS、SaaS、FaaS 差在哪，雲端廠商和自己各要管什麼，以及公有雲、混合雲和區域、可用區
- [[AWS 常用服務整理]]：AWS 常用服務照用途分類：運算、儲存、網路、資料庫、IAM、監控、容器，附 GCP 和 Azure 對照
- [[監控的三種資料，指標、日誌、追蹤]]：指標、日誌、追蹤各回答什麼問題，Prometheus 的拉取模式和要先盯哪些數字
- [[DevOps]]：用傳統工廠接單到出貨的流程，對照 DevOps 從寫程式到上線的軟體生產流程

#### 課堂白板圖解

- [[DevOps 課堂白板圖解]]：把老師的 10 張白板改畫成流程圖：Git、GitHub Actions、Docker、Compose、部落格發布、存取授權和兩條上線路線
- [[AWS 課堂白板圖解]]：把 AWS 課的 7 張白板整理成 5 張流程圖：虛擬機對照 EC2、EC2 的組成、VPC 網路、CloudWatch 監控、部署與權限
- [[AWS 課堂白板圖解（二），VPC 用大樓來比喻、在 S3 上搭儲存架構]]：用大樓比喻 VPC 的核心名詞，以及在 S3 上搭儲存架構要決定的事（儲存類別、上傳方式、加密、版本控制）
- [[AWS 課程回顧白板圖解，從架構、CloudFormation 到 DevSecOps]]：課程回顧的 7 張白板整理成 6 個主題：上雲要顧的五件事、CloudFormation 範本結構、堆疊和漂移、加上 IaC 和 DevSecOps 的部署流水線，用 Trivy 做成品的安全檢測，以及多人加 Agent 的團隊協作和 CloudTrail、AWS Config
- [[雲端與 DevOps 全流程圖，把四篇白板圖解串成一條路]]：把上面的白板圖解整合成一張大流程圖（寫程式、建置、部署、網路、主機、監控、IaC、資料庫），再加上業界最常見的部署方式

#### 架構流程圖

- [[AWS 架構和部署流程圖，從地端上雲到 GitHub 自動部署]]：三張流程圖：地端搬上 AWS 的基本架構、DevOps 的工作循環，以及用 GitHub Actions 把暖身賽的設定自動部署到 EC2
- [[工作環境架構流程圖，我的學習環境和公司的開發到正式環境]]：我上課用的筆電、GitHub、Codespaces、AWS 怎麼串，以及公司的開發、測試、正式三套環境怎麼分

### ☸️ 容器與 Kubernetes

觀念整理，建議照順序讀。分類：[[tags/虛擬化|虛擬化]]

- [[虛擬機和容器差在哪]]：架構差異、Hypervisor 的兩種類型，以及容器靠 namespace 和 cgroup 做到隔離
- [[Kubernetes 入門，架構和為什麼需要它]]：Docker 管一台、K8s 管一群：期望狀態、自我修復、控制平面和工作節點
- [[Kubernetes 常用物件和 kubectl 指令]]：Pod、Deployment、Service、Ingress、ConfigMap、Secret，一份 nginx 的 YAML 和常用指令
- [[從 Docker Compose 到 Kubernetes]]：compose 的每個設定在 K8s 對應什麼，拿容器 5-3 改寫成 K8s 的 YAML
- [[Kubernetes 安裝方式比較，minikube、kubeadm、kind 和 Vagrant]]：minikube、kubeadm、kind、Vagrant 四種建叢集的方法各適合什麼情況
- [[Kubernetes Pod 進階觀念，生命週期、探針、標籤和調度]]：Pod 的狀態和重啟策略、存活與就緒探針、Label 和 Namespace，以及親和性、污點怎麼決定 Pod 放哪台
- [[在 Kubernetes 上架 WordPress，ConfigMap、Secret、HostPath 和 Service 怎麼串]]：講義的 WordPress＋MariaDB 範例：NFS、ConfigMap、Secret、HostPath、Service 怎麼串，以及範例裡要注意的地方

### ⌨️ 指令速查

從白板圖解拆出來的指令和設定範例。白板圖解負責看懂觀念，要動手做的時候來這裡查。

- [[Git、Docker 和 GitHub Actions 指令速查]]：DevOps 課堂白板圖解每一張對應的 Git、GitHub Actions、Docker 和 Compose 指令
- [[AWS 指令速查，EC2、VPC、S3、CloudWatch 和 CloudFormation]]：AWS 三篇白板圖解對應的 AWS CLI 指令、User Data、CloudWatch 警報、OIDC 和 CloudFormation 範例

### 📝 這個部落格怎麼建的

為什麼這樣設計、AI 和我怎麼分工。分類：[[tags/部落格|部落格]]

- [[P01-1 一篇文章怎麼變成學習部落格]]：先看懂整張地圖：raw、wiki、content 哪一層公開，一篇文章怎麼走過五站上網
- [[P01-2 交給 AI 建好部落格、發出第一篇]]：哪些事能交給 AI、哪些要自己來：權限、Prompt、Git 六個動作和發布前檢查
- [[P01-3 Git GUI 和 Git 指令對照]]：第一次架部落格的過程：同一個步驟用 Git GUI 按按鈕和打指令各怎麼做
- [[三站筆記]]：push 之後 GitHub Actions 的 build、test、deploy 三站各做什麼，為什麼要分三站

## 🛠️ 實作紀錄

### 🛠️ 部落格實作（Git 與 GitHub Actions）

照講義一個動作一個動作做的紀錄，1-1～6-2。分類：[[tags/Git|Git]]、[[tags/CI-CD|CI-CD]]

- [[部落格實作紀錄總覽]]：照講義把部落格一節一節做起來的目錄：1-1～6-2 每節的狀況和一路上學到的事
- [[實作 1-1 用 Git 開始第一個部落格版控資料夾]]：把 Quartz 範本複製成自己的版控資料夾，設定 raw、wiki 不公開，安裝套件並在本機預覽
- [[實作 1-2 用 Git 追蹤一篇讀後筆記的每一次修改]]：寫一篇讀後筆記，練習存之前用 git diff 看改了哪裡、一件事存一筆，以及撤回存錯的那一筆
- [[實作 2-1 把本機的部落格版控資料夾推上 GitHub 遠端儲存庫]]：在 GitHub 開儲存庫、設定 origin，把本機的版本 push 上去，再用 pull 拿回網頁上的修改
- [[實作 3-1 用 GitHub Actions 讓部落格自動建置並上線]]：寫 deploy.yml，讓每次 push 到 main 都自動建置網站並放上 GitHub Pages
- [[實作 3-2 從 GitHub Actions 紀錄找出網站沒有更新的原因]]：網站沒更新時，從 Actions 的紀錄找出是哪一站、哪一行出錯
- [[實作 4-1 在部署流程加上 test，擋下格式錯誤的文章]]：在 test 站加一條規則：每篇文章都要有 title 和 date，少一個就擋下來不讓它上線
- [[實作 5-1 用 branch 和 PR 安全地修改自己的部落格]]：改東西先開 branch，用 PR 檢查差異再合併，main 一直保持可以上線的狀態
- [[實作 5-2 不小心推出敏感檔案時的補救]]：密碼或金鑰推上 GitHub 之後的補救順序：先作廢、再移除、再擋住
- [[實作 6-1 建立小組部落格名錄，用 PR 加入自己的資料]]：開一個小組共用的儲存庫，每個人用自己的 branch 和 PR 加入名錄
- [[實作 6-2 審查組員的 PR，並解決合併衝突]]：審查組員的 PR，兩個人改到同一個地方時怎麼解決合併衝突

### 🐳 容器實作（Docker）

在 Codespaces 練 Docker，動作 01～50。分類：[[tags/虛擬化/Docker|虛擬化/Docker]]

- [[容器實作紀錄總覽]]：Docker 容器實作 1-1～5-3 的目錄、指令整理和踩過的坑
- [[容器 1-1 建立環境與確認 Docker]]：在 Codespaces 準備好環境，拉一個映像檔、執行一次、再清掉容器
- [[容器 1-2 啟動、停止並重啟 nginx 網站]]：用一行指令開一個 nginx 網站，練習停止和重新啟動容器
- [[容器 2-1 檢查 nginx 容器並修改首頁]]：看容器的日誌、進到容器裡面，把預設首頁改成施工頁
- [[容器 2-2 重建容器與掛載主機資料夾]]：容器刪掉重建，裡面改的東西就不見；用 -v 掛載主機資料夾來解決
- [[容器 3-1 查看 Dockerfile 並建置映像檔]]：看懂 Dockerfile，把 Quartz 部落格做成自己的映像檔 v1 並跑起來
- [[容器 3-2 建置快取、dockerignore 與正式版 v2]]：v1 有 1.53 GB，改用 nginx 只送靜態網頁後，v2 剩 105 MB
- [[容器 4-1 把映像檔推上 Docker Hub]]：把 v2 推上 Docker Hub，再用一台空白環境下載下來跑，模擬交付給同事
- [[容器 4-2 用 compose 管理寫作環境]]：把一長串 docker run 的參數寫進 compose.yaml，一行指令啟動和收掉
- [[容器 5-1 從零寫 Dockerfile，單階段到多階段建置]]：自己寫 Dockerfile：v1 只把原文丟給 nginx，v2 用多階段建置先跑 Quartz 再交給 nginx
- [[容器 5-3 用 compose 讓兩個服務互相找到]]：網站和檢查服務放進同一份 compose，用服務名稱互相連線，再停站、復站看檢查結果怎麼變

### 📈 監控實作（Prometheus）

用 Prometheus 監控 nginx 網站、設定告警，動作 01～29。分類：[[tags/雲端|雲端]]

- [[監控實作紀錄總覽]]：Prometheus 監控實作 1-1～3-2 的目錄、整個架構和用到的查詢
- [[監控 1-1 開好練習網站，看懂哪裡可以被監控]]：用範本建 repo、在 Codespaces 開 nginx 網站，先讀懂 compose.yaml
- [[監控 1-2 讓網站自己報出狀態數字]]：nginx 開 8081 的內部狀態頁，加上 exporter 翻成 Prometheus 看得懂的格式
- [[監控 2-1 讓 Prometheus 每 5 秒記下網站狀態]]：寫 prometheus.yml、把 Prometheus 加進 compose，到 Target health 確認抓到
- [[監控 2-2 用查詢和圖看出網站有多忙]]：查 nginx_up 和請求數，用 rate 換算每秒請求數，畫成圖
- [[監控 3-1 網站掛了，不用等客訴就知道]]：nginx_up 變 0 持續 30 秒就告警，停掉網站看 PENDING、FIRING 再救回來
- [[監控 3-2 流量暴增，第一時間發現]]：每秒請求數超過 5 就告警，用 while 迴圈製造流量看告警升起來再退下去

### 🚀 AWS 實作（企業新事業部上雲）

幫課程事業部把網站搬上 AWS，照講義第一～十章。分類：[[tags/雲端|雲端]]

- [[AWS 實作紀錄總覽]]：整個架構、每個資源的名字和踩過的坑
- [[AWS 第一章 建課程專案，設定每月 5 美元預算]]：建課程專案、確認區域和免費方案，設每月 5 美元預算
- [[AWS 第二章 邀請團隊成員，跟工程師共用同一個專案]]：在 AWS 設定的團隊頁，用信箱邀請工程師加入專案
- [[AWS 第三章 在 Codespaces 檢查工程師交來的課程網站]]：看 Dockerfile 和 courses.json，在 Codespaces 建映像檔跑起來驗收
- [[AWS 第四章 建 S3 儲存貯體，把課程照片放上雲端]]：建儲存貯體、貼標籤、上傳照片，確認直接開網址會被拒絕
- [[AWS 第五章 核對網站要用的 VPC 和安全群組]]：子網路、路由表、公有 IP 和安全群組一項一項核對
- [[AWS 第六章 用 EC2 把課程網站跑起來，排除連不上和照片不見]]：IAM 角色讓 EC2 讀 S3；選錯私有子網路和指令被斷行的兩次排查
- [[AWS 第七章 用 SNS 和 CloudWatch 警報，網站出事第一個知道]]：SNS 通知、CPU 和狀態檢查警報、每 5 分鐘檢查網站的金絲雀
- [[AWS 第八章 用 CloudWatch Agent 收集 Log，錯誤太多就通知]]：裝 CloudWatch Agent 收 Log 和記憶體，錯誤次數太多就寄信
- [[AWS 第九章 網站突然連不上，用 CloudTrail 查出是誰改了設定]]：故意刪掉 80 埠規則，用 AWS assistant 和 CloudTrail 查出原因
- [[AWS 第十章 收尾清理，把課程資源刪乾淨]]：照順序把 EC2、VPC、S3、日誌和角色刪乾淨

### 🧱 CloudFormation 實作

用範本建 AWS 資源（IaC），照 CloudFormation 講義的單元做。分類：[[tags/實作|實作]]

- [[CloudFormation 的五種用途]]：建立、變更、稽核、復原、自動化五類，附流程圖，每一類連到做過的實作
- [[CloudFormation 單元一 第一次部署，用一份範本建出 S3 和 VPC]]：上傳範本一次建出 S3 和整套 VPC，檢查 4 筆輸出，用 Template studio 看 10 項資源
- [[CloudFormation 單元二 用變更集開版本控制，再用漂移偵測抓出手動修改]]：用變更集預覽並幫 S3 開版本控制，手動暫停後用漂移偵測抓出 MODIFIED，改回來恢復 IN_SYNC
- [[CloudFormation 單元三 用變更集加上 IAM 角色和 EC2]]：用變更集加上 IAM 角色、Instance Profile 和 EC2，確認原本的 S3、VPC 不受影響，打開網頁驗證

### 🗄️ 資料庫（SQL 和 RDS）

資料庫放在一起看：先懂 SQL，再自己架 PostgreSQL，比較差異之後搬上 AWS RDS。目錄：[[資料庫/index|資料庫（SQL 和 RDS）]]

**① 觀念和差異**

- [[資料庫課堂白板圖解，用 Compose 架 PostgreSQL 和 SQL 的 CRUD]]：資料庫課的 6 張白板：Compose 和 .env 架 PostgreSQL、pgAdmin 透過 5432 連線、SQL 的建表、CRUD 和交易，以及 RDS 的七個分支
- [[自己架 PostgreSQL 和 RDS 的差異]]：SQL 是語言、RDS 是服務；兩種做法哪些一樣、哪些不一樣、誰要負責什麼，附流程圖

**② 自己架：PostgreSQL 實作**（在 Codespaces 用 Docker Compose 練資料庫維運。分類：[[tags/資料庫/PostgreSQL|資料庫/PostgreSQL]]）

- [[PostgreSQL 1-1 開好第一座資料庫，把資料留在容器外面]]：用 Docker Compose 開 PostgreSQL 18.7，密碼放 .env、資料放資料卷，確認狀態是 healthy
- [[PostgreSQL 2-1 用 pgAdmin 確認連線，交出別人連得上的資訊]]：多開一個 pgAdmin 從別的容器連進資料庫，主機填服務名稱，用第一個查詢確認連對地方
- [[PostgreSQL 3-1 改錯資料能反悔，容器重建資料還在]]：建一張有規則的評論表，用交易把刪錯的資料救回來，再刪掉容器確認資料還在
- [[PostgreSQL 3-2 只給應用程式需要的權限，資料表刪不掉]]：替應用程式開專用帳號，只給查詢、新增、修改，試著刪表確認會被擋
- [[PostgreSQL 4-1 找出查詢慢在哪，用索引和數字證明變快了]]：100 萬筆評論查詢變慢，用 EXPLAIN ANALYZE 找原因，加索引後平均等待從 1,658 毫秒降到 0.958 毫秒
- [[PostgreSQL 4-2 索引的代價，加索引時網站也不用暫停]]：索引會占空間、讓寫入變慢；用 CONCURRENTLY 加索引，寫入從等 25 秒變成 342 毫秒，再刪掉沒人用的索引

**③ AWS 代管：RDS 實作**（把課程評論的資料庫搬上 Amazon RDS。分類：[[tags/雲端/RDS|雲端/RDS]]）

- [[RDS 實作總覽，還沒做完的部分先看功能和流程]]：做到 1-2，先用一張流程圖說明七個步驟：建環境、建 RDS、搬資料、管權限、找慢查詢、救回資料、清理
- [[RDS 1-1 用 CloudFormation 備好放資料庫的雲端環境]]：下載範本、確認在雪梨區，用 CloudFormation 建好放資料庫的網路和連線主機，再用 Session Manager 連進主機確認工具
- [[RDS 1-2 開一座外人連不進來的資料庫]]：安全群組只放行主機、子網路群組放兩個私有子網路，開 RDS PostgreSQL 18.7；主機連得到、CloudShell 連不到

### 🛡️ 資安實作

上線前的資安檢查，照 Trivy 講義做。分類：[[tags/資安|資安]]

- [[Trivy 上線前資安檢查（上），系統層把映像檔漏洞從 66 個降到 0]]：掃映像檔，換新版基底映像檔再用 apk upgrade 補修補，系統層漏洞從 66 個降到 0
- [[Trivy 上線前資安檢查（下），軟體專案層和封裝層]]：掃專案資料夾抓出 .env 金鑰、檢查 Dockerfile 補上 HEALTHCHECK，三層都歸零

### 🎮 暖身賽（Luanti 遊戲伺服器維運）

考前暖身課，分組在 AWS 維運遊戲伺服器，我負責 R2 主機工程師。分類：[[tags/雲端|雲端]]

- [[暖身賽 R2 建置篇，在 AWS 上開 Luanti 遊戲伺服器]]：CloudFormation 開 EC2、Docker 跑 Luanti、拿掉 SSH、驗收 T02～T05，再開 Prometheus 指標給監控用
- [[暖身賽 R2 演練篇，主機被刪、重建、停機和灌記憶體]]：主機開打前被刪，用 CloudTrail 查原因、接回舊存檔碟重建，再處理三次停機和一次灌記憶體

## 🙋 關於

- [[關於我]]：我是誰、在學什麼、這個部落格放什麼
