# 來源與重新取得說明（目前無缺項）

本個人開發用包已收錄全部 21 項。以下 12 項之前因轉交限制未收錄，現已補入；這份文件保留官方取得方式，供重取或其他開發者各自取得之用。禁止把本包轉交其他開發者。

OpenTracks：開官方頁核對曲名與作者 →「音楽素材ダウンロードページへ」→ 選下表 Track → DOWNLOAD FILE。若出現登入或驗證，依網站正常流程完成，不繞過。取得後依目標檔名放在對應資料夾。不得取用試聽播放器或第三方鏡像。

効果音ラボ：開下表同一官方生活[2]頁 →「紙・文房具」→ 核對日文名稱 → 點該列下載圖示。下表原始 basename 來自實際 HTML 的同列下載連結，並非推測；請從頁面操作，遊戲不得直接熱連結該站 MP3。

| 目標檔名 | 原始名稱／作者 | 官方頁面 | 指定選項／原檔 |
|---|---|---|---|
| `bgm/bgm_main.mp3` | 作戦会議 — shimtone | [官方頁面](https://opentracks.com/bgm/detail/8579) | Track 1（循環版） |
| `bgm/bgm_final_days.mp3` | 作戦会議2 — shimtone | [官方頁面](https://opentracks.com/bgm/detail/9376) | Track 1（循環版） |
| `bgm/ending_ideal.mp3` | End of story — zmino | [官方頁面](https://opentracks.com/bgm/detail/9299) | Track 1（非循環完整版本） |
| `bgm/ending_hollow.mp3` | 隣のノワール — 稿屋 隆 | [官方頁面](https://opentracks.com/bgm/detail/193) | Track 1（循環版） |
| `bgm/ending_dignified.mp3` | 闘いの夜明け — マニーラ | [官方頁面](https://opentracks.com/bgm/detail/15859) | Track 1（非循環完整版本） |
| `bgm/ending_ruin.mp3` | もう終わりにしよう — こっけ | [官方頁面](https://opentracks.com/bgm/detail/8379) | Track 1（非循環完整版本） |
| `se/proposal_open.mp3` | 紙を広げる1 — 効果音ラボ（管理者） | [官方頁面](https://soundeffect-lab.info/sound/various/various2.html) | paper-take1.mp3 |
| `se/stamp.mp3` | 判子を押す — 稿屋 隆 | [官方頁面](https://opentracks.com/se/detail/231) | Track 1（普通の押印） |
| `se/news_open.mp3` | 新聞紙を広げる — 効果音ラボ（管理者） | [官方頁面](https://soundeffect-lab.info/sound/various/various2.html) | newspaper-take1.mp3 |
| `se/news_close.mp3` | 新聞紙をめくる — 効果音ラボ（管理者） | [官方頁面](https://soundeffect-lab.info/sound/various/various2.html) | newspaper-turn-over1.mp3 |
| `se/day_next.mp3` | 紙を破く2 — 効果音ラボ（管理者） | [官方頁面](https://soundeffect-lab.info/sound/various/various2.html) | paper-tear2.mp3 |
| `se/result_reveal.mp3` | 紙を広げる2 — 効果音ラボ（管理者） | [官方頁面](https://soundeffect-lab.info/sound/various/various2.html) | paper-take2.mp3 |

處理建議：BGM 兩階段 loudnorm 至 -18 LUFS／-2 dBTP，保持原始聲道與取樣率；SE 依有效 RMS 至 -20 dBFS 並保留至少約 2 dB 峰值空間。詳細本次增益、FFmpeg filter 及原始 SHA-256 見 audio_validation.json，可用於比對各自取得的同一版本。若重新編碼，大小與雜湊可能不同，請重新完整解碼驗證。

manifest 的 21 項均已依現有檔案更新為 included=true、enabled=true。
