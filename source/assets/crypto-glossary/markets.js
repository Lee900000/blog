(function () {
  const perp = '永续合约';
  const delivery = '交割合约';
  const futures = '期货';
  const options = '期权';
  const cfd = 'CFD';
  const fx = '外汇';
  const labels = [perp, delivery, futures, options, cfd, fx];
  const entries = new Map();
  const { canonical } = window.GlossaryConcepts;

  function tag(markets, terms, sources = []) {
    for (const term of terms.split('｜')) {
      const key = canonical(term);
      if (!entries.has(key)) entries.set(key, { markets: new Set(), sources: [] });
      const entry = entries.get(key);
      markets.forEach(market => entry.markets.add(market));
      entry.sources.push(...sources);
    }
  }

  const okxPerp = ['OKX · 永续合约（定价、保证金与资金费）', 'https://www.okx.com/en-gb/help/how-do-i-trade-perpetual-futures-on-okx'];
  const okxDelivery = ['OKX · 到期期货（合约规格与结算）', 'https://www.okx.com/en-gb/help/expiry-futures'];
  const cmeExpiry = ['CME · 期货到期与换月', 'https://www.cmegroup.com/education/courses/introduction-to-futures/understanding-futures-expiration-contract-roll'];
  const cmeOptions = ['CME · 期权的买卖权利、行权价和到期日', 'https://www.cmegroup.com/education/courses/introduction-to-options/understanding-option-contract-details'];
  const mt5 = ['MetaTrader 5 · 交易基本原理及订单类型', 'https://www.metatrader5.com/en/terminal/help/trading/general_concept'];
  const mt5Spec = ['MetaTrader 5 · 品种报价和交易规格', 'https://www.metatrader5.com/en/terminal/help/trading/market_watch'];
  const fca = ['FCA · 英国零售 CFD 与滚动现货外汇规则', 'https://www.fca.org.uk/firms/contract-for-differences'];
  const okxAPI = ['OKX · API v5 产品、账户、委托与行情字段', 'https://www.okx.com/docs-v5/en/'];

  tag([perp, delivery, futures, options, cfd, fx], '合约代码｜标的｜产品类型｜交易状态｜交易时段｜休市与跳空｜最新价｜买一价 / 卖一价｜买卖价差｜中间价｜价格精度｜最小价格变动｜成交均价｜名义价值｜开盘价 / 收盘价｜最高价 / 最低价｜K 线');
  tag([perp, delivery, futures, options, cfd, fx], '限价单｜市价单｜滑点｜撤单｜订单状态｜做多 / 做空｜开仓 / 平仓｜持仓｜未实现盈亏 / 已实现盈亏', [mt5, okxAPI]);
  tag([perp, delivery, futures, cfd, fx], '杠杆｜保证金｜初始保证金｜止盈 / 止损｜触发价｜交易手续费');
  tag([perp, delivery, futures, options], '订单簿与深度｜订单簿撮合｜做市商｜合约面值与乘数｜持仓量｜成交量｜盘口｜深度｜逐笔成交｜衍生品 / 合约', [okxAPI]);
  tag([perp, delivery, futures], '维持保证金｜保证金率｜基差｜期现套利｜结算价');
  tag([perp, delivery], 'U 本位 / 币本位｜全仓 / 逐仓｜标记价格｜指数价格｜强平 / 爆仓｜强平价格｜破产价格｜风险限额 / 杠杆分层｜保险基金｜自动减仓｜穿仓｜仅减仓｜单向持仓 / 双向持仓', [okxPerp, okxDelivery]);
  tag([perp], '永续合约｜资金费率｜资金费用｜资金费率结算间隔｜资金费率历史｜预测资金费率｜资金费率上下限｜资金费时间｜溢价指数｜冲击买价 / 冲击卖价', [okxPerp]);
  tag([delivery, futures], '交割合约｜当周 / 次周｜当季 / 次季｜最后交易日｜交割｜交割价｜到期 / 下线时间｜现金结算与实物交割', [cmeExpiry, okxDelivery]);
  tag([delivery, futures, options], '到期日', [cmeExpiry, cmeOptions]);
  tag([delivery, futures, cfd], '展期与换月', [cmeExpiry]);
  tag([futures], '期货｜每日盯市｜ICE｜连续合约 K 线');
  tag([options], '期权｜看涨期权 / 看跌期权｜行权价｜权利金｜行权与指派｜美式与欧式期权｜价内、平值与价外｜隐含波动率｜期权希腊字母', [cmeOptions]);
  tag([cfd], '差价合约｜USDx · CFD 账户结算单位｜股息调整与预扣税');
  tag([cfd, fx], '买卖报价与点差｜MT5｜交易手数｜外汇 CFD｜隔夜费与三倍隔夜费｜保证金水平与追加保证金通知｜强制平仓线｜负余额保护', [mt5Spec, fca]);
  tag([cfd, fx], '直通式处理与 A-book / B-book');
  tag([cfd, fx], '场外交易｜流动性提供商与交易对手');
  tag([fx], '外汇现货｜外汇远期｜外汇掉期｜外汇货币对｜外汇点与点值');

  window.GlossaryMarkets = { labels, get: concept => entries.get(concept) };
})();
