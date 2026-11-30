const assert=require('node:assert/strict');
for(const f of ['data','engine','cn-data','cn-household','cn-economy','cn-pension','cn-study','cn-finance','cn-world','cn-assets','cn-queer','cn-career','cn-society','cn-family','cn-city-stories','cn-education','cn-local','cn-engine','cn-views','cn-interactions'])require('../'+f+'.js');
const E=CNEngine;
function elderly(rural){
  const l=E.createLife({seed:55,pref:'江西省',settlement:rural?'rural':'urban',date:'2026-01-01T12:00:00+08:00'});
  l.age=72;l.year=l.born.y+l.age;l.edu={stage:'work',label:'退休'};l.retired=true;
  l.done={further:true,career:true,housing:true,retirement:true,social:true,ruralCoop:true};
  l.fam.siblings=[];l.kids=[];l.fam.father.alive=l.fam.mother.alive=false;l.friends.forEach(p=>p.alive=false);
  l.queer.enabled=false;l.spouse=null;l.partner=null;
  return l;
}
function pick(l,d,matcher){
  const o=d.options.find(o=>matcher.test(o.label));assert.ok(o);E.resolve(l,d,o.i);
}
for(const rural of [true,false]){
  const l=elderly(rural),d=E.pendingDecisions(l)[0];assert.equal(d.id,'later');
  assert.ok(!d.options.some(o=>o.label.includes('相处的时间')));
  const card=CNInteractions.describe(l,d);assert.equal(card.from,'写给自己');
  assert.ok(!card.msgs.some(m=>m.includes('一起吃顿饭')));
  pick(l,d,rural?/村口晒谷场/:/小区活动室/);
  const restored=E.hydrate(E.serialize(l)),friend=restored.friends.find(f=>f.id==='later-walker');assert.ok(friend.alive);
  restored.age=75;restored.year=restored.born.y+75;assert.ok(!E.pendingDecisions(restored).some(d=>d.id==='laterReturn'));
  restored.age++;restored.year++;if(rural)friend.alive=false;
  const follow=E.pendingDecisions(restored)[0];assert.equal(follow.id,'laterReturn');
  if(rural){assert.ok(!follow.options.some(o=>o.label.includes(friend.name)));assert.match(follow.text,/已经去世/);pick(restored,follow,/自己的步调/);}
  else {pick(restored,follow,/回个电话/);assert.equal(friend.lastContactAge,76);}
  assert.ok(!E.pendingDecisions(restored).some(d=>d.id==='laterReturn'));
}
const family=elderly(false);family.kids=[{name:'小杏',sex:'F',birthAge:25,alive:true}];
const d=E.pendingDecisions(family)[0];assert.ok(d.options.some(o=>o.label.includes('小杏')));pick(family,d,/自己的节奏/);
assert.ok(family.flags.memoir);
const legacy=elderly(false);legacy.done.later=true;legacy.choices.push({id:'later',age:72,option:0,label:'和家人多相处'});
legacy.age=78;legacy.year=legacy.born.y+78;assert.ok(!E.pendingDecisions(legacy).some(d=>d.id==='laterReturn'));
console.log('通过无亲友晚年、具名邻里伙伴、城乡场所、伴友离世、独处选择、四年后联络与旧档。');
