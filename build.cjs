let fs=require('fs'),art=Object.fromEntries(fs.readdirSync('art').map(f=>[/^\d/.test(f)?parseInt(f)-1:f.slice(0,-4),'data:image/png;base64,'+fs.readFileSync('art/'+f).toString('base64')]))
for (const id of ['A','B']) {
 for (const pose of ['calm','smile','nervous','angry','sad']){
  const key=id+'_'+pose
  art[key]='data:image/png;base64,'+fs.readFileSync('sprites/'+key+'.png').toString('base64')
 }
 art['candidate_'+id]=art[id+'_calm']
}
for(let i=0;i<5;i++)art['window_'+i]='data:image/png;base64,'+fs.readFileSync('sprites/window_'+i+'.png').toString('base64');
let html=`<!doctype html><html lang=zh-Hant><meta charset=utf-8><title>選前十日 · V2.0</title><meta name=viewport content="width=device-width, initial-scale=1"><style>*{box-sizing:border-box}body{margin:0;background:#151c1b;color:#efeee6;font:16px sans-serif}nav{padding:12px 4px;display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap}button,select,a{border:1px solid #67736a;padding:9px 14px;background:#34443e;color:inherit;font:bold 16px sans-serif;text-decoration:none;cursor:pointer}button:hover,a:hover{background:#567364}button:active{transform:translateY(2px)}button:disabled{opacity:.45}#prev,#next{background:#ecc16e;color:#222}canvas{display:block;width:min(100vw,1280px,calc((100vh - 84px)*1.77778));margin:auto;cursor:pointer}#pos{min-width:58px;text-align:center}@media(max-width:740px){nav{gap:4px}button,select,a{font-size:13px;padding:7px}canvas{width:100%}#pos{display:none}}
/* 遊戲說明按鈕 */
#helpBtn {
    position: absolute;
    right: 16px;
    top: 12px;
    color: #ecc16e;
    border: 1px solid #b89b65;
    background: #34443e;
    border-radius: 4px;
}

/* 遊戲說明視窗 */
#helpDialog {
    width: min(680px, 92vw);
    max-height: 85vh;
    overflow-y: auto;
    padding: 28px 32px;
    background: #34443e;
    color: #efeee6;
    border: 2px solid #b89b65;
    border-radius: 8px;
    line-height: 1.8;
}

/* 背景遮罩 */
#helpDialog::backdrop {
    background: rgba(0, 0, 0, 0.75);
}

/* 主標題 */
#helpDialog h1 {
    text-align: center;
    color: #ecc16e;
    font-size: 28px;
    margin-top: 0;
    padding-bottom: 12px;
    border-bottom: 1px solid #b89b65;
}

/* 各區段標題 */
#helpDialog h2 {
    font-size: 19px;
    color: #ecc16e;
    margin-top: 24px;
    margin-bottom: 8px;
}

#helpDialog p {
    font-size: 16px;
    margin: 6px 0;
}

/* 卡牌類型顏色 */
#helpDialog .policy {
    color: #82b6dc;
}

#helpDialog .publicity {
    color: #ecc16e;
}

#helpDialog .attack {
    color: #ef9180;
}

#helpDialog .defense {
    color: #92cbb0;
}

/* 炎上分級表格 */
#helpDialog table {
    width: 100%;
    border-collapse: collapse;
    font-size: 14px;
}

#helpDialog th,
#helpDialog td {
    padding: 8px;
    border-bottom: 1px solid #67736a;
    text-align: center;
}

#helpDialog th {
    color: #ecc16e;
    background: #283a34;
}

/* 遊戲標語 */
#helpDialog .helpSlogan {
    color: #ecc16e;
    text-align: center;
    margin: 24px 0;
}

/* 返回遊戲按鈕 */
#closeHelp {
    display: block;
    width: 100%;
    background: #ecc16e;
    color: #283a34;
    border: none;
    padding: 12px;
    font-size: 18px;
    cursor: pointer;
}

#closeHelp:hover {
    background: #f4d69a;
}

/* 小螢幕版面 */
@media (max-width: 740px) {
    #helpBtn {
        position: static;
    }

    #helpDialog {
        padding: 20px;
    }
}
</style><nav><span id=pos>載入中</span><button id=restart>重新開始</button><button id=pause>暫停</button><button id="helpBtn">遊戲說明</button></nav><canvas width=1280 height=720></canvas>
<dialog id="helpDialog">

    <h1>遊戲說明</h1>

    <h2>01｜遊戲目標</h2>
    <p>
        在選前十天制定競選策略，
        爭取選民認同，同時維護民主品質。
    </p>

    <h2>02｜每日行動</h2>
    <p>
        閱讀新聞 → 選擇卡牌 →
        簽核提案 → 回合結算。
        每天從五張手牌中選擇一張使用。
    </p>

    <h2>03｜卡牌類型</h2>

    <p><strong class="policy">政策牌</strong>
        ：累積長期選民信任。</p>

    <p><strong class="publicity">宣傳牌</strong>
        ：提升競選聲勢。</p>

    <p><strong class="attack">攻擊牌</strong>
        ：快速提升聲勢，但風險較高。</p>

    <p><strong class="defense">防禦牌</strong>
        ：降低炎上風險、修復信任。</p>

    <h2>04｜核心數值</h2>

    <p>聲勢：代表競選曝光及討論熱度，
        每日自然下降 4 點。</p>

    <p>炎上風險：代表發生危機的機率，
        風險會累積，每日自然下降 5 個百分點。</p>

    <p>民主品質：由雙方競選行為共同影響，
        並決定最終結局。</p>

    <p>選民信任：隱藏數值，
        影響最終投票結果。</p>

    <h2>05｜分級炎上</h2>

    <p>炎上風險越高，可能發生的危機越嚴重。
        只有實際觸發炎上時，才會受到懲罰。</p>

    <table>
        <tr>
            <th>炎上機率</th>
            <th>危機等級</th>
            <th>聲勢懲罰</th>
        </tr>
        <tr>
            <td>1～20%</td>
            <td>輕微爭議</td>
            <td>−3</td>
        </tr>
        <tr>
            <td>21～40%</td>
            <td>輿論批評</td>
            <td>−6</td>
        </tr>
        <tr>
            <td>41～60%</td>
            <td>網路炎上</td>
            <td>−9</td>
        </tr>
        <tr>
            <td>61～80%</td>
            <td>重大公關危機</td>
            <td>−12</td>
        </tr>
        <tr>
            <td>81～100%</td>
            <td>全面信任危機</td>
            <td>−15</td>
        </tr>
    </table>

    <h2>06｜最終投票</h2>

    <p>競選聲勢：60%</p>
    <p>選民信任：30%</p>
    <p>隨機因素：10%</p>

    <p>聲勢較高不代表一定能贏得選舉。
        最終民主品質是否達到 60 點，
        也將影響遊戲結局。</p>

    <p class="helpSlogan">
        贏得聲量，不一定能贏得選票。<br>
        贏得選舉，也不一定代表贏得民主。
    </p>

    <button id="closeHelp">返回遊戲</button>

</dialog>
<script>let art=${JSON.stringify(art)};
${['game','layout','scene','extra','audio','news','viewer'].map(n=>fs.readFileSync(n+'.js','utf8')).join('\n;\n')}</script></html>`
fs.writeFileSync('index.html',html)
