# 個人開發用完整包驗證報告

成功下載與 ZIP 收錄：BGM 6、SE 15（共 21）；缺少或需人工下載：0。先前排除的 12 項已自本機官方下載、處理結果補入。

| 檔名 | 原始名稱 | 作者 | 秒數 | bytes | 音量 | 觸發時機 | 狀態 |
|---|---|---|---:|---:|---:|---|---|
| `bgm/bgm_main.mp3` | 作戦会議 | shimtone | 72.516 | 1859686 | 0.35 | 第 1–7 日競選辦公室與回合規劃 | 可用 |
| `bgm/bgm_final_days.mp3` | 作戦会議2 | shimtone | 115.252 | 2554778 | 0.35 | 第 8–10 日最後三日倒數 | 可用 |
| `bgm/ending_ideal.mp3` | End of story | zmino | 130.717 | 3083486 | 0.45 | 結果揭曉：理想的勝利 | 可用 |
| `bgm/ending_hollow.mp3` | 隣のノワール | 稿屋 隆 | 144.960 | 2809052 | 0.45 | 結果揭曉：空洞的勝利 | 可用 |
| `bgm/ending_dignified.mp3` | 闘いの夜明け | マニーラ | 138.057 | 2848818 | 0.45 | 結果揭曉：有尊嚴的失敗 | 可用 |
| `bgm/ending_ruin.mp3` | もう終わりにしよう | こっけ | 68.598 | 1469512 | 0.45 | 結果揭曉：兩敗俱傷 | 可用 |
| `se/ui_click.ogg` | click_001.ogg | Kenney | 0.097 | 4831 | 0.45 | 一般按鈕有效點擊 | 可用 |
| `se/ui_hover.ogg` | tick_001.ogg | Kenney | 0.045 | 4496 | 0.10 | 指標首次進入可操作元件 | 可用 |
| `se/ui_cancel.ogg` | back_001.ogg | Kenney | 0.061 | 5707 | 0.45 | 取消、返回或重選 | 可用 |
| `se/card_select.ogg` | card-slide-1.ogg | Kenney | 0.598 | 13187 | 0.50 | 選中卡牌 | 可用 |
| `se/card_place.ogg` | card-place-1.ogg | Kenney | 0.686 | 14652 | 0.50 | 卡牌放置確認 | 可用 |
| `se/card_draw.ogg` | card-fan-1.ogg | Kenney | 0.718 | 22140 | 0.50 | 每日發牌開始 | 可用 |
| `se/proposal_open.mp3` | 紙を広げる1 | 効果音ラボ（管理者） | 0.928 | 22378 | 0.65 | 簽核提案視窗出現 | 可用 |
| `se/stamp.mp3` | 判子を押す | 稿屋 隆 | 1.071 | 7595 | 0.70 | 簽核提案；結局當選或落選印章 | 可用 |
| `se/news_open.mp3` | 新聞紙を広げる | 効果音ラボ（管理者） | 1.634 | 46283 | 0.65 | 市民日報彈出 | 可用 |
| `se/news_close.mp3` | 新聞紙をめくる | 効果音ラボ（管理者） | 1.318 | 35111 | 0.65 | 關閉市民日報 | 可用 |
| `se/day_next.mp3` | 紙を破く2 | 効果音ラボ（管理者） | 1.044 | 8826 | 0.65 | 日期推進 | 可用 |
| `se/poll_update.ogg` | tick_002.ogg | Kenney | 0.020 | 4507 | 0.25 | 民調數值變動開始或批次更新 | 可用 |
| `se/card_disabled.ogg` | error_001.ogg | Kenney | 0.162 | 7402 | 0.45 | 玩家嘗試選擇不可用卡牌 | 可用 |
| `se/scandal_alert.ogg` | error_003.ogg | Kenney | 0.531 | 13516 | 0.60 | 炎上事件警告 | 可用 |
| `se/result_reveal.mp3` | 紙を広げる2 | 効果音ラボ（管理者） | 1.016 | 6996 | 0.65 | 開票結果面板出現 | 可用 |


所有檔案沿用原有已完成音量處理的版本；聲道、取樣率、原始／處理後大小、LUFS、true peak、解碼結果與 SHA-256 見 audio_validation.json。個人包重建時再次完整解碼 ZIP 內全部音訊並核對雜湊。兩首主流程使用官方循環版，未保證無縫；未完成逐首人工聽測。

Casino Audio 1.1 使用 card-slide-1.ogg、card-place-1.ogg、card-fan-1.ogg 對應原要求的 camelCase 名稱，原因為官方版本命名變更；其他無替換。

本 ZIP 僅本人本機開發使用，不可轉交或公開上傳。詳見 LICENSE_REVIEW.md。
