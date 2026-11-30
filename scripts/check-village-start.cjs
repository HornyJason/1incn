const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const [,file] of html.matchAll(/<script src="([^"?]+\.js)(?:\?[^"]*)?"><\/script>/g)) {
  if (['data.js','engine.js'].includes(file) || (file.startsWith('cn-') && !['cn-app.js','cn-animation.js','cn-visuals.js'].includes(file))) require(path.join(root,file));
}
const E = CNEngine;
const create = (seed, options={}) => E.createLife({date:'2026-11-30T12:00:00+08:00',seed,...options});
const samples = new Set(), mayMigrate = [];
for (const p of CN_DATA.provinces) {
  for (let seed=0;seed<25;seed++) {
    const l=create(seed,{pref:p.name,settlement:'rural'});
    assert.ok(l.rural && l.birthVillage && l.villageFamily);
    assert.equal(l.origin.settlement,'乡村');
    assert.equal(l.birthPref,p.name);
    assert.equal(l.birthCity,l.city);
    assert.ok(CNVillages.byCity[l.city].some(v=>v.code===l.birthVillage.code));
    const title=E.birthplace(l);
    assert.ok(title.endsWith(l.birthVillage.village) && l.log[0].t.includes(title));
    assert.equal(E.trailPlace(l,l.trail[0]),title);
    assert.equal(E.birthplace(E.hydrate(E.serialize(l))),title);
    samples.add(l.birthVillage.code);
    if(seed===3) mayMigrate.push(l);
    const urban=create(seed,{pref:p.name,settlement:'urban'});
    assert.ok(!urban.rural && !urban.birthVillage && !urban.villageFamily && E.birthplace(urban).endsWith('城区'));
    assert.equal(urban.learningStart,l.learningStart);
    const localCity=E.cityProfile({...l,rural:false}), rural=E.cityProfile(l);
    assert.ok(rural.homePrice<localCity.homePrice && rural.rent<localCity.rent);
  }
}
const deliveries={rural:new Set(),urban:new Set()};
for(const settlement of Object.keys(deliveries)) {
  for(let seed=0;seed<100;seed++) {
    const baby=create(seed,{settlement,pref:'江西省'});
    deliveries[settlement].add(baby.born.place);
    assert.equal(E.hydrate(E.serialize(baby)).born.place,baby.born.place);
  }
  assert.ok(deliveries[settlement].size>=3);
}
assert.ok(deliveries.rural.has('市里的综合医院产科')&&deliveries.rural.has('有产科的中心卫生院'));
for(const l of mayMigrate) {
  const home=E.birthplace(l);
  l.age=28;l.year=l.born.y+l.age;l.savings=1e6;
  assert.ok(E.transact(l,'moveCity',{pref:l.pref,city:l.city}).ok);
  assert.ok(!l.rural && !E.sameHome(l) && E.trailPlace(l,l.trail.at(-1)).endsWith('城区'));
  assert.equal(E.birthplace(l),home);
  assert.ok(CNCareer.relocate(l,l.birthPref,l.birthCity,true));
  assert.equal(E.trailPlace(l,l.trail.at(-1)),home);
}
for(const pref of ['北京市','上海市','贵州省','西藏自治区']) {
  const province=E.province(pref);
  const size=2500;
  let rural=0;
  for(let seed=0;seed<size;seed++) if(create(seed,{pref}).rural) rural++;
  assert.ok(Math.abs(rural/size-province.ruralShare)<.04,pref+' 随机城乡抽样');
}
const old=create(19,{settlement:'rural'});
delete old.birthVillage;delete old.villageFamily;
const restored=E.hydrate(E.serialize(old));
assert.ok(E.birthplace(restored).endsWith('乡村'));
assert.equal(restored.villageFamily,undefined);
const farm=create(7,{settlement:'rural'});
farm.fam.home='村里的自建房';farm.fam.estate.homeValue=400000;
farm.fam.father.alive=false;farm.fam.mother.alive=false;farm.flags.livesWithParents=false;farm.fam.siblings=[];
const expected=farm.fam.estate.cash;
CNSociety.estate(farm,()=>{});CNSociety.estate(farm,()=>{});
assert.equal(farm.savings,expected);assert.ok(farm.fam.estate.keptVillageHome);
for(const route of [0,1,2,3]) {
  const l=create(18,{opening:'workshop',settlement:'urban'});
  for(let i=0;i<1000 && l.alive&&l.age<49;i++) {
    const d=E.pendingDecisions(l)[0];
    if(!d) E.step(l);
    else {
      if(d.id==='workshopDoor') {
        const snapshot=E.serialize(l), paths=CNCrossroads.preview(l,d);
        assert.ok(CNCrossroads.valid(paths,14));
        assert.equal(paths.length,4);
        assert.deepEqual(E.serialize(l),snapshot);
        assert.deepEqual(CNCrossroads.preview(l,d),paths);
        const alternate=E.hydrate(snapshot);
        E.resolve(alternate,E.pendingDecisions(alternate)[0],route);
        E.runAuto(alternate,19);
        assert.equal(paths[route].know,Math.round(alternate.stats.know));
        assert.equal(paths[route].money,alternate.savings);
      }
      const i=d.id==='workshopDoor'?route:0;
      E.resolve(l,d,i);
      if(d.id.startsWith('workshop')) assert.ok(l.log.at(-1).effect);
    }
  }
  assert.ok(l.done.workshopDoor);
  if(route===3){assert.ok(!l.workshop && !l.done.workshopReturn);continue;}
  assert.ok(l.workshop.practised && l.done.workshopPass);
  const history=CNViews.recollections(l), album=CNViews.album(l);
  assert.ok(history.includes('那间修车铺') && history.includes('14 岁到 48 岁'));
  assert.ok(album.includes(history) && album.includes(l.log.find(e=>e.effect).effect));
  E.hydrate(E.serialize(l));
  CNCareer.startSearch(l);
  assert.ok(CNCareer.offers(l).some(o=>o.title===CNWorkshop.referral(l)[0]));
  assert.equal(E.hydrate(E.serialize(l)).employment.search.offers.length,4);
}
console.log('31 省 775 个农村与 775 个城区定向开局，覆盖 '+samples.size+' 个村庄；迁居返乡、旧档、老屋和修车铺四条选择均通过。');
