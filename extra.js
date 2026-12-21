const sky=['#a5cac8','#b2b8ae','#9d9b8f','#836e69','#514953'],skin='#f6c9a0',hair='#302c32',blue='#455674'
function stroke(x,h,X,H,f,u=3){let l=Math.max(Math.abs(X-x),Math.abs(H-h),1);for(let i=0;i<=l;i++)b(Math.round(x+(X-x)*i/l),Math.round(h+(H-h)*i/l),u,u,f)}
function person(j,x,h,k=1,e=0){
const pose=['calm','smile','nervous','angry','sad'][e]
img((j?'B_':'A_')+pose,x,h,64*k,80*k)
}
function people(x,h,i,k=1,walk=0){
c.save();c.translate(x,h);c.scale(k,k);let coat=[blue,'#805857',s,'#996636','#41776c'][i%5]
b(-4,-21,8,8,skin);b(-5,-23,10,4,hair);b(-5,-21,3,6,hair);b(-5,-13,10,10,coat);b(-6,-12,3,7,coat);b(-6,-6,3,2,skin);b(4,-12,3,8,coat);b(-4,-3,3,5+walk,d);b(1,-3,3,5-walk,d);c.restore()}
function cityView(level){img('window_'+level,33,32,278,214);}
function dim(){b(0,0,1280,720,'#0e151ace')}

function tutorial(i){
    main(false,false,true);
    dim();

    let [x,h,l,k,title,words] = [
        [
            366,36,546,228,
            '聲勢不等於選票',
            [
                '選票由聲勢、隱藏信任及隨機因素共同決定。',
                '選民信任占30%，將於選戰結束後揭曉。'
            ]
        ],
        [
            376,195,528,62,
            '留意風險與民主品質',
            [
                '炎上可能損害聲勢與選民信任。',
                '民主品質則會影響城市樣貌與最終結局。'
            ]
        ],
        [
            32,406,1218,296,
            '每天簽核一份提案',
            [
                '每張卡牌皆有隱藏的信任增減效果。',
                '除了公開數值，也要思考選民可能的觀感。'
            ]
        ]
    ][i];

    b(x-5,h-5,l+10,k+10,y);

    c.save();
    c.beginPath();
    c.rect(x,h,l,k);
    c.clip();
    main(false,false,true);
    c.restore();

    let top = i===2 ? 110 : 328;

    frame(265,top,750,212,n,y);

    txt('0'+(i+1)+' / 03',302,top+42,20,y);
    txt(title,443,top+41,26);

    // 說明文字改為兩行
    words.forEach((line,j)=>{
        txt(line,302,top+82+j*30,22);
    });

    btn('略過',302,top+133,132,s);
    btn(i===2?'開始':'下一步',792,top+133,182);
}

function flash(L){
img('campaign_hq',0,0,1280,720);dim()
for(let j=0;j<4;j++){let x=j<2?32:934,h=40+j%2*224;frame(x,h,314,174,'#e1e1d4',red);b(x+12,h+16,48,48,blue);b(x+23,h+24,24,24,m)
txt(['爆料是真的嗎？','請公開證據！','別再轉傳了！','候選人快回應！'][j],x+72,h+40,22,ink)
for(let z=0;z<3;z++)b(x+18,h+80+z*20,256-z*31,6,'#a1a294');txt('↗ '+[385,942,654,817][j],x+18,h+149,16,red)}
person(0,384,-38,8,2)
for(let i=0;i<6;i++){let x=206+i*170,g=385+54*(i%2);stroke(x+(i-2)*43,604,x,g,d,26);frame(x-29,g-25,84,70,blue,d);b(x-19,g-16,64,12,s);frame(x-26,g+39,78,48,[t,p,r][i%3],d);mid(['TV','24','NEWS'][i%3],x+13,g+63,16,d)}
if(L<1.1&&L%0.46<.07)b(0,0,1280,720,'#ffffff64')
b(0,520,1280,200,d);b(0,520,1280,6,r);b(50,555,164,52,red);mid('炎上速報',132,580,25);txt('未查證的爆料遭揭穿，記者包圍競選總部',244,580,30)
txt('聲勢',52,655,21,m);mid(Math.round(53-5*ease(L/1.7)),202,654,36,r,true);b(280,647,520,15,s);b(280,647,Math.round(5.2*(53-5*ease(L/1.7))),15,r);txt('−5',832,654,27,r);btn('下一步',1002,628,226)
}
function vote(L){
img('election_city_day',0,0,1280,720)
for(let j=0;j<8;j++)people((j*158+Math.floor(Math.min(L,2)*32))%1280,548,j,4,L<2?Math.round(Math.sin(L*10+j)):0)
frame(483,193,314,82,n,w);mid('晴川市投票所',640,231,34)
let q=ease((L-1.45)/.8)
c.save();c.translate(0,Math.round((1-q)*574))
b(0,594,1280,126,'#634839');b(0,594,1280,15,br);frame(382,408,516,259,'#b1b7a2',ink);frame(360,379,560,69,w,ink);b(468,397,344,12,d)
mid('投　票　匭',640,557,49,ink)
c.save();c.beginPath();c.rect(0,-800,1280,1205);c.clip()
let z=142+Math.round(280*ease((L-2.65)/1.12))
frame(511,z,258,200,w,ink);mid('市長選票',640,z+46,30,ink);b(535,z+80,210,3,ink);for(let i=0;i<4;i++)b(535,z+106+i*16,165-i*10,5,m)
let arm=z-96-Math.round(540*ease((L-2.95)/.66))
b(572,arm-600,136,602,blue);b(575,arm,130,28,w);b(586,arm+28,110,64,skin);b(586,arm+86,36,58,skin);b(590,arm+117,24,16,'#ffe0bf');c.restore();c.restore()
if(L>3.9){b(0,0,1280,720,'#172535ac');mid('投票結束',640,330,58);btn('開始開票',511,409,258)}
}
function count(L){
img('election_city_night',0,0,1280,720);dim();frame(100,57,1080,603,'#192e2b',s)
for(let j=0;j<105;j++)b(115,73+j*5,1050,1,'#203936')
let u=clamp(L/5),aPct=game.bound(50+(game.finalVotes[0]-50)*u+Math.sin(u*16)*4*(1-u))
mid(u===1?'開票完成':'晴川市　開票直播',640,116,34,w)
for(let i=0;i<2;i++){let x=350+i*580,f=i?p:t,v=i?100-aPct:aPct
person(i,x-128,138,4,u===1?expression(i):2);b(x-116,444,232,4,f)
mid(Math.round(v*1000*u).toLocaleString('en-US')+' 票',x,486,31,f,true)
mid((u?v.toFixed(1):'0.0')+'%',x,535,38,f,true)}
b(204,580,872,24,p);b(204,580,Math.round(aPct*8.72),24,t);b(638,576,4,32,w)
mid(Math.floor(u*100)+'% 已開票',640,622,18,m)
if(u===1){c.save();c.translate(557,221);let sc=1.25+1.8*(1-ease((L-5)/.3));c.scale(sc,sc);b(-72,-32,144,64,w);stamp(game.finalVotes[0]>50?'當　選':'落　選',0,0,red);c.restore();btn('看結局',548,337,184)}
}

function report(k) {
    wood();
    paper(48, 32, 1184, 650);

    // 讀取雙方每日紀錄，加入選戰初始值
    const history = game.history;

    const momentumA = [50, ...history.map(v => v.momentum[0])];
    const momentumB = [50, ...history.map(v => v.momentum[1])];

    const trustA = [50, ...history.map(v => v.trust[0])];
    const trustB = [50, ...history.map(v => v.trust[1])];

    const dem = [100, ...history.map(v => v.democracy)];

    // 圖表配色
    const colorA = '#266e70';
    const colorB = '#816b87';
    const colorD = '#82512f';

    // 標題與結局
    txt('十日競選紀錄', 90, 90, 36, ink);

    txt(
        ['理想的勝利', '空洞的勝利',
         '有尊嚴的失敗', '兩敗俱傷'][k],
        1184, 90, 24, ink, 'right'
    );

    b(90, 130, 1100, 4, ink);

    // 雙方圖例
    b(90, 148, 24, 6, colorA);
    txt('玩家 A', 124, 151, 18, colorA);

    b(240, 148, 24, 6, colorB);
    txt('對手 B', 274, 151, 18, colorB);

    // 共用折線圖函式
    function plot(x, y, title, dataA, dataB,
                  firstColor, secondColor) {

        const left = x + 42;
        const top = y + 28;
        const width = 520;
        const height = 92;
        const step = width / 10;

        txt(title, x, y, 22, ink);

        // 顯示最終數值
        txt(
            dataA[dataA.length - 1],
            x + 470, y, 20,
            firstColor, 'right', true
        );

        if (dataB) {
            txt(
                dataB[dataB.length - 1],
                x + 560, y, 20,
                secondColor, 'right', true
            );
        }

        // 0、50、100刻度
        [100, 50, 0].forEach(value => {
            const yy = top + height -
                       value / 100 * height;

            b(left, yy, width, 1, '#b5b8ac');
            txt(value, x, yy, 14, ink);
        });

        // 繪製折線
        function drawLine(data, color) {
            data.forEach((value, i) => {
                const px = left + i * step;
                const py = top + height -
                           value / 100 * height;

                if (i > 0) {
                    const prevX = left + (i - 1) * step;
                    const prevY = top + height -
                        data[i - 1] / 100 * height;

                    stroke(
                        Math.round(prevX),
                        Math.round(prevY),
                        Math.round(px),
                        Math.round(py),
                        color, 3
                    );
                }

                b(
                    Math.round(px) - 3,
                    Math.round(py) - 3,
                    6, 6, color
                );
            });
        }

        drawLine(dataA, firstColor);

        if (dataB) {
            drawLine(dataB, secondColor);
        }

        // 日期刻度：第0天代表初始值
        for (let i = 0; i <= 10; i++) {
            mid(
                i,
                left + i * step,
                top + height + 16,
                14, ink
            );
        }
    }

    // 左側三張圖表
    plot(
        90, 180, '選舉聲勢',
        momentumA, momentumB,
        colorA, colorB
    );

    plot(
        90, 340, '選民信任',
        trustA, trustB,
        colorA, colorB
    );

    plot(
        90, 500, '民主品質',
        dem, null,
        colorD, null
    );

    // 右側雙方競選紀錄
    b(695, 163, 2, 425, '#a2a597');

    txt('日期', 735, 173, 16, ink);
    txt('玩家 A 提案', 790, 173, 18, colorA);
    txt('對手 B 提案', 990, 173, 18, colorB);

    history.forEach((v, i) => {
        const yy = 212 + i * 36;

        if (i % 2 === 0) {
            b(725, yy - 16, 465, 34, '#dddcd0');
        }

        txt(
            String(i + 1).padStart(2, '0'),
            735, yy, 16, ink, 'left', true
        );

        txt(names[v.id], 790, yy, 17, colorA);
        txt(names[v.enemy], 990, yy, 17, colorB);
    });

    // 保留原本按鈕位置
    btn('返回結局', 808, 602, 167, s);
    btn('製作名單', 994, 602, 185);
}


function credits() {
    img('election_city_night',0,0,1280,720);
    dim();

    mid('選 前 十 日',640,100,54,y);
    mid('當選票成為唯一的目標，我們還願意聽誰說話？',640,188,24);

    b(372,246,536,2,m);

    // 製作名單
    const creditsList = [
        ['遊戲內容設計', '王語彤'],
        ['美術視覺', '戴佳璇、楊芷翎'],
        ['系統開發', '呂儷馨、朱珮辰'],
    ];

    creditsList.forEach(([role, name], i) => {
        txt(role,411,306+55*i,21,t);
        txt(name,862,306+55*i,21,w,'right');
    });

    b(372,527,536,2,m);
    btn('查看紀錄',396,590,224,s);
    btn('回到首頁',660,590,224);
}

function expressions(){
    wood();
    paper(64,48,1152,620);
    mid('候選人表情',640,99,30,ink)
    for(let i=0;i<5;i++){
        let x=106+216*i;
        mid(['平靜','微笑','緊張','憤怒','沮喪'][i],x+100,163,22,ink);
        for(let j=0;j<2;j++){
            b(x,193+j*226,200,214,j?'#d1c7d4':'#c6d8cd');
            c.save();c.beginPath();
            c.rect(x,193+j*226,200,214);
            c.clip();
            person(j,x-28,179+j*226,4,i);
            c.restore()
        }
    }
}

function pauseView(){
    dim();
    frame(395,101,490,518,n,y);
    mid('暫停',640,164,34);
    txt('音量',455,227,21,m);
    b(530,219,216,16,d);
    b(530,219,Math.round(216*volume),16,t);
    b(525+Math.round(volume*216),211,10,32,w);
    txt(Math.round(volume*100),826,227,21,w,'right');
    ['繼續','重新開始','回到首頁'].forEach((q,j)=>btn(q,468,286+88*j,344,j?s:y))
}

let audioCtx,volume=.45
function tone(f=520){
    try{
        audioCtx??=new AudioContext();
        let o=audioCtx.createOscillator(),g=audioCtx.createGain();
        o.type='triangle';
        o.frequency.value=f;
        g.gain.value=.14*volume;
        g.gain.exponentialRampToValueAtTime(.0001,audioCtx.currentTime+.13);
        o.connect(g);
        g.connect(audioCtx.destination);
        o.start();
        o.stop(audioCtx.currentTime+.14)
    }
    catch{}
}

function buttons(){
    wood();
    paper(164,124,952,472);
    mid('操作狀態',640,198,30,ink);
    ['一般','游標移入','按下','停用'].forEach((tag,i)=>{
        let x=208+222*i;
        mid(tag,x+96,296,22,ink);
        buttonArt('簽核',x,354,192,y,i)
    })
    mid('已選取的提案會上移，並顯示金色外框。',640,508,20,s)  
}

function buttonArt(v,x,h,l,f,state){
    if(state===2){x+=4;h+=5}
    let bg=state===3?'#777b71':state===2?'#cb8737':state===1?'#ffe59a':f
    frame(x,h,l,50,bg,state===3?'#999b90':state===1?y:f===s?m:w);
    mid(v,x+l/2,h+24,20,state===3?'#c5c6be':bg===s?w:d)
}

function fly(L){
    main(false);
    let z=ease(L/.65)
    dim();
    c.save();
    c.translate(Math.round(152+488*z),Math.round(554-194*z-138*Math.sin(z*Math.PI)));
    c.rotate(.12*Math.sin(z*Math.PI));
    c.scale(1+.35*z,1+.35*z);
    card(game.selected,-112,-134,true);
    c.restore()
    if(L>.78){
        c.save();
        c.translate(713,446);
        let f=1.12+1.5*(1-ease((L-.78)/.2));
        c.scale(f,f);
        stamp('核　准',0,0,red);
        c.restore()
    }
    if(L>=1.35)btn('查看結果',533,594,214)
}

function warning(L){
    main(false);
    let q=ease(L/1.6),vote=53-5*q
    b(514,77,254,83,'#20332f');
    mid(Math.round(vote),576,99,38,t,true);
    mid(game.momentum[1],704,99,38,p,true)
    for(let j=0;j<2;j++){
        let x=516+j*126;
        b(x,128,122,18,s);
        b(x,128,Math.round(1.22*(j?game.momentum[1]:vote)),18,j?p:t)
    }
    b(382,200,130,58,'#20332f');
    txt('炎上',387,212,18,w);
    txt(Math.round(63+30*q),500,212,20,r,'right',true);
    b(387,232,114,12,s);
    b(387,232,Math.round((63+30*q)*1.14),12,L<2&&L%.65<.33?y:r)
    person(0,380,39,2,2);
    badge(416,172)
    b(0,335,1280,67,red);
    mid('炎上警報　　未查證的消息正在擴散',640,366,24,w);
    btn('查看速報',1030,341,208)
}
