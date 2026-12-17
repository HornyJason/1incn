/* 身边的人与家庭后事。名字、关系与生死随存档保留。 */
(function(G){
  const draw=(l,salt)=>G.CNQueer.draw(l.seed,salt);
  function givenNames(year,sex){
    if(year<1960)return sex==='F'?['秀英','英','桂芳','玉兰','素珍','凤仙','月娥','兰芝','玉琴','春梅','淑芬']:
      ['德全','文彬','志强','世福','正平','树生','建民','大成','庆华','国庆','文生'];
    if(year<1980)return sex==='F'?['红','燕','丽萍','小芳','春霞','爱华','秀兰','晓红','玉梅','翠华','丽娟','小敏']:
      ['建国','卫东','勇','建华','军','志明','晓东','和平','小平','强','伟','国栋'];
    if(year<1995)return sex==='F'?['静','婷','佳佳','晓燕','颖','倩','雪','丹','丽娜','晶晶','琴','敏','洁']:
      ['磊','涛','鹏','超','俊','浩','洋','斌','杰','刚','凯','亮','波','雷'];
    return G.CN_DATA.given[sex];
  }
  function full(l,sex,salt,ageDiff=0){
    const {surnames}=G.CN_DATA;
    const given=givenNames(l.born.y-ageDiff,sex);
    return surnames[Math.floor(draw(l,salt)*surnames.length)]+given[Math.floor(draw(l,salt+1)*given.length)];
  }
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
  // 开局时年代模块尚未初始化。老屋沿用出生地的行情，卖房时再看当年的房价。
  function familyHomeValue(l){
    const address={...G.CNEconomy.birthAddress(l),year:l.year,age:l.age,eraState:l.eraState||{areas:[]}};
    return Math.round(G.CNEconomy.profile(address).homePrice*.8);
  }
  function normalize(l){
    if(!l.friends?.length)l.friends=[['desk','小学同桌',0],['school','初中同学',1],['friend','青年朋友',2]].map(([id,role,i])=>{const sex=draw(l,731+i)<.5?'M':'F';return {id,role,sex,name:full(l,sex,741+i*3),ageDiff:i===2?1:0,alive:true,lastContactAge:-1};});
    for(const [i,p] of [l.fam.father,l.fam.mother].entries())if(p.health==null){
      const u=draw(l,843510+i);
      p.health=u<.07?48+Math.floor(u*300):72+Math.floor((u-.07)*29);
    }
    for(const p of l.fam.siblings){
      if(!l.age&&!p.sei&&l.born.y<1995){
        const names=givenNames(l.born.y-p.age,p.sex).filter(name=>name!==l.name.mei&&name!==l.fam.father.name&&name!==l.fam.mother.name);
        p.name=names[Math.floor(draw(l,207+p.age)*names.length)];
      }
      if(p.alive==null)p.alive=true;
      if(p.atHome==null)p.atHome=l.age+p.age<30;
    }
    if(!l.fam.estate)l.fam.estate={cash:Math.round(l.fam.parentHH*(.6+draw(l,821))),homeValue:l.fam.home.includes('租')?0:familyHomeValue(l),cashSettled:false,homeSettled:false};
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
    const entry={id,role,sex,name:person?.name||full(l,sex,salt+1,person?.ageDiff),ageDiff:person?.ageDiff||0,alive:true,lastContactAge:l.age,metAge:l.age};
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
  function settleLegacy(l,v,log){
    if(v.settledAge!=null)return;
    const {credit}=G.CNThreads.division(v);
    v.settledAge=l.age;
    // 已按上一代实际资产结清，不能再按本局随机生成的家庭领第二份。
    Object.assign(l.fam.estate,{cash:0,homeValue:0,cashSettled:true,homeSettled:true,keptVillageHome:false});
    l.flags.livesWithParents=false;
    if(credit)book(l,credit);
    const amount=n=>n.toLocaleString('zh-CN')+' 元';
    const house=v.homes?v.homes+' 套房子折了 '+amount(v.value)+'，扣去手续费 '+amount(v.fees)+'。':'';
    const funds='存款和理财合计 '+amount(v.cash+v.investments)+'。';
    const debt=v.debt?'还有 '+amount(v.debt)+' 欠款，先从这笔钱里扣。':'';
    const share=v.heirs>1?'家里有 '+v.heirs+' 个孩子，剩下的钱平分。':'';
    const result=v.previous?(credit?'扣掉先前分过的钱，这次又到账 '+amount(credit)+'。':'先前已经分过钱了，这次没有需要补的差额。'):
      credit?share+'你分到 '+amount(credit)+'，钱已经存进你的账户。':'清完账，没剩下能分的钱。';
    const opening=v.previous?'家里把以前的账重新核了一遍。':
      l.fam.father.unrecorded||l.fam.mother.unrecorded?'后事办完了。':'父母的后事办完了。';
    log(l,'family',opening+house+funds+debt+result);
  }
  function estate(l,log){
    if(parentsAlive(l)||l.fam.funeral?.length)return;const e=l.fam.estate,heirs=1+l.fam.siblings.filter(p=>p.alive).length;
    if(l.thread?.kind==='child'&&l.thread.legacy)return settleLegacy(l,l.thread.legacy,log);
    if(!e.cashSettled){const share=Math.round(e.cash/heirs);e.cashSettled=true;book(l,share);log(l,'family',`父母留下的存款按家人商定的份额分配，你继承了 ${G.CNEngine.money(share)}。`);}
    if (l.origin.settlement !== '城区' && /自建房|村里.*老屋/.test(l.fam.birthHome||l.fam.home) && e.homeValue > 0 && !e.homeSettled) {
      if (!e.keptVillageHome) log(l,'family','家里留着村里老屋，回去还有地方住。钥匙先交给附近的亲戚，托他们有空过去看看。');
      e.keptVillageHome=true;
      return;
    }
    const occupied=l.flags.livesWithParents||l.fam.siblings.some(p=>p.alive&&p.atHome);
    if(!e.homeSettled&&e.homeValue>0&&!occupied){
      if(l.born.y<2020&&l.eraState)e.homeValue=familyHomeValue(l);
      const share=Math.round(e.homeValue*.98/heirs);
      e.homeSettled=true;
      book(l,share);
      log(l,'family',`老家的房子已经无人居住。家人商量后卖掉房子，扣除费用，你分得 ${G.CNEngine.money(share)}。`);
    }
    else if(!e.homeSettled&&e.homeValue>0&&!e.occupiedNotified){e.occupiedNotified=true;log(l,'family',`老家的房子还有${l.flags.livesWithParents?'你':'家人'}居住，暂时保留，没有出售。`);}
  }
  function parentTitle(key,l){
    const sex=l?.fam?.[key]?.parentSex;
    return (sex?sex==='M':key==='father')?'爸爸':'妈妈';
  }
  function deathNotice(l,key){
    const other=key==='father'?'mother':'father',parent=parentTitle(key,l);
    if(l.fam[other].alive){
      const sender=parentTitle(other,l);
      if(sender===parent)return {sender:(l.fam[other].sei||'')+l.fam[other].name,said:l.fam[key].name+'今天走了。'};
      return {sender,said:'你'+parent[0]+'今天走了。'};
    }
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
    if(cause.includes('交通事故'))return '到了饭点，'+who+'还没回来。'+(l.year<2000?'你去路口等了好久。':'打过去一直没人接。')+'你赶到医院才知道，路上出了事故，人没救回来。';
    if(cause.includes('癌症'))return '你陪'+who+'住院时，把回家的衣服也带去了。到最后一天，医生请你进去，你就坐在床边，握了一会儿手。';
    if(cause.includes('感染')||cause.includes('衰弱')||cause.includes('病情恶化'))return '这几天'+who+'大多躺着。早上你端水进去，看见昨晚那杯还满着。医生来看过，告诉你人已经走了。';
    const arrival=[
      (l.age<18?'放学':'回家')+'时，厨房灯还亮着。你喊了两声，屋里都没人应。',
      l.year<2005?'隔壁的人过来喊你，说'+who+'刚才还在门边说话，转眼就倒了下去。':'你给'+who+'打了两次电话，都没人接。推门进去，才听见手机还在桌上响。',
      '早饭端出来了，'+who+'还没从屋里出来。你敲了两下门，等了一会儿才进去。'
    ][variant];
    return arrival+'救护车赶到以后，还是没能把人救回来。';
  }
  function funeralDecision(l,f,{dec,opt,log}){
    const isParent=f.key==='father'||f.key==='mother';
    const who=isParent?parentTitle(f.key,l):f.name;
    const {sender,said}=isParent?deathNotice(l,f.key):{sender:'家里人',said:''};
    const mode=f.mode||(l.age<18||l.flags.livesWithParents?'home':'call');
    const away=isParent&&mode!=='home'&&!G.CNEconomy.sameLocation(l,G.CNEconomy.parentAddress(l))&&l.age>=18;
    const variant=Math.floor(draw(l,0x4300b34+f.age+(f.key==='father'?1000:0))*3);
    const memories=f.key==='father'?['衣袋里反复折过的公交时刻表','那个被修过几回的搪瓷杯','一张一直压在玻璃下面的合影']:
      [l.year<2000?'写在信纸背面的一段叮嘱':'电话里留过的一段叮嘱','夹着旧价签的菜谱','针线盒旁那把总放在原位的剪刀'];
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
    const nextVisit=recentCare?(l.year<2012?'日历上还圈着'+who+'下周复诊的日子。':'手机里还留着'+who+'下周复诊的预约。'):'';
    const text=(discovery||nextVisit+who+'去世了。'+cause+'。')+question;
    const notify=()=>{
      if(!isParent||!f.noticePending)return false;
      delete f.noticePending;
      const notice=atHome?discovery+' '+who+'去世了，享年 '+l.fam[f.key].deathAge+' 岁。':
        sender+(l.year<1995?'托人带话':mode==='call'?'打来电话':l.year<2012?'捎来消息':'发来一条消息')+'：“'+message+'” '+cause+'。';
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
    const cost=n=>G.CNPrices.cost(l,n),travel=away?cost(1800):0,small=cost(4500)+travel,large=cost(11000)+travel;
    const help=Math.min(cost(1600),Math.max(0,Math.round(l.savings)));
    const options=l.age<18?[
      opt('请家人带自己去送别','由家里长辈安排仪式',()=>{finish('kept',cost(4500));return '家人在门口等你。你挑了一张照片带进去，站在认识的人旁边送了最后一程。';}),
      opt('留在家里，和信任的大人待一会儿','由家里长辈安排仪式',()=>{finish('quiet',cost(4500));return '大人陪你把想带的话写在纸上，答应替你带过去。';},2)
    ]:[
      ...(l.savings>=small?[opt('丧事从简，只通知近亲','支出 '+G.CNEngine.money(small)+'，心情 +3',()=>{
        finish('kept',small);l.stats.happy+=3;
        return '你翻出一张'+who+'笑着的照片，拿去放大。出殡那天，几个近亲早早就到了，帮着抬花圈、招呼人。';
      },3)]:[]),
      ...(l.savings>=large?[opt('请亲友来送一程，办几桌白事酒','支出 '+G.CNEngine.money(large)+'，社交 +3',()=>{
        finish('kept',large);l.stats.social+=3;
        return '你跟亲戚分了工，有人记礼账，有人去订席。送走最后一桌客人，你才坐下来吃了几口饭。';
      })]:[]),
      opt('托亲戚张罗，自己出一份钱',help?'分担 '+G.CNEngine.money(help)+'':'由亲友垫付费用',()=>{
        finish('quiet',help);
        if(away&&l.year<1995)return '你把路费省下来，和一封信一起寄回家。信封上写了好几个人的名字，请他们都去送一程。';
        return away?'你把亲友的号码交给主事的人。告别那天，你给那边打了个电话，约好有空再回去。':
          '家里人接下了张罗仪式的事。你留在住处，把那几张要带去的照片挑了出来。';
      },2)
    ];
    const d=dec(l,'funeral_'+f.key+'_'+f.age,'送别'+who,text,options);
    d.reveal=notify;
    d.presentation=mode==='home'||l.year<1995?{kind:'notice',doc:atHome?'家里的事':'告别安排',from:atHome?'':sender,msgs:[text],noticeLine:0}:{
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
    const who=parentTitle(record.key,l);
    const scenes=[
      '收拾旧书时，一张合影从夹页里掉下来。照片背面是'+who+'的字，写着那天去的是哪儿。',
      '家里翻出一把备用钥匙。钥匙圈上还缠着'+who+'贴的胶布，写的是早就换掉的门牌号。',
      '亲戚'+(l.year<2012?'拿来一张老照片，说好不容易找到了底片。':'发来一张老照片，说好不容易找到了原图。')+'那天大家都看镜头，只有'+who+'侧着脸，手里还端着没放下的碗。',
      '翻旧衣服时摸出一张买菜的单子。'+who+'在「葱」后面又添了两个字，写的是「少买」。'
    ];
    log(l,'family',scenes[Math.floor(draw(l,0x4d454d32+record.age*37)*scenes.length)]);
  }
  function meet(l,source='朋友聚会'){
    if(G.CNThreads?.knownFamily?.(l))return false;
    normalize(l);if(G.CNCareerArcs?.confined(l)||l.flags.familyCrisisAge===l.age||l.flags.familyMilestoneAge===l.age||l.partner||l.spouse||l.romance?.candidate)return false;
    const old=l.friends.find(p=>p.alive&&p.sex===l.sex&&!p.married&&p.role!=='前任'&&Math.abs(p.ageDiff)<=10&&
      l.age+p.ageDiff>=18&&l.age>=firstSeen(p)&&!(p.id==='other-life'&&l.thread?.kind==='sibling'));
    const confession=old&&l.r.chance(.05),sex=confession?l.sex:G.CNQueer.partnerSex(l);
    l.romance=l.romance||{};l.romance.proposal=false;l.romance.candidate={name:confession?old.name:full(l,sex,1001+l.age*7+(l.romance.count||0)),sex,ageDiff:confession?old.ageDiff:0,alive:true,source,role:confession?old.role:undefined,contactId:confession?old.id:undefined,confession:!!confession};
    hometown(l,l.romance.candidate);l.romance.count=(l.romance.count||0)+1;return true;
  }
  function separate(l,relation,log){
    const partner=l[relation],name=partner.name;
    const married=relation==='spouse';
    const apart=partner.distance;
    const youngest=l.kids.findLast(child=>child.alive!==false&&l.age-child.birthAge<16);
    const needCare=married&&youngest&&youngest.otherParent?.name===name;
    const start=married?'你和'+name+(partner.union==='partnership'||partner.sex===l.sex?'决定分开住。':'办了离婚手续。'):
      '你和'+name+'分手了。';
    const ending=needCare?'你们把下个月的日历摊在桌上，挨个圈好哪天谁来接'+youngest.name+'。':
      married?'搬东西那天，碗筷都分好了。两个人站在厨房门口，谁也记不清那口锅是从谁家带来的。':
      apart?(l.year<2005?'你把抽屉里的信一封一封理好。最后一封里夹着张没用上的车票。':'你们把下个月见面的票退了。那天一早，闹钟还是按赶车的时间响了。'):
      draw(l,0x53455000+l.age)<.5?'最后一回并排走到路口，你习惯性地往送人回家的方向拐了个弯。':
      '你们把借来的书还给对方。回到家才发现，书里还夹着一张两个人去看电影的票根。';
    rememberEx(l,partner);
    if(married)G.CNWealth.leave(l,false,log);
    l[relation]=null;
    if(married){delete l.done.marriage;delete l.done.commitment;}
    l.flags.familyCrisisAge=l.age;
    l.stats.happy-=married?7:5;
    log(l,'family',start+ending,'bad');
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
        const role=s.sex==='F'?(s.age>0?'姐姐':'妹妹'):(s.age>0?'哥哥':'弟弟');
        s.atHome=false;log(l,'family',role+name+'搬出了老家的房子，开始独立生活。');
      }
    }
    const notes=l.year<2000?[
      '寄来一张合照。背面写着一长串名字，只有最左边的人还空着，等你来填。',
      '托人送来一包瓜子。纸包上写着新家的门牌号。',
      '来信说那条街改了名字，这回把新地址抄了两遍，怕你看不清。',
      '寄来一页旧挂历。你们说好要见面的日子，上面还画着一个圈。'
    ]:[
      '发来一张放歪的老照片，问你还认不认得右边那个人。',
      '问你还记不记得上次提到的那家小馆。经过的时候，店铺正在挂牌转租。',
      '说前两天碰到一个你们都认识的人，才知道对方换了电话。',
      '问你下周有没有空通话，想打听一件过去的事。',
      '给你发来一张老照片。你们常去吃面的那家店还在。'
    ];
    for(const f of l.friends){
      if(l.age<firstSeen(f)||isPartnerContact(l,f))continue;
      const age=l.age+f.ageDiff;
      if(f.alive&&r.chance(G.CNEngine.qx(f.sex,age))){
        f.alive=false;f.deathAge=age;
        log(l,'story',personLabel(f,l)+'去世了，享年 '+age+' 岁。','bad');
      }else if(f.alive&&l.age>=20&&l.age-f.lastContactAge>=4&&r.chance(.012+l.stats.social*.00038)){
        const name=personLabel(f,l);
        const news=G.CNPeople?.contactNote(l,f);
        const messages=news?[news,...notes.slice(0,2)]:notes;
        const available=messages.filter(note=>!l.log.some(e=>e.t===name+note));
        if(available.length){f.lastContactAge=l.age;log(l,'story',name+r.pick(available));}
      }
    }
    for(const relation of ['partner','spouse']){
      const p=l[relation],age=l.age+(p?.ageDiff||0);
      if(!p||p.alive===false||G.CNThreads?.knownFamily?.(l)||!r.chance(G.CNEngine.qx(p.sex,age)))continue;
      p.alive=false;p.deathAge=age;
      const contact=linkedContact(l,p);
      if(contact){contact.alive=false;contact.deathAge=age;}
      onRelativeDeath(l,relation,p.name,age,log);
      if(relation==="spouse")G.CNWealth.leave(l,true,log);
      l[relation]=null;
    }
    for(const [i,k] of l.kids.entries()){
      const age=l.age-k.birthAge;
      if(k.alive!==false&&r.chance(G.CNEngine.qx(k.sex,age))){
        k.alive=false;k.deathAge=age;onRelativeDeath(l,'child-'+i,k.name,age,log);
      }
    }
    const strain=G.CNPeople?.relationshipFactor(l)??1;
    if(l.spouse&&!G.CNThreads?.knownFamily?.(l)&&l.age-l.spouse.marriedAge>=2&&l.flags.familyCrisisAge!==l.age&&l.flags.familyMilestoneAge!==l.age&&r.chance(.008*strain))separate(l,'spouse',log);
    const longDistance=l.partner?.distance;
    const apart=longDistance&&l.age-(longDistance.visitAge??-100)>1;
    const breakupRisk=((apart?.059:.046)-l.stats.social*.00023)*strain;
    if(l.partner&&l.flags.familyCrisisAge!==l.age&&l.age-(l.partner.sinceAge??l.age)>=1&&r.chance(breakupRisk))separate(l,'partner',log);
    else if(l.partner&&!l.partner.distance&&l.flags.familyCrisisAge!==l.age&&l.age-(l.partner.sinceAge??l.age)>=2&&r.chance(l.house?.use==='self'?.17:.12)){l.romance=l.romance||{};l.romance.proposal=true;}
    if(l.age>=18&&l.flags.familyCrisisAge!==l.age&&!l.partner&&!l.spouse&&!l.romance?.candidate){
      const lastMeeting=l.choices.findLast(c=>c.id.startsWith('relationship_'));
      const recent=lastMeeting&&l.age-lastMeeting.age<3;
      const earlyAdult=l.age>=22&&l.age<=40;
      const chance=.006+(l.house?.use==="self"?.006:0)+(G.CNPrices.auto(l)&&(l.town||l.rural)?.006:0)+l.stats.social*.00055+(earlyAdult&&!recent ? .02 : 0);
      if(r.chance(chance)&&meet(l,l.stats.social>=65?'朋友介绍':'日常相识'))log(l,'story',`${l.romance.candidate.name}说，想找个时间和你单独见面。`);
    }
    estate(l,log);
  }
  function courtship(l,c){
    if(c.confession)return {title:'旧相识说出了心事',
      text:c.name+'等两个人单独说话时才开口：“我喜欢你。想了好一阵，还是想亲口跟你说。”',
      yes:'你把原先准备告别的话咽了回去。“那明天呢？明天咱俩还在这儿见。”'};
    const home=hometownLabel(c.hometown);
    if(l.year<1985){
      if(l.rural)return {title:'电影散场，前面那个人慢了下来',
        text:'露天电影散了。'+c.name+'说家在'+home+'，还没说完就到岔路口了。“下回放电影，我把旁边的凳子给你留着，行吗？”',
        yes:'你答应了。再放电影那天，旁边果然空着一张凳子，上面压了个倒扣的搪瓷缸。'};
      return {title:'一起推车走一段',
        text:c.name+'从'+home+'来。介绍你们认识的人先走了。明明车胎好好的，你们还是推着走了两站路。“礼拜天，还去公园吗？就咱俩。”',
        yes:'你说好。星期天进了公园，对方先带你去看别人下棋，说是怕一坐下来就没话说。'};
    }
    if(l.year<1998)return {title:'还磁带的时候',
      text:c.name+'把磁带还给你，顺手往盒子里塞了张纸。你回去打开，上面写着：“星期天，文化宫门口，两张电影票。你要愿意，就来。”',
      yes:'你提前到了十分钟。'+c.name+'已经站在门口，手里的两张票卷成了小纸筒。'};
    if(l.year<2012)return {title:'车来了两趟',
      text:c.name+'说起在'+home+'上学时的事。公交车来了两趟，谁都没上。第三趟快到了，对方问：“下次咱俩单独吃顿饭，算约会，行吗？”',
      yes:'你点点头。第三趟车也过去了。你们干脆先去把这顿饭吃了。'};
    return {title:'愿意和这个人更进一步吗？',
      text:c.name+'刚讲完在'+home+'上学时的事。走到要分开的路口，对方问：“下回咱们单独约一次，算约会，可以吗？”',
      yes:'你们约好了下一次见面的日子。走出去没多远，'+c.name+'又叫住你：“咱定了几点来着？”'};
  }
  function decisions(l,{dec,opt,log}){
    normalize(l);const f=l.fam.funeral[0];
    if(f)return [funeralDecision(l,f,{dec,opt,log})];
    const c=l.romance?.candidate;
    if(c){
      const can=c.confession||c.sex===G.CNQueer.partnerSex(l);
      const scene=courtship(l,c);
      const options=[];
      if(can)options.push(opt('试着认真交往',c.sex===l.sex?'和'+c.name+'开始一段同性恋情':'彼此了解，慢慢相处',()=>{
        if(c.confession)l.queer.openToBoth=true;
        beginRelationship(l,c);
        return scene.yes;
      },2));
      options.push(opt(can?'先做朋友，不开始交往':'谢谢信任，坦诚说明没有同样的感情','这次不交往',()=>{
        l.romance.candidate=null;
        return '你跟'+c.name+'说，还是想做朋友。“那好，下次见面可别躲着我。”';
      },2));
      return [dec(l,'relationship_'+l.age+'_'+l.romance.count,scene.title+(c.sex===l.sex?' · '+c.name+(c.sex==='F'?'（女）':'（男）'):''),scene.text,options)];
    }
    if(l.partner&&!l.partner.distance&&l.age-l.partner.sinceAge>=2&&l.flags.familyCrisisAge!==l.age&&l.flags.familyMilestoneAge!==l.age&&l.romance?.proposal){
      if(l.partner.sex!==l.sex)return G.CNFamily.marriage(l,{dec,opt,log},true);
      return [dec(l,'proposal_'+l.age,`${l.partner.name}想和你谈谈未来`,l.partner.name+'问：“咱们要不要找个地方一起住？房租怎么分，先坐下来算一算。”',[
      opt('作出长期相伴的承诺','商量住处与共同生活',l=>{l.spouse={...l.partner,marriedAge:l.age,union:'partnership'};l.flags.familyMilestoneAge=l.age;l.partner=null;l.romance.proposal=false;l.done.commitment=true;return `你和${l.spouse.name}决定一起走下去，开始商量两个人的日常。`;}),
      opt('还需要一点时间','继续交往',l=>{l.romance.proposal=false;return '你说出了自己的顾虑。对方听完以后，你们决定再相处一段时间。';},2)])];}
    return null;
  }
  G.CNSociety={normalize,friend,companion,hasFamily,parentsAlive,parentTitle,onParentDeath,bereaved,meet,year,estate,decisions,hometown,hometownLabel,personLabel,addContact,rememberEx,beginRelationship,firstSeen,isPartnerContact,givenNames};
})(typeof window!=='undefined'?window:globalThis);
