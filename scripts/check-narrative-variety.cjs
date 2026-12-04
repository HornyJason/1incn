const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
for(const [,file] of fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script (?:defer )?src="([^"?]+\.js)(?:\?[^"]*)?"><\/script>/g)){
  if(['data.js','engine.js'].includes(file)||file.startsWith('cn-')&&!['cn-app.js','cn-animation.js','cn-visuals.js'].includes(file)){
    require(path.join(root,file));
  }
}
const E=CNEngine;
const make=seed=>E.createLife({seed,date:'2026-12-04T12:00:00+08:00',pref:'北京市',settlement:'urban'});
const at=(l,age)=>{l.age=age;l.year=l.born.y+age;return l;};
const log=(l,c,t)=>l.log.push({age:l.age,year:l.year,c,t});
const kit={log,dec:(l,id,title,text,options)=>({id,title,text,options:options.map((o,i)=>({...o,i}))}),
  opt:(label,hint,apply,w=1)=>({label,hint,apply,w})};

for(const [title,sector] of [['软件工程师','private'],['运输调度专员','private'],['机修工','self'],['基层公共服务岗位','civil']]){
  let l=at(make(277),25);
  CNCareer.hire(l,{title,kind:'college',sector,income:108000});
  const openings=new Set(),results=new Set();
  for(let age=28;age<39;age++){
    at(l,age);l.job.nextOpportunity=age;
    const d=CNWorkStories.advancement(l,kit)[0];
    const continued=d.options.find(o=>o.label==='照旧做现在的工作');
    assert.equal(openings.has(d.title),false);
    openings.add(d.title);
    E.resolve(l,d,continued.i);
    assert.equal(l.job.title,title);
    assert.equal(l.income,108000);
    assert.equal(results.has(l.log.at(-1).t),false);
    results.add(l.log.at(-1).t);
    if(age===34)l=E.hydrate(E.serialize(l));
  }
}

const city=make(102);
const text=[];
city.r=()=>.17;city.r.chance=()=>true;
for(let age=6;age<=65;age+=3){
  CNCityStories.year(at(city,age),(l,c,t)=>text.push(t));
}
assert.equal(new Set(text).size,text.length);
assert.ok(text.length>=18);
assert.equal(Object.keys(city.done).filter(key=>key.startsWith('cityScene_')).length,text.length);

const l=make(77);
const health=new Set(),jobs=new Set();
for(let i=0;i<8;i++){
  const remembered=at(E.hydrate(E.serialize(l)),35+i);
  const reminder=CNEveryday.healthReminder(at(l,35+i));
  assert.equal(CNEveryday.healthReminder(remembered),reminder);
  health.add(reminder);
  const earned=CNEveryday.studentJob(l,6000);
  assert.match(earned,/6,000元/);
  jobs.add(earned);
}
assert.equal(health.size,8);
assert.equal(jobs.size,8);
console.log('职业场景、地方日常、体检和课余打工的去重与读档通过。');
