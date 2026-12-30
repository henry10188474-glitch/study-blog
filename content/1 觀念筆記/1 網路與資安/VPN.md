---
title: VPN 與 IPSec VPN
date: 2026-12-15
tags:
  - 網路
  - 資安
aliases:
  - "VPN"
  - "網路與資安/VPN"
draft: false
description: VPN 是在公共網路上建立加密通道；整理 IPSec 三大安全特色、對稱與非對稱加密、HMAC、AH 與 ESP，以及 Cisco 和 AWS 的差別
---

> [!abstract] 這篇在整理什麼
> VPN 是在公共網路上建立加密通道；整理 IPSec 三大安全特色、對稱與非對稱加密、HMAC、AH 與 ESP，以及 Cisco 和 AWS 的差別。

## 一、VPN 是什麼

[[VPN概念|VPN]]（Virtual Private Network，虛擬私人網路）：在**公共網路**（Internet）上，建立一條**加密的虛擬通道**（Tunnel），讓私人網路之間可以安全地互通。

| 比較 | P2P 專線 | VPN |
| ---- | ---- | ---- |
| 線路 | 向電信業者租一條專用線路 | 利用現有的 Internet |
| 成本 | 比較高 | 比較低 |
| 加密 | 不一定 | 加密型 VPN 會加密 |

兩種常見的 VPN：

- **Site-to-Site VPN**：公司 ↔ 公司，例如總公司和分公司互通
- **Remote Access VPN**：人 ↔ 公司，例如在家遠端連回公司

## 二、封包怎麼走

```mermaid
flowchart LR
  pc1[分公司 PC]:::a --> r1[分公司 Router<br/>封裝＋加密]:::r
  r1 == 加密的通道 Tunnel ==> net((Internet)):::gray
  net ==> r2[總公司 Router<br/>解密＋解除封裝]:::r --> pc2[總公司 Server]:::a
  classDef a fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
  classDef g fill:#dcfce7,stroke:#16a34a,color:#14532d
  classDef o fill:#fef3c7,stroke:#d97706,color:#78350f
  classDef p fill:#ede9fe,stroke:#7c3aed,color:#3b0764
  classDef r fill:#fee2e2,stroke:#dc2626,color:#7f1d1d
  classDef gray fill:#f1f5f9,stroke:#64748b,color:#0f172a
```

分公司 PC → 分公司 Router（**封裝＋加密**）→ Internet（傳的是加密後的封包）→ 總公司 Router（**解密＋解除封裝**）→ 總公司 Server

Tunnel 是通道，加密是保護通道裡的資料，兩個不是同一件事。

## 三、IPSec 三大安全特色

口訣：**防偷看、防竄改、防冒充**

| 特色                       | 防什麼   | 用的技術                           |
| ------------------------ | ----- | ------------------------------ |
| Confidentiality 機密性      | 資料被偷看 | DES、3DES、AES                   |
| Data Integrity 完整性       | 資料被竄改 | HMAC-MD5、HMAC-SHA-1、HMAC-SHA-2 |
| Peer Authentication 身分驗證 | 身分被冒充 | PSK(預先共用金鑰)、RSA 簽章             |

另外，**DH（Diffie-Hellman）** 負責金鑰交換：兩邊各自算出同一把金鑰，金鑰本身不用在網路上傳。

## 四、對稱加密和非對稱加密

VPN 會**同時用到**這兩種，不是把 VPN 分成兩類。

- **對稱加密**：加密、解密用同一把金鑰，速度快，拿來加密大量資料（例如 AES）
- **非對稱加密**：公鑰、私鑰一對，速度慢，拿來交換金鑰和做數位簽章（例如 RSA）

## 五、HMAC：怎麼確認資料沒被改

```mermaid
sequenceDiagram
  participant S as 發送端
  participant R as 接收端
  Note over S: 資料＋共享金鑰 → 算出摘要
  S->>R: 資料＋摘要一起送
  Note over R: 用同一把金鑰再算一次
  Note over R: 一樣＝沒被改，不一樣＝被改過
```

1. 發送端：資料 ＋ 共享金鑰 → 算出摘要（Digest），跟資料一起送出
2. 接收端：用同一把金鑰，把收到的資料再算一次
3. 兩個 Digest 一樣 → 資料沒被改；不一樣 → 被改過

Hash 是**單向**的，不能還原，只能重新算、再比對。HMAC 比一般 Hash 多了金鑰，所以駭客就算改了資料，也做不出正確的 Digest。

## 六、AH 和 ESP

| | AH | ESP |
| ---- | ---- | ---- |
| 加密 | 沒有 | 有 |
| 完整性、來源驗證 | 有 | 有 |
| IP Protocol 編號 | 51 | 50 |

AH、ESP 是 IP Protocol 編號，不是 TCP／UDP Port。記法：**AH 不加密，ESP 會加密**。

## 七、IKE 兩個階段

```mermaid
flowchart LR
  a[Phase 1<br/>確認身分、談規則]:::o --> b[IKE SA<br/>安全的協商通道]:::a --> c[Phase 2<br/>決定資料怎麼保護]:::o --> d[IPSec SA<br/>開始傳加密資料]:::g
  classDef a fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
  classDef g fill:#dcfce7,stroke:#16a34a,color:#14532d
  classDef o fill:#fef3c7,stroke:#d97706,color:#78350f
  classDef p fill:#ede9fe,stroke:#7c3aed,color:#3b0764
  classDef r fill:#fee2e2,stroke:#dc2626,color:#7f1d1d
  classDef gray fill:#f1f5f9,stroke:#64748b,color:#0f172a
```

- **Phase 1**：雙方先確認身分、談好規則，建立 IKE SA
- **Phase 2**：再決定實際資料要怎麼保護，建立 IPSec SA

## 八、相關協定 Port

| 協定 | 編號 | 用途 |
| ---- | ---- | ---- |
| ISAKMP／IKE | UDP 500 | VPN 協商 |
| NAT-T | UDP 4500 | 穿越 NAT |
| ESP | IP Protocol 50 | 加密資料 |
| AH | IP Protocol 51 | 驗證資料 |

## 九、Cisco 和 AWS 的差別

> [!note]- 點開看 Cisco 和 AWS 的差別
> - **觀念一樣**：[[雲端 2 AWS 常用服務整理|AWS]] Site-to-Site VPN 也是用 IKE 協商、IPSec 加密，上面的觀念都適用
> - **設定方式不同**：Cisco 是在 Router 上打指令；AWS 是在 Console 上建立連線、勾選選項
> - **演算法比較新**：AWS 加密只能選 AES 系列，沒有 DES、3DES；講義 LAB 用的舊參數（例如 DH Group 2）只是上課練習用，實際環境要選比較新的

## 本章重點

- VPN 是在公共網路上建一條加密的通道，讓兩邊好像在同一個私有網路裡。
- IPSec 三大特色：機密性（防偷看）、完整性（防竄改）、來源驗證（防冒充）。
- 對稱加密速度快，拿來加密大量資料；非對稱加密拿來交換金鑰和驗證身分。
- ESP 有加密也有完整性檢查，AH 只檢查完整性、不加密。
- IKE 分兩個階段：先建管理用的安全通道，再談真正保護資料的參數。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[3-2 無線網路]]
- 下一篇：[[封包分析，用 Wireshark 看懂網路在傳什麼]]
- 回到目錄：[[1 觀念筆記/1 網路與資安/index|網路與資安]]

## 相關筆記

- 概念：[[VPN概念|VPN]]、[[雲端 2 AWS 常用服務整理|AWS]]
- 相關文章：[[雲端 4 DevOps 簡單介紹]]（雲端環境同樣會用到 AWS）
- Cisco 建隧道的五步驟：[[Cisco 8 Site-to-Site IPSec VPN 五步驟]]（附動畫和小遊戲）
%% AI 管理區：結束 %%
