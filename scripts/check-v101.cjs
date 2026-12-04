const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
for(const [,name] of html.matchAll(/<script (?:defer )?src="([^"?]+\.js)(?:\?[^"]*)?"><\/script>/g)){
  if(['data.js','engine.js'].includes(name)||(name.startsWith('cn-')&&!['cn-app.js','cn-animation.js','cn-visuals.js'].includes(name)))require(path.join(root,name));
}
assert.doesNotMatch(html,/btnRural|openingSettlement|出生在农村/);
const E=CNEngine;
const start=(seed,options={})=>E.createLife({seed,date:'2026-12-01T12:00:00+08:00',...options});
const age=(l,n)=>{l.age=n;l.year=l.born.y+n;return l;};
const kit={dec:(l,id,title,text,options)=>({id,title,text,options:options.map((o,i)=>({...o,i}))}),opt:(label,hint,apply)=>({label,hint,apply,w:1})};

const types={toddler:new Set(),preschool:new Set(),firstDay:new Set(),birthdays:new Set()};
const dayAges=new Set();
let ruralBirths=0;
for(let seed=0;seed<600;seed++){
  let l=start(seed);
  const bornRural=l.rural;
  ruralBirths+=l.rural;
  while(l.alive&&l.age<6){
    const d=E.pendingDecisions(l)[0];
    if(!d){E.step(l);continue;}
    if(d.id==='toddlerMoment'||d.id==='preschoolPlay'){
      const type=d.id==='toddlerMoment'?'toddler':'preschool';
      types[type].add(d.title);
      if(type==='toddler')assert.ok(l.age>=1&&l.age<=4);
      assert.equal(E.pendingDecisions(E.hydrate(E.serialize(l)))[0].title,d.title);
      assert.equal(new Set(d.options.map(o=>o.hint)).size,d.options.length);
    }
    E.resolve(l,d,0);
  }
  if(l.age>=5){
    assert.equal(l.choices.filter(c=>c.id==='toddlerMoment').length,1);
    const school=l.log.filter(e=>e.c==='school'&&e.age<6);
    assert.equal(school.length,bornRural?0:1);
    if(school.length){types.firstDay.add(school[0].t);dayAges.add(school[0].age);}
  }
  const birthday=l.log.find(e=>e.age===1&&e.c==='family'&&e.t.includes('周岁'));
  if(birthday)types.birthdays.add(birthday.t);
}
assert.ok(ruralBirths>150&&ruralBirths<260);
assert.equal(types.toddler.size,11);
assert.ok(types.preschool.size>=15);
assert.equal(types.firstDay.size,12);assert.deepEqual([...dayAges].sort(),[3,4]);
assert.equal(types.birthdays.size,8);

const rural=age(start(11,{settlement:'rural',pref:'江西省'}),36);
rural.edu.stage='work';rural.eduDone='本科';rural.flags.major='education';
rural.workshop={route:'listen',practised:true,city:rural.city,pref:rural.pref,master:'赵师傅'};
rural.flags.projectExperience={title:'乡土口述资料员',field:'education',city:rural.city,pref:rural.pref,age:33};
CNCareer.startSearch(rural);
Object.assign(rural.employment.search,{offersAge:rural.age,applied:[],offers:[{
  id:0,title:'口述访谈项目助理',company:'本地企业',kind:'skilled',income:50000
}]});
const old=E.hydrate(E.serialize(rural));
assert.equal(CNWorkshop.referral(old),null);
const refreshed=CNCareer.offers(old);
assert.ok(refreshed.length>=3&&refreshed.every(o=>!/(访谈|口述|策展|助理)/.test(o.title)));
assert.ok(refreshed.every(o=>/镇|工厂/.test(o.company)));
old.workshop.route='repair';CNCareer.startSearch(old);
assert.ok(CNCareer.offers(old).some(o=>o.title==='镇上自行车维修工'));
old.rural=false;CNCareer.startSearch(old);old.workshop.route='listen';delete old.flags.projectExperience;
assert.ok(CNCareer.offers(old).some(o=>o.title==='口述访谈项目助理'));

const oldProject=age(start(2,{settlement:'rural',pref:'四川省'}),37);
oldProject.edu.stage='work';oldProject.city='成都';
oldProject.choices.push({id:'placeProject_irrigation_成都',option:1,label:'记下沿渠人家对水路的叫法',age:36});
const echo=CNCityStories.decisions(oldProject,kit)[0];
assert.equal(echo.id,'placeFollow_irrigation');
assert.ok(!echo.options.some(o=>o.label.includes('岗位')||o.label.includes('口述资料员')));

const fruit=age(start(2,{settlement:'rural',pref:'山东省'}),35);
fruit.edu.stage='work';fruit.city='烟台';
CNCareer.hire(fruit,{title:'农机维修工',kind:'skilled',income:62000});
fruit.choices.push({id:'placeProject_orchard_烟台',option:0,label:'跟一轮分选和装箱',age:34});
const job=fruit.job,initial=fruit.savings,d=CNCityStories.decisions(fruit,kit)[0];
fruit.finances={year:fruit.year,balance:0,expense:0};
E.resolve(fruit,d,0);
assert.equal(fruit.job,job);assert.equal(fruit.savings-initial,1800);
assert.equal(fruit.finances.sideJobs,1800);assert.equal(fruit.finances.balance,1800);
console.log('幼儿互动 '+types.toddler.size+' 个，学龄前情境 '+types.preschool.size+' 个，600 局中随机农村出生 '+ruralBirths+' 局。旧档岗位刷新、果季打短工和口述回忆边界均通过。');
