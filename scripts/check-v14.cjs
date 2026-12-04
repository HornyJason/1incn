const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
for(const [,file] of fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script (?:defer )?src="([^"?]+\.js)(?:\?[^"]*)?"><\/script>/g)){
  if(['data.js','engine.js'].includes(file)||(file.startsWith('cn-')&&!['cn-app.js','cn-animation.js','cn-visuals.js'].includes(file)))require(path.join(root,file));
}
const E=CNEngine;
const kit={
  dec:(l,id,title,text,options)=>({id,title,text,options:options.map((o,i)=>({...o,i}))}),
  opt:(label,hint,apply,w=1)=>({label,hint,apply,w})
};
const log=(l,c,t,tone)=>l.log.push({age:l.age,year:l.year,c,t,tone});
const roundTrip=l=>E.hydrate(E.serialize(l));
function age(l,a){l.age=a;l.year=l.born.y+a;l.finances={year:l.year,balance:0,expense:0,studentWork:0};return l;}
function student(seed,interested,school='北京工商大学',tier='一本'){
  const l=age(E.createLife({seed,pref:'北京市',settlement:'urban'}),19);
  l.edu={stage:'univ',label:'本科在读',school,tier,major:'工科与计算机',
    campus:{school,city:'北京',pref:'北京市',lodging:'dorm'},funding:{startAge:18,yearsWorked:0}};
  Object.assign(l.flags,{major:'engineering',degree:'本科',gradAge:22});
  l.hobbies=interested?['编程和自然观察']:[];
  l.stats.know=70;l.focus='平衡';l.done={major:true,further:true};
  return l;
}
const choose=(l,d,re)=>{
  assert.ok(d,'有可选事件');
  const option=d.options.find(o=>re.test(o.label));assert.ok(option,d.title);
  E.resolve(l,d,option.i);
};
const meeting=l=>CNAcademics.postgrad(l,kit)?.[0];

const names='北京大学 中国人民大学 清华大学 北京航空航天大学 北京理工大学 中国农业大学 北京师范大学 中央民族大学 南开大学 天津大学 大连理工大学 东北大学 吉林大学 哈尔滨工业大学 复旦大学 同济大学 上海交通大学 华东师范大学 南京大学 东南大学 浙江大学 中国科学技术大学 厦门大学 山东大学 中国海洋大学 武汉大学 华中科技大学 湖南大学 中南大学 国防科技大学 中山大学 华南理工大学 四川大学 电子科技大学 重庆大学 西安交通大学 西北工业大学 西北农林科技大学 兰州大学'.split(' ');
const campuses=CNEliteCampuses.campuses;
assert.deepEqual(campuses.map(c=>c.school).sort(),names.sort());
const admissionPool=new Set();
for(const c of campuses){
  const l=student(4,true,c.school,'985');
  l.pref=c.pref;l.city=c.city;
  l.edu.campus={pref:c.pref,city:c.city,school:c.school,lodging:'dorm'};
  assert.ok(CNEducation.validCampus(l.edu.campus),c.school);
  const d=CNEliteCampuses.decisions(roundTrip(l),kit)?.[0];
  assert.equal(d?.id,'campus985_'+c.id);assert.equal(d.options.length,2);
  const current=roundTrip(l);
  E.resolve(current,CNEliteCampuses.decisions(current,kit)[0],0);
  assert.equal(CNEliteCampuses.decisions(current,kit),null);
  for(let seed=0;seed<128;seed++){
    for(const target of CNEducation.campusOptions({...l,seed},'985')){
      assert.ok(target.city!=='杨凌'||target.pref===c.pref);
      admissionPool.add(target.school);
    }
  }
}
assert.deepEqual([...admissionPool].sort(),names);
assert.equal(new Set(campuses.map(c=>c.title)).size,39);
assert.equal(new Set(campuses.map(c=>c.text)).size,39);
assert.equal(CNEliteCampuses.decisions(student(4,false),kit),null);

const results={better:0,recommendation:[0,0],internship:[0,0],up:0,home:0,failed:0,onTime:0,delayed:0};
const researchScenes=new Set();
for(let seed=0;seed<100;seed++){
  const pair=[student(seed,false),student(seed,true)];
  for(const [i,l] of pair.entries()){
    for(let a=19;a<=22;a++){
      age(l,a);CNAcademics.year(l,log);
      if(CNAcademics.internships(l,kit))l.seenInternship=true;
    }
    results.internship[i]+=Number(!!l.seenInternship);
    const d=meeting(l);
    results.recommendation[i]+=Number(d.options.some(o=>o.label.startsWith('申请推免')));
  }
  const [ordinary,l]=pair;
  assert.ok(l.edu.academic.total>ordinary.edu.academic.total);
  results.better++;
  const d=meeting(l),targets=d.options.filter(o=>o.label.startsWith('考研'));
  assert.ok(targets.length>1&&targets.at(-1).label.includes(l.edu.school));
  E.resolve(l,d,targets[0].i);
  assert.equal(roundTrip(l).edu.graduateApplication.target.school,l.edu.graduateApplication.target.school);
  const target=l.edu.graduateApplication.target.school;
  choose(l,meeting(l),/查看结果/);
  if(l.edu.stage!=='grad'){results.failed++;continue;}
  if(l.edu.school===target)results.up++;
  else{assert.equal(l.edu.school,'北京工商大学');results.home++;}
  assert.equal(l.eduDone,'本科');assert.equal(l.flags.gradAge,25);
  for(const a of [23,24]){
    age(l,a);
    const r=CNAcademics.research(l,kit)?.[0];
    assert.ok(r);researchScenes.add(r.id);
    E.resolve(l,r,seed%2?0:2);
    assert.equal(CNAcademics.research(l,kit),null);
  }
  age(l,25);CNAcademics.beforeFinish(l,log);
  if(l.edu.graduate.progress>=5&&!l.edu.graduate.requestedDelay){assert.equal(l.flags.gradAge,25);results.onTime++;}
  else{assert.equal(l.flags.gradAge,26);results.delayed++;}
  assert.equal(roundTrip(l).edu.graduate.progress,l.edu.graduate.progress);
}
assert.ok(results.recommendation[1]>results.recommendation[0]+15);
assert.ok(results.internship[1]>results.internship[0]+20);
assert.ok(results.up&&results.home&&results.failed&&results.onTime&&results.delayed);
assert.equal(researchScenes.size,8);
const candidate=Array.from({length:100},(_,seed)=>{
  const l=age(student(seed,true),22);
  l.edu.academic={years:4,total:384,age:22,score:96};
  return l;
}).find(l=>meeting(l).options.some(o=>o.label==='申请推免 · 北京工商大学'));
choose(candidate,meeting(candidate),/^申请推免 · 北京工商大学$/);
assert.equal(candidate.edu.graduateApplication.route,'recommend');
choose(candidate,meeting(candidate),/查看结果/);
if(candidate.edu.stage==='grad')assert.equal(candidate.edu.graduate.route,'recommend');
else assert.equal(candidate.edu.graduateApplication,undefined);
const top=age(student(4,true,'清华大学','985'),22);
assert.deepEqual(meeting(top).options.filter(o=>o.label.startsWith('考研')).map(o=>o.label),['考研 · 清华大学']);

let found=false;
for(let seed=0;seed<100&&!found;seed++){
  const l=age(student(seed,true),20);
  l.edu.academic={years:2,age:20,total:180,score:90};
  const d=CNAcademics.internships(l,kit)?.[0];
  if(!d)continue;
  const balance=l.savings;
  choose(l,d,/留下来/);
  assert.equal(l.savings-balance,l.finances.internshipPay);
  assert.equal(l.flags.internship.strong,true);
  age(l,22);l.eduDone='本科';
  const control=roundTrip(l);delete control.flags.internship.strong;
  CNCareer.startSearch(l);CNCareer.startSearch(control);
  const premium=CNCareer.offers(l).find(o=>o.company==='凭专业实习作品应聘');
  const usual=CNCareer.offers(control).find(o=>o.company==='凭假期实习证明应聘');
  assert.equal(premium.title,usual.title);
  const base=usual.income-usual.internshipBonus;
  assert.equal(premium.income,base+Math.min(18000,Math.round(base*.12)));
  assert.equal(usual.income,base+Math.min(12000,Math.round(base*.08)));
  found=true;
}
assert.ok(found);
console.log('39 所学校与专属剧情，专业兴趣对学业、推免和实习的影响，考研去向、研究生选择和存档均通过。',results);
