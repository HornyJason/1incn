const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const [,name] of html.matchAll(/<script (?:defer )?src="([^"?]+\.js)(?:\?[^"]*)?"><\/script>/g)) {
  if (['data.js','engine.js'].includes(name) || (name.startsWith('cn-') && !['cn-app.js','cn-animation.js','cn-visuals.js'].includes(name))) require(path.join(root,name));
}
const E=CNEngine,make=(seed,age=18)=> {
  const l=E.createLife({seed,pref:'江西省',settlement:'rural',date:'2026-11-30T12:00:00+08:00'});
  l.age=age;l.year=l.born.y+age;return l;
};
const get=(l,id)=>E.pendingDecisions(l).find(d=>d.id.startsWith(id));
const direct={dec:(l,id,title,text,options)=>({id,title,text,options}),opt:(label,hint,apply)=>({label,hint,apply}),log(){}};
const p=.024;
const counts={exam:0,home:0,parents:0,resign:0,layoff:0,delay:0,drop:0,simple:0,referrals:0};
for(let seed=0;seed<3000;seed++){
  const l=make(seed,18);
  l.r.norm=mean=>mean;l.stats.know=40;const low=CNEducation.examScore(l);
  l.stats.know=75;assert.ok(CNEducation.examScore(l).score>low.score);
  counts.exam+=low.performance!=='正常发挥';
  l.age=19;l.year=l.born.y+19;l.edu.stage='univ';l.flags.gradAge=22;l.edu.funding={startAge:18,yearsWorked:0};
  const message=CNLocal.addDecisions(l,direct)?.[0];
  if(message?.id==='homeLetter'){counts.home++;assert.equal(message.presentation.kind,'line');}
  l.age=22;l.year=l.born.y+22;l.edu.stage='college';l.flags.degree='大专';
  counts.parents+=CNCareer.decisions(l,direct)?.[0].id.startsWith('graduationParent')||false;
  const study=make(seed,22);study.edu={stage:'univ',school:'南昌大学', funding:{startAge:18,yearsWorked:2}};study.flags.gradAge=22;study.flags.degree='本科';
  CNEducation.finishDegree(study,()=>{});
  counts.delay+=study.edu.funding.delayed===true;counts.drop+=study.edu.funding.outcome==='unfinished';
  if(study.edu.funding.delayed){study.age++;study.year++;CNEducation.finishDegree(study,()=>{});assert.equal(study.eduDone,'本科');}
  for(const reason of ['resign','layoff']){
    const worker=make(seed,27);worker.eduDone='本科';
    CNCareer.hire(worker,{title:'运营专员',income:80000,kind:'college'});
    if(reason==='layoff')CNCareer.layoff(worker,()=>{});
    else {
      if(seed===1)assert.match(CNViews.assets(worker),/data-asset="resign"/);
      assert.ok(E.transact(worker,'resign',{}).ok);
    }
    counts[reason]+=worker.employment.parentCheck?.reason===reason;
    if(worker.employment.parentCheck&&reason==='resign'){
      const save=E.hydrate(E.serialize(worker)),prompt=get(save,'jobParent_');
      assert.ok(prompt);assert.equal(CNInteractions.describe(save,prompt).kind,'call');
      E.resolve(save,prompt,0);assert.ok(!get(save,'jobParent_'));
    }
  }
  const older=make(seed,65);
  older.partner={name:'顾冬',sex:older.sex==='M'?'F':'M',sinceAge:62,alive:true};older.savings=1000000;
  const wedding=CNFamily.marriage(older,direct,true)[0];
  counts.simple+=!wedding.terms.some(t=>t.startsWith('男方准备彩礼')||t.includes('自住的婚房'));
  const seek=make(seed,30);seek.eduDone='本科';seek.flags.major='engineering';
  seek.stats.social=90;CNCareer.startSearch(seek);
  counts.referrals+=CNCareer.offers(seek).some(o=>o.company.includes('熟人推荐'));
}
for(const [key,target] of Object.entries({exam:.15,home:.1,parents:.3,resign:.8,layoff:.8,delay:.15,drop:.05,simple:.7}))
  assert.ok(Math.abs(counts[key]/3000-target)<p,key+' '+counts[key]);
assert.ok(counts.referrals>1400);
const major=make(7,18);major.edu={stage:'hs',admission:{phase:'major'}};
major.choices.push({id:'workshopDoor',age:14,option:0,label:'卷起袖口，跟着调一次链条'});
assert.equal(CNEducation.interests(major).major.id,'technical');
major.actions.push({id:'exploreInterest',age:16,label:'画画和插画'});
assert.equal(CNEducation.interests(major).major.id,'design');
assert.match(get(major,'major').text,/设计与艺术/);
for(const [age,stage,id] of [[14,'jhs','juniorTutoring'],[17,'hs','highTutoring']]){
  const l=make(1,age);l.edu.stage=stage;l.fam.estate.cash=5000;
  const tuition=CNEducation.tutoring(l,direct);
  assert.equal(tuition.id,id);tuition.options[0].apply();assert.ok(l.fam.estate.cash<5000);
}
const distant=make(1,35);
distant.pref='北京市';distant.city='北京';distant.rural=false;
assert.ok(!get(distant,'ruralCoop'));
const modes=new Set();
for(let seed=0;seed<120;seed++){
  const l=make(seed,40);l.savings=50000;l.flags.livesWithParents=seed%3===0;
  l.fam.father.alive=false;l.fam.father.deathAge=l.age+l.fam.father.age0;
  CNSociety.onParentDeath(l,'father',()=>{});
  const d=get(l,'funeral_');modes.add(CNInteractions.describe(l,d).kind);
  E.resolve(l,d,seed%2);
  const copy=E.hydrate(E.serialize(l));
  for(let years=1;years<=9;years++){
    copy.age++;copy.year++;
    assert.equal(get(copy,'rememberParent_'),undefined);
    CNSociety.year(copy,()=>{});
    if(years===1)assert.ok(!copy.done.rememberParent_father);
  }
  assert.ok(copy.done.rememberParent_father);
}
assert.deepEqual([...modes].sort(),['call','line','notice']);
console.log('概率和关键分支回归通过',counts);
