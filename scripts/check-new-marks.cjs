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

const E=engine;
const tab=(l,id,page)=>CNViews.assetSections(l).find(s=>s.id===id).render(page);
function adult(age=37,seed=7){
  const l=create(seed,1984,{pref:'上海市',settlement:'urban',sex:'F'});
  l.age=age;l.year=l.born.y+age;l.started=true;l.savings=3e7;
  l.flags.livesWithParents=false;
  CNCareer.hire(l,{title:'会计',income:550000,kind:'skilled'});
  if(age>=60){l.retired=true;l.job=null;l.income=50000;}
  return l;
}
const kit={dec:(l,id,title,text,options)=>({id,title,text,options}),opt:(label,hint,apply)=>({label,hint,apply}),log(){}};
for(const age of [29,30,55,60,67,75,76]){
  const l=adult(age);
  assert.match(tab(l,'family'),/领养/);
  const ok=age>=30&&age<=75;
  assert.equal(E.transact(l,'adopt',{}).ok,ok);
  if(!ok)continue;
  const next=clone(l),a=next.kinship.adoption;
  assert.ok(a.childAge<=(age<60?5:15)&&age-a.childAge<=65);
  assert.ok(!E.transact(next,'adopt',{}).ok);
  next.age++;next.year++;
  next.r.chance=()=>true;
  CNFamily.decisions(next,kit)[0].options[0].apply(next);
  assert.ok(next.kids[0].adopted);
  if(age>=60)assert.ok(!CNRaising.careDecision(next,kit));
  clone(next);
}
for(const age of [35,64,79]){
  const l=adult(age),salary=l.income,cash=l.savings;
  assert.match(tab(l,'business'),/自己开一家/);
  assert.ok(E.transact(l,'living',{id:'shop'}).ok);
  const next=clone(l);
  assert.equal(next.income,salary);
  assert.ok(next.living.shop&&next.savings<cash);
  assert.match(tab(next,'business'),/盘出去/);
}
const worker=adult();
worker.eduDone='高中';worker.edu.tier='二本';worker.flags.degree='本科';
worker.edu.funding={startAge:18,yearsWorked:0,outcome:'completed'};
assert.equal(CNStudy.target(worker),'硕士');
assert.doesNotMatch(tab(worker,'daily'),/在职升大专/);
worker.edu.funding.outcome='unfinished';
assert.equal(CNStudy.target(worker),'大专');
worker.edu.stage='grad';worker.flags.degree='硕士';worker.eduDone='本科';delete worker.edu.funding;
assert.equal(CNEconomy.completedDegree(worker),'本科');assert.equal(CNStudy.target(worker),'');
worker.edu.stage='work';worker.eduDone='博士';
assert.equal(CNStudy.target(worker),'');
const buyer=adult(41);
const listings=CNLocal.housing(buyer,kit).options;
assert.ok(listings.some(o=>o.label.includes('老城步梯')));
assert.ok(!listings.some(o=>o.label.includes('普通住房')||o.label.includes('本地两居室')));
listings[0].apply(buyer);
assert.ok(buyer.house.area);
assert.match(tab(buyer,'money','homes'),/重新装修/);
assert.ok(E.transact(buyer,'living',{id:'fit'}).ok);
assert.ok(CNBook.frame(clone(buyer)).decor);
let local=0,away=0,married=false;
for(let seed=1;seed<=160;seed++){
  const l=adult(37,seed);
  l.partner={name:'王旭',sex:'M',sinceAge:29,ageDiff:0,alive:true,hometown:{pref:'北京市',city:'北京',rural:false}};
  if(CNFamily.partnerHome(l).kind!=='rent')away++;
  l.partner.hometown={pref:l.pref,city:l.city,rural:false};
  const offer=CNFamily.partnerHome(l);
  if(offer.kind!=='rent')local++;
  if(!married&&offer.kind==='family'){
    const d=CNFamily.marriage(l,kit,true)[0];
    assert.ok(d.terms.includes(offer.text));
    if(!d.options[0].label.includes('结婚'))continue;
    d.options[0].apply(l);assert.ok(CNFamily.spouseHome(l));
    assert.equal(l.properties.length,0);assert.equal(CNHousehold.housing(l).monthly,0);
    married=true;
  }
}
assert.ok(local>away*2&&married);
for(const seed of [1,10]){
  const source=E.runAuto(create(seed,1984)),saved=E.serialize(source);
  for(const role of CNThreads.cast(source)){
    const next=clone(CNThreads.continueAt(source,role.id));
    assert.equal(next.age,role.age);assert.equal(next.year,role.at);
    assert.ok(next.alive&&next.started&&!CNThreads.catchingUp(next));
    if(!role.rewind)assert.equal(next.year,source.year);
    if(role.kind==='child'&&source.kids[0].nextStep?.school&&role.id==='child-0'){
      assert.equal(next.edu.school,source.kids[0].nextStep.school);
      if(source.kids[0].wedding)assert.equal(next.spouse.name,CNRaising.childPartner(source,source.kids[0]).name);
    }
    clone(E.runAuto(next,next.age+2));
  }
  assert.deepEqual(E.serialize(source),saved);
}
const parent=E.runAuto(create(1,1984));
parent.kids[0].provided={house:{year:2043,amount:1700000,paidInFull:true},car:{year:2046,amount:80000}};
const grown=CNThreads.continueAt(parent,'child-0');
assert.ok(grown.properties.some(h=>h.purchaseYear===2043&&!h.loan));
assert.equal(grown.car.purchaseYear,2046);
assert.equal(grown.savings,CNThreads.continueAt(parent,'child-0').savings);
console.log('新标注回归通过：接档年份、晚年领养、在职与退休创业、进修、婚房、地段选择和装修。');
