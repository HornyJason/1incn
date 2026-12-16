const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const {parseHTML}=require('linkedom');
const root=path.resolve(__dirname,'..');
for(const [,file] of fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script (?:defer )?src="(cn-[^"?]+\.js)/g)){
  if(!['cn-app.js','cn-animation.js','cn-visuals.js'].includes(file))require(path.join(root,file));
}
const engine=CNEngine,people=CNPeople;
function at(life,age){
  life.age=age;
  life.year=life.born.y+age;
  delete life.calendar;
  life.finances={year:life.year,expense:0,balance:0};
  return life;
}
function sample(seed=12){
  const life=engine.createLife({seed,date:'2026-12-12T12:00:00+08:00'});
  life.edu.stage='work';
  life.savings=80000;
  return at(life,29);
}
const act=(life,id,action)=>engine.transact(life,'people',{id,action}).ok;
const row=(life,id)=>people.roster(life).find(person=>person.id===id);
const restore=life=>engine.hydrate(engine.serialize(life));
const old=engine.serialize(sample());
delete old.people;
const life=engine.hydrate(old);
assert.ok(life.people);
assert.equal(people.memories(life).length,0);
assert.ok(row(life,'desk').role.includes('小学'));
assert.equal(row(at(sample(),10),'school'),undefined);
const tab=CNViews.assetSections(life).find(page=>page.id==='people');
const saved=engine.serialize(life);
const {document}=parseHTML('<main>'+tab.render()+'</main>');
assert.deepEqual(engine.serialize(life),saved);
const chat=[...document.querySelectorAll('[data-asset="people"]')].find(element=>{
  const args=JSON.parse(element.dataset.args);
  return args.id==='desk'&&args.action==='talk';
});
assert.ok(chat&&!chat.disabled);
const original=row(life,'desk').bond;
assert.ok(engine.transact(life,chat.dataset.asset,JSON.parse(chat.dataset.args)).ok);
assert.equal(engine.freeTime(life),2);
assert.ok(row(life,'desk').bond>original);
assert.equal(act(life,'mother','talk'),false);
assert.ok(act(life,'father','visit'));
assert.equal(act(life,'father','visit'),false);
assert.equal(engine.freeTime(life),1);
assert.ok(act(life,'mother','visit'));
assert.equal(act(life,'desk','visit'),false);
assert.equal(engine.freeTime(life),0);
assert.equal(people.memories(restore(life)).length,2);
const malformed=engine.serialize(life);
malformed.people.ties[0].bond=50;
assert.throws(()=>engine.hydrate(malformed));
assert.equal(act(life,'__proto__','visit'),false);
life.friends[0].name='<img src=x onerror=alert(1)>';
assert.equal(tab.render().includes('<img'),false);
life.fam.father.alive=false;
assert.ok(!row(life,'father'));
assert.ok(people.roster(life,true).find(entry=>entry.id==='father'));
life.alive=false;
assert.ok(people.roster(life).length);
assert.equal(act(life,'mother','visit'),false);

const away=sample();
Object.assign(away,{pref:'辽宁省',city:'大连',town:undefined,savings:100});
assert.equal(act(away,'father','visit'),false);
assert.equal(engine.freeTime(away),2);
away.savings=1000;
assert.ok(act(away,'father','visit'));
assert.equal(away.savings,100);
assert.equal(away.finances.homeStoryOut,900);
assert.equal(away.finances.balance,-900);
assert.equal(away.finances.expense,900);
const declined=sample();
assert.ok(act(declined,'desk','talk'));
assert.ok(act(declined,'desk','decline'));
assert.equal(act(declined,'desk','lend'),false);
assert.equal(act(at(declined,30),'desk','decline'),false);
assert.equal(declined.savings,80000);
for(const seed of [2,12,16]){
  const life=sample(seed);
  assert.ok(act(life,'desk','talk'));
  assert.ok(act(life,'desk','lend'));
  assert.equal(life.savings,78000);
  assert.equal(act(life,'desk','lend'),false);
  assert.ok(act(life,'desk','work'));
  assert.equal(act(life,'school','work'),false);
  assert.equal(people.referrals(life).length,seed===16?0:1);
  if(seed===12){
    CNCareer.startSearch(life);
    assert.ok(CNCareer.offers(life).some(job=>job.company===life.friends[0].name+'介绍'));
    assert.equal(people.referrals(life,{...life,city:'大连'}).length,0);
  }
  const loaded=restore(life);
  people.year(at(loaded,30),()=>{});
  assert.equal(loaded.savings,78000);
  people.year(at(loaded,31),()=>{});
  people.year(loaded,()=>{});
  if(seed!==16)assert.equal(loaded.savings,seed===2?80000:78000);
  assert.equal(loaded.savings-78000,loaded.finances.balance);
  assert.equal(people.referrals(at(loaded,32)).length,0);
}

const kit={
  opt:(label,hint,apply,w=1)=>({label,hint,apply,w}),
  dec:(life,id,title,text,options)=>({id,title,text,options:options.map((option,i)=>({...option,i}))}),
  log(){}
};
for(const route of ['both','solo','apart']){
  const couple=sample();
  couple.friends[0].sex=couple.sex;
  CNSociety.beginRelationship(couple,couple.friends[0]);
  assert.equal(people.roster(couple).filter(person=>person.id==='desk').length,1);
  assert.equal(row(couple,'desk').kind,'partner');
  assert.equal(people.decisions(couple,kit),null);
  at(couple,34);
  const [decision]=people.decisions(couple,kit);
  assert.equal(decision.options.length,3);
  decision.options[['both','solo','apart'].indexOf(route)].apply(couple);
  assert.equal(people.decisions(couple,kit),null);
  assert.equal(engine.freeTime(couple),route==='both'?1:2);
  assert.equal(couple.people.plans[0].route,route);
  if(route==='apart')assert.ok(people.relationshipFactor(couple)>1);
  const corrupted=engine.serialize(couple);
  corrupted.people.plans[0].activity='constructor';
  assert.throws(()=>engine.hydrate(corrupted));
  const next=restore(couple);
  at(next,35);
  if(route==='solo'){
    assert.match(people.render(next),/问问.*的事/);
    assert.ok(act(next,'desk','talk'));
    assert.doesNotMatch(next.log.at(-1).t,/undefined/);
  }
  people.year(at(next,36),()=>{});
  assert.ok(next.people.plans[0].closed);
  if(route==='both')assert.ok(next.hobbies.length>couple.hobbies.length);
  if(route!=='apart')assert.ok(people.relationshipFactor(next)<1);
  assert.equal(people.memories(restore(next)).length,2);
}
const focused=sample();
focused.focus='家人';
for(let age=30;age<=42;age++)people.year(at(focused,age),()=>{});
assert.equal(people.trait(focused).name,'恋家');
assert.ok(restore(focused).people);
const student=sample();
student.choices.push({age:13,id:'juniorTutoring',option:0},{age:16,id:'highTutoring',option:0});
assert.equal(people.trait(student).name,'好胜');
const study=at(sample(),10),knowledge=study.stats.know;
assert.ok(act(study,'desk','talk'));
assert.ok(act(study,'desk','study'));
assert.equal(study.stats.know,knowledge+2);
assert.match(study.log.at(-1).t,/知识 \+2/);
assert.equal(engine.freeTime(study),1);
const formerClassmate=restore(study);
assert.equal(act(at(formerClassmate,11),'desk','study'),false);
assert.ok(act(at(formerClassmate,24),'desk','work'));
assert.match(formerClassmate.log.at(-1).t,/放学一起做题/);
const noStudy=at(sample(),10);
assert.ok(act(noStudy,'desk','talk'));
assert.ok(act(noStudy,'desk','decline'));
assert.equal(act(at(restore(noStudy),11),'desk','study'),false);
const gifted=sample();
assert.ok(engine.transact(gifted,'gift',{id:'friend-desk',amount:CNFamily.amounts(gifted)[0]}).ok);
assert.equal(row(gifted,'desk').bond,3);
assert.equal(people.memories(gifted).length,1);

function family(seed=2,year=1975,pref='江苏省',settlement='urban'){
  const life=engine.createLife({seed,eraYear:year,date:'2026-12-12T12:00:00+08:00',pref,settlement,sex:'F'});
  at(life,32);
  life.edu.stage='work';
  life.savings=80000;
  life.spouse={name:'陈东',sex:'M',ageDiff:0,marriedAge:24,alive:true,income:60000,
    hometown:{pref,city:life.birthCity,rural:settlement==='rural'}};
  life.kids=[{name:'小贝',birthAge:26,sex:'F',alive:true,know:34}];
  CNFamily.normalize(life);
  return life;
}
const nextChild=life=>CNFamily.birthDecision(life,kit)?.[0];
for(const [seed,opens] of [[2,2016],[1,2014],[13,2011]]){
  const couple=family(seed);
  const wait=nextChild(couple);
  assert.match(wait.id,/^familyJacket_/);
  engine.resolve(couple,wait,0);
  assert.equal(couple.kinship.familyPlanning.nextAge,opens-couple.born.y);
  const loaded=restore(couple);
  assert.equal(nextChild(at(loaded,opens-loaded.born.y-1)),undefined);
  const again=nextChild(at(loaded,opens-loaded.born.y));
  assert.match(again.text,/小棉袄/);
  assert.match(again.text,opens===2011?/都是独生子女/:opens===2014?/单独两孩/:/两个孩子/);
  engine.resolve(loaded,again,1);
  assert.equal(nextChild(at(loaded,loaded.age+1)),undefined);
  assert.ok(restore(loaded).kinship);
}
const older=family(2,1965);
engine.resolve(older,nextChild(older),0);
const message=[];
at(older,older.kinship.familyPlanning.nextAge);
CNFamily.year(older,(_life,_kind,text)=>message.push(text));
assert.ok(message.some(text=>text.includes('袖口')));
assert.equal(older.kinship.familyPlanning.held,undefined);
assert.equal(nextChild(older),undefined);
const sewing=family();
engine.resolve(sewing,nextChild(sewing),2);
assert.equal(sewing.kids[0].know,38);
assert.equal(sewing.kids[0].interest,'动手制作');
assert.equal(engine.freeTime(sewing),1);
assert.equal(nextChild(at(sewing,42)),undefined);
const rural=family(2,1975,'湖南省','rural');
assert.equal(nextChild(rural).id,'children_2');
assert.match(nextChild(rural).text,/姑娘/);
rural.kids[0].sex='M';
assert.match(nextChild(rural).id,/^familyJacket_/);
const southwest=family(2,1975,'云南省','rural');
southwest.kids[0].sex='M';
assert.equal(nextChild(southwest).id,'children_2');
const third=family(2,1985);
third.kids.unshift({name:'小梅',sex:'F',birthAge:23,alive:true});
CNFamily.normalize(third);
assert.match(nextChild(third).id,/^familyBunk_/);
engine.resolve(third,nextChild(third),0);
assert.equal(nextChild(at(third,35)),undefined);
assert.match(nextChild(at(third,36)).text,/三孩/);
assert.ok(restore(third).kinship.familyPlanning.held);
for(const [year,item] of [[1972,'花被面'],[1981,'自行车'],[1985,'缝纫机'],[1991,'彩电'],[1996,'照相机']]){
  const life=at(family(2,year-23),23);
  life.partner={...life.spouse,sinceAge:20};
  delete life.partner.marriedAge;
  life.spouse=null;
  life.kids=[];
  const [decision]=CNFamily.marriage(life,kit,true);
  assert.ok(decision.options[0].label.includes(item));
  assert.doesNotMatch(JSON.stringify(decision),/婚房|代步车|房贷/);
  engine.resolve(life,decision,0);
  assert.ok(life.spouse);
  assert.equal(life.spouse.income,Math.round(60000*CNEras.rates(life).wage));
  assert.equal(life.wallet.mode,"joint");
  assert.equal(life.savings-80000,life.wallet.otherStart-life.finances.weddingCost);
  assert.equal(life.finances.balance,life.wallet.otherStart-life.finances.expense);
  const loaded=restore(life);
  assert.equal(loaded.spouse.income,life.spouse.income);
  const logs=[];
  CNFamily.year(at(loaded,29),(_life,_kind,text)=>logs.push(text));
  assert.ok(logs.length);
}
function newborn(settlement){
  const life=family(2,1950,'江苏省',settlement);
  life.kids.push({name:'小青',birthAge:life.age,sex:'M',alive:true});
  CNFamily.normalize(life);
  return life;
}
for(const settlement of ['rural','urban']){
  const infant=newborn(settlement);
  const care=CNRaising.careDecision(infant,kit)[0];
  assert.match(care.options[2].label,settlement==='rural'?/请邻居/:/街道托儿所/);
  assert.doesNotMatch(JSON.stringify(care),/全职育儿嫂/);
  engine.resolve(infant,care,2);
  const next=at(restore(infant),33);
  assert.equal(CNRaising.careExpense(next),CNRaising.quote(next)*12);
  assert.match(CNRaising.careLabel(next),settlement==='rural'?/邻居/:/托儿所/);
}
const grandpa=newborn('urban');
assert.match(CNRaising.careDecision(grandpa,kit)[0].options[3].label,/妈妈/);
grandpa.stats.social=100;
assert.ok(act(grandpa,'father','visit'));
const familyCare=CNRaising.careDecision(grandpa,kit)[0];
assert.match(familyCare.options[3].label,/爸爸/);
engine.resolve(grandpa,familyCare,3);
assert.equal(restore(grandpa).kinship.childcare.key,'father');
const machinist=at(family(2,1957),44);
machinist.kids[0].interest='动手制作';
const oldChance=machinist.r.chance;
machinist.r.chance=()=>true;
CNFamily.year(machinist,()=>{});
machinist.r.chance=oldChance;
assert.match(CNFamily.childStatus(machinist.kids[0]),/机械制造在读/);
assert.doesNotMatch(CNFamily.childStatus(restore(machinist).kids[0]),/智能制造/);
const divorced=engine.runAuto(engine.createLife({seed:4501,eraYear:1965,date:'2026-12-12T12:00:00+08:00'}),10);
assert.ok(divorced.log.some(row=>row.t.includes('以后你跟我住')));
assert.ok(!divorced.log.some(row=>row.t.includes('跟自己住')));
const oldHouse=engine.createLife({seed:2,eraYear:1950,settlement:'rural'});
assert.equal(oldHouse.fam.estate.homeValue,Math.round(CNEconomy.profile(oldHouse).homePrice*.8));
const oldChild=at(family(2,1950),33);
assert.ok(CNFamily.childExpenses(oldChild)<5000);
const pictureBook=CNFamily.decisions(oldChild,kit)[0];
assert.match(pictureBook.text,/小人书/);
engine.resolve(oldChild,pictureBook,0);
assert.equal(oldChild.kids[0].social,32);
const radio=CNFamily.decisions(at(oldChild,40),kit)[0];
assert.match(radio.text,/广播站/);
engine.resolve(oldChild,radio,0);
assert.equal(oldChild.kids[0].social,35);
const childhood=[];
CNFamily.year(at(restore(oldChild),41),(_life,_kind,text)=>childhood.push(text));
assert.ok(childhood.some(text=>text.includes('画圈的地方')));
const birth=family();
birth.kids=[];
birth.spouse.ageDiff=1;
engine.resolve(birth,nextChild(birth),0);
birth.spouse=null;
assert.deepEqual(restore(birth).kids[0].otherParent,{name:'陈东',sex:'M',ageDiff:1,income:60000});
assert.ok(CNFamily.validParents(birth));
for(const fields of [{name:{}},{ageDiff:66},{sex:'Other'},{income:-2}]){
  const malformed=engine.serialize(birth);
  Object.assign(malformed.kids[0].otherParent,fields);
  assert.equal(CNFamily.validParents(malformed),false);
  assert.throws(()=>engine.hydrate(malformed));
}
for(const together of [false,true]){
  const home=family(2,1992);
  home.kids=[];
  home.spouse=together?{...home.spouse,name:'陈宁',sex:'F'}:null;
  assert.ok(engine.transact(home,'adopt',{}).ok);
  const approval=CNFamily.decisions(at(home,33),kit)[0];
  home.r.chance=()=>true;
  engine.resolve(home,approval,0);
  assert.ok(home.kids[0].know>0);
  home.alive=false;
  const child=restore(CNThreads.start(home,'child-0'));
  const parents=people.roster(child,true).filter(person=>person.kind==='parent');
  assert.equal(parents.length,together?2:1);
  assert.ok(parents.every(person=>person.role==='妈妈'));
  assert.equal(parents.some(parent=>parent.name==='陈宁'),together);
}
console.log('亲友相处通过，含联系人、空档、借还、工作介绍、伴侣分歧、性格变化与旧档。');
console.log('家庭年代通过，含城乡差异、生育窗口、旧式婚事、照护和家用、子女爱好、领养后换视角与亲属身份。');
