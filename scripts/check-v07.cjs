const assert=require('node:assert/strict');
for(const f of ['data','engine','cn-data','cn-household','cn-economy','cn-pension','cn-study','cn-finance','cn-world','cn-assets','cn-queer','cn-career','cn-society','cn-family','cn-city-stories','cn-education','cn-local','cn-engine','cn-views','cn-interactions'])require('../'+f+'.js');
const E=CNEngine,make=(seed=1,age=35)=>{const l=E.createLife({seed,date:'2026-10-28T12:00:00+08:00',pref:'江苏省'});l.age=age;l.year=l.born.y+age;l.started=true;l.pref='江苏省';l.city='苏州';l.rural=false;l.edu={stage:'work',label:'工作'};l.eduDone='本科';l.savings=100000;l.income=80000;l.done={schoolLife:true,interest:true,schoolLetter:true,further:true,major:true,postgrad:true,jobEntry:true,workStyle:true,social:true,career:true,housing:true,retirement:true,later:true};l.queer.enabled=false;l.flags.friendWeddingGift=true;l.fam.siblings=[];l.finances={year:l.year,expense:0,balance:0};return l;};
// 高中自动分档，私立仅宽裕家庭；任何录取加成都不超过五个百分点。
const types=new Set();let privateSchools=0;
for(let seed=1;seed<=5000;seed++){const l=make(seed,15);l.wealth=1;CNEducation.enterHighSchool(l);if(l.edu.highSchool){types.add(l.edu.highSchool.type);if(l.edu.highSchool.type==='私立高中')privateSchools++;const probability=CNEducation.admissionChance(l,.38);assert.ok(probability-.38<=.050000001);}}
assert.equal(types.size,3);assert.ok(privateSchools>0);
for(let seed=1;seed<=300;seed++){const l=make(seed,15);l.wealth=-1;CNEducation.enterHighSchool(l);assert.notEqual(l.edu.highSchool?.type,'私立高中');}
const school=make(5,19);school.edu={stage:'hs',label:'复读'};school.income=0;school.savings=0;const rows=[];CNLocal.year(school,{log:(l,c,t)=>rows.push(t)});assert.equal(school.finances.balance,0);assert.equal(school.savings,0);assert.equal(school.finances.daily,0);assert.equal(school.finances.rent,0);assert.ok(!rows.some(t=>t.includes('家庭账本')));
// 现金够时一次清教育、所有房贷和旧贷；净资产不变，账本只扣一次。
function debtor(){const l=make();l.studentDebt=20000;l.properties=[{id:'debt-home',name:'普通住房',value:300000,purchasePrice:300000,purchaseYear:l.year,pref:l.pref,city:l.city,rural:false,use:'self',loan:{balance:60000,rate:.035,yearsLeft:3,annualPayment:22000}}];l.legacyMortgage={balance:10000,rate:0,yearsLeft:1,annualPayment:10000};CNAssets.normalize(l);return l;}
const paid=debtor(),net=E.assetTotals(paid).netWorth,rng=paid.rngCount;assert.equal(E.settleDebts(paid),true);assert.equal(paid.savings,10000);assert.equal(paid.debt,0);assert.equal(paid.finances.balance,-90000);assert.equal(paid.finances.studentPay,20000);assert.equal(paid.finances.mortgagePay,70000);assert.equal(E.assetTotals(paid).netWorth,net);assert.equal(paid.rngCount,rng);const once=E.serialize(paid);assert.equal(E.settleDebts(paid),false);assert.deepEqual(E.serialize(paid),once);
const poor=debtor();poor.savings=89999;const unchanged=E.serialize(poor);assert.equal(E.settleDebts(poor),false);assert.deepEqual(E.serialize(poor),unchanged);
// 领养不是付款直接得到孩子：次年审核，可由单身或同性伴侣家庭安排。
const adopt=make();adopt.spouse={name:'周承安',sex:adopt.sex,ageDiff:0,alive:true};const cash=adopt.savings;assert.ok(E.transact(adopt,'adopt',{}).ok);assert.equal(adopt.savings,cash-2000);assert.equal(adopt.kids.length,0);assert.equal(E.transact(adopt,'adopt',{}).ok,false);assert.ok(!E.pendingDecisions(adopt).some(d=>d.id.startsWith('adoption_')));adopt.age++;adopt.year++;adopt.r.chance=()=>true;const approval=E.pendingDecisions(adopt)[0];assert.ok(approval.id.startsWith('adoption_'));E.resolve(adopt,approval,0);assert.equal(adopt.kids.length,1);assert.equal(adopt.kids[0].adopted,true);assert.equal(adopt.kinship.adoption,null);const restored=E.hydrate(E.serialize(adopt));assert.deepEqual(restored.kids,adopt.kids);const saved=E.serialize(adopt);E.resolve(adopt,approval,0);assert.deepEqual(E.serialize(adopt),saved);
// 红包按城市档位变化，主动红包防重发；朋友婚礼一生最多提示一次。
assert.deepEqual(CNFamily.amounts({...make(),city:'北京',pref:'北京市'}),[600,3000,10000]);assert.equal(CNFamily.amounts({...make(),city:'通辽',pref:'内蒙古自治区',rural:true})[0],200);
const giving=make(),to=CNFamily.recipients(giving)[0],amount=CNFamily.amounts(giving)[0],before=giving.savings;assert.ok(E.transact(giving,'gift',{id:to.id,amount}).ok);assert.equal(giving.savings,before-amount);assert.equal(giving.finances.balance,-amount);assert.equal(E.transact(giving,'gift',{id:to.id,amount}).ok,false);
const wedding=make();wedding.flags.friendWeddingGift=false;wedding.r.chance=p=>p===.08;CNFamily.year(wedding,()=>{});assert.equal(wedding.kinship.pendingGifts.length,1);const giftDecision=E.pendingDecisions(wedding)[0];assert.equal(giftDecision.id,'gift_friend_once');E.resolve(wedding,giftDecision,giftDecision.options.at(-1).i);for(let age=36;age<=45;age++){wedding.age=age;wedding.year=wedding.born.y+age;CNFamily.year(wedding,()=>{});}assert.equal(wedding.kinship.pendingGifts.length,0);
const college=make(6,50);college.kids=[{name:'王嘉树',sex:'M',birthAge:32,alive:true}];college.r.chance=p=>p===.65;CNFamily.year(college,()=>{});assert.equal(college.kinship.pendingGifts[0].kind,'孩子升学');const schoolGift=E.pendingDecisions(college)[0];E.resolve(college,schoolGift,0);assert.equal(college.kids[0].nextStep.monthlyAllowance,1200);CNFamily.year(college,()=>{});assert.equal(college.kinship.pendingGifts.length,0);
// 退休照护请求只抽一次 50%；同意搬迁带上伴侣、保留养老金、停止原房自住。
let requests=0,careLife;
for(let seed=1;seed<=6000;seed++){const l=make(seed,64);l.retired=true;l.income=24000;l.spouse={name:'李知夏',sex:'F',ageDiff:0,alive:true};l.kids=[{name:'林嘉树',sex:'M',birthAge:34,alive:true,pref:'北京市',city:'北京',grandchild:{name:'林予安',sex:'F',birthAge:63}}];CNFamily.year(l,()=>{});if(l.kinship.care){requests++;if(!careLife)careLife=l;}const state=!!l.kinship.care;CNFamily.year(l,()=>{});assert.equal(!!l.kinship.care,state);}
assert.ok(requests/6000>.47&&requests/6000<.53);
const decline=E.hydrate(E.serialize(careLife)),oldCity=decline.city;const refusal=E.pendingDecisions(decline)[0];E.resolve(decline,refusal,1);assert.equal(decline.city,oldCity);assert.equal(decline.flags.livingWithChild,undefined);
careLife.properties=[{id:'home',name:'旧住处',value:300000,purchasePrice:300000,purchaseYear:careLife.year,pref:careLife.pref,city:careLife.city,rural:false,use:'self',loan:null}];CNAssets.sync(careLife);const invitation=E.pendingDecisions(careLife)[0],pension=careLife.income;assert.ok(invitation.id.startsWith('grandcare_'));assert.equal(CNInteractions.describe(careLife,invitation).kind,'call');E.resolve(careLife,invitation,0);assert.equal(careLife.city,'北京');assert.equal(careLife.spouse.city,'北京');assert.equal(careLife.income,pension);assert.equal(careLife.properties[0].use,'vacant');assert.equal(careLife.flags.livingWithChild.name,'林嘉树');CNLocal.year(careLife,{log(){}});assert.equal(careLife.finances.rent,0);assert.ok(E.hydrate(E.serialize(careLife)).flags.livingWithChild);
const invalid=E.serialize(careLife);invalid.kinship.care={childId:'missing',name:'test',pref:'北京市',city:'北京',grandchild:'test'};assert.throws(()=>E.hydrate(invalid));const invalidSchool=E.serialize(school);invalidSchool.edu.highSchool={type:'重点高中',bonus:.06};assert.throws(()=>E.hydrate(invalidSchool));
console.log(`通过 0.7：三类高中与 ≤5 个百分点加成、高中阶段家庭供养、自动清债与账本、次年领养、城市红包与朋友一次提示、退休搬迁照护、存档恢复与校验。`);
console.log(`退休照护 6000 个种子：${requests} 次请求（${(requests/60).toFixed(2)}%），重复检查不重抽。`);
// 校准后的知识曲线：上学可自然积累，学习重心有效，事件奖励会按增长率结算。
let balancedKnow=0,learningKnow=0,initialKnow=0;
for(let seed=1;seed<=100;seed++){
  const a=E.createLife({seed,date:'2026-10-28'}),b=E.createLife({seed,date:'2026-10-28'});b.focus='学习';initialKnow+=a.stats.know;E.runAuto(a,12);E.runAuto(b,12);balancedKnow+=a.stats.know;learningKnow+=b.stats.know;
}
const schoolGain=(balancedKnow-initialKnow)/100;assert.ok(schoolGain>2&&schoolGain<16);assert.ok(learningKnow>balancedKnow);
const student=make(45,10);student.done.interest=false;const interest=E.pendingDecisions(student)[0];assert.equal(interest.id,'interest');
assert.match(interest.options[2].hint,/知识 \+1/);
const oldKnow=student.stats.know;E.resolve(student,interest,2);assert.ok(Math.abs(student.stats.know-oldKnow-1)<1e-9);
const studying=make(20,18);studying.edu={stage:'hs',admission:{phase:'score',score:500}};studying.job=null;const wishes=E.pendingDecisions(studying)[0];assert.equal(wishes.id,'collegeChoices');const work=wishes.options.find(o=>o.label.includes('不填志愿'));assert.ok(work);E.resolve(studying,wishes,work.i);assert.equal(studying.edu.stage,'work');assert.ok(E.pendingDecisions(studying)[0].id.startsWith('jobSearch_'));
// 岗位直接入职，不再面试、不再刷新；年度工资底线与下一年再找规则仍保留。
const applicant=make(54,28);CNCareer.startSearch(applicant);applicant.r.chance=()=>false;const recruitment=E.pendingDecisions(applicant)[0];assert.ok(!recruitment.options.some(o=>/刷新|再看看其它/.test(o.label)));const job=recruitment.options[0],offered=applicant.employment.search.offers[0];E.resolve(applicant,recruitment,job.i);assert.equal(applicant.job.title,offered.title);assert.equal(applicant.income,offered.income);assert.equal(applicant.employment.search,null);assert.ok(!/面试/.test(applicant.log.at(-1).t));
const local=make(56,35);local.birthPref=local.pref;local.birthCity=local.city;assert.equal(CNLocal.addDecisions(local,{dec:(...x)=>x,opt:(...x)=>x}),null);const localLog=[];CNLocal.year(local,{log:(l,c,t)=>localLog.push(t)});assert.ok(localLog.some(t=>t.includes('不用赶车')));
const remote=make(57,35);remote.birthCity='苏州';remote.city='南京';const visit=CNLocal.addDecisions(remote,{dec:(l,id)=>id,opt:()=>({})});assert.deepEqual(visit,['festival']);
const grieving=make(60,45);grieving.flags.livesWithParents=false;grieving.fam.mother.alive=false;grieving.fam.mother.deathAge=grieving.age+grieving.fam.mother.age0;CNSociety.onParentDeath(grieving,'mother',()=>{});const funeral=E.pendingDecisions(grieving)[0];assert.ok(funeral.id.startsWith('funeral_'));assert.equal(CNInteractions.describe(grieving,funeral).from,'爸爸');assert.ok(!funeral.text.includes('已经离世。亲人来问'));assert.equal(funeral.options.length,3);assert.ok(funeral.options.every(o=>/元/.test(o.hint)));const cashBefore=grieving.savings;E.resolve(grieving,funeral,0);assert.equal(cashBefore-grieving.savings,E.sameHome(grieving)?4500:6300);
// 实际缴费和公职年金累积，混合职业只对公职年份累计；报价不消耗随机数。
function insured(sector){const l=make(66,25);l.pension={years:0,indexTotal:0,personal:0,annuity:0,civilYears:0,lastYear:null,calculated:false,monthly:0};l.job={title:sector==='civil'?'基层公共服务岗位':'企业职员',kind:'college',sector,sinceAge:25,salaryHistory:[120000]};l.income=120000;for(let age=25;age<60;age++){l.age=age;l.year=l.born.y+age;CNPension.record(l);}l.age=60;l.year=l.born.y+60;return l;}
const company=insured('private'),government=insured('civil');const beforeQuote=company.rngCount,q=CNPension.quote(company),civilQ=CNPension.quote(government);assert.equal(q.years,35);assert.equal(company.rngCount,beforeQuote);assert.equal(q.annuity,0);assert.ok(civilQ.annuity>0&&civilQ.monthly>q.monthly);const pBefore=JSON.stringify(company.pension);assert.equal(CNPension.record(company),true);assert.equal(CNPension.record(company),false);assert.notEqual(JSON.stringify(company.pension),pBefore);CNPension.retire(company);const pensionIncome=company.income;assert.equal(pensionIncome,company.pension.monthly*12);CNCareer.relocate(company,'北京市','北京');assert.equal(company.income,pensionIncome);assert.equal(CNPension.quote(E.hydrate(E.serialize(company))).monthly,company.pension.monthly);
const retirement=insured('civil');retirement.done.retirement=false;const retiring=E.pendingDecisions(retirement).find(d=>d.id==='retirement');assert.ok(retiring.options[0].hint.includes(E.money(CNPension.quote(retirement).monthly)));assert.ok(retiring.options[0].hint.includes('职业年金'));const badPension=E.serialize(retirement);badPension.pension.personal=-1;assert.throws(()=>E.hydrate(badPension));
console.log('通过补充回归：适中知识与整数奖励、放弃志愿就业、直接入职、同城春节、后事费用、分职业养老金、报价与存档。');
console.log(`100 局 12 岁平均知识：平衡 ${(balancedKnow/100).toFixed(1)}，学习 ${(learningKnow/100).toFixed(1)}；同薪缴费 35 年月养老金：企业 ${q.monthly} 元、公职 ${civilQ.monthly} 元。`);
// 半工半读：当年不直接升级、次年录取可失败；毕业后才升一级，实际收入与养老金缴费一致。
const graduate=make(71,30);graduate.job={title:'企业职员',kind:'college',sector:'private',sinceAge:25,salaryHistory:[120000]};graduate.income=120000;graduate.eduDone='本科';assert.ok(E.transact(graduate,'study',{id:'degree'}).ok);assert.equal(CNEconomy.earned(graduate),84000);assert.equal(graduate.eduDone,'本科');graduate.age++;graduate.year++;CNLocal.year(graduate,{log(){}});assert.equal(graduate.finances.gross,84000);graduate.r.chance=()=>true;const entrance=E.pendingDecisions(graduate)[0];assert.ok(entrance.id.startsWith('studyExam_'));E.resolve(graduate,entrance,0);assert.equal(graduate.eduDone,'本科');assert.equal(graduate.flags.furtherStudy.phase,'enrolled');for(let i=0;i<3;i++){graduate.age++;graduate.year++;CNLocal.year(graduate,{log(){}});}assert.equal(graduate.eduDone,'硕士');graduate.age++;graduate.year++;assert.equal(CNEconomy.earned(graduate),120000);
const failed=make(72,30);failed.job={title:'企业职员',kind:'college',sector:'private',sinceAge:25,salaryHistory:[120000]};failed.income=120000;assert.ok(E.transact(failed,'study',{id:'degree'}).ok);failed.age++;failed.year++;failed.r.chance=()=>false;const unsuccessful=E.pendingDecisions(failed)[0];E.resolve(failed,unsuccessful,0);assert.equal(failed.eduDone,'本科');assert.equal(failed.flags.furtherStudy,undefined);
// 同一恋爱不能连跳交往、婚姻、生育；小概率失败互相避开。
const relationship=make(73,33);
relationship.sex='M';
relationship.savings=3000000; // 已备齐婚房首付与礼金，单独检验婚育间隔。
relationship.done.festival=true;
relationship.done.marriage=false;
relationship.done.children=false;
relationship.romance={count:1,candidate:{name:'周知夏',sex:'F',alive:true}};
function relationshipDecision() {
  let next=E.pendingDecisions(relationship)[0];
  if(next?.id.startsWith('placeProject_')){
    const observe=next.options.find(o=>o.label==='这次只看看');
    E.resolve(relationship,next,observe.i);
    next=E.pendingDecisions(relationship)[0];
  }
  return next;
}
const confession=relationshipDecision();
const spoken=CNInteractions.describe(relationship,confession);
assert.ok(spoken.msgs.every(t=>!t.includes('对方向你')));
E.resolve(relationship,confession,0);
assert.notEqual(relationshipDecision()?.id,'marriage');
relationship.age++;relationship.year++;
assert.notEqual(relationshipDecision()?.id,'marriage');
relationship.age++;relationship.year++;
relationship.income=360000;
const marriage=relationshipDecision();
assert.equal(marriage.id,'marriage');
const agree=marriage.options.find(o=>['决定结婚','同意原方案，办理结婚'].includes(o.label));
assert.ok(agree,'测试家庭有足够预算按原方案结婚');
E.resolve(relationship,marriage,agree.i);
assert.equal(relationship.spouse.marriedAge,35);
assert.notEqual(relationshipDecision()?.id,'children');
relationship.age++;relationship.year++;
assert.notEqual(relationshipDecision()?.id,'children');
relationship.age++;relationship.year++;
const baby=relationshipDecision();
assert.equal(baby.id,'children');
relationship.r.chance=p=>p===.03;
E.resolve(relationship,baby,0);
assert.equal(relationship.flags.fertilityDifficulty,true);
assert.equal(relationship.kids.length,0);
const divorce=make(75,38);divorce.spouse={name:'周知夏',sex:divorce.sex==='M'?'F':'M',alive:true,marriedAge:34};divorce.r.chance=p=>p===.008;CNSociety.year(divorce,()=>{});assert.equal(divorce.spouse,null);assert.equal(divorce.flags.familyCrisisAge,38);assert.equal(divorce.romance?.candidate,undefined);
// 新房型仍走同一买卖、估值和借款账本。
const luxury=make(76,40);luxury.savings=100000000;const homes=E.assetOptions(luxury).houses;assert.equal(homes.length,4);assert.deepEqual(homes.map(h=>h.name),['普通两居','改善型三居','大平层','别墅']);assert.ok(homes[3].cash.price>homes[2].cash.price&&homes[2].cash.price>homes[1].cash.price);assert.ok(E.transact(luxury,'buyHome',{size:'villa',mode:'cash',use:'self'}).ok);assert.equal(luxury.house.name,'别墅');
// 资金转入、收益、亏损、取回与净值核对，估值一年一次，不重复入现金。
const saver=make(77,30),initialNet=E.assetTotals(saver).netWorth;assert.ok(E.transact(saver,'invest',{product:'deposit',fraction:.5}).ok);assert.equal(saver.savings,50000);assert.equal(CNFinance.value(saver),50000);assert.equal(E.assetTotals(saver).netWorth,initialNet);saver.age++;saver.year++;const gain=CNFinance.year(saver,()=>{});assert.equal(gain,750);assert.equal(saver.savings,50000);assert.equal(CNFinance.year(saver,()=>{}),0);const account=E.hydrate(E.serialize(saver));assert.equal(CNFinance.value(account),50750);assert.ok(E.transact(saver,'redeem',{id:saver.investments[0].id}).ok);assert.equal(saver.savings,100750);assert.equal(E.assetTotals(saver).netWorth,initialNet+750);assert.equal(E.transact(saver,'redeem',{id:'missing'}).ok,false);const brokenInvestment=E.serialize(account);brokenInvestment.investments[0].value=-1;assert.throws(()=>E.hydrate(brokenInvestment));
const risk=make(78,30);assert.ok(E.transact(risk,'invest',{product:'equity',fraction:.5}).ok);risk.age++;risk.year++;risk.r.norm=()=>-.2;assert.ok(CNFinance.year(risk,()=>{})<0);assert.ok(CNFinance.value(risk)<50000);
let backgroundEvents=0;const worldTypes=new Set();for(let seed=1;seed<=20000;seed++){const l=make(seed,30),t=CNWorld.year(l,()=>{});if(t!==null){backgroundEvents++;worldTypes.add(t);}}assert.ok(backgroundEvents/20000>.017&&backgroundEvents/20000<.023);assert.equal(worldTypes.size,5);
const degreePay=make(79,30),fixedRng={norm:()=>0};degreePay.eduDone='本科';const bachelorSalary=CNEconomy.startingPay(degreePay,'college',1.6,fixedRng);degreePay.eduDone='硕士';assert.ok(CNEconomy.startingPay(degreePay,'college',1.6,fixedRng)>bachelorSalary);
console.log(`通过最后补充：半工半读减薪与考试/毕业、婚恋生育跨年及失败隔离、直接聊天、四种房型、资金收益亏损与赎回、社会事件 ${backgroundEvents}/20000（${(backgroundEvents/200).toFixed(2)}%）、学历薪酬帮助。`);
