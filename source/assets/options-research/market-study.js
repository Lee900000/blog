const $=id=>document.getElementById(id),K=100000,P=5000;
const n=x=>Math.round(Math.abs(x)).toLocaleString('en-US'),sg=x=>(x>=0.5?'+':x<=-0.5?'−':'')+n(x);
function N(x){const t=1/(1+0.2316419*Math.abs(x)),d=Math.exp(-x*x/2)/2.5066282746,p=d*t*(0.31938153+t*(-0.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));return x>0?1-p:p}
const d1=(s,k,t,v)=>(Math.log(s/k)+v*v*t/2)/(v*Math.sqrt(t));
function bs(s,k,t,v,call){if(t<=0)return Math.max(call?s-k:k-s,0);const a=d1(s,k,t,v),b=a-v*Math.sqrt(t);return call?s*N(a)-k*N(b):k*N(-b)-s*N(-a)}
function group(box,items,on){$(box).innerHTML=items.map((t,i)=>`<button data-i="${i}" aria-pressed="${i===0}">${t}</button>`).join('');$(box).onclick=e=>{const b=e.target.closest('button');if(!b)return;[...$(box).children].forEach(c=>c.setAttribute('aria-pressed',c===b));on(+b.dataset.i)}}

/* 四种玩法 */
let play=0;
const PLAYS=[['买 Call',true,false,'你付 5,000，得到“30 天后按 100,000 买 1 BTC”的权利。'],['买 Put',false,false,'你付 5,000，得到“30 天后按 100,000 卖 1 BTC”的权利。'],['卖 Call',true,true,'你收 5,000。对方要买时，你必须按 100,000 卖给他 1 BTC。'],['卖 Put',false,true,'你收 5,000。对方要卖时，你必须按 100,000 向他买 1 BTC。']];
function draw(){
 const [,call,sell,desc]=PLAYS[play],s=+$('px').value,v=Math.max(call?s-K:K-s,0),pnl=sell?P-v:v-P;
 $('pdesc').textContent=desc;$('pxv').textContent=n(s);
 $('pres').textContent=(pnl>0?'你赚 ':pnl<0?'你亏 ':'打平 ')+n(pnl);$('pres').className='big '+(pnl>0?'up':pnl<0?'down':'');
 const st=[sell?'开仓时先收到 5,000。':'开仓时先付出 5,000。'];
 if(v>0)st.push(`到期价 ${n(s)} ${call?'高于':'低于'} 100,000，这个权利有价值，会被行权。`,sell?`你要赔差价 ${n(v)}。`:`你拿到差价 ${n(v)}。`,sell?`5,000 − ${n(v)} ＝ ${sg(pnl)}`:`${n(v)} − 5,000 ＝ ${sg(pnl)}`);
 else st.push(`到期价 ${n(s)} ${call?'没有高于':'没有低于'} 100,000，行权没好处，权利作废。`,sell?'你什么都不用做，5,000 归你。':'5,000 拿不回来，但不会亏更多。');
 $('psteps').innerHTML=st.map(x=>`<li>${x}</li>`).join('');
}
group('pk',PLAYS.map(p=>p[0]),i=>{play=i;draw()});$('px').oninput=draw;draw();

/* T 型报价 */
const T=30/365,strikes=[90000,95000,100000,105000,110000];
$('tchain').innerHTML='<tr><th>Call 价格</th><th>行权价</th><th>Put 价格</th></tr>'+strikes.map(k=>`<tr><td><button data-k="${k}" data-c="1">${n(bs(K,k,T,.5,true))}</button></td><td><b>${n(k)}</b></td><td><button data-k="${k}" data-c="0">${n(bs(K,k,T,.5,false))}</button></td></tr>`).join('');
function pickq(k,call){
 [...$('tchain').querySelectorAll('button')].forEach(b=>b.setAttribute('aria-pressed',+b.dataset.k===k&&(b.dataset.c==='1')===call));
 const q=bs(K,k,T,.5,call),be=call?k+q:k-q,itm=call?K>k:K<k;
 $('pick').innerHTML=`<b>你选的是：30 天到期、行权价 ${n(k)} 的 ${call?'Call':'Put'}（${k===K?'平值':itm?'价内':'价外'}）</b><ul><li>报价 ${n(q)} 是按 <b>1 个 BTC</b> 算的。只买 0.01 BTC 就付约 ${n(q*0.01)}。</li><li>到期时 BTC 要${call?'涨到':'跌到'} <b>${n(be)}</b> 以${call?'上':'下'}，买方才开始赚钱。</li><li>${itm?'这张现在就有行权价值，所以比较贵。':k===K?'这张的价钱全部是时间价值。':'这张便宜，但需要价格走得远才有价值，到期归零的机会大。'}</li></ul>`;
}
$('tchain').onclick=e=>{const b=e.target.closest('button');if(b)pickq(+b.dataset.k,b.dataset.c==='1')};
pickq(105000,true);
$('decay').innerHTML+=[30,15,7,1,0].map(d=>`<td>${n(bs(K,K,d/365,.5,true))}</td>`).join('');

/* 普通期权 vs 事件合约 */
function cmp(){
 const s=+$('ex').value,v=Math.max(s-K,0),a=v-P,b=s>K?4000:s<K?-P:0;
 const put=(i,x,why)=>{$('ev'+i).textContent=(x>0?'赚 ':x<0?'亏 ':'打平 ')+(x?n(x):'');$('ev'+i).className='big '+(x>0?'up':x<0?'down':'');$('es'+i).textContent=why};
 $('exv').textContent=n(s);
 put(1,a,v?`差价 ${n(v)} − 权利金 5,000`:'权利作废，亏掉权利金');
 put(2,b,s>K?'猜对：拿回 9,000 − 本金 5,000':s<K?'猜错：本金归零':'价格持平：退回本金');
}
$('ex').oninput=cmp;cmp();

/* 对冲模拟 */
const mk=f=>Array.from({length:31},(_,i)=>Math.round(f(i)));
const PATHS=[
 ['风平浪静',mk(i=>i%30===0?100000:100000+(i%2?500:-500)),'价格几乎不动：期权到期作废。不对冲赚得最多，对冲和背靠背赚得少但稳定。'],
 ['慢慢上涨',mk(i=>100000+500*i+(i%30===0?0:i%2?400:-400)),'单边慢涨：不对冲开始亏；对冲通过逐步加买永续补回来。'],
 ['突然暴涨',mk(i=>i<15?100000:130000),'一夜跳涨 30%：对冲来不及调整，照样亏钱。只有背靠背不受影响。'],
 ['剧烈震荡',mk(i=>i%30===0?100000:100000+(i%2?3000:-3000)),'最后回到原点，不对冲反而全赚；每天追涨杀跌的对冲被反复磨损。'],
 ['一路下跌',mk(i=>100000-400*i),'下跌时卖出的 Call 作废。不对冲赚满；对冲的永续要在下跌中卖出，吃掉一部分收入。']];
const premium=bs(K,K,T,.55,true),market=bs(K,K,T,.5,true);
function hedge(path){
 let pos=0,pnl=0,fee=0;
 for(let i=0;i<30;i++){const s=path[i],delta=N(d1(s,K,(30-i)/365,.55));fee+=Math.abs(delta-pos)*s*0.0005;pos=delta;pnl+=pos*(path[i+1]-s)}
 fee+=pos*path[30]*0.0005;
 return {pnl,fee};
}
function show(i){
 const [,path,say]=PATHS[i],payoff=Math.max(path[30]-K,0),h=hedge(path);
 const rows=[['不对冲',premium-payoff,`收 ${n(premium)}，赔用户 ${n(payoff)}`],['永续 Delta 对冲',premium-payoff+h.pnl-h.fee,`对冲盈亏 ${sg(h.pnl)}，手续费 −${n(h.fee)}`],['背靠背转单',premium-market-30,`收 ${n(premium)}，外部买进付 ${n(market)}，费用 30`]];
 const max=Math.max(...rows.map(r=>Math.abs(r[1])));
 $('hres').innerHTML='<p class="sub">平台最终盈亏（蓝色赚、红色亏）</p>'+rows.map(r=>`<div class="res"><span>${r[0]}</span><span class="track"><i class="${r[1]>=0?'p':'m'}" style="width:${Math.abs(r[1])/max*50}%"></i></span><b>${sg(r[1])}</b><small>${r[2]}</small></div>`).join('');
 const lo=Math.min(85000,...path),hi=Math.max(115000,...path),y=v=>130-(v-lo)/(hi-lo)*115,x=j=>60+j*19;
 $('spark').innerHTML=`<line x1="60" x2="630" y1="${y(K)}" y2="${y(K)}" stroke="var(--sub)" stroke-dasharray="4 4"/><text x="54" y="${y(K)+4}" text-anchor="end">行权价</text><polyline fill="none" stroke="var(--acc)" stroke-width="2" points="${path.map((v,j)=>x(j)+','+y(v)).join(' ')}"/><text x="60" y="147">第 0 天 ${n(path[0])}</text><text x="630" y="147" text-anchor="end">第 30 天 ${n(path[30])}</text>`;
 $('hsay').textContent=say;
}
$('prem').textContent=n(premium);
group('paths',PATHS.map(p=>p[0]),show);show(0);
