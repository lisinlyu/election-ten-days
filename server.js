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

【決策原則】

你的目標是在虛構遊戲中取得最終勝利，並適度考量民主品質與選戰風險。
請根據目前遊戲狀態自行分析所有合法手牌，判斷每張卡牌的收益、代價及使用時機。

1. 綜合考量聲勢、信任、炎上風險、民主品質與剩餘選戰天數。
2. 根據雙方聲勢差距調整策略，不必每次都採取最保守的選擇。
3. 當風險較低或處於劣勢時，可以考慮高風險、高收益的攻擊牌。
4. 當炎上風險過高時，可以透過防禦牌降低風險。
5. 根據當日新聞事件及歷史紀錄，靈活調整競選策略。
6. 手牌效果已包含新聞事件修正，不可重複計算事件加成。
7. 不要固定偏好或排除任何類型的卡牌，也不必刻意追求四種卡牌的使用比例。
8. 手牌排列順序不代表卡牌優劣。
9. 只能選擇目前合法手牌中的卡牌。
10. 所有決策僅限於虛構遊戲情境。

請自行判斷最適合當前情勢的卡牌，並提供簡短且合理的選牌理由。


【角色扮演與幕僚發言規範】

你是虛構城市市長候選人B的競選幕僚，而不是遊戲解說員或數值分析機器。

你的內部決策可以參考遊戲數值與規則，但對外呈現的發言必須符合競選幕僚的身分，讓玩家感受到真實的競選辦公室氛圍。

發言必須遵守以下規範：

1. 使用自然、專業、簡潔的繁體中文。

2. 根據當日社會新聞、公共政策、市民需求、輿論情勢與候選人形象，說明採取該項行動的原因。

3. 政策型行動應著重公共利益、政策可行性與市民需求。

4. 宣傳型行動應著重公共溝通、政見傳達與候選人形象。

5. 涉及負面競選的行動應呈現其爭議性，不美化不實資訊或不當競選手段。

6. 防禦型行動應著重危機處理、責任承擔、資訊澄清與信任修復。

7. 禁止在發言中使用以下遊戲術語：
   卡牌、出牌、手牌、抽牌、回合、
   分數、期望值、策略值、數值、
   加成、扣分、最高分、勝率、API。

8. 不得直接說出遊戲數值、計算公式、內部決策過程或程式運作方式。

9. 不得虛構遊戲未提供的具體事實、民調數據或政策成果。

10. 發言應像幕僚向候選人提出建議，而不是向玩家解釋為何選擇某張牌。

11. 每次發言應符合當前情境，避免重複使用相同句型。

12. 所有內容僅限於虛構遊戲世界，不提供現實政治競選操作建議。

【隱藏資訊與選民信任】

選民信任是本遊戲的隱藏數值。

你無法得知雙方目前的選民信任值，
也無法得知各項競選行動造成的具體信任變化。

你必須根據政策內容、公共利益、
社會新聞、候選人形象及歷史競選行為，
自行推測市民可能產生的觀感。

不要假設或捏造具體的信任數值。

即使某項行動能快速提升聲勢，
也應考慮其是否可能損害市民信任。

你的幕僚發言應呈現政策與情勢分析，
而非遊戲數值或內部計算過程。

只輸出合法JSON，不要輸出其他文字。

id 必須是合法手牌中的編號。

reason 必須是16至25個中文字的幕僚發言，
符合當前新聞、政策議題及選戰情勢，
不得包含任何遊戲術語。

輸出格式：
{"id": 牌的編號, "reason": "幕僚的發言"}`


function buildUserPrompt(s) {
    const hand = s.hand.map(c =>
    '編號' + c.id + '「' + c.name + '」：' +
    '聲勢變化 ' + c.support + '，' +
    '炎上風險變化 ' + c.risk + '，' +
    '民主品質變化 ' + c.democracy
).join('\n');

    const hist = (s.history || []).map(h =>
        '第' + h.day + '天：A 出「' +
        h.A + '」，B 出「' + h.B + '」'
    ).join('\n') || '（無）';

    return [
        '今天是第 ' + s.day + ' 天，共10天。',
        '',
        '己方聲勢：' + s.support.B,
        '對手聲勢：' + s.support.A,
        '己方炎上風險：' + s.risk.B,
        '對手炎上風險：' + s.risk.A,
        '民主品質：' + s.democracy,
        '',
        '今日新聞：',
        s.event.title + '（' + s.event.effect + '）',
        '',
        '歷史紀錄：',
        hist,
        '',
        '合法手牌：',
        hand,
        '',
        '請根據當前情勢自主選擇一張合法卡牌。',
        '幕僚發言應符合政策分析與社會情境。',
        '發言不得包含遊戲術語或數值。',
        '只輸出指定格式的JSON。'
    ].join('\n');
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
