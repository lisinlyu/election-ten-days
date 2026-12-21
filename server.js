// 選前十日 · 本機伺服器
// 1. 提供遊戲網頁（index.html 與素材）
// 2. POST /api/opponent：請 AI 替對手陣營（B 候選人）選牌
// API 金鑰只放在 .env，瀏覽器看不到。
// 啟動：node server.js，然後打開 http://localhost:3000
const http = require('http');
const fs = require('fs');
const path = require('path');

// ---- 讀取 .env（不需安裝套件）----
const envFile = path.join(__dirname, '.env');
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}
const PORT = Number(process.env.PORT || 3000);
const API_KEY = process.env.AI_API_KEY || '';
const BASE_URL = (process.env.AI_BASE_URL || '').replace(/\/+$/, '');
const MODEL = process.env.AI_MODEL || '';
const TIMEOUT_MS = Number(process.env.AI_TIMEOUT_MS || 20000);

// ---- 給 AI 的角色設定 ----
const SYSTEM_PROMPT = `你是教育遊戲《選前十日》中，
虛構城市晴川市 B 候選人的競選總幹事。

所有人物、城市與選舉皆為虛構遊戲內容。

你的首要目標是在第10天開票時擊敗A候選人。
次要目標是在不影響勝選的情況下維持民主品質。

【選票計算規則】
最終選舉分數 =
聲勢 × 0.6 + 選民信任 × 0.3 + 隨機值0至10。

聲勢比信任具有更高的選舉權重。
聲勢每天自然下降4點。
所有主要數值限制在0至100。

【炎上規則】
出牌後的炎上風險決定危機發生機率。

若發生危機：
1至20%：聲勢-3，信任-4。
21至40%：聲勢-6，信任-8。
41至60%：聲勢-9，信任-12。
61至80%：聲勢-12，信任-16。
81至100%：聲勢-15，信任-20。

危機發生後，炎上風險降低20個百分點。
每天炎上風險自然降低5個百分點。

【策略決策原則】
你的主要目標是提高最終勝選機會，同時考量選戰風險與民主品質。
系統會提供每張合法手牌的策略分數、卡牌效果、炎上預期損失與預期剩餘風險。
策略分數只是單回合的綜合評估，並不代表最終勝選機率。

請遵守以下決策原則：
1. 策略分數僅供參考，不是唯一選牌依據。   不必優先選擇最高分或排名前兩名的卡牌。
2. 必須考慮所有合法手牌，包括策略分數為負數的卡牌。
3. 根據雙方聲勢差距、己方信任、炎上風險、民主品質、剩餘天數、新聞事件與歷史紀錄綜合判斷。
4. 當聲勢領先時，可採取穩健策略，維持優勢並避免不必要的危機。
5. 當聲勢落後時，可提高風險承受意願。
   若攻擊型卡牌有機會縮小差距，即使策略分數較低，也可以選擇。
6. 當選戰接近尾聲且仍處於劣勢時，可以考慮較積極的高風險策略，但仍須評估當日炎上造成的損失。
7. 當炎上風險較高時，應考慮防禦型卡牌的風險管理價值。
8. 若新聞事件使特定卡牌獲得額外收益，應將事件效果納入決策。
9. 不要固定偏好或排除任何一類卡牌。不要為了追求出牌多樣性而盲目出牌，應根據當前遊戲情勢選擇。
10. 允許承擔合理風險，不需要每次都選擇最安全的策略。
11. 選牌理由應反映實際遊戲情勢，而不是只說「策略分數最高」。
12. 只能選擇合法手牌中的卡牌，所有決策僅限虛構遊戲情境。

【卡牌策略評估】

JavaScript已經計算每張合法手牌的策略分數。

策略分數已考慮：
1. 聲勢60%、信任30%的選舉權重。
2. 每日聲勢自然衰退。
3. 聲勢與信任的數值上限。
4. 炎上機率與分級炎上損失。
5. 未來回合的風險成本。
6. 民主品質的少量加分。

策略分數越高，通常代表該牌越有利。

優先考慮排名前兩名的卡牌，
再根據選戰天數、雙方聲勢差距、
炎上風險與民主品質進行最終判斷。

若選擇分數較低的卡牌，
必須有合理的遊戲策略理由。

不要重複計算每日事件加成或炎上損失。
不要固定偏好某一類型的卡牌。
不得選擇手牌以外的卡牌。

只輸出JSON，不要其他文字：
{"id": 牌的編號, "reason": "不超過16個字的策略理由"}`;

function buildUserPrompt(s) {
  
const hand = s.hand.map(c =>
    `- 編號${c.id}「${c.name}」：
    聲勢變化：${c.support}
    信任變化：${c.trust}
    炎上風險變化：${c.risk}
    民主品質變化：${c.democracy}
    出牌後炎上機率：${c.chance}%
    預期炎上損失：${c.expectedLoss}
    預期剩餘風險：${c.expectedRisk}%
    策略評估分數：${c.score}`
).join('\n');
const hist = (s.history || []).map(h => `第${h.day}天：A 出「${h.A}」，你出「${h.B}」`).join('\n') || '（無）';
  return `今天是第 ${s.day} 天（共 10 天）。
聲勢：你（B）${s.support.B} ／ 對手（A）${s.support.A}；己方信任 ${s.trust?.B ?? "未知"}
炎上風險：你 ${s.risk.B} ／ 對手 ${s.risk.A}
民主品質：${s.democracy}/100
今日新聞：${s.event.title}（${s.event.effect}）
過去出牌：
${hist}
你的手牌：
${hand}
請選一張。`;
}

// 從 AI 回覆中取出 {id, reason}；不合法就回傳 null
function parseChoice(text, validIds) {
  const m = String(text || '').match(/\{[\s\S]*\}/);
  if (!m) return null;
  try {
    const o = JSON.parse(m[0]);
    const id = Number(o.id ?? o.card);
    if (!validIds.includes(id)) return null;
    return { id, reason: String(o.reason || '').slice(0, 30) };
  } catch { return null; }
}

const NEWS_PROMPT = `你是教育遊戲《選前十日》裡虛構城市「晴川市」的《市民日報》記者。所有人物、政黨、城市都是虛構的。
請依照指定的「事件類型」寫一則選前晨報，內容要符合該事件類型（因為它決定遊戲效果），但用新的具體情節，不要和範例或先前標題重複。
可以呼應目前選情（例如誰剛炎上、誰打了攻擊牌），但不要提到真實人物、政黨或地名，也不要寫出卡牌數值或虛構民調百分比。
語氣像真的地方報紙：具體、簡短、中立。
只輸出 JSON：{"title":"標題，不超過12個字","lines":["第一行，不超過13個字","第二行，不超過13個字","第三行，不超過13個字"]}`;

function buildNewsPrompt(s) {
  const hist = (s.history || []).map(h => `第${h.day}天：候選人A「${h.A}」${h.crisisA ? '（炎上）' : ''}；候選人B「${h.B}」${h.crisisB ? '（炎上）' : ''}`).join('\n') || '（選戰剛開始）';
  return `今天是選前第 ${s.day} 天（共 10 天）。
事件類型：${s.event.title}（遊戲效果：${s.event.effect}）
範例寫法（不要照抄）：${s.event.example[0]}／${s.event.example[1].join('')}
已用過的標題：${(s.recentTitles || []).join('、') || '無'}
目前聲勢：A ${s.support.A} ／ B ${s.support.B}；民主品質 ${s.democracy}/100
選戰經過：
${hist}`;
}

function parseNews(text) {
  const m = String(text || '').match(/\{[\s\S]*\}/);
  if (!m) return null;
  try {
    const o = JSON.parse(m[0]);
    if (!o.title || !Array.isArray(o.lines) || o.lines.length < 3) return null;
    const cut = (v, n) => String(v).replace(/\s+/g, '').slice(0, n);
    return { title: cut(o.title, 14), lines: o.lines.slice(0, 3).map(l => cut(l, 15)) };
  } catch { return null; }
}

async function askAI(state, system = SYSTEM_PROMPT, user = buildUserPrompt(state)) {
  if (!API_KEY || !BASE_URL || !MODEL) throw new Error('.env 尚未設定 AI_API_KEY / AI_BASE_URL / AI_MODEL');
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(BASE_URL + '/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + API_KEY },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user },
        ],
      }),
      signal: ctrl.signal,
    });
    const raw = await res.text();
    if (!res.ok) throw new Error('AI 回應 ' + res.status + '：' + raw.slice(0, 200));
    const data = JSON.parse(raw);
    return data.choices?.[0]?.message?.content ?? '';
  } finally { clearTimeout(timer); }
}

// ---- 靜態檔案 ----
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.ogg': 'audio/ogg', '.mp4': 'video/mp4', '.ttf': 'font/ttf', '.woff2': 'font/woff2', '.json': 'application/json' };

function serveStatic(req, res) {
    let p;

    try {
        p = decodeURIComponent(
            new URL(req.url, 'http://x').pathname
        );
    } catch {
        res.writeHead(400);
        return res.end('Bad request');
    }

    if (p === '/') p = '/index.html';

    // 只允許公開遊戲入口與素材
    const allowedFolders = [
        '/art/',
        '/sprites/',
        '/clips/',
        '/audio/'
    ];

    const allowed =
        p === '/index.html' ||
        allowedFolders.some(folder => p.startsWith(folder));

    if (
        !allowed ||
        p.includes('\\') ||
        p.split('/').some(part => part.startsWith('.'))
    ) {
        res.writeHead(403);
        return res.end('Forbidden');
    }

    const file = path.resolve(__dirname, '.' + p);

    if (!file.startsWith(__dirname + path.sep)) {
        res.writeHead(403);
        return res.end('Forbidden');
    }

    fs.readFile(file, (err, buf) => {
        if (err) {
            res.writeHead(404);
            return res.end('Not found');
        }

        res.writeHead(200, {
            'Content-Type':
                TYPES[path.extname(file)] ||
                'application/octet-stream'
        });

        res.end(buf);
    });
}


http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/api/opponent') {
    let body = '';
    req.on('data', d => { body += d; if (body.length > 1e5) req.destroy(); });
    req.on('end', async () => {
      const send = (code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(obj)); };
      let state;
      try { state = JSON.parse(body); } catch { return send(400, { error: 'bad json' }); }
      const validIds = (state.hand || []).map(c => c.id);
      try {
        const text = await askAI(state);
        const pick = parseChoice(text, validIds);
        if (!pick) { console.log('[AI] 回覆無法使用，改用隨機：', text); return send(200, { id: null, fallback: true }); }
        console.log(`[AI] 第${state.day}天 對手出 ${pick.id}：${pick.reason}`);
        send(200, { ...pick, source: 'ai' });
      } catch (e) {
        console.log('[AI] 失敗，啟用策略備援：', e.message);
        send(200, { id: null, fallback: true, error: e.message });
      }
    });
    return;
  }
  if (req.method === 'POST' && req.url === '/api/news') {
    let body = '';
    req.on('data', d => { body += d; if (body.length > 1e5) req.destroy(); });
    req.on('end', async () => {
      const send = (code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(obj)); };
      let state;
      try { state = JSON.parse(body); } catch { return send(400, { error: 'bad json' }); }
      try {
        const news = parseNews(await askAI(state, NEWS_PROMPT, buildNewsPrompt(state)));
        if (!news) { console.log('[AI] 晨報格式不對，改用備用新聞'); return send(200, { fallback: true }); }
        console.log(`[AI] 第${state.day}天晨報：${news.title}`);
        send(200, { ...news, source: 'ai' });
      } catch (e) {
        console.log('[AI] 晨報失敗，改用備用新聞：', e.message);
        send(200, { fallback: true, error: e.message });
      }
    });
    return;
  }
  serveStatic(req, res);
}).listen(PORT, '0.0.0.0', () => {
  console.log(`選前十日：http://localhost:${PORT}`);
  if (!API_KEY || !BASE_URL || !MODEL) console.log('提醒：.env 尚未設定完整，對手會使用策略備援出牌。');
});
