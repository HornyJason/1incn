const assert = require('node:assert/strict');
for (const file of ['data','engine','cn-data','cn-household','cn-economy','cn-pension','cn-study','cn-finance','cn-world','cn-assets','cn-queer','cn-career','cn-society','cn-family','cn-city-stories','cn-education','cn-local','cn-market','cn-engine']) {
  require('../'+file+'.js');
}
const E = CNEngine;
const make = seed => E.createLife({seed,date:'2026-10-23T12:00:00+08:00'});
const log = (l,c,t,tone) => l.log.push({age:l.age,year:l.year,c,t,tone});
const act = (l,cmd,args = {}) => CNMarket.transact(l,cmd,args,log);
function failed(l,cmd,args) {
  const before = E.serialize(l);
  assert.equal(act(l,cmd,args).ok,false);
  assert.deepEqual(E.serialize(l),before);
}
function clock(l,age) {
  l.age = age;
  l.year = l.born.y + age;
  l.finances = {year:l.year,expense:0,balance:0};
}
const l = make(2);
assert.equal(CNMarket.view(l),'');
failed(l,'marketStart');
clock(l,24);
l.savings = 33;
failed(l,'marketStart');
l.savings = 300;
const education = JSON.stringify(l.edu), job = l.job;
assert.ok(act(l,'marketStart').ok);
assert.equal(l.savings,266);
failed(l,'marketStart');
failed(l,'marketBuy',{kind:'constructor',turn:96});
failed(l,'marketSell',{venue:'__proto__',turn:96});
assert.ok(act(l,'marketBuy',{kind:'reference',turn:96}).ok);
failed(l,'marketBuy',{kind:'fiction',turn:96});
const clone = E.hydrate(E.serialize(l));
const sell = {venue:'covered',turn:96};
const sold = act(l,'marketSell',sell);
assert.ok(sold.ok);
assert.deepEqual(act(clone,'marketSell',sell),sold);
assert.deepEqual(E.serialize(l),E.serialize(clone));
failed(l,'marketSell',sell);
for (let slot=1;slot<3;slot++){
  const turn = 96 + slot;
  assert.ok(act(l,'marketBuy',{kind:'fiction',turn}).ok);
  assert.ok(act(l,'marketSell',{venue:'street',turn}).ok);
}
failed(l,'marketBuy',{kind:'fiction',turn:99});
failed(l,'marketSell',{venue:'street',turn:99});
assert.equal(l.finances.balance,l.savings-300);
assert.equal(l.finances.marketOut,l.finances.expense);
assert.equal(l.market.received,l.finances.marketIn);
assert.equal(l.market.spent,l.finances.marketOut);
assert.ok(CNMarket.view(l).includes('三个周末都已出过摊'));
const liquid = l.savings;
clock(l,26);
assert.equal(liquid,l.savings);
assert.ok(CNMarket.view(l).includes('春日周末'));
assert.ok(act(l,'marketBuy',{kind:'reference',turn:104}).ok);
assert.ok(!CNMarket.view(l).includes('开一个旧书摊'));
const stock = l.market.fiction+l.market.reference;
const beforeClose = l.savings;
assert.ok(act(l,'marketClose',{turn:104}).ok);
assert.equal(l.savings-beforeClose,stock);
assert.equal(l.savings-300,l.market.received-l.market.spent);
assert.equal(l.finances.balance,l.savings-liquid);
assert.equal(l.market.fiction+l.market.reference,0);
assert.ok(CNMarket.valid(l));
failed(l,'marketClose',{turn:104});
failed(l,'marketStart');
assert.equal(JSON.stringify(l.edu),education);
assert.equal(l.job,job);
clock(l,27);
assert.ok(act(l,'marketStart').ok);
assert.ok(CNMarket.valid(l));
const poor = make(8);
clock(poor,19);
poor.savings=34;
assert.ok(act(poor,'marketStart').ok);
failed(poor,'marketSell',{venue:'street',turn:76});
failed(poor,'marketBuy',{kind:'fiction',turn:76});
assert.equal(poor.savings,0);
assert.equal(poor.debt,0);
const outcomes = new Set();
let expanded = false;
for(let seed=1;seed<=30;seed++) {
  const owner=make(seed);
  owner.savings=1000;
  clock(owner,24);
  act(owner,'marketStart');
  for (let age=24;age<=28;age++) {
    clock(owner,age);
    for(let n=0;n<3;n++) {
      const turn=age*4+n;
      act(owner,'marketBuy',{kind:n===2?'reference':'fiction',turn});
      const before=owner.savings;
      const result=act(owner,'marketSell',{venue:'street',turn});
      if(result.ok)outcomes.add(Math.sign(owner.savings-before));
      assert.ok(CNMarket.valid(owner));
    }
  }
  if(owner.market.sold>=24) {
    expanded=true;
    assert.match(CNMarket.view(owner),/可放 40 本/);
  }
}
assert.ok(expanded && outcomes.has(1) && outcomes.has(-1));
assert.ok(CNMarket.valid(make(3)));
assert.equal(CNMarket.valid({...l, market:{...l.market,reference:-1}}),false);
console.log('旧书摊通过：库存与流水、客流盈亏、扩箱、三个周末上限、幂等与存读档、余额不足和清仓。');
