/* 身边的人与家庭后事。名字、关系与生死随存档保留。 */
(function(G){
  const draw=(l,salt)=>G.CNQueer.draw(l.seed,salt),full=(l,sex,salt)=>{const D=G.CN_DATA;return D.surnames[Math.floor(draw(l,salt)*D.surnames.length)]+D.given[sex][Math.floor(draw(l,salt+1)*D.given[sex].length)];};
  function hometown(l,p){
    const regions=G.CN_DATA.provinces;
    const saved=p.hometown;
    if(saved&&typeof saved.rural==='boolean'&&regions.some(r=>r.name===saved.pref&&r.cities.includes(saved.city)))return saved;
    const metAt=p.sinceAge??p.marriedAge??l.age;
    const met=metAt===l.age?l:l.trail?.filter(x=>x.age<=metAt).at(-1)||l;
    const salt=0x290637+metAt*97+Array.from(p.name||'').reduce((sum,c)=>sum+c.codePointAt(0),0);
    const choice=draw(l,salt);
    let region=regions.find(r=>r.name===met.pref)||regions[0],city=met.city;
    if(p.confession){
      region=regions.find(r=>r.name===l.birthPref)||region;city=l.birthCity;
    }else if(choice>.55){
      if(choice>.76){
        const others=regions.filter(r=>r!==region);
        let n=draw(l,salt+1)*others.reduce((sum,r)=>sum+r.population,0);
        region=others.find(r=>(n-=r.population)<0)||others.at(-1);
      }
      city=region.cities[Math.floor(draw(l,salt+2)*region.cities.length)];
    }
    if(!region.cities.includes(city))city=region.cities[0];
    const villages=G.CNVillages?.byCity[city];
    const rural=draw(l,salt+3)<region.ruralShare&&(!G.CNVillages||!!villages?.length);
    const village=rural&&villages?.[Math.floor(draw(l,salt+4)*villages.length)];
    p.hometown={pref:region.name,city,rural};
    if(village){p.hometown.villageCode=village.code;p.hometown.county=village.county;}
    return p.hometown;
  }
  function hometownLabel(h){
    const place=G.CNEngine.place(h.pref,h.city);
    if(!h.rural)return place+'城区';
    const village=h.villageCode&&G.CNVillages?.byCity[h.city]?.find(v=>v.code===h.villageCode);
    return village?place+(village.county===h.city+'市'?'':village.county)+village.town+village.village:place+'附近乡镇';
  }
  function normalize(l){
    if(!l.friends?.length)l.friends=[['desk','小学同桌',0],['school','初中同学',1],['friend','青年朋友',2]].map(([id,role,i])=>{const sex=draw(l,731+i)<.5?'M':'F';return {id,role,sex,name:full(l,sex,741+i*3),ageDiff:i===2?1:0,alive:true,lastContactAge:-1};});
    for(const p of [l.fam.father,l.fam.mother])if(p.health==null)p.health=75;
    for(const p of l.fam.siblings){if(p.alive==null)p.alive=true;if(p.atHome==null)p.atHome=l.age+p.age<30;}
    if(!l.fam.estate)l.fam.estate={cash:Math.round(l.fam.parentHH*(.6+draw(l,821))),homeValue:l.fam.home.includes('租')?0:Math.round(G.CNEconomy.profile(G.CNEconomy.birthAddress(l)).homePrice*.8),cashSettled:false,homeSettled:false};
    if(l.partner&&!Number.isInteger(l.partner.sinceAge))l.partner.sinceAge=Math.max(0,l.age-1);
    if(l.spouse&&!Number.isInteger(l.spouse.marriedAge))l.spouse.marriedAge=Math.max(0,l.age-2);
    for(const p of [l.romance?.candidate,l.partner,l.spouse])if(p)hometown(l,p);
    l.fam.funeral=l.fam.funeral||[];return l;
  }
  function friend(l,id='desk'){normalize(l);return l.friends.find(p=>p.id===id)||l.friends[0];}
  const firstSeen=p=>p.id==='desk'?6:p.id==='school'?12:p.id==='friend'?17:0;
  function personLabel(p,l){
    const role=p.role==='老同学'?'初中同学':p.role==='朋友'?'青年朋友':p.role;
    if(p.id==='friend'&&p.role!=='前任'&&l&&(l.edu.stage==='hs'||l.edu.highSchool||l.log.some(e=>/高中录取/.test(e.t))))return p.name+'（高中同学）';
    return p.name+'（'+role+'）';
  }
  function addContact(l,id,role,person=null){
    const old=l.friends.find(f=>f.id===id);
    if(old)return old;
    if(l.friends.length>=30)return null;
    const salt=Array.from(id).reduce((n,ch)=>Math.imul(n,31)+ch.codePointAt(0),l.age);
    const sex=person?.sex||(draw(l,salt)<.5?'M':'F');
    const entry={id,role,sex,name:person?.name||full(l,sex,salt+1),ageDiff:person?.ageDiff||0,alive:true,lastContactAge:l.age};
    l.friends.push(entry);return entry;
  }
  function linkedContact(l,p){
    if(!p)return;
    return l.friends.find(f=>(p.contactId||p.id)?f.id===(p.contactId||p.id):
      p.confession&&f.name===p.name&&f.sex===p.sex&&f.role!=='前任');
  }
  const isPartnerContact=(l,f)=>linkedContact(l,l.partner)===f||linkedContact(l,l.spouse)===f;
  function rememberEx(l,p){
    if(!p?.name)return;
    const contact=linkedContact(l,p);
    if(contact){contact.role='前任';contact.lastContactAge=l.age;return;}
    const id='ex-'+(p.sinceAge??p.marriedAge??l.age)+'-'+p.name;
    addContact(l,id,'前任',p);
  }
  function beginRelationship(l,p){
    const contact=linkedContact(l,p);
    l.partner={...p,sinceAge:l.age,alive:true,...(contact?{contactId:contact.id}:{})};
    hometown(l,l.partner);
    delete l.done.marriage;delete l.done.commitment;
    l.flags.familyMilestoneAge=l.age;
    l.romance=l.romance||{};
    l.romance.candidate=null;l.romance.proposal=false;
    l.stats.happy+=4;
  }
  const parentsAlive=l=>l.fam.father.alive||l.fam.mother.alive;
  const hasFamily=l=>parentsAlive(l)||l.spouse&&l.spouse.alive!==false||l.partner&&l.partner.alive!==false||l.kids.some(k=>k.alive!==false||k.grandchild)||l.fam.siblings.some(k=>k.alive!==false);
  function companion(l){if(hasFamily(l))return '家人';return l.friends.some(p=>p.alive)?'朋友':'邻居';}
  function book(l,amount){l.savings+=amount;if(l.finances?.year===l.year){l.finances.inheritance=(l.finances.inheritance||0)+amount;l.finances.balance+=amount;}}
  function estate(l,log){
    if(parentsAlive(l)||l.fam.funeral?.length)return;const e=l.fam.estate,heirs=1+l.fam.siblings.filter(p=>p.alive).length;
    if(!e.cashSettled){const share=Math.round(e.cash/heirs);e.cashSettled=true;book(l,share);log(l,'family',`父母留下的存款按家人商定的份额分配，你继承了 ${G.CNEngine.money(share)}。`);}
    if (l.origin.settlement !== '城区' && /自建房|村里与家人合住的老屋/.test(l.fam.birthHome||l.fam.home) && e.homeValue > 0 && !e.homeSettled) {
      if (!e.keptVillageHome) log(l,'family','家里留着村里老屋，回去还有地方住。钥匙先交给附近的亲戚，托他们有空过去看看。');
      e.keptVillageHome=true;
      return;
    }
    const occupied=l.flags.livesWithParents||l.fam.siblings.some(p=>p.alive&&p.atHome);
    if(!e.homeSettled&&e.homeValue>0&&!occupied){const share=Math.round(e.homeValue*.98/heirs);e.homeSettled=true;book(l,share);log(l,'family',`老家的房子已经无人居住。家人商量后卖掉房子，扣除费用，你分得 ${G.CNEngine.money(share)}。`);}
    else if(!e.homeSettled&&e.homeValue>0&&!e.occupiedNotified){e.occupiedNotified=true;log(l,'family',`老家的房子还有${l.flags.livesWithParents?'你':'家人'}居住，暂时保留，没有出售。`);}
  }
  const parentTitle=key=>key==='father'?'爸爸':'妈妈';
  function deathNotice(l,key){
    const other=key==='father'?'mother':'father',parent=parentTitle(key);
    if(l.fam[other].alive)return {sender:parentTitle(other),said:'你'+parent[0]+'今天走了。'};
    const sibling=l.fam.siblings.find(p=>p.alive!==false&&(p.age+l.age)>=18);
    if(sibling)return {sender:(sibling.sei||l.name.sei)+sibling.name,said:parent[0]+'今天走了。'};
    return {sender:'家里的亲友',said:'你'+parent+'今天去世了。'};
  }
  function deathCause(l,age,salt){
    const causes=age>=80?['年事已高，身体慢慢衰弱','感染后病情突然加重','夜里突发心脏病']:
      age>=50?['突发脑出血','急病送医，没能抢救过来','心脏病突然发作']:
      ['急病送医，没能抢救过来','遇到交通事故','病情恶化，没能抢救过来'];
    return causes[Math.floor(draw(l,0x44454154+l.age*71+salt)*causes.length)];
  }
  function noteBereavement(l){
    l.flags.familyCrisisAge=l.age;
    l.flags.lastBereavementAge=l.age;
  }
  const bereaved=l=>l.age-(l.flags.lastBereavementAge??-10)<2||l.fam.funeral?.some(f=>l.age-f.age<2);
  function onParentDeath(l,key,_log,sharedHome){
    noteBereavement(l);
    const p=l.fam[key],salt=key==='father'?600:0;
    const atHome=sharedHome??(l.age<18||l.flags.livesWithParents);
    const mode=atHome?'home':draw(l,0x454e4400+l.age+salt)<.55?'call':'line';
    const cause=G.CNParentCare?.terminal(l,key)?'癌症晚期，病情恶化':deathCause(l,p.deathAge,salt);
    l.fam.funeral.push({key,age:l.age,name:p.name,mode,cause,noticePending:true});
  }
  function onRelativeDeath(l,key,name,deathAge,log){
    noteBereavement(l);
    const cause=deathCause(l,deathAge,key.length*53);
    l.fam.funeral.push({key,age:l.age,name,mode:'home',cause});
    l.stats.happy-=key.startsWith('sibling-')?5:10;
    log(l,'family',name+'去世了，'+deathAge+' 岁。'+cause+'。','bad');
  }
  function atHomeDeath(l,who,cause,variant){
    if(cause.includes('交通事故'))return '到了饭点，'+who+'还没回来。打过去一直没人接。你赶到医院才知道，路上出了事故，人没救回来。';
    if(cause.includes('癌症'))return '你陪'+who+'住院时，把回家的衣服也带去了。到最后一天，医生请你进去，你就坐在床边，握了一会儿手。';
    if(cause.includes('感染')||cause.includes('衰弱')||cause.includes('病情恶化'))return '这几天'+who+'大多躺着。早上你端水进去，看见昨晚那杯还满着。医生来看过，告诉你人已经走了。';
    const arrival=[
      (l.age<18?'放学':'回家')+'时，厨房灯还亮着。你喊了两声，屋里都没人应。',
      '你给'+who+'打了两次电话，都没人接。推门进去，才听见手机还在桌上响。',
      '早饭端出来了，'+who+'还没从屋里出来。你敲了两下门，等了一会儿才进去。'
    ][variant];
    return arrival+'救护车赶到以后，还是没能把人救回来。';
  }
  function funeralDecision(l,f,{dec,opt,log}){
    const isParent=f.key==='father'||f.key==='mother';
    const who=isParent?parentTitle(f.key):f.name;
    const {sender,said}=isParent?deathNotice(l,f.key):{sender:'家里人',said:''};
    const mode=f.mode||(l.age<18||l.flags.livesWithParents?'home':'call');
    const away=isParent&&mode!=='home'&&!G.CNEconomy.sameLocation(l,G.CNEconomy.parentAddress(l))&&l.age>=18;
    const variant=Math.floor(draw(l,0x4300b34+f.age+(f.key==='father'?1000:0))*3);
    const memories=f.key==='father'?['衣袋里反复折过的公交时刻表','那个被修过几回的搪瓷杯','一张一直压在玻璃下面的合影']:['电话里留过的一段叮嘱','夹着旧价签的菜谱','针线盒旁那把总放在原位的剪刀'];
    const episode=l.fam.parentCare;
    const memory=(episode?.key===f.key&&episode.memory)||memories[variant];
    const recentCare=isParent&&episode?.key===f.key&&episode.type==='late'&&episode.lastYear===f.age;
    const cause=f.cause||(recentCare?'癌症晚期，病情恶化':
      isParent?deathCause(l,l.fam[f.key].deathAge??l.fam[f.key].age0+f.age,variant):'病情突然恶化');
    const message=said.replace('今天',f.age===l.age?'今天':'前些天');
    const opening=['你现在身边有人吗？','有件事得跟你说。','你先找个地方坐一下。'][variant];
    const question='家里在等你一起定，告别仪式怎么办。';
    const atHome=isParent&&mode==='home';
    const discovery=atHome?atHomeDeath(l,who,cause,variant):'';
    const text=(discovery||(recentCare?'手机里还留着'+who+'下周复诊的预约。':'')+who+'去世了。'+cause+'。')+question;
    const notify=()=>{
      if(!isParent||!f.noticePending)return false;
      delete f.noticePending;
      const notice=atHome?discovery+' '+who+'去世了，享年 '+l.fam[f.key].deathAge+' 岁。':
        sender+(mode==='call'?'打来电话':'发来一条消息')+'：“'+message+'” '+cause+'。';
      log?.(l,'family',notice,'bad');
      return true;
    };
    const finish=(choice,fee)=>{
      notify();
      l.fam.funeral.shift();noteBereavement(l);
      if(l.age<18)l.fam.estate.cash=Math.max(0,l.fam.estate.cash-fee);
      else l.savings-=fee;
      if(isParent){
        l.fam.remembrance??=[];
        l.fam.remembrance.push({key:f.key,age:l.age,choice,memory});
      }
      estate(l,log||(()=>{}));
    };
    const travel=away?1800:0,small=4500+travel,large=11000+travel;
    const help=Math.min(1600,Math.max(0,Math.round(l.savings)));
    const options=l.age<18?[
      opt('请家人带自己去送别','由家里长辈安排仪式',()=>{finish('kept',4500);return '家人在门口等你。你挑了一张照片带进去，站在认识的人旁边送了最后一程。';}),
      opt('留在家里，和信任的大人待一会儿','由家里长辈安排仪式',()=>{finish('quiet',4500);return '大人陪你把想带的话写在纸上，答应替你带过去。';},2)
    ]:[
      ...(l.savings>=small?[opt('和家里人办一场小型告别','支出 '+G.CNEngine.money(small)+'，心情 +3',()=>{
        finish('kept',small);l.stats.happy+=3;
        return '你跟家人挑了张照片，只请最亲近的人过来。到场的人围在一起，挨个跟'+who+'道了别。';
      },3)]:[]),
      ...(l.savings>=large?[opt('主持告别仪式，请亲友来送一程','支出 '+G.CNEngine.money(large)+'，社交 +3',()=>{
        finish('kept',large);l.stats.social+=3;
        return '你挨个通知了亲友，定下时间，再请愿意讲话的人各讲一件记得的事。散场前，你把登记簿带回了家。';
      })]:[]),
      opt('请家里人代办，自己另找时间悼念',help?'分担 '+G.CNEngine.money(help)+'':'由亲友垫付费用',()=>{
        finish('quiet',help);
        return away?'你把亲友的号码交给主事的人。告别那天，你给那边打了个电话，约好有空再回去。':
          '家里人接下了张罗仪式的事。你留在住处，把那几张要带去的照片挑了出来。';
      },2)
    ];
    const d=dec(l,'funeral_'+f.key+'_'+f.age,'送别'+who,text,options);
    d.reveal=notify;
    d.presentation=mode==='home'?{kind:'notice',doc:atHome?'家里的事':'告别安排',from:atHome?'':sender,msgs:[text],noticeLine:0}:{
      kind:mode,title:mode==='call'?'家里来电话了':'收到家里的消息',text:'',from:sender,noticeLine:mode==='call'?1:0,
      msgs:[...(mode==='call'?[opening]:[]),message,cause+'。',...(recentCare?['下周复诊，我已经打电话取消了。']:[]),'家里还没定告别怎么办。你想怎么办，就跟我说。']
    };
    return d;
  }
  function rememberParent(l,log){
    if(l.age<6)return;
    const record=l.fam.remembrance?.find(row=>{
      const lag=2+Math.floor(draw(l,0x4d454d31+row.age*29+(row.key==='mother'?50:0))*7);
      return l.age>=row.age+lag&&!l.done['rememberParent_'+row.key];
    });
    if(!record)return;
    l.done['rememberParent_'+record.key]=true;
    const who=parentTitle(record.key);
    const scenes=[
      '收拾旧书时，一张合影从夹页里掉下来。照片背面是'+who+'的字，写着那天去的是哪儿。',
      '家里翻出一把备用钥匙。钥匙圈上还缠着'+who+'贴的胶布，写的是早就换掉的门牌号。',
      '亲戚发来一张老照片，说好不容易找到了原图。那天大家都看镜头，只有'+who+'侧着脸，手里还端着没放下的碗。',
      '翻旧衣服时摸出一张买菜的单子。'+who+'在「葱」后面又添了两个字，写的是「少买」。'
    ];
    log(l,'family',scenes[Math.floor(draw(l,0x4d454d32+record.age*37)*scenes.length)]);
  }
  function meet(l,source='朋友聚会'){
    normalize(l);if(G.CNCareerArcs?.confined(l)||l.flags.familyCrisisAge===l.age||l.flags.familyMilestoneAge===l.age||l.partner||l.spouse||l.romance?.candidate)return false;
    const old=l.friends.find(p=>p.alive&&p.sex===l.sex&&Math.abs(p.ageDiff)<=10&&l.age>=firstSeen(p));
    const confession=old&&l.r.chance(.05),sex=confession?l.sex:G.CNQueer.partnerSex(l);
    l.romance=l.romance||{};l.romance.proposal=false;l.romance.candidate={name:confession?old.name:full(l,sex,1001+l.age*7+(l.romance.count||0)),sex,ageDiff:0,alive:true,source,role:confession?old.role:undefined,contactId:confession?old.id:undefined,confession:!!confession};
    hometown(l,l.romance.candidate);l.romance.count=(l.romance.count||0)+1;return true;
  }
  function year(l,log){
    normalize(l);const r=l.r;
    rememberParent(l,log);
    l.fam.estate.cash+=Math.round(G.CNHousehold.currentIncome(l)*.07);
    for(const [i,s] of l.fam.siblings.entries()){
      const age=l.age+s.age,name=(s.sei||l.name.sei)+s.name;
      if(s.alive&&r.chance(G.CNEngine.qx(s.sex,age))){
        s.alive=false;s.deathAge=age;onRelativeDeath(l,'sibling-'+i,name,age,log);
      }
      if(s.alive&&s.atHome&&age>=22&&r.chance(.08)){
        s.atHome=false;log(l,'family',name+'搬出了老家的房子，开始独立生活。');
      }
    }
    const notes=[
      '发来一张放歪的老照片，问你还认不认得右边那个人。',
      '问你还记不记得上次提到的那家小馆。经过的时候，店铺正在挂牌转租。',
      '说前两天碰到一个你们都认识的人，才知道对方换了电话。',
      '问你下周有没有空通话，想打听一件过去的事。',
      '给你转发一张旧地图，上面还能找到你们原来的路。'
    ];
    for(const f of l.friends){
      if(l.age<firstSeen(f)||isPartnerContact(l,f))continue;
      const age=l.age+f.ageDiff;
      if(f.alive&&r.chance(G.CNEngine.qx(f.sex,age))){
        f.alive=false;f.deathAge=age;
        log(l,'story',personLabel(f,l)+'去世了，享年 '+age+' 岁。','bad');
      }else if(f.alive&&l.age>=20&&l.age-f.lastContactAge>=4&&r.chance(.012+l.stats.social*.00038)){
        const name=personLabel(f,l);
        const available=notes.filter(note=>!l.log.some(e=>e.t===name+note));
        if(available.length){f.lastContactAge=l.age;log(l,'story',name+r.pick(available));}
      }
    }
    for(const relation of ['partner','spouse']){
      const p=l[relation],age=l.age+(p?.ageDiff||0);
      if(!p||p.alive===false||!r.chance(G.CNEngine.qx(p.sex,age)))continue;
      p.alive=false;p.deathAge=age;
      const contact=linkedContact(l,p);
      if(contact){contact.alive=false;contact.deathAge=age;}
      onRelativeDeath(l,relation,p.name,age,log);
      l[relation]=null;
    }
    for(const [i,k] of l.kids.entries()){
      const age=l.age-k.birthAge;
      if(k.alive!==false&&r.chance(G.CNEngine.qx(k.sex,age))){
        k.alive=false;onRelativeDeath(l,'child-'+i,k.name,age,log);
      }
    }
    if(l.spouse&&l.age-l.spouse.marriedAge>=2&&l.flags.familyCrisisAge!==l.age&&l.flags.familyMilestoneAge!==l.age&&r.chance(.008)){const name=l.spouse.name;rememberEx(l,l.spouse);l.spouse=null;l.flags.familyCrisisAge=l.age;delete l.done.marriage;delete l.done.commitment;l.stats.happy-=7;log(l,'family',`你和${name}经历了很长一段争执与沉默，最终决定分开生活。手续办完后，你开始重新整理日常。`,'bad');}
    if(l.partner&&l.flags.familyCrisisAge!==l.age&&l.age-(l.partner.sinceAge??l.age)>=1&&r.chance((l.partner.distance&&l.age-(l.partner.distance.visitAge??-100)>1?.059:.046)-l.stats.social*.00023)){const name=l.partner.name;rememberEx(l,l.partner);l.partner=null;l.flags.familyCrisisAge=l.age;l.stats.happy-=5;log(l,'family',`${name}约你认真谈了一次，提出结束交往。你们向彼此道别，生活还要慢慢继续。`,'bad');}
    else if(l.partner&&!l.partner.distance&&l.flags.familyCrisisAge!==l.age&&l.age-(l.partner.sinceAge??l.age)>=2&&r.chance(.12)){l.romance=l.romance||{};l.romance.proposal=true;}
    if(l.age>=18&&l.flags.familyCrisisAge!==l.age&&!l.partner&&!l.spouse&&!l.romance?.candidate){
      const lastMeeting=l.choices.findLast(c=>c.id.startsWith('relationship_'));
      const recent=lastMeeting&&l.age-lastMeeting.age<3;
      const earlyAdult=l.age>=22&&l.age<=40;
      const chance=.006+l.stats.social*.00055+(earlyAdult&&!recent ? .02 : 0);
      if(r.chance(chance)&&meet(l,l.stats.social>=65?'朋友介绍':'日常相识'))log(l,'story',`${l.romance.candidate.name}说，想找个时间和你单独见面。`);
    }
    estate(l,log);
  }
  function decisions(l,{dec,opt,log}){
    normalize(l);const f=l.fam.funeral[0];
    if(f)return [funeralDecision(l,f,{dec,opt,log})];
    const c=l.romance?.candidate;
    if(c){const can=c.confession||c.sex===G.CNQueer.partnerSex(l);return [dec(l,'relationship_'+l.age+'_'+l.romance.count,c.confession?'旧相识说出了心事':'愿意和这个人更进一步吗？',c.confession?`${c.name}等两个人单独说话时才开口：“我喜欢你。想了好一阵，还是想亲口跟你说。”`:`${c.name}刚讲完在${hometownLabel(c.hometown)}上学时的事。走到要分开的路口，对方问：“下回咱们单独约一次，算约会，可以吗？”`,[
      ...(can?[opt('试着认真交往','彼此了解，慢慢相处',l=>{if(c.confession)l.queer.openToBoth=true;beginRelationship(l,c);return `你答应和${c.name}交往。你们约好，有不舒服的事要坦诚地说。`;},2)]:[]),
      opt(can?'先做朋友，不开始交往':'谢谢信任，坦诚说明没有同样的感情','尊重彼此的感受',l=>{l.romance.candidate=null;return `你认真回应了${c.name}，说明自己的感受，没有勉强开始一段关系。`;},2)])];}
    if(l.partner&&!l.partner.distance&&l.age-l.partner.sinceAge>=2&&l.flags.familyCrisisAge!==l.age&&l.flags.familyMilestoneAge!==l.age&&l.romance?.proposal){
      if(l.partner.sex!==l.sex)return G.CNFamily.marriage(l,{dec,opt,log},true);
      return [dec(l,'proposal_'+l.age,`${l.partner.name}想和你谈谈未来`,l.partner.name+'问：“咱们要不要找个地方一起住？房租怎么分，先坐下来算一算。”',[
      opt('作出长期相伴的承诺','商量住处与共同生活',l=>{l.spouse={...l.partner,marriedAge:l.age,union:'partnership'};l.flags.familyMilestoneAge=l.age;l.partner=null;l.romance.proposal=false;l.done.commitment=true;return `你和${l.spouse.name}决定一起走下去，开始商量两个人的日常。`;}),
      opt('还需要一点时间','继续交往',l=>{l.romance.proposal=false;return '你说出了自己的顾虑。对方听完以后，你们决定再相处一段时间。';},2)])];}
    return null;
  }
  G.CNSociety={normalize,friend,companion,hasFamily,parentsAlive,onParentDeath,bereaved,meet,year,estate,decisions,hometown,hometownLabel,personLabel,addContact,rememberEx,beginRelationship,firstSeen,isPartnerContact};
})(typeof window!=='undefined'?window:globalThis);
