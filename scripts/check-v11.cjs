const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
for(const [,name] of html.matchAll(/<script (?:defer )?src="([^"?]+\.js)(?:\?[^"]*)?"><\/script>/g)){
  if(['data.js','engine.js'].includes(name)||(name.startsWith('cn-')&&!['cn-app.js','cn-animation.js','cn-visuals.js'].includes(name)))require(path.join(root,name));
}
const E=CNEngine;
const birth=(seed,settlement='urban')=>E.createLife({seed,date:'2026-12-01T12:00:00+08:00',pref:'江西省',settlement});
function age(l,n){l.age=n;l.year=l.born.y+n;l.finances={year:l.year,balance:0,expense:0};return l;}
function working(seed=1){
  const l=age(birth(seed),30);
  l.edu={stage:'work',label:'工作'};l.eduDone='本科';
  l.job={title:'企业职员',kind:'college',sector:'private',sinceAge:25,salaryHistory:[120000]};
  l.income=120000;l.savings=100000;l.flags.livesWithParents=false;l.done={career:true,housing:true};
  return l;
}
const kit={dec:(l,id,title,text,options)=>({id,title,text,options:options.map((o,i)=>({...o,i}))}),opt:(label,hint,apply)=>({label,hint,apply,w:1})};
const story=(l,id)=>{const d=CNHomeStories.decisions(l,kit)?.[0];assert.equal(d?.id,id);return d;};
const play=(l,id,i=0)=>E.resolve(l,story(l,id),i);
const seedFor=(id,n,kind)=>Array.from({length:100},(_,i)=>i).find(i=>CNHomeStories.decisions(age(birth(i,kind),n),kit)?.[0].id===id);
const chair=age(birth(seedFor('homeChair',5,'rural'),'rural'),5);play(chair,'homeChair');
const oldChair=E.hydrate(E.serialize(chair));delete oldChair.flags.homeMealBox;
assert.match(story(age(oldChair,32),'homeChairClaim').text,/矮椅子/);
assert.equal(chair.flags.homeMealBox,true);
assert.match(story(age(chair,32),'homeChairClaim').text,/搪瓷|饭盒/);
play(chair,'homeChairClaim');assert.equal(CNHomeStories.careContact(chair),'舅舅');
assert.equal(E.hydrate(E.serialize(chair)).friends.find(f=>f.id==='chair-uncle').ageDiff,22);
age(chair,44);play(chair,'homeChairAgain');assert.match(CNViews.recollections(chair),/给地里送饭的搪瓷盒/);
const key=age(birth(seedFor('homeKey',7)),7);play(key,'homeKey');
const neighbor=key.friends.find(f=>f.id==='zhou-402');
assert.equal(E.hydrate(E.serialize(key)).friends.find(f=>f.id==='zhou-402').ageDiff,27);
age(key,26);
const alone=E.hydrate(E.serialize(key));play(alone,'homeKeyReturn',1);
assert.equal(CNHomeStories.careContact(alone),'');
play(key,'homeKeyReturn');assert.equal(key.finances.homeStoryOut,180);assert.equal(neighbor.lastContactAge,26);
assert.equal(CNHomeStories.careContact(key),'周姨');
age(key,31);play(key,'homeKeyAgain');
const breakfast=age(birth(seedFor('homeBreakfast',8)),8);play(breakfast,'homeBreakfast');
age(breakfast,23);play(breakfast,'homeBreakfastReturn');assert.equal(breakfast.finances.homeStoryIn,480);
age(breakfast,27);play(breakfast,'homeBreakfastAgain');
const rent=Array.from({length:100},(_,i)=>working(i)).find(l=>CNHomeStories.decisions(l,kit)?.[0].id==='homeRentStart');
play(rent,'homeRentStart');
const lease=rent.flags.sharedRental;
assert.equal(rent.finances.homeStoryOut,lease.deposit);assert.equal(rent.finances.balance,-lease.deposit);
age(rent,31);
CNLocal.year(rent,{log(){}});
assert.equal(rent.finances.rent,Math.round(E.cityProfile(rent).rent*12*lease.factor));
const original=rent.city;rent.city='南昌';if(original==='南昌')rent.city='赣州';
assert.equal(CNHomeStories.rentFactor(rent),1);rent.city=original;
age(rent,lease.until);play(rent,'homeRentEnd',2);assert.ok(rent.finances.homeStoryIn>0&&rent.finances.homeStoryIn<=lease.deposit);
assert.equal(CNHomeStories.rentFactor(rent),1);
age(rent,lease.until+8);play(rent,'homeRentAgain');
CNCareer.startSearch(rent);assert.ok(CNCareer.offers(rent).some(o=>o.company.includes('合租过的朋友')));
age(rent,lease.until+16);CNCareer.startSearch(rent);assert.ok(!CNCareer.offers(rent).some(o=>o.company.includes('合租过的朋友')));
const visit=working(5);CNCareer.relocate(visit,'北京市','北京');play(visit,'homeParentVisit',1);
age(visit,38);play(visit,'homeParentVisitAgain');
assert.equal(visit.finances.homeStoryOut,1400);
assert.ok(CNHomeStories.parentKnowsCity(visit));
assert.equal(CNHomeStories.parentKnowsCity({...visit,city:'上海'}),false);
const care=(type,n=42)=>{
  const l=age(working(),n);l.fam.parentCare={type,key:'mother',onset:n};
  return l;
};
const select=(l,re)=>{
  const d=E.pendingDecisions(l)[0],o=d.options.find(o=>re.test(o.label));
  assert.ok(o,[d.id,re]);
  E.resolve(l,d,o.i);return d;
};
for(const [type,kind,pattern] of [['steady','line',/复诊/],['hidden','notice',/瞒着/],['sudden','call',/晕倒/],['late','call',/癌症晚期/]]){
  let l=care(type);
  if(type==='steady'||type==='hidden'){
    l.fam.father.health=64;l.fam.siblings=[];
    const first=E.pendingDecisions(l)[0];assert.equal(first.id,'careLead');
    E.resolve(l,first,0);assert.equal(l.finances.care,250);
    assert.notEqual(E.pendingDecisions(l)[0]?.id,'parentCare');
    age(l,43);
    assert.ok(E.pendingDecisions(l)[0].options.some(o=>o.label.includes('轮班')));
  }
  const d=E.pendingDecisions(l)[0];assert.equal(d.id,'parentCare');assert.match(d.title+d.text,pattern);
  assert.equal(CNInteractions.describe(l,d).kind,kind);
  select(l,/留在现居地/);
  l=E.hydrate(E.serialize(l));
  age(l,l.age+1);assert.equal(CNParentCare.annualCost(l),900);
  const review=select(l,/重新分工/);assert.equal(review.id,'careReview');
  assert.equal(CNParentCare.annualCost(l),0);
}
const late=care('late');
select(late,/减班/);
assert.equal(CNEconomy.earned(late),120000);
late.r.chance=()=>false;
assert.ok(E.step(late));assert.equal(late.finances.care,2400);assert.equal(late.finances.gross,Math.round(late.income*.75));
select(late,/留一个晚上/);
assert.ok(E.step(late));assert.equal(late.fam.mother.alive,false);assert.match(E.pendingDecisions(late)[0].text,/下周复诊/);
select(late,/小型告别/);
assert.match(late.fam.remembrance[0].memory,/语音/);
const bad=E.serialize(late);bad.fam.parentCare.plan='invalid';assert.throws(()=>E.hydrate(bad));
const moved=care('sudden');
CNCareer.relocate(moved,'北京市','北京');CNCareer.hire(moved,{title:'企业职员',kind:'college',income:120000});
select(moved,/搬回老家/);
assert.equal(E.sameHome(moved),true);assert.equal(moved.job,null);
assert.equal(moved.employment.search.since,moved.age);
const temporary=care('sudden');
CNCareer.relocate(temporary,'北京市','北京');CNCareer.hire(temporary,{title:'企业职员',kind:'college',income:120000});
temporary.flags.parentsTriedCity={pref:temporary.pref,city:temporary.city};
select(temporary,/接到城里/);assert.equal(temporary.finances.care,2200);
age(temporary,temporary.age+1);assert.equal(CNEconomy.earned(temporary),108000);
assert.equal(CNParentCare.annualCost(temporary),6800);
assert.match(CNViews.assetSections(temporary).find(s=>s.id==='family').render(),/接到城里短住/);
const oldWedding=age(birth(11),17);
oldWedding.kinship.gifts.push({age:17,to:'sibling_0',name:'唐奕辰',amount:200,occasion:'兄弟姐妹婚礼'});
assert.equal(E.hydrate(E.serialize(oldWedding)).kinship.gifts[0].age,17);
console.log('五条跨年龄故事、实际租金和岗位、四种父母照护、迁居与工资账本、选择后的送别和存档均通过。');
