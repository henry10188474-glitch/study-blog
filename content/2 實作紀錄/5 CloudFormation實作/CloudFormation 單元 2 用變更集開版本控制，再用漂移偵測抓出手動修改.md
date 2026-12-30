---
title: CloudFormation 單元 2 用變更集開版本控制，再用漂移偵測抓出手動修改
date: 2026-12-25
tags:
  - 實作
  - 雲端
description: "用變更集預覽並幫 S3 開版本控制，再故意到主控台手動暫停，用漂移偵測抓出 MODIFIED，最後改回來讓堆疊恢復 IN_SYNC"
aliases:
  - "CloudFormation實作/CloudFormation 單元二 用變更集開版本控制，再用漂移偵測抓出手動修改"
draft: false
---

> [!abstract] 這篇在做什麼
> 堆疊建好之後要改設定，不能直接更新就算了，要先看清楚會改到什麼。這篇先用變更集幫 S3 開版本控制，再故意到 S3 主控台手動把版本控制關掉，看 CloudFormation 能不能發現實際設定跟範本不一樣，最後改回來讓它恢復一致。對照 CloudFormation 講義的單元二（動作 6～10）。

## 一、先看動畫：變更集和漂移

兩個情境：用變更集打開 S3 版本控制、有人手動改設定被漂移偵測抓到。

<iframe src="../../static/animations/cfn-flow.html" width="100%" height="600" style="border:0;border-radius:8px" loading="lazy" title="CloudFormation 變更集和漂移互動動畫"></iframe>

## 二、範本改了哪裡

新範本 `v1_versioning.yaml` 只比單元一多了 S3 的這兩行：

```yaml
VersioningConfiguration:
  Status: Enabled
```
→ 幫 PhotoBucket 打開版本控制，檔案被覆蓋或刪掉時，舊版本會留下來

## 三、建立變更集，先看會改什麼

在 `course-site-stack` 按「建立變更集」，取代成新範本，變更集命名 `cs-enable-versioning`。變更集內容只有 1 筆：PhotoBucket 動作是 **Modify**，取代（Replacement）是 **False**，代表桶子不會被砍掉重建，只是改設定。

![[附件/實作/cloudformation/u2-01.jpg]]
*圖 1　變更集只修改 PhotoBucket，取代為 False（動作 6）*

> [!note] 核對
> Modify、Replacement: False，跟講義的「預覽 Modify 不重建」一樣。

## 四、執行變更集

確認內容沒問題後按「執行變更集」，失敗行為維持預設的「回復所有堆疊資源」。

![[附件/實作/cloudformation/u2-02.jpg]]
*圖 2　執行變更集的確認視窗（動作 7）*

> [!note] 核對
> 失敗行為是回復所有堆疊資源，更新失敗會自動退回原本的樣子。

## 五、確認更新完成

事件分頁在 17:56:29 出現 `course-site-stack` 的 UPDATE_COMPLETE，左邊堆疊清單也變成 UPDATE_COMPLETE。

![[附件/實作/cloudformation/u2-03.jpg]]
*圖 3　17:56:29 更新完成的事件（動作 7）*

![[附件/實作/cloudformation/u2-04.jpg]]
*圖 4　堆疊狀態 UPDATE_COMPLETE（動作 7）*

> [!note] 核對
> 從執行到完成大約 24 秒，分享版已遮蔽帳號 ID。

## 六、故意手動暫停版本控制

到 S3 桶子的「屬性 → 儲存貯體版本控制 → 編輯」，選「暫停」後儲存。這一步是模擬有人沒經過 CloudFormation，直接在主控台改設定。

![[附件/實作/cloudformation/u2-05.jpg]]
*圖 5　在 S3 手動把版本控制改成暫停（動作 8）*

> [!note] 核對
> 這時候範本寫的是 Enabled，實際上變成 Suspended。

## 七、偵測漂移

回到堆疊按「偵測堆疊漂移」，18:00:27 的結果裡 PhotoBucket 變成 **MODIFIED**，其他資源都是 IN_SYNC。點進去看差異：`VersioningConfiguration.Status` 預期值是 Enabled，目前值是 Suspended，變更類型 NOT_EQUAL。

![[附件/實作/cloudformation/u2-06.jpg]]
*圖 6　PhotoBucket 漂移狀態為 MODIFIED（動作 9）*

![[附件/實作/cloudformation/u2-07.jpg]]
*圖 7　差異：預期 Enabled、目前 Suspended（動作 9）*

> [!note] 核對
> 堆疊狀態是 DRIFTED，只有 PhotoBucket 一個資源漂移，抓得到是哪個屬性不一樣。

## 八、改回啟用，恢復同步

隔天到 S3 把版本控制改回「啟用」並儲存。第一次重新偵測（11:45）還是 DRIFTED，因為那時候還沒改回去；改完後 11:48:13 再偵測一次，堆疊漂移狀態就變成 IN_SYNC 了。

![[附件/實作/cloudformation/u2-08.jpg]]
*圖 8　把版本控制改回啟用（動作 10）*

![[附件/實作/cloudformation/u2-09.jpg]]
*圖 9　11:48:13 再次偵測，狀態為 IN_SYNC（動作 10）*

> [!note] 核對
> 回到 IN_SYNC，跟講義的「還原後回到 IN_SYNC」一樣。

## 本章重點

- 變更集可以先看到「會改什麼、會不會重建」再決定要不要執行，比直接更新安全，尤其是 S3 這種重建就會掉資料的資源。

- 漂移偵測只會告訴我哪裡不一樣，不會自己改回去，要自己修正後再偵測一次。

- 偵測結果是按下去那一刻的狀態，改完設定要記得重新偵測，不然看到的還是舊結果。

- 用 CloudFormation 建的資源，之後也要用 CloudFormation 改，不然範本跟實際對不上，之後很難查。

%% AI 管理區：開始（這段由 AI 助手維護，內文以外的地方它不會動） %%
## 系列導覽

- 上一篇：[[CloudFormation 單元 1 第一次部署，用一份範本建出 S3 和 VPC]]
- 下一篇：[[CloudFormation 單元 3 用變更集加上 IAM 角色和 EC2]]
- 回到目錄：[[2 實作紀錄/5 CloudFormation實作/index|CloudFormation 實作]]

## 相關筆記

- [[雲端 6 AWS 課堂白板圖解|AWS 課堂白板圖解・第三部分]]：03 是老師畫的堆疊、漂移和變更集
- [[雲端 6 AWS 課堂白板圖解|AWS 課堂白板圖解・第二部分]]：S3 的版本控制
- [[AWS 第 4 章 建 S3 儲存貯體，把課程照片放上雲端]]：之前在主控台手動建 S3
%% AI 管理區：結束 %%
