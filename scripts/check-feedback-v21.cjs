const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
for(const [,name] of fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script (?:defer )?src="([^"?]+\.js)(?:\?[^"]*)?"><\/script>/g)){
  if(['data.js','engine.js'].includes(name)||name.startsWith('cn-')&&!['cn-app.js','cn-animation.js','cn-visuals.js'].includes(name))require(path.join(root,name));
}
const E=CNEngine,H=CNHousehold,date='2026-12-03T12:00:00+08:00';
const log=(l,c,t,tone='neutral')=>l.log.push({c,t,tone,age:l.age,year:l.year});
const kit={log,dec:(l,id,title,text,options)=>({id,title,text,options:options.map((o,i)=>({...o,i}))}),
  opt:(label,hint,apply,w=1)=>({label,hint,apply,w})};
function at(l,age){l.age=age;l.year=l.born.y+age;return l;}
function make(seed,age,city='深圳'){
  const pref=city==='深圳'?'广东省':'甘肃省';
  const l=at(E.createLife({seed,date,pref,settlement:'urban'}),age);
  l.city=city;l.flags.livesWithParents=false;l.trail.push({age,pref,city,rural:false});
  l.finances={year:l.year,balance:0,expense:0};
  l.savings=200000;l.stats.social=75;
  CNCareer.hire(l,{title:'技术员',kind:'skilled',income:180000});
  return l;
}
const child=(id,age)=>({id,birthAge:age,name:'小舟',sex:'F'});
const revive=l=>E.hydrate(E.serialize(l));
const setSpouse=l=>{l.spouse={name:'林宁',sex:l.sex==='F'?'M':'F',income:120000,marriedAge:29};};
const bill=l=>{const savings=l.savings;at(l,l.age+1);CNLocal.year(l,{log});assert.equal(l.finances.balance,l.savings-savings);};

const rental=make(21,44);setSpouse(rental);
rental.kids=[child('a',42),child('b',43)];
const three=H.housing(rental);
assert.equal(three.rooms,3,'夫妻合用一间，孩子各一间');
assert.equal(three.monthly,6520);
assert.equal(H.rentalPrice({city:'兰州',pref:'甘肃省'},3),1940);
assert.match(H.hostingOptions(rental).find(o=>o.id==='both').hint,/换租 4 居.*8,330 元/);
const startingCash=rental.savings;
assert.ok(E.transact(rental,'hostParents',{id:'both'}).ok);
assert.equal(rental.savings,startingCash);
assert.equal(rental.snaps[44].netWorth,E.assetTotals(rental).netWorth);
const resumed=revive(rental);
assert.deepEqual(H.parentResidents(resumed),['father','mother']);
assert.equal(H.housing(resumed).rooms,4);
assert.equal(H.housing({...resumed,fam:{...resumed.fam,separation:{age:35,primary:'mother'}}}).rooms,5);
bill(resumed);
assert.equal(resumed.finances.rent,8330*12);
assert.equal(resumed.finances.rentRooms,4);
assert.equal(E.transact(resumed,'hostParents',{id:'both'}).ok,false);
assert.ok(E.transact(resumed,'hostParents',{id:'end'}).ok);
assert.equal(H.housing(resumed).rooms,3);
assert.equal(H.parentResidents(resumed).length,0);

const house=make(19,41);
setSpouse(house);house.kids=[child('baby',41)];
house.properties=[{id:'own',size:'small',name:'普通两居',use:'self',pref:house.pref,city:house.city,rural:false,
  value:2000000,purchasePrice:2000000,purchaseYear:house.year}];
CNAssets.sync(house);
assert.equal(H.housing(house).monthly,0);
assert.match(H.hostingOptions(house).find(o=>o.id==='mother').hint,/换租 3 居/);
assert.ok(E.transact(house,'hostParents',{id:'mother'}).ok);
assert.equal(H.housing(house).kind,'upsize');
assert.equal(H.housing(house).monthly,6520);
bill(house);
assert.equal(house.finances.rent,6520*12);
assert.equal(house.finances.savedRent,0);
house.house.size='family';house.house.name='改善型三居';
assert.equal(H.housing(house).monthly,0);
assert.equal(H.housing(house).rooms,3);
CNCareer.relocate(house,'江苏省','南京');
assert.equal(H.parentResidents(house).length,0);

const dorm=make(2,20,'兰州');
dorm.job=null;dorm.income=0;dorm.edu={stage:'univ',label:'本科在读',campus:{lodging:'dorm',city:'兰州',pref:'甘肃省'}};
dorm.flags.gradAge=22;
assert.equal(H.housing(dorm).monthly,0);
assert.equal(H.housing(dorm).fee,1200);
assert.deepEqual(H.hostingOptions(dorm),[]);
bill(dorm);
assert.equal(dorm.finances.rent,1200,'住宿费仍记入学年账本');
const atParents=make(3,27);
atParents.flags.livesWithParents=true;atParents.fam.address=CNEconomy.address(atParents);
assert.equal(H.housing(atParents).monthly,0);

let caregiving,choice;
for(let seed=1;seed<100&&!caregiving;seed++){
  if(CNQueer.draw(seed,0x43435200+41)>=.9)continue;
  const l=make(seed,41);setSpouse(l);l.kids=[child('small',41)];
  const d=CNRaising.careDecision(l,kit)?.[0],option=d?.options.find(o=>/问问.*帮忙带/.test(o.label));
  if(option){caregiving=l;choice=d;break;}
}
const option=choice.options.find(o=>/问问.*帮忙带/.test(o.label));
assert.match(option.hint,/同住.*换租 3 居/);
E.resolve(caregiving,choice,option.i);
assert.equal(caregiving.kinship.childcare.mode,'grandparent');
const key=caregiving.kinship.childcare.key;
const local=revive(caregiving);
assert.ok(H.parentResidents(local).includes(key));
bill(local);
assert.equal(local.finances.rent,6520*12);
assert.ok(local.finances.childcare>0);
const before=local.log.length;
local.fam[key].alive=false;local.fam[key].deathAge=local.fam[key].age0+local.age;
CNSociety.onParentDeath(local,key,log,true);
assert.equal(local.log.length,before);
assert.ok(H.pendingDeath(local,key));
const funeral=E.pendingDecisions(local)[0];
assert.equal(funeral.presentation.kind,'notice');
assert.equal(funeral.presentation.from,'');
assert.equal(funeral.reveal(),true);
assert.match(local.log.at(-1).t,/去世了/);
assert.doesNotMatch(local.log.at(-1).t,/亲友打来电话|打来一条消息/);
assert.equal(funeral.reveal(),false);
E.resolve(local,funeral,0);
assert.equal(local.log.slice(before).filter(e=>e.t.includes('去世了')).length,1);
assert.equal(E.hydrate(E.serialize(local)).kinship.childcare.mode,'grandparent');

const blindSeed=Array.from({length:1500},(_,i)=>i).find(seed=>CNQueer.draw(seed,0x4d495352)<.012);
const blind=at(E.createLife({seed:blindSeed,date}),5);
assert.ok(CNMissingChild.decisions(blind,kit)[0].options.every(o=>o.hint===''));

const authorSeed=Array.from({length:100},(_,i)=>i).find(seed=>CNQueer.draw(seed,0x54485302)<.25);
const grad=make(authorSeed,24);
grad.edu={stage:'grad',graduate:{startAge:22,route:'exam',progress:3}};
grad.stats.happy=65;grad.stats.health=70;
const author=CNAcademics.research(grad,kit)[0];
assert.equal(author.id,'graduateStory_author');
assert.match(author.options[0].hint,/60% → 100%.*健康 −6.*心情 −6/);
E.resolve(grad,author,0);
assert.equal(CNAcademics.report(grad),'论文进度 100%');
assert.equal(grad.stats.happy,59);assert.equal(grad.stats.health,64);

const family=make(7,35);family.kids=[child('kid',33)];
family.fam.siblings=[{name:'明',age:2,sex:'M',alive:false},{name:'月',age:-1,sex:'F',alive:true}];
const names=CNFamily.recipients(family);
assert.match(names.find(p=>p.id==='kid').label,/女儿/);
assert.match(names.find(p=>p.id==='sibling-1').label,/妹妹/);
assert.match(names.find(p=>p.id==='mother').label,/妈妈/);
assert.ok(!names.some(p=>p.id==='sibling-0'));
console.log('房间与租金、父母同住与死讯时序、走失盲选、论文扣分、红包关系和存档通过。');
