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
const E=engine,A=CNAssets;
const buyer=E.runAuto(create(3090629720,1970),41);
// Reproduce the reported city and year. Spending and income are controlled inputs.
Object.assign(buyer,{pref:'上海市',city:'上海',rural:false,town:null,countySeat:null,savings:1200000,income:38523});
const sheet=l=>parseHTML('<main>'+CNViews.assetSections(l).find(s=>s.id==='money').render('homes')+'</main>').document.querySelector('main');
const buttons=(l,selector='.cn-house-offers article:first-child')=>[...sheet(l).querySelectorAll(selector+' button[data-asset=buyHome]')];
const args=button=>JSON.parse(button.dataset.args);
const pick=(l,label)=>buttons(l).find(b=>b.textContent===label);
const loan={size:'small',mode:'loan',use:'self'};
const plan=A.purchasePlan(buyer,loan);
assert.equal(plan.cost,438400);assert.equal(plan.monthly,6920);assert.ok(plan.gap>0);
assert.ok(!A.canFinance(buyer,plan.q,'self')&&!A.canOfferHousing(buyer));
assert.ok(!E.transact(buyer,'buyHome',loan).ok);
const btn=pick(buyer,'首付自住');
assert.ok(btn&&!btn.disabled&&args(btn).acceptRisk);
assert.match(btn.dataset.confirm,/还不上.*卖房/);
assert.match(btn.dataset.homeContext,/普通两居.*1,200,000.*438,400.*6,920/);
assert.ok(pick(buyer,'全款自住').disabled);
const fit=buttons(buyer).find(b=>args(b).fitBudget);
assert.ok(fit&&!fit.disabled);
const adjusted=clone(buyer);
assert.ok(E.transact(adjusted,'buyHome',args(fit)).ok);
assert.ok(adjusted.savings>=0&&adjusted.savings<buyer.savings-plan.cost);
assert.ok(Math.ceil(clone(adjusted).house.loan.annualPayment/12)<=plan.room);
for(const b of [btn,pick(buyer,'首付出租'),...buttons(buyer,'[data-open-key="blocks"] article').filter(b=>args(b).mode==='loan'&&!args(b).fitBudget)]){
  const l=clone(buyer),a=args(b),p=A.purchasePlan(l,a);
  assert.ok(!b.disabled);
  assert.ok(E.transact(l,'buyHome',a).ok);
  const saved=clone(l);
  assert.equal(saved.savings,buyer.savings-p.cost);
  assert.equal(saved.properties[0].use,a.use);
  assert.equal(saved.properties[0].loan.balance,p.q.balance);
  assert.equal(E.settleDebts(saved),false);
  if(saved.savings>=saved.debt){
    const net=E.assetTotals(saved).netWorth;
    const id=saved.properties[0].id;
    assert.ok(E.transact(saved,'payMortgage',{id}).ok);
    assert.equal(saved.debt,0);
    assert.equal(E.assetTotals(saved).netWorth,net);
    assert.ok(!E.transact(saved,'payMortgage',{id}).ok);
  }
}
const tight=clone(buyer);tight.savings=plan.cost-1;
assert.ok(pick(tight,'首付自住').disabled);
assert.match(sheet(tight).textContent,/可用存款还差 1 元/);
assert.ok(!E.transact(tight,'buyHome',args(btn)).ok);
tight.savings++;assert.ok(!pick(tight,'首付自住').disabled);
assert.ok(E.transact(tight,'buyHome',args(btn)).ok);assert.equal(tight.savings,0);
const old=clone(buyer);old.age=76;old.year=old.born.y+old.age;old.savings=1e8;
assert.ok(pick(old,'首付自住').disabled&&!pick(old,'全款自住').disabled);
assert.match(sheet(old).textContent,/只能全款/);
assert.ok(!E.transact(old,'buyHome',args(btn)).ok);
const full=clone(buyer);full.savings=1e8;
for(let i=0;i<5;i++)assert.ok(E.transact(full,'buyHome',{...loan,mode:'cash'}).ok);
assert.ok(buttons(full).every(b=>b.disabled));assert.match(sheet(full).textContent,/已持有 5 套/);
assert.ok(!E.transact(full,'buyHome',args(btn)).ok);
console.log('通过上海按揭选择、地段房、出租、提高首付、现金差一元、成交读档、年龄与持有上限。');
