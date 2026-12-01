const assert=require('node:assert/strict');
for(const name of ['data','engine','cn-data','cn-household','cn-villages','cn-economy','cn-pension','cn-study','cn-finance','cn-world','cn-assets','cn-queer','cn-career','cn-society','cn-family','cn-city-stories','cn-education','cn-local','cn-engine','cn-views'])require('../'+name+'.js');
const E=CNEngine,e=CNEconomy;
function enrolled(settlement='rural',commute=false){
  const l=E.createLife({pref:'河北省',settlement,seed:20,date:'2026-11-01T12:00:00+08:00'});
  if(!commute){l.pref='广东省';l.city='广州';l.rural=false;l.flags.livesWithParents=false;l.trail.push({age:18,pref:l.pref,city:l.city,rural:false});}
  l.done={campusPlan:true,major:true,homeLetter:true};l.age=19;l.year=l.born.y+19;l.flags.gradAge=22;
  Object.assign(l.edu,{stage:'univ',label:'本科在读',campus:{pref:l.pref,city:l.city,lodging:commute?'commute':'dorm'}});
  l.finances={year:l.year,balance:0,expense:0};
  return l;
}
for(const [funds,commute] of [[900,false],[0,false],[0,true]]){
  const l=enrolled('rural',commute),trail=JSON.stringify(l.trail),loc=l.city,cash=l.fam.estate.cash;
  l.savings=funds;const fare=commute?0:480;const d=E.pendingDecisions(l)[0];assert.equal(d.id,'campusHoliday');
  assert.equal(e.returnHome(l),null);
  E.resolve(l,d,0);
  assert.equal(l.city,loc);assert.equal(JSON.stringify(l.trail),trail);
  assert.equal(l.savings,funds>=fare?funds-fare:funds);assert.equal(l.fam.estate.cash,cash-(funds<fare?fare:0));
  assert.ok(E.hydrate(E.serialize(l)).done.campusHoliday);
  assert.ok(!E.pendingDecisions(l).some(d=>d.id==='campusHoliday'));
}
for(const settlement of ['urban','rural']){
  const l=enrolled(settlement);
  const d=E.pendingDecisions(l)[0],library=d.options.find(o=>o.label.includes('图书馆'));
  E.resolve(l,d,library.i);assert.ok(l.hobbies.includes('地方资料整理'));
  l.age=23;l.year=l.born.y+23;l.edu.stage='work';l.eduDone='本科';l.savings=0;
  l.finances={year:l.year,expense:0,balance:0};l.fam.estate.cash=80000;
  const goal=e.returnHome(l),cost=e.moveCost(l,goal),label=settlement==='rural'?l.birthVillage.village:l.birthCity+'城区';
  assert.ok(CNViews.assets(l).includes('回'+label));
  assert.ok(!E.transact(l,'moveCity',{...goal,city:'天津'}).ok);
  assert.ok(E.transact(l,'moveCity',goal).ok);assert.ok(E.sameHome(l));assert.equal(l.eduDone,'本科');
  assert.equal(l.savings,0);assert.equal(l.fam.estate.cash,80000-cost);assert.equal(l.finances.balance,0);assert.equal(l.finances.expense,cost);
  assert.equal(l.finances.moveSupport,cost);assert.match(CNViews.budget(l),/家人资助返乡/);assert.ok(l.employment.search);
  assert.equal(e.returnHome(l),null);assert.ok(E.sameHome(E.hydrate(E.serialize(l))));
}
console.log('通过大学假期探亲、通学与留校、出资与到账、学籍住址不变及毕业后跨省返乡。');
