const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
for(const [,file] of fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script (?:defer )?src="([^"?]+\.js)(?:\?[^"]*)?"><\/script>/g)){
  if(['data.js','engine.js'].includes(file)||(file.startsWith('cn-')&&!['cn-app.js','cn-animation.js','cn-visuals.js'].includes(file)))require(path.join(root,file));
}
const E=CNEngine;
const kit={dec:(l,id,title,text,options)=>({id,title,text,options:options.map((o,i)=>({...o,i}))}),
  opt:(label,hint,apply,w=1)=>({label,hint,apply,w})};
const life=(seed=926440627)=>E.createLife({seed,pref:'湖南省',date:'2026-12-01T12:00:00+08:00',settlement:'town'});
const setAge=(l,age)=>{l.age=age;l.year=l.born.y+age;return l;};
const revive=l=>E.hydrate(E.serialize(l));
const at=(l,age)=>setAge(revive(l),age);
const log=(l,c,t)=>l.log.push({age:l.age,year:l.year,c,t});
const choose=(l,id,option)=>{
  const d=E.pendingDecisions(l)[0];assert.equal(d?.id,id);
  E.resolve(l,d,option);
};
const place=life();
assert.match(E.birthplace(place),/镇$/);assert.doesNotMatch(E.birthplace(place),/·|镇区/);

const seed=Array.from({length:5000},(_,i)=>i).find(i=>CNQueer.draw(i,0x4d495352)<.012&&CNQueer.draw(i,0x4d495354)<.35);
assert.ok(Number.isInteger(seed));
const childhood=setAge(life(seed),5),home=CNEconomy.address(childhood);
const safe=revive(childhood);
choose(safe,'missingChildStart',0);assert.equal(safe.missingChild,undefined);
let separated=revive(childhood);
choose(separated,'missingChildStart',2);
assert.notEqual(separated.pref,home.pref);
assert.equal(separated.flags.livesWithParents,false);
assert.equal(separated.trail.at(-1).city,separated.missingChild.away.city);
assert.equal(E.birthplace(separated),E.birthplace(childhood));
separated=revive(separated);
while(separated.age<separated.missingChild.searchAge){assert.ok(E.step(separated));}
assert.equal(separated.edu.stage,'elem');
assert.ok(separated.log.some(line=>line.c==='school'&&line.t.includes('暂住')));
assert.ok(!CNLocal.actionOptions(separated).some(o=>o.id==='family'));
choose(separated,'missingChildSearch',1);
assert.equal(separated.missingChild.returnAge,separated.age+2);
while(separated.age<separated.missingChild.returnAge){assert.ok(E.step(separated));}
separated=revive(separated);
choose(separated,'missingChildReunion',1);
assert.equal(separated.missingChild.returnedAge,separated.age);
assert.ok(CNEconomy.sameLocation(separated,home));assert.match(separated.edu.school,/中心小学/);
separated=at(separated,20);
choose(separated,'missingChildLater',0);
assert.ok(revive(separated).friends.some(f=>f.id==='missing-classmate'));

const student=setAge(life(),18);
student.edu={stage:'univ',label:'本科在读',campus:{pref:'内蒙古自治区',city:'呼和浩特',lodging:'dorm'},funding:{startAge:18,yearsWorked:0}};
student.flags.gradAge=22;
assert.equal(CNCampusStories.decisions(student,kit),null);
setAge(student,19);
assert.equal(CNCampusStories.decisions(student,kit),null);
setAge(student,21);
const dorm=CNCampusStories.decisions(student,kit)[0];assert.equal(dorm.id,'campusDorm');
assert.ok(dorm.options.every(o=>o.apply instanceof Function));
const delayed=setAge(revive(student),20);delayed.edu.funding.startAge=20;
assert.equal(CNCampusStories.decisions(delayed,kit),null);
student.edu.trip={pref:'四川省',city:'成都',scene:1,detail:'馆子坐满了',age:21};
const travel=CNCampusStories.decisions(student,kit)[0];
assert.match(travel.text,/拼桌认识/);assert.match(travel.text,/还能试着交往吗/);
assert.equal(travel.id,'campusTrip');

const parent=setAge(life(13),31);
parent.kids=[{id:'child',name:'小青',sex:'F',birthAge:31}];
parent.job={title:'技术员',kind:'skilled'};parent.edu={stage:'work',label:'工作'};
parent.income=120000;
parent.spouse={name:'小林',sex:parent.sex==='M'?'F':'M',income:168000,marriedAge:28};
parent.done.children=true;parent.done.housing=true;
const care=E.pendingDecisions(parent)[0];
assert.equal(care.title,'孩子出生了，白天谁带？');
assert.match(care.options[0].hint,/10,000 元 → 5,000 元/);
assert.match(care.options[1].hint,/14,000 元 → 7,000 元/);
parent.kids[0].adopted=true;parent.kids[0].joinedAge=31;
assert.equal(E.pendingDecisions(parent)[0].title,'孩子接回家了，白天谁带？');

const grieving=setAge(life(4),29);
grieving.flags.livesWithParents=false;
grieving.fam.father.alive=false;grieving.fam.father.deathAge=61;
const beforeNotice=grieving.log.length;
CNSociety.onParentDeath(grieving,'father',log);
assert.equal(grieving.log.length,beforeNotice);
const funeral=E.pendingDecisions(grieving)[0];
assert.equal(funeral.presentation.from,'妈妈');
assert.ok(funeral.presentation.msgs.includes('你爸今天走了。'));
assert.ok(!funeral.presentation.msgs.some(t=>/打来电话|妈妈打来/.test(t)));
assert.equal(funeral.reveal(),true);
assert.match(grieving.log.at(-1).t,/妈妈(?:打来电话|发来一条消息)：“你爸今天走了。”/);
assert.equal(funeral.reveal(),false);
console.log('地址、异地暂住和寻亲、宿舍时序、旅行表白铺垫、父母来电口吻、带娃月薪均通过。');
