const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
for(const [,name] of html.matchAll(/<script (?:defer )?src="([^"?]+\.js)(?:\?[^"]*)?"><\/script>/g)){
  if(['data.js','engine.js'].includes(name)||(name.startsWith('cn-')&&!['cn-app.js','cn-animation.js','cn-visuals.js'].includes(name)))require(path.join(root,name));
}
const E=CNEngine;
const age=(l,n)=>{l.age=n;l.year=l.born.y+n;return l;};
function make(seed,n,options={}){
  const l=E.createLife({seed,pref:'江西省',settlement:'rural',date:'2026-12-01T12:00:00+08:00',...options});
  l.queer.enabled=false;
  return age(l,n);
}
const latest=l=>E.pendingDecisions(l)[0];
const log=(l,c,t,tone='neutral')=>l.log.push({age:l.age,year:l.year,c,t,tone,note:''});
const kit={
  dec:(l,id,title,text,options)=>({id,title,text,options:options.map((o,i)=>({...o,i}))}),
  opt:(label,hint,apply,w=1)=>({label,hint,apply,w})
};

let hardship=0;
for(let seed=0;seed<800;seed++){
  const girl=make(seed,15,{sex:'F'});
  girl.edu.stage='jhs';girl.fam.parentHH=4000;
  const d=latest(girl);
  assert.equal(d.id,'zhongkao');
  const leave=d.options.find(o=>o.label.startsWith('先不读高中'));
  if(!leave)continue;
  hardship++;E.resolve(girl,d,leave.i);
  assert.equal(girl.savings,0);assert.equal(girl.job,null);
  const next=age(E.hydrate(E.serialize(girl)),16);
  const job=latest(next);assert.equal(job.id,'earlyJob');
  E.resolve(next,job,0);assert.ok(next.income>0);
  age(next,17);CNLocal.year(next,{log});
  assert.ok(next.finances.pay>0);assert.equal(next.eduDone,'初中');
}
assert.ok(hardship>310&&hardship<410);
for(const options of [{sex:'M',settlement:'rural'},{sex:'F',settlement:'urban'}]){
  const l=make(20,15,options);l.fam.parentHH=1000;
  assert.ok(!latest(l).options.some(o=>o.label.startsWith('先不读高中')));
}
for(const type of ['legacy','familiar']){
  const l=make(4,25,{sex:'F'});
  l.edu.stage='work';
  if(type==='legacy')Object.assign(l.queer,{enabled:true,type:'admirer',orientation:'straight'});
  else l.romance={count:1,candidate:{name:'林小序',alive:true,sex:'F',ageDiff:0,confession:true,role:'邻居'}};
  const d=latest(l);assert.ok(d.id==='sameConfession'||d.id.startsWith('relationship_'));
  const accepted=d.options.find(o=>/交往/.test(o.label)&&!o.label.includes('不开始'));
  assert.ok(accepted);
  E.resolve(l,d,accepted.i);
  const restored=E.hydrate(E.serialize(l));
  assert.equal(restored.partner.sex,l.sex);
  assert.equal(restored.queer.openToBoth,true);
  assert.deepEqual(restored.queer.out,{});
  assert.match(CNSociety.personLabel(restored.friends[0],restored),/（小学同桌）$/);
  CNSociety.rememberEx(restored,restored.partner);
  assert.ok(restored.friends.some(f=>CNSociety.personLabel(f,restored).endsWith('（前任）')));
}

const big=new Set('北京 天津 沈阳 大连 长春 哈尔滨 上海 南京 苏州 徐州 杭州 宁波 合肥 福州 厦门 南昌 济南 青岛 郑州 武汉 长沙 广州 深圳 南宁 重庆 成都 贵阳 昆明 西安 兰州 石家庄 太原 乌鲁木齐 呼和浩特'.split(' '));
for(const province of CN_DATA.provinces){
  const l=make(32,18,{pref:province.name});
  l.edu={stage:'hs',major:'教育与人文',admission:{phase:'result',route:'hs',score:650,compact:true}};
  l.done.major=true;
  const d=latest(l);assert.equal(d.id,'admission');
  const out=d.options.filter(o=>o.label.startsWith('外省 · '));
  assert.ok(out.length>0);
  assert.ok(out.every(o=>big.has(o.label.split(' · ')[2])));
  E.resolve(l,d,out[0].i);assert.ok(big.has(l.edu.campus.city));
}

const student=make(2,19);
student.pref='广东省';student.city='广州';student.rural=false;
student.edu={stage:'univ',campus:{pref:'广东省',city:'广州',lodging:'dorm'}};
student.done={major:true,campusPlan:true,homeLetter:true,campusDorm:true};
student.flags.major='design';student.flags.gradAge=22;
student.finances={year:student.year,balance:0,expense:0};
const holiday=latest(student);assert.equal(holiday.id,'campusHoliday');
E.resolve(student,holiday,holiday.options.find(o=>o.label.includes('实习')).i);
assert.equal(student.finances.internshipPay,2400);assert.equal(student.savings,2400);
const graduate=age(E.hydrate(E.serialize(student)),22);
graduate.eduDone='本科';
CNCareer.startSearch(graduate);
assert.ok(CNCareer.offers(graduate).some(o=>o.company.includes('实习证明')));

let projects=0,related=0;
const titles=new Set();
for(let seed=0;seed<5500;seed++){
  const l=make(seed,32,{pref:'河南省',settlement:'urban'});
  l.edu.stage='work';l.flags.major='design';l.city='郑州';
  const d=CNCityStories.decisions(l,kit)?.[0];
  if(!d)continue;
  projects++;related+=d.id.includes('career-design');
  titles.add(d.title);
  if(d.id.includes('career-design')){
    E.resolve(l,d,0);
    const copy=age(E.hydrate(E.serialize(l)),l.age+1);
    assert.equal(copy.flags.projectExperience.field,'design');
    CNCareer.startSearch(copy);
    assert.ok(CNCareer.offers(copy).some(o=>o.company.includes('社区项目')));
  }
}
assert.ok(projects>600&&Math.abs(related/projects-.4)<.055);
assert.ok(titles.size>=5);

const mid=make(6,31);
CNCareer.hire(mid,{title:'门店运营',kind:'skilled',income:80000});
age(mid,38);
const promotion=latest(mid);assert.match(promotion.id,/^career_/);
mid.r.chance=()=>true;
E.resolve(mid,promotion,promotion.options.find(o=>o.label==='报名竞聘业务组长').i);
assert.equal(mid.income,104000);assert.equal(mid.job.title,'业务组长');

const sceneTitles=new Set(),emptySignatures=new Set();
for(let seed=0;seed<400;seed++){
  const l=make(seed,5);
  while(l.alive&&l.age<17){
    const d=latest(l);
    if(!d){E.step(l);continue;}
    if(d.id==='preschoolPlay'||d.id==='schoolLife'||d.id==='interest'){
      sceneTitles.add(d.title);
      if(d.title==='大纸箱能装下什么？'){
        assert.equal(d.options.filter(o=>o.hint.includes('心情')).length,1);
        assert.equal(d.options.filter(o=>o.hint.includes('知识')).length,1);
      }
    }
    E.resolve(l,d,0);
  }
  emptySignatures.add(l.choices.filter(c=>c.age<15).map(c=>c.age+':'+c.label).join('/'));
}
assert.ok(sceneTitles.size>=15&&emptySignatures.size>370);
for(let seed=0;seed<120;seed++){
  const l=make(seed,65);
  l.edu.stage='work';l.retired=true;l.done={retirement:true,housing:true,later:true};
  E.runAuto(l,87);
  const scenes=l.choices.filter(c=>c.id.startsWith('lifeScene'));
  const keys=scenes.map(c=>c.id.split('_')[1]);
  assert.equal(new Set(keys).size,keys.length);
  assert.equal(new Set(scenes.map(c=>c.age)).size,scenes.length);
  if(l.age>=78)assert.ok(scenes.length);
}
assert.ok(!fs.readFileSync(path.join(root,'cn-interactions.js'),'utf8').includes('如果当时走了另一条路'));
console.log('通过 16 岁就业、接受同性告白、角色标签、跨省大城市、实习入账、一年后岗位、定向项目比例、30% 晋升及年龄事件去重。定向 '+related+'/'+projects+'，少年路径 '+emptySignatures.size+'/400。');
