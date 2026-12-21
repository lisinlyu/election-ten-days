// Pure game rules; usable in browser and Node.js tests.
class ElectionGame {
  constructor(random = Math.random) { 
    this.random=random; 
    this.day=1; 
    this.momentum=[50,50]; 
    this.trust=[50,50]; 
    this.finalVotes=null; 
    this.risk=[0,0]; 
    this.democracy=100; 
    this.history=[]; 
    this.startDay(); 
    }
  bound(v){return Math.max(0,Math.min(100,v));}
  crisisLevel(risk) {
    if(risk <= 0) {
        return {level:0, name:'無風險', momentum:0, trust:0};
    }

    if(risk <= 20) {
        return {level:1, name:'輕微爭議', momentum:3, trust:4};
    }

    if(risk <= 40) {
        return {level:2, name:'輿論批評', momentum:6, trust:8};
    }

    if(risk <= 60) {
        return {level:3, name:'網路炎上', momentum:9, trust:12};
    }

    if(risk <= 80) {
        return {level:4, name:'重大公關危機', momentum:12, trust:16};
    }

    return {level:5, name:'全面信任危機', momentum:15, trust:20};
  }
  draw(){
    const pool=Array.from({length:14},(_,i)=>i); 
    return Array.from({length:5},()=>pool.splice(Math.floor(this.random()*pool.length),1)[0]);
  }
  startDay(){
    const prev=this.event; 
    let e; 
    do{e=Math.floor(this.random()*4);}while(e===prev); 
    this.event=e; 
    this.hand=this.draw(); 
    this.enemyHand=this.draw(); 
    this.selected=null; 
    this.settled=false;
  }
  effect(id){
    let [support,risk,democracy]=ElectionGame.values[id]; 
    if(this.event===0&&id===8)return [0,0,0]; 
    if(this.event===1&&id===6)support*=2; 
    if(this.event===2&&id>=8&&id<=10)risk+=10; 
    if(this.event===3&&id>=6&&id<=10)support=Math.round(support/2); 
    return [support,risk,democracy];
  }
  enemyChoices(){
    return this.enemyHand.filter(i=>!(this.event===0&&i===8));
  }
  
// 評估單張卡牌的策略價值
evaluateCard(id, player = 1) {

    // 取得已套用每日事件的卡牌數值
    const [momentum, risk, democracy] = this.effect(id);
    const trust = this.trustEffect(id);

    // 目前候選人的數值
    const currentMomentum = this.momentum[player];
    const currentTrust = this.trust[player];
    const currentRisk = this.risk[player];

    // 計算出牌後、尚未炎上的數值
    const nextMomentum = this.bound(
        currentMomentum - 4 + momentum
    );

    const nextTrust = this.bound(
        currentTrust + trust
    );

    // 出牌後的炎上機率
    const chance = this.bound(currentRisk + risk);
    const probability = chance / 100;

    // 計算炎上等級
    const level = Math.ceil(chance / 20);

    // 分級炎上損失
    const momentumLoss = level * 3;
    const trustLoss = level * 4;

    // 炎上發生後的數值
    const crisisMomentum = this.bound(
        nextMomentum - momentumLoss
    );

    const crisisTrust = this.bound(
        nextTrust - trustLoss
    );

    // 基礎選舉分數收益
    const base =
        (nextMomentum - currentMomentum) * 0.6 +
        (nextTrust - currentTrust) * 0.3;

    // 炎上造成的預期損失
    const expectedLoss = probability * (
        (nextMomentum - crisisMomentum) * 0.6 +
        (nextTrust - crisisTrust) * 0.3
    );

    // 計算結算後的預期剩餘風險
    const normalRisk = this.bound(chance - 5);
    const crisisRisk = this.bound(chance - 20 - 5);

    const expectedRisk =
        (1 - probability) * normalRisk +
        probability * crisisRisk;

    // 剩餘選戰天數
    const remainingDays = 10 - this.day;

    // 長期風險成本
    const riskPenalty =
        expectedRisk * 0.05 * (remainingDays / 9);

    // 民主品質加分
    const democracyBonus = democracy * 0.05;

    // 最終策略分數
    const score =
        base - expectedLoss
        - riskPenalty + democracyBonus;

    return {
        id,
        base,
        chance,
        expectedLoss,
        expectedRisk,
        riskPenalty,
        democracyBonus,
        score
    };
}
// 將 AI 的合法手牌依照策略分數排序
rankEnemyCards() {
    return this.enemyChoices()
        .map(id => this.evaluateCard(id, 1))
        .sort((a, b) => b.score - a.score);
}
// API 失敗時，由本地策略演算法選牌
chooseEnemyCard() {

    const ranked = this.rankEnemyCards();

    return ranked[0]?.id ?? null;
}
  // enemyPick: card chosen by the AI opponent; if missing or invalid, fall back to a random valid card.
  settle(id, enemyPick = null) {

    // 防止重複結算或使用不存在的卡牌
    if(this.settled || !this.hand.includes(id)) {
        return null;
    }

    // 記錄結算前的數值
    const before = {
        momentum: [...this.momentum],
        trust: [...this.trust],
        risk: [...this.risk],
        democracy: this.democracy
    };

    // 決定對手使用的卡牌
    const choices = this.enemyChoices();

    const enemy = choices.includes(enemyPick)
    ? enemyPick
    : this.chooseEnemyCard();

    // 取得雙方卡牌效果
    const effects = [
        this.effect(id),
        this.effect(enemy)
    ];

    // 結算聲勢與選民信任
    for(let j = 0; j < 2; j++) {
        this.momentum[j] = this.bound(
            this.momentum[j] - 4 + effects[j][0]
        );

        this.trust[j] = this.bound(
            this.trust[j] + this.trustEffect([id,enemy][j])
        );
    }

    // 結算民主品質
    this.democracy = this.bound(
        this.democracy + effects[0][2] + effects[1][2]
    );

    // 記錄雙方是否發生炎上
    const crises = [false, false];

    // 記錄實際發生的危機資料
    const crisisDetails = [null, null];

    // 記錄本回合實際炎上機率
    const chances = [0, 0];

    // 分別判定玩家與對手的炎上
    for(let j = 0; j < 2; j++) {

        // 累積炎上風險
        this.risk[j] = this.bound(
            this.risk[j] + effects[j][1]
        );

        chances[j] = this.risk[j];

        // 判斷是否發生炎上
        if(this.random() < chances[j] / 100) {

            crises[j] = true;

            // 取得危機等級
            const crisis = this.crisisLevel(chances[j]);

            crisisDetails[j] = crisis;

            // 扣除對應等級的聲勢
            this.momentum[j] = this.bound(
                this.momentum[j] - crisis.momentum
            );

            // 扣除對應等級的選民信任
            this.trust[j] = this.bound(
                this.trust[j] - crisis.trust
            );

            // 危機爆發後釋放部分風險
            this.risk[j] = this.bound(
                this.risk[j] - 20
            );
        }

        // 每日炎上風險自然消退
        this.risk[j] = this.bound(
            this.risk[j] - ElectionGame.DECAY
        );
    }

    this.settled = true;

    // 儲存本回合結算資料
    const result = {
        day: this.day,
        event: this.event,
        id,
        enemy,
        effects,
        crises,
        crisisDetails,
        chances,
        before,
        momentum: [...this.momentum],
        trust: [...this.trust],
        risk: [...this.risk],
        democracy: this.democracy
    };

    this.history.push(result);

    // 第十天計算最終投票結果
    if(this.day === 10) {
        this.calculateVotes();
    }

    return result;
  }
  next(){if(!this.settled||this.day>=10)return false;this.day++;this.startDay();return true;}
  trustEffect(id){return this.event===0&&id===8?0:ElectionGame.trustValues[id];}
  calculateVotes() {
    if(this.finalVotes) return this.finalVotes;

    if(this.day !== 10 || !this.settled) return null;

    const scores = this.momentum.map(
        (v,j) => v * 0.6
               + this.trust[j] * 0.3
               + this.random() * 10
    );

    const total = scores[0] + scores[1];

    const a = total
        ? Math.round(scores[0] / total * 1000) / 10
        : 50;

    return this.finalVotes = [
        a,
        Math.round((100-a)*10)/10
    ];
    }
    ending(){
    const v = this.calculateVotes();
    return v
        ? (v[0]>v[1]?0:2)+(this.democracy>=75?0:1)
        : null;
    }
}
// 每日炎上風險自然消退
ElectionGame.DECAY = 5;


ElectionGame.values = [
    // 聲勢、炎上風險、民主品質

    // 政策牌
    [3, 0, 1],
    [4, 0, 1],
    [3, 0, 2],

    // 宣傳牌
    [9, 5, 0],
    [8, 5, 0],
    [5, 0, 2],

    // 攻擊牌（V3 強化版）
    [8, 10, 1],
    [16, 20, -8],
    [19, 25, -10],
    [23, 30, -13],
    [26, 35, -16],

    // 防禦牌
    [-2, -40, 2],
    [1, -30, 1],
    [2, -15, 3]
];

ElectionGame.trustValues=[5,6,7,2,1,5,3,-3,-4,-6,-8,5,4,6];
if(typeof module!=='undefined')module.exports=ElectionGame;
