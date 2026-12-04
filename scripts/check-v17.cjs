const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
for(const [,file] of fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script (?:defer )?src="([^"?]+\.js)(?:\?[^"]*)?"><\/script>/g)){
  if(['data.js','engine.js'].includes(file)||file.startsWith('cn-')&&!['cn-app.js','cn-animation.js','cn-visuals.js'].includes(file))require(path.join(root,file));
}
const E=CNEngine,kit={dec:(l,id,title,text,options)=>({id,title,text,options:options.map((o,i)=>({...o,i}))}),
  opt:(label,hint,apply,w=1)=>({label,hint,apply,w}),log:()=>{}};
const hydrate=l=>E.hydrate(E.serialize(l));
function at(l,age){
  l.age=age;l.year=l.born.y+age;l.finances={year:l.year,balance:0,expense:0};
  return l;
}
function record(seed=518574630,age=30){
  const l=at(E.createLife({seed,date:'2026-12-02T12:00:00+08:00',pref:'北京市',settlement:'urban'}),age);
  l.flags.livesWithParents=false;l.started=true;l.queer.enabled=false;
  l.edu={stage:'work',label:'工作'};l.eduDone='本科';l.savings=60000;
  return l;
}
function choose(l,d,label){
  const option=d?.options.find(o=>label.test(o.label));
  assert.ok(option,d?.id||'missing decision');
  E.resolve(l,d,option.i);
}
function advance(l){assert.ok(E.step(l));return l;}

const studying=record(518574630,12);
studying.edu={stage:'jhs',label:'初中'};studying.done.juniorTutoring=true;
const balanced=hydrate(studying);
studying.focus='学习';
while(E.pendingDecisions(studying).length)E.resolve(studying,E.pendingDecisions(studying)[0],0);
while(E.pendingDecisions(balanced).length)E.resolve(balanced,E.pendingDecisions(balanced)[0],0);
advance(studying);advance(balanced);
assert.ok(Math.abs(studying.stats.know-balanced.stats.know-1)<1e-8);

const resident=record(518574630,19);
resident.edu={stage:'univ',label:'本科在读',campus:{pref:resident.pref,city:resident.city,lodging:'dorm'},funding:{startAge:18,yearsWorked:0}};
resident.flags.gradAge=22;
assert.equal(CNCampusStories.decisions(resident,kit),null);
at(resident,21);
assert.equal(CNCampusStories.decisions(resident,kit)[0].id,'campusDorm');

let repair=0;
for(let seed=0;seed<240;seed++){
  const age=26+Math.floor(CNQueer.draw(seed,0x52455031)*20);
  const l=record(seed,age);
  const isRepair=d=>d?.[0]?.id.startsWith('placeProject_repairs_');
  l.flags.major='law';
  assert.ok(!isRepair(CNCityStories.decisions(l,kit)));
  l.flags.major='technical';
  repair+=Number(!!isRepair(CNCityStories.decisions(l,kit)));
}
assert.ok(repair>=25&&repair<=75,repair);

const visit=record(518574630,27);
CNCareer.relocate(visit,'广东省','深圳');
const visitEvent=CNHomeStories.decisions(visit,kit)?.find(d=>d.id==='homeParentVisit');
assert.ok(visitEvent);
assert.match(visitEvent.presentation.msgs[0],/买了周五的票.*九点/);
assert.equal(visitEvent.presentation.kind,'line');

const grieving=record(518574630,40);
grieving.fam.funeral=[];
grieving.fam.father.alive=false;grieving.fam.father.deathAge=grieving.age+grieving.fam.father.age0;
CNFamily.normalize(grieving).pendingGifts.push({id:'friend_once',name:'好友',kind:'朋友婚礼',text:'朋友邀请你去喝喜酒。'});
CNSociety.onParentDeath(grieving,'father',kit.log);
const death=E.pendingDecisions(grieving)[0];
assert.ok(death.id.startsWith('funeral_father_'));
assert.ok(death.text.includes(grieving.fam.funeral[0].cause));
assert.equal(death.options.length,3);
choose(grieving,death,/小型告别/);
assert.ok(!CNFamily.decisions(grieving,kit)?.[0]?.id.startsWith('gift_'));
at(grieving,41);
assert.ok(!CNFamily.decisions(grieving,kit)?.[0]?.id.startsWith('gift_'));
at(grieving,42);
assert.equal(CNFamily.decisions(grieving,kit)[0].id,'gift_friend_once');

const applicant=record(2654937858,45);
applicant.flags.gradAge=22;
CNCareer.hire(applicant,{title:'财务专员',kind:'college',income:120000});
assert.ok(E.transact(applicant,'jobSearch').ok);
choose(applicant,CNCareer.decisions(applicant,kit)[0],/不再找/);
const paused=hydrate(applicant);
assert.equal(paused.job.title,'财务专员');
assert.equal(paused.employment.search,null);
at(paused,46);CNCareer.leave(paused,1,'layoff');
assert.equal(CNCareer.decisions(paused,kit),null);
assert.ok(E.transact(paused,'jobSearch').ok);
assert.ok(CNCareer.decisions(paused,kit)[0].id.startsWith('jobSearch_'));

const promoted=record(2654937858,25);
CNCareer.hire(promoted,{title:'运输调度专员',kind:'college',income:84000});
at(promoted,32);
let opportunity=CNWorkStories.advancement(promoted,kit)[0];
assert.match(opportunity.text,/运输调度专员.*车|运输调度专员.*路线/);
promoted.r.chance=()=>true;
choose(promoted,opportunity,/竞聘调度组长/);
assert.equal(promoted.job.title,'调度组长');assert.equal(promoted.income,109200);
at(promoted,34);
assert.equal(CNCareer.layoff(promoted,kit.log),false);
at(promoted,promoted.job.nextOpportunity);
opportunity=CNWorkStories.advancement(promoted,kit)[0];
choose(promoted,opportunity,/竞聘站点运营主管/);
assert.equal(promoted.job.title,'站点运营主管');assert.equal(promoted.income,141960);
assert.equal(hydrate(promoted).job.promotions,2);

const specialist=record(371,26);
CNCareer.hire(specialist,{title:'财务专员',kind:'college',income:96000});
at(specialist,33);
opportunity=CNWorkStories.advancement(specialist,kit)[0];
choose(specialist,opportunity,/转做成本管理专员/);
assert.equal(specialist.job.title,'成本管理专员');assert.ok(specialist.income>96000);
const trial=at(hydrate(specialist),34);
choose(trial,CNWorkStories.advancement(trial,kit)[0],/回到原来/);
assert.equal(trial.job.title,'财务专员');assert.equal(trial.income,96000);

const deltas=[];
for(const [pref,city,title,degree] of [
  ['山西省','长治','商店店员','高中'],
  ['北京市','北京','商店店员','高中'],
  ['北京市','北京','软件工程师','高中'],
  ['北京市','北京','软件工程师','硕士']
]){
  const l=record(518574630,30);
  Object.assign(l,{pref,city,eduDone:degree});
  CNCareer.hire(l,{title,kind:'college',income:84000});
  at(l,33);l.r.chance=()=>false;l.r.norm=mean=>mean;
  const rng=l.r;l.r=()=>.6;l.r.chance=rng.chance;l.r.norm=rng.norm;
  CNCareer.year(l,kit.log);deltas.push(l.income-84000);
}
assert.ok(deltas.every((n,i)=>!i||n>deltas[i-1]),deltas.join(','));
assert.ok(deltas[0]>0&&deltas.at(-1)<=Math.round(84000*.072),deltas.join(','));

const buyer=record(2654937858,42);
buyer.savings=1100000;buyer.income=48000;
assert.ok(!CNAssets.canOfferHousing(buyer));
assert.ok(!E.pendingDecisions(buyer).some(d=>d.id==='housing'));
const loan={size:'small',mode:'loan',use:'self'};
assert.ok(!E.transact(buyer,'buyHome',loan).ok);
buyer.income=360000;
assert.ok(CNAssets.canOfferHousing(buyer));
assert.ok(E.transact(buyer,'buyHome',loan).ok);
let paying=at(hydrate(buyer),43),opening=paying.savings,before=paying.debt;
CNLocal.year(paying,kit);
assert.ok(paying.debt<before&&paying.house&&paying.finances.mortgagePay>0);
assert.equal(paying.savings-opening,paying.finances.balance);
let defaulted=at(hydrate(buyer),43);
defaulted.savings=0;defaulted.income=0;defaulted.house.value=1200000;
const events=[];
CNLocal.year(defaulted,{log:(l,c,t)=>events.push(t)});
assert.equal(defaulted.house,null);assert.equal(defaulted.properties.length,0);
assert.ok(defaulted.housingShortfall>0&&defaulted.debt===defaulted.housingShortfall);
assert.ok(events.some(t=>/没能付齐月供.*卖出/.test(t)));
assert.equal(defaulted.savings,defaulted.finances.balance);
defaulted=at(hydrate(defaulted),44);
defaulted.income=300000;
before=defaulted.debt;opening=defaulted.savings;
CNLocal.year(defaulted,kit);
assert.ok(defaulted.finances.shortfallPay>0&&defaulted.debt<before);
assert.ok(defaulted.savings>=0&&defaulted.savings-opening===defaulted.finances.balance);
console.log('通过学习重心、住宿时机、探亲、维修触发、告别和红包间隔、暂停求职、地区及学历调薪、二次晋升、转岗回退、购房门槛与断供售房记账。');
