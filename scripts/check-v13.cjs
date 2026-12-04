const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
for(const [,f] of html.matchAll(/<script (?:defer )?src="([^"?]+\.js)(?:\?[^"]*)?"><\/script>/g)){
  if(['data.js','engine.js'].includes(f)||(f.startsWith('cn-')&&!['cn-app.js','cn-animation.js','cn-visuals.js'].includes(f)))require(path.join(root,f));
}
const E=CNEngine,log=(l,c,t,tone)=>l.log.push({age:l.age,year:l.year,c,t,tone});
const kit={dec:(l,id,title,text,options)=>({id,title,text,options:options.map((o,i)=>({...o,i}))}),opt:(label,hint,apply)=>({label,hint,apply,w:1})};
function age(l,a){l.age=a;l.year=l.born.y+a;l.finances={year:l.year,balance:0,expense:0};return l;}
function make(seed=4,a=34){
  const l=age(E.createLife({seed,date:'2026-12-01T12:00:00+08:00',pref:'北京市',settlement:'urban'}),a);
  l.savings=300000;l.job={title:'技术员',kind:'skilled',sector:'private',sinceAge:25,salaryHistory:[120000]};
  l.income=120000;l.edu={stage:'work',label:'已就业'};l.done={workStyle:true,career:true,housing:true,children:true};
  l.spouse={name:'林影',sex:l.sex==='F'?'M':'F',income:100000,marriedAge:29,alive:true};
  l.flags.livesWithParents=false;
  return l;
}
const revive=l=>E.hydrate(E.serialize(l));
const decide=(l,d,re)=>{const option=d?.options.find(o=>re.test(o.label));assert.ok(option,d?.title);E.resolve(l,d,option.i);};
const withBaby=()=>{const l=make();l.kids=[{id:'来子',name:'小舟',sex:'F',birthAge:34}];return l;};
const findCare=l=>E.pendingDecisions(l)[0];
const self=withBaby();decide(self,findCare(self),/我改做兼职/);
assert.equal(self.kinship.childcare.mode,'self');assert.equal(CNEconomy.earned(self),60000);
const c=age(revive(self),35),first=c.savings;CNLocal.year(c,{log});
assert.equal(c.finances.pay,54000);assert.equal(c.savings-first,c.finances.balance);
const spouse=withBaby();decide(spouse,findCare(spouse),/林影.*做兼职/);age(spouse,35);CNLocal.year(spouse,{log});
assert.equal(spouse.finances.spousePay,Math.round(spouse.spouse.income*.84*.65*.5));
assert.equal(spouse.finances.gross,120000);
const nanny=withBaby();
decide(nanny,findCare(nanny),/全职育儿嫂/);age(nanny,35);CNLocal.year(nanny,{log});
assert.equal(nanny.finances.childcare,114000);
assert.match(CNViews.budget(nanny),/带孩子的开销/);
const refused=withBaby();refused.stats.social=16;decide(refused,findCare(refused),/问问/);
assert.equal(refused.kinship.childcare.mode,'refused');
assert.match(findCare(refused).id,/_afterRefusal/);
assert.ok(!findCare(refused).options.some(o=>o.label.includes('问问')));
decide(refused,findCare(refused),/我改做兼职/);
assert.equal(refused.kinship.childcare.mode,'self');
const adopted=make();
adopted.kids=[{id:'old-child',name:'小南',sex:'M',birthAge:28,adopted:true,joinedAge:34}];
assert.match(findCare(adopted).id,/childcare/);
const low=make(1),high=make(1);
low.savings=0;low.income=30000;low.spouse=null;
const child={id:'student',name:'小沅',sex:'F',birthAge:31,pref:'北京市',city:'北京',nextStep:{route:'study',focus:'画画'}};
for(const l of [low,high])l.kids=[structuredClone(child)];
assert.ok(!CNRaising.allowanceOptions(low,low.kids[0],kit.opt,()=>{}).some(o=>o.label.includes('3,800')));
assert.ok(CNRaising.allowanceOptions(high,high.kids[0],kit.opt,()=>{}).some(o=>o.label.includes('3,800')));
for(const [l,monthly,target] of [[low,600,'work'],[high,3800,'open']]){
  const k=l.kids[0];k.nextStep.monthlyAllowance=monthly;
  age(l,50);assert.equal(l.age-k.birthAge,19);
  assert.equal(CNRaising.settle(l,monthly*12,log),monthly*12);
  assert.equal(k.nextStep.supportLevel,target);
  assert.equal(revive(l).kids[0].nextStep.supportLevel,target);
}
for(const study of [true,false]){
  const l=make(31,43);l.kids=[{...child,birthAge:31,nextStep:null}];
  CNFamily.year(l,log);assert.match(l.kids[0].middleSchool,/初中/);
  age(l,46);CNFamily.year(l,log);assert.ok(l.kids[0].highSchool);
  age(l,49);l.r.chance=()=>study;CNFamily.year(l,log);
  if(study){assert.ok(l.kids[0].nextStep.school);assert.ok(l.log.some(e=>e.t.includes(l.kids[0].nextStep.school)));}
  else assert.ok(l.log.some(e=>/大学没考上|打算先就业/.test(e.t)));
}
const retire=make(4,60);
retire.kids=[{...child,birthAge:31,pref:'上海市',city:'上海',nextStep:null}];
CNPension.retire(retire);
assert.equal(CNRaising.laterDecisions(retire,kit),null);
let move;
for(const y of [61,62]){age(retire,y);move=CNRaising.laterDecisions(retire,kit)?.[0];if(move)break;}
assert.equal(move.id,'retireMove');decide(retire,move,/另租/);assert.equal(retire.city,'上海');
const poorSoc=make(4,60);poorSoc.stats.social=12;poorSoc.kids=[{...child,birthAge:31,pref:'上海市',city:'上海',nextStep:null}];
CNPension.retire(poorSoc);age(poorSoc,62);
assert.ok(!CNRaising.laterDecisions(poorSoc,kit)[0].options.some(o=>o.label.includes('一起住')));
let returns;
for(let seed=0;seed<100&&!returns;seed++){
  const l=make(seed,57);l.kids=[{...child,birthAge:30,nextStep:null,pref:'上海市',city:'上海'}];
  const d=CNRaising.laterDecisions(l,kit)?.[0];if(d?.id==='childReturns')returns=l;
}
assert.ok(returns);
const home={id:'existing',name:'普通两居',use:'self',pref:returns.pref,city:returns.city,rural:false,
  value:200000,purchasePrice:200000,purchaseYear:returns.year};
returns.properties=[home];CNAssets.sync(returns);
assert.ok(CNAssets.hasSpareRoom(returns));
decide(returns,CNRaising.laterDecisions(returns,kit)[0],/收拾出来/);
age(returns,58);CNLocal.year(returns,{log});assert.ok(returns.finances.cohabPay&&returns.finances.savedRent);
assert.equal(returns.finances.rent,0);
const car=make(3);
const target={pref:'上海市',city:'上海'},estimate=CNEconomy.moveCost(car,target);
assert.ok(E.transact(car,'buyCar',{id:'used'}).ok);
assert.equal(estimate-CNEconomy.moveCost(car,target),650);
const regions=[['北京市','北京'],['上海市','上海'],['浙江省','杭州'],['四川省','成都'],['甘肃省','兰州']];
const rents=regions.map(([pref,city])=>CNEconomy.profile({pref,city,rural:false}).rent);
assert.equal(new Set(rents).size,regions.length);
assert.ok(rents[1]>2*rents[3]);
const indicators={move:0,income:0,divorce:0,world:0,graduation:new Set()};
for(let seed=0;seed<200;seed++){
  const l=E.createLife({seed,date:'2026-12-01T12:00:00+08:00',pref:'江苏省'});
  const born=E.birthplace(l);
  for(let a=6;a<75;a++){
    age(l,a);CNFamilyChanges.year(l,log);CNWorld.year(l,log);
    if(a===12){
      l.done.schoolLife=l.done.interest=true;l.queer.enabled=false;
      const story=CNLocal.addDecisions(l,kit)?.[0];
      if(story?.id==='schoolLetter')indicators.graduation.add(story.title);
    }
  }
  if(l.fam.address){indicators.move++;assert.equal(E.birthplace(l),born);}
  if(l.fam.incomeChange)indicators.income++;
  if(l.fam.separation)indicators.divorce++;
  if(l.flags.worldSeen)indicators.world++;
  assert.equal(l.flags.worldSeen?.length||0,new Set(l.flags.worldSeen||[]).size);
}
assert.ok(indicators.move>=22&&indicators.income>=30&&indicators.divorce>=10&&indicators.world>=145);
assert.equal(indicators.graduation.size,8);
console.log('新版通过：育儿分工、拒绝后改选、实际账本、就学与生活费、退休时序、房车、父母变故及国际事件。');
