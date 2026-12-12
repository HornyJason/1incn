const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
for(const [,file] of fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script (?:defer )?src="([^"?]+\.js)(?:\?[^"]*)?"><\/script>/g)){
  if(['data.js','engine.js'].includes(file)||file.startsWith('cn-')&&!['cn-app.js','cn-animation.js','cn-visuals.js'].includes(file))require(path.join(root,file));
}
const E=CNEngine,P=CNPension;
const kit={
  dec:(l,id,title,text,options)=>({id,title,text,options:options.map((o,i)=>({...o,i}))}),
  opt:(label,hint,apply,w=1)=>({label,hint,apply,w})
};
const at=(l,age)=>{l.age=age;l.year=l.born.y+age;return l;};
const reload=l=>E.hydrate(E.serialize(l));
const prompt=l=>P.retirementDecision(l,kit)?.[0];
const start=(eraYear,sex,month=1,settlement='urban',seed=71)=>E.createLife({
  seed,eraYear,sex,pref:'河南省',settlement,date:'2026-'+String(month).padStart(2,'0')+'-15T12:00:00+08:00'
});
function worker(year,sex,age,{title='车工',sector='private',month=1,years=25,settlement,plan}={}){
  const l=start(year,sex,month,settlement);
  at(l,age-years);
  CNCareer.hire(l,{title,sector,kind:'skilled',income:72000});
  l.savings=120000;
  if(plan)l.flags.pensionPlan=plan;
  while(l.age<age)P.record(at(l,l.age+1));
  return l;
}
// 同样的缴费年数，出生年月、岗位和办理时点都会改变选择与报价。
const before=worker(1964,'M',60,{month:12});
assert.equal(prompt(at(before,59)),undefined);
assert.doesNotMatch(prompt(at(before,60)).options[0].label,/提前/);
assert.equal(P.quote(before).divisor,139);
for(const [month,delay] of [[1,1],[4,1],[5,2],[12,3]]){
  const first=worker(1965,'M',60,{month});
  const d=prompt(first);
  assert.ok(d.presentation.terms[0].includes('推迟 '+delay+' 个月'));
  assert.match(d.options[1].label,/61 岁/);
}
const old=worker(1964,'F',50);
assert.equal(P.quote(old).divisor,195);
E.resolve(old,prompt(old),0);
assert.equal(old.flags.retiredAge,50);
assert.equal(reload(old).income,P.quote(old).monthly*12);
assert.equal(prompt(old),undefined);
const trade=worker(1985,'F',52);
assert.equal(prompt(at(trade,51)),undefined);
assert.match(prompt(at(trade,52)).options[1].label,/55 岁/);
const staff=worker(1985,'F',55,{title:'小学教师'});
assert.equal(prompt(at(staff,54)),undefined);
assert.match(prompt(at(staff,55)).options[1].label,/58 岁/);
const civil=worker(1999,'M',60,{sector:'civil',title:'基层公共服务岗位'});
assert.equal(prompt(civil).options.length,2);
assert.match(prompt(civil).options[0].hint,/职业年金/);
const younger=worker(1999,'M',60),snapshot=E.serialize(younger);
const delay=prompt(younger);
assert.deepEqual(E.serialize(younger),snapshot,'试算不能提前增加缴费或改变随机数');
assert.match(delay.options[0].label,/提前/);
assert.match(delay.options[1].label,/63 岁/);
assert.match(delay.options[2].label,/66 岁/);
const original=P.quote(younger).monthly;
E.resolve(younger,delay,2);
const saved=reload(younger);
assert.equal(saved.flags.retireAt,66);
assert.equal(prompt(saved),undefined);
while(saved.age<66)P.record(at(saved,saved.age+1));
const q=P.retire(saved);
assert.ok(q.monthly>original);
assert.ok(delay.options[2].hint.includes(E.money(q.monthly)));
assert.equal(q.divisor,93);
assert.equal(reload(saved).flags.retiredAge,66);

// 缴费门槛在 2030 年起逐年提高。按年缴费的角色不能在还差半年时提前领。
assert.ok(P.quote(worker(1969,'M',60,{years:15})).monthly);
const short=worker(1970,'M',60,{years:15});
assert.equal(P.quote(short).monthly,0);
assert.equal(prompt(short),undefined);
P.record(at(short,61));
assert.match(prompt(short).options[0].label,/提前/);
assert.equal(prompt(worker(1999,'M',60,{years:19})),undefined);
const postponed=worker(1968,'M',63,{years:15});
assert.ok(P.quote(postponed).monthly,'弹性延迟仍看常规办理年份的门槛');

const farmer=worker(1949,'F',59,{title:'种植户',settlement:'rural'});
assert.equal(farmer.pension.years,0);
assert.deepEqual(P.arrangements(farmer),[]);
assert.equal(prompt(farmer),undefined);
P.record(at(farmer,60));
assert.equal(P.cost(farmer),0);
assert.equal(P.quote(farmer).resident,true);
const resident=worker(1999,'F',59,{title:'店主',sector:'self',plan:'resident'});
assert.equal(prompt(resident),undefined);
assert.match(prompt(at(resident,60)).options[0].label,/居民/);
const mobile=worker(1999,'F',55,{title:'店主',sector:'self',plan:'employee'});
assert.match(prompt(mobile).options[1].label,/58 岁/);
const none=worker(1999,'F',60,{title:'店主',sector:'self',plan:'none'});
assert.match(prompt(none).options[0].hint,/领不到/);

// 真实入口，跨年存读档。办理年先领完最后一年工资，第二年转领养老金。
let reached=0;
for(let seed=1;seed<=12;seed++){
  let life=start(1966,'M',12,'urban',seed),years,firstIncome;
  for(let i=0;life.alive&&life.age<62&&i<550;i++){
    const d=E.pendingDecisions(life)[0];
    if(d){
      if(d.id==='retirement'&&life.age===60&&life.job&&d.options[1]?.label.includes('61 岁')){
        E.resolve(life,d,1);
        years=life.pension.years;
        life=reload(life);
        assert.equal(life.flags.retireAt,61);
      }else E.resolve(life,d,E.autoChoice(life,d));
      continue;
    }
    assert.ok(E.step(life));
    if(years!=null&&life.age===61&&life.retired&&life.pension.lastYear===life.year){
      assert.equal(life.pension.years,years+1);
      assert.ok(life.finances.gross>0);
      assert.equal(life.flags.retiredAge,61);
      firstIncome=life.income;
    }
    if(firstIncome!=null&&life.age===62){
      assert.equal(life.finances.gross,firstIncome);
      assert.equal(reload(life).pension.monthly*12,firstIncome);
      reached++;
    }
  }
}
assert.ok(reached>0,'真实入口缺少完整的弹性退休路径');
console.log('退休年龄、职业差异、居民养老、弹性选择、退休月额与存读档通过。跨年结算 '+reached+' 局。');
