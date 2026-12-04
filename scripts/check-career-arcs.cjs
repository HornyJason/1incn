const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
for(const [,file] of fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script (?:defer )?src="([^"?]+\.js)(?:\?[^"]*)?"><\/script>/g)){
  if(['data.js','engine.js'].includes(file)||file.startsWith('cn-')&&!['cn-app.js','cn-animation.js','cn-visuals.js'].includes(file))require(path.join(root,file));
}
const E=CNEngine,C=G=>CNCareerCases[G],A=CNCareerArcs,date='2026-12-02T12:00:00+08:00';
const kit={dec:(l,id,title,text,options)=>({id,title,text,options:options.map((o,i)=>({...o,i}))}),
  opt:(label,hint,apply,w=1)=>({label,hint,apply,w}),log(){}};
const clone=l=>E.hydrate(E.serialize(l));
function at(l,age){
  l.age=age;l.year=l.born.y+age;l.finances={year:l.year,balance:0,expense:0};
  return l;
}
const jobTitles={civil:'服务窗口业务骨干',finance:'公司出纳',commerce:'采购专员',logistics:'运输调度专员',
  construction:'施工资料员',lab:'药品质检员',education:'中小学教师',software:'软件工程师',design:'平面设计师',
  agriculture:'苗圃管护员',hardware:'设备维修技师',health:'照护服务员',food:'厨师',law:'法务助理',
  media:'视频剪辑师',hospitality:'酒店接待员',independent:'个体设备维保员',general:'企业职员'};
const specific={overnightPets:'宠物护理员',vendorGift:'采购专员'};
function working(seed,id,fixedTitle){
  const data=C(id),field=data.fields[0];
  const l=E.createLife({seed,date,settlement:data.local?'rural':'urban',pref:'河南省'});
  at(l,30);l.eduDone='本科';l.savings=220000;l.flags.livesWithParents=false;
  CNCareer.hire(l,{title:fixedTitle||specific[id]||jobTitles[field],kind:'skilled',
    sector:field==='civil'?'civil':field==='independent'?'self':'private',income:108000});
  l.job.workField=field;l.started=true;l.stats.health=68;l.stats.social=65;l.stats.know=55;
  l.queer.enabled=false;l.done={housing:true,career:true,social:true};
  return at(l,41);
}
function choose(l,d,needle){
  const o=d?.options.find(o=>needle.test(o.label));assert.ok(o,d?.id||'missing');
  E.resolve(l,d,o.i);
}
function startOf(id,condition=()=>true){
  for(let seed=1;seed<1800;seed++){
    const l=working(seed,id);
    if(!condition(l))continue;
    const d=A.entry(l,kit)?.[0];
    if(d?.id==='careerArc_'+id+'_41_entry')return {l,d};
  }
  assert.fail('no seed for '+id);
}
const next=l=>A.follow(at(l,l.careerArcs.active.due),kit)?.[0];
function advanceYear(l){
  for(let i=0;i<30;i++){
    const d=E.pendingDecisions(l)[0];
    if(!d){assert.ok(E.step(l));return;}
    assert.doesNotMatch(d.id,/^career(?:Arc|Business)_/);
    E.resolve(l,d,E.autoChoice(l,d));
  }
  assert.fail('too many unrelated decisions at '+l.age);
}

const visited=new Set(),results=new Set();let nodes=0;
for(const id of Object.keys(CNCareerCases))for(const high of [false,true]){
  const oddsOffset={creator:9,integrity:49,venture:62,incident:71,transfer:83,recovery:95,closure:111}[C(id).mode];
  const {l,d}=startOf(id,life=>(CNQueer.draw(life.seed,0x41524300+41*719+oddsOffset)>.52)===high);
  function walk(original,source,depth){
    assert.ok(depth<=6);
    assert.ok(source.options.length>=1);
    visited.add(source.id.replace(/_\d+_/,'_')+'|'+source.title);
    for(const [i] of source.options.entries()){
      let current=clone(original);
      const live=depth?A.follow(current,kit)[0]:A.entry(current,kit)[0];
      assert.equal(live.id,source.id);
      const balance=current.savings;
      E.resolve(current,live,i);
      assert.equal(current.finances.balance,current.savings-balance,'current year ledger for '+source.id);
      current=clone(current);nodes++;
      if(current.careerArcs.active){
        const follow=next(current);
        assert.ok(follow&&current.age>original.age);
        walk(current,follow,depth+1);
      }else{
        const ending=current.careerArcs.history.at(-1);
        assert.equal(ending.id,id);
        results.add(id+'|'+ending.result);
      }
    }
  }
  walk(l,d,0);
}
assert.ok(Object.keys(CNCareerCases).length>=34);
assert.ok(visited.size>=105&&results.size>=120,`nodes ${visited.size}, endings ${results.size}`);

for(const serious of [false,true]){
  const signed=startOf('upgradeHalt',l=>(CNQueer.draw(l.seed,0x41524300+41*719+71)<.77)===serious);
  E.resolve(signed.l,signed.d,2);
  const review=next(signed.l),pay=signed.l.income;
  assert.equal(review.title,serious?'处理结果出来了':'复查的人带回了结果');
  for(const option of review.options){
    assert.doesNotMatch(option.hint,/加薪|年薪加|岗位推荐/);
    const current=clone(signed.l);
    E.resolve(current,A.follow(current,kit)[0],option.i);
    assert.ok(current.income<=pay);
  }
}

const viral=startOf('productVideo',l=>CNQueer.draw(l.seed,0x41524300+41*719+9)<.10);
choose(viral.l,viral.d,/自己出镜/);
const hits=next(viral.l);
assert.match(hits.title,/全网转/);
choose(viral.l,hits,/全职做短视频/);
assert.equal(viral.l.job.title,'短视频创作者');
assert.equal(viral.l.job.sector,'self');
assert.ok(viral.l.careerArcs.business);
assert.ok(E.step(viral.l));
const billed=viral.l.finances.pay;
assert.ok(billed>0);
const renew=E.pendingDecisions(viral.l).find(d=>d.id.endsWith('_creatorReview'));
choose(viral.l,renew,/保底合作/);
assert.equal(clone(viral.l).careerArcs.business.mode,'fixed');

const crimes=startOf('companyFunds',l=>CNQueer.draw(l.seed,0x41524300+41*719+49)<.43);
choose(crimes.l,crimes.d,/同意挪用/);
choose(crimes.l,next(crimes.l),/主动退回/);
const verdict=next(crimes.l);
assert.match(verdict.title,/法院/);
E.resolve(crimes.l,verdict,0);
let inmate=clone(crimes.l);
const until=inmate.careerArcs.custody.until;
while(inmate.age<until){
  assert.equal(E.statusLabel(inmate),'服刑中');
  assert.equal(inmate.income,0);
  assert.deepEqual(E.pendingDecisions(inmate),[]);
  assert.equal(E.transact(inmate,'jobSearch').ok,false);
  assert.ok(E.step(inmate));
  inmate=clone(inmate);
  assert.equal(inmate.finances.pay,0);
}
const released=E.pendingDecisions(inmate)[0];
assert.match(released.id,/_release$/);
choose(inmate,released,/重新投简历/);
assert.equal(inmate.careerArcs.record.released,until);
assert.equal(A.confined(inmate),false);
assert.ok(!E.pendingDecisions(inmate).some(d=>d.options.some(o=>o.label.includes('备考考公'))));

for(let seed=0;seed<220;seed++){
  const clerk=working(seed,'companyFunds','档案资料员');
  assert.ok(!A.entry(clerk,kit)?.[0]?.id.includes('companyFunds'));
}
const transfer=startOf('schoolMerger');
choose(transfer.l,transfer.d,/先过去看/);
const proposal=next(transfer.l),previous=transfer.l.city;
choose(transfer.l,proposal,/签合同/);
assert.notEqual(transfer.l.city,previous);
assert.match(transfer.l.job.title,/教学点/);
assert.ok(clone(transfer.l).careerArcs.active.target);

const closure=startOf('shuttingStore');
choose(closure.l,closure.d,/客户能否/);
choose(closure.l,next(closure.l),/自己做/);
assert.equal(closure.l.job.sector,'self');
assert.match(closure.l.job.title,/门店经营/);

const wrong=clone(transfer.l);
wrong.careerArcs.active.stage='ruling';
assert.throws(()=>E.hydrate(E.serialize(wrong)),/存档/);
console.log('覆盖',Object.keys(CNCareerCases).length,'个行业开场，',visited.size,'个事件节点，',results.size,'种按行业区分的结局，',nodes,'个选项结算与存档回读。');

const decline={
  creator:/只做原来/,integrity:/拒绝，按正常/,venture:/放下这个机会/,incident:/自己不接后续/,
  transfer:/不参加这轮/,recovery:/自己安排复查/,closure:/办完离职就走/
};
for(const id of Object.keys(CNCareerCases)){
  let {l,d}=startOf(id);
  const option=d.options.find(o=>decline[C(id).mode].test(o.label));
  assert.ok(option,id);
  E.resolve(l,d,option.i);
  l=clone(l);
  assert.equal(l.careerArcs.history[0].declined,true,id);
  assert.equal(A.follow(l,kit),null,id);
  const job=jobTitles[C(id).fields[0]];
  at(l,45);CNCareer.hire(l,{title:job,kind:'skilled',income:96000});l.job.workField=C(id).fields[0];
  for(let age=46;age<=62;age++)assert.equal(A.entry(at(l,age),kit),null,id+' after changing jobs');
}

const short=startOf('schoolMerger');
short.l.kids.push({name:'何一禾',sex:'F',birthAge:33});
const origin=CNEconomy.address(short.l);
choose(short.l,short.d,/先过去看/);
choose(short.l,next(short.l),/先外派两年/);
let employee=clone(short.l);
assert.ok(CNEconomy.sameLocation(employee,origin));
const posting=employee.careerArcs.active.posting;
assert.ok(posting.annual>2400);
assert.equal(A.postingExpense(employee),0);
for(let i=0;i<2;i++){
  advanceYear(employee);
  assert.equal(employee.finances.careerPostingCost,posting.annual);
  assert.ok(employee.finances.expense>=posting.annual);
  assert.ok(CNEconomy.sameLocation(employee,origin));
  employee=clone(employee);
}
const completed=A.follow(employee,kit)[0];
choose(employee,completed,/回原单位/);
assert.equal(employee.job.title,C('schoolMerger').anchor);
assert.equal(employee.job.sector,'private');
assert.equal(CNEconomy.sameLocation(employee,origin),true);
advanceYear(employee);
assert.equal(employee.finances.careerPostingCost,0);
assert.ok(CNViews.assetSections(employee).find(row=>row.id==='work').render().includes('回原单位上班'));
assert.ok(!CNViews.assetSections(employee).find(row=>row.id==='work').render().includes('留在项目组'));

const shortAgain=startOf('schoolMerger');
shortAgain.l.kids.push({name:'何一禾',sex:'F',birthAge:33});
choose(shortAgain.l,shortAgain.d,/先过去看/);
choose(shortAgain.l,next(shortAgain.l),/先外派两年/);
const shortTarget=shortAgain.l.careerArcs.active.target;
const finishPosting=next(shortAgain.l),beforeMoving=shortAgain.l.savings;
const expectedMove=CNEconomy.moveCost(shortAgain.l,shortTarget);
choose(shortAgain.l,finishPosting,/留在项目组/);
assert.ok(CNEconomy.sameLocation(shortAgain.l,shortTarget));
assert.equal(shortAgain.l.savings,beforeMoving-expectedMove);
assert.equal(A.postingExpense(shortAgain.l),0);

const direct=startOf('schoolMerger');
choose(direct.l,direct.d,/先过去看/);
choose(direct.l,next(direct.l),/签合同/);
// 0.18.0 的旧档可能已有一项别的职业经历，也可能保存了一条旧式推荐。
direct.l.careerArcs.history.push({id:'productVideo',start:37,end:38,result:'整理作品'});
direct.l.careerArcs.referral={title:'产品内容策划',kind:'skilled',coefficient:1.3,source:'凭作品应聘',
  home:CNEconomy.address(direct.l),age:direct.l.age};
direct.l=clone(direct.l);
assert.ok(A.referrals(direct.l).some(r=>r.title==='产品内容策划'));
choose(direct.l,next(direct.l),/搬回以前/);
const rehire=A.referrals(direct.l).find(r=>r.scope==='return');
assert.equal(rehire.title,C('schoolMerger').anchor);
const elsewhere={pref:'广东省',city:'深圳',rural:false};
assert.ok(!A.referrals(direct.l,elsewhere).some(r=>r.scope==='return'));
assert.ok(A.referrals(direct.l,elsewhere).some(r=>r.scope==='portfolio'));
const afterFourYears=clone(direct.l);
at(afterFourYears,rehire.age+5);
assert.ok(!A.referrals(afterFourYears).some(r=>r.scope==='return'));
assert.ok(A.referrals(afterFourYears).some(r=>r.scope==='portfolio'));
const market=CNCareer.offers(direct.l);
assert.ok(market.length<=4);
const accepted=market.find(o=>o.company==='原单位返聘');
assert.ok(accepted);
assert.equal(accepted.income,rehire.income);
choose(direct.l,CNCareer.decisions(direct.l,kit)[0],new RegExp('^入职 '+rehire.title+'$'));
assert.equal(direct.l.job.title,rehire.title);
assert.equal(A.referrals(direct.l).find(r=>r.scope==='return'),undefined);
assert.equal(A.entry(at(direct.l,61),kit),null);

let laterNodes=0;
for(const [id,scene] of Object.entries(CNCareerBusinessCases)){
  for(const good of [true,false]){
    const l=working(50,id);
    const title=C(id).job||C(id).takeover||'短视频创作者';
    CNCareer.hire(l,{title,kind:'skilled',sector:'self',income:92000});
    l.careerArcs={history:[{id,start:40,end:41,result:'继续做这门生意'}],
      business:{id,start:41,base:92000,title,mode:'variable',home:CNEconomy.address(l)}};
    at(l,48);
    for(let seed=1;seed<900;seed++){
      const roll=CNQueer.draw(seed,0x42534554+48*397);
      if(good?roll<.22:roll>.87){l.seed=seed;break;}
    }
    const initial=A.follow(l,kit)[0],cashBefore=l.savings;
    assert.notEqual(initial.title,'');
    assert.ok(initial.options.some(o=>o.label.startsWith('收缩经营')));
    assert.ok(initial.options.every(o=>!(/退出经营|重新求职|回去找工作/.test(o.label+o.hint))));
    choose(l,initial,new RegExp('^'+scene.bet+'$'));
    assert.ok(l.savings<cashBefore);
    assert.equal(l.finances.careerProjectCost,cashBefore-l.savings);
    const base=l.careerArcs.business;
    assert.equal(base.turn.due-l.age,scene.kind==='arrears'?1:2);
    assert.equal(A.follow(l,kit),null);
    for(let i=0;i<base.turn.due-48;i++)advanceYear(l);
    const planned=clone(l);
    const callback=A.follow(planned,kit)[0];
    assert.match(callback.id,/_review$/);
    assert.ok(callback.text.startsWith(good?scene.good:scene.bad),id+' expected market outcome');
    for(const {i} of callback.options){
      let branch=clone(planned);
      const d=A.follow(branch,kit)[0],balance=branch.savings,booked=branch.finances.balance;
      E.resolve(branch,d,i);
      assert.equal(branch.savings-balance,branch.finances.balance-booked);
      branch=clone(branch);
      assert.equal(A.follow(branch,kit),null,id);
      assert.equal(branch.job.title,title);
      assert.equal(branch.careerArcs.business.turn.closed,true);
      laterNodes++;
    }
  }
}
function workshopBusiness(){
  const id='shareWorkshop',l=working(85,id),title=C(id).job;
  CNCareer.hire(l,{title,kind:'skilled',sector:'self',income:92000});
  l.careerArcs={history:[{id,start:39,end:41,result:'开了间维修铺'}],
    business:{id,start:41,base:92000,title,mode:'variable',home:CNEconomy.address(l),weak:2}};
  return l;
}
const workshop=workshopBusiness();
assert.equal(A.follow(at(workshop,44),kit),null);
at(workshop,47);
const keep=E.hydrate(E.serialize(workshop));
choose(keep,A.follow(keep,kit)[0],/照现在的规模/);
assert.equal(keep.careerArcs.business.base,92000);
assert.equal(A.follow(at(keep,54),kit),null);
const smaller=E.hydrate(E.serialize(workshop));
choose(smaller,A.follow(smaller,kit)[0],/收缩经营/);
assert.equal(smaller.careerArcs.business.mode,'fixed');
assert.ok(smaller.careerArcs.business.base<92000);
choose(workshop,A.follow(workshop,kit)[0],/接下长期单/);
assert.ok(workshop.careerArcs.business.base>92000);
assert.ok(E.transact(workshop,'jobSearch',{}).ok);
assert.equal(A.follow(workshop,kit),null);
choose(workshop,CNCareer.decisions(workshop,kit)[0],/^入职 /);
assert.equal(A.runningBusiness(workshop),false);
const switched=clone(workshop);
at(switched,48);assert.equal(A.year(switched,kit.log),0);
at(switched,49);const payment=A.year(switched,kit.log);
assert.ok(payment>0&&switched.careerArcs.business==null);
assert.equal(A.year(switched,kit.log),0,'换工作后的尾款只结一次');
console.log('验证 36 个开场拒绝、旧档已用额度、外派扣账与去留、返聘地点和有效期，以及',laterNodes,'个经营后续选项。');
