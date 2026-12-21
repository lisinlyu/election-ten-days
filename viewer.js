let aiPick = null, waitingAI = false;
// 開始顯示等待畫面的時間
let waitingStart = 0;
// 最短等待時間（毫秒）
const MIN_WAIT = 1500;

// ===== 本地備援幕僚發言 =====
const fallbackReasons = [
    // 0 提出都更政策
    "都更應兼顧居住安全與居民權益。",

    // 1 公布青年住宅方案
    "應正面回應青年的居住需求。",

    // 2 發表政見白皮書
    "讓市民了解我們的治理方向。",

    // 3 舉辦大型造勢
    "現在需要凝聚支持者的向心力。",

    // 4 社群短影音宣傳
    "透過社群媒體傳達政策理念。",

    // 5 參加公開辯論
    "透過辯論展現政策與治理能力。",

    // 6 揭露食安危機
    "食安攸關市民健康，必須正視。",

    // 7 操弄對立議題
    "這項提案恐加劇社會對立。",

    // 8 網軍帶風向
    "操弄輿論恐損害團隊公信力。",

    // 9 散播未查證消息
    "發布未查證資訊恐引發爭議。",

    // 10 抹黑對手私生活
    "私人爭議恐使選戰偏離政策。",

    // 11 公開道歉與更正
    "應承認錯誤並展現改正決心。",

    // 12 召開澄清記者會
    "應主動向市民說明相關爭議。",

    // 13 啟動事實查核
    "釐清資訊真偽才能重建信任。"
];

// Events as shown in the morning paper (title, effect); sent to the AI opponent as context.
const eventInfo=[['假帳號遭停權','「網軍帶風向」今日停用'],['市售蔬果驗出農藥超標','「揭露食安危機」聲勢變化提升'],['網傳民調圖表遭竄改','未查證消息等攻擊牌額外增加炎上風險'],['選民厭倦口水戰','攻擊牌聲勢變化減半']];
// Ask the server (server.js) which card the AI opponent plays. Resolves to {id, reason} or null (null = use random).
function askOpponent(){
 const choices=game.enemyChoices();
 const body={day:game.day,support:{A:game.momentum[0],B:game.momentum[1]},risk:{A:game.risk[0],B:game.risk[1]},democracy:game.democracy,trust:{B:game.trust[1]},
  event:{title:eventInfo[game.event][0],effect:eventInfo[game.event][1]},
  
hand: game.enemyChoices().map(id => {
    const [support, risk, democracy] = game.effect(id);

    return {
        id,
        name: names[id],
        support,
        risk,
        democracy,
        trust: game.trustEffect(id)
    };
}),
history:game.history.map(h=>({day:h.day,A:names[h.id],B:names[h.enemy]}))};
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),25000);
 return fetch('/api/opponent',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:ctrl.signal})
  .then(r=>r.ok?r.json():null).then(d=>d&&choices.includes(d.id)?d:null).catch(()=>null).finally(()=>clearTimeout(timer));
}
let game=new ElectionGame(),mx=-1,my=-1,pressed=false,phase='opening',elapsed=0,token=0,paused=false,result=null,tutorialIndex=0;
const cv=c.canvas;

function expression(j){
  const v=game.momentum[j];
  return game.risk[j]>=80?3:game.risk[j]>=50?2:v>=60?1:v<=35?4:0;
}

function confirmView() {
    main(true);
    dim();
    frame(262,118,756,484,n,y);
    mid('簽核提案',640,154,25,y);
    card(game.selected,324,218);

    // 取得卡牌效果（包含新聞事件影響）
    const effect = game.effect(game.selected);

    // 目前聲勢
    const current = game.momentum[0];

    // 每日聲勢自然衰退
    const decay = 4;

    // 預計聲勢（未發生炎上）
    const predicted = game.bound(
        current + effect[0] - decay
    );

    // 預計聲勢淨變化
    const change = predicted - current;

    // 計算炎上機率
    const chance = game.bound(
        game.risk[0] + effect[1]
    );
    const crisis = game.crisisLevel(chance);

    // 正負號格式
    const sign = v => (v > 0 ? '+' : '') + v;

    // 原本的三項卡牌效果
    effect.forEach((v,i)=>{
        txt(
            ['卡牌聲勢效果','炎上風險','民主品質'][i],
            608,230+i*42,22
        );

        txt(
          sign(v) + (i === 1 ? '%' : ''),
           947,230+i*42,24,w,'right',true
        );
    });

    // 分隔線
    b(608,337,339,2,s);

    // 每日自然衰退
    txt('每日聲勢衰退',608,360,20,m);
    txt('-'+decay,947,360,23,r,'right',true);

    // 預計聲勢變化
    txt('預計聲勢變化',608,397,22,y);
    txt(
        sign(change),
        947,397,26,
        change>0?t:change<0?r:w,
        'right',true
    );

    // 目前聲勢與預計聲勢
    txt(
        '聲勢：'+current+' → '+predicted,
        608,430,20,m
    );

    // 根據炎上機率顯示不同提示
    if(chance === 0) {
    txt(
        '本回合無炎上風險',
        608,462,17,t
    );
} else {
    txt(
        '炎上機率 '+chance+'%｜'+crisis.name,
        608,458,17,chance>40?r:m
    );

    txt(
        '若炎上：聲勢 −'+crisis.momentum+'、信任受損',
        608,480,16,r
    );
}

    // 保留原本的操作按鈕
    btn('重選',606,505,158,s);
    btn('確認',788,505,162);
}

function settlement(){
  wood();
  frame(190,38,900,644,n,y);
  mid('第 '+game.day+' 天 · 回合結算',640,74,28,y);
  for(let j=0;j<2;j++){
    let x=228+j*432,id=j?result.enemy:result.id;
    person(j,x+132,108,2,expression(j));
    img(id,x,285,80,80);txt(names[id],x+90,305,22);
    
// 顯示對手幕僚發言（分兩行）
if (j && result.reason) {
    const reason = result.reason;

    txt(
        '幕僚：' + reason.slice(0, 16),
        x + 90, 335, 16, m
    );

    if (reason.length > 16) {
        txt(
            reason.slice(16, 32),
            x + 90, 357, 16, m
        );
    }
}

    txt('聲勢 '+result.effects[j][0]+'　炎上 '+result.effects[j][1]+'　民主 '+result.effects[j][2],x,385,20,m);
    txt('聲勢 '+result.before.momentum[j]+' → '+game.momentum[j],x,430,23);
    txt('炎上 '+result.before.risk[j]+' → '+game.risk[j],x,475,23,r);
    if(result.crises[j]) {

    const crisis = result.crisisDetails[j];

    txt(
        crisis.name+'：聲勢 −'+crisis.momentum,
        x,510,18,r
    );

    } 
    else {
      txt(
        game.trustEffect(id)>0
            ? '輿論：部分市民表示認同'
            : game.trustEffect(id)<0
                ? '輿論：部分市民提出質疑'
                : '輿論：市民持續觀望',
        x,510,18,m
    );
    }
    mid('民主品質 '+result.before.democracy+' → '+game.democracy,640,552,25,t);
    btn(game.day===10?'投票日':'下一天',526,588,228);
    }
  }
function waitingView() {
    // 計算已經等待幾秒
    const time = (performance.now() - waitingStart) / 1000;

    // 全畫面半透明遮罩
    b(0,0,1280,720,'#0b111fcc');

    // 動態省略號
    const dots = '.'.repeat(
        Math.floor(time * 3) % 3 + 1
    );

    // 主標題
    mid(
        '對手陣營開會中' + dots,
        640,300,34,y
    );

    // 幕僚討論提示
    const messages = [
        '正在分析今日新聞與選戰局勢',
        '幕僚正在評估各項競選提案',
        '正在決定本回合競選策略'
    ];

    const messageIndex =
        Math.floor(time / 1.5) % messages.length;

    mid(
        messages[messageIndex],
        640,360,22,m
    );

    // 三個動態圓點
    for(let i = 0; i < 3; i++) {
        const alpha =
            0.3 + 0.7 *
            (Math.sin(time * 6 - i * 1.2) + 1) / 2;

        c.save();
        c.globalAlpha = alpha;
        c.fillStyle = y;

        c.beginPath();
        c.arc(610+i*30,420,7,0,Math.PI*2);
        c.fill();

        c.restore();
    }

    // 底部提示
    mid(
        '等待對手幕僚決定競選策略',
        640,475,17,m
    );
}
function animateWaiting(g) {
    if (!waitingAI || g !== game) return;

    paint();

    requestAnimationFrame(() => {
        animateWaiting(g);
    });
}
function paint(){
  switch(phase){
    case 'opening':opening();
    break;
    case 'intro':intro();
    break;
    case 'tutorial':tutorial(tutorialIndex);
    break;
    case 'news':popup(0,game.event);
    break;
    case 'hand':main(game.selected!==null);
    break;
    case 'confirm':confirmView();
    break;
    case 'fly':fly(elapsed);
    break;
    case 'settlement':settlement();
    break;
    case 'transit':transit(elapsed);
    break;
    case 'vote':vote(elapsed);
    break;
    case 'count':count(elapsed);
    break;
    case 'end':end(game.ending());
    break;
    case 'report':report(game.ending());
    break;
    case 'credits':credits();
    break;
  }
  if(waitingAI){
    waitingView();
  }
  if(paused)pauseView();
}
const durations={fly:1.7,transit:4.6,vote:4.9,count:6};
function run(){let id=++token,start=performance.now()-elapsed*1000,duration=durations[phase]||0;function tick(now){if(id!==token)return;elapsed=Math.min(duration,(now-start)/1000);paint();if(!paused&&elapsed<duration)requestAnimationFrame(tick);else if(!paused&&phase==='transit')show('news');}tick(performance.now());}
function show(v){phase=v;elapsed=0;paused=false;pressed=false;pauseMusic(false);onPhase(v);if(v==='intro'||v==='transit'||(v==='news'&&!(dailyNews[game.day]&&dailyNews[game.day].game===game)))prepareNews();
    // 進入新聞畫面後，鎖定今日新聞
    if (v === 'news') {
    newsShownAt = performance.now();

        if (dailyNews[game.day]) {
            dailyNews[game.day].locked = true;
        }
    }
    document.querySelector('#pos').textContent='第 '+game.day+' / 10 天';run();}
function restart(v='opening'){game=new ElectionGame();aiPick=null;waitingAI=false;result=null;tutorialIndex=0;show(v);}
function pause(){paused=!paused;pauseMusic(paused);if(paused){++token;paint();}else run();}
function point(e){let q=cv.getBoundingClientRect();mx=(e.clientX-q.left)*1280/q.width;my=(e.clientY-q.top)*720/q.height;}
cv.onpointermove=e=>{point(e);if(pressed&&paused&&my>195&&my<253)volume=clamp((mx-530)/216);updateMusicVolume();paint();};cv.onpointerleave=()=>{mx=my=-1;pressed=false;paint();};cv.onpointerdown=e=>{point(e);pressed=true;paint();};cv.onpointerup=()=>{pressed=false;paint();};
cv.onclick=e=>{point(e);const hit=(x,h,l,k=54)=>mx>=x&&mx<x+l&&my>=h&&my<h+k;if(!sfx('click'))tone();if(paused){if(hit(506,195,277,60)){volume=clamp((mx-530)/216);updateMusicVolume();paint();}else if(hit(468,286,344))pause();else if(hit(468,374,344))restart('news');else if(hit(468,462,344))restart();return;}
switch(phase){
  case 'opening':
    if(hit(503,522,274))show('intro');
    break;
  case 'intro':
    if(hit(820,552,244))show('tutorial');
    break;
  case 'tutorial':
    {let h=tutorialIndex===2?243:461;if(hit(302,h,132))show('news');
      else if(hit(792,h,182)){if(++tutorialIndex===3)show('news');
      else paint();
    }
    break;
    }
  case 'news':
    if(hit(824,570,194))show('hand');
    break;
    case 'hand':
      for(let j=0;j<5;j++)if(hit(40+j*244,400,224,290)){
        game.selected=game.hand[j];sfx('card');paint();return;
      }
      if(game.selected!==null&&hit(1023,344,219))show('confirm');
      break;
    case 'confirm':
      if(hit(606,505,158)){
        game.selected=null;
        sfx('cancel');
        show('hand');}
      else if(hit(788,505,162)){
        aiPick=askOpponent();
        sfx('stamp');
        show('fly');
      }
      break;
    case 'fly':
    if(elapsed>=1.35&&hit(533,594,214)&&!waitingAI){

        // 記錄目前的遊戲
        const g = game;

        // 開始等待
        waitingAI = true;
        waitingStart = performance.now();

        // 播放等待動畫
        animateWaiting(g);

        // 建立最短等待時間
        const minimumDelay = new Promise(resolve => {
            setTimeout(resolve, MIN_WAIT);
        });

        // 同時等待 AI 結果與最短等待時間
        Promise.all([
            aiPick || Promise.resolve(null),
            minimumDelay
        ]).then(([pick]) => {

            // 避免重新開始後收到舊的 AI 結果
            if(g !== game) return;

            // 結束等待
            waitingAI = false;

            // 進行回合結算
            result = game.settle(
                game.selected,
                pick ? pick.id : null
            );

            result.reason = (pick && pick.reason?.trim())? pick.reason: fallbackReasons[result.enemy];
            result.source = pick ? 'AI' : '策略備援';

            console.log(
                '對手出牌（'+result.source+'）：',
                names[result.enemy],
                result.reason
            );

            // 進入結算畫面
            show('settlement');
        });
    }
    break;
      case 'settlement':if(hit(526,588,228)){if(game.next())show('transit');else show('vote');}break;case 'vote':if(elapsed>3.9&&hit(511,409,258))show('count');break;case 'count':if(elapsed>=5&&hit(548,337,184))show('end');break;case 'end':if(hit(804,580,120))show('report');else if(hit(944,580,120))show('credits');else if(hit(1084,580,120))restart();break;case 'report':if(hit(808,602,167))show('end');else if(hit(994,602,185))show('credits');break;
      case 'credits':
    if(hit(396,590,224)) {
        show('report');
    }
    else if(hit(660,590,224)) {
        restart();
    }
    break;}};
const ready=Promise.all(Object.keys(art).map(async k=>{let im=new Image();im.src=art[k];await im.decode();art[k]=im;})).then(()=>{document.querySelector('#pause').onclick=pause;document.querySelector('#restart').onclick=()=>{if(confirm('確定重新開始？'))restart();};document.addEventListener('keydown',e=>{if(e.key==='Escape')pause();});show('opening');}).catch(e=>{document.querySelector('#pos').textContent='素材載入失敗：'+e.message;});


// ===== 遊戲說明視窗 =====

const helpButton = document.getElementById('helpBtn');
const helpDialog = document.getElementById('helpDialog');
const closeHelpButton = document.getElementById('closeHelp');

// 開啟遊戲說明
helpButton.addEventListener('click', () => {
    helpDialog.showModal();
});

// 關閉遊戲說明
closeHelpButton.addEventListener('click', () => {
    helpDialog.close();
});
