/* 周末旧书摊。金额和客流是游戏参数。玩家亲自出摊才会产生回款与费用。 */
(function (G) {
  const goods = {
    fiction:{name:'闲书杂书', batch:8, cost:2, price:6},
    reference:{name:'工具参考书', batch:5, cost:4, price:10}
  };
  const venues = {
    street:{name:'露天街集', fee:6},
    covered:{name:'有棚书市', fee:14}
  };
  const dates = ['春日周末', '暑假周末', '秋季开学后的周末'];
  const fairDays = ['开春头一个集日', '放暑假后的集日', '秋季开学前的集日'];
  const season = (l,i) => (l.year<1995?fairDays:dates)[i];
  const canOpen = l => l.year>=1984;
  const startup = 18 + goods.fiction.batch * goods.fiction.cost;
  const shelf = s => s.sold >= 24 ? 40 : 24;
  const count = s => s.fiction + s.reference;
  const visits = (l,s) => s.lastAge === l.age ? s.visits : 0;
  const turn = (l,s) => l.age * 4 + visits(l,s);
  const money = n => n.toLocaleString('zh-CN') + ' 元';
  const has = (obj,key) => typeof key === 'string' && Object.prototype.hasOwnProperty.call(obj,key);

  function cashflow(l,s,income,expense) {
    s.received += income;
    s.spent += expense;
    l.savings += income - expense;
    const f = l.finances;
    if (f?.year === l.year) {
      f.marketIn = (f.marketIn || 0) + income;
      f.marketOut = (f.marketOut || 0) + expense;
      f.expense += expense;
      f.balance += income - expense;
    }
  }
  function transact(l,action,args,log) {
    const fail = message => ({ok:false,message});
    const finish = (message,tone = 'neutral') => {
      log(l,'money',message,tone);
      return {ok:true,message};
    };
    if (!l.alive || l.age < 18) return fail('成年后可以自己安排摆摊。');
    const s = l.market;
    if (action === 'marketStart') {
      if(!canOpen(l))return fail('附近还没有能摆旧书摊的集市。');
      if (s && (s.closedAge == null || s.closedAge === l.age)) return fail('这一年已经开过摊了。');
      if (l.savings < startup) return fail('存款不够买第一箱书和摊布。');
      const next = {startedAge:l.age, lastAge:l.age, visits:0, boughtTurn:null,
        fiction:goods.fiction.batch, reference:0, sold:0, spent:0, received:0, closedAge:null};
      l.market = next;
      cashflow(l,next,0,startup);
      return finish('你花 18 元买了防水摊布，又花 16 元收了 8 本闲书。第一摞书摆上去，角上刚好能用字典压住。');
    }
    if (!s || s.closedAge != null) return fail('目前没有在经营的旧书摊。');
    if (args?.turn !== turn(l,s)) return fail('这张摊单已经结过，请查看现在的库存。');
    if (action === 'marketClose') {
      const stock = count(s), income = stock;
      cashflow(l,s,income,0);
      s.closedAge = l.age;
      s.fiction = 0;
      s.reference = 0;
      const net = s.received - s.spent;
      return finish('你收起了摊布。' + (stock ? '剩下的 ' + stock + ' 本书按每本 1 元整箱转给了旧书店。' : '最后一本书也已经卖完。') +
        '从开摊到现在，算清进货、摊费和回款，' + (net >= 0 ? '结余 ' : '亏了 ') + money(Math.abs(net)) + '。');
    }
    const visit = visits(l,s);
    if (visit >= dates.length) return fail('今年已经摆了三回摊，剩下的书可以留到明年。');
    if (action === 'marketBuy') {
      if (!has(goods,args.kind)) return fail('请选择有效的进货品类。');
      const g = goods[args.kind], cost = g.batch * g.cost;
      if (s.boughtTurn === args.turn) return fail('这趟已经进过货了。');
      if (count(s) + g.batch > shelf(s)) return fail('这箱书放不下，先卖掉一部分库存。');
      if (l.savings < cost) return fail('存款不够，这次先不进货。');
      cashflow(l,s,0,cost);
      s[args.kind] += g.batch;
      s.boughtTurn = args.turn;
      return finish('你花 ' + money(cost) + ' 收下 ' + g.batch + ' 本' + g.name + '，摊上现在有 ' + count(s) + ' 本书。');
    }
    if (action !== 'marketSell' || !has(venues,args.venue)) return fail('请选择出摊地点。');
    const place = venues[args.venue];
    if (l.savings < place.fee || !count(s)) return fail('出摊前得有书，还得留够摊费。');
    const ticket = Math.imul(args.turn,0x9e3779b1);
    const draw = salt => G.CNQueer.draw(l.seed,ticket ^ salt);
    const rain = draw(0x733214) < .26;
    const street = args.venue === 'street';
    const regulars = Math.min(2,Math.floor(s.sold / 12));
    const walkBy = street && rain ? 0.18 : (street ? 1 : 1.28);
    const fiction = Math.min(s.fiction, Math.floor((1 + draw(19)*7 + (visit === 1 ? 3 : 0) + regulars) * walkBy));
    const reference = Math.min(s.reference, Math.floor((draw(25)*4 + (visit === 2 ? 3 : 0) + (street ? 0 : 1) + regulars) * walkBy));
    const earned = fiction * goods.fiction.price + reference * goods.reference.price;
    const capacity = shelf(s);
    cashflow(l,s,earned,place.fee);
    s.fiction -= fiction;
    s.reference -= reference;
    s.sold += fiction + reference;
    s.lastAge = l.age;
    s.visits = visit + 1;
    const weather = rain ? (street ? '雨赶走了不少行人。' : '外面下了雨，棚下还有人慢慢翻书。') : '天色晴好。';
    const result = '闲书卖了 ' + fiction + ' 本，参考书卖了 ' + reference + ' 本，收款 ' + money(earned) + '，摊费 ' + money(place.fee) + '。';
    return finish(season(l,visit) + '，你去了' + place.name + '。' + weather + result +
      (shelf(s) > capacity ? '熟客愿意帮你留书，你也腾出了第二只书箱，库存上限增加到 40 本。' : ''),
      earned >= place.fee ? 'good' : 'neutral');
  }

  function view(l) {
    if (l.age < 18) return '';
    const button = (label,action,args,hint,disabled) =>
      '<button class="ghost small" data-asset="' + action + '" data-args="' + JSON.stringify(args).replace(/"/g,'&quot;') +
      '" data-confirm="' + hint + '"' + (disabled || !l.alive ? ' disabled' : '') + '>' + label + '</button>';
    const s = l.market, open = s && s.closedAge == null;
    if(!canOpen(l)&&!open)return '';
    const early=l.year<1995;
    const wrap = body => '<details class="cn-move"' + (open ? ' open' : '') + '><summary>'+(early?'赶集卖旧书':'周末旧书摊')+'</summary>' + body + '</details>';
    if (!open) {
      const closed = s?.closedAge === l.age;
      return wrap('<p class="small muted">' + (s ? '上一次收摊共回款 ' + money(s.received) + '，支出 ' + money(s.spent) + '。' : '') +
        (early?'开春、暑假、开学前各赶一次集，没卖完的书先留着。':'每年最多挑三个周末出摊，时间可以和上班、上学错开。存货可留到下一年。')+'</p>' +
        button(closed ? '今年已经收摊' : '开一个旧书摊 · ' + money(startup),'marketStart',{},
          '摊布 18 元，第一箱 8 本闲书共 16 元。出摊时另付摊费。',closed || l.savings < startup));
    }
    const visit = visits(l,s), token = turn(l,s), space = shelf(s) - count(s), net = s.received - s.spent;
    const intro = '<p>闲书 ' + s.fiction + ' 本 · 参考书 ' + s.reference + ' 本 · 书箱可放 ' + shelf(s) + ' 本</p>' +
      '<p class="small muted">累计卖出 ' + s.sold + ' 本，回款 ' + money(s.received) + '，支出 ' + money(s.spent) +
      '。现金' + (net >= 0 ? '结余 ' : '净流出 ') + money(Math.abs(net)) + '，余书尚未变现。</p>';
    let session = '<p class="small muted">'+(early?'今年已赶过三回集':'今年的三个周末都已出过摊')+'，余书留到明年也不会产生摊费。</p>';
    if (visit < dates.length) {
      const orders = Object.entries(goods).map(([id,g]) => {
        const cost = g.batch*g.cost;
        return button('补 ' + g.batch + ' 本' + g.name + ' · ' + money(cost),'marketBuy',{kind:id,turn:token},
          '每本进价 ' + g.cost + ' 元，标价 ' + g.price + ' 元。本次出摊前只能补一次货。',
          s.boughtTurn === token || space < g.batch || l.savings < cost);
      }).join('');
      const selling = Object.entries(venues).map(([id,v]) => button(v.name + ' · 摊费 ' + money(v.fee),
        'marketSell',{venue:id,turn:token},'本次摊费 ' + money(v.fee) + '。卖不完的书带回家，下次还能卖。',
        !count(s) || l.savings < v.fee)).join('');
      session = '<h4>' + season(l,visit) + '</h4><p class="small muted">闲书每本卖 6 元，暑假更好卖。参考书每本卖 10 元，开学前后更多人来问。露天遇雨客人会少，有棚的摊费更高。</p>' +
        '<div class="cn-asset-actions">' + orders + selling + '</div>';
    }
    return wrap(intro + session + '<div class="cn-asset-actions">' +
      button('收摊清仓','marketClose',{turn:token},'库存按每本 1 元清给旧书店。来年可以重新开张。',false) + '</div>');
  }

  function valid(l) {
    const s = l.market;
    if (s == null) return true;
    const bounded = (n,min,max) => Number.isInteger(n) && n >= min && n <= max;
    if (!bounded(s.startedAge,18,l.age) || !bounded(s.lastAge,s.startedAge,l.age) || !bounded(s.visits,0,dates.length)) return false;
    if (!bounded(s.sold,0,10000) || !bounded(s.fiction,0,shelf(s)) || !bounded(s.reference,0,shelf(s)-s.fiction)) return false;
    if (!bounded(s.spent,startup,1000000) || !bounded(s.received,0,1000000)) return false;
    if (s.boughtTurn != null && (!bounded(s.boughtTurn,s.startedAge*4,l.age*4+2) || s.boughtTurn%4 >= dates.length)) return false;
    return s.closedAge == null || (bounded(s.closedAge,s.lastAge,l.age) && count(s) === 0);
  }

  G.CNMarket = {view, transact, valid};
})(typeof window !== 'undefined' ? window : globalThis);
