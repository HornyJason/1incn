const assert=require('node:assert/strict');
for (const name of ['data','engine','cn-data','cn-household','cn-economy','cn-pension','cn-study','cn-finance','cn-world','cn-assets','cn-queer','cn-career','cn-society','cn-family','cn-city-stories','cn-education','cn-local','cn-village-family','cn-engine']) require('../'+name+'.js');
const E=CNEngine,V=CNVillageFamily;
const opts={pref:'甘肃省',date:'2026-11-01T10:00:00+08:00',settlement:'rural'};
const setAge=(l,a)=>{l.age=a;l.year=l.born.y+a;};
const born=seed=>E.createLife({...opts,seed});
const take=(l,id,index)=>{
  const d=E.pendingDecisions(l)[0];
  assert.equal(d.id,id);E.resolve(l,d,index);
  assert.equal(E.pendingDecisions(l).some(d=>d.id===id),false);
};
const examples={};let bothAwayStarts=0;
for(let seed=1;seed<250;seed++){
  const l=born(seed),f=l.villageFamily;
  assert.ok(V.valid(l));assert.ok(V.birthText(l).includes(l.fam.mother.job.title));
  examples[f.kind]??=seed;
  if (f.destination)assert.notEqual(f.destination.city,l.birthCity);
  if(f.kind==='bothAway'){
    bothAwayStarts++;
    assert.match(V.birthText(l),/爸妈都回.*打工/);
    assert.match(V.birthText(l),new RegExp('跟'+f.guardian+'一起住'));
    assert.equal(l.flags.livesWithParents,false);
  }
}
assert.equal(Object.keys(examples).length,5);
assert.ok(bothAwayStarts>=35&&bothAwayStarts<=70,bothAwayStarts);
const urban=E.createLife({...opts,seed:5,settlement:'urban'});
assert.equal(urban.villageFamily,undefined);assert.equal(V.birthText(urban),'');
const farm=born(examples.farm);
setAge(farm,8);const know=farm.stats.know;take(farm,'villageSkills',0);
assert.ok(farm.hobbies.includes('种养观察'));assert.ok(farm.stats.know>know);
const shop=born(examples.local);
setAge(shop,8);take(shop,'villageSkills',0);assert.ok(shop.hobbies.includes('生活记账'));
for(const kind of ['oneAway','bothAway']){
  const routes=new Set();
  for(let seed=1;seed<1000&&routes.size<4;seed++){
    const l=born(seed),f=l.villageFamily,home=l.birthCity;
    if(f.kind!==kind)continue;
    const familyJobs=['father','mother'].map(k=>l.fam[k].job.title);
    const notes=[];
    setAge(l,5);V.year(l,(_life,_kind,text)=>notes.push(text));
    assert.ok(V.valid(l));assert.deepEqual(E.hydrate(E.serialize(l)).villageFamily,f);
    assert.equal(notes.length,1);routes.add(f.route);
    assert.equal(l.birthCity,home);
    if(f.route==='moved'){
      assert.equal(l.city,f.destination.city);assert.equal(l.rural,false);assert.equal(l.trail.at(-1).rural,false);
      assert.ok(!l.employment.search);assert.equal(l.edu.stage,'baby');
    }else{
      assert.equal(l.city,home);
      if(f.route==='returned'){
        assert.equal(f.away.length,kind==='oneAway'?0:1);
        assert.ok(!f.away.includes(f.returnedParent));assert.equal(l.fam[f.returnedParent].job.title,'镇上商店店员');
        assert.notDeepEqual(['father','mother'].map(k=>l.fam[k].job.title),familyJobs);
      }
    }
    setAge(l,10);l.edu={stage:'elem',label:'小学',school:'乡镇小学'};
    V.year(l,(_life,_kind,text)=>notes.push(text));
    assert.equal(notes.length,1);
    assert.ok(!E.pendingDecisions(l).some(d=>/villageBeforeSchool|villageReunion/.test(d.id)));
    assert.ok(V.valid(l));assert.equal(V.summary(E.hydrate(E.serialize(l))),V.summary(l));
  }
  assert.deepEqual([...routes].sort(),['calls','moved','returned','visits']);
}
const bereaved=born(examples.bothAway);
setAge(bereaved,5);for(const key of bereaved.villageFamily.away)bereaved.fam[key].alive=false;
assert.ok(!E.pendingDecisions(bereaved).some(d=>d.id==='villageBeforeSchool'));
assert.ok(V.summary(bereaved).includes(bereaved.villageFamily.guardian));
const old=born(examples.oneAway);
delete old.villageFamily;old.fam.mother.job.title='既有职业';
const restored=E.hydrate(E.serialize(old));assert.equal(restored.villageFamily,undefined);assert.equal(restored.fam.mother.job.title,'既有职业');
console.log('通过五类农村生计、随迁与转学、探亲与返乡、照护人变化、城市开局和旧档。');
