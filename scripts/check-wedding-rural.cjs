const assert = require('node:assert/strict');
for (const file of ['data','engine','cn-data','cn-household','cn-economy','cn-pension','cn-study','cn-finance','cn-world','cn-assets','cn-queer','cn-career','cn-society','cn-family','cn-city-stories','cn-education','cn-local','cn-engine','cn-views','cn-interactions']) {
  require('../' + file + '.js');
}
const E = CNEngine;
const date = '2026-10-23T08:00:00+08:00';

function make(seed, sex='M', age=30) {
  const l = E.createLife({seed, sex, date, pref:'河南省'});
  l.birthCity = l.city = '洛阳';
  l.rural = true;
  l.origin.settlement = '乡村';
  l.age = age;
  l.year = l.born.y + age;
  l.edu.stage = 'work';
  l.flags.livesWithParents = false;
  l.done = {social:true, ruralCoop:true, festival:true, career:true};
  l.finances = {year:l.year, balance:0, expense:0, daily:0, pay:0};
  return l;
}

function couple(seed, sex, savings) {
  const l = make(seed, sex);
  l.partner = {name:'陈清和', sex:sex==='M'?'F':'M', sinceAge:26, alive:true};
  l.savings = savings;l.income=180000;
  return l;
}

// 直接跳到测试年龄后，当年也可能遇到独立的地方活动，照常路过再继续。
function scenario(l) {
  const pending = E.pendingDecisions(l);
  if (pending[0]?.id.startsWith('placeProject_')) {
    const visit = pending[0];
    E.resolve(l, visit, visit.options.find(o=>o.label==='这次只看看').i);
    return E.pendingDecisions(l);
  }
  return pending;
}

function findWedding(sex, savings, check) {
  for (let seed=1; seed<=500; seed++) {
    const l = couple(seed, sex, savings);
    const d = scenario(l)[0];
    if (d?.terms&&check(d)) return [l,d];
  }
  assert.fail('找不到所需的婚前条件');
}
const hasHomeAndCar = d => /自住的婚房/.test(d.terms.join('')) && /代步车/.test(d.terms.join(''));
const hasGifts = d => d.terms.some(t=>t.startsWith('男方准备彩礼')) && d.terms.some(t=>t.startsWith('女方准备现金陪嫁'));
const pick = (l,d,label) => {
  const option = d.options.find(o=>o.label.includes(label));
  assert.ok(option, label);
  E.resolve(l,d,option.i);
};

const [groom,proposal] = findWedding('M',480000,d=>hasHomeAndCar(d)&&hasGifts(d));
groom.age = 25; groom.year = groom.born.y + 25; groom.partner.sinceAge = 23;
assert.equal(scenario(groom).some(d=>d.id==='marriage'),false);
groom.romance = {proposal:true};
assert.ok(scenario(groom)[0].terms, '收到求婚同样需要经过协商');
groom.age = 30; groom.year = groom.born.y + 30; groom.partner.sinceAge = 26;
const before = groom.savings;
const first = scenario(groom)[0];
assert.deepEqual(first.terms,proposal.terms);
assert.equal(CNInteractions.describe(groom,first).doc,'婚前商议单');
pick(groom,first,'同意原方案');
assert.ok(groom.spouse && groom.house && groom.car);
assert.ok(groom.finances.bridePriceOut && groom.finances.dowryIn);
assert.equal(groom.savings-before,groom.finances.balance);
assert.equal(groom.finances.expense,groom.finances.assetOut+groom.finances.bridePriceOut+groom.finances.weddingCost+(groom.finances.earlyRepayment||0));
assert.match(CNViews.budget(groom),/收到陪嫁.*支付彩礼.*婚礼开支/);
const paid = E.serialize(groom);
E.resolve(groom,first,0);
assert.deepEqual(E.serialize(groom),paid,'重复确认不能重复转账或买房');

const [bride,brideDecision] = findWedding('F',100000,d=>hasHomeAndCar(d)&&hasGifts(d)&&d.options[0].label.startsWith('同意原方案'));
const beforeDowry=bride.fam.estate.cash;
pick(bride,brideDecision,'同意原方案');
assert.ok(bride.spouse.maritalCar && CNFamily.spouseHome(bride));
assert.equal(bride.properties.length,0);
assert.equal(bride.car,null);
assert.ok(beforeDowry>bride.fam.estate.cash);
assert.equal(bride.finances.dowryOut,undefined);
assert.equal(bride.finances.balance,bride.wallet.otherStart+bride.finances.bridePriceIn-bride.finances.weddingCost);
const married = E.hydrate(E.serialize(bride));
married.age++; married.year++;
CNLocal.year(married,{log(){}});
assert.equal(married.finances.rent,0,'入住伴侣的婚房不再支付租金');

const [broke,strict] = findWedding('M',0,d=>hasHomeAndCar(d)&&d.options.some(o=>o.hint.includes('家里坚持原条件')));
pick(broke,strict,'坦白办不到');
assert.equal(broke.partner,null);
assert.equal(broke.spouse,null);
assert.equal(broke.savings,0);
assert.equal(broke.car,null);
assert.equal(broke.properties.length,0);
assert.match(broke.log.at(-1).t,/分手/);

const [delayed,original] = findWedding('M',0,d=>hasHomeAndCar(d)&&hasGifts(d));
pick(delayed,original,'两年后再谈');
const resumed = E.hydrate(E.serialize(delayed));
resumed.age++; resumed.year++; resumed.romance = {proposal:true};
assert.equal(scenario(resumed).some(d=>d.id.startsWith('marriage')),false);
resumed.age++; resumed.year++; resumed.savings=480000;
const retry = scenario(resumed)[0];
assert.match(retry.id,/^marriage_/);
assert.deepEqual(retry.terms.slice(0,4),original.terms.slice(0,4));
pick(resumed,retry,'同意原方案');
assert.ok(resumed.spouse && resumed.house && resumed.car);

const [flexible,offer] = findWedding('M',10000,d=>hasHomeAndCar(d)&&d.options.some(o=>o.label.includes('商量简办')));
flexible.r.chance=()=>true;pick(flexible,offer,'商量简办');
assert.ok(flexible.spouse);
assert.equal(flexible.properties.length,0);
assert.equal(flexible.car,null);
assert.equal(flexible.finances.bridePriceOut,undefined);

// 同城村里的老屋可以经双方同意使用，不会变成个人可出售的商品房。
function homeOption(l){
  const d=scenario(l)[0];
  return d.options.find(o=>o.label.includes('住进自家村里的老屋'));
}
let shared;
for(let seed=1;seed<=200&&!shared;seed++){
  const l=couple(seed,'M',400000);
  l.fam.home='村里的自建房';l.fam.estate.homeValue=350000;
  if(homeOption(l))shared=l;
}
assert.ok(shared);
shared.fam.home='在村里租住的房子';assert.equal(homeOption(shared),undefined);
shared.fam.home='村里的自建房';shared.rural=false;assert.equal(homeOption(shared),undefined);
assert.match(CNFamily.residence(shared),/洛阳城区 · 租住/);
shared.rural=true;shared.fam.father.alive=shared.fam.mother.alive=false;
shared.fam.estate.keptVillageHome=true;
const villageOffer=scenario(shared)[0];
shared.r.chance=()=>true;pick(shared,villageOffer,'住进自家村里的老屋');
assert.equal(shared.properties.length,0);assert.equal(shared.house,null);
assert.ok(shared.spouse.maritalHome.familyShared);assert.match(CNFamily.residence(shared),/约定使用的老屋/);
assert.ok(CNFamily.spouseHome(E.hydrate(E.serialize(shared))));
shared.rural=false;assert.equal(CNFamily.spouseHome(shared),false);assert.match(CNFamily.residence(shared),/租住/);

const oldAsset=make(7);
oldAsset.savings=1000000;
assert.ok(E.transact(oldAsset,'buyHome',{size:'small',mode:'cash',use:'self'}).ok);
oldAsset.rural=false;
const restoredProperty=E.hydrate(E.serialize(oldAsset));
assert.equal(restoredProperty.house,null);assert.equal(restoredProperty.properties[0].use,'vacant');
assert.ok(E.transact(restoredProperty,'useHome',{id:restoredProperty.properties[0].id,use:'self'}).ok);
assert.equal(restoredProperty.rural,true);assert.ok(restoredProperty.house);

for (const [age,id] of [[9,'ruralMarket'],[17,'ruralSummer'],[26,'ruralCoop']]) {
  let l;
  for(let seed=1;seed<150;seed++){
    const candidate=make(seed,'M',age);delete candidate.done.ruralCoop;
    if(CNLocal.addDecisions(candidate,{dec:(l,id)=>({id}),opt:()=>null})?.[0]?.id===id){l=candidate;break;}
  }
  assert.ok(l,id+' 出现在对应年龄段');
  const d = scenario(l).find(d=>d.id===id)||CNLocal.addDecisions(l,{dec:(l,id,title,text,options)=>({id,title,text,options:options.map((o,i)=>({...o,i}))}),opt:(label,hint,apply)=>({label,hint,apply})})?.[0];
  assert.ok(d);
  E.resolve(l,d,0);
  assert.ok(l.done[id]);
  assert.equal(scenario(l).some(d=>d.id===id),false);
  const town = make(1,'M',age); town.rural = false; delete town.done.ruralCoop;
  assert.equal(scenario(town).some(d=>d.id===id),false);
}
const returning = make(1,'F',42);
returning.rural = false;returning.income=360000;returning.savings=1000000;
const housing = scenario(returning).find(d=>d.id==='housing');
pick(returning,housing,'回到家乡');
assert.equal(returning.rural,true,'同一地级市也可以从城区回到老家的村镇');
assert.equal(returning.flags.livesWithParents,true);
assert.ok(CNLocal.contextualStory(returning,'adult',[]));
console.log('通过农村日常、三段选择和同城返乡，以及婚前条件、协商分手、两年延期存档、双方彩礼陪嫁、房车与账本。');
