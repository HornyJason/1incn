const assert=require('node:assert/strict');
for(const file of ['data','engine','cn-data','cn-household','cn-economy','cn-pension','cn-study','cn-finance','cn-world','cn-assets','cn-queer','cn-career','cn-society','cn-family','cn-city-stories','cn-education','cn-local','cn-engine']){
  require('../'+file+'.js');
}
const E=CNEngine;
const age=32;
let seed=1;
while(CNQueer.draw(seed,92019+age*7919)>=.13)seed++;
function life(city,rural=false,year=2026,repair=false){
  let start=seed;while(CNQueer.draw(start,92019+age*7919)>=.13||['武汉'].includes(city)&&CNQueer.draw(start,0x56415259+age)<.75)start++;
  if(repair)while(26+Math.floor(CNQueer.draw(start,0x52455031)*20)!==age||CNQueer.draw(start,0x52455032)>=.20)start++;
  const l=E.createLife({seed:start,pref:CN_DATA.provinces.find(p=>p.cities.includes(city)).name,date:(year-age)+'-06-15T12:00:00'});
  Object.assign(l,{age,year,city,rural});
  l.edu.stage='work';
  if(repair)l.flags.major='technical';
  l.done.jobEntry=true;
  CNCareer.hire(l,{title:'原岗位',kind:'skilled',income:CNCareer.floor(l)});
  return l;
}
const kit={
  dec:(l,id,title,text,options)=>({id,title,text,options:options.map((o,i)=>({...o,i}))}),
  opt:(label,hint,apply,w)=>({label,hint,apply,w})
};
const next=l=>CNCityStories.decisions(l,kit)?.[0];
const cases=[['泉州','nanyin'],['齐齐哈尔','wetland'],['烟台','orchard'],['金华','market'],['大理','indigo'],['深圳','electronics'],['宜宾','bamboo'],['成都','irrigation'],['西宁','lantern'],['武汉','repairs'],['武汉','parcel',true]];
const jobs=new Set();
for(const [city,key,rural] of cases){
  for(const index of [0,1,2]){
    const l=life(city,rural,2026,key==='repairs');
    const rng=l.rngCount;
    const entry=next(l);
    assert.equal(entry.id,'placeProject_'+key+'_'+city);
    assert.equal(E.pendingDecisions(l)[0].id,entry.id);
    E.resolve(l,entry,index);
    assert.equal(l.rngCount,rng);
    assert.equal(next(l),undefined);
    l.age++;l.year++;
    if(index===2){assert.equal(next(l),undefined);continue;}
    const follow=next(l);
    assert.equal(follow.id,'placeFollow_'+key);
    const copy=E.hydrate(E.serialize(l));
    assert.deepEqual(follow.options.map(o=>o.hint),next(copy).options.map(o=>o.hint));
    assert.equal(copy.rngCount,l.rngCount);
    E.resolve(l,follow,0);
    assert.ok(!jobs.has(l.job.title));
    jobs.add(l.job.title);
    assert.equal(l.jobHist.at(-1).title,l.job.title);
    assert.equal(l.job.salaryHistory[0],l.income);
    assert.ok(l.income>=CNCareer.floor(l));
    assert.equal(next(l),undefined);
    E.resolve(copy,next(copy),1);
    assert.equal(copy.job.title,'原岗位');
    assert.ok(copy.hobbies.length);
  }
}
assert.equal(jobs.size,22);
const away=life('泉州');
E.resolve(away,next(away),0);
away.city='福州';away.age++;away.year++;
assert.match(next(away).text,/泉州.*老伙伴/);
assert.equal(next(away).options.length,2);
const retired=life('烟台');
E.resolve(retired,next(retired),1);
retired.age++;retired.year++;retired.retired=true;
assert.equal(next(retired).options.length,2);
const lowerOffer=life('深圳');
E.resolve(lowerOffer,next(lowerOffer),0);
lowerOffer.income=300000;lowerOffer.age++;lowerOffer.year++;
assert.equal(next(lowerOffer),undefined);
assert.equal(lowerOffer.done.placeFollow_electronics,true);
assert.equal(next(life('金华',false,1981)),undefined);
const school=life('深圳');school.age=15;school.year=school.born.y+15;
assert.equal(next(school),undefined);
console.log('地方人生回归通过：11 种机会、22 类岗位、工资及兴趣、迁居退休、年代门槛与读档。');
