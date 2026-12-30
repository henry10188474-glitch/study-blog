---
title: Cisco 8 Site-to-Site IPSec VPN 五步驟
date: 2026-12-30
tags:
  - 網路
  - Cisco
  - 資安
  - VPN
description: "VPN 的分類、Site-to-Site 和 Remote Access 的差別、Cisco IPSec VPN 建隧道的五步驟、IKE 兩個階段各談什麼、DMVPN 簡介，附 VPN 動畫和機密專線特派員小遊戲"
draft: false
---

> [!abstract] 這篇在整理什麼
> IPSec 的原理（三大安全特色、對稱和非對稱加密、HMAC、AH 和 ESP）已經整理在 [[VPN]]。這篇補 Cisco 課的部分：兩個辦公室的路由器之間，一條加密隧道是怎麼一步一步建起來的。

## 一、VPN 的分類

- **依 OSI 層**：第 2 層（舊的 Frame Relay）、**第 3 層（IPSec、MPLS VPN）**、第 7 層（SSL VPN）
- **依用法**：

| | Site-to-Site VPN | Remote Access VPN |
|---|---|---|
| 誰連誰 | 兩個據點的路由器之間 | 員工在外面連回公司 |
| 又叫 | 定點式 | 移動式 |
| 常用 | IPSec | IPSec、SSL VPN（用瀏覽器就能連） |

## 二、五步驟

```mermaid
flowchart LR
  s1["① 感興趣的流量<br/>ACL 挑出要加密的"]:::b --> s2["② IKE 第一階段<br/>建管理用的安全通道"]:::o --> s3["③ IKE 第二階段<br/>談保護資料的參數"]:::p --> s4["④ IPSec 傳資料<br/>加密＋完整性"]:::ok --> s5["⑤ 隧道結束<br/>閒置或 SA 到期"]:::g
  classDef b fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
  classDef o fill:#fef3c7,stroke:#d97706,color:#78350f
  classDef p fill:#ede9fe,stroke:#7c3aed,color:#3b0764
  classDef ok fill:#dcfce7,stroke:#16a34a,color:#14532d
  classDef g fill:#f1f5f9,stroke:#64748b,color:#0f172a
```

## 三、看動畫：五步驟、不感興趣的流量、參數對不上

<iframe src="../../static/animations/ipsec-flow.html" width="100%" height="640" style="border:0;border-radius:8px" loading="lazy" title="IPSec VPN 五步驟互動動畫"></iframe>

## 四、IKE 兩個階段各做什麼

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

## 五、小遊戲：機密專線特派員

排出五步驟和第一階段的流程、分第一和第二階段、翻牌配對術語、分辨駭客的假消息。

<iframe src="../../static/animations/ipsec-game.html" width="100%" height="520" style="border:0;border-radius:8px" loading="lazy" title="機密專線特派員小遊戲"></iframe>

## 本章重點

- Site-to-Site 是據點對據點，Remote Access 是員工連回公司
- 五步驟：感興趣的流量 → IKE 一 → IKE 二 → 加密傳資料 → 結束
- 第一階段建管理通道（DH、驗證），第二階段談 Transform Set、建 IPSec SA
- 只有 ACL 挑出來的流量會進隧道；兩邊參數要一致

> [!tip] 指令先不放
> 這系列只整理觀念，設定指令之後做 Packet Tracer 實作時再補。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[Cisco 7 NAT 和 PAT 位址轉換]]
- 回到目錄：[[1 觀念筆記/7 Cisco 網路設備/index|Cisco 網路設備]]

## 相關筆記

- 原理：[[VPN]]（三大安全特色、加密、HMAC、AH 和 ESP、IKE、Cisco 和 AWS 的差別）
- 上一篇：[[Cisco 7 NAT 和 PAT 位址轉換]]（NAT 和 VPN 不相容）
%% AI 管理區：結束 %%
