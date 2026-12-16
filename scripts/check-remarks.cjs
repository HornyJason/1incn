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

const E=engine,quiet=()=>{},adult=()=>E.runAuto(create(5,1989),36);
const act=(l,key,args)=>{const res=E.transact(l,key,args);assert.ok(res.ok,res.message)};
const kit={dec:(l,id,title,text,options)=>({id,title,text,options}),opt:(label,hint,apply)=>({label,hint,apply})};

let pupil=E.runAuto(create(1,2003),17);
pupil.stats.know=92;E.runAuto(pupil,18);
const choose=(id,pattern)=>{
  const d=E.pendingDecisions(pupil)[0];assert.equal(d.id,id);
  const option=d.options.find(o=>pattern.test(o.label));assert.ok(option);
  E.resolve(pupil,d,option.i);pupil=clone(pupil);
};
choose('major',/复读/);assert.ok(E.step(pupil));
choose('examAgain_19',/答完/);
assert.equal(E.pendingDecisions(pupil)[0].id,'majorAgain');
assert.ok(!E.pendingDecisions(pupil)[0].options.some(o=>/复读/.test(o.label)));

const H=CNHousehold;
const local=E.runAuto(create(6,1994),28);
assert.ok(local.flags.livesWithParents);
assert.match(local.fam.home,/租/);assert.ok(H.housing(local).monthly>0);
act(local,'hostParents',{id:'rent'});H.settleLocal(local);
assert.ok(!local.flags.livesWithParents);
act(local,'hostParents',{id:'return'});assert.ok(clone(local).flags.livesWithParents);
const away=adult();assert.ok(H.parentsAway(away));act(away,'hostParents',{id:'both'});
assert.ok(!H.parentsAway(away));
assert.equal(H.housing(away,{addParents:['mother']}).monthly,H.housing(away).monthly);
assert.equal(H.housing(away,{addParents:['mother']}).rooms,H.housing(away).rooms);

let family=E.runAuto(create(11,1992),32);
const count=family.kids.length;
act(family,'tryChild',{});assert.equal(clone(family).kids.length,count+1);
assert.ok(!E.transact(family,'tryChild',{}).ok);
let parent=E.runAuto(create(5,1970),61);parent.savings=1e8;
const n=parent.properties.length;
for(const id of ['childCar_0','childHouse_0'])act(parent,'living',{id});
parent=clone(parent);const k=parent.kids[0];
assert.ok(k.provided.car&&k.provided.house);
assert.equal(n,parent.properties.length);
assert.doesNotMatch(CNViews.assets(parent),/childHouse_0|childCar_0/);
k.sex='M';parent.age+=5;parent.year+=5;parent.choices=[];
let proposal;
for(let seed=1;seed<=100&&!proposal;seed++){
  parent.seed=seed;
  proposal=CNLiving.decisions(parent,kit)?.find(d=>d.id==='wealth_childWedding_0');
}
assert.ok(proposal);assert.doesNotMatch(proposal.text,/首付|买车/);
proposal.options[0].apply();assert.ok(k.wedding.amount);

const trip=adult();trip.savings=1e7;
act(trip,'buyCar',{id:'compact'});act(trip,'living',{id:'drive'});
assert.equal(clone(trip).album.last.trip,'drive');
assert.equal(trip.album.photos.at(-1).tag,'trip');
assert.ok(!E.transact(trip,'living',{id:'abroad'}).ok);
const plane=adult();act(plane,'living',{id:'abroad'});assert.equal(clone(plane).album.last.trip,'abroad');
assert.equal(new Set(Array.from({length:5},(_,i)=>CNWorldArt.play({age:3,seed:8},i*4.5))).size,5);
const home=adult(),q=E.assetOptions(home).houses.find(o=>o.size==='flat').cash;
home.savings=q.down;assert.match(CNViews.assetSections(home).find(s=>s.id==='money').render('homes'),/可用存款还差/);
assert.ok(!E.transact(home,'buyHome',{mode:'cash',use:'self',size:'flat'}).ok);
home.savings+=q.fees;act(home,'buyHome',{mode:'cash',use:'self',size:'flat'});
assert.equal(clone(home).house.size,'flat');
assert.equal(home.savings,0);

const w=adult();w.savings=500000;w.partner={name:'林晓',sex:w.sex,savings:100000,debt:0};
CNWealth.join(w,quiet,true);assert.ok(!w.wallet);
w.spouse=w.partner;w.partner=null;CNWealth.join(w,quiet,true);
assert.equal(w.savings,600000);
w.savings=50000;w.properties.push({id:919191,value:550000});
CNWealth.settle(w,{spousePay:0,partnerLegacy:0,partnerSpending:0,partnerDebt:0,pay:0,expense:0,studentPay:0,tuition:0,balance:0});
CNWealth.leave(w,false,quiet);
assert.equal(w.lastWallet.payout,50000);assert.equal(w.divisionDue,50000);
assert.equal(w.savings,0);

let student=adult();act(student,'study',{id:'skill'});student=clone(student);
const skill=student.skillCourses.at(-1);assert.ok(skill.due-student.age>=1&&skill.due-student.age<=3);
student.age=skill.due;student.year=student.born.y+student.age;
const logs=[];for(let i=0;i<2;i++)CNStudy.year(student,(_,c,t)=>logs.push(t));
assert.equal(logs.length,1);assert.ok(skill.reviewed);
const boss=adult(),job=boss.job;
job.sector='self';boss.careerArcs={business:{title:job.title,base:100000,mode:'variable',start:job.sinceAge}};
job.sinceAge=boss.careerArcs.business.start=boss.age-4;
let up=0;
for(let i=1;i<=300;i++){
  boss.seed=i;boss.careerArcs.business.growth={due:boss.age,income:100000,chance:.72};
  CNCareerBusiness.year(boss,quiet);if(boss.income>100000)up++;
}
assert.ok(up>180&&up<252);
const news=Array.from({length:36},(_,i)=>create(i+1,1997).log.find(e=>e.c==='history').t);
assert.ok(news.every(t=>t.includes('香港回归'))&&new Set(news).size>=3);
console.log('通过复读、同住、婚育、给孩子买房车、分账、全款大平层、旅行、幼儿动画、职业课、扩店和不同家庭的年表。');
