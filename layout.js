const c=document.querySelector('canvas').getContext('2d'),d='#252523',n='#394540',s='#626957',w='#efeee6',m='#d1ccad',t='#90d2ac',p='#c9b0cd',y='#f0b857',r='#ff9375',a='#d4e2e3'
c.imageSmoothingEnabled=false
function b(x,h,l,k,f){c.fillStyle=f;c.fillRect(x,h,l,k)}
function txt(v,x,h,z=20,f=w,align='left',num=false){c.font='bold '+z+'px '+(num?'"DejaVu Sans Mono"':'"Noto Sans CJK TC",sans-serif');c.fillStyle=f;c.textAlign=align;c.textBaseline='middle';c.fillText(v,x,h)}
function mid(v,x,h,z,f,num){txt(v,x,h,z,f,'center',num)}
function img(id,x,h,l,k){let im=art[id];c.drawImage(im,x,h,l,k)}
function frame(x,h,l,k,f=n,e=s){b(x+4,h+6,l,k,d);b(x,h,l,k,d);b(x+3,h+3,l-6,k-6,e);b(x+6,h+6,l-12,k-12,f)}
function btn(v,x,h,l,f=y){let hot=mx>=x&&mx<x+l&&my>=h&&my<h+50;buttonArt(v,x,h,l,f,v==='選牌'?3:hot?pressed?2:1:0)}
function logo(){b(0,0,1280,64,d);b(0,61,1280,3,s);b(30,25,34,25,t);b(35,29,24,4,d);b(39,12,16,18,w);b(43,18,9,3,n);txt('選前十日',78,30,28,w)}
let names='提出都更政策 公布青年住宅方案 發表政見白皮書 舉辦大型造勢 社群短影音宣傳 參加公開辯論 揭露食安危機 操弄對立議題 網軍帶風向 散播未查證消息 抹黑對手私生活 公開道歉與更正 召開澄清記者會 啟動事實查核'.split(' ')
let vals=[[3,0,2],[4,0,2],[3,0,3],[4,5,0],[3,5,0],[4,0,3],[5,10,1],[6,20,-6],[7,25,-8],[8,30,-10],[9,35,-12],[0,-40,3],[1,-30,2],[2,-15,5]]
let colors=['#266e70','#94611a','#a04346','#4d628c'],types=['政策','宣傳','攻擊','防禦']


function icon(j,x,h){
let grid=['0011100/0011100/0001000/0111110/0111110/1100011/1100011','0001000/0011001/1011011/1111111/1112111/1122211/0111110','0001000/0011100/1111111/0000000/1010101/1010101/1111111'][j]
grid.split('/').forEach((v,q)=>[...v].forEach((z,k)=>{if(+z)b(x+k*3,h+q*3,3,3,z==2?y:[colors[0],colors[2],'#536340'][j])}))}
function card(i,x,h,on=false,off=false){
let f=colors[i<3?0:i<6?1:i<11?2:3]
if(on)b(x-5,h-5,234,278,y)
frame(x,h,224,268,w,on?y:'#c6c5ba')
b(x+7,h+7,210,10,f);img(i,x+48,h+28,128,128)
mid(names[i],x+112,h+178,22,d);b(x+16,h+201,192,2,'#c3c2b7')
game.effect(i).forEach((v,j)=>{
    let u = x+14+j*68;
    icon(j,u,h+221);
    let value = (v>0?'+':'')+v+(j===1?'%':'');
    mid(
        value,
        u+44,h+232,19,
        !v?s:(j===1?v>0:v<0)?colors[2]:colors[0],
        true
    );
})
if(off){b(x,h,224,268,'#211c18aa');b(x+10,h+108,204,48,d);mid('停用',x+112,h+131,22,r)}
}

function oldpop(k){
main(true);b(0,0,1280,720,'#16120dc4')
if(k===1){
frame(262,118,756,484,n,y);b(270,126,740,58,d);mid('簽核提案',640,154,25,y)
card(1,324,218)
;['聲勢變化','炎上風險','民主品質'].forEach((label,i)=>{
let h=263+i*79;txt(label,608,h,23);txt(['+4','20 → 20','72 → 74'][i],947,h,26,i===1?w:t,'right',true);if(i<2)b(608,h+39,339,2,s)})
btn('重選',606,505,158,s);btn('確認',788,505,162);return}
let alt=k===3
frame(190,38,900,644,n,y);b(198,46,884,58,d);mid('回合結算',640,74,26,y)

function meter(x,h,label,pre,post,width,f,pct=false){
let delta=post-pre,u=pct?'%':'',accent=delta>0?y:p
txt(label,x,h,19,w);mid(post+u,x+width/2,h,19,w,true)
txt(delta?(delta>0?'+':'−')+Math.abs(delta):'持平',x+width,h,18,delta?accent:m,'right')
let start=Math.round(width*pre/100),stop=Math.round(width*post/100)
b(x,h+19,width,12,'#172923');b(x,h+19,Math.min(start,stop),12,f)
if(delta){b(x+Math.min(start,stop),h+19,Math.abs(stop-start),12,accent);b(x+start-1,h+15,2,20,w)}
}
for(let i=0;i<2;i++){
let x=228+432*i,id=i?(alt?7:3):1
img(i?'candidate_B':'candidate_A',x+130,108,128,160);if(!i)badge(x+166,236)
b(x,267,392,4,i?p:t)
img(id,x,287,80,80);txt(names[id],x+102,304,22)
txt(i?(alt?'聲勢 +6　炎上 +20　民主 −6':'聲勢 +4　炎上 +5'):'聲勢 +4　民主 +2',x+102,346,18,m)
meter(x,397,'聲勢',i?48:52,alt?50:i?48:52,392,i?p:t,false)
meter(x,467,'炎上',i?35:20,i?(alt?55:40):20,392,r)
}
b(639,126,2,378,s);meter(228,537,'民主品質',72,alt?68:74,824,t)
btn('下一天',526,588,228)
}
function draw(i){if(i===13)return oldpop(3);if(i<2)main(i===1);else if(i<6)popup(i-3);else if(i<10)end(i-6);else popup(0,i-9)}
const ink='#39392e',red='#a73c2e',br='#876048'
function wood(){
b(0,0,1280,720,'#674b3d')
for(let i=0;i<9;i++){let h=i*88;b(0,h,1280,5,'#42352e');b(0,h+5,1280,4,br);for(let j=0;j<32;j++)b((j*457+i*167)%1280,h+12+j*17%72,20+j*31%90,3,j%3?'#715242':'#594234')}
}
function paper(x,h,l,k){b(x+9,h+10,l,k,'#211c19ad');b(x-3,h-3,l+6,k+6,d);b(x,h,l,k,w);b(x,h+k-7,l,7,'#b7b5aa');for(let j=0;j<l-16;j+=12)b(x+j+6,h+5,6,3,'#c9c8bd')}
function stamp(v,x,h,f=red){c.save();c.translate(x,h);c.rotate(-.095);c.strokeStyle=f;c.lineWidth=4;c.strokeRect(-66,-24,132,48);c.lineWidth=1;c.strokeRect(-60,-18,120,36);mid(v,0,-2,23,f);c.restore()}
function main(on,next=false,first=false,level=1){
level=Math.min(4,Math.floor((100-game.democracy)/20));
wood();b(0,0,1280,330,'#626756')
for(let i=0;i<1280;i+=68){b(i,0,4,330,'#525849');b(i+4,0,3,330,'#797964')}
b(0,294,1280,26,'#39332c');b(0,320,1280,10,'#a47a52')
frame(22,20,300,238,ink,'#a49477');c.save();c.beginPath();c.rect(33,32,278,214);c.clip();c.filter='sepia(40%) brightness(84%)';cityView(level);c.restore()
b(33,82,278,8,ink);b(89,32,9,214,ink);b(246,32,9,214,ink);b(12,244,318,15,'#433d31')
for(let i=0;i<3;i++){b(28+i*5,269+i*15,182-i*10,14,d);b(32+i*5,270+i*15,173-i*10,9,i===1?'#ab7350':'#b5ad89')}
b(221,262,25,34,d);b(226,268,16,20,s);b(238,249,61,65,d);b(243,254,51,55,'#b8ad91');b(243,254,40,45,w);b(243,267,40,7,red)
frame(346,14,588,292,'#958973','#c1b99e');b(362,30,556,242,d);b(370,38,540,226,'#20332f')
for(let j=39;j<263;j+=5)b(370,j,540,1,'#33423a')
mid('聲勢',640,60,19,t)
for(let j=0;j<2;j++){let x=j?772:380,f=j?p:t;person(j,x,39,2,expression(j));if(!j)badge(x+36,172);let v=game.risk[j];txt('炎上',x+7,212,18,w);txt(v,x+120,212,20,r,'right',true);b(x+7,232,114,12,'#50635a');b(x+7,232,Math.round(1.14*v),12,r);mid(game.momentum[j],j?704:576,99,38,f,true)}
for(let j=0;j<2;j++){let x=516+j*126;b(x,128,122,18,s);b(x,128,Math.round(1.22*game.momentum[j]),18,j?p:t)}
 b(451,306,378,14,d)
paper(964,26,274,258);b(964,29,274,45,red);mid('競選日程',1101,51,21);for(let x of [992,1196]){b(x,14,13,28,d);b(x,14,6,24,m)}
mid(String(game.day).padStart(2,'0'),1057,170,94,ink,true);txt('/ 10 天',1126,188,27,ink)
txt('民主品質',516,211,19,w);txt(game.democracy,764,211,21,t,'right',true);b(516,232,248,12,'#50635a');b(516,232,Math.round(2.48*game.democracy),12,t)
b(40,370,958,3,'#a47a52')
btn(on?'確認':'選牌',1023,344,219,on?y:s)
;game.hand.forEach((i,j)=>card(i,40+j*244,420-(on&&i===game.selected?10:0),on&&i===game.selected,game.event===0&&i===8))
}
function popup(k,j=0){
if(k){oldpop(k);return}
main(false);b(0,0,1280,720,'#16120dbb');paper(224,48,832,612)
mid('市 民 日 報',640,114,54,ink);b(254,161,772,6,ink);b(254,171,772,2,ink)

let [title,photo,lines,effect]=[
['假帳號遭停權','event_03_suspended',["平台今晨停用大批假帳號。","昨晚還在洗版的競選貼文，","今天已不見蹤影。"],'「網軍帶風向」今日停用'],
['市售蔬果驗出農藥超標','event_01_food',["衛生局驗出蔬果農藥超標。","家長要求市府公布","學校午餐的食材來源。"],'「揭露食安危機」聲勢變化提升'],
['網傳民調圖表遭竄改','event_02_fact_check',["查核中心證實，網傳民調","調換了候選人的排名。","選民要求轉貼的團隊說明。"],'未查證消息等攻擊牌額外增加炎上風險'],
['選民厭倦口水戰','event_04_fatigue',["兩陣營連日互批。","今晚座談會上，市民只想","聽候選人談政見。"],'攻擊牌聲勢變化減半']
][j]
if(typeof dailyNews!=='undefined'&&dailyNews[game.day]&&dailyNews[game.day].event===j){title=dailyNews[game.day].title;lines=dailyNews[game.day].lines}
mid(title,640,213,38,ink)
c.save();c.filter='grayscale(90%) sepia(40%)';img(photo,256,278,416,234);c.restore()
lines.forEach((v,k)=>txt(v,694,350+k*44,22,ink))
b(254,545,772,3,ink);txt(effect,260,597,21,red);btn('繼續',824,570,194)

}
function end(i){
wood();paper(34,24,1212,667)
txt('市 民 日 報',68,76,37,ink);mid('開票結果',640,78,21,ink)
b(66,119,1148,6,ink);b(66,129,1148,2,ink)
c.save();c.filter='sepia(28%)';img(['end_01_ideal','end_02_hollow','end_03_dignity','end_04_divided'][i],66,150,640,360);c.restore()
c.save();c.translate(174,167);c.rotate(-.14);c.scale(1.72,1.72);b(-69,-26,138,52,'#efeee6ef');c.rotate(.095);stamp(i<2?'當　選':'落　選',0,0,i<2?'#216450':red);c.restore()
let x=740;txt(['理想的勝利','空洞的勝利','有尊嚴的失敗','兩敗俱傷'][i],x,191,48,ink)
b(x,239,468,3,ink);txt('得票率',x,280,22,ink)
for(let j=0;j<2;j++){let u=330+j*53,v=game.finalVotes[j];txt(j?'B':'A',x,u,25,ink);b(x+45,u-9,305,18,'#ccbf9e');b(x+45,u-9,Math.round(v*3.05),18,j?'#816b87':'#377670');txt(v+'%',1202,u,25,ink,'right',true)}
b(x,420,468,2,ink);txt('民主品質　'+(i%2?'低':'高'),x,467,22,ink);txt(game.democracy,1202,467,32,i%2?red:'#357058','right',true)
b(66,535,1148,3,ink);
let lines=[
['市民用選票支持了你的政見。','選後第一場市民會議，連走廊都站滿了人。'],
['你贏了選舉，競選時散布的謠言卻還在流傳。','就職那天，台下空了大半。'],
['你承認敗選，向對手伸出手。','新市長邀請你的團隊一起討論青年住宅方案。'],
['對手當選了，兩邊的支持者卻還在街頭爭吵。','選前撕裂的社區，至今沒能再開一次居民大會。']
][i]
lines.forEach((v,k)=>txt(v,68,581+41*k,19,ink));if(game.finalVotes[0]===50)txt('平票：依本版規則未當選',740,510,19,red)
btn('紀錄',804,580,120,s);btn('製作名單',944,580,120,s);btn('首頁',1084,580,120)
}
