---
title: Linux 4 網路服務整合，防火牆到監控和備份
date: 2026-12-26
tags:
  - Linux
  - 網路
description: "Linux 網路服務整合課 1-1～5-1 的精簡整理：pfSense 防火牆、DHCP、DNS、nginx 和負載平衡、fail2ban 和 GoAccess、XigmaNAS 和 RAID、LibreNMS 監控、Webmin 和再生龍備份"
aliases:
  - "Linux 系統/Linux 網路服務整合，防火牆到監控和備份"
draft: false
---

> [!abstract] 這篇在整理什麼
> 這門課用好幾台 Ubuntu 24.04 虛擬機，一步一步架出一個小公司的網路：防火牆、發 IP、DNS、網站、入侵防禦、儲存、監控、管理和備份。每個單元只留「這個服務在做什麼、用什麼套件」。

## 一、整個架構

```mermaid
flowchart LR
  net[外部網路]:::bad --> fw[pfSense 防火牆]:::cloud
  fw --> dhcp[DHCP<br/>發 IP]:::local
  fw --> dns[DNS<br/>名稱解析]:::local
  fw --> web[nginx<br/>網站、負載平衡]:::local
  web --> f2b[fail2ban<br/>封鎖攻擊]:::bad
  fw --> nas[XigmaNAS<br/>檔案分享]:::local
  mon[LibreNMS<br/>監控]:::cloud -.-> fw
  mon -.-> web
  mon -.-> nas
  classDef local fill:#dbeafe,stroke:#2563eb,color:#172554
  classDef cloud fill:#dcfce7,stroke:#16a34a,color:#052e16
  classDef bad fill:#fee2e2,stroke:#dc2626,color:#450a0a
```

## 二、1-1　課程介紹和準備

- 現代管理的重點：服務要穩定、出事要能快速恢復，所以**建置前就要先規劃**，網路怎麼切、要備份什麼。

- 準備工作：裝虛擬化軟體、設定虛擬網路、做一台裝好通用套件的伺服器母機，之後每個服務都從母機複製。

## 三、1-2　防火牆：pfSense

- **防火牆**照規則決定封包能不能通過，分成封包過濾、狀態檢查、應用層等類型。

> [!note]- 點開看細節
> - **pfSense**：免費的防火牆系統，裝好用瀏覽器管理（WebGUI）。
>
> - 練習內容：基本設定、內建 DHCP 和 IP 綁定、**通訊埠轉發**（把外面的連線轉給內部的伺服器）、封鎖特定網站、流量管制。

## 四、2-1　DHCP：自動發 IP

- **運作四步驟（DORA）**：用戶端廣播找伺服器（Discover）→ 伺服器提供 IP（Offer）→ 用戶端要求（Request）→ 伺服器確認（Ack）。

- **套件**：`isc-dhcp-server`。

- **兩種分配**：一般電腦用**動態分配**（從範圍裡隨便給一個）；伺服器、印表機用**固定分配**（照 MAC 位址永遠給同一個 IP）。

## 五、2-2　DNS：網址變成 IP

- **運作**：電腦問 DNS 伺服器「這個網址的 IP 是多少」，不知道就一層一層往上問（根 → .tw → .com.tw …）。

> [!note]- 點開看細節
> - **套件**：`bind9`。
>
> - **常見紀錄**：A（名稱 → IPv4）、AAAA（→ IPv6）、CNAME（別名）、MX（郵件伺服器）、PTR（IP → 名稱，反解）。
>
> - 最後把 DHCP 發給用戶端的 DNS 改成自己架的這台。

## 六、3-1　網站：nginx

- **組成**：瀏覽器 → 網頁伺服器（nginx）→ 程式（PHP）→ 資料庫。

> [!note]- 點開看細節
> - **反向代理**：nginx 站在前面接住所有連線，再轉給後面的伺服器，使用者不知道後面有幾台。
>
> - 練習內容：內部架兩台網站（nginx＋php-fpm），用 `rsync` 讓兩台內容同步；再架一台對外的 nginx 做**負載平衡**，把流量分給後面兩台。常見分配方式有輪流（round robin）、權重、照連線數最少。

## 七、3-2　入侵防禦和日誌分析

- **IDS** 只偵測、發警報；**IPS** 偵測到就直接擋。

> [!note]- 點開看細節
> - **fail2ban**：一直看日誌，用**正規表示式**比對可疑的紀錄，超過門檻就用防火牆封鎖來源 IP。練習的規則：30 秒內連線超過 60 次、10 秒內錯誤要求超過 100 次、10 秒內 ping 超過 1,000 次，都封鎖 10 分鐘。
>
> - **GoAccess**：把網站的存取日誌整理成報表，看流量、熱門頁面、來源。

## 八、4-1　儲存：XigmaNAS 和 RAID

- **RAID**：把多顆硬碟組在一起，

> [!note]- 點開看細節
> | 類型 | 做法 | 特色 |
> |---|---|---|
> | RAID 0 | 資料分散寫在每顆 | 最快，但壞一顆全部沒了 |
> | RAID 1 | 兩顆寫一樣的內容 | 壞一顆還有另一顆，容量剩一半 |
> | RAID 5 | 分散寫＋同位元檢查 | 至少 3 顆，壞一顆可以救回來 |
>
> - **備份方式**：完整備份、增量備份（只備份上次之後變動的）、差異備份（備份上次完整備份後變動的）。
>
> - **XigmaNAS**：免費的 NAS 系統，練習了網路芳鄰（SMB）分享、帳號權限、RAID 1 和 FTP。

## 九、4-2　監控：LibreNMS

- 服務要穩定，就要一直**量測、評估、出事通知**。

- **LibreNMS**：開源的網路監控系統，主要用 **SNMP** 去收各台設備的狀態，也可以裝 Agent 收更多資訊。

- 練習內容：架設、加入要監看的節點、看儀表板、加上 Agent。

## 十、5-1　系統管理和備份

- **Webmin**：用瀏覽器管理整台 Linux（帳號、服務、排程……），不用一直打指令；**Usermin** 是給一般使用者用的版本。

- **映像檔備份**：把整顆硬碟備份成一個映像檔，壞了可以整台還原。常用**再生龍（Clonezilla）**。

## 本章重點

- 整個課程在虛擬機裡架一個小公司的網路：防火牆、DHCP、DNS、網站、儲存、監控、備份。
- pfSense 當防火牆和閘道，DHCP 自動發 IP，DNS 把網址轉成 IP。
- nginx 架網站和負載平衡，fail2ban 自動封鎖暴力破解，GoAccess 分析網站日誌。
- XigmaNAS 做網路儲存，RAID 用多顆硬碟提高速度或容錯。
- LibreNMS 監控設備狀態，Webmin 用網頁管理主機，再生龍做整台備份。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[Linux 3 Shell Script，從變數到函式]]
- 回到目錄：[[1 觀念筆記/2 Linux 系統/index|Linux 系統]]

## 相關筆記

- [[雲端 5 AWS 課堂白板圖解|AWS 課堂白板圖解・第二部分]]：雲端上的防火牆（安全群組、NACL）
- [[監控實作紀錄總覽]]：用 Prometheus 監控，可以跟 LibreNMS 對照
%% AI 管理區：結束 %%
