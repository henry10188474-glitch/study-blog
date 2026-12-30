---
title: Cisco 7 NAT 和 PAT 位址轉換
date: 2026-12-30
tags:
  - 網路
  - Cisco
  - 資安
description: "為什麼需要 NAT、私有 IP 範圍、Static NAT、Dynamic NAT、PAT 三種轉址的差別，PAT 怎麼靠埠號讓很多台電腦共用一個公有 IP，附 NAT 動畫和 NAT 櫃檯小遊戲"
draft: false
---

> [!abstract] 這篇在整理什麼
> 公司內部用的是私有 IP，在網際網路上不能直接用，出去之前要靠 NAT 換成公有 IP。這篇整理三種 NAT 的差別，以及我們每天上網其實都在用的 PAT。

## 一、私有 IP

| Class | 私有 IP 範圍（RFC 1918） |
|---|---|
| A | 10.0.0.0 ～ 10.255.255.255 |
| B | 172.16.0.0 ～ 172.31.255.255 |
| C | 192.168.0.0 ～ 192.168.255.255 |

私有 IP 大家都可以重複用，但網際網路上的路由器不會轉送它們，所以要出去就一定要換成公有 IP。

## 二、三種 NAT

```mermaid
flowchart LR
  subgraph S["Static NAT：固定 1 對 1"]
    s1["10.1.1.2"]:::p <--> s2["209.165.200.226"]:::g
  end
  subgraph Dy["Dynamic NAT：從池子挑，多對多"]
    d1["10.0.0.1<br/>10.0.0.2"]:::b <--> d2["公有 IP 池<br/>.225 ～ .230"]:::g
  end
  subgraph P["PAT：多對 1，靠埠號區分"]
    p1["10.0.0.1:1050<br/>10.0.0.2:1050"]:::b <--> p2[".225:1050<br/>.225:1051"]:::g
  end
  classDef p fill:#ede9fe,stroke:#7c3aed,color:#3b0764
  classDef b fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
  classDef g fill:#dcfce7,stroke:#16a34a,color:#14532d
```

| 種類 | 對應方式 | 實用嗎 |
|---|---|---|
| **Static NAT** | 固定 1 對 1 | 給**伺服器**用，外面才連得進來 |
| **Dynamic NAT** | 從公有 IP 池自動挑，多對多 | 不實用，池子用完新的人就不能上網 |
| **PAT**（NAT Overload） | 多對 1，連來源埠號一起換 | **最實用**，家裡和公司上網都是這種 |
| **Port Forwarding** | 只把特定 port 轉進來 | 業界最常用的伺服器端轉址 |

## 三、看動畫：PAT、回程、Static NAT

<iframe src="../../static/animations/nat-flow.html" width="100%" height="640" style="border:0;border-radius:8px" loading="lazy" title="NAT 和 PAT互動動畫"></iframe>

## 四、PAT 為什麼要換埠號

> [!important] 只換 IP 會撞在一起
> 兩台電腦剛好都用來源埠 1050，只換 IP 的話，兩筆紀錄都是「.225:1050」，回來的封包分不出是誰的。PAT 由路由器決定每條連線的來源埠，**確保每一條都是唯一的**，一個公有 IP 理論上可以撐好幾萬條連線。

> [!note]- 點開看 NAT 的四個名詞
> 講義上用 Inside / Outside、Local / Global 組成四個名詞：
> - **Inside / Outside**：這台主機實際在內部還是外部
> - **Local / Global**：這個位址是在內部看到的，還是在外部看到的
>
> | 名詞 | 意思 | 例子 |
> |---|---|---|
> | Inside Local | 內部電腦真正的私有 IP | 10.0.0.1 |
> | Inside Global | 內部電腦換過之後、外面看到的公有 IP | 209.165.200.225 |
> | Outside Global | 外部主機真正的 IP | 8.8.8.8 |
> | Outside Local | 從內部看到的外部主機位址（一般跟 Outside Global 一樣） | 8.8.8.8 |
>
> 設定 NAT 時要分清楚哪個介面是 inside、哪個是 outside。inside 標示的是「要被轉換的來源位址在哪一邊」。

> [!note]- 點開看 NAT 的其他小知識
> - Linux 上的 NAT 叫 **Masquerade**（偽裝）
> - NAT 跟 IPSec VPN 本質上不相容：位址被換掉，VPN 的完整性檢查會對不上，所以 VPN 流量通常要排除在 NAT 之外
> - PAT 只認得「從裡面先出去」建立的紀錄，外面主動連進來找不到對應，所以順便有一點擋外人的效果，但它不是防火牆

## 五、小遊戲：NAT 櫃檯

看轉換表換地址、分三種 NAT、翻牌記私有 IP 範圍、下班前快問快答。

<iframe src="../../static/animations/nat-game.html" width="100%" height="520" style="border:0;border-radius:8px" loading="lazy" title="NAT 櫃檯小遊戲"></iframe>

## 本章重點

- 私有 IP：10.x、172.16～31.x、192.168.x，出去要換成公有 IP
- Static 固定給伺服器、Dynamic 從池子挑、PAT 多對一最實用
- PAT 連埠號一起換，每條連線都唯一
- 回程靠 NAT 轉換表找回內部電腦

> [!tip] 指令先不放
> 這系列只整理觀念，設定指令之後做 Packet Tracer 實作時再補。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[Cisco 6 ACL 存取控制清單]]
- 下一篇：[[Cisco 8 Site-to-Site IPSec VPN 五步驟]]
- 回到目錄：[[1 觀念筆記/7 Cisco 網路設備/index|Cisco 網路設備]]

## 相關筆記

- 雲端對照：[[VPC 1 怎麼運作，封包從網際網路走到 EC2]]（NAT Gateway 讓私有子網路連外）
- 網路基礎：[[2-2 IP、TCP、UDP]]（port 是什麼）
%% AI 管理區：結束 %%
