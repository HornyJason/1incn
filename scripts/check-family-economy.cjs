const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
for(const [,file] of fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script[^>]*\bsrc="([^"?]+\.js)(?:\?[^"]*)?"><\/script>/g)){
  if(file.startsWith('cn-')&&!['cn-visuals.js','cn-animation.js','cn-app.js'].includes(file))require(path.join(root,file));
}
const E=CNEngine,F=CNFamily;
const opt=(label,hint,apply,w=1)=>({label,hint,apply,w});
const kit={dec:(l,id,title,text,options)=>({id,title,text,options:options.map((o,i)=>({...o,i}))}),opt,log(){}};
const born=(seed=77)=>E.createLife({seed,date:'2026-12-04T12:00:00+08:00',pref:'江苏省'});
function at(l,age){l.age=age;l.year=l.born.y+age;return l;}
function couple(age,marriedAge){
  const l=at(born(),age);
  l.sex='F';
  l.spouse={name:'许嘉',sex:'M',ageDiff:0,marriedAge,alive:true,income:60000};
  return l;
}
const baby=l=>F.birthDecision(l,kit)?.[0];
let l=couple(25,24);
assert.equal(baby(l),undefined,'wait until the relationship has been married two years');
at(l,26);
assert.equal(baby(l).id,'children','a young adult family can discuss its plans');
l.r.chance=()=>false;
E.resolve(l,baby(l),0);
assert.equal(l.kids.length,0);
assert.equal(l.kinship.familyPlanning.nextAge,28);
assert.equal(baby(at(l,27)),undefined);
l=E.hydrate(E.serialize(l));
at(l,28);l.r.chance=()=>false;
assert.equal(baby(l).id,'children_retry_1_28');
E.resolve(l,baby(l),0);
at(l,30);l.r.chance=()=>false;
E.resolve(l,baby(l),0);
assert.equal(l.kinship.familyPlanning.attempts,3);
assert.equal(baby(at(l,34)),undefined,'three unsuccessful attempts close this plan');

const waits=couple(26,24);
E.resolve(waits,baby(waits),2);
assert.equal(baby(at(waits,27)),undefined);
at(waits,28);
assert.equal(baby(waits).options.length,2,'a voluntary delay schedules one reminder');
E.resolve(waits,baby(waits),1);
assert.equal(baby(at(waits,31)),undefined,'declining remains a clear choice');
waits.spouse={name:'魏飞',sex:'M',marriedAge:34,alive:true};
assert.equal(baby(at(waits,36)).id,'children_retry_1_36','a new household has its own decision');
const over=couple(43,40);
over.r.chance=()=>false;
E.resolve(over,baby(over),0);
assert.equal(baby(at(over,44)),undefined,'no retry outside the eligible age window');
const old=couple(34,28);
old.done.children=true;
old.choices.push({age:31,id:'children',option:0,label:'试着要一个孩子'});
assert.equal(baby(old).id,'children_retry_1_34','a legacy choice without a birth can lead to the retry');
const dating=at(born(),28);
dating.partner={name:'姚静',sex:dating.sex==='M'?'F':'M',alive:true,sinceAge:26};
dating.done.marriage=true;
dating.choices.push({age:21,id:'marriage',option:3,label:'继续生活'});
assert.equal(F.marriage(dating,kit)[0].id,'marriage_26_28');
dating.choices.push({age:28,id:'marriage_26_28',option:3,label:'继续生活'});
assert.equal(F.marriage(at(dating,29),kit),null,'no automatic annual proposal from the same partner');

const seed=Array.from({length:99},(_,i)=>i+1).find(i=>[30,55].every(y=>CNQueer.draw(i,0x45434f4e+y*71)>.062));
function salary(age,experience,income){
  const l=at(born(seed),age);
  CNCareer.hire(l,{title:'工程师',kind:'skilled',income,sector:'private'});
  l.job.sinceAge=age-2;l.careerYears=experience;
  l.r=Object.assign(()=>.85,{norm:mean=>mean,chance:()=>false});
  CNCareer.year(l,()=>{});
  return l.income/income-1;
}
assert.ok(salary(30,4,64000)>.025);
assert.ok(salary(55,27,64000)<.012);
assert.ok(salary(55,27,220000)<salary(55,27,64000),'ordinary raises plateau around the market wage');
const senior=at(born(),80);
senior.stats.health=40;
const region=CNEconomy.profile(senior);
const expenses=F.laterExpenses(senior,region);
assert.ok(expenses.medical>5000&&expenses.elderCare>8000);
senior.flags.livingWithChild={id:'adult-child'};
senior.kids.push({id:'adult-child',name:'周林',sex:'M',birthAge:43});
assert.ok(F.laterExpenses(senior,region).elderCare<expenses.elderCare);
senior.flags.livingWithChild=null;
senior.spouse={name:'李荣',sex:'F',marriedAge:35,alive:true,income:42000};
assert.equal(F.spouseIncome(senior),42000);
senior.retired=true;senior.edu.stage='work';
CNLocal.year(senior,{log(){}});
assert.ok(senior.finances.medical>=expenses.medical&&senior.finances.elderCare>=expenses.elderCare);
console.log('通过婚育冷却、历史存档、重新成家、工资平台期及医疗和照护账本回归。');
