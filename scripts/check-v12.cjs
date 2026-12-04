const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
for(const [,name] of html.matchAll(/<script (?:defer )?src="([^"?]+\.js)(?:\?[^"]*)?"><\/script>/g)){
  if(['data.js','engine.js'].includes(name)||(name.startsWith('cn-')&&!['cn-app.js','cn-animation.js','cn-visuals.js'].includes(name)))require(path.join(root,name));
}
const E=CNEngine;
const birth=(seed=11,sex='F')=>E.createLife({seed,sex,date:'2026-12-01T12:00:00+08:00',pref:'江苏省',settlement:'urban'});
function age(l,n){l.age=n;l.year=l.born.y+n;l.finances={year:l.year,balance:0,expense:0};return l;}
const revive=l=>E.hydrate(E.serialize(l));
const choose=(l,d,re)=>{
  const o=d?.options.find(o=>re.test(o.label));assert.ok(o,d?.title||'找不到选择');E.resolve(l,d,o.i);
};
const kit={dec:(l,id,title,text,options)=>({id,title,text,options:options.map((o,i)=>({...o,i}))}),opt:(label,hint,apply)=>({label,hint,apply,w:1})};
const log=(l,c,t)=>l.log.push({age:l.age,year:l.year,c,t});
function student(seed,sex='F',household=240000){
  const l=age(birth(seed,sex),19);
  l.edu={stage:'univ',label:'本科在读',admission:{phase:'done'},funding:{startAge:18,yearsWorked:0},campus:{pref:l.pref,city:l.city,lodging:'dorm'}};
  l.flags.gradAge=22;l.flags.major='design';l.done={major:true,homeLetter:true};
  l.fam.parentHH=household;l.flags.livesWithParents=false;l.queer.enabled=false;
  return l;
}
assert.equal(E.integerStats('知识 +0.6 · 心情 +1.3'),'知识 +1 · 心情 +1');
const options=CNViews.assetSections(student(7))[0].render();
assert.doesNotMatch(options,/[+−]\d+\.\d+/);
const poor=student(7,'F',22000);
assert.ok(CNStudy.decisions(poor,kit));
assert.equal(CNCampusStories.holidayOption(poor,kit.opt),null);

const roommateTitles={F:new Set(),M:new Set()};
for(const sex of ['F','M'])for(let seed=0;seed<110;seed++){
  const l=student(seed,sex);
  assert.ok(!E.pendingDecisions(l).some(d=>d.id==='campusDorm'));
  age(l,CNQueer.draw(seed,0x444f5259)<.7?20:21);
  const d=CNCampusStories.decisions(l,kit)[0];assert.equal(d.id,'campusDorm');
  roommateTitles[sex].add(d.title);choose(l,d,/.+/);
  assert.equal(revive(l).friends.find(f=>f.id==='campus-roommate').sex,sex);
}
assert.equal(roommateTitles.F.size,8);assert.equal(roommateTitles.M.size,8);
assert.equal([...roommateTitles.F].filter(t=>roommateTitles.M.has(t)).length,6);
const campusCommuter=student(1);
campusCommuter.edu.campus.lodging='commute';
assert.ok(!E.pendingDecisions(campusCommuter).some(d=>d.id==='campusDorm'));

const outcomes=new Set();
for(let seed=0;seed<80;seed++){
  let l=student(seed);l.done.campusDorm=true;l.savings=0;
  assert.equal(CNStudy.decisions(l,kit),null);
  const options=E.pendingDecisions(l)[0];assert.equal(options.id,'campusHoliday');
  const choice=options.options.find(o=>o.hint.includes('学校和学籍'));
  assert.ok(choice);assert.match(choice.hint,/家里出/);
  const campus=l.edu.campus,bank=l.fam.estate.cash;
  E.resolve(l,options,choice.i);
  assert.ok(l.fam.estate.cash<bank);assert.deepEqual(l.edu.campus,campus);
  assert.notEqual(l.edu.trip.city,l.city);
  l=revive(l);
  const d=E.pendingDecisions(l)[0];assert.equal(d.id,'campusTrip');
  choose(l,d,/.+/);
  if(l.partner){
    outcomes.add('异地恋');
    assert.equal(l.partner.distance.city,l.edu.trip.city);
    const x=age(revive(l),20);x.savings=10000;
    const review=E.pendingDecisions(x)[0];assert.match(review.id,/^distance_/);
    choose(x,review,/买票/);
    assert.ok(x.finances.vacationCost>0);
    assert.equal(x.partner.distance.visitAge,20);
  }else if(l.flags.internship){
    outcomes.add('实习');
    assert.ok(l.finances.internshipPay>0);
    assert.equal(l.flags.internship.pref,l.edu.trip.pref);
    age(l,23);l.edu.stage='work';l.eduDone='本科';CNCareer.startSearch(l);
    assert.ok(CNCareer.offers(l).some(o=>o.company.includes('实习证明')));
  }else outcomes.add('旅途插曲');
}
assert.deepEqual([...outcomes].sort(),['实习','异地恋','旅途插曲']);

const sample={high:[],low:[],outliers:0,elite:0,work:new Set(),related:new Set(),stories:new Set()};
for(let seed=0;seed<500;seed++){
  const l=age(birth(seed),18);l.stats.know=18;l.r.chance=()=>true;
  assert.doesNotMatch(CNEducation.enterHighSchool(l),/重点/);
  const low=CNEducation.examScore(l);
  l.stats.know=65;l.r.norm=(m)=>m;
  const high=CNEducation.examScore(l);
  sample.high.push(high.score);sample.low.push(low.score);
  if(low.performance!=='正常发挥')sample.outliers++;
  if(low.score>=600)sample.elite++;
  l.eduDone='本科';l.flags.major=CN_DATA.majors[seed%CN_DATA.majors.length].id;l.stats.social=55;
  CNCareer.startSearch(l);
  for(const o of CNCareer.offers(l)){
    sample.work.add(o.title);if(o.matched)sample.related.add(o.title);
  }
  for(const year of [9,17,25,31,45,50,57,70,76,85,92]){
    age(l,year);const d=CNLifeStories.decisions(l,kit)?.[0];if(d)sample.stories.add(d.title);
  }
}
assert.equal(CN_DATA.majors.length,18);
assert.ok(sample.outliers>50&&sample.outliers<100);
assert.equal(sample.elite,0);
assert.ok(sample.high.every((score,i)=>score-sample.low[i]>165));
assert.ok(sample.work.size>=100&&sample.related.size>=63);
assert.ok(sample.stories.size>=40);

const employed=age(birth(),38);employed.job={title:'工艺员',kind:'skilled',sector:'private',sinceAge:29,salaryHistory:[100000]};employed.income=100000;
CNCareer.promote(employed);assert.equal(employed.income,130000);
for(const year of [39,40]){
  age(employed,year);employed.r.chance=()=>true;
  if(year===39)CNCareer.hire(employed,{title:'质检员',kind:'skilled',income:125000});
  CNCareer.year(employed,log);assert.ok(employed.job);
  assert.equal(CNCareer.layoff(employed,log),false);
}
const ok=age(revive(employed),41);ok.r.chance=()=>true;
CNCareer.year(ok,log);assert.equal(ok.job,null);assert.equal(ok.employment.history.at(-1).age,41);

for(const legacy of [false,true]){
  const l=age(birth(5),26);
  const f=l.friends[0];f.sex=l.sex;CNSociety.beginRelationship(l,f);if(legacy){delete l.partner.contactId;delete l.partner.id;l.partner.confession=true;}
  const x=revive(l);x.r.chance=()=>true;const before=x.log.length;
  assert.ok(CNSociety.isPartnerContact(x,x.friends[0]));
  CNSociety.year(x,log);
  assert.ok(!x.log.slice(before).some(e=>e.c==='story'&&e.t.includes(f.name)));
  assert.equal(x.friends[0].alive,false);
}
console.log('检验通过。岗位 '+sample.work.size+' 种，专业相关 '+sample.related.size+' 种，可选日常事件 '+sample.stories.size+' 个。');
