const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
for(const [,file] of fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script (?:defer )?src="([^"?]+\.js)(?:\?[^"]*)?"><\/script>/g)){
  if(['data.js','engine.js'].includes(file)||file.startsWith('cn-')&&!['cn-app.js','cn-animation.js','cn-visuals.js'].includes(file))require(path.join(root,file));
}
const E=CNEngine,era=CNEras,date='2026-12-01T12:00:00+08:00';
const create=(seed,eraYear,settlement='urban')=>E.createLife({seed,eraYear,settlement,date,pref:'河南省'});
const at=(life,age)=>{life.age=age;life.year=life.born.y+age;return life;};
const reload=life=>E.hydrate(E.serialize(life));
const kit={dec:(life,id,title,text,options)=>({id,title,text,options:options.map((option,i)=>({...option,i}))}),
  opt:(label,hint,apply,w=1)=>({label,hint,apply,w}),log(){}};
const earlier=create(4,1965),today=create(4);
assert.equal(earlier.year,1965);
assert.equal(today.year,2026);
assert.ok(earlier.fam.parentHH<today.fam.parentHH);
assert.ok(CNEconomy.profile(earlier).rent<CNEconomy.profile(today).rent);
assert.ok(CNEconomy.profile(earlier).homePrice<CNEconomy.profile(today).homePrice);
assert.equal(era.familyBenchmark(today),null);
for(const settlement of ['urban','town','rural']){
  for(let seed=0;seed<60;seed++){
    const household=create(seed,1966,settlement);
    const wages=CNEconomy.profile(household).wage;
    assert.equal(household.fam.incomeModel,'historical');
    assert.ok(household.fam.parentHH>0&&household.fam.parentHH<wages*2.5);
    assert.ok(era.familyBenchmark(household)>0&&era.familyBenchmark(household)<wages*2);
    if(household.fam.home.includes('租'))assert.equal(household.fam.estate.homeValue,0);
  }
}
const shifts=[1965,2026].map(birth=>{
  const worker=at(create(2,birth),28);
  worker.flags.worldChoice={id:'expo',age:28};
  worker.finances={year:worker.year,balance:0};
  const labor=CNWorld.choices(worker,kit)[0];
  assert.match(labor.text,/展馆/);
  labor.options[0].apply();
  assert.equal(worker.savings,worker.finances.balance);
  assert.equal(worker.savings,worker.finances.sideJobs);
  return worker.savings;
});
assert.ok(shifts[0]>0&&shifts[0]<shifts[1]);
assert.equal(shifts[1],3600);
const workerHome=at(create(4501,1949,'rural'),25);
workerHome.flags.livesWithParents=true;
workerHome.job={title:'生产队记工员',sinceAge:18};
const cash=11031,needs=2987;
const shared=era.householdCost(workerHome,cash,needs,0);
const saved=(cash-needs-shared)/cash;
assert.ok(Number.isInteger(shared)&&saved>.1&&saved<.3);
assert.equal(era.householdCost(workerHome,1500,needs),0);
assert.equal(era.householdCost(workerHome,cash,needs+9000),0);
workerHome.flags.livesWithParents=false;
assert.ok(era.householdCost(workerHome,cash,needs)<shared);
workerHome.flags.livesWithParents=true;
const laterCost=era.householdCost(at(workerHome,41),cash,needs,0);
assert.ok(laterCost>0&&laterCost<shared);
assert.equal(era.householdCost(at(workerHome,51),cash),0);
function fieldSeason(seed){
  const life=at(create(seed,1949,'rural'),22);
  CNCareer.hire(life,{title:'生产队记工员',kind:'skilled',income:12000});
  at(life,36);
  life.savings=3000;
  life.finances={year:1985,expense:0,balance:0};
  era.year(life,()=>{});
  assert.equal(life.job.title,'种植户');
  assert.equal(era.decisions(life,kit)[0].id,'farmSeason');
  return life;
}
const ledger=fieldSeason(3);
E.resolve(ledger,era.decisions(ledger,kit)[0],0);
assert.ok(!era.referrals(ledger,ledger).some(job=>job.title==='农机站调度员'));
at(ledger,37);
assert.ok(era.referrals(ledger,ledger).some(job=>job.title==='农机站调度员'));
assert.ok(!era.referrals(ledger,{...ledger,rural:false}).some(job=>job.title==='农机站调度员'));
const harvests=new Set();
for(let seed=0;seed<30;seed++){
  const farmer=fieldSeason(seed);
  const wage=farmer.income;
  E.resolve(farmer,era.decisions(farmer,kit)[0],2);
  const cost=CNPrices.cost(farmer,800);
  assert.equal(farmer.savings,3000-cost);
  assert.equal(farmer.finances.balance,-cost);
  assert.equal(farmer.finances.expense,cost);
  const next=at(reload(farmer),37);
  era.year(next,()=>{});
  harvests.add(next.job.title);
  assert.equal(next.income,next.job.title==='蔬菜育苗户'?Math.round(wage*1.3):wage);
  assert.ok(!era.decisions(next,kit)?.some(decision=>decision.id==='farmSeason'));
}
assert.deepEqual([...harvests].sort(),['种植户','蔬菜育苗户'].sort());
assert.equal(era.wording(earlier,'1985 年，2,211 元。'),'1985 年，2,211 元。');
assert.equal(era.wording(earlier,'985院校'),'全国重点院校');
assert.equal(era.wording(earlier,'你在人群里认出老同学。'),'你在人群里认出老同学。');
const legacy=E.serialize(today);
delete legacy.eraState;
const restored=E.hydrate(legacy);
assert.deepEqual(restored.eraState,today.eraState);
assert.equal(restored.fam.parentHH,today.fam.parentHH);
for(const life of [earlier,today]){
  at(life,18);life.stats.know=45;
  life.r.norm=mean=>mean;
}
assert.ok(CNEducation.examScore(earlier).score<CNEducation.examScore(today).score);
assert.equal(era.majors(earlier).find(subject=>subject.id==='engineering').name,'电子工程');
assert.equal(era.majors(today).find(subject=>subject.id==='engineering').name,'工科与计算机');
let struggling=0,advanced=0;
for(let seed=0;seed<100;seed++){
  const student=at(create(seed,1965),14);
  student.edu.stage='jhs';student.stats.know=15;
  const prompt=CNEducation.tutoring(student,kit);
  if(prompt){
    struggling++;
    assert.ok(prompt.options.every(option=>!option.label.includes('补习班')));
  }
  student.stats.know=65;
  if(CNEducation.tutoring(student,kit))advanced++;
}
assert.ok(advanced>15&&struggling>advanced+25);

const family=at(create(7,1965,'rural'),13);
const lesson=era.decisions(family,kit)[0];
assert.equal(lesson.id,'eraFamily');
const skipped=reload(family);
E.resolve(skipped,era.decisions(skipped,kit)[0],1);
assert.deepEqual(era.referrals(at(skipped,18),skipped),[]);
E.resolve(family,lesson,0);
assert.ok(CNEducation.interests(family));
const young=at(reload(family),18);
const referral=era.referrals(young,young)[0];
assert.ok(referral);
assert.deepEqual(era.referrals(young,{...young,rural:false}),[]);
CNCareer.startSearch(young);
const offers=CNCareer.offers(young);
assert.ok(offers.some(offer=>offer.title===referral.title));
assert.ok(offers.every(offer=>!/软件|电商|快递|互联网|直播/.test(offer.title+offer.company)));
assert.deepEqual(CNCareer.offers(reload(young)),offers);
const pathways=new Set();
for(const cohort of [1949,1965,1975,1985,1995,2005]){
  const life=at(create(3,cohort),19);
  const trial=era.decisions(life,kit)[0];
  assert.equal(trial.id,'eraWork');
  E.resolve(life,trial,0);
  pathways.add(era.referrals(life,life)[0].title);
  assert.equal(era.decisions(life,kit),null);
  assert.equal(era.referrals(at(life,28),life).length,0);
}
assert.equal(pathways.size,6);
const resident=at(create(18),33),news=[];
const collect=(life,category,text)=>news.push(text);
era.year(resident,collect);
assert.equal(resident.eraState.areas.length,1);
const before=CNEconomy.profile(resident);
at(resident,34);
const shift=reload(resident);
shift.finances={year:shift.year,expense:0,balance:0};
E.resolve(shift,era.decisions(shift,kit)[0],0);
assert.ok(shift.savings>0&&shift.savings===shift.finances.balance);
assert.equal(era.referrals(shift,shift).length,0);
E.resolve(resident,era.decisions(resident,kit)[0],1);
assert.ok(era.referrals(resident,resident).some(offer=>offer.source.includes('师傅')));
era.year(at(resident,36),collect);
const after=CNEconomy.profile(resident);
for(const item of ['wage','rent','homePrice'])assert.notEqual(before[item],after[item]);
assert.match(news.at(-1),/房租.*%/);
const moved=reload(resident);
CNCareer.relocate(moved,'广东省','深圳');
assert.equal(era.referrals(moved,moved).length,0);
assert.deepEqual(CNEconomy.profile(moved),CNEconomy.profile({...CNEconomy.address(moved),year:moved.year}));
era.year(at(moved,48),collect);
assert.equal(moved.eraState.areas.length,2);
assert.notEqual(moved.eraState.areas[0].kind,moved.eraState.areas[1].kind);
const broken=E.serialize(reload(moved));
broken.eraState.areas[0].kind='constructor';
assert.throws(()=>E.hydrate(broken),/存档/);

const technical=at(create(5,1962),18);
technical.edu={stage:'voc',label:'技校',school:'技工学校'};
const prep=CNEducation.decisions(technical,kit)[0];
const directWork=reload(technical);
E.resolve(directWork,CNEducation.decisions(directWork,kit)[0],1);
assert.equal(directWork.eduDone,'中职');
E.resolve(technical,prep,0);
const regular=at(reload(technical),19);
regular.stats.know=98;
const retake=CNEducation.decisions(regular,kit)[0];
assert.doesNotMatch(retake.title,/技能升学/);
E.resolve(regular,retake,0);
assert.equal(regular.edu.admission.phase,'major');
E.resolve(regular,CNEducation.decisions(regular,kit)[0],0);
assert.ok(CNEducation.decisions(regular,kit)[0].options.some(option=>/985|211|一本|二本/.test(option.label)));

const interrupted=at(create(3,1952),15);
interrupted.edu={stage:'jhs',label:'初中',school:'中学'};
const secondary=CNEducation.decisions(interrupted,kit)[0];
assert.equal(CNInteractions.describe(interrupted,secondary).kind,'sheet');
E.resolve(interrupted,secondary,0);
at(interrupted,18);
CNEducation.sitSchoolExam(interrupted,()=>assert.fail('停考期间不能生成普通高考成绩'));
const work=CNEducation.decisions(interrupted,kit)[0];
assert.equal(work.id,'further');
assert.equal(CNInteractions.describe(interrupted,work).kind,'sheet');
E.resolve(interrupted,work,0);
assert.ok(interrupted.job&&interrupted.edu.admission.interrupted);
const worker=at(reload(interrupted),25);
assert.equal(worker.year,1977);
const former=worker.job.title;
function winter(know){
  const life=reload(worker);
  life.stats.know=know;
  const exam=CNEducation.decisions(life,kit)[0];
  assert.equal(exam.id,'winterExam');
  assert.equal(CNInteractions.describe(life,exam).doc,'高考报名表');
  E.resolve(life,exam,0);
  assert.equal(life.edu.admission.phase,'repeat');
  assert.equal(life.job.title,former);
  const spring=at(reload(life),26);
  CNEducation.sitSchoolExam(spring,()=>{});
  return reload(spring);
}
const summer=winter(5);
assert.equal(summer.edu.admission.phase,'score');
const again=CNEducation.decisions(summer,kit)[0];
assert.equal(again.id,'winterResult');
E.resolve(summer,again,0);
assert.equal(summer.job.title,former);
assert.equal(summer.edu.admission.restart,undefined);
assert.doesNotMatch(summer.log.at(-1).t,/还差 -/);
const admitted=winter(99);
assert.equal(admitted.edu.admission.phase,'major');
E.resolve(admitted,CNEducation.decisions(admitted,kit)[0],0);
const campus=CNEducation.decisions(admitted,kit)[0];
assert.equal(campus.id,'admission');
assert.equal(admitted.job.title,former);
E.resolve(admitted,campus,0);
assert.ok(admitted.edu.school&&admitted.edu.funding);
assert.equal(admitted.job,null);
assert.equal(admitted.income,0);
assert.equal(CNStudy.studentBudget(admitted).tuition,0);
assert.equal(CNStudy.studentBudget(admitted).rent,0);
const graduate=at(reload(admitted),admitted.flags.gradAge);
CNEducation.finishDegree(graduate,()=>{});
const placement=era.placement(graduate,kit)[0];
assert.match(placement.id,/^unitPlacement_/);
E.resolve(graduate,placement,0);
assert.ok(graduate.job?.unitHousing);
const ordinary=CNEconomy.profile({...graduate,job:null});
assert.ok(Math.abs(CNEconomy.profile(graduate).rent*2-ordinary.rent)<=1);
assert.equal(CNCareer.layoff(graduate,()=>{}),false);
assert.equal(reload(graduate).job.title,graduate.job.title);

const investor=at(create(5,1950),25);
investor.savings=8000000;
assert.ok(!E.transact(investor,'invest',{product:'equity',fraction:.25}).ok);
assert.ok(!E.transact(investor,'buyCar',{id:'used'}).ok);
assert.ok(!E.transact(investor,'buyHome',{size:'small',mode:'cash',use:'self'}).ok);
assert.equal(CNStudy.target(investor),'');
assert.equal(CNFinance.available(investor).length,1);
at(investor,40);
assert.ok(era.access(investor).car&&!era.access(investor).housing);
assert.match(CNStudy.skillById('digital',investor).name,/微机/);
CNStudy.finishSkill(investor,CNStudy.skillById('digital',investor));
at(investor,48);
assert.ok(era.access(investor).housing);
assert.equal(CNFinance.available(investor).length,2);
at(investor,55);
assert.equal(CNFinance.available(investor).length,3);
assert.match(CNStudy.skillById('digital',investor).name,/微机/);
assert.equal(era.majors(at(create(1,1995),18)).find(m=>m.id==='mechanical').name,'机械制造');

let lives=0;
for(let cohort=1949;cohort<=2026;cohort++)for(let seed=0;seed<2;seed++){
  const life=create(seed+cohort,cohort,['urban','town','rural'][(cohort+seed)%3]);
  assert.equal(life.year,cohort);
  for(let n=0;n<600&&life.alive;n++){
    const decision=E.pendingDecisions(life)[0];
    if(!decision){assert.ok(E.step(life));continue;}
    assert.ok(!life.done[decision.id],decision.id);
    if(life.year<1977)assert.ok(!['collegeChoices','admission','major','examRetry'].includes(decision.id));
    const card=CNInteractions.describe(life,decision);
    if(life.year<2012)assert.ok(!['line','call','mail'].includes(card.kind),decision.id);
    if(life.year<1977)assert.doesNotMatch(card.doc||'',/高考志愿确认/);
    E.resolve(life,decision,E.autoChoice(life,decision));
    if(life.choices.at(-1)?.id===decision.id)life.choices.at(-1).presentation=card;
  }
  assert.equal(life.alive,false);
  assert.deepEqual(reload(life).eraState,life.eraState);
  lives++;
}
console.log('年代、家人介绍工作、师徒经历、街区变化、异地求职和存档通过。完整人生 '+lives+' 局。');
