---
title: DevOps 課堂白板圖解
date: 2026-12-18
tags:
  - 雲端
  - CI-CD
  - 虛擬化/Docker
description: "把 DevOps 課老師的 10 張白板改畫成流程圖：Git、GitHub Actions、Docker、Compose、部落格發布、存取授權和兩條上線路線，每張附步驟、指令和容易搞混的地方"
draft: false
---

DevOps 課上老師在白板畫了很多流程，我把它們整理成 10 張流程圖。觀念的介紹在 [[DevOps]]，這篇專門放圖。

> [!info] 怎麼看這篇
> - 每個主題都照同一個順序：老師白板原圖 → 流程圖 → 流程步驟解說 → 實際設定範例 → 容易搞混的地方。先看老師原本畫什麼，再看整理過的圖和說明，最後是實際怎麼做、哪裡容易弄錯。
> - 流程圖的顏色：**紫色**是人，**藍色**是我的電腦或本機，**綠色**是雲端平台，**黃色**是自動執行的步驟，**紅色**是失敗或要特別注意的地方。
> - 老師白板原圖預設是收起來的，點一下標題就會展開。

| 編號 | 主題 | 相關實作 |
|---|---|---|
| 01 | [從寫程式到上線](#01從寫程式到上線) | 整個流程的總覽 |
| 02 | [Git 的四個位置](#02git-的四個位置) | [[實作 1-2 用 Git 追蹤一篇讀後筆記的每一次修改]] |
| 03 | [Git 多人協作與分支合併](#03git-多人協作與分支合併) | [[實作 6-2 審查組員的 PR，並解決合併衝突]] |
| 04 | [GitHub Actions 自動建置](#04github-actions-自動建置) | [[實作 3-1 用 GitHub Actions 讓部落格自動建置並上線]] |
| 05 | [映像檔如何變成容器](#05映像檔如何變成容器) | [[容器 1-2 啟動、停止並重啟 nginx 網站]] |
| 06 | [從主機查看容器](#06從主機查看容器) | [[容器 2-1 檢查 nginx 容器並修改首頁]] |
| 07 | [從筆記到網站發布](#07從筆記到網站發布) | [[P01-1 一篇文章怎麼變成學習部落格]] |
| 08 | [程式部署與存取授權](#08程式部署與存取授權) | 觀念為主 |
| 09 | [部落格的兩條上線路線](#09部落格的兩條上線路線pages-和-docker-映像檔) | 5-1 加碼 Lab |
| 10 | [Docker Compose：好幾個容器一起跑](#10docker-compose好幾個容器一起跑要想的事) | [[容器 4-2 用 compose 管理寫作環境]] |

---

## 01　從寫程式到上線

### 老師白板原圖

> [!example]- 2737.jpg：開發到維運（點開展開）
> ![[附件/devops-whiteboards/原照/2737.jpg]]

> [!example]- 2723.jpg：程式封裝（點開展開）
> ![[附件/devops-whiteboards/原照/2723.jpg]]

### 流程圖

```mermaid
flowchart TD
  dev([開發者]):::person --> code[本機程式碼]:::local
  code -->|git push| gh[(GitHub)]:::cloud
  gh -->|git pull| code
  gh -->|觸發| act{{GitHub Actions}}:::step
  act --> test{自動測試}:::step
  test -->|失敗，回去修正| fix[修改程式]:::bad
  fix --> code
  test -->|通過| build[用 Dockerfile 建置映像檔]:::step
  build -->|docker push| hub[(Docker Hub)]:::cloud
  hub -->|docker pull| run
  subgraph server [伺服器]
    run[執行中的容器]:::local
  end
  user([使用者]):::person --> browser[瀏覽器]:::local
  browser -->|HTTP| run
  classDef person fill:#ede9fe,stroke:#7c3aed,color:#2e1065
  classDef local fill:#dbeafe,stroke:#2563eb,color:#172554
  classDef cloud fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef step fill:#fef3c7,stroke:#d97706,color:#451a03
  classDef bad fill:#fee2e2,stroke:#dc2626,color:#450a0a
```

> [!tip]- 圖上的名詞看不懂？點開看註解
> - **Git**：版本控制工具，把每次修改存成一個版本，改壞了可以回到之前的版本
> - **commit／push／pull**：commit 是在本機存一個版本，push 是把版本推上 GitHub，pull 是把 GitHub 上的新版本拉下來
> - **GitHub**：放 Git 儲存庫的網站，可以多人一起改、審查、備份程式碼
> - **GitHub Actions**：GitHub 內建的自動化工具，push 之後自動執行 yml 檔寫好的步驟，例如建置、測試、部署
> - **CI（持續整合）**：Continuous Integration，每次 push 就自動建置和測試，盡早發現改壞的地方
> - **Docker**：把程式和它需要的環境打包成「容器」的工具，在哪台電腦跑結果都一樣
> - **Image（映像檔）**：容器的模板，裡面有程式和執行環境；用同一個映像檔可以開出很多個容器
> - **Container（容器）**：用映像檔跑起來的一個執行中的程式，彼此隔開，砍掉重開很快
> - **Dockerfile**：做映像檔的食譜：FROM 選基底、COPY 放檔案、RUN 安裝、CMD 設定啟動指令
> - **Docker Hub／ECR（映像檔倉庫）**：放映像檔的地方，push 上去之後換一台電腦也能 pull 下來用；ECR 是 AWS 的映像檔倉庫

### 流程步驟解說

1. 開發者在自己電腦寫好程式，用 `git push` 送上 GitHub。

2. GitHub 收到新的版本，自動觸發 GitHub Actions。

3. Actions 先跑自動測試。沒過就停下來，開發者回去改好再推一次。

4. 測試通過，照 Dockerfile 建置映像檔，再推到 Docker Hub。

5. 伺服器從 Docker Hub 把映像檔拉下來，開成容器。

6. 使用者用瀏覽器連到伺服器，看到的就是容器裡跑的網站。

### 實際設定範例

| 指令 | 用途 |
|---|---|
| `git push` | 把本機的版本送上 GitHub，也是整個自動流程的開關 |
| `git pull` | 把 GitHub 上比較新的版本拿回本機 |
| `docker build` | 照 Dockerfile 做出映像檔 |
| `docker push` | 把映像檔放上 Docker Hub |
| `docker pull` | 從 Docker Hub 下載映像檔 |
| `docker run` | 用映像檔開一個容器 |

### 容易搞混的地方

- **GitHub 和 Docker Hub 放的東西不一樣**：GitHub 放程式碼，Docker Hub 放做好的映像檔。

- **映像檔拉下來不等於網站開好了**：`docker pull` 只是下載，要 `docker run` 開成容器，網站才會提供服務。

- **測試失敗會整個停住**：後面的建置和推送都不會做，所以網站還是舊版，不會壞掉。

---

## 02　Git 的四個位置

### 老師白板原圖

> [!example]- 2726.jpg：Git 暫存區（點開展開）
> ![[附件/devops-whiteboards/原照/2726.jpg]]

> [!example]- 2729.jpg：推送與自動化（點開展開）
> ![[附件/devops-whiteboards/原照/2729.jpg]]

### 流程圖

```mermaid
flowchart TD
  me([編輯檔案]):::person --> work
  subgraph pc [我的電腦]
    work[工作目錄<br>平常編輯的檔案]:::local
    stage[暫存區<br>選好要一起提交的修改]:::step
    repo[本機儲存庫<br>保存每次提交的版本]:::local
  end
  work -->|git add 檔名| stage
  stage -->|git commit| repo
  repo -->|git push| remote[(遠端儲存庫 GitHub)]:::cloud
  remote -.->|git pull| repo
  repo -.->|git switch 取出版本| work
  classDef person fill:#ede9fe,stroke:#7c3aed,color:#2e1065
  classDef local fill:#dbeafe,stroke:#2563eb,color:#172554
  classDef cloud fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef step fill:#fef3c7,stroke:#d97706,color:#451a03
```

> [!tip]- 圖上的名詞看不懂？點開看註解
> - **Git**：版本控制工具，把每次修改存成一個版本，改壞了可以回到之前的版本
> - **工作目錄／暫存區／本機儲存庫**：Git 的三個區域：平常編輯檔案的地方 → git add 選好要提交的 → git commit 存成一個版本
> - **commit／push／pull**：commit 是在本機存一個版本，push 是把版本推上 GitHub，pull 是把 GitHub 上的新版本拉下來
> - **GitHub**：放 Git 儲存庫的網站，可以多人一起改、審查、備份程式碼
> - **repo（儲存庫）**：一個專案的所有檔案和每次修改的紀錄
> - **branch（分支）**：從主線分出一條支線來改東西，改好再合併回 main，不會影響正在用的版本

### 流程步驟解說

1. 在**工作目錄**改檔案，這時候 Git 只知道「有東西改了」。

2. `git add` 把要一起存的修改放進**暫存區**，像是先挑好要打包的東西。

3. `git commit` 把暫存區存成一個版本，放進**本機儲存庫**。

4. `git push` 把本機的版本送到**遠端儲存庫**；別人推了新的，用 `git pull` 拿回來。

5. 要回到別的版本或分支，用 `git switch` 把它取出到工作目錄。

### 實際設定範例

| 指令 | 用途 |
|---|---|
| `git init` | 新專案開始用 Git 管理，只做一次 |
| `git clone 網址` | 已經有遠端專案時，整個複製下來 |
| `git status` | 看哪些檔案改了、哪些已經放進暫存區 |
| `git add 檔名` | 把修改放進暫存區 |
| `git commit -m "說明"` | 把暫存區存成一個版本 |
| `git remote add origin 網址` | 告訴本機遠端儲存庫在哪裡，只設定一次 |
| `git push`／`git pull` | 送上遠端／從遠端拿回來 |
| `git switch 分支` | 切換到別的分支 |

### 容易搞混的地方

- **add 不是存檔**：add 只是放進暫存區，要 commit 才真的存成版本。

- **commit 不是上傳**：commit 只存在自己電腦，要 push 才會到 GitHub。

- **一層一層送出去**：工作目錄 → 暫存區 → 本機儲存庫 → 遠端。老師的白板是從下往上畫，這裡改成由上往下；虛線是反方向拿回來。

- **init 和 clone 二選一**：自己從零開始用 init；遠端已經有專案就用 clone，不用再 init。

---

## 03　Git 多人協作與分支合併

### 老師白板原圖

> [!example]- 2739.jpg：多人協作（點開展開）
> ![[附件/devops-whiteboards/原照/2739.jpg]]

> [!example]- 2737.jpg：開發到維運（點開展開）
> ![[附件/devops-whiteboards/原照/2737.jpg]]

### 流程圖

每個圓點是一次提交。功能分支開出去之後，main 上也有別人的修改，最後再合併回來：

```mermaid
gitGraph
  commit id: "起點"
  commit id: "開分支的地方"
  branch feature/login
  checkout feature/login
  commit id: "做功能 1"
  checkout main
  commit id: "其他人的修改"
  checkout feature/login
  commit id: "做功能 2"
  checkout main
  merge feature/login id: "審查通過，合併"
```

> [!tip]- 圖上的名詞看不懂？點開看註解
> - **Git**：版本控制工具，把每次修改存成一個版本，改壞了可以回到之前的版本
> - **commit／push／pull**：commit 是在本機存一個版本，push 是把版本推上 GitHub，pull 是把 GitHub 上的新版本拉下來
> - **branch（分支）**：從主線分出一條支線來改東西，改好再合併回 main，不會影響正在用的版本

一個功能從開分支到合併的步驟：

```mermaid
flowchart TD
  a([開發者甲、乙]):::person --> b[建立功能分支<br>git switch -c feature/login]:::local
  b --> c[提交並推送]:::local
  c --> d[提出合併請求 PR]:::cloud
  d --> e{審查}:::step
  e -->|需要修改| c
  e -->|通過| f[合併進 main]:::cloud
  f --> g[回到 main 執行 git pull]:::local
  classDef person fill:#ede9fe,stroke:#7c3aed,color:#2e1065
  classDef local fill:#dbeafe,stroke:#2563eb,color:#172554
  classDef cloud fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef step fill:#fef3c7,stroke:#d97706,color:#451a03
```

> [!tip]- 圖上的名詞看不懂？點開看註解
> - **Git**：版本控制工具，把每次修改存成一個版本，改壞了可以回到之前的版本
> - **commit／push／pull**：commit 是在本機存一個版本，push 是把版本推上 GitHub，pull 是把 GitHub 上的新版本拉下來
> - **branch（分支）**：從主線分出一條支線來改東西，改好再合併回 main，不會影響正在用的版本
> - **PR（Pull Request）**：「請把我分支上的修改合併進 main」的申請，組員可以先審查再按合併

### 流程步驟解說

1. 從 main 開一條功能分支，之後的修改都在這條分支上做，不會動到 main。

2. 在分支上提交、推送，兩條線可以各自累積提交。

3. 做完提出合併請求（PR），請別人審查。

4. 審查有意見就改好再提交，推到同一條分支，PR 會自動更新。

5. 通過之後合併回 main，大家再 `git pull` 把本機更新。

### 實際設定範例

| 指令 | 用途 |
|---|---|
| `git switch -c feature/login` | 開一條新分支並切過去 |
| `git push -u origin feature/login` | 把分支推上 GitHub，之後才能發 PR |
| `git merge origin/main` | 把最新的 main 合進自己的分支，有衝突要在這裡解 |
| `git switch main` + `git pull` | 合併後回到 main，拿到最新版本 |
| `git branch -d 分支名` | 刪掉用完的本機分支 |

### 容易搞混的地方

- **PR 不是 Git 的指令**：PR 是 GitHub 網站上的功能，用來「請別人看過再合併」。

- **合併前 main 也可能變了**：圖上的「其他人的修改」就是這樣來的。兩邊改到同一個地方，就會衝突。

- **衝突不是壞掉**：先確認要留哪些內容，改好、測試過再提交。

- **刪分支不會刪掉提交**：合併後提交已經在 main 裡了，刪的只是分支的名字。

---

## 04　GitHub Actions 自動建置

### 老師白板原圖

> [!example]- 2729.jpg：推送與自動化（點開展開）
> ![[附件/devops-whiteboards/原照/2729.jpg]]

> [!example]- 2737.jpg：開發到維運（點開展開）
> ![[附件/devops-whiteboards/原照/2737.jpg]]

### 流程圖

```mermaid
flowchart TD
  dev([開發者]):::person -->|git push| gh[(GitHub)]:::cloud
  gh -->|推送到 main| test
  subgraph actions [GitHub Actions]
    test{執行測試}:::step
    df[Dockerfile<br>FROM 基底 / COPY 檔案<br>RUN 安裝 / CMD 啟動]:::local
    build[建置映像檔]:::step
    img[web:v2]:::local
    login[登入倉庫]:::step
    sec[Secrets 帳號密碼]:::bad
  end
  test -->|失敗，修正後重推| dev
  test -->|通過| build
  df --> build
  build -->|docker build| img
  sec --> login
  img -->|docker push| hub[(Docker Hub)]:::cloud
  login --> hub
  classDef person fill:#ede9fe,stroke:#7c3aed,color:#2e1065
  classDef local fill:#dbeafe,stroke:#2563eb,color:#172554
  classDef cloud fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef step fill:#fef3c7,stroke:#d97706,color:#451a03
  classDef bad fill:#fee2e2,stroke:#dc2626,color:#450a0a
```

> [!tip]- 圖上的名詞看不懂？點開看註解
> - **Secrets（機密）**：密碼、金鑰這類不能公開的資料，要放在專門保管的地方（例如 GitHub Secrets、AWS Secrets Manager），不要寫進程式碼
> - **Git**：版本控制工具，把每次修改存成一個版本，改壞了可以回到之前的版本
> - **commit／push／pull**：commit 是在本機存一個版本，push 是把版本推上 GitHub，pull 是把 GitHub 上的新版本拉下來
> - **GitHub**：放 Git 儲存庫的網站，可以多人一起改、審查、備份程式碼
> - **GitHub Actions**：GitHub 內建的自動化工具，push 之後自動執行 yml 檔寫好的步驟，例如建置、測試、部署
> - **Docker**：把程式和它需要的環境打包成「容器」的工具，在哪台電腦跑結果都一樣
> - **Image（映像檔）**：容器的模板，裡面有程式和執行環境；用同一個映像檔可以開出很多個容器
> - **Dockerfile**：做映像檔的食譜：FROM 選基底、COPY 放檔案、RUN 安裝、CMD 設定啟動指令
> - **Docker Hub／ECR（映像檔倉庫）**：放映像檔的地方，push 上去之後換一台電腦也能 pull 下來用；ECR 是 AWS 的映像檔倉庫

### 流程步驟解說

1. 開發者推送到 main，GitHub 就照 `.github/workflows/` 裡的流程檔開始跑。

2. 先執行測試，沒過就停下來，通知開發者修正後重推。

3. 測試通過，照 Dockerfile 建置映像檔，貼上 `web:v2` 這樣的名稱和標籤。

4. 用存在 Secrets 裡的帳號登入 Docker Hub。

5. 把映像檔推上 Docker Hub。

### 實際設定範例

| 指令或設定 | 用途 |
|---|---|
| `.github/workflows/*.yml` | 流程檔，寫什麼時候觸發、要跑哪些步驟 |
| `docker build -t web:v2 .` | 照 Dockerfile 建置映像檔，`-t` 是名稱和標籤 |
| `docker login` | 登入映像檔倉庫，才有權限推送 |
| `docker push` | 把映像檔推上倉庫 |
| Secrets | 存帳號、密碼、Token 的地方，流程檔用變數讀，不會出現在程式碼裡 |

### 容易搞混的地方

- **RUN 和 CMD**：RUN 在**建置映像檔的時候**執行（例如裝套件）；CMD 是**容器啟動時**預設要跑的指令。

- **密碼不能寫在流程檔裡**：流程檔會推上 GitHub，要放 Secrets。寫錯推上去，就照 [[實作 5-2 不小心推出敏感檔案時的補救]] 的順序處理。

- **我的部落格只做到一半**：我的 deploy.yml 是建置網站再放上 GitHub Pages，沒有做 Docker 映像檔。白板上建置映像檔那段，我是在 [[容器 4-1 把映像檔推上 Docker Hub]] 手動做的。

---

## 05　映像檔如何變成容器

### 老師白板原圖

> [!example]- 2742.jpg：容器與主機（點開展開）
> ![[附件/devops-whiteboards/原照/2742.jpg]]

> [!example]- 2732.jpg：容器全景（點開展開）
> ![[附件/devops-whiteboards/原照/2732.jpg]]

### 流程圖

```mermaid
flowchart TD
  hub[(Docker Hub<br>映像檔倉庫)]:::cloud -->|docker pull nginx:alpine| img
  subgraph host [主機 Server]
    img[本機映像檔<br>docker images]:::local
    port[主機 8080]:::step
    subgraph web [容器 web]
      c80[容器 80]:::step
      ngx[Nginx]:::local
    end
  end
  img -->|docker run| web
  user([使用者]):::person --> br[本機瀏覽器]:::local
  br -->|HTTP http://127.0.0.1:8080| port
  port -->|連接埠對應| c80
  c80 --> ngx
  classDef person fill:#ede9fe,stroke:#7c3aed,color:#2e1065
  classDef local fill:#dbeafe,stroke:#2563eb,color:#172554
  classDef cloud fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef step fill:#fef3c7,stroke:#d97706,color:#451a03
```

> [!tip]- 圖上的名詞看不懂？點開看註解
> - **Docker**：把程式和它需要的環境打包成「容器」的工具，在哪台電腦跑結果都一樣
> - **Image（映像檔）**：容器的模板，裡面有程式和執行環境；用同一個映像檔可以開出很多個容器
> - **Container（容器）**：用映像檔跑起來的一個執行中的程式，彼此隔開，砍掉重開很快
> - **Docker Hub／ECR（映像檔倉庫）**：放映像檔的地方，push 上去之後換一台電腦也能 pull 下來用；ECR 是 AWS 的映像檔倉庫
> - **連接埠對應（Port mapping）**：把主機的某個埠接到容器裡的埠，例如主機 8080 → 容器 80，外面才連得到容器
> - **Nginx**：常用的網頁伺服器，負責把網頁送給瀏覽器；`nginx -t` 是檢查設定檔有沒有寫錯
> - **127.0.0.1（localhost）**：代表「自己這台電腦」的位址，只有本機連得到

### 流程步驟解說

1. 從 Docker Hub 下載 `nginx:alpine` 映像檔，放到主機上。

2. 用 `docker run` 把映像檔開成一個叫 `web` 的容器，裡面跑 Nginx，聽容器的 80 埠。

3. 開容器時設定連接埠對應：主機的 8080 接到容器的 80。

4. 使用者打開 `http://127.0.0.1:8080`，先到主機的 8080，再轉到容器的 80，看到 Nginx 的網頁。

### 實際設定範例

| 指令 | 用途 |
|---|---|
| `docker pull nginx:alpine` | 下載 nginx 的精簡版映像檔 |
| `docker images` | 看主機上有哪些映像檔 |
| `docker run -d --name web -p 127.0.0.1:8080:80 nginx:alpine` | 在背景開一個叫 web 的容器，主機 8080 對應到容器 80 |

`docker run` 的參數：

- `-d`：在背景執行，終端機可以繼續用。

- `--name web`：幫容器取名字。

- `-p 127.0.0.1:8080:80`：「主機:容器」，左邊是外面、右邊是裡面。

### 容易搞混的地方

- **映像檔是範本，容器是用範本做出來的**：同一個映像檔可以開好幾個容器。

- **8080 和 80 不一樣**：8080 是主機的門，80 是容器裡的門，瀏覽器連的是主機那邊。

- **`127.0.0.1:8080:80` 多了 IP**：只讓這台主機自己連得到。只寫 `8080:80`，同網路的其他電腦也連得到。

- **連線的順序**：瀏覽器 → 主機 8080 → 容器 80 → Nginx。老師的白板是從下往上畫，這裡改成由上往下。

---

## 06　從主機查看容器

### 老師白板原圖

> [!example]- 2742.jpg：容器與主機（點開展開）
> ![[附件/devops-whiteboards/原照/2742.jpg]]

> [!example]- 2737.jpg：開發到維運（點開展開）
> ![[附件/devops-whiteboards/原照/2737.jpg]]

### 流程圖

```mermaid
flowchart TD
  admin([管理者]):::person --> term[主機上的終端機]:::local
  term -->|docker exec -it web sh| sh
  subgraph host [Docker 主機]
    ps((查狀態<br>docker ps)):::step --> c
    subgraph c [執行中的容器 web]
      sh[sh]:::local --> t[nginx -t]:::local
    end
    c --> logs((看日誌<br>docker logs web)):::step
  end
  c -.->|輸入 exit 離開，網站繼續執行| term
  s1[執行中]:::cloud -->|docker stop| s2[已停止]:::step
  s2 -->|docker start| s1
  s2 -->|docker rm| s3[已移除]:::bad
  classDef person fill:#ede9fe,stroke:#7c3aed,color:#2e1065
  classDef local fill:#dbeafe,stroke:#2563eb,color:#172554
  classDef cloud fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef step fill:#fef3c7,stroke:#d97706,color:#451a03
  classDef bad fill:#fee2e2,stroke:#dc2626,color:#450a0a
```

> [!tip]- 圖上的名詞看不懂？點開看註解
> - **Log（日誌）**：程式一行一行寫下的紀錄，例如誰連進來、哪裡出錯
> - **Docker**：把程式和它需要的環境打包成「容器」的工具，在哪台電腦跑結果都一樣
> - **Container（容器）**：用映像檔跑起來的一個執行中的程式，彼此隔開，砍掉重開很快
> - **Nginx**：常用的網頁伺服器，負責把網頁送給瀏覽器；`nginx -t` 是檢查設定檔有沒有寫錯
> - **sh（Shell）**：在終端機打指令的程式，`docker exec -it web sh` 就是進到容器裡打指令

### 流程步驟解說

1. 用 `docker ps` 看容器有沒有在跑。

2. 用 `docker logs web` 看容器印出來的訊息，網站有問題先看這裡。

3. 用 `docker exec -it web sh` 進到容器裡面，可以下指令檢查，例如 `nginx -t` 檢查設定檔。

4. 輸入 `exit` 離開，容器和網站繼續執行。

5. 下面那排是容器的狀態：執行中可以停止，停止後可以再啟動，也可以移除。

### 實際設定範例

| 指令 | 用途 |
|---|---|
| `docker ps` | 看執行中的容器；加 `-a` 連停止的也列出來 |
| `docker logs web` | 看 web 容器的日誌 |
| `docker exec -it web sh` | 在執行中的容器裡開一個 sh，`-it` 讓我可以打字互動 |
| `nginx -t` | 在容器裡檢查 Nginx 的設定檔有沒有寫錯 |
| `docker stop`／`docker start` | 停止／重新啟動容器 |
| `docker rm` | 移除容器 |

### 容易搞混的地方

- **exec 進去再 exit，容器不會停**：exit 只是關掉我開的那個 sh。要停容器，用 `docker stop`。

- **停止不等於刪除**：停止的容器還在，`docker ps -a` 看得到，可以再 start。rm 之後才真的不見。

- **Alpine 通常只有 sh**：`nginx:alpine` 這種精簡版不一定有 bash，打 `bash` 會說找不到。

- **移除前先確認資料**：容器裡改的東西，移除就跟著消失，要留的先另外保存。

---

## 07　從筆記到網站發布

### 老師白板原圖

> [!example]- 2725.jpg：筆記發布（點開展開）
> ![[附件/devops-whiteboards/原照/2725.jpg]]

> [!example]- 2724.jpg：文章互相引用（點開展開）
> ![[附件/devops-whiteboards/原照/2724.jpg]]

### 流程圖

```mermaid
flowchart TD
  author([作者]):::person -->|編輯| obs[Obsidian 筆記]:::local
  llm((LLM 輔助<br>整理文章與連結)):::step --> obs
  obs --> a
  subgraph vault [Markdown 筆記庫]
    a[文章 A]:::local <-->|"互相引用 [[文章 B]]"| b[文章 B]:::local
  end
  vault -->|git push| gh[(GitHub)]:::cloud
  gh -->|讀取筆記| q{{Quartz 產生靜態網頁}}:::step
  q -->|部署| pages[GitHub Pages]:::cloud
  pages -->|用瀏覽器閱讀| reader([讀者]):::person
  classDef person fill:#ede9fe,stroke:#7c3aed,color:#2e1065
  classDef local fill:#dbeafe,stroke:#2563eb,color:#172554
  classDef cloud fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef step fill:#fef3c7,stroke:#d97706,color:#451a03
```

> [!tip]- 圖上的名詞看不懂？點開看註解
> - **Git**：版本控制工具，把每次修改存成一個版本，改壞了可以回到之前的版本
> - **commit／push／pull**：commit 是在本機存一個版本，push 是把版本推上 GitHub，pull 是把 GitHub 上的新版本拉下來
> - **GitHub**：放 Git 儲存庫的網站，可以多人一起改、審查、備份程式碼
> - **部署（Deploy）**：把做好的程式或網站放到伺服器上，讓使用者可以用
> - **GitHub Pages**：GitHub 免費幫你架靜態網站的服務，這個部落格就是放在這裡
> - **Markdown**：用 # 當標題、- 當條列的簡單寫作格式，這個部落格的文章都是 .md 檔
> - **Obsidian**：寫 Markdown 筆記的軟體，可以用 [[ ]] 讓文章互相連結
> - **Quartz**：把 Markdown 筆記轉成網站的工具，這個部落格就是用它產生的
> - **LLM**：大型語言模型，例如 Claude、ChatGPT，這裡用來幫忙整理文章、標籤和連結

### 流程步驟解說

1. 在 Obsidian 寫筆記，LLM 幫忙整理標籤和文章之間的連結。

2. 筆記之間用 `[[文章名稱]]` 互相引用，讀者可以沿著連結一直看下去。

3. `git push` 把筆記庫送上 GitHub。

4. GitHub Actions 跑 Quartz，把 Markdown 做成網頁。

5. 網頁部署到 GitHub Pages，讀者用瀏覽器就看得到。

這張就是我現在這個部落格的做法，詳細的寫在 [[P01-1 一篇文章怎麼變成學習部落格]]。

### 實際設定範例

| 指令或語法 | 用途 |
|---|---|
| `[[文章名稱]]` | 連到另一篇筆記 |
| `git add`、`git commit`、`git push` | 把寫好的筆記送上 GitHub |
| `git status` | 推之前看這次要送出去的檔案，確認沒有不該公開的東西 |
| `npx quartz build --serve` | 在自己電腦先預覽網站 |

### 容易搞混的地方

- **Quartz 和 GitHub Pages 不一樣**：Quartz 是印刷廠，負責把筆記做成網頁；GitHub Pages 是書店，負責把網頁放出來給人看。

- **LLM 是幫忙整理，不是幫忙寫**：內容對不對、哪篇可以公開，還是要自己決定。

- **發布前先看公開範圍**：只有 content 會公開，raw 和 wiki 留在自己電腦。

---

## 08　程式部署與存取授權

### 老師白板原圖

> [!example]- 2722.jpg：部署與授權（點開展開）
> ![[附件/devops-whiteboards/原照/2722.jpg]]

### 流程圖

```mermaid
flowchart TD
  dev([開發者]):::person -->|提交| code[(公司程式碼)]:::bad
  code --> pack((封裝與測試)):::bad
  pack -->|部署| app
  subgraph env [伺服器環境]
    app[應用程式]:::local
    db[(資料庫)]:::cloud
    chk{權限檢查}:::step
    no[拒絕]:::bad
  end
  app -->|查詢| db
  db -->|回傳資料| app
  ua([使用者甲]):::person -->|查閱| login[帳號登入]:::local
  ub([使用者乙]):::person -->|編輯| login
  login -->|提出請求| chk
  chk -->|允許| app
  chk -->|不允許| no
  classDef person fill:#ede9fe,stroke:#7c3aed,color:#2e1065
  classDef local fill:#dbeafe,stroke:#2563eb,color:#172554
  classDef cloud fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef step fill:#fef3c7,stroke:#d97706,color:#451a03
  classDef bad fill:#fee2e2,stroke:#dc2626,color:#450a0a
```

> [!tip]- 圖上的名詞看不懂？點開看註解
> - **commit／push／pull**：commit 是在本機存一個版本，push 是把版本推上 GitHub，pull 是把 GitHub 上的新版本拉下來
> - **部署（Deploy）**：把做好的程式或網站放到伺服器上，讓使用者可以用

### 流程步驟解說

1. **上半部是部署**：開發者提交程式碼，經過封裝和測試，部署到伺服器上變成應用程式。

2. 應用程式需要資料時，向資料庫查詢，資料庫再把資料回傳。

3. **下半部是使用者怎麼存取**：使用者先用帳號登入，系統才知道他是誰。

4. 登入後提出的每個請求，都會先經過權限檢查：允許就交給應用程式處理，不允許就拒絕。

5. 白板上的例子：甲只能查閱，乙還能修改資料。兩個人都登入成功，能做的事卻不一樣。

### 實際設定範例

這張是觀念，沒有特定的指令，但課程裡做過的東西都能對上：

| 做過的事 | 對應到圖上的哪裡 |
|---|---|
| GitHub 儲存庫的 Collaborators（[[實作 6-1 建立小組部落格名錄，用 PR 加入自己的資料]]） | 權限檢查：組員被加進來，才能推分支 |
| PR 的作者不能核准自己的 PR（[[實作 6-2 審查組員的 PR，並解決合併衝突]]） | 權限檢查：同樣登入了，能做的事不一樣 |
| `docker login` 用錯帳號推不上去（[[容器 4-1 把映像檔推上 Docker Hub]]） | 登入成功，但權限檢查沒過 |
| Docker Hub 儲存庫設成 Public | 不用登入也能查閱（下載） |

### 容易搞混的地方

- **驗證和授權是兩件事**：登入是確認「你是誰」（驗證），權限檢查是決定「你能做什麼」（授權）。

- **登入成功不代表什麼都能做**：甲和乙都登入了，但只有乙能修改資料。

- **使用者不會直接碰到資料庫**：都要透過應用程式，資料庫只回應應用程式的查詢。

---

## 09　部落格的兩條上線路線：Pages 和 Docker 映像檔

這張是 5-1 加碼 Lab（推上 GitHub 自動 test、build、deploy 到 Docker Hub）上課前的白板。左上角是這一段課的地圖：回顧 → Dockerfile → Docker Compose → 監控與告警。

### 老師白板原圖

> [!example]- 5-1 上課白板（點開展開）
> ![[附件/devops-whiteboards/原照/5-1.jpg]]

### 流程圖

```mermaid
flowchart TD
  dev([作者]):::person --> md[Markdown 文章]:::local
  md --> build[Build：把 md 轉成 html]:::step
  build --> dir[產出的網頁資料夾]:::local
  subgraph r1 [路線一：我現在的部落格]
    pages[GitHub Pages]:::cloud
  end
  subgraph r2 [路線二：5-1 加碼 Lab]
    df[Dockerfile<br>FROM nginx<br>COPY 網頁]:::step
    img[Docker Image]:::local
    hub[(Docker Hub)]:::cloud
    srv[伺服器上的容器]:::local
  end
  dir -->|上傳| pages
  pages --> r1user([讀者]):::person
  dir --> df
  df -->|docker build| img
  img -->|docker push| hub
  hub -->|docker pull| srv
  srv --> r2user([使用者]):::person
  classDef person fill:#ede9fe,stroke:#7c3aed,color:#2e1065
  classDef local fill:#dbeafe,stroke:#2563eb,color:#172554
  classDef cloud fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef step fill:#fef3c7,stroke:#d97706,color:#451a03
```

> [!tip]- 圖上的名詞看不懂？點開看註解
> - **GitHub Pages**：GitHub 免費幫你架靜態網站的服務，這個部落格就是放在這裡
> - **Docker**：把程式和它需要的環境打包成「容器」的工具，在哪台電腦跑結果都一樣
> - **Image（映像檔）**：容器的模板，裡面有程式和執行環境；用同一個映像檔可以開出很多個容器
> - **Container（容器）**：用映像檔跑起來的一個執行中的程式，彼此隔開，砍掉重開很快
> - **Dockerfile**：做映像檔的食譜：FROM 選基底、COPY 放檔案、RUN 安裝、CMD 設定啟動指令
> - **Docker Hub／ECR（映像檔倉庫）**：放映像檔的地方，push 上去之後換一台電腦也能 pull 下來用；ECR 是 AWS 的映像檔倉庫
> - **Nginx**：常用的網頁伺服器，負責把網頁送給瀏覽器；`nginx -t` 是檢查設定檔有沒有寫錯
> - **Markdown**：用 # 當標題、- 當條列的簡單寫作格式，這個部落格的文章都是 .md 檔

### 流程步驟解說

1. **白板最上面一排是 Dockerfile 的基本用法**：把程式和 Dockerfile 放在一起，Build 之後得到 Docker Image。Dockerfile 就是 Build 時照著做的食譜。

2. **中間一排（黑色）是我現在的部落格**：寫 Markdown，Build 把 md 轉成 html，產出一個網頁資料夾，放上 GitHub Pages，讀者就看得到。

3. **最下面一排（紅色）是 5-1 要做的路線**：一樣從 Markdown 開始，但多寫一個 Dockerfile，用 `FROM nginx` 當底，再把網頁 `COPY` 進去，做成映像檔。

4. 映像檔推上 Docker Hub，伺服器再拉下來開成容器，使用者連到伺服器看網站。

5. 5-1 加碼 Lab 是把第 3、4 步交給 GitHub Actions：一推上 GitHub，就自動 test、build，再推到 Docker Hub。

### 實際設定範例

| 指令或寫法 | 用途 |
|---|---|
| `FROM nginx:alpine` | Dockerfile 的第一行，用 nginx 當底，它負責把網頁送出去 |
| `COPY public /usr/share/nginx/html` | 把做好的網頁複製到 nginx 放網頁的地方 |
| `docker build -t 帳號/study-blog:標籤 .` | 照 Dockerfile 建置映像檔 |
| `docker push 帳號/study-blog:標籤` | 推上 Docker Hub |
| `docker pull`、`docker run -d -p 8080:80 映像檔` | 在伺服器下載並開成容器 |

這些我在 [[容器 3-2 建置快取、dockerignore 與正式版 v2]] 和 [[容器 4-1 把映像檔推上 Docker Hub]] 手動做過一次，5-1 是把同樣的事寫成自動流程。

### 容易搞混的地方

- **兩條路線的終點不一樣**：Pages 是 GitHub 幫我放網頁；Docker 路線是我自己有一台伺服器在跑容器，Docker Hub 只是放映像檔的倉庫，不會幫我開網站。

- **路線二的 Build 做了兩次**：一次是 md 轉 html，一次是 docker build 把網頁包成映像檔，兩個 build 不是同一件事。

- **FROM nginx 不是寫部落格用的**：nginx 只負責把做好的網頁送給瀏覽器，Markdown 要先轉好才放得進去。

- **推上 Docker Hub 需要登入**：自動流程裡的帳號和 Token 要放在 GitHub 的 Secrets，不能寫進流程檔，跟第 04 張一樣。

---

## 10　Docker Compose：好幾個容器一起跑要想的事

一個系統常常不只一個容器，例如自己寫的程式（A）加上別人做好的資料庫（B）。這張白板列出把它們放在一起時要解決的問題，Docker Compose 就是用來處理這些的。

### 老師白板原圖

> [!example]- Docker Compose 上課白板（點開展開）
> ![[附件/devops-whiteboards/原照/Compose.jpg]]

---

> [!note] 白板原圖的對應
> 一張白板常常同時畫了好幾個主題，所以同一張照片會出現在不只一個地方。原圖照片的編號和主題是我自己對照整理的。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%

### 流程圖

```mermaid
flowchart TD
  user([使用者]):::person -->|只連到 A| A
  subgraph net [同一個 network]
    A[容器 A<br>自己寫的程式]:::local
    B[容器 B<br>別人做好的組件<br>例如資料庫]:::cloud
  end
  A -->|用服務名稱找到 B| B
  B -.->|④ B 要先準備好| A
  df[Dockerfile]:::step -->|⑤ build| A
  img[(現成的 Image)]:::cloud -->|⑤ 直接拉| B
  A --- va[(A 的資料)]:::local
  B --- vb[(B 的資料)]:::local
  classDef person fill:#ede9fe,stroke:#7c3aed,color:#2e1065
  classDef local fill:#dbeafe,stroke:#2563eb,color:#172554
  classDef cloud fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef step fill:#fef3c7,stroke:#d97706,color:#451a03
```

> [!tip]- 圖上的名詞看不懂？點開看註解
> - **Docker**：把程式和它需要的環境打包成「容器」的工具，在哪台電腦跑結果都一樣
> - **Image（映像檔）**：容器的模板，裡面有程式和執行環境；用同一個映像檔可以開出很多個容器
> - **Container（容器）**：用映像檔跑起來的一個執行中的程式，彼此隔開，砍掉重開很快
> - **Dockerfile**：做映像檔的食譜：FROM 選基底、COPY 放檔案、RUN 安裝、CMD 設定啟動指令
> - **network（容器網路）**：讓幾個容器在同一個網路裡，可以直接用服務名稱互相連線

### 流程步驟解說

1. **需求**：系統要 A、B 兩個容器一起合作才能動。

2. **① 這些組件要怎麼溝通**：把 A、B 放進同一個 network，A 就能用 B 的名稱找到它，不用記 IP。白板左邊那個框，就是把 A、B 圈在同一個 network 裡。

3. **③ 滿足原始需求**：使用者只會連到 A，A 再去找 B 拿資料，B 不用開放給外面。

4. **④ 容器之間的順序**：A 一啟動就要連 B，B 還沒好，A 就會出錯，所以要先開 B 再開 A。

5. **⑤ 容器怎麼建立**：自己寫的程式用 Dockerfile **build**；固定用別人的組件（像資料庫）就**直接拉 Image**。白板右上角的紅色小圖就是這兩種：App 從 Dockerfile build 出來，B 直接用 Image。

6. 每個容器下面的圓圈，是它要保存資料的地方。容器刪掉，資料還要在。

### 實際設定範例

把上面這些寫進一個 `compose.yaml`，大概長這樣：

```yaml
services:
  app:            # 容器 A：自己寫的程式
    build: .      # ⑤ 用 Dockerfile build
    ports:
      - "8080:3000"
    depends_on:   # ④ 先開 db 再開 app
      - db
  db:             # 容器 B：別人做好的組件
    image: mysql:8   # ⑤ 直接拉 Image
    volumes:
      - db-data:/var/lib/mysql
volumes:
  db-data:
```

→ 同一個 compose.yaml 裡的服務，會自動放進同一個 network，app 用 `db` 這個名稱就連得到資料庫（①）。`db` 沒有寫 `ports`，外面連不到，只有 app 連得到（③）。

| 指令 | 用途 |
|---|---|
| `docker compose up -d` | 照 compose.yaml 把所有容器建好、在背景啟動 |
| `docker compose ps` | 看這個 compose.yaml 的容器狀態 |
| `docker compose logs -f 服務名` | 看某個容器的日誌 |
| `docker compose down` | 把容器和 network 一起收掉，volume 會留著 |
| `docker compose down -v` | 連 volume 一起刪，資料會不見，要小心 |

我在 [[容器 4-2 用 compose 管理寫作環境]] 用過 compose，不過那次只有一個服務，這張講的是好幾個服務一起跑的情況。

### 容易搞混的地方

- **depends_on 只管「先開」，不管「準備好」**：資料庫的容器開了，不代表資料庫已經可以連。要等它真的好，要再加 healthcheck。

- **容器之間不要用 localhost**：在 A 裡面打 localhost，指的是 A 自己。要連 B，用 B 的服務名稱。

- **build 和 image 二選一**：自己的程式會一直改，所以每次 build；別人的組件不會改，直接拉現成的就好。

- **只有使用者要連的容器才需要 ports**：資料庫不開 ports 比較安全。

- **down 和 down -v 差很多**：down 只收掉容器，資料還在；加 `-v` 連資料一起刪。

## 相關筆記

- [[DevOps]]
- 概念：[[DevOps概念|DevOps]]、[[GitHub]]、[[GitHub Actions]]、[[Docker Registry]]
- [[AWS 課堂白板圖解]]：AWS 課的白板，部署到 EC2 那張可以跟這篇對照
%% AI 管理區：結束 %%
