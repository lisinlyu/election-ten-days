// ===== 每日晨報 =====
// 每天由 AI 依局勢寫一則新的「市民日報」；AI 沒回應時，改用下面的備用新聞（每種事件 3 則輪流）。
// 事件種類（影響卡牌效果）仍是 4 種，只有新聞文字會變。
const NEWS_VARIANTS = [
  [ // 0 假帳號遭停權
    ['假帳號遭停權', ['平台今晨停用大批假帳號。', '昨晚還在洗版的競選貼文，', '今天已不見蹤影。']],
    ['平台大規模清查假帳號', ['社群平台一夜下架上千帳號。', '多個粉專的按讚數', '瞬間少了一半。']],
    ['網軍帳號集體消失', ['工程師追查發現，', '大批帳號由同一機房操作。', '平台已全面停權。']],
  ],
  [ // 1 食安危機
    ['市售蔬果驗出農藥超標', ['衛生局驗出蔬果農藥超標。', '家長要求市府公布', '學校午餐的食材來源。']],
    ['夜市攤商使用過期油', ['衛生局突擊稽查夜市，', '查獲多攤使用回鍋油。', '市民排隊等退費。']],
    ['營養午餐驗出瘦肉精', ['多所國小的午餐豬肉', '檢出瘦肉精殘留。', '家長會今晚召開說明會。']],
  ],
  [ // 2 事實查核
    ['網傳民調圖表遭竄改', ['查核中心證實，網傳民調', '調換了候選人的排名。', '選民要求轉貼的團隊說明。']],
    ['候選人談話影片遭變造', ['查核中心比對原始畫面，', '網傳影片經過剪接。', '轉傳帳號紛紛刪文。']],
    ['假民調截圖瘋傳', ['民調公司澄清，', '網傳截圖並非該公司發布，', '已向警方報案。']],
  ],
  [ // 3 選民疲勞
    ['選民厭倦口水戰', ['兩陣營連日互批。', '今晚座談會上，市民只想', '聽候選人談政見。']],
    ['政見會現場一片噓聲', ['候選人才開口互批，', '台下就有民眾起身離席。', '「請談政策！」']],
    ['網友發起拒看負面文宣', ['「不轉、不貼、不按讚」', '的串聯貼文，', '一天內破萬次分享。']],
  ],
];
const dailyNews = {}; // 第幾天 → {event, title, lines, source}
let newsShownAt = 0;
function fallbackNews(day, event) {
  const seen = game.history.filter(h => h.event === event).length; // 同一事件出現第幾次，就換下一則
  const [title, lines] = NEWS_VARIANTS[event][seen % NEWS_VARIANTS[event].length];
  return { event, title, lines, source: '備用' };
}
function prepareNews() {
  const g = game, day = g.day, event = g.event;
  if (dailyNews[day] && dailyNews[day].event === event && dailyNews[day].game === g) return;
  dailyNews[day] = { ...fallbackNews(day, event), game: g };
  const body = {
    day, support: { A: g.momentum[0], B: g.momentum[1] }, risk: { A: g.risk[0], B: g.risk[1] }, democracy: g.democracy,
    event: { title: eventInfo[event][0], effect: eventInfo[event][1], example: NEWS_VARIANTS[event][0] },
    history: g.history.map(h => ({ day: h.day, A: names[h.id], B: names[h.enemy], crisisA: h.crises[0], crisisB: h.crises[1] })),
    recentTitles: Object.values(dailyNews).filter(n => n.game === g).map(n => n.title),
  };
  const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 25000);
  fetch('/api/news', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ctrl.signal })
    .then(r => r.ok ? r.json() : null)
    .then(d => {
      if (!d || !d.title || !Array.isArray(d.lines) || g !== game || g.day !== day) return;
      // 今日新聞已經顯示，不再允許 AI 替換
      if (dailyNews[day].locked) return;
      dailyNews[day] = { event, title: d.title, lines: d.lines.slice(0, 3), source: 'AI', game: g };
      console.log('第' + day + '天晨報（AI）：', d.title);
      if (phase === 'news') paint();
    })
    .catch(() => {})
    .finally(() => clearTimeout(timer));
}
