const assert = require('node:assert/strict');
for (const file of ['data','engine','cn-data','cn-household','cn-economy','cn-pension','cn-study','cn-finance','cn-world','cn-assets','cn-queer','cn-career','cn-society','cn-family','cn-city-stories','cn-education','cn-local','cn-engine']) {
  require('../' + file + '.js');
}
const E = CNEngine;
function family(seed) {
  const life = E.createLife({seed,date:'2026-10-23T08:00:00+08:00'});
  life.fam.siblings = [];
  life.flags.friendWeddingGift = true;
  life.kids = [
    {name:'小乔',birthAge:30,sex:'M',alive:true},
    {name:'小禾',birthAge:30,sex:'F',adopted:true,joinedAge:36,alive:true},
    {name:'小雨',birthAge:30,sex:'M',alive:false}
  ];
  return life;
}
function atAge(l,age) {
  l.age = age;
  l.year = l.born.y + age;
}
function childChoice(l) {
  return E.pendingDecisions(l).find(d=>/^child(Explore|Project)_/.test(d.id));
}
function familyYear(l) {
  const lines = [];
  CNFamily.year(l,(_life,category,text)=>lines.push(text));
  return lines;
}
const ages = new Set(), firstInterests = new Set();
for (let seed=1; seed<=24; seed++) {
  const l = family(seed);
  atAge(l,36);
  const entry = familyYear(l);
  assert.ok(entry.some(t=>t.includes('小乔')));
  assert.ok(entry.every(t=>!t.includes('小雨')&&!t.includes('小禾')), '加入家庭前的经历和已故孩子的经历不补写');
  const echoes = new Map();
  for (let age=37; age<=47; age++) {
    atAge(l,age);
    const lines = familyYear(l);
    for (const name of echoes.get(age)||[]) {
      assert.ok(lines.some(t=>t.startsWith(name)), '后续事件应回应对应孩子的选择');
    }
    let decision;
    while ((decision = childChoice(l))) {
      const kid = l.kids.find(k=>decision.id.endsWith('_'+k.id));
      assert.ok(kid.alive);
      const before = l.rngCount;
      const again = childChoice(l);
      assert.equal(l.rngCount,before,'查看对子女的决定不能消耗人生随机数');
      assert.deepEqual(again.options.map(o=>o.label),decision.options.map(o=>o.label));
      const restored = E.hydrate(E.serialize(l));
      const afterLoad = childChoice(restored);
      assert.equal(afterLoad.id,decision.id);
      assert.equal(afterLoad.text,decision.text);
      if (decision.id.startsWith('childExplore_')) {
        E.resolve(l,decision,0);
        E.resolve(restored,afterLoad,0);
        ages.add(age-30);
        firstInterests.add(kid.interest);
        assert.ok(CNFamily.childInterests.includes(kid.interest));
      } else {
        const original = kid.interest;
        const reply = kid.adopted?2:1;
        E.resolve(l,decision,reply);
        E.resolve(restored,afterLoad,reply);
        if (kid.adopted) assert.equal(kid.interest,undefined);
        else assert.notEqual(kid.interest,original);
      }
      assert.deepEqual(l.kids,restored.kids,'读档和原人生选择同一回答应得到相同结果');
      const count = l.choices.length;
      E.resolve(l,decision,0);
      assert.equal(l.choices.length,count);
      if (!echoes.has(age+1)) echoes.set(age+1,[]);
      echoes.get(age+1).push(kid.name);
    }
  }
  assert.equal(l.choices.filter(c=>c.id.startsWith('childExplore_')).length,2);
  assert.equal(l.choices.filter(c=>c.id.startsWith('childProject_')).length,2);
}
assert.equal(ages.size,4);
assert.equal(firstInterests.size,5);
const legacy = family(5);
atAge(legacy,46);
assert.ok(familyYear(legacy).every(t=>!t.includes('小乔')&&!t.includes('小禾')),'旧档不补造从未选择的兴趣经历');
console.log('通过子女成长：24 个种子、五类兴趣、同龄兄妹分别选择、领养与离世、改变方向、放下兴趣、后续呼应及恢复存档。');
