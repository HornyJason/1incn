const assert=require('node:assert/strict');
for(const f of ['data','engine','cn-data','cn-household','cn-villages','cn-economy','cn-pension','cn-study','cn-finance','cn-world','cn-assets','cn-queer','cn-career','cn-society','cn-family','cn-city-stories','cn-education','cn-local','cn-engine'])require('../'+f+'.js');
const E=CNEngine;
function applicant(seed=9,settlement='urban',pref='江苏省'){
  const l=E.createLife({seed,pref,settlement,date:'2026-10-28T12:00:00+08:00'});
  l.age=18;l.year=l.born.y+18;l.savings=1800;l.edu={stage:'hs',admission:{phase:'score',score:520}};
  l.done.further=true;
  const wish=E.pendingDecisions(l)[0];
  assert.equal(wish.id,'collegeChoices');
  const tier=wish.options.find(o=>o.label==='二本院校');
  E.resolve(l,wish,tier.i);
  const major=E.pendingDecisions(l)[0];
  E.resolve(l,major,0);
  assert.equal(l.edu.campus,undefined);
  return l;
}
const urban=applicant(),d=E.pendingDecisions(urban)[0],rng=urban.rngCount;
assert.equal(d.id,'admission');
assert.equal(E.pendingDecisions(urban)[0].text,d.text);
assert.equal(urban.rngCount,rng);
assert.ok(d.options.some(o=>o.label.includes('省内')));
assert.ok(d.options.some(o=>o.label.includes('外省')));
assert.ok(d.options.some(o=>o.label.includes('通学')));
for(const o of d.options){
  const l=E.hydrate(E.serialize(urban)),trail=l.trail.length,city=l.city,home=l.birthCity;
  const savings=l.savings,jobHist=JSON.stringify(l.jobHist);
  l.r.chance=()=>true;
  E.resolve(l,E.pendingDecisions(l)[0],o.i);
  assert.ok(CNEducation.validCampus(l.edu.campus));
  assert.equal(l.savings,savings);assert.equal(JSON.stringify(l.jobHist),jobHist);
  assert.equal(l.job,null);assert.equal(l.employment.search,null);
  assert.ok(l.edu.school===l.edu.campus.school&&o.label.includes(l.edu.school));
  assert.equal(l.birthCity,home);
  if(l.edu.campus.lodging==='commute'){
    assert.match(CNFamily.residence(l),/从家里通学/);
    assert.equal(l.city,city);assert.equal(l.trail.length,trail);
    assert.ok(!CNEducation.arrival(l).includes('宿舍'));
  }else{
    assert.equal(l.rural,false);assert.equal(l.city,l.edu.campus.city);
    assert.equal(l.flags.livesWithParents,false);
    if(l.city!==city){assert.equal(l.trail.length,trail+1);assert.equal(l.trail.at(-1).city,l.city);}
  }
  const restored=E.hydrate(E.serialize(l));assert.deepEqual(restored.edu.campus,l.edu.campus);
}
const rural=applicant(17,'rural');
const home=E.birthplace(rural);
const away=E.pendingDecisions(rural)[0];
rural.r.chance=()=>true;
E.resolve(rural,away,away.options.find(o=>o.label.includes('外省')).i);
assert.equal(rural.rural,false);assert.equal(rural.countySeat,undefined);
assert.equal(E.birthplace(rural),home);
assert.equal(rural.trail.at(-1).rural,false);
const municipal=applicant(5,'urban','北京市');
assert.ok(!E.pendingDecisions(municipal)[0].options.some(o=>o.label.startsWith('省内')));
const legacy=E.hydrate(E.serialize(urban));
delete legacy.edu.admission.chooseCampus;
const old=E.pendingDecisions(legacy)[0];
assert.equal(old.options.length,1);
E.resolve(legacy,old,0);
assert.ok(CNEducation.validCampus(legacy.edu.campus));
assert.equal(legacy.edu.school,legacy.edu.campus.school);
assert.equal(CNEducation.validCampus({pref:'江苏省',city:'不存在',lodging:'dorm'}),false);
console.log('求学校址通过：通学、同城住校、同省/外省录取和迁移、乡村出生地、直辖市、旧志愿、读档和确定性。');
