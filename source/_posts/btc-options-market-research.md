---
title: 期权到底怎么玩，各交易所差在哪，没做市商怎么办
description: 用一笔 BTC 期权算清四种仓位的到期盈亏，再对比交易所合约规格、做市和外部对冲。
date: 2026-12-10 19:00:00
categories:
  - - 币圈相关
tags:
  - 期权
  - 衍生品
  - 产品调研
comments: false
permalink: archives/1ef5d03f.html
---

{% raw %}
<link rel="stylesheet" href="/assets/options-research/market-study.css">
<div id="options-market-study">
<p class="sub">只看数字货币交易所。资料核实日 2026-12-10。价格、权利金、行情路径都是为了讲解而假设的，不是任何平台的报价。</p>
<!-- more -->
<nav><a href="#one">一句话</a><a href="#play">四种玩法</a><a href="#chain">下单界面</a><a href="#time">为什么看对还亏</a><a href="#diff">交易所差异</a><a href="#event">和二元期权的区别</a><a href="#mm">没有做市商</a><a href="#hedge">对冲模拟</a><a href="#build">怎么开通</a><a href="#src">来源</a></nav>

<h2 id="one">一句话：期权就是“付订金，锁价格”</h2>
<div class="card">
<p>BTC 现在 100,000。你付 <b>5,000</b> 订金，换到一个权利：<b>30 天后可以用 100,000 买 1 个 BTC</b>。</p>
<div class="grid">
<div><h3>30 天后涨到 120,000</h3>用 100,000 买进，值 120,000，差 20,000。扣掉订金，<b class="up">净赚 15,000</b>。</div>
<div><h3>30 天后跌到 70,000</h3>没人会花 100,000 买 70,000 的东西，权利作废。<b class="down">只亏订金 5,000</b>。</div>
</div>
<p class="sub">订金叫<b>权利金</b>，约好的 100,000 叫<b>行权价</b>，30 天后那天叫<b>到期日</b>。实际不用真的买币，交易所直接把差价打给你。</p>
</div>

<h2 id="play">四种基本玩法</h2>
<p>只有两种权利（<b>Call</b>＝将来买、<b>Put</b>＝将来卖），每种你可以当<b>买方</b>（付钱拿权利）或<b>卖方</b>（收钱担义务）。2 × 2 就是四种。选一个，拖动到期价格：</p>
<div class="card">
<div class="btns" id="pk"></div>
<p id="pdesc"></p>
<label for="px">到期时 BTC 价格：<b id="pxv"></b></label>
<input type="range" id="px" min="70000" max="130000" step="1000" value="112000">
<div class="big" id="pres" aria-live="polite"></div>
<ol class="steps" id="psteps"></ol>
</div>
<div class="card scroll"><table>
<tr><th>玩法</th><th>你认为</th><th>先付还是先收</th><th>最多赚</th><th>最多亏</th></tr>
<tr><td><b>买 Call</b></td><td>会大涨</td><td>付 5,000</td><td>没有上限</td><td>5,000</td></tr>
<tr><td><b>买 Put</b></td><td>会大跌</td><td>付 5,000</td><td>很大（价格跌到 0 为止）</td><td>5,000</td></tr>
<tr><td><b>卖 Call</b></td><td>不会大涨</td><td>收 5,000</td><td>5,000</td><td class="down">没有上限</td></tr>
<tr><td><b>卖 Put</b></td><td>不会大跌</td><td>收 5,000</td><td>5,000</td><td class="down">很大</td></tr>
</table></div>
<p>记法：<b>买方像买彩票或买保险</b>，小钱、亏得有底；<b>卖方像开保险公司</b>，常常小赚，偶尔大赔。</p>
<h3>普通用户最常见的三种实战用法</h3>
<div class="grid">
<div class="card"><h3>持币收租（备兑 Call）</h3>手上有 1 BTC，卖一张行权价 110,000 的 Call 收钱。没涨过 110,000，币和钱都是你的；涨过了，等于在 110,000 把币卖掉。</div>
<div class="card"><h3>给持币买保险（保护性 Put）</h3>手上有 BTC 怕暴跌，买一张行权价 90,000 的 Put。跌到 60,000，你仍能按 90,000 卖。</div>
<div class="card"><h3>双币投资</h3>交易所包装成“理财”的期权。“低买”：存 USDT 拿收益，到期价格跌到目标价以下就按目标价买成 BTC，等于你卖了 Put。申购后不能取消<sup><a href="#r6">6</a></sup>。</div>
</div>

<h2 id="chain">打开交易所看到的那张大表怎么读</h2>
<p>中间一列是行权价，左边是 Call 的价格，右边是 Put 的价格（这叫 T 型报价）。下表是 30 天到期、现价 100,000 的假设报价，<b>点任意一个价格</b>看它是什么意思。</p>
<div class="card scroll"><table class="chain" style="min-width:320px" id="tchain"></table></div>
<div class="card" id="pick" aria-live="polite"></div>

<h2 id="time">为什么方向看对了，还是亏钱</h2>
<p>权利金里有一部分是“时间”。还剩的天数越少，翻盘机会越少，期权就越不值钱。买一张行权价 100,000 的 Call，价格<b>一直停在 100,000</b>：</p>
<div class="card scroll"><table style="min-width:420px"><tr><th>剩余天数</th><th>30 天</th><th>15 天</th><th>7 天</th><th>1 天</th><th>到期</th></tr><tr id="decay"><td>这张 Call 还值</td></tr></table></div>
<p>所以即使最后涨到 103,000，你付的是 5,714，到期只拿回 3,000，仍然亏 2,714。<b>期权买方要同时赌对方向、幅度和时间。</b></p>

<h2 id="diff">各交易所差在哪</h2>
<div class="note"><b>最容易踩的坑：同样下“1 张”，大小差 100 倍。</b>Binance、Deribit 一张对应 1 BTC，OKX、Gate 一张是 0.01 BTC<sup><a href="#r1">1</a>,<a href="#r2">2</a>,<a href="#r5">5</a>,<a href="#r7">7</a>,<a href="#r9">9</a></sup>。</div>
<p class="sub">表格可左右滑动。“未查到”是这次没查到，不代表没有。OKX 简易版的帮助文章写明首期标的是代币化股票，而交易页已列出 BTC、ETH<sup><a href="#r23">23</a></sup>，开放情况请以账户内为准。</p>
<div class="card scroll" style="padding:0" tabindex="0"><table class="diff">
<tr><th>项目</th><th>Binance</th><th>OKX 标准版</th><th>OKX 简易版</th><th>Bybit</th><th>Gate</th><th>Deribit</th></tr>
<tr><th>标的</th><td>BTC、ETH 等，另有黄金、白银<sup><a href="#r3">3</a></sup></td><td>BTC、ETH；线性版另有 SOL、黄金<sup><a href="#r2">2</a></sup></td><td>BTC、ETH<sup><a href="#r5">5</a></sup></td><td>BTC、ETH、SOL、XRP、DOGE、XAUT 等<sup><a href="#r8">8</a></sup></td><td>BTC、ETH、SOL 等<sup><a href="#r9">9</a></sup></td><td>BTC、ETH 等<sup><a href="#r7">7</a></sup></td></tr>
<tr><th>用什么付钱和结算</th><td>USDT</td><td>币本位（BTC／ETH），或美元稳定币线性版</td><td>USDT（卖方到期实物交割）</td><td>USDT</td><td>USDT</td><td>BTC／ETH，或 USDC 版</td></tr>
<tr><th>一张多大／最小下单</th><td>1 BTC／0.01 张<sup><a href="#r1">1</a></sup></td><td>0.01 BTC</td><td>0.01 BTC／1 张</td><td>最小 0.01 BTC<sup><a href="#r10">10</a></sup></td><td>0.01 BTC／1 张<sup><a href="#r9">9</a></sup></td><td>1 BTC／0.1 张（USDC 版 0.01）<sup><a href="#r7">7</a></sup></td></tr>
<tr><th>到期结算价</th><td>到期前 30 分钟指数均价<sup><a href="#r4">4</a></sup></td><td>08:00 UTC，前 30 分钟指数均价</td><td>16:00（UTC+8）到期</td><td>08:00 UTC 行权<sup><a href="#r10">10</a></sup></td><td>16:00（UTC+8）到期<sup><a href="#r11">11</a></sup></td><td>08:00 UTC，前 30 分钟指数均价<sup><a href="#r12">12</a></sup></td></tr>
<tr><th><b>散户能不能卖</b></th><td>要申请：VIP1 以上，或账户资产 ≥10 万 USDT<sup><a href="#r13">13</a></sup></td><td>可以，要押保证金</td><td>只能足额抵押卖（持币卖 Call、全额 USDT 卖 Put）</td><td>未查到</td><td>可以，按公式收保证金<sup><a href="#r14">14</a></sup></td><td>可以，要押保证金</td></tr>
<tr><th>费用（散户档）</th><td>交易 0.03%，行权 0.015%<sup><a href="#r15">15</a>,<a href="#r1">1</a></sup></td><td>按费率收，上限权利金 7%<sup><a href="#r16">16</a></sup></td><td>询价一口价，不另收手续费<sup><a href="#r23">23</a></sup></td><td>挂单 0.02%、吃单 0.03%，交割 0.015%<sup><a href="#r10">10</a></sup></td><td>行权费有上限；日期权免<sup><a href="#r17">17</a></sup></td><td>未查到</td></tr>
<tr><th>特色</th><td>大单可向场外柜台询价（RFQ）<sup><a href="#r18">18</a></sup></td><td>合约小，门槛低</td><td>询价成交，卖方不强平<sup><a href="#r23">23</a></sup>；<a href="okx.html">页面拆解</a></td><td>可选标的多</td><td>和现货、合约共用统一账户</td><td>期权为主业；大宗询价 Block RFQ<sup><a href="#r19">19</a></sup></td></tr>
</table></div>
<div class="grid">
<div class="card"><h3>U 本位 和 币本位</h3>U 本位：付 5,000 USDT，赚了拿 USDT。币本位：付 0.05 BTC，赚了拿 BTC，所以币价下跌时手里的收益也跟着缩水。新手先用 U 本位。</div>
<div class="card"><h3>三类产品</h3><b>标准期权</b>（订单簿，能买能卖）、<b>简易版</b>（限制卖法）、<b>理财包装</b>（双币投资，用户看不到期权）。越往后越好懂，用户能看到的定价信息也越少。</div>
</div>

<h2 id="event">期权是不是二元期权？不是，二元的那个叫“事件合约”</h2>
<p>各家“期权”栏目里的是<b>普通期权</b>：价格走得越远，买方拿得越多。<b>事件合约</b>只看对错：猜对拿固定金额，涨 1 元和涨 2 万元一样；猜错本金没了。这种“全有或全无”的结构就是<b>二元期权</b>。</p>
<div class="card">
<label for="ex">两边都投 5,000 看涨（约定价 100,000）。到期时 BTC 价格：<b id="exv"></b></label>
<input type="range" id="ex" min="90000" max="130000" step="500" value="101000">
<div class="grid" aria-live="polite">
<div><h3>普通期权（买 Call）</h3><div class="big" id="ev1"></div><p class="sub" id="es1"></p></div>
<div><h3>事件合约（猜涨）</h3><div class="big" id="ev2"></div><p class="sub" id="es2"></p></div>
</div>
<p class="sub">假设数字：事件合约猜对共拿回 9,000（净赚 4,000）。两边按同一到期时间比较，只为看出损益形状；实际事件合约的期限短得多。</p>
</div>
<div class="card scroll"><table>
<tr><th>项目</th><th>Binance 事件合约<sup><a href="#r20">20</a></sup></th><th>OKX 事件合约<sup><a href="#r21">21</a></sup></th></tr>
<tr><td>价格谁定</td><td>平台按波动和风险定赔率，下单时锁定</td><td>用户在订单簿上买卖“涨／跌”份额，价格随市场看法变动</td></tr>
<tr><td>猜对／猜错</td><td>拿下单时锁定的金额／本金全亏（价格刚好持平则退回本金）</td><td>每份兑 1 USDT（扣结算费）／归零</td></tr>
<tr><td>到期前能卖吗</td><td><b>不能</b></td><td><b>能</b></td></tr>
<tr><td>期限</td><td>10 分钟、30 分钟、1 小时、1 天</td><td>最短见到 5 分钟</td></tr>
<tr><td>例子</td><td>最少投 5 USDT</td><td>0.40 买 100 份，花 40 USDT；猜对拿回 100 USDT（扣结算费），或中途按市价卖出</td></tr>
</table></div>
<div class="grid">
<div class="card"><h3>赔率决定胜负</h3>按上面的假设（投 5,000，猜对拿回 9,000），长期胜率要超过 5,000 ÷ 9,000 ≈ <b>55.6%</b> 才不亏。</div>
<div class="card"><h3>性质判断 <span class="tag">推论</span></h3>Binance 这种本质上就是二元期权（它自己不这么叫）。OKX 这种更像<b>预测市场</b>：赔付同样全有或全无，但价格由买卖双方撮合出来。</div>
</div>
<div class="note"><b>上线前先过法务。</b>二元期权在一些地区禁止卖给散户，例如英国金融监管机构 FCA 已永久禁售<sup><a href="#r22">22</a></sup>。事件合约在各地怎么定性，要逐个市场确认。<span class="tag">推论</span></div>
<p class="sub">Bybit、Gate、Bitget 等有没有类似产品，这次没查到，不代表没有。</p>

<h2 id="mm">交易所开期权，没有做市商怎么对冲</h2>
<p>先把两个问题分开：</p>
<div class="grid">
<div class="card"><h3>问题一：没人报价</h3>一个币有几十个行权价 × 好几个到期日 × Call／Put，几百个合约。没人持续挂单，用户打开就是一片空白。</div>
<div class="card"><h3>问题二：谁接风险</h3>用户买 Call 时必须有人卖。如果平台自己卖，价格暴涨就是平台赔钱。</div>
</div>
<p><b>没有外部做市商，只剩两条路：平台自己当做市商，或把单子原样转给别人。</b></p>
<div class="card scroll"><table>
<tr><th>方案</th><th>做法</th><th>平台承担的风险</th><th>适合</th></tr>
<tr><td><b>A 只撮合</b></td><td>开订单簿，等用户互相挂单</td><td>几乎无市场风险，但大概率没有成交</td><td>不建议单独用</td></tr>
<tr><td><b>B 背靠背转单</b></td><td>用户买一张，平台同时在大交易所买进同一张</td><td>价格风险基本抵消，剩对手方与执行风险</td><td>起步首选 <span class="tag">推论</span></td></tr>
<tr><td><b>C 自营＋Delta 对冲</b></td><td>平台自己报价卖，用永续或现货对冲</td><td>跳空、波动率风险仍在</td><td>有量化定价团队后</td></tr>
<tr><td><b>D 理财包装</b></td><td>只卖双币投资，固定到期日，攒起来批量对冲</td><td>报价与对冲之间的时间差</td><td>最容易上线</td></tr>
</table></div>
<h3>B 方案怎么走（假设数字）</h3>
<div class="card">
<div class="flow"><span>大交易所上这张 Call 卖 5,000</span>→<span>平台向用户报 5,300</span>→<span>用户下单</span>→<span>平台立刻在大交易所买进同一张</span>→<span>到期：大交易所赔平台多少，平台就赔用户多少</span></div>
<p>平台赚 300 的加价（再扣外部手续费）。还要防这几件事：</p>
<ul>
<li><b>先对冲成功再给用户成交</b>，否则价格一跳就吃亏。</li>
<li>两边合约要一致：到期时间、结算价算法、指数成分。</li>
<li>外部交易所宕机、限仓、冻结账户，要有第二家备用和下单上限。</li>
<li>只开放<b>用户买、用户平</b>；开放用户卖，就要自己做卖方保证金和强平。</li>
<li>大单可走询价（RFQ）：向做市柜台要一口价<sup><a href="#r18">18</a>,<a href="#r19">19</a></sup>。这其实是“按单借用别人的做市商”。</li>
</ul>
</div>

<h2 id="hedge">对冲模拟：平台卖出一张 Call 之后</h2>
<p>平台收用户 <b id="prem"></b>，卖出 1 张 30 天、行权价 100,000 的 Call。选一种行情：</p>
<div class="card">
<div class="btns" id="paths"></div>
<svg id="spark" viewBox="0 0 640 150" role="img" aria-label="30 天价格走势"></svg>
<div id="hres" aria-live="polite"></div>
<p id="hsay" class="sub"></p>
</div>
<details class="card"><summary>什么是 Delta 对冲，模拟怎么算的</summary>
<p><b>Delta</b>：币价涨 1 元，这张期权涨几元。Delta 0.5 表示平台要先买 0.5 BTC 永续，币价小幅上涨时，永续赚的钱大致抵掉期权赔的钱。价格一变 Delta 也变（涨了要加买、跌了要卖掉），所以要不断调整，结果往往是<b>追涨杀跌</b>，震荡越大磨损越多。</p>
<p class="sub">假设：用户价按波动率 55% 定价，外部市场价按 50%（Black-Scholes 公式，利率 0）；对冲每天调一次，永续手续费 0.05%，不计资金费；背靠背另扣外部费用 30。真实系统调整频率更高，结果会不同。</p></details>
<div class="note"><b>永续只能对冲方向（Delta）。</b>跳空造成的损失（Gamma）和市场预期波动变大造成的损失（Vega），只能靠<b>再买别的期权</b>来抵消。所以没有做市商又没有定价团队时，背靠背比自己对冲稳妥。<span class="tag">推论</span></div>

<h2 id="build">要开通期权，平台得先备好什么 <span class="tag">推论</span></h2>
<div class="card scroll"><table>
<tr><th>模块</th><th>做什么</th><th>背靠背阶段</th><th>自营阶段</th></tr>
<tr><td>指数价与结算价</td><td>到期按均价结算，防操纵</td><td>必须</td><td>必须</td></tr>
<tr><td>报价来源</td><td>每个合约的买卖价</td><td>接外部行情加价</td><td>自建定价与波动率曲面</td></tr>
<tr><td>到期自动行权</td><td>到点批量结算、记账、对账</td><td>必须</td><td>必须</td></tr>
<tr><td>对冲引擎</td><td>下对冲单、处理失败与部分成交</td><td>原样转单</td><td>按净 Delta／Vega 动态对冲</td></tr>
<tr><td>风险限额</td><td>单用户、单到期日、总敞口上限，超了停止报价</td><td>必须</td><td>必须</td></tr>
<tr><td>卖方保证金与强平</td><td>防用户穿仓</td><td>不开卖方可省</td><td>开卖方就必须</td></tr>
<tr><td>用户教育</td><td>风险测验、到期提醒、损益图</td><td>必须</td><td>必须</td></tr>
</table></div>
<div class="grid">
<div class="card"><h3>第一步</h3>双币投资。固定期限、固定目标价，背后背靠背对冲。先验证有没有人要。</div>
<div class="card"><h3>第二步</h3>简易期权：只让用户买 Call／Put，少量行权价和到期日，报价取自外部市场加价。</div>
<div class="card"><h3>第三步</h3>订单簿期权：有成交量后邀请做市商，再开放卖方。</div>
</div>

<h2 id="src">来源</h2>
<ol class="src">
<li id="r1"><a href="https://www.binance.com/en/support/faq/binance-options-contract-specifications-cdee5d43b70d4d2386980d41786a8533">Binance：期权合约规格</a>（合约单位取自搜索到的旧版摘要，下单前请以官方规格表复核）</li>
<li id="r2"><a href="https://www.okx.com/en-us/help/i-okx-options-introduction">OKX：期权介绍</a></li>
<li id="r3"><a href="https://www.binance.com/en/square/post/349918054274353">Binance：黄金、白银期权</a></li>
<li id="r4"><a href="https://www.binance.com/en/support/faq/binance-options-listing-rules-28b922eef0ce41189583dc184cdbd48f">Binance：期权上架规则</a></li>
<li id="r5"><a href="https://www.okx.com/en-eu/help/okx-lists-btc-and-eth-simple-options">OKX：BTC、ETH 简易期权公告</a></li>
<li id="r6"><a href="https://www.binance.com/en/earn-faq/dark/dual-investment/faq">Binance：双币投资 FAQ</a></li>
<li id="r7"><a href="https://support.deribit.com/hc/en-us/articles/31424939096093-Inverse-Options">Deribit：反向期权</a>、<a href="https://support.deribit.com/hc/en-us/articles/31424932728093-Linear-USDC-Options">USDC 期权</a></li>
<li id="r8"><a href="https://www.bybit.com/en/learn/options/get-started-with-crypto-options-trading">Bybit：期权入门</a></li>
<li id="r9"><a href="https://www.gate.com/en-us/learn/course/introduction-to-cryptocurrency-options/options-quotation-structure-and-trading-rules">Gate：期权报价结构与规则</a></li>
<li id="r10"><a href="https://www.bybit.com/en/help-center/article/FAQ-Options-Trading">Bybit：期权 FAQ</a></li>
<li id="r11"><a href="https://www.gate.com/help/other/optionstradingrules/46353">Gate：期权到期日规则</a></li>
<li id="r12"><a href="https://support.deribit.com/hc/en-us/articles/29734325712413-Settlement">Deribit：结算</a></li>
<li id="r13"><a href="https://www.binance.com/en/support/announcement/binance-options-expands-options-writing-access-eligibility-23b9d38c76804aa7bf3786e0188c5c44">Binance：期权卖方资格公告</a>（公告较旧）</li>
<li id="r14"><a href="https://www.gate.com/help/other/options/28364">Gate：期权保证金</a></li>
<li id="r15"><a href="https://www.binance.com/en/fee/optionsTrading">Binance：期权费率</a></li>
<li id="r16"><a href="https://www.okx.com/en-us/help/trading-fee-rules-faq">OKX：费用规则</a></li>
<li id="r17"><a href="https://www.gate.com/help/other/optionstradingrules/45829">Gate：期权费用</a></li>
<li id="r18"><a href="https://www.binance.com/en/support/faq/frequently-asked-questions-on-binance-options-rfq-6d3a80c6574f482eb45457eac64bbff6">Binance：期权 RFQ</a></li>
<li id="r19"><a href="https://insights.deribit.com/education/new-deribit-block-rfq-feature-launches/">Deribit：Block RFQ</a></li>
<li id="r20"><a href="https://www.binance.com/en/support/faq/what-are-binance-event-contracts-and-how-to-use-it-172247f1c4b8401ab106fb63900f3825">Binance：事件合约是什么</a>（仅部分国家和地区可用）</li>
<li id="r21"><a href="https://www.okx.com/en-gb/help/how-to-trade-event-contracts-and-settlement-logic">OKX：事件合约交易与结算规则</a></li>
<li id="r22"><a href="https://www.fca.org.uk/news/statements/fca-confirms-permanent-ban-sale-binary-options-retail-consumers">英国 FCA：永久禁止向散户销售二元期权</a></li>
<li id="r23"><a href="https://www.okx.com/zh-hans/help/introduction-to-simple-options">OKX：简易期权介绍</a></li>
</ol>
<p class="sub">来源 2、5、6、18、20、21、23 直接读过原页；其余依据搜索返回的摘要，引用前请点开复核。本页不构成投资建议。</p>
</div>
<script type="module" src="/assets/options-research/market-study.js"></script>
{% endraw %}
