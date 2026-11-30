const assert=require('node:assert/strict');
for(const name of ['data','engine','cn-data','cn-household','cn-economy','cn-pension','cn-study','cn-finance','cn-world','cn-assets','cn-queer','cn-career','cn-society','cn-family','cn-city-stories','cn-education','cn-local','cn-engine','cn-views'])require('../'+name+'.js');
const E=CNEngine,F=CNFamily,log=(l,c,t)=>l.log.push({age:l.age,year:l.year,c,t,tone:'neutral',note:''});
function make(seed,savings,study){
  const l=E.createLife({seed,date:'2026-11-01T12:00:00+08:00'});
  l.age=49;l.year=l.born.y+l.age;l.savings=savings;
  l.kids=[{name:'小北',sex:'M',birthAge:31,alive:true,interest:'动手制作'}];
  l.r.chance=p=>p===.65&&study;
  F.year(l,log);
  return l;
}
for(const route of ['study','apprentice','work']){
  let l;
  for(let seed=1;seed<=150;seed++){l=make(seed,35000,route==='study');if(l.kids[0].nextStep.route===route)break;}
  const k=l.kids[0],plan=k.nextStep;
  assert.equal(plan.route,route);assert.equal(plan.focus,k.interest);
  const d=E.pendingDecisions(l)[0];
  assert.equal(d.id,'gift_college_'+k.id);assert.match(d.text,/动手制作/);
  const before=l.savings;E.resolve(l,d,0);assert.ok(route==='study'?l.savings===before:l.savings<before);assert.equal(plan.support,'funds');
  assert.equal(F.childExpenses(l),0);
  assert.deepEqual(E.hydrate(E.serialize(l)).kids[0].nextStep,plan);
  l.age++;l.year++;assert.equal(F.childExpenses(l),{study:14400,apprentice:1200,work:0}[route]);
  const old=l.savings;l.savings=35;assert.ok(F.childExpenses(l)<=35);l.savings=old;
  CNLocal.year(l,{log});assert.equal(l.finances.children,F.childExpenses(l));
  for(let age=20;age<=22;age++){
    l.age=31+age;l.year=l.born.y+l.age;F.year(l,log);
    if(route==='study'&&age<22)assert.ok(!plan.completed);
    if(route==='apprentice'&&age>=20)assert.ok(plan.completed);
  }
  assert.match(F.childStatus(k),/设备技术员/);
  assert.equal(F.childExpenses(l),0);assert.ok(F.validChildStep(l,k));
  assert.ok(!F.validChildStep(l,{...k,nextStep:{...plan,focus:'不存在'}}));
  const records=l.log.length;F.year(l,log);assert.equal(l.log.length,records);
}
const poor=make(8,0,true),d=E.pendingDecisions(poor)[0];assert.ok(!d.options.some(o=>o.label.includes('资助')));
E.resolve(poor,d,d.options.find(o=>o.label.includes('自行安排')).i);
assert.equal(poor.kids[0].nextStep.support,'own');poor.age++;assert.equal(F.childExpenses(poor),0);
delete poor.kids[0].nextStep;assert.equal(F.childExpenses(poor),16000);assert.equal(F.childStatus(poor.kids[0]),'曾获大学录取');
console.log('通过孩子成年三条路径、兴趣延续、支持方式、逐年开支与完成年龄、旧档兼容。');
