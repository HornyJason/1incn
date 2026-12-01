const assert = require('node:assert/strict');
for (const file of ['data','engine','cn-data','cn-household','cn-economy','cn-pension','cn-study','cn-finance','cn-world','cn-assets','cn-queer','cn-career','cn-society','cn-family','cn-city-stories','cn-education','cn-local','cn-engine','cn-interactions']) {
  require('../'+file+'.js');
}
const E=CNEngine;
const make=seed=>E.createLife({seed,date:'2026-10-23T12:00:00+08:00'});
const stages=['preschoolPlay','schoolLife','interest','youthProject'];
const scenes=new Set(),clubs=new Set(),timelines=new Set();
for(let seed=1;seed<=150;seed++){
  const l=make(seed);
  while(l.alive&&l.age<18){
    const d=E.pendingDecisions(l)[0];
    if(!d){assert.ok(E.step(l));continue;}
    if(stages.includes(d.id)){
      const before=l.rngCount;
      const readAgain=E.pendingDecisions(l)[0];
      assert.equal(readAgain.text,d.text);
      assert.deepEqual(readAgain.options.map(o=>o.label),d.options.map(o=>o.label));
      assert.equal(l.rngCount,before);
      if(d.id==='preschoolPlay'||d.id==='schoolLife')scenes.add(d.title);
      if(d.id==='interest')d.options.slice(0,3).forEach(o=>clubs.add(o.label));
    }
    E.resolve(l,d,E.autoChoice(l,d));
  }
  if(l.alive){
    const selected=l.choices.filter(c=>stages.includes(c.id));
    assert.equal(selected.length,new Set(selected.map(c=>c.id)).size);
    assert.ok(l.done.zhongkao);
    timelines.add(selected.map(c=>c.age).join(','));
  }
}
assert.ok(scenes.size>=11);
assert.equal(clubs.size,9);
assert.ok(timelines.size>=12);

const l=make(Array.from({length:50},(_,i)=>i).find(i=>CNQueer.draw(i,3503)<.75&&CNQueer.draw(i,0x54555402)<.45));
l.age=16;l.year=l.born.y+16;
l.hobbies=['constructor'];
const project=E.pendingDecisions(l)[0];
assert.equal(project.id,'youthProject');
assert.match(project.text,/constructor/);
for(const o of project.options){
  const copy=E.hydrate(E.serialize(l));
  E.resolve(copy,E.pendingDecisions(copy)[0],o.i);
  const replay=E.hydrate(E.serialize(copy));
  // 保存了原选择，即使后来换兴趣也应该接回当时做的项目。
  copy.hobbies.push('另一件事');replay.hobbies.push('另一件事');
  assert.ok(E.step(copy)&&E.step(replay));
  assert.deepEqual(E.serialize(copy),E.serialize(replay));
  if(o===project.options.at(-1)){
    assert.equal(copy.done.youthEcho,undefined);
    assert.ok(!copy.hobbies.includes('constructor'));
  }else{
    assert.ok(copy.done.youthEcho);
    if(o.i===0)assert.ok(copy.log.some(e=>e.age===17&&e.t.includes('constructor')));
    else assert.ok(!copy.hobbies.includes('constructor'));
  }
}
const teen=make(81);
const setAge=(life,age)=>{life.age=age;life.year=life.born.y+age;};
setAge(teen,10);assert.ok(E.transact(teen,'exploreInterest',{name:'树叶图鉴'}).ok);
setAge(teen,15);assert.ok(E.transact(teen,'exploreInterest',{name:'画旧票根 <&>'}).ok);
const root=E.serialize(teen);
function decideAt(l,age,id,option){
  setAge(l,age);
  for(let i=0;i<40;i++){
    const d=E.pendingDecisions(l)[0];if(!d)return null;
    if(d.id===id){if(option!=null)E.resolve(l,d,option);return d;}
    E.resolve(l,d,0);
  }
  throw Error('决定未处理完');
}
for(const [route,reply] of [[0,0],[0,1],[1,0],[2,0]]){
  const l=E.hydrate(structuredClone(root));
  const first=decideAt(l,23,'adultPlan',route);
  assert.ok(first.text.includes('15 岁')&&first.text.includes('画旧票根 <&>')&&!first.text.includes('树叶图鉴'));
  const copy=E.hydrate(E.serialize(l));
  setAge(copy,26);
  const d=decideAt(copy,26,'adultPlanVisit');
  if(route===2){assert.equal(d,null);continue;}
  const before=copy.savings;
  copy.finances={year:copy.year,balance:0,expense:0,other:0};
  E.resolve(copy,d,reply);
  const paid=route===0&&reply===0?180:0;
  assert.equal(copy.savings-before,paid);assert.equal(copy.finances.sideJobs||0,paid);assert.equal(copy.finances.balance,paid);
  E.resolve(copy,d,reply);assert.equal(copy.savings-before,paid);
  assert.ok(!E.pendingDecisions(copy).some(item=>item.id==='adultPlanVisit'));
}
console.log(`童年回归通过：${scenes.size} 个幼年和小学场景、${clubs.size} 种兴趣、${timelines.size} 种年龄组合，以及自定义兴趣、换方向、暂停和存档回响。`);
