const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
for(const [,file] of fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="([^"?]+\.js)(?:\?[^"]*)?"><\/script>/g)){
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
