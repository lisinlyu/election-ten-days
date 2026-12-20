function opening(){
img('election_city_night',0,0,1280,720)
for(let i=0;i<2;i++){
let x=i?926:-30
img(i?'candidate_B':'candidate_A',x,176,384,480)
b(i?918:0,594,362,12,i?p:t)
}
b(0,606,1280,114,'#161f31');b(0,614,1280,4,s)
for(let i=0;i<10;i++)b(482+i*32,654,22,10,i===0?y:'#56637a')
frame(270,80,740,213,'#172534','#778789')
for(let j=98;j<284;j+=8)b(281,j,718,2,'#21313d')
for(let i=0;i<2;i++){let x=i?826:316;b(x,129,138,4,i?p:t);b(x,139,138,4,i?p:t)}
mid('市 長 選 舉',640,134,24,y)
for(let j=0;j<4;j++){let x=430+j*140;mid('選前十日'[j],x+5,223,94,'#080e1b');mid('選前十日'[j],x,216,94,j===2?y:w)}
badge(134,536);btn('開始競選',503,522,274)
}
const clamp=v=>Math.min(1,Math.max(0,v)),ease=v=>{v=clamp(v);return v*v*(3-2*v)}
function sheet(day){
let el=document.createElement('canvas');el.width=344;el.height=252
let g=el.getContext('2d');g.fillStyle=w;g.fillRect(0,0,344,252)
g.fillStyle='#c9c7ba';for(let j=0;j<344;j+=12)g.fillRect(j,6,7,3)
g.fillStyle=ink;g.textAlign='center';g.font='bold 144px DejaVu Sans Mono';g.fillText(day,172,150)
g.font='bold 25px "Noto Sans CJK TC"';g.fillText('第 '+Number(day)+' 天  /  共 10 天',172,215)
return el
}

function transit(time){
const prev=sheet(String(game.day-1).padStart(2,'0')),nextDay=sheet(String(game.day).padStart(2,'0'));
if(time<.58){main(false);b(0,0,1280,720,'rgba(11,17,31,'+ease((time-.22)/.36)+')');return}
if(time>3.55){main(false,true);c.globalAlpha=1-ease((time-3.55)/.45);b(0,0,1280,720,'#ffefd0');c.globalAlpha=1;return}
let dawn=ease((time-1.6)/1.18)
img('election_city_night',0,0,1280,720)
for(let j=0;j<24;j++){let x=24+(j*187)%1220,h=16+(j*53)%115;if(Math.sin(j+time*6)>.7){b(x,h,12,4,w);b(x+4,h-4,4,12,w)}}
c.globalAlpha=dawn;img('election_city_day',0,0,1280,720);c.globalAlpha=1
c.globalAlpha=.28*Math.sin(dawn*Math.PI);b(0,0,1280,720,'#ffb35f');c.globalAlpha=1
c.save();c.translate(0,Math.round(-80*(1-ease((time-.58)/.46))))
b(472,194,364,342,'#19203577');frame(462,178,356,344,'#b7b4a8','#9c917e')
c.drawImage(nextDay,468,254)
let u=clamp((time-1.4)/1.14)
if(u<1){
c.save();c.translate(640-350*u*u,254+640*u*u*u);c.rotate(.52*u*u)
for(let j=0;j<252;j+=2){
let curl=Math.sin(Math.PI*u),v=j/252,shift=22*curl*v*v,yy=j-76*curl*v*v
c.drawImage(prev,0,j,344,2,Math.round(-172+shift),Math.round(yy),344,3)
c.fillStyle='rgba(64,50,40,'+(curl*.27*v*v)+')';c.fillRect(-172+shift,yy,344,3)
}c.restore()}
b(468,184,344,70,red);mid('競 選 日 程',640,218,26,w)
for(let x of [500,760]){b(x,160,20,47,d);b(x+4,160,8,42,m)}
c.restore()
c.globalAlpha=1-ease((time-.58)/.34);b(0,0,1280,720,'#0b111f')
c.globalAlpha=ease((time-3.18)/.37);b(0,0,1280,720,'#ffefd0');c.globalAlpha=1
}
function play(){let start=performance.now();function tick(now){let elapsed=(now-start)/1000;transit(elapsed);if(elapsed<4.6)requestAnimationFrame(tick)}requestAnimationFrame(tick)}

function badge(x,h){b(x-3,h-3,62,31,d);b(x,h,56,25,t);mid('我方',x+28,h+12,17,d)}
function intro(){
img('campaign_hq',0,0,1280,720);b(0,0,1280,720,'#121c28aa')
paper(172,86,936,546)
b(202,116,876,54,n);txt('晴川市　／　市長選舉',224,142,23,w);txt('選前 10 天',1052,142,22,y,'right')
b(215,207,246,300,'#b7d0c5');img('candidate_A',210,190,256,320);b(215,476,246,40,n);mid('新葉黨　候選人 A',338,495,21,w);badge(226,218)
txt('距離投票，還有十天。',500,249,38,ink)
;['你代表新葉黨，競選晴川市市長。','選前十日民調封關，雙方聲勢相當。','每天，你只能選擇一項競選策略。','為了多贏一票，你願意付出什麼代價？'].forEach((v,i)=>txt(v,500,321+i*48,24,ink))
b(215,538,850,2,'#aaa998');btn('進入第 1 天',820,552,244)
}