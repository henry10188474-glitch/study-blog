---
title: Cisco 8 IPSec VPN，原理和建隧道五步驟
date: 2026-12-30
tags:
  - 網路
  - Cisco
  - 資安
  - VPN
description: "VPN 是什麼、IPSec 三大安全特色、對稱和非對稱加密、HMAC、AH 和 ESP，Cisco Site-to-Site VPN 建隧道的五步驟、IKE 兩個階段、DMVPN，以及 Cisco 和 AWS 的差別，附 VPN 動畫和機密專線特派員小遊戲"
aliases:
  - "VPN"
  - "網路與資安/VPN"
  - "1 觀念筆記/1 網路與資安/VPN"
  - "1 觀念筆記/7 Cisco 網路設備/Cisco 8 Site-to-Site IPSec VPN 五步驟"
draft: false
---

> [!abstract] 這篇在整理什麼
> VPN 的原理和 Cisco 的實際做法整理在同一篇：先講 VPN 和 IPSec 靠什麼保護資料，再看兩個辦公室的路由器之間，一條加密隧道是怎麼一步一步建起來的。

## 一、VPN 是什麼

[[VPN概念|VPN]]（Virtual Private Network，虛擬私人網路）是在**公共網路**上建一條**加密的虛擬通道**（Tunnel），讓兩邊的私人網路可以安全地互通。

| 比較 | P2P 專線 | VPN |
|---|---|---|
| 線路 | 向電信業者租一條專用線路 | 利用現有的網際網路 |
| 成本 | 比較高 | 比較低 |
| 加密 | 不一定 | 加密型 VPN 會加密 |

| | Site-to-Site VPN | Remote Access VPN |
|---|---|---|
| 誰連誰 | 兩個據點的路由器之間 | 員工在外面連回公司 |
| 又叫 | 定點式 | 移動式 |
| 常用 | IPSec | IPSec、SSL VPN（用瀏覽器就能連） |

- 依 OSI 層分：第 2 層（舊的 Frame Relay）、**第 3 層（IPSec、MPLS VPN）**、第 7 層（SSL VPN）
- Tunnel 是通道，加密是保護通道裡的資料，兩個不是同一件事

## 二、IPSec 三大安全特色

口訣：**防偷看、防竄改、防冒充**

| 特色 | 防什麼 | 用的技術 |
|---|---|---|
| Confidentiality 機密性 | 資料被偷看 | DES、3DES、AES |
| Data Integrity 完整性 | 資料被竄改 | HMAC-MD5、HMAC-SHA-1、HMAC-SHA-2 |
| Peer Authentication 來源驗證 | 身分被冒充 | PSK（預先共用金鑰）、RSA 簽章 |

另外 **Diffie-Hellman（DH）** 負責金鑰交換：兩邊各自算出同一把金鑰，金鑰本身不用在網路上傳。

> [!note]- 點開看對稱加密、非對稱加密和 HMAC
> VPN 會**同時用到**兩種加密，不是把 VPN 分成兩類：
> - **對稱加密**：加密、解密用同一把金鑰，速度快，拿來加密大量資料（例如 AES）
> - **非對稱加密**：公鑰、私鑰一對，速度慢，拿來交換金鑰和做數位簽章（例如 RSA）
>
> **HMAC 怎麼確認資料沒被改**：
> 1. 發送端：資料 ＋ 共享金鑰 → 算出摘要（Digest），跟資料一起送出
> 2. 接收端：用同一把金鑰，把收到的資料再算一次
> 3. 兩個摘要一樣 → 沒被改；不一樣 → 被改過
>
> 雜湊是**單向**的，不能還原，只能重新算、再比對。HMAC 比一般雜湊多了金鑰，駭客就算改了資料，也做不出正確的摘要。

## 三、AH 和 ESP

| | AH | ESP |
|---|---|---|
| 加密 | 沒有 | 有 |
| 完整性、來源驗證 | 有 | 有 |
| IP Protocol 編號 | 51 | 50 |

記法：**AH 不加密，ESP 會加密**。AH、ESP 是 IP Protocol 編號，不是 TCP／UDP Port。

> [!note]- 點開看 VPN 用到的協定編號
> | 協定 | 編號 | 用途 |
> |---|---|---|
> | ISAKMP／IKE | UDP 500 | VPN 協商 |
> | NAT-T | UDP 4500 | 穿越 NAT |
> | ESP | IP Protocol 50 | 加密資料 |
> | AH | IP Protocol 51 | 驗證資料 |

## 四、建隧道的五步驟

```mermaid
flowchart LR
  s1["① 感興趣的流量<br/>ACL 挑出要加密的"]:::b --> s2["② IKE 第一階段<br/>建管理用的安全通道"]:::o --> s3["③ IKE 第二階段<br/>談保護資料的參數"]:::p --> s4["④ IPSec 傳資料<br/>加密＋完整性"]:::ok --> s5["⑤ 隧道結束<br/>閒置或 SA 到期"]:::g
  classDef b fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
  classDef o fill:#fef3c7,stroke:#d97706,color:#78350f
  classDef p fill:#ede9fe,stroke:#7c3aed,color:#3b0764
  classDef ok fill:#dcfce7,stroke:#16a34a,color:#14532d
  classDef g fill:#f1f5f9,stroke:#64748b,color:#0f172a
```

## 五、看動畫：五步驟、不感興趣的流量、參數對不上

<iframe src="../../static/animations/ipsec-flow.html" width="100%" height="640" style="border:0;border-radius:8px" loading="lazy" title="IPSec VPN 五步驟互動動畫"></iframe>

## 六、IKE 兩個階段各做什麼

| | 第一階段 Phase 1 | 第二階段 Phase 2 |
|---|---|---|
| 目的 | 先建一條**管理用**的安全通道 | 在這條通道裡談**保護資料**的參數 |
| 做的事 | 談 IKE 參數、Diffie-Hellman 算出共同金鑰、驗證對方身分（PSK 或憑證） | 談 Transform Set（ESP 或 AH、加密、雜湊）、建 IPSec SA |
| 建出 | ISAKMP SA | IPSec SA |
| 模式 | Main mode、Aggressive mode | Quick mode |

> [!warning] 兩邊參數一定要對上
> 加密方式、雜湊、驗證方式、DH 群組、預先共用金鑰，有一項不一樣隧道就建不起來。這是做 VPN 實驗最常卡住的地方。

> [!note]- 點開看 SA 和隧道模式
> - **SA（安全關係）**：兩台設備之間談好的一組參數，是單向的，所以一條隧道其實有一進一出兩個 SA
> - SA 有**使用期限**（時間或資料量），到期會重新談，避免同一把金鑰用太久
> - **Tunnel mode**：整個原本的 IP 封包都包起來加密，外面再加新的 IP 標頭，Site-to-Site 用這種
> - **Transport mode**：只保護資料部分，原本的 IP 標頭不動
> - IKEv2 把兩個階段合在同一次談判裡，比 IKEv1 快

> [!note]- 點開看 DMVPN
> 分公司一多，每兩個據點都要設一條隧道會設到瘋掉。**DMVPN** 的作法是：
> - 總部當 Hub，分公司當 Spoke，Spoke 平常只跟 Hub 設好隧道
> - 用 **mGRE**（一個介面可以接很多條 GRE 隧道）和 **NHRP**（Hub 當伺服器，告訴 Spoke 對方的公有 IP）
> - 分公司之間要互傳時，問 Hub 拿到對方位址，**動態直接建隧道**，不用繞總部
> - IPSec 負責替 GRE 隧道加密

## 七、Cisco 和 AWS 的差別

- **觀念一樣**：AWS Site-to-Site VPN 也是用 IKE 協商、IPSec 加密，上面的觀念都適用
- **設定方式不同**：Cisco 是在路由器上設定；AWS 是在主控台建立連線、勾選選項
- **演算法比較新**：AWS 加密只能選 AES 系列，沒有 DES、3DES；講義 Lab 用的舊參數（例如 DH Group 2）只是上課練習用，實際環境要選比較新的

## 八、小遊戲：機密專線特派員

排出五步驟和第一階段的流程、分第一和第二階段、翻牌配對術語、分辨駭客的假消息。

<iframe src="../../static/animations/ipsec-game.html" width="100%" height="520" style="border:0;border-radius:8px" loading="lazy" title="機密專線特派員小遊戲"></iframe>

## 本章重點

- VPN 是在公共網路上建一條加密的通道；Site-to-Site 是據點對據點，Remote Access 是員工連回公司。
- IPSec 三大特色：機密性（防偷看）、完整性（防竄改）、來源驗證（防冒充），DH 負責交換金鑰。
- ESP 加密＋完整性，AH 只有完整性、不加密。
- 五步驟：感興趣的流量 → IKE 第一階段 → IKE 第二階段 → 加密傳資料 → 隧道結束。
- 只有 ACL 挑出來的流量會進隧道，兩邊的參數要一致。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[Cisco 7 NAT 和 PAT 位址轉換]]
- 回到目錄：[[1 觀念筆記/7 Cisco 網路設備/index|Cisco 網路設備]]

## 相關筆記

- [[Cisco 7 NAT 和 PAT 位址轉換]]（NAT 和 VPN 不相容）
- [[雲端 2 AWS 全景架構圖和常用服務]]（AWS 上的 Site-to-Site VPN）
- [[資訊安全，從資訊蒐集到個人防護]]（加密和中間人攻擊）
%% AI 管理區：結束 %%
