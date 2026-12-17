const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
for(const [,file] of html.matchAll(/<script (?:defer )?src="(cn-[^"?]+\.js)/g)){
  if(!['cn-app.js','cn-animation.js','cn-visuals.js'].includes(file))require(path.join(root,file));
}
const engine=CNEngine;
const create=(seed,eraYear,options={})=>engine.createLife({seed,eraYear,date:'2026-12-12T12:00:00+08:00',...options});
const clone=life=>engine.hydrate(engine.serialize(life));

const {timeline}=CNChronicle;
assert.equal(timeline.size,78);
for(let year=1949;year<=2026;year++){
  const life=create(127+year,year);
  assert.equal(life.born.y,year);
  assert.equal(life.year,year);
  assert.ok(timeline.has(year));
  assert.ok(CNHistory.preview(year));
  engine.runAuto(life);
  assert.ok(!life.alive);
  const entries=life.log.filter(event=>event.c==='history');
  assert.deepEqual(entries.map(event=>event.year),Array.from({length:Math.min(life.year,2026)-year+1},(_,index)=>year+index));
  for(const entry of entries)assert.ok(entry.t.includes(timeline.get(entry.year).title));
  assert.ok(CNViews.chronicle(clone(life)).includes('data-entry="'+year+'"'));
}
const repeat=create(1234,1949);
engine.runAuto(repeat,19);
assert.ok(repeat.log.find(row=>row.year===1960&&row.c==='history').effect.includes('健康'));
assert.equal(repeat.done.admission,undefined);
assert.ok(repeat.edu.admission?.interrupted);
const links=engine.pendingDecisions(repeat);
assert.equal(links[0].id,'history_country');
engine.resolve(repeat,links[0],0);
assert.ok(repeat.rural&&repeat.job.title.includes('记工'));
const trip=clone(repeat);
engine.runAuto(trip,28);
const ask=engine.pendingDecisions(trip)[0];
assert.equal(ask.id,'winterExam');
engine.resolve(trip,ask,1);
engine.runAuto(trip,29);
const returnTrip=engine.pendingDecisions(trip)[0];
assert.equal(returnTrip.id,'history_return');
engine.resolve(trip,returnTrip,0);
assert.ok(!trip.rural&&trip.job.title.includes('仓库'));
assert.ok(CNViews.chronicle(clone(trip),true).includes('回城')||CNViews.chronicle(trip,true).includes('回长治'));

function occupation(seed,title,year){
  const life=create(seed,year-32,{settlement:'urban'});
  life.age=32;life.year=year;life.started=true;life.savings=24000;
  life.finances={year,expense:0,balance:0,pay:50000};
  CNCareer.hire(life,{title,kind:'skilled',income:54000});
  return life;
}
const add=(life,category,text)=>life.log.push({c:category,t:text,age:life.age,year:life.year});
const advanceHistory=life=>{
  life.year++;life.age++;
  CNHistory.year(life,add);
};
const trade=occupation(3782,'外贸跟单员',2008);
CNHistory.year(trade,add);
const previous=trade.log.length;
CNHistory.year(trade,add);
assert.equal(trade.log.length,previous);
assert.ok(CNHistory.payFactor(trade)<1);
const other=clone(trade);
const kit={dec:(life,id,title,text,options)=>({id,title,text,options:options.map((item,index)=>({...item,i:index}))}),opt:(label,hint,apply)=>({label,hint,apply})};
for(const [index,life] of [trade,other].entries()){
  const decision=CNHistory.decisions(life,kit)[0];
  assert.equal(decision.id,'history_orders');
  engine.resolve(life,decision,index);
  assert.equal(life.savings,24000+life.finances.balance);
  advanceHistory(life);
}
assert.ok(CNHistory.payFactor(trade)<CNHistory.payFactor(other));
assert.ok(CNHistory.referrals(trade,trade).some(row=>row.title.includes('仓储')));
advanceHistory(trade);
assert.equal(CNHistory.payFactor(trade),1);
const store=occupation(1001,'餐厅服务员',2020);
const teacher=occupation(1001,'小学教师',2020);
for(const life of [store,teacher])CNHistory.year(life,add);
assert.ok(CNEconomy.earned(store)<CNEconomy.earned(teacher));
assert.ok(CNHistory.cashFlow(store,12000).historyOut>0);
assert.equal(CNHistory.payFactor(clone(store)),CNHistory.payFactor(store));
store.chronicle.pay=44;
assert.throws(()=>clone(store));
const rural=create(61,1965,{settlement:'rural'});
engine.runAuto(rural,43);
const rows=rural.log.filter(row=>row.c==='history');
assert.ok(rows.every(row=>row.year>=1965&&row.year<=2008));
assert.ok(rows.some(row=>row.year===2006));
assert.ok(rows.every(row=>row.year===rural.born.y+row.age));

// The same admission can split a family between two homes or move them together.
const admitted=engine.runAuto(create(4518,1949,{settlement:'urban',pref:'河南省'}),30);
for(const [option,mode] of ['apart','near'].entries()){
  const life=clone(admitted);
  const decision=engine.pendingDecisions(life)[0];
  assert.equal(decision.id,'campusFamily');
  const before=life.savings;
  engine.resolve(life,decision,option);
  assert.equal(life.savings,before-(option?CNPrices.cost(life,900):0));
  assert.equal(life.flags.campusFamily.mode,mode);
  const next=engine.runAuto(clone(life),31);
  assert.ok(next.finances.campusRent>0&&next.finances.campusFood>0);
  assert.equal(next.finances.campusTravel>0,mode==='apart');
  assert.ok(CNViews.chronicle(next,true).includes(decision.options[option].label));
}
// A birth after the annual settlement is paid exactly once. The next two
// payments do not depend on the historical calendar having a row that year.
// 4651 can now move into the partner’s family home and has a different birth year.
const infant=engine.runAuto(create(4932,1999,{settlement:'town',pref:'河南省'}),27);
const child=engine.pendingDecisions(infant)[0];
assert.equal(child.id,'children');
engine.resolve(infant,child,0);
assert.equal(infant.finances.childSupport,3600);
assert.equal(infant.kids.length,1);
for(let age=28;age<=30;age++){
  engine.runAuto(infant,age);
  assert.equal(clone(infant).finances.childSupport||0,age<30?3600:0);
}
for(const seed of [4587,4599]){
  const life=engine.runAuto(create(seed,1949,{pref:'河南省',settlement:'rural'}),61);
  assert.equal(life.flags.retiredAge,60);
  assert.deepEqual(life.choices.filter(row=>row.age===60).map(row=>row.id),['retirement']);
}

console.log('年表逐年覆盖 1949 至 2026 年，检查升学、下乡、返城、跨年工作收入、历史账本与读档。');
