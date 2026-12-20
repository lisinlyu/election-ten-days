// ===== 配樂與音效 =====
// 素材：audio/Election10Days_Audio（依該包 README 與 audio_manifest.json 的建議設定）
// 注意：這包音樂僅限本機開發使用，不可上傳 GitHub、公開部署或轉交他人。
const AUDIO_DIR = 'audio/Election10Days_Audio/';
// Safari 若不支援 OGG，改用同名的 MP3 副本（se_mp3/）
const canOgg = !!new Audio().canPlayType('audio/ogg; codecs="vorbis"');
const ogg = n => canOgg ? 'se/' + n + '.ogg' : 'se_mp3/' + n + '.mp3';
// [檔案, 建議音量]
const MUSIC = {
  main:      ['bgm/bgm_main.mp3', .35],        // 開場～第 7 天
  final:     ['bgm/bgm_final_days.mp3', .35],  // 第 8～10 天
  ending0:   ['bgm/ending_ideal.mp3', .45],    // 理想的勝利
  ending1:   ['bgm/ending_hollow.mp3', .45],   // 空洞的勝利
  ending2:   ['bgm/ending_dignified.mp3', .45],// 有尊嚴的失敗
  ending3:   ['bgm/ending_ruin.mp3', .45],     // 兩敗俱傷
};
const SFX = {
  click:    [ogg('ui_click'), .45],
  cancel:   [ogg('ui_cancel'), .45],
  card:     [ogg('card_select'), .5],
  place:    [ogg('card_place'), .5],
  draw:     [ogg('card_draw'), .5],
  proposal: ['se/proposal_open.mp3', .65],
  stamp:    ['se/stamp.mp3', .7],
  newsOpen: ['se/news_open.mp3', .65],
  newsClose:['se/news_close.mp3', .65],
  dayNext:  ['se/day_next.mp3', .65],
  poll:     [ogg('poll_update'), .25],
  alert:    [ogg('scandal_alert'), .6],
  reveal:   ['se/result_reveal.mp3', .65],
};
const FADE_MS = 800, NEWS_DUCK = .4;
const master = () => Math.min(1, volume / .45); // 暫停選單的音量滑桿（預設 45% = 素材建議音量）

let bgm = null, bgmKey = null, bgmBase = 0, duck = 1, lastPhase = null;
const missing = new Set();
function fadeTo(a, target, ms, then) {
  const from = a.volume, t0 = performance.now();
  (function step(now) { const k = Math.min(1, (now - t0) / ms); a.volume = Math.max(0, Math.min(1, from + (target - from) * k)); if (k < 1) requestAnimationFrame(step); else if (then) then(); })(t0);
}
function playMusic(key, loop = true) {
  if (key === bgmKey) return;
  if (bgm) { const old = bgm; fadeTo(old, 0, FADE_MS, () => old.pause()); }
  bgmKey = key; bgm = null;
  if (!key || !MUSIC[key]) return;
  const [file, vol] = MUSIC[key], src = AUDIO_DIR + file;
  if (missing.has(src)) return;
  const a = new Audio(src);
  a.loop = loop; a.volume = 0; a.onerror = () => missing.add(src);
  bgm = a; bgmBase = vol;
  a.play().catch(() => {}); // 瀏覽器要求先點擊一次；第一次點擊後會補播
  fadeTo(a, vol * master() * duck, FADE_MS);
}
function updateMusicVolume() { if (bgm) bgm.volume = bgmBase * master() * duck; }
function pauseMusic(on) { if (!bgm) return; if (on) bgm.pause(); else if (bgm.paused) bgm.play().catch(() => {}); }
function setDuck(v) { duck = v; if (bgm) fadeTo(bgm, bgmBase * master() * duck, v < 1 ? 150 : 400); }
function sfx(key) {
  if (!SFX[key]) return false;
  const [file, vol] = SFX[key], src = AUDIO_DIR + file;
  if (missing.has(src)) return false;
  const a = new Audio(src); a.volume = Math.min(1, vol * master());
  a.onerror = () => missing.add(src);
  a.play().catch(() => {});
  return true;
}
// 每次切換畫面時呼叫：決定配樂與音效
function onPhase(v) {
  const prev = lastPhase; lastPhase = v;
  const crisis = v === 'settlement' && result && result.crises[0];
  // 配樂
  if (['vote', 'count'].includes(v)) playMusic(null);                 // 開票前淡出
  else if (v === 'end') {
    if (prev !== 'report' && prev !== 'credits') { sfx('reveal'); setTimeout(() => sfx('stamp'), 450); }
    playMusic('ending' + game.ending(), false);
  } else if (['report', 'credits'].includes(v)) { /* 沿用結局曲 */ }
  else playMusic(game.day >= 8 ? 'final' : 'main');
  // 晨報出現時配樂降低音量
  setDuck(v === 'news' ? NEWS_DUCK : 1);
  // 音效
  if (v === 'news') sfx('newsOpen');
  if (prev === 'news' && v === 'hand') { sfx('newsClose'); setTimeout(() => sfx('draw'), 250); }
  if (v === 'confirm') sfx('proposal');
  if (v === 'fly') sfx('place');
  if (v === 'settlement') { sfx('poll'); if (crisis) sfx('alert'); }
  if (v === 'transit') sfx('dayNext');
}
// 第一次點擊後，補播被瀏覽器擋下的配樂
document.addEventListener('pointerdown', () => { if (bgm && bgm.paused && !paused) bgm.play().catch(() => {}); });
