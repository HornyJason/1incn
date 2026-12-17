(function(G){
  'use strict';
  function hash(seed,text){
    let value=seed;
    for(const letter of text)value=Math.imul(value^letter.codePointAt(0),16777619);
    return value>>>0;
  }
  function random(life,domain){
    const seed=hash(life.seed^Math.imul(life.age+1,0x9e3779b1),domain);
    return G.LifeEngine.R(seed);
  }
  const choice=(life,id)=>life.choices.find(event=>event.id===id);
  const fullName=person=>(person.sei||'')+person.name;
  function splitName(name){
    const split=Math.max(1,name.length-8);
    return {sei:name.slice(0,split),mei:name.slice(split)};
  }
  const isAdopted=life=>life.thread?.adopted||['adopted','historical'].includes(life.careStory?.kind);
  // 子女可一代代接着玩。普通开局仍受首页可选年份限制。
  const lastLinkedYear=9800;
  function cast(source){
    if(source.alive)return [];
    const roles=[];
    function add(id,kind,name,sex,difference,role,met,detail){
      const year=source.born.y-difference;
      if(year<1900||year>lastLinkedYear||!Number.isInteger(year)||!Number.isInteger(met)||met<0||met>source.age||met+difference>115||typeof name!=='string'||kind==='parent'&&difference<18||!['M','F'].includes(sex)||name.length<2||name.length>12)return;
      if(roles.some(row=>row.name===name)||name===G.CNEngine.nameOf(source))return;
      roles.push({id,kind,name,sex,difference,role,year,met,detail});
    }
    for(const key of ['mother','father']){
      const parent=source.fam[key];
      if(parent.unrecorded)continue;
      const role=(parent.parentSex?parent.parentSex==='F':key==='mother')?(isAdopted(source)?'养母':'母亲'):(isAdopted(source)?'养父':'父亲');
      add(key,'parent',fullName(parent),parent.parentSex||(key==='mother'?'F':'M'),parent.age0,role,0,(source.origin?.parentJobs?.[key]||parent.job.title)+' · 从你们成为一家人的那年开始');
    }
    for(const [index,child] of source.kids.entries()){
      if(child.birthAge>65)continue;
      add('child-'+index,'child',child.name,child.sex,-child.birthAge,child.sex==='F'?'女儿':'儿子',child.joinedAge??child.birthAge,
        child.interest?'小时候喜欢'+child.interest:'从长大的地方出发');
    }
    for(const [index,sibling] of source.fam.siblings.entries()){
      add('sibling-'+index,'sibling',fullName(sibling),sibling.sex,sibling.age,sibling.sex==='F'?'姐姐':'哥哥',0,'在同一个家，早几年长大');
    }
    const neighbor=choice(source,'homeKey');
    if(neighbor)add('zhou-402','aunt','周姨','F',27,'老邻居',neighbor.age,'回到开门那天，翻看便条的背面');
    const breakfast=choice(source,'homeBreakfast');
    if(breakfast)add('breakfast-kid','cook','阿诚','M',1,'早餐铺的孩子',breakfast.age,'从小学门口那家店开始');
    for(const partner of [source.spouse,source.partner,...source.friends.filter(friend=>friend.role==='前任')]){
      if(!partner)continue;
      const met=partner.sinceAge??partner.marriedAge??Number(partner.id?.match(/^ex-(\d+)-/)?.[1]||partner.lastContactAge);
      if(met<16||met>source.age)continue;
      add('partner-'+roles.length,'partner',partner.name,partner.sex,partner.ageDiff||0,partner.role==='前任'?'前任':'伴侣',met,'还记得第一次约会吗？');
    }
    for(const friend of source.friends.filter(person=>['desk','school','friend'].includes(person.id))){
      const met=G.CNSociety.firstSeen(friend);
      if(met<=source.age)add(friend.id,'friend',friend.name,friend.sex,friend.ageDiff,friend.role,met,'回到你们相识的那年');
    }
    for(const role of roles){
      const index=Number(role.id.split('-')[1]);
      const person=role.kind==='parent'?source.fam[role.id]:role.kind==='child'?source.kids[index]:
        role.kind==='sibling'?source.fam.siblings[index]:source.friends.find(p=>p.name===role.name);
      const current=source.year-role.year;
      // 已故的人只回到两段人生交会的那年。
      role.rewind=person?.alive===false||current>=115;
      role.age=role.rewind?role.met+role.difference:current;
      role.at=role.year+role.age;
    }
    return roles.filter(r=>r.age>=0&&r.age<115);
  }

  function originNote(source,role){
    const related=source.choices.filter(event=>{
      if(role.kind==='aunt')return event.id.startsWith('homeKey');
      if(role.kind==='cook')return event.id.startsWith('homeBreakfast');
      if(role.kind==='child')return event.id.includes(source.kids[Number(role.id.split('-')[1])].id);
      if(role.kind==='parent')return /^(village|homeParentVisit|festival|parentCare)/.test(event.id);
      if(role.kind==='partner')return event.age===role.met&&/^(relationship|sameConfession|proposal)/.test(event.id);
      return event.age>=role.met&&event.age<=role.met+8&&/^(schoolLife|zhongkao|interest|youth)/.test(event.id);
    });
    const moment=related[0];
    const event=source.log[moment?.logIndex]||source.log.find(row=>row.age>=role.met&&row.t.includes(role.name)&&row.tone!=='bad');
    if(!event)return null;
    if(!Number.isInteger(event.year))return null;
    return {year:event.year,text:event.t.slice(0,800)};
  }

  // Only carry the closing figures. Copying the whole parent save would grow
  // every generation and let the child spend the inheritance before settlement.
  function closingEstate(source,index){
    const kids=source.kids.filter((k,i)=>i===index||k.alive!==false);
    const houses=source.properties||[];
    const value=houses.reduce((n,p)=>n+p.value,0);
    const fees=houses.reduce((n,p)=>n+p.value-Math.round(p.value*.98),0);
    const loans=houses.reduce((n,p)=>n+(p.loan?.balance||0),0);
    const debt=loans+(source.legacyMortgage?.balance||0)+(source.studentDebt||0)+
      (source.housingShortfall||0)+(source.wallet?.otherDebt||0)+(source.divisionDue||0);
    return {cash:Math.round(source.savings+G.CNWealth.reserve(source)),
      investments:Math.round((source.investments||[]).reduce((n,p)=>n+p.value,0)),
      homes:houses.length,value:Math.round(value),fees:Math.round(fees),debt:Math.round(debt),
      heirs:kids.length,order:kids.indexOf(source.kids[index]),previous:0};
  }
  // 上一局已经发生的事不再掷一次骰子。已开玩的旧档保留自己的时间线。
  function parentSchedule(l,key,year=l.year){
    const v=l.thread?.legacy;
    if(!v?.endYear)return null;
    if(key===(l.thread.sourceSex==='M'?'father':'mother'))return year>=v.endYear;
    return v.otherAlive&&year<=v.endYear?false:null;
  }
  function division(v){
    const total=Math.max(0,v.cash+v.investments+v.value-v.fees-v.debt);
    const share=Math.floor(total/v.heirs)+Number(v.order<total%v.heirs);
    return {total,share,credit:Math.max(0,share-v.previous)};
  }
  function validLegacy(v,age){
    const int=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
    return !!v&&int(v.cash,-1e12,1e12)&&int(v.investments,0,1e12)&&int(v.value,0,1e12)&&
      int(v.homes,0,5)&&int(v.fees,0,v.value)&&int(v.debt,0,1e12)&&int(v.heirs,1,20)&&
      int(v.order,0,v.heirs-1)&&int(v.previous,0,1e12)&&division(v).total<=1e12&&
      (v.settledAge===undefined||int(v.settledAge,0,age));
  }
  function restoreLegacy(l,source){
    const link=l.thread;
    if(!l.alive||link?.kind!=='child'||link.legacy||!source||source.alive||
       source.seed!==link.sourceSeed||source.born.y!==link.sourceYear||G.CNEngine.nameOf(source)!==link.source)return false;
    const index=Number(link.contactId.match(/^child-(\d+)$/)?.[1]),child=source.kids[index];
    if(!child||child.name!==G.CNEngine.nameOf(l)||child.sex!==l.sex||source.born.y+child.birthAge!==l.born.y)return false;
    const v=closingEstate(source,index),estate=l.fam.estate;
    // 旧存档不保留逐年的账本，按旧分配时的人数还原金额，避免再发一遍。
    for(const row of l.log){
      if(row.c!=='family')continue;
      const cash=row.t.startsWith('父母留下的存款按家人商定的份额分配');
      const house=row.t.startsWith('老家的房子已经无人居住。家人商量后卖掉房子');
      if(!cash&&!house)continue;
      const count=1+l.fam.siblings.filter(p=>p.alive!==false||p.deathAge>p.age+row.age).length;
      const estimated=Math.round((cash?estate.cash:estate.homeValue*.98)/count);
      const match=row.t.match(/([0-9,.]+)(万?)元。$/);
      if(!match)return false;
      v.previous+=row.t.endsWith(G.CNEngine.money(estimated)+'。')?estimated:
        Math.round(Number(match[1].replaceAll(',',''))*(match[2]?10000:1));
    }
    if(!validLegacy(v,l.age))return false;
    link.legacy=v;
    return true;
  }
  function start(source,id,nonce=0){
    const role=cast(source).find(row=>row.id===id);
    if(!role)throw Error('找不到这段人生。');
    const engine=G.CNEngine;
    const place=source.trail.findLast(point=>point.age<=role.met)||source.trail[0];
    const name=engine.nameOf(source);
    const seed=hash(source.seed^nonce,'next:'+id+role.name);
    const life=engine.createLife({seed,sex:role.sex,pref:place.pref,city:place.city,
      villageCode:source.birthVillage?.code,townCode:place.town?.code||source.birthTown?.code,
      date:role.year+'-06-15T12:00:00+08:00',settlement:place.rural?'rural':place.town?'town':'urban',linked:true});
    const oldIncome=life.fam.parentHH;
    const identity=role.kind==='aunt'?'周桂兰':role.kind==='cook'?'陈诚':role.name;
    life.name=splitName(identity);
    life.fam.father.sei=life.name.sei;
    for(const sibling of life.fam.siblings)sibling.sei=life.name.sei;
    const sharedAge=Math.max(0,role.difference+role.met);
    life.thread={kind:role.kind,role:role.role,contactId:role.id,source:name,sourceSex:source.sex,sourceYear:source.born.y,
      sharedAge,origin:originNote(source,role),sourceSeed:source.seed};
    if(role.kind==='child'){
      const child=source.kids[Number(id.split('-')[1])];
      const parent=life.fam[source.sex==='M'?'father':'mother'];
      const before=source.jobHist.findLast(job=>job.age<=role.met);
      Object.assign(parent,{sei:source.name.sei,name:source.name.mei,age0:child.birthAge,job:{title:before?.title||'自由职业者'}});
      const spouse=child.otherParent===undefined?(source.spouse?.marriedAge<=role.met?source.spouse:null):child.otherParent;
      if(spouse&&spouse.name.length>=2){
        const other=life.fam[source.sex==='M'?'mother':'father'];
        const identity=splitName(spouse.name);
        const age=child.birthAge+(spouse.ageDiff||0);
        if(age>=14&&age<=65)Object.assign(other,{sei:identity.sei,name:identity.mei,age0:age,parentSex:spouse.sex,job:{title:spouse.job?.title||'职员'}});
      }
      life.fam.siblings=source.kids.filter(older=>older.birthAge<child.birthAge&&child.birthAge-older.birthAge<=30&&
        (older.joinedAge??older.birthAge)<=role.met&&older.name.length>=2).map(older=>{
        const identity=splitName(older.name);
        return {sei:identity.sei,name:identity.mei,age:child.birthAge-older.birthAge,sex:older.sex,alive:true,atHome:child.birthAge-older.birthAge<18};
      });
      const income=(before?.income||0)+(spouse?.income||0);
      if(child.otherParent===null){
        const other=life.fam[source.sex==='M'?'mother':'father'];
        Object.assign(other,{alive:false,unrecorded:true,sei:'',name:'未登记',deathAge:other.age0});
      }
      if(income>0)life.fam.parentHH=Math.round(income*.9*(child.otherParent===null?2:1));
      if(child.adopted){
        life.thread.adopted=true;
        if(role.year>=2021)life.careStory={kind:'adopted'};
      }
      life.thread.legacy=closingEstate(source,Number(id.split('-')[1]));
      life.thread.legacy.endYear=source.year;
      if(spouse&&source.spouse?.name===spouse.name&&source.spouse.alive!==false)life.thread.legacy.otherAlive=true;
      life.thread.hobby=child.interest||'';
      life.thread.sharedAge=Math.max(7,sharedAge);
      life.log[1].t=(child.adopted?'小时候，'+name+'把你接回家。':name+'给你起名叫'+role.name+'。')+'那年，家在'+place.city+'。';
    }
    if(role.kind==='sibling'){
      life.fam.siblings=[];
      life.fam.home=source.fam.birthHome||source.fam.home;
      life.fam.parentHH=source.origin.familyIncome||source.fam.parentHH;
      life.log[1].t='你在'+life.fam.home+'长大。几年后，这里还会多一个孩子。';
      for(const key of ['father','mother']){
        const parent=source.fam[key];
        Object.assign(life.fam[key],{sei:parent.sei,name:parent.name,job:{title:source.origin.parentJobs?.[key]||parent.job.title},age0:Math.max(14,parent.age0-role.difference)});
      }
    }
    if(role.kind==='parent'){
      const other=source.fam[id==='mother'?'father':'mother'];
      const household=source.origin.familyIncome||source.fam.parentHH;
      const income=Math.round(household*.55);
      life.age=sharedAge;
      life.year=source.born.y;
      life.eduDone='高中';
      life.flags.livesWithParents=false;
      G.CNCareer.hire(life,{title:source.origin.parentJobs?.[id]||source.fam[id].job.title,kind:'skilled',income});
      life.spouse={name:fullName(other),sex:other.parentSex||(id==='mother'?'M':'F'),ageDiff:other.age0-life.age,alive:true,
        marriedAge:Math.max(18,life.age-Math.max(1,...source.fam.siblings.map(person=>person.age))-1),income:Math.round(household*.45)};
      life.savings=Math.round(household*.28);
      life.peak={income:life.income,savings:life.savings};
      for(const sibling of source.fam.siblings){
        if(life.age-sibling.age>=18)life.kids.push({name:fullName(sibling),sex:sibling.sex,birthAge:life.age-sibling.age,alive:true});
      }
      life.kids.push({name,sex:source.sex,birthAge:life.age,alive:true,...(isAdopted(source)?{adopted:true,joinedAge:life.age}:{})});
      for(const child of life.kids)child.otherParent={name:life.spouse.name,sex:life.spouse.sex,ageDiff:life.spouse.ageDiff,income:life.spouse.income};
      G.CNFamily.normalize(life);
      life.kids.forEach((child,index)=>G.CNRaising.develop(life,child,index,life.age-child.birthAge));
      if(other.unrecorded){
        for(const child of life.kids)child.otherParent=null;
        life.spouse=null;
      }
      if(life.spouse)G.CNWealth.join(life,()=>{});
      life.flags.familyMilestoneAge=life.age;
      const years=Math.min(5,life.age-18);
      if(years>0){
        const earlier=life.age-years;
        life.log.push({age:earlier,year:life.born.y+earlier,c:'work',tone:'neutral',t:'那时你已经在做'+life.job.title+'。有个本子专记每月给家里的钱，扉页写着自己的名字。'});
        life.job.sinceAge=earlier;life.jobHist[0].age=earlier;
      }
      life.log.push({age:life.age,year:life.year,c:'family',tone:'good',t:'这一年，你'+(life.spouse?'和'+life.spouse.name:'')+'在'+life.city+(isAdopted(source)?'把'+name+'接回了家。':'迎来了'+name+'。')});
      life.snaps[life.age]={...life.snaps[0],age:life.age,savings:life.savings,netWorth:life.savings};
    }
    if(oldIncome&&life.fam.parentHH!==oldIncome)life.fam.estate.cash=Math.round(life.fam.estate.cash*life.fam.parentHH/oldIncome);
    life.origin.familyIncome=life.fam.parentHH;
    life.origin.parentJobs={father:life.fam.father.job.title,mother:life.fam.mother.job.title};
    if(life.age===0)G.CNHistory?.birth(life,append);
    else G.CNHistory?.year(life,append);
    delete life.album;G.CNBook?.capture(life);
    const linked=engine.hydrate(engine.serialize(life));
    if(role.kind==='parent')linked.started=true;
    return linked;
  }
  // 回填只对这个实例有效，读档、接手和普通自动游玩都走正常寿命规则。
  const filling=new WeakMap();
  const knownFamily=l=>filling.get(l)?.mate;
  function recordedYear(l,log){
    const past=filling.get(l);
    if(!past?.child||l.age<18)return;
    const {child:k,mate}=past,g=k.grandchild;
    if(mate&&l.year===(k.wedding?.year??g.year-1)&&!l.spouse){
      l.partner=null;l.romance={count:l.romance?.count||0};
      l.spouse={name:mate.name,sex:mate.sex,ageDiff:mate.ageDiff,alive:true,marriedAge:l.age};
      G.CNWealth.join(l,log);
      log(l,'family','这一年，你和'+mate.name+'结了婚。');
    }
    if(g&&l.year===g.year){
      l.kids.push({name:g.name,sex:g.sex,birthAge:l.age,alive:true});
      G.CNFamily.normalize(l);
      log(l,'family',g.name+'出生了。');
    }
    const house=k.provided?.house,car=k.provided?.car;
    if(house?.year===l.year&&house.amount>0&&l.properties.length<5){
      // 旧记录里婚礼当年给付的可能只是首付，不能一律变成全款房。
      const full=house.paidInFull??(house.year!==k.wedding?.year);
      if(full){
        const home={...G.CNEconomy.address(l),id:'home-'+(++l.assetSerial),size:'small',name:'普通两居',value:house.amount,
          purchasePrice:house.amount,purchaseYear:l.year,use:l.house?'vacant':'self',loan:null};
        l.properties.push(home);G.CNAssets.sync(l);l.done.housing=true;
        if(home.use==='self')l.flags.livesWithParents=false;
        log(l,'family','家里帮你买的两居室交房了。');
      }else{
        l.savings+=house.amount;
        log(l,'family','家里给你转来 '+G.CNEngine.money(house.amount)+'，留着付首付。');
      }
    }
    if(car?.year===l.year&&car.amount>0&&!l.car){
      const model=G.CNPrices.cars(l).find(c=>c.id===(car.year===k.wedding?.year?'used':'compact'));
      if(model){
        l.car={...model,paint:'ivory',value:car.amount,purchasePrice:car.amount,purchaseYear:l.year};
        log(l,'family','家里帮你买了辆'+model.name+'。');
      }
    }
  }
  function childHistory(l,k,age){
    const e=G.CNEngine,step=k.nextStep;
    e.runAuto(l,Math.min(17,age));
    if(k.interest&&!l.hobbies.includes(k.interest))l.hobbies.push(k.interest);
    for(const key of ['know','social'])if(Number.isFinite(k[key]))l.stats[key]=k[key];
    if(!step||age<18)return;
    l.done.further=true;
    e.runAuto(l,18);
    const [subject,trade,job]=G.CNFamily.childPath(step);
    const study=step.route==='study',training=step.route==='apprentice',college=step.tier==='专科';
    l.job=null;l.income=0;delete l.flags.earlyWork;
    l.employment={pending:null,search:null,history:[]};
    l.eduDone=k.schoolTrack==='中职'?'中职':'高中';
    l.edu={stage:'work',label:'准备工作',admission:{phase:'done',route:k.schoolTrack==='中职'?'voc':'hs'}};
    if(study){
      l.flags.degree=college?'大专':'本科';
      l.flags.gradAge=step.delayed?23:22;
      l.done.major=true;l.done.postgrad=!!step.completed;
      Object.assign(l.edu,{stage:college?'college':'univ',major:subject,school:step.school||'大学',tier:step.tier,
        label:l.flags.degree+'在读',funding:{startAge:18,yearsWorked:0}});
      append(l,'school','你被'+l.edu.school+'录取，学的是'+subject+'。');
      if(!step.completed)return;
      e.runAuto(l,l.flags.gradAge-1);
      // 上一局已记录毕业，最后一年不能再随机判定肄业。
      l.edu.funding.delayed=true;
      e.runAuto(l,l.flags.gradAge);
    }else if(training){
      G.CNCareer.hire(l,{title:trade+'学徒',kind:'skilled',income:Math.round(G.CNEconomy.profile(l).wage*.55)});
      if(!step.completed)return;
      e.runAuto(l,20);
    }
    if(k.pref&&k.city)G.CNCareer.relocate(l,k.pref,k.city);
    G.CNCareer.hire(l,{title:job,kind:study?'college':'skilled',income:Math.round(G.CNEconomy.profile(l).wage*(study?1:.8))});
    append(l,'work','你在'+l.city+'做起了'+job+'。');
  }
  function continueAt(source,id,nonce=0){
    const role=cast(source).find(row=>row.id===id);
    if(!role)throw Error('找不到这段人生。');
    const l=start(source,id,nonce),e=G.CNEngine;
    const child=role.kind==='child'?source.kids[Number(id.split('-')[1])]:null;
    const mate=child&&G.CNRaising.childPartner(source,child);
    const grandchild=child?.grandchild;
    const knownChild=child&&{...child,grandchild:grandchild&&{...grandchild,year:source.born.y+grandchild.birthAge}};
    l.started=true;
    filling.set(l,{child:knownChild,mate:mate&&{...mate,ageDiff:mate.age-(source.year-l.born.y)}});
    try{
      if(child)childHistory(l,child,role.age);
      e.runAuto(l,role.age);
    }finally{filling.delete(l);}
    if(!l.alive||l.year!==role.at)throw Error('没能接上这一年，请重新选择角色。');
    if(!role.rewind){
      if(l.spouse?.name===l.thread.source){G.CNWealth.leave(l,true,append);l.spouse=null;}
      if(l.partner?.name===l.thread.source)l.partner=null;
      for(const p of l.friends)if(p.name===l.thread.source){p.alive=false;p.deathAge=source.age;}
      if(role.kind==='parent'){
        const child=l.kids.find(p=>p.name===l.thread.source);
        if(child){child.alive=false;child.deathAge=source.age;}
      }
    }
    l.thread.handoff=l.age;
    append(l,'family',l.year+' 年，你是'+e.nameOf(l)+'，今年 '+l.age+' 岁。'+(role.rewind?'这一年，你和'+l.thread.source+'的故事刚开始。':l.thread.source+'在这一年离世。'));
    G.CNBook?.capture(l);
    return e.hydrate(e.serialize(l));
  }
  function append(life,category,text,tone='neutral'){
    life.log.push({age:life.age,year:life.year,c:category,tone,t:text});
  }
  function contact(life,role){
    const link=life.thread;
    return G.CNSociety.addContact(life,'other-life',role,{sex:link.sourceSex,name:link.source,ageDiff:life.born.y-link.sourceYear});
  }
  function year(life,log){
    recordedYear(life,log);
    const link=life.thread;
    if(link&&life.age===link.sharedAge){
      if(link.kind==='sibling')contact(life,link.sourceSex==='F'?'妹妹':'弟弟');
      if(link.kind==='cook')contact(life,'店里的老客人');
      if(link.kind==='aunt')contact(life,'以前住在对门的孩子');
      if(link.kind==='partner')contact(life,'旧相识');
      if(link.kind==='friend'){
        const friend=life.friends.find(person=>person.id===link.contactId);
        if(friend)Object.assign(friend,{name:link.source,sex:link.sourceSex,ageDiff:life.born.y-link.sourceYear});
        else contact(life,link.role);
      }
    }
    if(link?.origin?.year===life.year&&link.origin.year!==life.born.y+link.sharedAge){
      log(life,'story','另一段人生里，'+link.source+'记得这一年。'+link.origin.text);
    }
    const moment=choice(life,'sharedMeeting');
    if(moment&&life.age===moment.age+3&&!(link?.kind==='parent'&&life.kids.some(person=>person.name===link.source&&person.alive===false))){
      const text=continuations[link?.kind]?.[moment.option];
      if(text&&(!life.friends.find(friend=>friend.id==='other-life'&&friend.alive===false))){
        log(life,'story',text.replaceAll('某某',link.source));
      }
    }
    const helped=choice(life,'lampWednesday');
    if(helped&&life.age===helped.age+1){
      const ending=helped.option===0?'小满给书包缝了个歪歪扭扭的兜。你问装什么，她说：“钥匙啊。”':
        helped.option===1?'小满在晚托班交了个朋友。放学回家，你常听见两个人一块儿跺脚。':
        '小满谢幕时翻开衣襟，给台下看那个专门装零食的暗兜。';
      log(life,'story',ending);
    }
  }
  const continuations={
    parent:['某某原来一到下班就搬个板凳坐在门口。这回你回家早，正好赶上一起搬板凳。','某某开始认字。门后那张旧班表上，最先认出来的是你们俩的名字。','那几年替你照看孩子的人在路上认出了某某。小家伙躲到你身后，偷偷朝人家笑。','某某学会叫人了。叫你的时候倒不急，隔老远先伸出两只手。'],
    sibling:['某某在你的旧书上画满了小人。你在最后一页添了只猫。','大人把小床挪进了另一间房。某某还是爱抱着枕头来找你。'],
    friend:['你们把共用的那本书翻散了架。某某拿针线从书脊穿过去，又能看了。','上次同学聚会，某某才知道你当年为什么没来。'],
    aunt:['某某的妈妈一直留着你们俩手写的班表。星期三那一格，改了又改。','某某来拿练习册。你把剩下的一块花布塞进书包，刚够缝个口袋。'],
    child:['当年报名的那张纸让你翻了出来。签名那一格的字，大得快挤到边框外面。','某某收拾柜子，翻出那张没交的报名单。背面还留着一盘没下完的五子棋。'],
    cook:['店里又添了两张桌子。最靠里的位子，桌面上还刻着你和某某的名字。','你把那张菜单寄给了某某。老客人爱点的几样，价钱都写在背面。']
  };
  function meeting(life,{dec,opt}){
    const link=life.thread;
    const name=link.source;
    const make=(title,text,options)=>{
      const memory=link.origin?.year===life.year?' '+name+'记得的那天是这样的：“'+link.origin.text+'”':'';
      return [dec(life,'sharedMeeting',title,text+memory,options)];
    };
    if(link.kind==='parent'){
      const childcare=G.CNRaising.careDecision(life,{dec,opt});
      if(childcare){
        const decision=childcare[0];
        decision.id='sharedMeeting';
        decision.title='你们把'+name+'带回了家';
        decision.text='你做'+(life.job?.title||'零工')+'。'+(life.spouse?life.spouse.name+'把班表摊在饭桌上。“下礼拜开始，咱们谁能腾出手？”':'下星期就得回去上班。你把班表摊在饭桌上，白天总得有人照顾'+name+'。');
        return childcare;
      }
      return make('晚上谁先回家','今天轮到你和家里人商量，能不能把接下来几个月的班次换一换。',[
        opt('换到白班，晚上我回来带','少拿两个月的补贴，空出晚上',()=>{
          life.savings-=G.CNPrices.cost(life,1200);life.stats.happy+=4;
          return '你把排班表贴在门后，在自己名字旁边画了个小月亮。这个月开始，少拿两笔共 '+G.CNEngine.money(G.CNPrices.cost(life,1200))+'的补贴。';
        }),
        opt('接下晚班，请家里搭把手','多挣 '+G.CNEngine.money(G.CNPrices.cost(life,2400))+'，健康 −3',()=>{
          life.savings+=G.CNPrices.cost(life,2400);life.stats.health-=3;
          return '晚上回家，你先在门口把钥匙分开，免得开门时哗啦一响吵醒了'+name+'。';
        })]);
    }
    if(link.kind==='aunt'){
      return make('门外的孩子又跺了一脚','你刚给'+name+'腾出半张桌子，厂里就来催你回去上晚班。一个月多 '+G.CNEngine.money(G.CNPrices.cost(life,600))+'，家里的孩子也得有人接。',[
        opt('跟对门商量，错开晚班接孩子','这一年多挣 '+G.CNEngine.money(G.CNPrices.cost(life,7200))+'，健康 −3',()=>{
          life.savings+=G.CNPrices.cost(life,7200);life.stats.health-=3;
          return '你翻过练习册里那张便条，写下自己的班次。隔天，背面多了一句：“孩子我接。你饭盒落我家了。”';
        }),
        opt('留在家里接改衣服的活','拿到第一笔工钱，学会改衣',()=>{
          const pay=G.CNPrices.cost(life,208);life.savings+=pay;
          if(!life.hobbies.includes('裁剪'))life.hobbies.push('裁剪');
          return '五十二条裤子都改完了。你在便条背面写：“收了 '+G.CNEngine.money(pay)+'。答应俩孩子的冰棍，明天买。”';
        })]);
    }
    if(link.kind==='partner'){
      const old=life.friends.find(friend=>friend.id==='other-life'&&friend.alive);
      const canDate=old&&life.age>=18&&life.year>=link.sourceYear+18&&!life.partner&&!life.spouse&&!life.romance?.candidate;
      return make('那天你其实早到了半小时',name+'在街口等你。上一段人生里，你们曾经在一起。今天还有一班末班车，过了点就得走回去。',[
        opt(canDate?'留下吃晚饭，问要不要和我交往':'坐下来聊一会儿',canDate?'开始交往':'把近况说给老朋友听',()=>{
          if(canDate)G.CNSociety.beginRelationship(life,{...old,contactId:old.id});
          life.stats.happy+=3;
          return canDate?'两个人走了五站路。到家前，'+name+'问：“下次见面算第二次约会了吧？”':'饭馆打烊时，你们才把这些年搬过几次家的事讲完。';
        }),
        opt('在路边招手告别，去赶车','各自回家',()=>{life.stats.health+=2;return '坐在靠窗的位置，你看见'+name+'也上了一辆车，正往相反的方向开。';})]);
    }
    const stories={
      child:['今天轮到你自己选',name+'在你的书包里放了一张课外班的报名单。'+(link.hobby?'以前你最喜欢'+link.hobby+'。':''),'想学'+(link.hobby||'画画')+'，自己挑一次','先跟同学出去玩','报名那天你自己写了名字，最后一笔拐出格子。','你把报名单翻过来，跟同学画了一盘五子棋。'],
      cook:['这碗别放葱',name+'还没开口，你就伸手拦住了那把葱。门口又来了一拨人。','留下帮忙，和老客人记菜单','抱上作业本，去隔壁写作业','你把每张桌子都编了个号。放学回来，柜台里给你留了碗热的。','你把菜单抄进了作业本。最后一行写着“不要葱”。'],
      sibling:['家里添了个小的','大人把'+name+'抱进屋。你的旧衣服、摇铃、小床都给翻了出来。','抱着旧书，给小的讲个故事','把床边那块地方留给自己','你刚念完第一页，床上的小手就抓住了书角。','你在两张床中间拉起一条床单，自己睡靠窗那边。'],
      friend:['还差半本书',name+'手里恰好有你缺的上册。放学的铃响了，你们两个人回家得往两个方向走。','约好每周一起看','赶着回家，改天再说','你们商量好，一人先看一章，在书里夹张纸条给另一个人。','你站在车上招招手。到了下一站，你才想起还没说哪天换书。']
    };
    if(link.kind==='sibling'&&life.age<5)stories.sibling=['小床边多了个人','大人把'+name+'抱到你面前。你伸出一根指头，小手紧紧攥住不放。','把拨浪鼓摇给小的听','抱着自己的枕头找大人','这边一响，那边就转过头来。你换了个方向，又摇了摇。','大人挪了挪身子，床上还给你留着老地方。'];
    const [title,text,first,last,result,other]=stories[link.kind];
    return make(title,text,[
      opt(first,'知识 +4',()=>{
        life.stats.know+=4;
        const hobby=link.kind==='child'?link.hobby||'画画':link.kind==='cook'?'做饭':null;
        if(hobby&&!life.hobbies.includes(hobby))life.hobbies.push(hobby);
        return result;
      }),
      opt(last,'心情 +4',()=>{life.stats.happy+=4;return other;})]);
  }
  function decisions(life,kit){
    const link=life.thread;
    if(link&&!life.done.sharedMeeting&&life.age>=link.sharedAge&&life.age<=link.sharedAge+2&&life.flags.familyCrisisAge!==life.age){
      return meeting(life,kit);
    }
    if(!life.flags.lamp||life.flags.familyCrisisAge===life.age||life.choices.some(event=>event.age===life.age))return null;
    return lamp(life,kit);
  }
  function lamp(life,{dec,opt}){
    const pick=(id,title,text,options)=>[dec(life,id,title,text,options)];
    if(!life.done.homeKey&&life.age>=7&&life.age<=10){
      const begin=sewing=>{
        G.CNSociety.addContact(life,'zhou-402','老邻居',{sex:'F',name:'周姨',ageDiff:27});
        life.hobbies.push(sewing?'裁剪':'讲故事');
        life.stats.know+=4;
        return sewing?'周姨把缝纫机停下来，给你腾出半张桌子。你挑了块花布，学着缝口袋。':'收音机里又说到“且听下回分解”。你接着往下编，讲那只猴儿偷了桃，怎么又当上了县长。';
      };
      return pick('homeKey','楼道里的灯灭了','你把书包垫在屁股底下，趴在楼梯上写作业。刚写完一个“答”字，四楼黑了。对门 402 的周姨开了门。',[
        opt('进屋看看她在缝什么','学缝口袋',()=>begin(true)),
        opt('坐到她的收音机旁边','听评书',()=>begin(false))]);
    }
    const first=choice(life,'homeKey');
    if(!first)return null;
    const sewing=first.option===0;
    if(!life.done.lampSchool&&life.age===14){
      return pick('lampSchool','两个老师都约了周三','校庆排戏，语文老师请你'+(sewing?'改戏服':'配旁白')+'。数学老师也叫你放学后去办公室，想把上次那几道题再讲一遍。',[
        opt('去排练厅','认识剧团里的人，社交 +5',()=>{life.stats.social+=5;return sewing?'你给八个“土匪”改过裤腰。散场时，老师把你介绍给了剧团的裁缝。':'你在幕后配了三个角色。录音带转到头，观众还在等最后一句。';}),
        opt('带错题本去办公室','知识 +10',()=>{life.stats.know+=10;return '你把同一道题做了三遍。最后一次，轮到你给同桌讲。';})]);
    }
    if(life.done.lampWednesday||life.age<32||life.age>Math.max(38,(choice(life,'homeKeyAgain')?.age||0)+5)||!life.done.homeKeyAgain)return null;
    const stage=choice(life,'lampSchool')?.option===0;
    const options=[
      opt('每周三让小满过来写作业','占 1 个空档',()=>{
        G.CNEngine.useTime(life,'照看小满');life.stats.happy+=4;
        return '你把饭桌旁的灯拧亮。小满把书包放在地上，先问这桌子能不能用橡皮擦。';
      }),
      opt('帮她问问晚托班，按原计划出门',stage?'排练报酬 '+G.CNEngine.money(G.CNPrices.cost(life,1200))+'':'去夜校听课，知识 +6',()=>{
        if(stage)life.savings+=G.CNPrices.cost(life,1200);
        else life.stats.know+=6;
        return stage?'十场排练结束，你领了 '+G.CNEngine.money(G.CNPrices.cost(life,1200))+'。谢幕时，小满在观众席上朝你挥手。':'你把课听完。回家时，小满和晚托班的同学刚走到楼下。';
      })];
    if(stage)options.push(opt('问团长能不能带个小演员','改带儿童组，十场共 '+G.CNEngine.money(G.CNPrices.cost(life,600))+'，占 1 个空档',()=>{
      G.CNEngine.useTime(life,'带儿童组');life.savings+=G.CNPrices.cost(life,600);life.stats.social+=4;
      return '团长答应了。小满挑了个能带零食上台的角色。';
    }));
    const available=G.CNEngine.freeTime(life)?options:[options[1]];
    if(available.length<2)return null;
    return pick('lampWednesday','门外有人跺了一脚','邻居家的小满抱着书包站在门口。她妈妈刚接了晚班，问你能不能每周三带她两个钟头。那天晚上你已经约好去'+(stage?'剧团排练。':'夜校听课。'),available);
  }
  function referrals(life,home){
    if(choice(life,'lampSchool')?.option!==0||life.age>36||life.rural||life.town||home.city!==life.birthCity)return [];
    const sewing=choice(life,'homeKey')?.option===0;
    return [{title:sewing?'剧团服装助理':'剧场音响助理',kind:'skilled',coefficient:1.22,source:'校庆时认识的老师推荐',age:14,scope:'local',home:G.CNEconomy.address(life)}];
  }
  function valid(life){
    const link=life.thread;
    if(!link)return link==null;
    if(link.legacy!==undefined&&(link.kind!=='child'||!validLegacy(link.legacy,life.age)))return false;
    const end=link.legacy?.endYear;
    if(end!=null&&(!Number.isInteger(end)||end<life.born.y||end>link.sourceYear+115))return false;
    if(link.legacy?.otherAlive!=null&&link.legacy.otherAlive!==true)return false;
    const text=value=>typeof value==='string'&&value.length<=80;
    return ['parent','child','sibling','friend','aunt','cook','partner'].includes(link.kind)
      &&(link.adopted==null||link.kind==='child'&&link.adopted===true)&&text(link.role)&&text(link.source)&&text(link.contactId)&&(!link.hobby||text(link.hobby))
      &&['M','F'].includes(link.sourceSex)&&Number.isInteger(link.sharedAge)&&link.sharedAge>=0&&link.sharedAge<=115
      &&Number.isInteger(link.sourceYear)&&Math.abs(link.sourceYear-life.born.y)<=65
      &&(!link.origin||Number.isInteger(link.origin.year)&&typeof link.origin.text==='string'&&link.origin.text.length<=3000);
  }
  function optional(decision){
    if(decision?.ambient===true)return true;
    return !!decision&&!decision.acknowledge&&!decision.letter&&!decision.presentation&&
      /^(toddlerMoment|preschoolPlay|schoolLife|lifeScene|lifeExtra|ruralMarket|campusSocial|schoolLetter)/.test(decision.id)&&
      decision.options.length<=3&&!decision.options.some(option=>/元|借款|退学|失去|分手/.test(option.hint));
  }
  function pass(life,decision){
    if(!optional(decision)||life.done[decision.id])return false;
    life.flags.quietAge=life.age;
    life.done[decision.id]=true;
    return true;
  }
  G.CNThreads={random,cast,start,continueAt,knownFamily,catchingUp:l=>filling.has(l),lastLinkedYear,division,parentSchedule,restoreLegacy,year,decisions,referrals,valid,optional,pass};
})(typeof window!=='undefined'?window:globalThis);
