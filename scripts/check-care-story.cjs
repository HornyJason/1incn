const assert = require('node:assert/strict');
for (const file of ['data','engine','cn-data','cn-household','cn-economy','cn-pension','cn-study','cn-finance','cn-world','cn-assets','cn-queer','cn-career','cn-society','cn-family','cn-city-stories','cn-education','cn-local','cn-care-story','cn-engine']) {
  require('../' + file + '.js');
}
const E = CNEngine;
const make = (opening, seed = 82, sex = 'F', year = 2026) =>
  E.createLife({opening, seed, sex, date:year + '-10-23T12:00:00+08:00'});
const resume = l => E.hydrate(E.serialize(l));

function choose(l, age, id, index) {
  E.runAuto(l, age);
  assert.ok(l.alive);
  const d = E.pendingDecisions(l)[0];
  assert.equal(d.id, id);
  assert.deepEqual(E.pendingDecisions(resume(l))[0].options.map(o => o.label), d.options.map(o => o.label));
  E.resolve(l, d, index);
  return resume(l);
}

const labels = new Set();
for (const sex of ['M', 'F']) {
  const a = make('adopted', 82, sex);
  assert.equal(a.careStory.kind, 'adopted');
  assert.ok(a.fam.mother.age0 >= 30 && a.fam.father.age0 >= 30);
  assert.equal(a.log.filter(e => e.c === 'family').length, 1);
  assert.ok(a.log[1].t.includes('收养'));
  assert.ok(!a.log[1].t.includes('想要男孩'));
}
for (const opening of ['adopted','familyMemory']) {
  const first = make(opening);
  const direct = opening === 'adopted';
  assert.equal(first.careStory.kind, opening);
  const memoryYear = first.born.y-first.fam.mother.age0;
  if (!direct) assert.ok(memoryYear >= 1985 && memoryYear <= 1996);
  for (const firstOption of [0,1,2]) {
    const teen = choose(resume(first), direct ? 9 : 12, 'careAlbum', firstOption);
    if (firstOption === 2) {
      assert.ok(teen.hobbies.includes('摄影'));
      E.runAuto(teen,27);
      assert.ok(!teen.done.careNext && !teen.done.careProject);
      continue;
    }
    for (const secondOption of direct ? [0,1,2] : [0,1]) {
      const adult = choose(resume(teen),18,'careNext',secondOption);
      labels.add(adult.careStory.project);
      if (adult.careStory.project === 'reading') assert.ok(adult.friends.some(p => p.id === 'care-peer'));
      if (adult.careStory.project === 'exhibit') assert.ok(adult.hobbies.includes('口述记录'));
      if (adult.careStory.project === 'closed') {
        E.runAuto(adult,27);
        assert.ok(!adult.done.careProject);
        continue;
      }
      for (const finalOption of [0,1]) {
        const complete = choose(resume(adult),26,'careProject',finalOption);
        assert.ok(complete.done.careProject);
      }
    }
  }
}
assert.equal(labels.size,4);

const historicalSeed = Array.from({length:5000}, (_,i)=>i).find(n=>CNQueer.draw(n,0x63617265)<.008);
assert.equal(make(undefined,historicalSeed,'F',1991).careStory.kind, 'historical');
assert.equal(make(undefined,historicalSeed,'M',1991).careStory, undefined);
assert.equal(make(undefined,historicalSeed,'F',1970).careStory, undefined);
assert.ok(make(undefined,historicalSeed,'M',2026).careStory);
assert.equal(make('familyMemory',82,'F',2070).careStory, undefined);
const bad = E.serialize(make('adopted'));
bad.careStory.project = 'exhibit';
assert.throws(() => E.hydrate(bad));
const legacy = E.serialize(make('adopted'));
delete legacy.careStory;
assert.equal(E.hydrate(legacy).careStory, undefined);
console.log('童年照护回归通过：两种当代开局、历史年份、隐私与身世记录、四条成年走向及存档往返。');
