const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
for(const [,file] of fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script (?:defer )?src="([^"?]+\.js)(?:\?[^"]*)?"><\/script>/g)){
  if(['data.js','engine.js'].includes(file)||file.startsWith('cn-')&&!['cn-app.js','cn-animation.js','cn-visuals.js'].includes(file))require(path.join(root,file));
}
const E=CNEngine;
const date='2026-12-02T12:00:00+08:00';
const fixed={norm:()=>0};
function adult(seed,degree='高中',settlement='urban'){
  const l=E.createLife({seed,date,pref:'广东省',settlement});
  l.age=30;l.year=l.born.y+l.age;l.started=true;
  l.edu={stage:'work',label:'工作'};l.eduDone=degree;
  l.savings=70000;l.finances={year:l.year,balance:0,expense:0};l.stats.social=54;
  return l;
}
const degreeList=['高中','中职','大专','本科','硕士','博士'];
const sameJob=degreeList.map(degree=>CNEconomy.payQuote(adult(8,degree),'skilled',1.45,fixed));
assert.ok(sameJob.every((row,i)=>i===0||row.income>sameJob[i-1].income));
const bachelor=adult(8,'本科'),master=adult(8,'硕士'),doctor=adult(8,'博士');
const bachelorPay=CNEconomy.startingPay(bachelor,'college',1.55,fixed);
assert.ok(CNEconomy.startingPay(master,'college',1.55,fixed)>bachelorPay*1.14);
assert.ok(CNEconomy.startingPay(doctor,'college',1.55,fixed)>bachelorPay*1.29);
bachelor.edu.tier='985';
assert.ok(CNEconomy.startingPay(bachelor,'college',1.55,fixed)>bachelorPay);
const incomplete=adult(8);
incomplete.edu={stage:'grad'};incomplete.eduDone='本科';incomplete.flags.degree='硕士';
assert.equal(CNEconomy.completedDegree(incomplete),'本科');

let academicTotal=Object.fromEntries(degreeList.map(degree=>[degree,0]));
for(let seed=0;seed<400;seed++)for(const degree of degreeList){
  const l=adult(seed,degree);l.flags.major='engineering';
  CNCareer.startSearch(l);
  const offers=CNCareer.offers(l);
  assert.ok(offers.length>=3&&offers.length<=4);
  assert.equal(new Set(offers.map(o=>o.title)).size,offers.length);
  if(degree==='硕士'||degree==='博士')assert.equal(offers.filter(o=>o.required===degree).length,1);
  if(degree==='本科')assert.ok(offers.some(o=>o.required==='本科'));
  if(degree==='高中')assert.ok(offers.every(o=>!o.required&&!o.educationBonus));
  assert.ok(offers.every(o=>o.income>=CNCareer.floor(l)));
  academicTotal[degree]+=Math.max(...offers.map(o=>o.income));
}
assert.ok(degreeList.every((degree,i)=>i===0||academicTotal[degree]>academicTotal[degreeList[i-1]]));
assert.ok(academicTotal.本科>academicTotal.高中*1.45);
assert.ok(academicTotal.硕士>academicTotal.本科*1.12);
assert.ok(academicTotal.博士>academicTotal.硕士*1.14);

let switched=0;
for(const settlement of ['urban','town','rural'])for(const course of CNStudy.skills){
  const l=adult(63,'高中',settlement);
  CNCareer.startSearch(l);
  const cached=CNCareer.offers(l);
  const opening=l.savings;
  assert.ok(E.transact(l,'study',{id:'skill',field:course.id}).ok);
  assert.equal(opening-l.savings,CNStudy.skillCost);
  assert.equal(l.finances.balance,-CNStudy.skillCost);
  const after=CNCareer.offers(l);
  assert.ok(after.some(o=>o.trainingName===course.name&&o.trainingBonus>0&&o.trainingBonus<=12000));
  switched+=Number(after.some(o=>!cached.some(old=>old.title===o.title)));
  if(settlement!=='urban')assert.ok(after.every(o=>!o.required&&o.title!==course.city[0]));
  assert.ok(after.every(o=>CNStudy.trainedFor(l,o.title)||!o.trainingBonus));
  l.age++;l.year++;
  assert.ok(!E.transact(l,'study',{id:'skill',field:course.id}).ok);
  assert.deepEqual(E.hydrate(E.serialize(l)).skillCourses,l.skillCourses);
}
assert.ok(switched>10);

const source=adult(38,'高中');
CNCareer.hire(source,{title:'设备维修技师',kind:'skilled',income:80000});
source.log.push({age:source.age,year:source.year,c:'money',t:'你花费 4,000 元报名职业技能课程，开始认真学一点新东西。'});
delete source.skillCourses;
const trained=E.hydrate(E.serialize(source));
assert.deepEqual(trained.skillCourses,[{id:'repair',age:30}]);
trained.age=37;trained.year=trained.born.y+37;
const kit={dec:(l,id,title,text,options)=>({id,title,text,options}),opt:(label,hint)=>({label,hint})};
assert.ok(CNWorkStories.advancement(trained,kit)[0].options.some(o=>o.hint.includes('相关课程作品')));
const retained=adult(51,'硕士');
retained.flags.major='design';
CNCareer.startSearch(retained);
assert.ok(E.transact(retained,'study',{id:'skill',field:'design'}).ok);
const hiring=CNCareer.decisions(retained,kit)[0];
assert.ok(hiring.options.some(o=>/学历加薪/.test(o.hint)));
assert.ok(hiring.options.some(o=>/技能课程加薪/.test(o.hint)));
assert.ok(hiring.options.some(o=>/学历要求 硕士/.test(o.hint)));
const early=adult(2471839543,'');
early.age=18;early.year=early.born.y+early.age;early.edu={stage:'work',label:'寻找新的工作',admission:{route:'training',phase:'done'}};
early.focus='学习';early.flags.gradAge=18;
assert.equal(CNEconomy.completedDegree(early),'初中');
const applyKit={dec:(l,id,title,text,options)=>({id,title,text,options:options.map((option,i)=>({...option,i}))}),
  opt:(label,hint,apply)=>({label,hint,apply}),log(){}};
const firstWork=CNCareer.decisions(early,applyKit)[0];
assert.equal(early.eduDone,'初中');
assert.ok(CNCareer.offers(early).every(o=>!o.educationBonus));
assert.ok(firstWork.options.every(o=>!/学历加薪/.test(o.hint)));
E.resolve(early,firstWork,0);
assert.equal(early.focus,'事业');
assert.doesNotMatch(early.log.at(-1).t,/学历.*加薪/);
early.focus='学习';
CNCareer.hire(early,{title:'新的岗位',kind:'skilled',income:50000});
assert.equal(early.focus,'学习','已有工作经历后，换工作保留自己选择的重心');
const young=adult(2471839543,'初中','rural');
young.age=16;young.year=young.born.y+young.age;young.edu={stage:'training',label:'初中毕业，等待就业'};
young.flags.earlyWork=true;young.focus='学习';
const studentJob=E.pendingDecisions(young).find(d=>d.id==='earlyJob');
assert.ok(studentJob);
E.resolve(young,studentJob,0);
assert.equal(young.focus,'事业');
console.log('400 组同条件求职的最高月薪平均值',Object.fromEntries(degreeList.map(d=>[d,Math.round(academicTotal[d]/400/12)])));
console.log('通过学历分档、研究生岗位、九门课程的城乡报价、缓存更新、旧课程恢复与晋升帮助。');
