---
title: 封包分析，用 Wireshark 看懂網路在傳什麼
date: 2026-12-26
tags:
  - 網路
  - 資安
description: "封包分析課 1-1～2-2 的精簡整理：Wireshark 和過濾語法，用 ping 看 Ethernet、IP、ICMP、ARP，用 DNS 看 UDP，用 FTP、HTTP 看 TCP 三次交握和四次交握，以及自製封包要遵守的底線"
aliases:
  - "網路與資安/封包分析，用 Wireshark 看懂網路在傳什麼"
draft: false
---

> [!abstract] 這篇在整理什麼
> 網路概論講的是理論，這門課是用 Wireshark 把封包抓下來，一層一層打開看，對照 [[1-2 OSI 七層模型]] 和 [[2-2 IP、TCP、UDP]] 學過的欄位。

## 一、1-1　Wireshark 和過濾

```mermaid
flowchart LR
  nic[網路卡上的所有封包]:::gray -->|擷取過濾<br/>抓之前就篩| cap[抓下來的封包]:::a -->|顯示過濾<br/>抓完再挑| view[畫面上看到的]:::g
  classDef a fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
  classDef g fill:#dcfce7,stroke:#16a34a,color:#14532d
  classDef o fill:#fef3c7,stroke:#d97706,color:#78350f
  classDef p fill:#ede9fe,stroke:#7c3aed,color:#3b0764
  classDef r fill:#fee2e2,stroke:#dc2626,color:#7f1d1d
  classDef gray fill:#f1f5f9,stroke:#64748b,color:#0f172a
```

- **Wireshark**：免費的封包分析工具，可以即時抓下網路卡上的封包，一層一層解開給你看。它能看、不能改，也沒辦法幫你擋攻擊。

- **抓得到什麼要看設備**：Hub 會把封包送給每一台，所以抓得到別人的；Switch 只送給目的地，通常只抓得到自己的，要看別人的得在交換器設定鏡像埠。

- **兩種過濾**：

| | 擷取過濾（Capture Filter） | 顯示過濾（Display Filter） |
|---|---|---|
| 時機 | 抓之前就決定只抓哪些 | 全部抓下來，再挑出要看的 |
| 語法例子 | `host 192.168.2.1` | `ip.addr == 192.168.2.1` |

- **顯示過濾常用語法**（講義範例）：

| 想看什麼 | 過濾條件 |
|---|---|
| ARP 封包 | `arp` |
| 跟 Gateway 有關的封包 | `ip.addr == 192.168.2.1` |
| 加密網頁和一般網頁 | `tcp.port == 443 or tcp.port == 80` |
| 用網頁上傳大量資料 | `tcp.dstport == 80 and tcp.len > 554` |

條件可以用 `and`、`or`、`not` 組合，輸入框變綠色代表語法對、紅色代表寫錯。

## 二、1-2　ping 和 DNS

```mermaid
sequenceDiagram
  participant PC as 我的電腦
  participant LAN as 同網段的所有人
  participant T as 目的主機（同網段）
  PC->>LAN: ARP 請求（廣播）：誰是這個 IP？
  T-->>PC: ARP 回覆：我的 MAC 是 …
  PC->>T: ICMP Echo request（Type 8）
  T-->>PC: ICMP Echo reply（Type 0）
```

- **ping Gateway**：抓下來看得到三層，

| 層 | 看到的欄位 |
|---|---|
| Ethernet | 來源和目的 MAC，Type 0x0800 代表裡面是 IP |
| IP | 來源和目的 IP、TTL，Protocol 1 代表裡面是 ICMP |
| ICMP | Type 8 是請求（Echo request），Type 0 是回覆（Echo reply） |

- **ping 其他主機之前先問 ARP**：電腦只知道對方 IP，不知道 MAC，所以先廣播「誰是這個 IP？」（ARP 請求），對方回覆自己的 MAC 之後，才送出 ping。

- **DNS 查詢**：ping 一個網址時，會先送 DNS 查詢給 DNS 伺服器，走的是 **UDP 53 埠**。UDP 不用先建立連線，送出就好，所以快，但不保證送到。

## 三、2-1　FTP 和 HTTP（TCP）

> [!tip] 動畫
> 三次交握、四次交握實際怎麼來回，可以看 [[2-2 IP、TCP、UDP]] 裡的動畫。

- **TCP 三次交握**（建立連線）：SYN → SYN/ACK → ACK。

- **TCP 四次交握**（結束連線）：FIN → ACK → FIN → ACK。

- **FTP**：21 埠傳指令、20 埠傳資料。分主動模式和被動模式，差在資料連線是由誰發起。帳號密碼是**明碼**傳的，用 Wireshark 抓得到，所以現在改用 SFTP 或 FTPS。

- **HTTP**：80 埠。請求裡看得到方法（GET、POST）、網址、瀏覽器資訊；回覆裡看得到狀態碼（200 成功、404 找不到、500 伺服器錯誤）。HTTP 也是明碼，HTTPS（443）才會加密。

## 四、2-2　自製封包和使用底線

- 用 **Colasoft Packet Builder** 自己組封包再送出，練習自訂 ping 的內容、送時間戳記請求、改來源位址，理解每個欄位真正的作用。

- 課堂情境題：有人一直試圖連進我的電腦、有人佔滿頻寬、有人在區網架站分享盜版，要怎麼用封包分析**找出是誰**，再想辦法處理。

- **絕對要遵守的底線**：妨礙別人使用網路、竊取別人的帳號密碼、冒用別人身分，都可能觸犯刑法（例如無故取得或變更他人電腦紀錄）。這些技巧只能在自己的環境或有授權的情況下練習。

## 本章重點

- Wireshark 可以把網路卡上的封包抓下來，用過濾語法只看想看的部分。
- ping 可以看到 Ethernet、IP、ICMP，第一次連線前還會先看到 ARP。
- DNS 查詢走 UDP，FTP 和 HTTP 走 TCP，可以看到三次交握和四次交握。
- 自製封包只能在自己的實驗環境練習，不能拿去打別人的網路。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[3-2 無線網路]]
- 下一篇：[[資訊安全，從資訊蒐集到個人防護]]
- 回到目錄：[[1 觀念筆記/1 網路與資安/index|網路與資安]]

## 相關筆記

- [[Linux 4 網路服務整合，防火牆到監控和備份]]
- [[VPC 1 怎麼運作，封包從網際網路走到 EC2]]
- [[VPC 2 自己建一個 VPC，從規劃網段到連不上時怎麼查]]
%% AI 管理區：結束 %%
