const assert=require('node:assert/strict');
for(const file of ['data','engine','cn-data','cn-household','cn-villages','cn-economy','cn-pension','cn-study','cn-finance','cn-world','cn-assets','cn-queer','cn-career','cn-society','cn-family','cn-city-stories','cn-education','cn-local','cn-engine']){
  require('../'+file+'.js');
}
const E=CNEngine,H=CNHousehold;
const near=(x,target)=>assert.ok(Math.abs(x/target-1)<.035,`${x} vs ${target}`);
assert.equal(Object.keys(H.provinces).length,31);
const r=LifeEngine.R(13992);
const wealth=Array.from({length:10000},()=>r.norm(0,.65)).sort((a,b)=>a-b);
for(const p of CN_DATA.provinces){
  const bases=H.provinces[p.name];
  assert.ok(bases&&bases.urban>bases.rural&&bases.url.startsWith('https://'));
  const sample=rural=>wealth.map(w=>H.income({rural,province:p.name,wealth:w}));
  const urban=sample(false),rural=sample(true);
  for(const [draws,publishedMean,medianRatio] of [[urban,bases.urban,51115/56502],[rural,bases.rural,20711/24456]]){
    near(draws.reduce((sum,n)=>sum+n,0)/draws.length,publishedMean*3);
    near(draws[5000],publishedMean*3*medianRatio);
  }
  assert.ok(rural[5000]<urban[5000]);
  assert.ok(rural[9500]>urban[500]);
}

const make=settlement=>E.createLife({pref:'甘肃省',seed:138,date:'2026-03-08T12:00:00',settlement});
const urban=make('urban'),rural=make('rural');
for(const l of [urban,rural]){
  assert.equal(l.fam.parentHH,H.birthIncome({rural:l.rural,province:l.birthPref,wealth:l.wealth}));
  l.age=19;l.year=l.born.y+19;
  l.edu.stage='univ';l.flags.gradAge=22;l.flags.livesWithParents=false;
  CNLocal.year(l,{log(){}});
  const f=l.finances;
  assert.equal(f.support,Math.min(f.tuition+f.rent+f.daily,Math.round(l.fam.parentHH*.2)));
  assert.equal(f.loanFunding,f.tuition+f.rent+f.daily-f.support);
  l.fam.father.alive=l.fam.mother.alive=false;
  l.fam.siblings=[];l.fam.estate.homeValue=0;
  const savings=l.savings,cash=l.fam.estate.cash;
  CNSociety.estate(l,()=>{});
  assert.equal(l.savings,savings+cash);
  const copy=E.hydrate(E.serialize(l));
  CNSociety.estate(copy,()=>{});
  assert.equal(copy.savings,l.savings);
}
assert.ok(rural.finances.support<urban.finances.support);
assert.ok(rural.studentDebt>urban.studentDebt);
assert.ok(rural.fam.estate.cash<urban.fam.estate.cash);
for(const survivors of [2,1,0]){
  const l=make('rural');
  l.fam.parentHH=40000;
  l.fam.father.alive=survivors===2;l.fam.mother.alive=survivors>0;
  assert.equal(H.currentIncome(l),20000*survivors);
  const start=l.fam.estate.cash;
  CNSociety.year(l,()=>{});
  assert.equal(l.fam.estate.cash,start+1400*survivors);
  l.age=19;l.year=l.born.y+19;l.edu.stage='univ';l.flags.gradAge=22;
  CNLocal.year(l,{log(){}});
  assert.equal(l.finances.support,4000*survivors);
  assert.equal(l.fam.parentHH,40000);
}
console.log('家庭收入回归通过：31 省城乡各抽 1 万户，检验均值、中位数、分布交叠、求学资助、教育借款与现金继承。');
