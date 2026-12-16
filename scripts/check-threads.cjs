const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
for(const [,file] of html.matchAll(/<script (?:defer )?src="(cn-[^"?]+\.js)/g)){
  if(!['cn-app.js','cn-animation.js','cn-visuals.js'].includes(file))require(path.join(root,file));
}
const engine=CNEngine;
const create=(seed,eraYear,options={})=>engine.createLife({seed,eraYear,date:'2026-12-12T12:00:00+08:00',...options});
const clone=life=>engine.hydrate(engine.serialize(life));

// Actively choose whether to stay in touch. An automatic player may turn
// down the visit, in which case the later scenes must not be scheduled.
function playLamp(visit){
  const life=create(4,1975,{opening:'lamp'});
  for(let step=0;life.alive&&step<600;step++){
    const decision=engine.pendingDecisions(life)[0];
    if(!decision){assert.ok(engine.step(life));continue;}
    const option=decision.id==='homeKeyReturn'?visit:engine.autoChoice(life,decision);
    engine.resolve(life,decision,option);
  }
  assert.ok(!life.alive&&life.done.homeKeyReturn);
  return life;
}
const left=playLamp(1);
assert.ok(!left.done.homeKeyAgain&&!left.done.lampWednesday);
const city=playLamp(0);
assert.equal(city.rural,false);
assert.ok(city.done.homeKey&&city.done.lampSchool&&city.done.homeKeyReturn);
assert.ok(city.done.homeKeyAgain&&city.done.lampWednesday);
assert.match(CNViews.recollections(city),/别等我/);
const record=city.choices.find(event=>event.id==='homeKeyAgain');
const oldNote='你妈当年写的字：“今天又要晚点下班。写完作业先吃饭，别等我。”';
record.presentation={name:engine.nameOf(city),surname:city.name.sei,kind:'letter',year:city.born.y+record.age,
  age:record.age,title:'练习册里夹着一张便条',text:oldNote,options:[],msgs:['找到一本你的练习册。']};
const fixed=clone(city);
assert.deepEqual(fixed.choices.find(event=>event.id===record.id).presentation.msgs.at(-1),oldNote);
assert.ok(CNViews.album(fixed).includes(oldNote));
const saved=JSON.stringify(engine.serialize(city));
const people=CNThreads.cast(city);
assert.ok(people.some(person=>person.kind==='aunt'));
for(const person of people){
  const next=CNThreads.start(city,person.id);
  assert.equal(next.born.y,person.year);
  assert.equal(next.thread.source,engine.nameOf(city));
  if(person.kind==='parent'){
    assert.equal(next.year,city.born.y);
    assert.ok(next.kids.some(child=>child.name===engine.nameOf(city)&&child.know>0&&child.social>0));
    assert.ok(next.job);
    const decision=engine.pendingDecisions(next)[0];
    assert.equal(decision.id,'sharedMeeting');
    engine.resolve(next,decision,0);
    assert.equal(next.kinship.childcare.mode,'self');
    assert.equal(engine.freeTime(next),1);
    assert.ok(!engine.pendingDecisions(next)[0]?.id.startsWith('childcare_'));
  }else{
    engine.runAuto(next,next.thread.sharedAge+4);
    if(next.age>next.thread.sharedAge+2)assert.ok(next.done.sharedMeeting);
  }
  clone(next);
}
assert.equal(JSON.stringify(engine.serialize(city)),saved);
assert.notEqual(CNThreads.start(city,'mother',1).seed,CNThreads.start(city,'mother',2).seed);
const family=engine.runAuto(create(12,1975));
const child=CNThreads.cast(family).find(person=>person.kind==='child');
assert.ok(child);
const daughter=CNThreads.start(family,child.id);
assert.equal(daughter.fam.father.sei+daughter.fam.father.name,engine.nameOf(family));
assert.equal(daughter.fam.mother.sei+daughter.fam.mother.name,family.kids[Number(child.id.split('-')[1])].otherParent.name);
assert.equal(daughter.fam.siblings.length,0);
const sample=create(940,2000);
const original=CNThreads.random(sample,'health')();
for(let times=0;times<55;times++)sample.r();
assert.equal(CNThreads.random(sample,'health')(),original);
assert.notEqual(CNThreads.random(sample,'growth')(),original);
assert.equal(engine.freeTime(sample),2);
assert.ok(engine.useTime(sample,'第一次'));
assert.ok(engine.useTime(sample,'第二次'));
assert.ok(!engine.useTime(sample,'第三次'));
assert.equal(engine.freeTime(clone(sample)),0);
const tampered=engine.serialize(sample);
tampered.calendar.used.push('多出的一次');
assert.throws(()=>engine.hydrate(tampered));
const slow=create(18,1999);
let passed=0;
for(let turn=0;slow.alive&&turn<350;turn++){
  const decision=engine.pendingDecisions(slow)[0];
  if(!decision){assert.ok(engine.step(slow));continue;}
  if(CNThreads.optional(decision)){
    const stats={...slow.stats},before=slow.choices.length;
    assert.ok(CNThreads.pass(slow,decision));passed++;
    assert.equal(slow.choices.length,before);
    assert.deepEqual(slow.stats,stats);
    assert.ok(!engine.pendingDecisions(slow).some(next=>next.id===decision.id));
  }else{
    assert.ok(!CNThreads.pass(slow,decision));
    engine.resolve(slow,decision,engine.autoChoice(slow,decision));
  }
}
assert.ok(!slow.alive&&passed>0);
clone(slow);
console.log('通过 402 的灯、亲友换视角、照护和时间、旧便条、略过小事与独立随机流。');
