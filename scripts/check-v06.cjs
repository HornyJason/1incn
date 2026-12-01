const assert=require('node:assert/strict');
for(const f of ['data','engine','cn-data','cn-household','cn-economy','cn-pension','cn-study','cn-finance','cn-world','cn-assets','cn-queer','cn-career','cn-society','cn-family','cn-city-stories','cn-education','cn-local','cn-engine','cn-views','cn-interactions'])require('../'+f+'.js');
const E=CNEngine,make=(seed=1,age=30)=>{const l=E.createLife({seed,date:'2026-10-28T12:00:00+08:00',pref:'江苏省'});l.age=age;l.year=l.born.y+age;l.started=true;l.city='苏州';l.rural=false;l.savings=200000;l.edu={stage:'work',label:'工作',tier:'二本'};l.eduDone='本科';l.flags.major='design';l.flags.gradAge=22;l.done={interest:true,schoolLife:true,further:true,major:true,jobEntry:true,postgrad:true,workStyle:true,social:true};l.queer.enabled=false;l.income=100000;l.job={title:'企业设计职员',kind:'college',sector:'private',sinceAge:25,salaryHistory:[100000]};l.finances={year:l.year,gross:100000,pay:90000,expense:0,balance:0};return l;};
const take=(l,predicate,index=0)=>{const d=E.pendingDecisions(l)[0];assert.ok(d&&predicate(d),d?.id);const p=CNInteractions.describe(l,d);E.resolve(l,d,index);return {d,p};};
// 完整升学顺序；录取前不建立学校，专业先于录取，结果随存档保存。
const school=make(3,18);school.job=null;school.income=0;school.edu={stage:'hs',label:'高中'};school.eduDone='';school.done={interest:true,schoolLife:true};school.flags={};school.stats.know=84;school.r.norm=()=>680;
take(school,d=>d.id==='further');assert.equal(school.edu.admission.phase,'score');assert.equal(school.edu.school,undefined);take(school,d=>d.id==='collegeChoices');assert.equal(school.edu.admission.wish,'985');take(school,d=>d.id==='major',3);assert.equal(school.flags.major,'design');assert.equal(school.edu.school,undefined);school.r.chance=()=>true;school.stats.social=60;take(school,d=>d.id==='admission');assert.equal(school.edu.tier,'985');assert.match(school.log.at(-1).t,/爸妈送你到宿舍楼下/);assert.equal(school.flags.gradAge,22);assert.equal(E.hydrate(E.serialize(school)).edu.tier,'985');
school.stats.social=20;assert.match(CNEducation.arrival(school),/自己提着行李去报到/);school.stats.social=60;school.fam.mother.alive=false;assert.match(CNEducation.arrival(school),/父亲/);
const lowSeed=Array.from({length:100},(_,i)=>i).find(i=>CNQueer.draw(i,0x4558414d+18)<.075);
const low=make(lowSeed,18);low.stats.know=0;low.job=null;low.edu={stage:'hs'};low.done={};low.flags={};low.r.norm=()=>150;take(low,d=>d.id==='further');take(low,d=>d.id==='examRetry');assert.equal(low.edu.admission.phase,'repeat');assert.equal(CNEducation.decisions(low,{}),null);
// 学校影响招聘薪酬，工资始终不低于地区下限。
const salary=make(),rng={norm:()=>0};const ordinary=CNEconomy.startingPay(salary,'college',1.6,rng);salary.edu.tier='985';assert.ok(CNEconomy.startingPay(salary,'college',1.6,rng)>ordinary);
let matched=0,rises=0,falls=0,youngLayoff=0,olderLayoff=0;
for(let seed=1;seed<=6000;seed++){
  const l=make(seed);l.stats.social=50;CNCareer.leave(l);const before=l.rngCount,jobs=CNCareer.offers(l);assert.ok(jobs.length>=3&&jobs.length<=4);assert.equal(new Set(jobs.map(o=>o.title)).size,jobs.length);assert.equal(l.rngCount,before);if(jobs.some(o=>o.matched))matched++;for(const o of jobs)assert.ok(o.income>=CNCareer.floor(l));
  const x=make(seed);CNCareer.year(x,()=>{});if(x.job){rises+=x.income>100000;falls+=x.income<100000;assert.ok(x.income>=CNCareer.floor(x));}
  for(const age of [30,40]){const z=make(seed,age);CNCareer.year(z,()=>{});if(!z.job)age===30?youngLayoff++:olderLayoff++;}
}
assert.ok(matched/6000>.37&&matched/6000<.43);assert.ok(rises>falls*5&&falls>220&&falls<540);assert.ok(olderLayoff>youngLayoff);
// 高薪 N 封顶，普通薪酬工龄不一律封顶；裁员下一年再求职。
const high=make();high.age=55;high.year=high.born.y+55;high.job.sinceAge=25;high.income=3000000;high.job.salaryHistory=[3000000];const cap=CNCareer.severance(high);assert.equal(cap.paidYears,12);assert.equal(cap.due,cap.cappedN+250000);const normal=make();normal.age=55;normal.year=normal.born.y+55;assert.equal(CNCareer.severance(normal).paidYears,30);
const laid=make();laid.r.chance=()=>false;CNCareer.layoff(laid,()=>{});const p=CNInteractions.describe(laid,E.pendingDecisions(laid)[0]);assert.equal(p.doc,'裁员通知');assert.ok(p.msgs.join('').includes('公司将撤销你所在的岗位'));const cash=laid.savings;take(laid,d=>d.id.startsWith('severance_'));assert.ok(laid.savings>cash);assert.ok(!E.pendingDecisions(laid).some(d=>d.id.startsWith('jobSearch_')));laid.age++;laid.year++;assert.ok(E.pendingDecisions(laid)[0].id.startsWith('jobSearch_'));laid.r.chance=()=>true;const logCount=laid.log.length;take(laid,d=>d.id.startsWith('jobSearch_'));assert.equal(laid.log.length-logCount,1);assert.match(laid.log.at(-1).t,/年收入/);
// 在职看机会不立即辞职；迁居结束旧工作；考公必须等下一年。
const onJob=make(),oldIncome=onJob.income;assert.ok(E.transact(onJob,'jobSearch',{}).ok);assert.equal(onJob.income,oldIncome);assert.ok(onJob.job);assert.ok(E.pendingDecisions(onJob)[0].id.startsWith('jobSearch_'));
const moved=make();assert.ok(CNCareer.relocate(moved,'北京市','北京'));assert.equal(moved.job,null);assert.equal(moved.income,0);assert.ok(moved.employment.search);
const exam=make(15,25);CNCareer.prepareExam(exam);assert.equal(exam.job,null);assert.equal(exam.income,0);assert.ok(!E.pendingDecisions(exam).some(d=>d.id.startsWith('civilResult_')));exam.age++;exam.year++;assert.equal(E.pendingDecisions(exam)[0].id,'civilResult_25');
// 有名字的朋友稳定保存，偶尔联系与死亡通知；没有家人时不再叙述家人散步。
const friends=make();const names=friends.friends.map(f=>f.name);assert.deepEqual(E.hydrate(E.serialize(friends)).friends.map(f=>f.name),names);const feed=[];friends.r.chance=p=>p===.012+friends.stats.social*.00038;CNSociety.year(friends,(l,c,t)=>feed.push(t));assert.ok(feed.some(t=>names.some(n=>t.includes(n))));friends.age=90;friends.year++;friends.r.chance=p=>p>.03;CNSociety.year(friends,(l,c,t)=>feed.push(t));assert.ok(friends.friends.every(f=>!f.alive));assert.ok(feed.some(t=>t.includes('去世')));
friends.fam.father.alive=false;friends.fam.mother.alive=false;friends.fam.siblings=[];friends.kids=[];friends.partner=null;friends.spouse=null;assert.equal(CNSociety.companion(friends),'邻居');assert.ok(!CNLocal.addDecisions({...friends,age:35},{dec:()=>{throw Error('亡者来电');}}));
// 遗产只分一次；有人居住不卖房，无人居住后再出售。
const inherited=make();inherited.fam.father.alive=false;inherited.fam.mother.alive=false;inherited.fam.siblings=[];inherited.fam.estate={cash:100000,homeValue:1000000,cashSettled:false,homeSettled:false};inherited.flags.livesWithParents=true;const start=inherited.savings;CNSociety.estate(inherited,()=>{});assert.equal(inherited.savings-start,100000);assert.equal(inherited.fam.estate.homeSettled,false);CNSociety.estate(inherited,()=>{});assert.equal(inherited.savings-start,100000);inherited.flags.livesWithParents=false;CNSociety.estate(inherited,()=>{});assert.equal(inherited.savings-start,1080000);assert.equal(inherited.finances.inheritance,1080000);
// 付费活动少量增益、每年防重入、家人死亡不能再体检，相亲不能直接建立关系。
const activities=make(),health=activities.stats.health;assert.ok(E.transact(activities,'wellbeing',{id:'gym'}).ok);assert.ok(activities.stats.health-health===1);assert.equal(E.transact(activities,'wellbeing',{id:'gym'}).ok,false);assert.ok(E.transact(activities,'wellbeing',{id:'parents'}).ok);assert.ok(activities.fam.father.health>75);assert.ok(E.transact(activities,'wellbeing',{id:'match'}).ok);assert.equal(activities.partner,null);const d=E.pendingDecisions(activities)[0];assert.ok(d.id.startsWith('relationship_'));E.resolve(activities,d,d.options.at(-1).i);assert.equal(activities.partner,null);assert.equal(activities.romance.candidate,null);
const broken=E.serialize(activities);broken.friends[0].alive='no';assert.throws(()=>E.hydrate(broken));const badEstate=E.serialize(inherited);badEstate.fam.estate.cash=-1;assert.throws(()=>E.hydrate(badEstate));
let maxKnowledge=0,maxKnowledgeGain=0;
for(let seed=1;seed<=100;seed++){
  const l=E.createLife({seed,date:'2026-10-28'}),start=l.stats.know;
  E.runAuto(l,12);
  maxKnowledge=Math.max(maxKnowledge,l.stats.know);
  maxKnowledgeGain=Math.max(maxKnowledgeGain,l.stats.know-start);
}
assert.ok(maxKnowledgeGain>4&&maxKnowledgeGain<20);
assert.ok(maxKnowledge<90);
console.log(`通过 0.6：高考到录取、亲人送学、招聘及迁居、考公延迟、补偿封顶、具名朋友、交往同意、遗产占用、付费活动与导入校验。`);
console.log(`6000 个种子：专业相关岗位 ${(matched/60).toFixed(2)}%；涨薪/降薪 ${rises}/${falls}；30/40 岁裁员 ${youngLayoff}/${olderLayoff}。100 局 12 岁最高知识 ${maxKnowledge.toFixed(1)}。`);
