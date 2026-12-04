const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
for(const [,name] of fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script (?:defer )?src="([^"?]+\.js)(?:\?[^"]*)?"><\/script>/g)){
  if(['data.js','engine.js'].includes(name)||name.startsWith('cn-')&&!['cn-app.js','cn-animation.js','cn-visuals.js'].includes(name))require(path.join(root,name));
}
const E=CNEngine,date='2026-12-02T12:00:00+08:00';
const kit={dec:(l,id,title,text,options)=>({id,title,text,options:options.map((o,i)=>({...o,i}))}),
  opt:(label,hint,apply,w=1)=>({label,hint,apply,w}),log(){}};
const at=(l,n)=>{l.age=n;l.year=l.born.y+n;return l;};
const living=(seed=17,settlement='urban')=>E.createLife({seed,date,settlement,pref:'河南省'});
const clone=l=>E.hydrate(E.serialize(l));

const childhood={urban:new Set(),town:new Set(),rural:new Set()};
for(const place of Object.keys(childhood))for(let seed=1;seed<=90;seed++){
  const l=living(seed,place),history=new Set();
  l.edu.stage='elem';
  for(let n=1;n<=14;n++){
    const text=CNEveryday.pick(at(l,n));
    if(!text)continue;
    assert.ok(!history.has(text));history.add(text);childhood[place].add(text);
  }
  assert.ok(history.size>=12);
  assert.ok(clone(l).done);
}
for(const n of Object.values(childhood))assert.ok(n.size>=28);
assert.ok(new Set(Object.values(childhood).flatMap(s=>[...s])).size>=39);
assert.notDeepEqual(childhood.rural,childhood.urban);

const route=Array.from({length:160},(_,seed)=>at(living(seed,'town'),14))
  .find(l=>CNYouthStories.decisions(l,kit)?.[0].id==='afterSchool_orderSlip');
assert.ok(route);
const start=CNYouthStories.decisions(route,kit)[0],different=clone(route);
E.resolve(different,CNYouthStories.decisions(different,kit)[0],1);
E.resolve(route,start,0);
assert.ok(CNEducation.interests(route,'transport'));
assert.ok(route.flags.youthConnection);
let adult=clone(at(route,23));
const delayed=CNYouthStories.decisions(adult,kit)[0];
assert.match(delayed.text,/送货的人/);
E.resolve(adult,delayed,0);
at(adult,24);
assert.equal(adult.flags.projectExperience.title,'食材配送调度员');
CNCareer.startSearch(adult);
assert.ok(CNCareer.offers(adult).some(o=>o.title==='食材配送调度员'));
assert.equal(CNYouthStories.decisions(at(different,24),kit),null);
const relocated=clone(route);CNCareer.relocate(at(relocated,23),'北京市','北京',false);
assert.equal(CNYouthStories.decisions(relocated,kit),null);
const intern=clone(at(route,23));
intern.edu={stage:'univ',label:'本科',school:'郑州大学',
  campus:{pref:intern.pref,city:intern.city,school:'郑州大学',lodging:'commute'}};
intern.flags.major='transport';intern.flags.gradAge=24;
const internship=CNYouthStories.decisions(intern,kit)[0];
const accept=internship.options.find(o=>o.label.includes('跟着做一个月'));
assert.ok(accept);
const balance=intern.savings;E.resolve(intern,internship,accept.i);
assert.equal(intern.savings,balance+1800);
assert.equal(clone(intern).flags.internship.field,'transport');

const l=at(living(),31);l.spouse={name:'林萌',sex:l.sex==='M'?'F':'M',ageDiff:0,alive:true,marriedAge:26,income:55000};
for(const [i,n] of [31,36,41].entries()){
  at(l,n);l.r.chance=p=>p!==.03;
  const d=CNFamily.birthDecision(l,kit)[0];
  assert.equal(d.id,i?'children_'+(i+1):'children');
  E.resolve(l,d,0);
  assert.ok(l.kids[i].know>0&&l.kids[i].social>0);
  assert.notEqual(CNFamily.birthDecision(l,kit)?.[0]?.id,d.id);
}
assert.equal(new Set(l.kids.map(k=>k.name)).size,3);
assert.equal(clone(l).kids.length,3);
assert.equal(CNFamily.birthDecision(at(l,44),kit),null);
const higher=at(living(),33),lower=at(living(),33),older={birthAge:25},younger={birthAge:25};
higher.eduDone='硕士';higher.stats.know=88;higher.stats.social=85;
lower.eduDone='高中';lower.stats.know=22;lower.stats.social=22;
CNRaising.develop(higher,older,0,8);CNRaising.develop(lower,younger,0,8);
assert.ok(older.know>younger.know&&older.social>younger.social);

function employment(plan){
  const l=at(living(3),31);l.savings=1000000;
  CNCareer.hire(l,{title:'街边门店经营者',kind:'skilled',sector:'self',income:58000});
  assert.ok(E.transact(l,'pensionPlan',{id:plan}).ok);
  for(let n=32;n<=61;n++){at(l,n);CNPension.record(l);}
  return clone(l);
}
const no=employment('none'),resident=employment('resident'),employee=employment('employee');
assert.equal(CNPension.quote(no).monthly,0);
assert.equal(CNPension.quote(resident).resident,true);
assert.equal(CNPension.cost(resident),300);
assert.equal(resident.pension.years,0);
assert.ok(CNPension.quote(employee).monthly>CNPension.quote(resident).monthly);
assert.equal(employee.pension.years,30);
assert.ok(CNPension.cost(employee)>300);
for(const l of [no,resident,employee]){
  const monthly=CNPension.quote(l).monthly;
  assert.equal(CNPension.retire(l).monthly,monthly);
  assert.equal(clone(l).income,monthly*12);
}
const booked=at(living(),30);
CNCareer.hire(booked,{title:'个体厨师',kind:'skilled',sector:'self',income:65000});
booked.savings=50000;at(booked,31);
const opening=booked.savings;CNLocal.year(booked,{log(){}});
assert.equal(booked.finances.pensionCost,300);
assert.equal(booked.savings-opening,booked.finances.balance);

const pay=at(living(),25),quote=()=>CNEconomy.payQuote(pay,'college',1.63,{norm:()=>0});
pay.eduDone='硕士';pay.edu.tier='一本';const regular=quote();
pay.edu.tier='211';const key=quote();
pay.edu.tier='985';const elite=quote();
assert.equal(regular.schoolBonus,0);
assert.ok(regular.income<key.income&&key.income<elite.income);
assert.equal(elite.income-regular.income,elite.schoolBonus);
function business(social){
  const l=at(living(70),31);l.stats.social=social;
  CNCareer.hire(l,{title:'个体维修员',kind:'skilled',sector:'self',income:85000});
  for(let age=32;age<=35;age++)CNCareer.year(at(l,age),()=>{});
  return l.income;
}
assert.ok(business(80)>business(20)*1.18);

const rest=at(living(),5);rest.stats.happy=8;
for(let i=0;i<2;i++){
  let d;
  while((d=E.pendingDecisions(rest)[0]))E.resolve(rest,d,0);
  rest.stats.happy=10;
  assert.ok(E.step(rest));
}
assert.ok(rest.flags.lowMoodYears>=2);
assert.ok(rest.log.some(row=>row.c==='health'&&row.t.includes('健康 −2')));
console.log('通过时间线去重、少年经历接到专业和实习及招聘、多孩、养育、个人参保、院校报价和低心情后果。');
