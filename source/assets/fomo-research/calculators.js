(() => {
  const article = document.querySelector('.fomo-research');
  if (!article) return;

  const $=id=>article.querySelector(`#${id}`);
  const usd=v=>(v<0?'-$':'$')+Math.abs(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
  const ROUTES={low:'Solana 最低费率路由',other:'Solana 其他路由',chain:'其他链',major:'部分主流币',perp:'永续合约'};
  let route='low';
  // 滑杆用对数刻度：$1 到 $10,000
  const toAmt=s=>{const v=Math.pow(10,s/250);return v<10?Math.round(v):v<1000?Math.round(v/5)*5:Math.round(v/50)*50};
  const toPos=a=>Math.round(Math.log10(a)*250);

  function fee(a,ref){
    const r=ref?0.0045:0.005;
    if(route==='major'||route==='perp')return a*0.0005;
    if(route==='chain')return a*r;
    if(route==='other')return Math.max(0.95,a*r);
    if(a<5)return 0.10;
    if(a<47.5)return a*0.02;
    if(a<190)return 0.95;
    return a*r;
  }
  function caveatText(a,ref,cre){
    const t=[];
    if(route==='perp'){return '永续合约：金额指含杠杆的仓位大小，fomo 收 0.05%，另加协议费（此处未计）。邀请与创作者分成是否适用，查到的两篇文件没有写，所以不拆。'}
    if(route==='chain')t.push('其他链另加网络费。');
    if(route==='major')t.push('0.05% 的主流币不打邀请折扣。');
    if(route==='low'&&a>=5&&a<47.5&&ref)t.push('这一段收 2%，邀请折扣是否适用官方未写明，此处按不打折。');
    if(route==='low'&&(a<5||(a>=47.5&&a<190))&&ref)t.push('小额固定费用不打邀请折扣。');
    if(ref)t.push('A 的 25% 按你实付费用计算（官方未写明基数）。');
    if(cre)t.push('创作者奖励比例未公开，斜纹部分是 B 与 fomo 合计，切法不明。');
    return t.join(' ');
  }
  function node(x,y,w,title,sub,color,dash){
    return `<rect x="${x}" y="${y}" width="${w}" height="64" rx="8" style="fill:none;stroke:${color};stroke-width:2"${dash?' stroke-dasharray="6 4"':''}/>
    <text x="${x+w/2}" y="${y+27}" text-anchor="middle" font-size="16" font-weight="700">${title}</text>
    <text x="${x+w/2}" y="${y+49}" text-anchor="middle" font-size="13">${sub}</text>`;
  }
  const arrow=(d,c,dash)=>`<path d="${d}" style="fill:none;stroke:${c};stroke-width:3"${dash?' stroke-dasharray="6 4"':''}/>`;

  function render(){
    const a=toAmt(+$('amt').value);
    const perp=route==='perp';
    const ref=$('hasRef').checked, cre=$('hasCre').checked;
    $('same').disabled=!(ref&&cre);
    const same=ref&&cre&&$('same').checked;
    const f=fee(a,ref&&!perp);
    const share=ref&&!perp?f*0.25:0, rest=f-share;
    const showCre=cre&&!perp;
    $('amtOut').textContent='$'+a.toLocaleString('en-US');
    $('feeOut').textContent=`${usd(f)}（占 ${(f/a*100).toFixed(2)}%）`;
    $('beOut').textContent=(2*f/a*100).toFixed(2)+'%';
    $('caveat').textContent=caveatText(a,ref,cre);

    const restName=showCre?(same?'fomo＋A 的创作者奖励':'fomo＋B'):'fomo';
    const restSub=showCre?`合计 ${usd(rest)}`:`留下 ${usd(rest)}`;
    let s=node(10,93,150,'你',`付 ${usd(f)}`,'var(--ink)')+node(275,93,150,'手续费',usd(f),'var(--ink)')+arrow('M160 125H275','var(--ink)');
    s+=arrow('M425 125H520','var(--fomo)')+node(520,93,170,'fomo',restSub,'var(--fomo)');
    if(share>0){s+=arrow('M350 93V42H520','var(--ref)')+node(520,10,170,same?'A（也是 B）':'邀请人 A',`邀请分成 ${usd(share)}`,'var(--ref)')}
    if(showCre){
      if(same&&share>0){s+=arrow('M575 93V74','var(--cre)',true)+`<text x="590" y="88" font-size="12">＋创作者奖励（未公开）</text>`}
      else{s+=arrow('M350 157V208H520','var(--cre)',true)+node(520,176,170,'发帖者 B','奖励比例未公开','var(--cre)',true)}
    }
    $('flow').innerHTML=s;

    const parts=[];
    if(share>0)parts.push([share,'background:var(--ref)',`邀请人 A ${usd(share)}（25%）`,'var(--ref)']);
    parts.push([rest,showCre?'':'background:var(--fomo)',`${restName} ${usd(rest)}（${Math.round(rest/f*100)}%）`,'var(--fomo)']);
    $('bar').innerHTML=parts.map(p=>`<div style="flex:${p[0]};${p[1]}" class="${p[1]?'':'hatch'}" title="${p[2]}"></div>`).join('');
    $('key').innerHTML=parts.map(p=>`<span><i class="${p[1]?'':'hatch'}" style="${p[1]}"></i>${p[2]}</span>`).join('');

    const c=+$('chg').value/100, sell=a*(1+c);
    const f2=fee(sell,ref&&!perp);
    const pnl=sell-a-f-f2;
    $('chgOut').textContent=(c>0?'+':'')+Math.round(c*100)+'%';
    $('vFomo').textContent=perp?'文件未写明':ref?usd((f+f2)*0.25):'没有邀请人';
    $('vCex').textContent=usd(Math.max(0,pnl)*0.10);
    $('vMe').innerHTML=`<b style="color:${pnl<0?'var(--bad)':'var(--cre)'}">${usd(pnl)}</b>（已扣两次手续费${perp?'；杠杆仓位未计协议费与资金费':''}）`;
  }
  $('presets').innerHTML=[10,100,1000,5000].map(v=>`<button type="button" data-a="${v}">$${v.toLocaleString('en-US')}</button>`).join('');
  $('presets').onclick=e=>{const a=e.target.dataset.a;if(a){$('amt').value=toPos(+a);render()}};
  $('routes').innerHTML=Object.entries(ROUTES).map(([k,v])=>`<button type="button" data-r="${k}" aria-pressed="${k===route}">${v}</button>`).join('');
  $('routes').onclick=e=>{const k=e.target.dataset.r;if(!k)return;route=k;[...$('routes').children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.r===k));render()};
  function biz(){
    const n=+$('fol').value,e=+$('each').value,keep=route;route='low';const f=fee(e,false);route=keep;
    $('folOut').textContent=n.toLocaleString('en-US')+' 人';$('eachOut').textContent='$'+e.toLocaleString('en-US');
    $('vol').textContent=usd(n*e*2);$('rev').textContent=usd(n*f*2);
  }
  ['fol','each'].forEach(i=>$(i).addEventListener('input',biz));biz();
  ['amt','chg','hasRef','hasCre','same'].forEach(i=>$(i).addEventListener('input',render));
  $('amt').value=toPos(1000);
  render();
})();
