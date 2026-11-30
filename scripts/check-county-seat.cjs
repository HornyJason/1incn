const assert=require('node:assert/strict');
for(const file of ['data','engine','cn-data','cn-household','cn-villages','cn-economy','cn-pension','cn-study','cn-finance','cn-world','cn-assets','cn-queer','cn-career','cn-society','cn-family','cn-city-stories','cn-education','cn-local','cn-engine','cn-views'])require('../'+file+'.js');
const E=CNEngine,econ=CNEconomy;
function rural(pref,match){
  for(let seed=1;seed<500;seed++){
    const l=E.createLife({seed,pref,settlement:'rural',date:'2026-11-30T09:00:00+08:00'});
    if(!match(l.birthVillage.county))continue;
    l.age=30;l.year=l.born.y+30;l.savings=2000000;
    CNCareer.hire(l,{income:83000,title:'维修技师',kind:'skilled'});return l;
  }
  throw Error('未找到对应出生县');
}
const next=l=>{l.age++;l.year++;};
const localWorker=rural('河北省',c=>c.endsWith('县'));
assert.equal(localWorker.flags.livesWithParents,true,'在村里入职后仍可和父母同住');
const independentWorker=E.hydrate(E.serialize(localWorker));
independentWorker.flags.livesWithParents=false;
CNCareer.hire(independentWorker,{income:1,title:'门店店员',kind:'basic'});
assert.equal(independentWorker.flags.livesWithParents,false);
assert.ok(independentWorker.income>1);
assert.equal(independentWorker.job.salaryHistory[0],independentWorker.income);
assert.equal(independentWorker.jobHist.at(-1).income,independentWorker.income);
for(const suffix of ['县','市']){
  const l=rural('河北省',c=>c.endsWith(suffix));
  const county=econ.homeCounty(l),ruralAddress={pref:l.pref,city:l.city,rural:true,returnVillage:true};
  const name=econ.locationName(county);assert.ok(CNViews.assets(l).includes('搬到'+name));
  const villagePrice=econ.profile(l).homePrice,centralPrice=econ.profile({pref:l.pref,city:l.city}).homePrice;
  const cost=econ.moveCost(l,county),before=l.savings;
  assert.ok(E.transact(l,'moveCity',county).ok);assert.equal(l.savings,before-cost);
  assert.equal(l.job.title,'维修技师');assert.equal(E.sameHome(l),false);assert.equal(l.rural,false);
  assert.ok(villagePrice<econ.profile(l).homePrice&&econ.profile(l).homePrice<centralPrice);
  assert.equal(E.trailPlace(l,l.trail.at(-1)),name);assert.ok(CNFamily.residence(l).startsWith(name));
  assert.equal(E.transact(l,'moveCity',ruralAddress).ok,false);
  assert.ok(E.transact(l,'buyHome',{size:'small',mode:'cash',use:'self'}).ok);
  const property=l.properties[0];assert.equal(property.countySeat,county.countySeat);
  l.spouse={sex:'M',name:'李安',marriedAge:29,maritalHome:{...county}};
  assert.ok(CNFamily.spouseHome(l));
  const saved=E.hydrate(E.serialize(l));
  assert.equal(saved.countySeat,county.countySeat);assert.equal(saved.house.countySeat,county.countySeat);
  next(l);assert.ok(E.transact(l,'moveCity',ruralAddress).ok);
  assert.equal(E.sameHome(l),true);assert.equal(l.countySeat,undefined);assert.equal(property.use,'vacant');assert.equal(l.job.title,'维修技师');
  assert.equal(CNFamily.spouseHome(l),false);
  assert.ok(E.transact(l,'useHome',{id:property.id,use:'self'}).ok);
  assert.equal(l.countySeat,county.countySeat);assert.equal(l.job.title,'维修技师');
  next(l);assert.ok(E.transact(l,'moveCity',{pref:l.pref,city:l.city}).ok);assert.equal(l.house,null);
  assert.equal(l.job,null);assert.equal(l.countySeat,undefined);assert.ok(!CNFamily.spouseHome(l));
  const forged=E.serialize(saved);forged.countySeat='虚构县';assert.throws(()=>E.hydrate(forged));
}
const district=rural('北京市',c=>c.endsWith('区'));
assert.equal(econ.homeCounty(district),null);assert.ok(!CNViews.assets(district).includes('countySeat'));
assert.ok(!E.transact(district,'moveCity',{pref:district.pref,city:district.city,countySeat:district.birthVillage.county}).ok);
console.log('通过县与县级市迁居、县城区房价和住房归属、返村通勤与资产复住、跨城区求职及旧档/伪造地址保护。');
