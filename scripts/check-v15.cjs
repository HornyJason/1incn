const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
for(const [,file] of fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script (?:defer )?src="([^"?]+\.js)(?:\?[^"]*)?"><\/script>/g)){
  if(['data.js','engine.js'].includes(file)||(file.startsWith('cn-')&&!['cn-app.js','cn-animation.js','cn-visuals.js'].includes(file)))require(path.join(root,file));
}
const E=CNEngine;
const kit={
  dec:(l,id,title,text,options)=>({id,title,text,options:options.map((o,i)=>({...o,i}))}),
  opt:(label,hint,apply,w=1)=>({label,hint,apply,w})
};
const make=(seed,settlement,pref='山东省')=>E.createLife({seed,pref,settlement,date:'2026-12-01T12:00:00+08:00'});
const revive=l=>E.hydrate(E.serialize(l));
const age=(l,a)=>{
  l.age=a;l.year=l.born.y+a;l.finances={year:l.year,balance:0,expense:0};
  return l;
};
const worker=(seed,settlement='urban')=>{
  const l=age(make(seed,settlement),26);
  Object.assign(l,{edu:{stage:'work',label:'工作'},eduDone:'本科',income:72000,savings:40000,job:{title:'企业职员',kind:'college',sinceAge:22,salaryHistory:[72000]}});
  l.flags.livesWithParents=false;return l;
};
for(const row of CN_DATA.provinces){
  const l=make(59,'town',row.name);
  assert.ok(l.birthTown&&l.town&&!l.rural&&!l.birthVillage&&!l.villageFamily,row.name);
  assert.equal(l.origin.settlement,'镇区');
  assert.match(E.birthplace(l),/镇$/);
  assert.doesNotMatch(E.birthplace(l),/·|镇区/);
  assert.ok(E.sameHome(revive(l)));
  assert.equal(CNEconomy.profile(l).tier,'镇区');
  const urban={...l,town:null};
  assert.ok(!CNEconomy.sameLocation(l,urban));
  assert.ok(CNEconomy.profile(l).rent<CNEconomy.profile(urban).rent);
  assert.ok(CNEconomy.profile(l).rent>CNEconomy.profile({...urban,rural:true}).rent);
  const income=rural=>CNHousehold.birthIncome({province:row.name,rural,wealth:0});
  const townIncome=CNHousehold.birthIncome({province:row.name,town:l.town,wealth:0});
  assert.ok(townIncome>income(true)&&townIncome<income(false));
}
const randomlyBorn=Array.from({length:1000},(_,seed)=>E.createLife({seed}));
const towns=randomlyBorn.filter(l=>l.birthTown);
assert.ok(towns.length>=100&&towns.length<=200,towns.length);
assert.equal(new Set(randomlyBorn.map(l=>l.origin.settlement)).size,3);
const local=towns.find(l=>CNEconomy.homeCounty(l)),birth=E.birthplace(local);
age(local,5);while(E.pendingDecisions(local).length)E.resolve(local,E.pendingDecisions(local)[0],0);
E.step(local);assert.equal(local.edu.school,local.town.name+'中心小学');
age(local,25);local.edu.stage='work';local.savings=100000;
const seat=CNEconomy.homeCounty(local);
assert.ok(E.transact(local,'moveCity',seat).ok);
assert.equal(local.countySeat,seat.countySeat);assert.equal(local.town,undefined);assert.equal(E.birthplace(local),birth);
age(local,26);
assert.ok(E.transact(local,'moveCity',CNEconomy.returnHome(local)).ok);
assert.equal(local.town.code,local.birthTown.code);assert.ok(E.sameHome(revive(local)));
CNCareer.startSearch(local);
const townOffers=CNCareer.offers(local);
assert.ok(townOffers.length>=3&&townOffers.every(o=>/镇/.test(o.company)));
assert.ok(E.transact(local,'buyHome',{size:'small',mode:'loan',use:'self'}).ok||local.savings<150000);

const repairCount={urban:0,town:0,rural:0};
const youth=new Set();
for(const settlement of Object.keys(repairCount)){
  for(let seed=0;seed<500;seed++){
    const l=age(make(seed,settlement),14);
    if(CNWorkshop.decisions(l,kit))repairCount[settlement]++;
    const d=CNYouthStories.decisions(l,kit)?.[0];
    if(d)youth.add(d.id);
  }
}
assert.equal(repairCount.urban+repairCount.town,0);
assert.ok(repairCount.rural>=20&&repairCount.rural<=50);
assert.equal(youth.size,18);
const rural=age(make(4,'rural'),14);rural.flags.workshopOpening=true;
assert.equal(CNYouthStories.decisions(rural,kit),null);
E.resolve(rural,CNWorkshop.decisions(rural,kit)[0],0);
age(rural,21);assert.ok(CNWorkshop.decisions(rural,kit));
rural.rural=false;assert.equal(CNWorkshop.decisions(rural,kit),null);
const follow=Array.from({length:100},(_,seed)=>age(make(seed,'town'),14)).find(l=>CNYouthStories.decisions(l,kit)?.[0].id==='afterSchool_minibus');
E.resolve(follow,CNYouthStories.decisions(follow,kit)[0],0);
assert.ok(follow.hobbies.includes('交通与物流'));
age(follow,23);
E.resolve(follow,CNYouthStories.decisions(follow,kit)[0],0);
assert.equal(follow.flags.projectExperience.town.code,follow.town.code);

const names=new Set(),entrances=new Set(),middle=new Set(),exits=new Set(),reunions=new Set();
function event(l){return CNHomeStories.decisions(l,kit)?.[0];}
function play(l,id,i=0){const d=event(l);assert.equal(d?.id,id);E.resolve(l,d,i);return d;}
for(let seed=0;seed<150;seed++){
  let l=worker(seed);
  const start=event(l);
  if(start?.id!=='homeRentStart')continue;
  E.resolve(l,start,0);entrances.add(start.title);
  const lease=l.flags.sharedRental,person=l.friends.find(f=>f.id===lease.id);
  names.add(person.name);assert.match(start.text,new RegExp(person.name));
  assert.equal(l.finances.homeStoryOut,lease.deposit);
  assert.equal(CNHomeStories.rentFactor(l),lease.factor);
  l=revive(l);age(l,27);
  const scene=play(l,'homeRentMiddle',0);middle.add(scene.title);
  assert.match(scene.text,new RegExp(person.name));
  age(l,lease.until);
  const d=play(l,'homeRentEnd');exits.add(d.title);
  assert.ok(l.finances.homeStoryIn>0&&l.finances.homeStoryIn<=lease.deposit);
  assert.equal(CNHomeStories.rentFactor(l),1);
  age(l,lease.until+8);
  const again=play(l,'homeRentAgain');reunions.add(again.text.replace(person.name,''));
  assert.match(again.text,new RegExp(person.name));assert.ok(CNHomeStories.referral(l));
  assert.equal(revive(l).friends.find(f=>f.id===lease.id).name,person.name);
}
assert.ok(names.size>40);
assert.deepEqual([entrances.size,middle.size,exits.size,reunions.size],[4,4,4,3]);
const legacy=worker(2),contact=CNSociety.addContact(legacy,'yang-roommate','合租室友',{name:'杨澄',sex:'F'});
legacy.choices.push({id:'homeRentStart',age:26,option:0,label:'旧版合租'});
legacy.done.homeRentStart=true;legacy.flags.sharedRentCity=legacy.pref+'/'+legacy.city;
age(legacy,29);play(revive(legacy),'homeRentEnd',2);
contact.alive=false;play(legacy,'homeRentEnd',2);
assert.equal(legacy.finances.homeStoryIn,1320);

for(const settlement of ['urban','town','rural']){
  const l=worker(44,settlement);l.flags.major='transport';
  l.flags.internship={age:23,pref:l.pref,city:l.city,field:l.flags.major};
  CNCareer.startSearch(l);
  const offer=CNCareer.offers(l).find(o=>o.internshipBonus);
  assert.ok(offer,settlement);assert.match(offer.company,/实习证明/);
  const base=offer.income-offer.internshipBonus;
  assert.equal(offer.internshipBonus,Math.min(12000,Math.round(base*.08)));
  age(l,30);CNCareer.startSearch(l);
  assert.ok(CNCareer.offers(l).every(o=>!o.internshipBonus));
}
console.log('31 省镇区出生、返乡和本地岗位，18 条放学故事及修车限制，多样合租与旧档，普通实习薪资均通过。',{towns:towns.length,repairCount,roommateNames:names.size});
