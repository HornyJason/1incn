const assert = require('node:assert/strict');
for (const file of ['data','engine','cn-data','cn-household','cn-economy','cn-pension','cn-study','cn-finance','cn-world','cn-education','cn-society','cn-family','cn-city-stories','cn-assets','cn-queer','cn-career','cn-local','cn-engine']) {
  require('../' + file + '.js');
}
const E = CNEngine;
const date = '2026-10-23T08:00:00+08:00';
const starts = [], socials = [], scores = [], atExam = [], places = new Set();
const tiers = new Set();
const make = (seed,opts = {}) => E.createLife({seed,date,...opts});
function quantile(values, fraction) {
  const sorted = [...values].sort((a,b)=>a-b);
  return sorted[Math.floor((sorted.length-1)*fraction)];
}
for (let seed = 0; seed < 1000; seed++) {
  const life = make(seed), starting = life.stats.know;
  starts.push(starting);
  socials.push(life.stats.social);
  assert.equal(life.learningStart,starting);
  assert.equal(life.snaps[0].know,starting);
  assert.ok(Number.isInteger(starting) && starting>=5 && starting<=50);
  const other = make(seed,{sex:life.sex==='F'?'M':'F',pref:life.pref==='北京市'?'四川省':'北京市'});
  assert.equal(other.stats.know,starting);
  assert.equal(other.stats.social,life.stats.social);
  if(other.rural!==life.rural)places.add('跨城乡');
  if(other.wealth!==life.wealth)places.add('跨家庭收入');
  const stored = E.hydrate(E.serialize(life));
  assert.equal(stored.stats.know,starting);
  assert.equal(stored.learningStart,starting);
  E.runAuto(life,18);
  if(!life.alive)continue;
  let decision=E.pendingDecisions(life)[0];
  while(decision&&!['further','major','examRetry'].includes(decision.id)){
    E.resolve(life,decision,E.autoChoice(life,decision));
    decision=E.pendingDecisions(life)[0];
  }
  if(!decision)continue; // Early employment and its completed education path.
  atExam.push(life.stats.know);
  if(decision.id==='further')E.resolve(life,decision,0);
  if(life.edu.admission.phase==='repeat'){
    E.runAuto(life,life.edu.admission.retryAge);
    if(!life.alive)continue;
    let exam=E.pendingDecisions(life)[0];
    while(exam&&!exam.id.startsWith('examAgain_')){E.resolve(life,exam,E.autoChoice(life,exam));exam=E.pendingDecisions(life)[0];}
    assert.ok(exam.id.startsWith('examAgain_'));
    E.resolve(life,exam,0);
  }
  scores.push(life.edu.admission.score);
  const savedScore=life.edu.admission.score;
  assert.equal(E.hydrate(E.serialize(life)).edu.admission.score,savedScore);
  for(let n=0;n<6 && life.edu.admission.phase!=='done';n++){
    const next=E.pendingDecisions(life)[0];
    if(!next)break;
    E.resolve(life,next,next.id==='examRetry'?1:0);
  }
  if(life.edu.tier)tiers.add(life.edu.tier);
}
assert.equal(places.size,2);
for(const values of [starts,socials]){
  assert.equal(new Set(values).size,46);
  assert.ok(quantile(values,.1)<=11 && quantile(values,.9)>=44);
  assert.ok(quantile(values,.5)>=24 && quantile(values,.5)<=30);
  assert.ok(values.filter(x=>x>=40).length<=values.length*.30);
}
assert.ok(starts.filter((value,i)=>value===socials[i]).length<starts.length*.06);
assert.ok(quantile(atExam,.95)<92);
assert.ok(scores.length>=900 && scores.filter(n=>n===740).length<scores.length*.12);
assert.ok(quantile(scores,.9)-quantile(scores,.1)>170);
assert.ok(tiers.size>=5);

const legacy=require('./fixtures/v01-save.json');
for(const knowledge of [0,1,19.5]){
  const save=structuredClone(legacy);
  save.stats.know=knowledge;
  assert.equal(E.hydrate(save).stats.know,knowledge);
  assert.equal(save.learningStart,undefined);
}
// 固定同一份试卷、考场发挥与学校，单独比较后天的知识增长及旧存档的加分。
function exam(start,know,repeat=false){
  const l=make(42);
  delete l.startingAbilities;
  if(start==null)delete l.learningStart;else l.learningStart=start;
  l.stats.know=know;
  l.age=repeat?19:18;l.year=l.born.y+l.age;
  l.edu={stage:'hs',admission:{phase:repeat?'repeat':'exam',...(repeat?{retryAge:l.age}:{})}};
  const restored=E.hydrate(E.serialize(l));
  restored.r.norm=mean=>mean;
  const d=E.pendingDecisions(restored)[0];
  E.resolve(restored,d,0);
  return restored.edu.admission.score;
}
for(const repeat of [false,true]){
  const base=exam(46,46,repeat);
  assert.equal(exam(46,56,repeat)-base,50);
  const birthAdvantage=exam(56,56,repeat)-base;
  assert.ok(birthAdvantage>0 && birthAdvantage<50);
  assert.equal(exam(null,12,repeat)-exam(null,2,repeat),50);
}
console.log('出生知识 1,000 个种子：P10 / P50 / P90 为 '+[.1,.5,.9].map(p=>quantile(starts,p)).join(' / ')+
  '。'+scores.length+' 名考生的成绩 P10 / P50 / P90 为 '+[.1,.5,.9].map(p=>quantile(scores,p)).join(' / ')+
  '，'+scores.filter(s=>s===740).length+' 人触及 740，覆盖 '+tiers.size+' 个录取层次。');
