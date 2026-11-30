const assert = require('node:assert/strict');
for (const name of ['data','engine','cn-data','cn-villages','cn-household','cn-economy','cn-pension','cn-study','cn-finance','cn-world','cn-assets','cn-queer','cn-career','cn-society','cn-family','cn-city-stories','cn-education','cn-local','cn-engine','cn-views','cn-interactions']) require('../'+name+'.js');
const E = CNEngine;
const home = (pref,city,rural=true) => ({pref,city,rural});
const henan = home('河南省','洛阳');
const jiangxi = home('江西省','赣州');
const yunnan = home('云南省','大理');
const collect = {dec:(l,id,title,text,options)=>({id,title,text,options}),opt:(label,hint,run)=>({label,hint,run}),log(){}};
function couple(seed,sex,own,other) {
  const l=E.createLife({seed,sex,pref:own.pref,date:'2026-01-01T12:00:00+08:00'});
  l.birthCity=own.city;l.origin.settlement=own.rural?'乡村':'城区';
  delete l.birthVillage;
  l.age=30;l.year=l.born.y+l.age;l.savings=1000000;
  l.partner={name:'陈锦',sinceAge:26,alive:true,sex:sex==='M'?'F':'M',hometown:{...other}};
  return l;
}
const sheet = l=>CNFamily.marriage(l,collect,true)[0];
const price = d=>Number((d.terms.find(t=>t.startsWith('男方准备彩礼'))?.match(/[\d,]+/)?.[0]||'0').replaceAll(',',''));
let larger=0,zero=0,checkedDiscount=false;
for(let seed=1;seed<=200;seed++){
  const l=couple(seed,'M',henan,jiangxi),d=sheet(l);
  const otherPerspective=sheet(couple(seed,'F',jiangxi,henan));
  assert.equal(price(d),price(otherPerspective),'双方视角一致');
  assert.match(d.text,/江西省赣州市附近乡镇/);
  l.pref='北京市';l.city='北京';l.rural=false;
  assert.equal(price(sheet(l)),price(d),'迁移不改变礼金习俗');
  const cheaper=price(sheet(couple(seed,'M',henan,yunnan)));
  assert.ok(price(d)>=cheaper);
  if(price(d)>cheaper)larger++;
  if(!price(d))zero++;
  const compromise=d.options.find(o=>o.label.includes('各减半'));
  if(compromise&&!checkedDiscount){
    // 重新按住房所在地取报价，再接受方案。
    l.finances={year:l.year,balance:0,expense:0};
    l.pref=henan.pref;l.city=henan.city;l.rural=true;
    const f=sheet(l).options.find(o=>o.label.includes('各减半'));
    assert.ok(f);l.r.chance=()=>true;f.run(l);
    assert.ok(l.spouse);assert.deepEqual(l.spouse.hometown,jiangxi);
    assert.equal(l.finances.bridePriceOut,price(d)/2);
    checkedDiscount=true;
  }
}
assert.ok(larger>70&&zero>10&&checkedDiscount);
const west=home('广东省','湛江'),delta=home('广东省','佛山');
const pair=[west,delta].map(h=>Array.from({length:50},(_,i)=>price(sheet(couple(i+1,'M',h,h)))).filter(Boolean));
assert.ok(Math.max(...pair[0])<=16000&&Math.max(...pair[1])>30000);
let countyMemories=0;
for(let seed=1;seed<=50;seed++){
  const l=couple(seed,'F',jiangxi,henan);
  l.birthVillage={county:'宁都县'};
  if(sheet(l).text.includes('宁都县亲戚'))countyMemories++;
  l.birthVillage={county:'寻乌县'};
  assert.ok(!sheet(l).text.includes('宁都县亲戚'),'同市不同县不用邻县个案');
}
assert.ok(countyMemories>0);
for(const [pref,city] of [['北京市','北京'],['贵州省','贵阳'],['西藏自治区','拉萨'],['广东省','深圳']]){
  let villageCount=0;
  for(let seed=0;seed<3000;seed++){
    const l={seed,age:22,birthPref:pref,birthCity:city,pref,city},p={name:'林舟',confession:true};
    const h=CNSociety.hometown(l,p);
    if(h.rural){
      villageCount++;
      const v=CNVillages.byCity[city].find(v=>v.code===h.villageCode);
      assert.equal(h.county,v.county);
      assert.ok(CNSociety.hometownLabel(h).endsWith(v.village));
    }
    assert.equal(CNSociety.hometown({...l,age:35,city:'广州'},p),h);
  }
  if(city==='深圳')assert.equal(villageCount,0);
  else assert.ok(Math.abs(villageCount/3000-E.province(pref).ruralShare)<.04);
}
const old=couple(31,'F',henan,jiangxi);
delete old.partner.hometown;
old.partner.marriageReview=30;
const rolled=E.hydrate(E.serialize(old));
assert.ok(rolled.partner.hometown);sheet(rolled);assert.equal(rolled.partner.weddingRules,1);
const persisted=E.hydrate(E.serialize(rolled));
assert.deepEqual(persisted.partner.hometown,rolled.partner.hometown);
assert.deepEqual(sheet(persisted).terms,sheet(rolled).terms);
console.log('通过婚俗双方视角、地区差异、跨城迁居、礼金折半结算及旧婚约读档。');
