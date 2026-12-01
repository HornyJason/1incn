const assert=require('node:assert/strict');
for(const f of ['data','engine','cn-data','cn-household','cn-economy','cn-pension','cn-study','cn-finance','cn-world','cn-assets','cn-queer','cn-career','cn-society','cn-family','cn-city-stories','cn-education','cn-local','cn-engine'])require('../'+f+'.js');
const E=CNEngine;
function at18(stage){
  const l=E.createLife({seed:3,date:'2026-10-28T12:00:00+08:00'});
  l.age=18;l.year=l.born.y+18;l.edu={stage};l.flags.earlySkill=stage==='training';
  return l;
}
for(const stage of ['voc','training']){
  const worker=at18(stage),choice=E.pendingDecisions(worker)[0];
  assert.equal(choice.id,'further');assert.ok(!choice.text.includes('三年的准备'));
  E.resolve(worker,choice,1);
  assert.equal(worker.edu.stage,'work');assert.equal(worker.eduDone,stage==='voc'?'中职':'初中');
  assert.match(E.pendingDecisions(worker)[0].id,/^jobSearch_/);
}
const voc=at18('voc');voc.r.norm=()=>650;
E.resolve(voc,E.pendingDecisions(voc)[0],0);
assert.equal(voc.edu.admission.phase,'major');
E.resolve(voc,E.pendingDecisions(voc)[0],0);
const colleges=E.pendingDecisions(voc)[0].options;
assert.ok(colleges.length>1);
assert.ok(colleges.slice(0,-1).every(o=>o.label.includes('专科')));
const learner=at18('training');
E.resolve(learner,E.pendingDecisions(learner)[0],0);
assert.equal(learner.edu.admission.score,undefined);assert.equal(learner.edu.admission.retryAge,19);
const next=E.hydrate(E.serialize(learner));E.runAuto(next,19);
let exam=E.pendingDecisions(next)[0];
while(exam&&!exam.id.startsWith('examAgain_')){E.resolve(next,exam,E.autoChoice(next,exam));exam=E.pendingDecisions(next)[0];}
assert.equal(exam.id,'examAgain_19');assert.ok(!exam.title.includes('又'));
E.resolve(next,exam,0);assert.equal(next.edu.admission.phase,'score');
const old=at18('voc');old.edu.admission={phase:'score',score:670};
assert.ok(E.pendingDecisions(old)[0].options.some(o=>o.label==='985院校'));
assert.equal(at18('training').eduDone,'');
console.log('18岁学籍分流通过：中职实操升学或就业、自学备考一年或就业；旧志愿保留。');
