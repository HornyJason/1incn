const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
for(const [,file] of html.matchAll(/<script (?:defer )?src="(cn-[^"?]+\.js)/g)){
  if(!['cn-app.js','cn-animation.js','cn-visuals.js'].includes(file))require(path.join(root,file));
}
const engine=CNEngine;
const create=(seed,eraYear,options={})=>engine.createLife({seed,eraYear,date:'2026-12-12T12:00:00+08:00',...options});
const clone=life=>engine.hydrate(engine.serialize(life));
const {parseHTML}=require('linkedom');
const quiet=()=>{};
const P=CNPrices,W=CNWealth,A=CNAssets;
const city=(year,name='深圳')=>({year,city:name,pref:'广东省',rural:false});
const home=(year,name)=>CNEconomy.profile(city(year,name)).homePrice;
assert.ok(home(2003)<home(2011)&&home(2011)<home(2021)&&home(2021)>home(2026));
assert.ok(home(2021,'广州')<home(2021));
assert.ok(home(2018,'鹤岗')<home(2011,'鹤岗'));
assert.ok(P.loanTerms(city(2011)).rate>P.loanTerms(city(2026)).rate);
assert.ok(P.cost(city(1979),4500)<100);
assert.ok(P.cars(city(1979)).every(c=>c.id==='bike'));
assert.ok(!P.cars(city(2000)).find(c=>c.id==='ev'));
assert.ok(P.cars(city(2014)).find(c=>c.id==='ev').price>P.cars(city(2026)).find(c=>c.id==='ev').price);
assert.ok(P.cars(city(1990)).find(c=>c.id==='compact').price>P.cars(city(2026)).find(c=>c.id==='compact').price);
function family(){
  const l=create(25,1996,{pref:'广东省',settlement:'urban'});
  l.age=30;l.year=2026;l.savings=330000;l.flags.livesWithParents=false;
  CNCareer.hire(l,{title:'业务员',kind:'skilled',income:250000});
  l.finances={year:l.year,balance:0,expense:0};
  l.spouse={ageDiff:1,sex:'F',name:'许琴',marriedAge:l.age,alive:true,savings:80000,debt:7000,income:118000};
  W.join(l,quiet,true);A.sync(l);
  return clone(l);
}
const l=family(),worth=()=>A.totals(l).netWorth;
assert.equal(l.wallet.mode,'joint');
assert.equal(l.savings,410000);assert.equal(worth(),403000);
W.join(l,quiet,true);assert.equal(l.savings,410000);
for(const id of ['split','fund','managed','fund','joint','split','joint']){
  assert.ok(engine.transact(l,'wallet',{id,monthly:1700}).ok);
  assert.equal(worth(),403000);
  assert.equal(l.savings-330000,l.finances.balance);
  assert.equal(A.totals(clone(l)).netWorth,worth());
  if(id==='split')assert.equal(l.wallet.other,80000);
}
assert.equal(l.savings,410000);
const legacy=engine.serialize(l);delete legacy.wallet;
assert.equal(engine.hydrate(legacy).savings,410000);
const bad=engine.serialize(l);bad.wallet.fund=-1;
assert.throws(()=>engine.hydrate(bad));
const page=(life,key)=>parseHTML('<main>'+CNViews.assetSections(life).find(s=>s.id==='money').render(key)+'</main>').document;
for(const key of ['overview','bills','homes','cars','invest']){
  const view=page(l,key);
  assert.equal(view.querySelectorAll('[data-funds]').length,5);
  assert.equal(view.querySelector('[aria-current="page"]').dataset.funds,key);
  assert.doesNotMatch(view.querySelector('main').textContent,/NaN|undefined|购买力|担待/);
}
assert.equal(page(l,'overview').querySelectorAll('[data-asset="wallet"]').length,4);
for(const id of Object.keys(W.modes)){
  const x=family();
  if(id!=='joint')assert.ok(engine.transact(x,'wallet',{id,monthly:4000}).ok);
  const before=x.savings,reserve=W.reserve(x);
  x.age++;x.year++;CNLocal.year(x,{log:quiet});
  const f=x.finances;
  assert.equal(f.spousePay,Math.round(x.spouse.income*.84));
  assert.equal(x.savings-before,f.balance);
  assert.equal(x.savings+W.reserve(x)-before-reserve,f.pay+f.spousePay-f.expense);
  if(id==='fund')assert.equal(f.publicIn,96000);
  if(id==='split')assert.ok(x.wallet.other>80000);
  assert.equal(clone(x).wallet.mode,id);
  x.wallet.offUntil=x.age+1;assert.equal(W.spouseNet(x),0);
}
const widow=family();W.leave(widow,true,quiet);assert.equal(widow.savings,403000);
const divorced=family();W.leave(divorced,false,quiet);assert.equal(divorced.savings,330000);
const model=P.cars(l).find(c=>c.id==='compact');
const q=P.installment(model.price);
assert.ok(engine.transact(l,'buyCar',{id:model.id,mode:'loan'}).ok);
assert.equal(worth(),403000);assert.equal(l.car.credit.balance,q.balance);
assert.equal(l.savings,410000-q.down);
assert.equal(clone(l).car.credit.balance,q.balance);
for(let i=1;i<=3;i++){
  l.age++;l.year++;
  const fee=P.driveYear(l,quiet);
  assert.equal(fee,l.car.expenses.total+q.annualPayment+(l.car.expenses.repair||0));
  assert.equal(l.car.credit.yearsLeft,3-i);
}
assert.equal(l.car.credit.balance,0);assert.ok(l.car.value<model.price);
const owned=family(),loan=A.quote(owned);
owned.fam.estate.cash=300000;owned.savings=loan.down+loan.fees-20000;
const parents=owned.fam.estate.cash;
assert.ok(engine.transact(owned,'household',{kind:'home',id:'help'}).ok);
assert.equal(owned.savings,0);assert.equal(owned.fam.estate.cash,parents-20000);
assert.equal(clone(owned).house.loan.balance,loan.balance);
assert.equal(CNHousehold.housing(owned).monthly,0);
assert.ok(!engine.transact(owned,'household',{kind:'home',id:'help'}).ok);
const future=family();future.savings=1800000;
assert.ok(engine.transact(future,'household',{kind:'home',id:'presale'}).ok);
const h=future.properties[0];
assert.ok(h.due&&!future.house&&CNHousehold.housing(future).monthly>0);
assert.ok(!engine.transact(future,'sellHome',{id:h.id}).ok);
assert.ok(!engine.transact(future,'useHome',{id:h.id,use:'rent'}).ok);
for(let i=0;i<3;i++){future.age++;future.year++;W.year(future,quiet);}
assert.equal(clone(future).house.id,h.id);
console.log('通过年代价格、四种家庭账本、婚变、家庭首付、期房交付、车贷结清与资金页检查。');
const tenant=engine.runAuto(create(13,2026),35);
assert.equal(CNHousehold.housing(tenant).kind,'frugal');
assert.ok(tenant.savings>0);
const cheap=tenant.finances.rent;
assert.equal(cheap,CNHousehold.housing(tenant).monthly*12);
assert.ok(engine.transact(tenant,'household',{kind:'home',id:'rent'}).ok);
assert.ok(CNHousehold.housing(clone(tenant)).monthly*12>cheap);
assert.ok(tenant.done.rentRelief);
