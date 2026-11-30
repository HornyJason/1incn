const assert = require('node:assert/strict');
for(const f of ['data','engine','cn-data','cn-household','cn-economy','cn-pension','cn-study','cn-finance','cn-world','cn-assets','cn-queer','cn-career','cn-society','cn-family','cn-city-stories','cn-education','cn-local','cn-engine'])require('../'+f+'.js');
const E=CNEngine;
function admitted(stage,entry,years) {
  const l=E.createLife({seed:15,date:'2026-10-28T12:00:00+08:00'});
  l.age=entry;l.year=l.born.y+entry;
  l.edu={stage,admission:{phase:'done'}};
  l.flags.gradAge=entry+years;
  l.done.further=true;
  return l;
}
function year(l,age,logs) {
  l.age=age;l.year=l.born.y+age;
  const before=l.savings;
  CNLocal.year(l,{log:(l,c,t)=>logs.push(t)});
  assert.equal(l.savings-before,l.finances.balance);
  return l.finances;
}
for(const [stage,entry,duration] of [['univ',18,4],['college',18,3],['univ',19,4],['grad',22,3]]) {
  const l=admitted(stage,entry,duration),logs=[];
  // 每个在读学年的费用都在该学年结束时结算；家庭资助未知时只按实际缺口入账。
  l.fam.mother.alive=false;l.fam.father.alive=false;
  let borrowed=0;
  const tuition=stage==='grad'?10000:8000;
  for(let n=1;n<=duration;n++) {
    const f=year(l,entry+n,logs);
    assert.equal(f.tuition,tuition);
    assert.ok([800,1000,1200].includes(f.rent));
    assert.equal(f.rent,CNEducation.annualDormFee(l));
    assert.equal(f.support,0);
    assert.equal(f.loanFunding,tuition+f.daily+f.rent);
    borrowed+=f.loanFunding;
    assert.equal(l.studentDebt,borrowed);
  }
  assert.ok(logs.some(t=>t.includes('尚未补足的求学费用记为教育借款')));
  assert.ok(!logs.some(t=>t.includes('家里分担')||t.includes('家里尽力支持')));
  const next=year(l,entry+duration+1,logs);
  assert.equal(next.tuition,0);
  assert.equal(next.loanFunding,0);
  assert.equal(l.studentDebt,borrowed);
}
const boarder=admitted('univ',18,4);
for(const [city,pref,rates] of [['兰州','甘肃省',[1200]],['赣州','江西省',[800,1000]],['天津','天津市',[800,1000,1200]]]){
  boarder.edu.campus={city,pref,lodging:'dorm'};
  const fee=CNEducation.annualDormFee(boarder);
  assert.ok(rates.includes(fee));assert.equal(CNEducation.annualDormFee(E.hydrate(E.serialize(boarder))),fee);
  assert.equal(year(boarder,20,[]).rent,fee);
}
const commute=admitted('univ',18,4);
commute.edu.campus={city:commute.city,pref:commute.pref,lodging:'commute'};
assert.equal(year(commute,19,[]).rent,0);
const supported=admitted('college',18,3),notes=[];
supported.fam.parentHH=1000000;
const paid=year(supported,21,notes);
assert.equal(paid.support,paid.daily+paid.rent+paid.tuition);
assert.equal(paid.loanFunding,0);
assert.equal(supported.studentDebt,0);

const siblings=E.createLife({seed:9,date:'2026-10-28T12:00:00+08:00'});
siblings.fam.siblings=[{name:'嘉树',age:2,alive:false},{name:'予安',age:2,alive:true}];
const family=[];
year(siblings,16,family);
assert.ok(family.some(s=>s.includes('予安也成年了')));
assert.ok(!family.some(s=>s.includes('嘉树也成年了')));
console.log('学年账本通过：3/4 年制、复读后入学、全日制硕士、毕业与离校、双亲离世和资助充足、兄弟姐妹生死。');
