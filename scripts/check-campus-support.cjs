const assert=require('node:assert/strict');
for(const f of ['data','engine','cn-data','cn-household','cn-economy','cn-pension','cn-study','cn-finance','cn-world','cn-assets','cn-queer','cn-career','cn-society','cn-family','cn-city-stories','cn-education','cn-local','cn-engine'])require('../'+f+'.js');
const E=CNEngine, restore=l=>E.hydrate(E.serialize(l));
function student(seed=1){
  const l=E.createLife({seed,date:'2026-10-28T12:00:00+08:00'});
  l.age=18;l.year=l.born.y+18;l.done={further:true,homeLetter:true,campusSocial:true,queerCrush:true,sameConfession:true};
  l.edu={stage:'univ',admission:{phase:'done'}};l.flags.gradAge=22;
  l.fam.parentHH=0;l.savings=0;
  return l;
}
function select(l,option,id='campusPlan'){
  const d=E.pendingDecisions(l)[0];
  assert.equal(d?.id,id);
  const before=l.savings;
  E.resolve(l,d,option);
  assert.equal(l.savings,before,'选择时不预发金额');
  return restore(l);
}
function bill(l,age=l.age+1){
  const before=l.savings,log=(l,c,t,tone='neutral')=>l.log.push({age:l.age,year:l.year,c,t,tone,note:''});
  l.age=age;l.year=l.born.y+age;
  CNLocal.year(l,{log});
  assert.equal(l.savings-before,l.finances.balance);
  return l.finances;
}
const earned=select(student(5),0),breaks=select(student(5),2);
const a=bill(earned),b=bill(breaks);
assert.equal(a.campusPay,3200);
assert.equal(a.campusGrant,0);
assert.equal(b.campusPay+b.campusGrant,0);
assert.equal(b.loanFunding-a.loanFunding,3200);
assert.equal(breaks.studentDebt-earned.studentDebt,3200);
assert.ok(!E.pendingDecisions(earned).some(d=>d.id==='campusRetry'));
assert.deepEqual(CNStudy.settleCampus(earned,true,50000,0,()=>assert.fail()),{campusPay:0,campusGrant:0});
const next=bill(earned);
assert.equal(next.campusPay,0);
const forward=select(student(7),0);
const missed=bill(forward,26);
assert.equal(missed.campusPay,0);
assert.equal(forward.done.campusPlanSettled,true);
const left=select(student(6),0);left.edu.stage='work';
assert.equal(bill(left).campusPay,0);
const rich=student(9);rich.fam.parentHH=999999;
assert.ok(!E.pendingDecisions(rich).some(d=>d.id==='campusPlan'));
assert.equal(bill(rich).campusGrant,0);
const deferred=student(7);deferred.edu.admission.phase='major';
assert.equal(E.pendingDecisions(deferred)[0].id,'major');
const offers=new Set();
for(let seed=1;seed<=100;seed++){
  const l=select(student(seed),1);
  const copy=restore(l);
  const f=bill(l);assert.deepEqual(bill(copy),f);
  assert.equal(f.campusPay,0);
  const need=f.tuition+f.rent+f.daily;
  assert.equal(f.loanFunding,need-f.campusGrant);
  assert.equal(l.studentDebt,f.loanFunding);
  if(f.campusGrant){
    offers.add('获批');assert.equal(f.campusGrant,3000);
    assert.ok(!E.pendingDecisions(l).some(d=>d.id==='campusRetry'));
  }else{
    offers.add('落选');
    const retry=select(l,1,'campusRetry');bill(retry);
    assert.ok(!E.pendingDecisions(retry).some(d=>/campus/.test(d.id)));
    assert.equal(retry.choices.filter(c=>/campus/.test(c.id)).length,2);
  }
}
assert.equal(offers.size,2);
console.log('校园助学通过：先申请后结算、全额实收与借款差额、拒批与一次重选、跨年去重、离校与跳年、同存档重放。');
