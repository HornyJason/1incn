const assert = require('node:assert/strict');
for (const file of ['data','engine','cn-data','cn-economy','cn-pension','cn-study','cn-finance','cn-world','cn-education','cn-society','cn-family','cn-city-stories','cn-assets','cn-queer','cn-career','cn-local','cn-engine']) {
  require('../' + file + '.js');
}
const date = '2026-10-23T08:00:00+08:00';
const initialValues = new Set();
for (let seed = 0; seed < 200; seed++) {
  const life = CNEngine.createLife({seed,date});
  const knowledge = life.stats.know;
  initialValues.add(knowledge);
  assert.equal(life.snaps[0].know,knowledge);
  assert.equal(CNEngine.createLife({seed,date}).stats.know,knowledge);
  assert.equal(CNEngine.hydrate(CNEngine.serialize(life)).stats.know,knowledge);
}
assert.deepEqual(initialValues,new Set([1,2,3,4,5]));

const legacy = require('./fixtures/v01-save.json');
for (const knowledge of [0,1,19.5]) {
  const save = structuredClone(legacy);
  save.stats.know = knowledge;
  assert.equal(CNEngine.hydrate(save).stats.know,knowledge);
}
console.log('通过：200 个种子的出生知识覆盖 1–5，初始快照、同种子复现及新旧存档恢复一致。');
