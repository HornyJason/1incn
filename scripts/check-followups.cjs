const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
for(const [,name] of fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script (?:defer )?src="([^"?]+\.js)(?:\?[^"]*)?"><\/script>/g)){
  if(['data.js','engine.js'].includes(name)||name.startsWith('cn-')&&!['cn-app.js','cn-animation.js','cn-visuals.js'].includes(name))require(path.join(root,name));
}
const E=CNEngine,F=CNFollowups,date='2026-12-03T12:00:00+08:00';
function at(l,n){l.age=n;l.year=l.born.y+n;l.finances={year:l.year,balance:0,expense:0};return l;}
const from=(seed,age)=>at(E.createLife({seed,date,settlement:'urban',pref:'河南省'}),age);
const log=(l,c,t,tone='neutral')=>l.log.push({c,t,tone,age:l.age,year:l.year});
const open=l=>F.deliver(l,log,l.log.length);
const save=l=>E.hydrate(E.serialize(l));
const chance=l=>CNQueer.draw(l.seed,0x464f4c31+Math.imul(l.age,669))<.36;
function find(age,setup){
  for(let seed=1;seed<300;seed++){
    const l=from(seed,age);
    setup(l);
    if(open(l))return l;
  }
  assert.fail('message did not arrive');
}
function send(l,option){
  return E.transact(l,'replyFollowup',{logIndex:l.followups.at(-1).logIndex,option});
}
const rehearsal=l=>{
  l.choices.push({id:'afterSchool_rehearsal',age:14,option:0,label:'问清楚要练多久，想办法分开用'});
  l.flags.youthConnection={key:'rehearsal',home:CNEconomy.address(l)};
};
const course=l=>l.skillCourses=[{id:'office',age:l.age-5}];
const adultChild=l=>l.kids.push({id:'child-study',name:'郑小满',sex:'F',birthAge:l.age-25,
  nextStep:{route:'study',focus:'讲故事',completed:true,support:'funds',paidMonthly:900}});
const trades=l=>{
  l.jobHist.push({age:29,title:'车间设备维修员',income:60000});
  l.retired=true;l.flags.retiredAge=60;
};

const school=find(23,rehearsal);
assert.equal(school.followups[0].id,'hall');
const past=school.followups[0].logIndex;
const moved=save(school);
CNCareer.relocate(moved,'北京市','北京');
assert.deepEqual(F.detail(moved,past).replies.map(o=>o.id),['send']);
assert.equal(send(moved,'help').ok,false);
assert.equal(send(moved,'send').ok,true);
assert.deepEqual(F.referrals(moved,moved),[]);

const now=save(school),cash=now.savings;
CNPlayback.start(now,past);
assert.equal(F.detail(now,past),null);
assert.equal(send(now,'help').ok,false);
CNPlayback.finish(now);
assert.equal(send(now,'help').ok,true);
assert.equal(now.savings,cash+320);
assert.equal(now.finances.sideJobs,320);
assert.equal(now.finances.balance,320);
assert.equal(send(now,'help').ok,false);
assert.match(F.detail(save(now),past).result,/320 元/);
CNCareer.startSearch(now);
assert.ok(CNCareer.offers(now).some(o=>o.title==='活动场地协助员'&&o.company.includes('初中老师推荐')));
at(now,28);
assert.deepEqual(F.referrals(now,now),[]);

const study=find(27,course);
const unread=save(study),funds=unread.savings;
at(unread,31);
assert.equal(send(unread,'refer').ok,false);
assert.equal(unread.savings,funds);
assert.match(F.detail(unread,unread.followups[0].logIndex).result,/后来/);
assert.equal(send(study,'refer').ok,true);
CNCareer.startSearch(study);
assert.ok(CNCareer.offers(study).some(o=>o.title==='批发门店记账员'));

const family=save(find(62,adultChild));
const savings=family.savings;
assert.equal(send(family,'accept').ok,true);
assert.equal(family.savings,savings+800);
assert.equal(family.finances.homeStoryIn,800);
assert.equal(family.finances.balance,800);
const retiree=save(find(65,trades));
assert.equal(retiree.followups[0].id,'oldTools');
assert.equal(send(retiree,'teach').ok,true);
assert.equal(retiree.finances.sideJobs,300);
assert.equal(retiree.retired,true);
assert.equal(retiree.job,null);

const busy=Array.from({length:100},(_,i)=>from(i+1,23)).find(chance);
rehearsal(busy);
const quietStart=busy.log.length;
log(busy,'work','换工作。');assert.equal(F.deliver(busy,log,quietStart),false);
busy.log.pop();log(busy,'family','亲属去世。','bad');assert.equal(F.deliver(busy,log,quietStart),false);
busy.log.pop();assert.equal(F.deliver(busy,log,quietStart),true);
assert.ok(E.pendingDecisions(busy).every(d=>!d.id.includes('followup')));
at(busy,28);course(busy);assert.equal(open(busy),false);
for(let age=31;age<=33&&!busy.followups[1];age++){at(busy,age);open(busy);}
if(!busy.followups[1]){
  at(busy,62);adultChild(busy);
  for(let age=62;age<=67&&!busy.followups[1];age++){at(busy,age);open(busy);}
}
assert.equal(save(busy).followups.length,2);
const later=busy.age+8;
trades(busy);busy.flags.retiredAge=later-3;
for(let n=later;n<=later+6;n++)assert.equal(open(at(busy,n)),false);
const corrupted=E.serialize(school);
corrupted.followups[0].logIndex=0;
assert.throws(()=>E.hydrate(corrupted));
console.log('四种消息、主动回复、单次入账、岗位推荐、年内揭示、过期和八年间隔通过。');
