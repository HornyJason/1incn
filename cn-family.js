/* 婚前协商、领养、红包与隔代照护。 */
(function(G){
  const money=n=>G.CNEngine.money(n),draw=(l,n)=>G.CNQueer.draw(l.seed,n);
  function normalize(l){
    l.kinship=l.kinship||{gifts:[],pendingGifts:[],adoption:null,care:null};
    l.kids.forEach((k,i)=>{k.id=k.id||`child-${k.birthAge}-${i}`;});return l.kinship;
  }
  function amounts(l){const p=G.CNEconomy.profile(l);return p.tier==='大城市'?[600,3000,10000]:p.tier==='区域中心城市'?[400,2000,8000]:p.tier==='县镇'?[200,600,4000]:[200,1000,6000];}
  function recipients(l){
    normalize(l);
    const person=(id,name,relation)=>({id,name,label:name+'（'+relation+'）'});
    return [
      ...l.kids.filter(k=>k.alive!==false).map(k=>person(k.id,k.name,k.sex==='F'?'女儿':'儿子')),
      ...l.fam.siblings.flatMap((s,i)=>{
        if(s.alive===false||l.age+s.age<0)return [];
        const relation=s.age>0?(s.sex==='M'?'哥哥':'姐姐'):(s.sex==='M'?'弟弟':'妹妹');
        return [person('sibling-'+i,(s.sei||l.name.sei)+s.name,relation)];
      }),
      ...l.friends.filter(f=>f.alive&&l.age>=G.CNSociety.firstSeen(f)&&!G.CNSociety.isPartnerContact(l,f))
        .map(f=>({id:'friend-'+f.id,name:f.name,label:G.CNSociety.personLabel(f,l)})),
      ...['father','mother'].filter(k=>l.fam[k].alive)
        .map(k=>person(k,(l.fam[k].sei||'')+l.fam[k].name,G.CNHousehold.parentName(k)))
    ];
  }
  function gift(l,to,amount,occasion='日常心意'){
    const s=normalize(l);if(!Number.isInteger(amount)||!amounts(l).includes(amount)||l.savings<amount)return false;
    l.savings-=amount;l.stats.social+=.5;s.gifts.push({age:l.age,to:to.id,name:to.name,amount,occasion});
    if(l.finances?.year===l.year){l.finances.gifts=(l.finances.gifts||0)+amount;l.finances.other=(l.finances.other||0)+amount;l.finances.expense+=amount;l.finances.balance-=amount;}return true;
  }
  function request(l,action,args,log){
    const s=normalize(l),fail=message=>({ok:false,message});if(!l.alive||l.age<18)return fail('成年后再安排这些家庭心意。');
    if(action==='hostParents')return G.CNHousehold.host(l,args.id,log);
    if(action==='gift'){
      const to=recipients(l).find(p=>p.id===args.id);if(!to)return fail('暂时没有这个收红包的人。');
      if(s.gifts.some(g=>g.age===l.age&&g.to===to.id&&g.occasion==='日常心意'))return fail('今年已经给对方包过这份红包了。');
      if(!gift(l,to,args.amount))return fail('请按当前预算选择红包金额。');
      log(l,'family',`你给${to.name}包了 ${money(args.amount)} 红包，送上一份日常的心意。`,'good');return {ok:true,message:'红包已经送出。'};
    }
    if(action==='adopt'){
      if(l.age<30||l.age>55)return fail('领养安排在 30 至 55 岁开放。');
      if(s.adoption||l.flags.adoptionYear===l.age||l.kids.filter(k=>k.alive!==false).length>=3)return fail('目前已有申请或照料安排，先把眼前的生活安顿好。');
      if(l.savings<2000)return fail('先留出 2,000 元材料与出行预算。');
      const sex=l.r.chance(.5)?'M':'F';s.adoption={age:l.age,resultAge:l.age+1,childAge:l.r.int(1,5),sex,name:l.name.sei+l.r.pick(G.CN_DATA.given[sex])};l.flags.adoptionYear=l.age;l.savings-=2000;
      if(l.finances?.year===l.year){l.finances.other=(l.finances.other||0)+2000;l.finances.expense+=2000;l.finances.balance-=2000;}
      log(l,'family','你开始办理领养申请，安排材料、出行和家庭探访，预留了 2,000 元。审核的消息要等到明年。');return {ok:true,message:'领养申请已记下，明年等候消息。'};
    }
    return fail('未知的家庭安排。');
  }
  function enqueue(l,id,name,kind,text){const s=normalize(l);if(l.done['gift_'+id]||s.pendingGifts.some(p=>p.id===id))return;s.pendingGifts.push({id,name,kind,text});}
  const activities=[
    {interest:'动手制作',first:'用纸板做一架会转的风车',early:'试了三个大小的叶片，终于让风车在窗边转起来了',earlyEcho:'拿出去年剩下的纸板，这回自己给风车加了一个底座',
      project:'想做个能夹在床头的阅读灯，试了两次竹夹都往下掉',help:'给孩子找些废料，陪着试不同的夹法',later:'拿旧衣夹和软垫试了一遍，终于把灯夹稳了，合上书不用再摸黑下床',laterEcho:'把第一版歪掉的夹子也留着，后来做小书架时正好拿来固定木片'},
    {interest:'画画',first:'给常走的小路画一张地图',early:'把面馆、树和总在晒太阳的小猫都画进了地图',earlyEcho:'又画了一版地图，这回连雨天避开水坑的小路也标出来了',
      project:'想给校刊画一组插图，第一稿画完了，还没想好要不要投稿',help:'帮孩子找一位愿意看初稿的读者',later:'听过读者的意见，挑了自己最喜欢的一幅寄给校刊',laterEcho:'给你看新画的封面，纸上那扇窗户和家里的一模一样'},
    {interest:'自然观察',first:'去找屋檐下燕子衔来的泥',early:'在路对面看了一会儿鸟窝，回家凭记忆画出了它的位置',earlyEcho:'记住了去年见到燕子的日子，今年又在同一处张望了好几回',
      project:'想把附近的树认全，还拉了一位同学一起记它们什么时候开花',help:'陪孩子走一遍准备记录的路线',later:'选了三棵常见的树，给每一棵拍了第一张观察照',laterEcho:'把同一棵树四季的照片拼到一起，寄给了当初一起认树的同学'},
    {interest:'运动',first:'拿粉笔画条线，和邻居接力跑',early:'把起点画在树影下，跑了两轮又发明了一套传棒的暗号',earlyEcho:'发现新来的小朋友还不熟悉规则，跑前主动做了一遍示范',
      project:'想自己约一场周末球赛，又担心第一次来的同学坐冷板凳',help:'把找场地的办法告诉孩子',later:'问好了场地，和同学一起商量出每个人都能上场的轮换表',laterEcho:'如今开赛前总记得多带一件背心，留给第一次来的队友'},
    {interest:'讲故事',first:'给两只袜子做的手偶编一出戏',early:'一人换了三种嗓音，讲到一半自己先笑出了声',earlyEcho:'把去年的手偶找了出来，这回新添了一只总爱问路的小狐狸',
      project:'想把街坊的故事录成一段声音，写好了问题，还缺一位愿意开口的人',help:'让孩子先拿你试一次采访',later:'自己剪掉了长长的停顿，却特意保留了你们同时笑出来的那一段',laterEcho:'放给你听新录的一段采访，开头那句问候听着已经很自然了'}
  ];
  const childInterests=activities.map(a=>a.interest);
  const futures={
    '动手制作':['智能制造','设备维修','设备技术员'],
    '画画':['视觉设计','印刷制版','印务制作员'],
    '自然观察':['园艺','苗圃养护','苗木养护员'],
    '运动':['社会体育','运动场地维护','场馆运营员'],
    '讲故事':['编辑出版','音频剪辑','音频制作助理']
  };
  function childStatus(k){
    const p=k.nextStep;
    if(!p)return k.education==='大学在读'?'曾获大学录取':k.education||'';
    const [subject,trade,job]=futures[p.focus];
    if(p.route==='study')return p.completed?(p.school?p.school+' · ':'')+subject+'毕业 · '+job:(p.school?p.school+' · ':'')+subject+'在读'+(p.monthlyAllowance!=null?' · 每月生活费 '+money(p.monthlyAllowance):'');
    if(p.route==='apprentice')return p.completed?trade+'已出师 · '+job:trade+'学徒';
    return job+' · 已就业';
  }
  function validChildStep(l,k){
    const p=k.nextStep,age=l.age-k.birthAge;
    return p==null||age>=18&&Object.hasOwn(futures,p.focus)&&['study','apprentice','work'].includes(p.route)
      &&(p.support==null||['funds','time','own'].includes(p.support))
      &&(p.monthlyAllowance==null||Number.isInteger(p.monthlyAllowance)&&p.monthlyAllowance>=0&&p.monthlyAllowance<=6000&&p.route==='study')
      &&(p.completed==null||p.completed===true&&p.route!=='work'&&age>=(p.route==='study'?22:20));
  }
  function birthDecision(l,{dec,opt}){
    const spouse=l.spouse,age=l.age,count=l.kids.filter(k=>k.alive!==false).length;
    if(!spouse||spouse.alive===false||spouse.sex===l.sex||age<24||l.retired||count>=3||
      age-spouse.marriedAge<2||l.flags.familyMilestoneAge===age||l.flags.familyCrisisAge===age)return null;
    const motherAge=l.sex==='F'?age:age+(spouse.ageDiff||0);
    if(motherAge<22||motherAge>44)return null;
    const slot=l.kids.length+1,base=slot===1?'children':'children_'+slot;
    const youngest=l.kids.reduce((latest,k)=>Math.max(latest,k.joinedAge??k.birthAge),0);
    if(slot>1&&age-youngest<3+Math.floor(draw(l,0x46414d32+(slot-1)*71)*3))return null;
    const saved=l.kinship?.familyPlanning;
    let plan=saved?.marriedAge===spouse.marriedAge&&saved.slot===slot?saved:null;
    if(!plan&&l.done[base]){
      const previous=l.choices.findLast(c=>c.id===base);
      if(!previous||previous.age>=spouse.marriedAge&&previous.option!==0)return null;
      if(previous.age>=spouse.marriedAge)plan={attempts:1,nextAge:previous.age+2};
    }
    if(plan&&(plan.nextAge==null||plan.nextAge>age))return null;
    const id=plan||l.done[base]?'children_retry_'+slot+'_'+age:base;
    if(l.done[id])return null;
    const attempts=plan?.attempts||0,maxAttempts=3;
    const record=(nextAge,tries)=>{
      normalize(l).familyPlanning={marriedAge:spouse.marriedAge,slot,attempts:tries,nextAge};
      l.flags.familyMilestoneAge=age;
    };
    const canRetry=delay=>attempts+1<maxAttempts&&motherAge+delay<=44;
    const intro=attempts?spouse.name+'问起上次说好的事。你们把这两年的工作和家里能搭手的人重新想了一遍。':
      plan?spouse.name+'翻到两年前一起算的那页账，问你现在还怎么想。':
      count?'孩子在找自己小时候穿过的衣服。等孩子出门，'+spouse.name+'问你还想不想再要一个。':
      spouse.name+'在算每月家用，问你有没有想过要孩子。你们聊起白天谁能带，谁方便请假。';
    const options=[
      opt(count?'试着再要一个孩子':'试着要一个孩子','出生后需要安排照护，也会增加家用',()=>{
        const difficulty=attempts===0&&l.r.chance(.03);
        if(difficulty||!l.r.chance(motherAge<=36?.85:motherAge<=40?.68:.48)){
          const delay=difficulty?3:2,again=canRetry(delay);
          record(again?age+delay:null,attempts+1);
          if(difficulty){
            l.flags.fertilityDifficulty=true;l.flags.familyCrisisAge=age;
            return '等了几个月，还是没有消息。你们去了趟医院，先约了检查。'+(again?'你们说好过几年再谈。':'');
          }
          return '这次没怀上。'+(again?'你们约好过两年再聊这件事。':'眼下的日子先照旧过。');
        }
        record(null,attempts+1);
        const sex=l.r.chance(.5)?'M':'F';
        const names=G.CN_DATA.given[sex].map(n=>l.name.sei+n).filter(n=>!l.kids.some(k=>k.name===n));
        const child={name:l.r.pick(names),sex,birthAge:age};
        G.CNRaising?.develop(l,child,l.kids.length,0);
        l.kids.push(child);l.stats.happy+=9;
        return child.name+'出生了。出院前，'+spouse.name+'打了几个电话，想问问恢复上班以后谁能帮着带。';
      },count?1:4),
      opt(count?'现在这样就挺好':'决定不要孩子','和这位伴侣维持现有安排',()=>{
        record(null,attempts);l.stats.happy+=4;
        return count?'你们把小衣服收回去，其中几件留给了有需要的亲戚。':'你们说好了，还是喜欢现在两个人的日子。';
      },count?2:1)
    ];
    if(!plan&&motherAge<=42)options.push(opt('过两年再商量','保留打算，两年后再问一次',()=>{
      record(age+2,0);
      return '你们还想等手头的事安定一些，约好两年后再把这件事说开。';
    },count?1:1.4));
    return [dec(l,id,plan?'再谈一次孩子的事':count?'家里要不要再添一个孩子？':'现在想不想要孩子？',intro,options)];
  }
  function validFamilyPlan(l){
    const plan=l.kinship?.familyPlanning;
    return plan==null||
      Number.isInteger(plan.marriedAge)&&plan.marriedAge>=18&&plan.marriedAge<=l.age&&
      Number.isInteger(plan.slot)&&plan.slot>=1&&plan.slot<=l.kids.length+1&&
      Number.isInteger(plan.attempts)&&plan.attempts>=0&&plan.attempts<=3&&
      (plan.nextAge===null||Number.isInteger(plan.nextAge)&&plan.nextAge>plan.marriedAge&&plan.nextAge<=117);
  }
  const allowance=p=>p.route==='study'?2400:p.route==='apprentice'?1200:0;
  function childExpenses(l,includeMonthly=true){
    let basic=0,adult=0;
    const cost=Math.max(.75,Math.min(1.32,G.CNEconomy.profile(l).food/1450));
    for(const k of l.kids){
      if(k.alive===false)continue;
      const age=l.age-k.birthAge,p=k.nextStep;
      if(age<18)basic+=Math.round((age<6?11500:age<13?10000:12500)*cost);
      else if(!p){if(age<22&&(age>18||k.collegeChecked))basic+=16000;}
      else if(!p.completed&&age>18&&age<=(p.delayed?23:p.route==='study'?22:20)){
        if(p.monthlyAllowance!=null){if(includeMonthly)adult+=p.monthlyAllowance*12;}
        else if(p.support==='funds')adult+=allowance(p);
      }
    }
    return basic+Math.min(adult,Math.max(0,Math.floor(l.savings)));
  }
  function spouseIncome(l){
    const partner=l.spouse,age=l.age+(partner.ageDiff||0);
    const rate=age<36?.014:age<47?.007:age<58?.002:0;
    return Math.round((partner.income||40000)*(1+rate));
  }
  function laterExpenses(l,profile){
    const place=Math.max(.75,Math.min(1.3,profile.food/1450));
    function costs(age,health,careShare=1){
      if(age<45)return {medical:0,elderCare:0};
      const medical=Math.round(place*(780+(age-45)*118+Math.max(0,72-health)*88));
      const needCare=age>=76||age>=65&&health<48;
      const elderCare=needCare?Math.round(place*careShare*(2400+Math.max(0,age-75)*440+Math.max(0,60-health)*340)):0;
      return {medical,elderCare};
    }
    const livingWithChild=l.flags.livingWithChild;
    const sharesCare=livingWithChild&&l.kids.some(k=>k.id===livingWithChild.id&&k.alive!==false);
    const own=costs(l.age,l.stats.health,sharesCare ? .7 : 1);
    const partner=l.spouse;
    if(!partner||partner.alive===false)return own;
    const age=l.age+(partner.ageDiff||0);
    const shared=costs(age,Math.max(35,78-Math.max(0,age-55)*.7),.65);
    return {medical:own.medical+Math.round(shared.medical*.65),elderCare:own.elderCare+shared.elderCare};
  }
  function childPlan(l,child,index){
    const salt=0x43c210+child.birthAge*151;
    const base=Math.floor(draw(l,salt)*activities.length)+index;
    const exploreAge=7+Math.floor(draw(l,salt+index*17+1)*4);
    const projectAge=13+Math.floor(draw(l,salt+index*17+2)*3);
    return {base,exploreAge,projectAge,salt:salt+index*17};
  }
  function childDecisions(l,{dec,opt}){
    for(const [i,child] of l.kids.entries()){
      const age=l.age-child.birthAge;
      if(child.alive===false||age<7||age>15||l.age<=child.joinedAge)continue;
      const plan=childPlan(l,child,i),project=age===plan.projectAge;
      if(!project&&age!==plan.exploreAge)continue;
      const id=(project?'childProject_':'childExplore_')+child.id;
      if(l.done[id])continue;
      const remembered=activities.find(a=>a.interest===child.interest);
      const first=project&&remembered?remembered:activities[(plan.base+(project?2:0))%activities.length];
      const offset=1+Math.floor(draw(l,plan.salt+(project?4:3))*(activities.length-1));
      const second=activities[(activities.indexOf(first)+offset)%activities.length];
      const name=child.name;
      if(!project){
        return [dec(l,id,`${name}约你过周末`,`${age} 岁的${name}问你周末有没有空。孩子想${first.first}，也想${second.first}，问这回先做哪个。`,[
          ...[first,second].map(activity=>opt('一起'+activity.first,'给这个主意留一个下午',()=>{
            child.interest=activity.interest;l.stats.happy+=2;
            return `${name}${activity.early}。`;
          })),
          opt('先空出这一天，让孩子自由安排','孩子可以暂时没有固定爱好',()=>{delete child.interest;return `你没有催${name}做决定。那天你们临时绕了条没走过的路，回家路上还在交换各自听见的声音。`;})
        ])];
      }
      return [dec(l,id,`${name}问你周末能不能帮个忙`,`${name}${first.project}。这周末能腾出半天，孩子来问你还能不能一起做。`,[
        opt(first.help,'让孩子决定怎么往下做',()=>{child.interest=first.interest;l.stats.social+=2;return `${name}${first.later}。`;}),
        opt('留时间给孩子换个方向','试试'+second.interest,()=>{child.interest=second.interest;return `你听${name}把换方向的理由说完。说到新打算，${name}${second.project}。`;}),
        opt('支持孩子歇一阵','由孩子决定什么时候重新开始',()=>{delete child.interest;return `${name}松了口气，把这学期的安排划掉了一项。空出来的时间，有时用来见朋友，有时什么也不安排。`;})
      ])];
    }
    return null;
  }
  const childMilestones={
    3:['第一天去幼儿园，把午睡的小被子抱了一路','进幼儿园那天站在门口看了很久，最后主动牵住了老师的手','从幼儿园回来，一遍遍教你唱刚学会的半句儿歌'],
    6:['领了小学的第一套课本，认真地在封面写下姓名','刚上小学，就同前桌约好明天交换橡皮章','上小学后的第一件大事，是记住放学时你们碰面的那棵树'],
    12:['升入初中，第一次拿着课程表自己收拾第二天的书包','刚进初中，放学回来先讲班上新认识的朋友','初中开学后，花了几天才找出从教室到操场最近的那条路']
  };
  function childYear(l,child,i,age,log){
    if(l.age<=child.joinedAge||age<3||age>22)return;
    const plan=childPlan(l,child,i),name=child.name;
    const stories=age===12&&G.CNRaising?null:age===3&&l.rural?[
      '自己端着小凳到门边坐，等院里晒的衣服收回来',
      '跟家里人去邻居家，回来的时候两只手都攥着吃剩的半块馒头',
      '学着把晾衣夹夹到自己的衣服上。跑进屋的时候，家里人一眼看见领口那个黄色的夹子'
    ]:childMilestones[age];
    if(stories){
      const story=stories[(plan.base+Math.floor(draw(l,plan.salt+age)*stories.length))%stories.length];
      log(l,'family',name+story+'。','good');
    }
    const early=age===plan.exploreAge+1,teen=age===plan.projectAge+1;
    if(early||teen){
      const id=(early?'childExplore_':'childProject_')+child.id;
      const choice=l.choices.find(item=>item.id===id);
      if(!choice)return;
      const activity=activities.find(a=>a.interest===child.interest);
      if(activity){
        const oldRepair=teen&&l.choices.some(c=>c.id==='childProject_'+child.id&&c.label==='陪孩子去修车铺问问师傅');
        const follow=oldRepair?'把前一年用过的工具收进同一个盒子，借给同学时也没漏掉那把小扳手':teen?activity.laterEcho:activity.earlyEcho;
        log(l,'family',name+follow+'。','good');
      }else{
        const follow=early?'把一只装满小东西的铁盒递给你看：一张车票、半截彩绳，还有一片很薄的叶子。':'在散步时告诉你，最近原本排满的周末终于能和朋友见一面了。';
        log(l,'family',name+follow,'good');
      }
    }
    if(age===22&&!child.nextStep){
      const greetings=child.education==='大学在读'
        ?['正为毕业答辩作准备，约你当第一遍试讲的听众','发来毕业照，说终于轮到自己站到校门口拍这张照片了']
        :['自己张罗了一顿晚饭，请你来尝尝新学的菜','跟你聊起眼下的打算，有了几项想自己慢慢做成的事'];
      log(l,'family',name+greetings[Math.floor(draw(l,plan.salt+22)*greetings.length)]+'。','good');
    }
  }
  function year(l,log){
    const s=normalize(l),r=l.r;
    for(const [i,k] of l.kids.entries()){
      if(k.alive===false)continue;const age=l.age-k.birthAge;
      if(l.age>(k.joinedAge??k.birthAge)){
        G.CNRaising?.develop(l,k,i,age);
        G.CNRaising?.school(l,k,i,age,log);
      }
      if(age===18&&!k.collegeChecked){
        k.collegeChecked=true;
        const salt=0x61425+k.birthAge*13+i;
        const focus=k.interest||childInterests[Math.floor(draw(l,salt+1)*childInterests.length)];
        const chance=(k.schoolTrack==='高中'?.74:k.schoolTrack==='中职'?.35:.65)+((k.know??40)-40)*.006;
        const apprentice=(focus==='动手制作'?.75:.45)+((k.social??40)-40)*.004;
        const route=r.chance(Math.max(.12,Math.min(.94,chance)))?'study':draw(l,salt)<apprentice?'apprentice':'work';
        k.nextStep={route,focus};
        const [subject,trade,job]=futures[focus];
        const text=k.name+(k.interest?'提起小时候喜欢的'+k.interest+'，说':'说')+'：“'+
          (route==='study'?(G.CNRaising?.admission(l,k,i,subject)||'录取通知书到了，我想去读'+subject+'。'):
            (G.CNRaising?(k.schoolTrack==='中职'?'我打算先就业。':'这次大学没考上。'):'')+
            (route==='apprentice'?'我去看过师傅做活，想先当两年'+trade+'学徒。':'我面试过了，先从'+job+'做起。'))+'”';
        if(route==='study')k.education='大学在读';
        else{k.pref=l.pref;k.city=l.city;}
        enqueue(l,'college_'+k.id,k.name,route==='study'?'孩子升学':route==='apprentice'?'孩子学艺':'孩子就业',text);
        log(l,'family',text,'good');
      }
      const future=k.nextStep;
      if(future&&!future.completed&&future.route!=='work'&&age>=(future.route==='study'?(future.delayed?23:22):20)&&!G.CNRaising?.finishStudy(l,k,log)){
        future.completed=true;
        if(future.route==='study')k.education='大学毕业';
        const [subject,trade,job]=futures[future.focus];
        const echo=G.CNRaising?.finished(k)||(future.support==='time'?'你们还记得当年一起准备报到的那一天。':future.support==='funds'?'孩子还留着你当初资助买的那份用具。':'');
        log(l,'family',k.name+(future.route==='study'?'完成了'+subject+'学业':'结束了两年的'+trade+'学徒期')+'，开始做'+job+'。'+echo,'good');
      }
      childYear(l,k,i,age,log);
      if(age>=22&&!k.city){const p=r.chance(.6)?G.CN_DATA.provinces.find(p=>p.name===l.birthPref):r.pick(G.CN_DATA.provinces);k.pref=p.name;k.city=r.pick(p.cities);}
      if(age>=24&&age<=45&&!k.grandchild&&r.chance(.06)){const sex=r.chance(.5)?'M':'F';k.grandchild={name:l.name.sei+r.pick(G.CN_DATA.given[sex]),sex,birthAge:l.age};log(l,'family',`${k.name}家迎来了孩子${k.grandchild.name}，你成了祖辈。`,'good');}
      if(l.retired&&l.age>=(G.CNRaising?.retireAge(l)??0)+1&&k.grandchild&&l.age-k.grandchild.birthAge<=6&&!k.careChecked){k.careChecked=true;if(draw(l,0x51a6bf+k.birthAge*97+i*31)<.5&&!s.care&&!l.flags.livingWithChild)s.care={childId:k.id,name:k.name,pref:k.pref||l.pref,city:k.city||l.city,grandchild:k.grandchild.name,dueAge:l.age};}
    }
    if(G.CNSociety.bereaved(l))return;
    for(const [i,b] of l.fam.siblings.entries()){const age=l.age+b.age;if(b.alive!==false&&!b.married&&age>=22&&age<=45&&r.chance(.08)){b.married=true;const name=(b.sei||l.name.sei)+b.name;enqueue(l,'sibling_'+i,name,'兄弟姐妹婚礼',`${name}要结婚了，邀请你去喝喜酒。`);}}
    if(l.age>=23&&l.age<=45&&!l.flags.friendWeddingGift&&r.chance(.08)){const f=l.friends.find(f=>f.alive);if(f){l.flags.friendWeddingGift=true;f.married=true;enqueue(l,'friend_once',f.name,'朋友婚礼',`朋友${f.name}发来喜讯，邀请你参加婚礼。`);}}
  }
  function decisions(l,{dec,opt,log}){
    const s=normalize(l),a=s.adoption;
    const childcare=G.CNRaising?.careDecision(l,{dec,opt});if(childcare)return childcare;
    const allowanceAsk=G.CNRaising?.allowanceRequest(l,{dec,opt});if(allowanceAsk)return allowanceAsk;
    if(a&&l.age>=a.resultAge)return [dec(l,'adoption_'+a.age,'领养申请有了消息','上次家访以后又等了一阵。负责申请的人发来通知，请你按申请编号查结果。',[
      opt('查看结果','',l=>{s.adoption=null;if(!l.r.chance(l.stats.health>=50?.8:.45))return '这次申请暂时没有通过。你收好材料，准备把照料安排和生活条件再梳理一遍。';const age=a.childAge+1;l.kids.push({id:'adopted-'+a.age,name:a.name,sex:a.sex,birthAge:l.age-age,alive:true,adopted:true,joinedAge:l.age});l.stats.happy+=5;return `你迎来了 ${age} 岁的${a.name}。这是你们第一次一起回家，今后的日子要慢慢相互熟悉。`;})])];
    const c=s.care;
    if(c&&(c.dueAge==null||!l.choices.some(row=>row.age===l.age)))return [dec(l,'grandcare_'+c.childId+'_'+l.age,`${c.name}想请你帮忙带孩子`,`${c.name}打来电话：“我得回去上班了。${c.grandchild}白天没人看。你愿不愿来${c.city}住？先商量住多久，别把你的事也耽误了。”`,[
      opt(l.spouse?'和伴侣商量好，一起搬过去':'答应，搬过去帮忙照顾','搬到儿女家同住',l=>{const together=!!l.spouse;G.CNCareer.relocate(l,c.pref,c.city);l.properties.filter(p=>p.use==='self').forEach(p=>p.use='vacant');G.CNAssets.sync(l);l.flags.livesWithParents=false;l.flags.livingWithChild={id:c.childId,name:c.name,pref:c.pref,city:c.city};if(l.spouse){l.spouse.pref=c.pref;l.spouse.city=c.city;}s.care=null;return `你${together?'和伴侣一起':''}搬到了${c.city}的${c.name}家，开始帮忙照顾${c.grandchild}。原来的住处先保留下来，新的日常慢慢展开。`;}),
      opt('暂时不搬，按自己的节奏探望','保留目前的住处',l=>{s.care=null;return '你说明了自己的身体和生活安排，决定暂时不搬家。你们约好，有空时再去探望。';},2)])];
    const giftAt=s.pendingGifts.findIndex(p=>p.id.startsWith('college_')||!G.CNSociety.bereaved(l));
    const p=s.pendingGifts[giftAt];
    const removeGift=()=>s.pendingGifts.splice(giftAt,1);
    const child=p&&l.kids.find(k=>k.nextStep&&p.id==='college_'+k.id);
    if(child){
      const f=child.nextStep;
      if(f.route==='study'){
        const finish=monthly=>{f.monthlyAllowance=monthly;f.support=monthly?'funds':'own';removeGift();};
        const options=G.CNRaising?.allowanceOptions(l,child,opt,finish)||[1200,800,400,0].map(monthly=>opt(monthly?'每月给 '+money(monthly)+' 生活费':'由孩子自行安排生活费',
          monthly?'每学年最多 '+money(monthly*12)+'，按实际积蓄结算':'可以申请补助或利用课余时间打工',()=>{
            f.monthlyAllowance=monthly;f.support=monthly?'funds':'own';removeGift();
            return monthly?'你和'+child.name+'一起算了伙食和交通，约定每月给 '+money(monthly)+' 生活费。':'你和'+child.name+'把账算了一遍。孩子打算先问学校的勤工助学岗位，有变化再一起商量。';
          },monthly===800?2:1));
        return [dec(l,'gift_'+p.id,'选一份给'+child.name+'的大学生活费',p.text,options)];
      }
      const fee=amounts(l)[0],yearly=allowance(f);
      const options=[];
      const finish=how=>{f.support=how;removeGift();};
      if(l.savings>=fee)options.push(opt('按预算资助第一份用具',`现在送 ${money(fee)}`+(yearly?`，此后每年最多 ${money(yearly)}，至${f.route==='study'?'毕业':'出师'}，按可用积蓄量力给付`:'，以后的生活费由孩子自己安排'),l=>{
        if(!gift(l,{id:child.id,name:child.name},fee,p.kind)){finish('own');return '临出门重新核对预算，你们决定先各自安排，不勉强出钱。';}
        finish('funds');return '你把预算说清楚，让'+child.name+'自己挑最先用得上的东西。';
      }));
      options.push(opt('留出半天，陪孩子准备报到','社交 +3，往后的开支由孩子自行安排',l=>{
        finish('time');l.stats.social+=3;return '你和'+child.name+'把报到时间、要带的东西和过去怎么坐车都核对了一遍。第二天是孩子自己出的门。';
      }),opt('听完打算，尊重孩子独立安排','心情 +2，由孩子自行安排开支',l=>{
        finish('own');l.stats.happy+=2;return '你把自己的疑问问完，发现'+child.name+'早就想过好几遍了。你说好，有需要再来找你。';
      },2));
      return [dec(l,'gift_'+p.id,p.kind+' · 自己选的路',p.text,options)];
    }
    if(p){const options=amounts(l).filter(n=>n<=l.savings).map((n,i)=>opt(`包 ${money(n)} 红包`,'量力而行，送上祝福',l=>{removeGift();const ok=gift(l,{id:p.id,name:p.name},n,p.kind);return ok?`你给${p.name}包了 ${money(n)} 红包，认真送上这份祝福。`:'你重新看了看预算，决定先送上祝福。';},i===0?3:1));options.push(opt('先送上祝福，暂时不包红包','保留日常生活的预算',l=>{removeGift();return `你向${p.name}送上祝福，说明这次先不包红包。心意也留在了认真说出口的话里。`;}));return [dec(l,'gift_'+p.id,p.kind+' · 婚礼前要不要包红包',p.text,options)];}
    return childDecisions(l,{dec,opt});
  }
  const weddingDraw=(l,n)=>draw(l,0x287cb31+(l.partner.sinceAge||0)*59+n);
  const simpleWedding={bridePrice:0,dowry:0,home:false,car:false,flexible:true};
  function legacyWeddingTerms(l){
    if(!['M','F'].includes(l.partner.sex))return simpleWedding;
    const custom=weddingDraw(l,0),pressure=weddingDraw(l,1);
    if(custom<(l.origin.settlement==='城区'?.44:.37))return simpleWedding;
    return {
      bridePrice:[0,38000,68000,88000,128000][Math.floor(weddingDraw(l,2)*5)],
      dowry:[0,18000,38000,58000][Math.floor(weddingDraw(l,3)*4)],
      home:pressure>=.35,car:pressure>=.75||pressure<.15,
      flexible:weddingDraw(l,4)<.65
    };
  }
  // 2024 家乡问卷只用于金额档位和相对方向，权重是叙事参数。两家各自的意愿始终有更大影响。
  const customHigher=new Set(['江西省','福建省','浙江省']);
  const customLower=new Set(['四川省','云南省','贵州省','广东省','广西壮族自治区','西藏自治区','新疆维吾尔自治区']);
  function regionalTendency(home){
    if(customHigher.has(home.pref))return .18;
    if(home.pref==='山西省')return .08;
    return customLower.has(home.pref)?-.18:0;
  }
  // 2018 年发表的县域田野材料（数据页列有表 1）。借某位亲戚的旧婚事展开剧情。
  const countyWeddings={
    赣州:{county:'宁都县',amount:170000,detail:'有人把金饰和酒席另算，长辈拿出旧礼单，才发现当年说的数目各有口径。'},
    阜阳:{county:'临泉县',amount:110000,detail:'亲戚问起金饰和婚房，两个人却先把首付和月供写在了纸上。'},
    商丘:{county:'民权县',amount:100000,detail:'长辈还记得，那次两家光是商量先买车还是先安置住处，就跑了好几趟。'},
    庆阳:{county:'宁县',amount:150000,detail:'当年亲戚凑过钱才办成喜事。家里人翻起这笔旧账，也想知道你们能存下多少。'},
    固原:{county:'西吉县',amount:150000,detail:'那回礼金攒了好些年。说到你们这一回，桌上的人各自报出了能承担的数。'},
    中卫:{county:'海原县',amount:200000,detail:'亲戚记得当年也有人家办得很重。两家各自盘算，最后还是要看自己的日子怎么过。'}
  };
  function giftAmount(l,bride,groom,example){
    const variation=weddingDraw(l,2);
    if(variation<.09)return 0;
    if(example)return Math.round(example.amount*(.55+.9*(variation-.09)/.91)/1000)*1000;
    // 广东千村调查记录的是给付地的支出，只在两家同属相应广东农村片区时使用。
    if(bride.pref==='广东省'&&groom.pref===bride.pref&&bride.rural&&groom.rural){
      const west=groom.city==='湛江';
      if(west===(bride.city==='湛江')){
        const median=west?10000:30000;
        return Math.round(median*(.4+1.2*(variation-.09)/.91)/1000)*1000;
      }
    }
    const rank=(variation-.09)/.91+.75*regionalTendency(bride)+.25*regionalTendency(groom);
    const amounts=[10000,28000,50000,68000,88000,108000,128000,158000,188000,218000];
    const index=Math.max(0,Math.min(amounts.length-1,Math.floor(rank*amounts.length)));
    return amounts[index];
  }
  function weddingTerms(l,bride,groom){
    if(!l.partner.weddingRules)l.partner.weddingRules=l.partner.marriageReview!=null?1:2;
    if(l.partner.weddingRules===1)return legacyWeddingTerms(l);
    if(l.age>=60){
      if(weddingDraw(l,12)<.7)return simpleWedding;
      return {bridePrice:Math.max(10000,Math.round(giftAmount(l,bride,groom,null)/4000)*1000),
        dowry:0,home:weddingDraw(l,13)<.4,car:false,flexible:weddingDraw(l,4)<.65};
    }
    if(!['M','F'].includes(l.partner.sex)||weddingDraw(l,0)<(bride.rural?.26:.3))return simpleWedding;
    const localStory=Object.hasOwn(countyWeddings,bride.city)?countyWeddings[bride.city]:null;
    const matchesCounty=!bride.county||bride.county===localStory?.county;
    const example=bride.rural&&matchesCounty&&weddingDraw(l,9)<.4?localStory:null;
    const pressure=weddingDraw(l,1),price=giftAmount(l,bride,groom,example);
    // 陪嫁也可以为零，金额是本局女方家庭另行商量的预算。
    const dowryFactor=[0,0,.2,.4,.65,1][Math.floor(weddingDraw(l,3)*6)];
    return {
      bridePrice:price,dowry:Math.round(Math.max(18000,price)*dowryFactor/1000)*1000,
      home:pressure>=.35,car:pressure>=.75||pressure<.15,flexible:weddingDraw(l,4)<.65,example
    };
  }
  const here=(l,p)=>p&&G.CNEconomy.sameLocation(l,p);
  function shareableFamilyHome(l){
    const estate=l.fam.estate;
    return l.rural&&G.CNEngine.sameHome(l)&&!l.house&&estate?.homeValue>0&&!estate.homeSettled
      &&/自建房|与家人合住的老屋/.test(l.fam.home)
      &&(G.CNSociety.parentsAlive(l)||estate.keptVillageHome);
  }
  const weddingMoney=n=>n.toLocaleString('zh-CN')+' 元';
  function weddingPlan(l,terms){
    const pay=l.sex==='M'?terms.bridePrice:terms.dowry;
    const mode=l.age<=75?'loan':'cash';
    let home=null,car=null,available=true,canPayMortgage=true,otherShortfall=0;
    if(l.sex==='M'){
      if(terms.home&&!l.properties.some(p=>p.use==='self'&&here(l,p))){
        const vacant=l.properties.find(p=>p.use==='vacant'&&here(l,p));
        const cash=G.CNAssets.quote(l,'small','cash');
        const loan=G.CNAssets.quote(l,'small','loan');
        const canBorrow=G.CNAssets.canFinance(l,loan,'self');
        const homeMode=mode==='cash'||!canBorrow&&l.savings>=cash.down+cash.fees?'cash':'loan';
        const q=homeMode==='cash'?cash:loan;
        home=vacant?{action:'useHome',args:{id:vacant.id,use:'self'},cost:0,label:'把空置住房改为自住'}:{action:'buyHome',args:{size:'small',mode:homeMode,use:'self'},cost:q.down+q.fees,label:homeMode==='loan'?'购房首付及手续费':'全款购房及手续费'};
        available=!!vacant||l.properties.length<5;
        canPayMortgage=!!vacant||homeMode==='cash'||canBorrow;
      }
      if(terms.car&&!l.car){const c=G.CNAssets.cars[0];car={action:'buyCar',args:{id:c.id},cost:c.price,label:'全款买二手代步车'};}
    }else{
      const market=G.CNEconomy.profile(l),q=G.CNAssets.quote(l,'small',mode);
      const years=Math.max(0,l.age-l.partner.sinceAge);
      const otherBudget=Math.round(market.wage*(.5+weddingDraw(l,5)*2.2+years*.18));
      const homeCost=terms.home&&weddingDraw(l,6)>=.28?q.down+q.fees:0;
      const carCost=terms.car&&weddingDraw(l,7)>=.32?G.CNAssets.cars[0].price:0;
      otherShortfall=Math.max(0,terms.bridePrice+homeCost+carCost-otherBudget);
    }
    const shortfall=Math.max(0,pay+(home?.cost||0)+(car?.cost||0)-Math.max(0,l.savings));
    return {home,car,pay,shortfall,otherShortfall,available,canPayMortgage,ready:available&&canPayMortgage&&shortfall===0&&otherShortfall===0};
  }
  function weddingBudget(l,plan){
    const details=[plan.home,plan.car].filter(Boolean).map(p=>p.label+(p.cost?' '+weddingMoney(p.cost):''));
    if(plan.pay)details.push(`你需准备${l.sex==='M'?'彩礼':'陪嫁'} ${weddingMoney(plan.pay)}`);
    if(!plan.available)details.push('名下房产已满，暂时无法购置婚房');
    if(!plan.canPayMortgage)details.push('这份月供超过目前收入能承担的金额');
    if(plan.shortfall)details.push(`你的积蓄还差 ${weddingMoney(plan.shortfall)}`);
    if(plan.otherShortfall)details.push(`男方的预算还差 ${weddingMoney(plan.otherShortfall)}`);
    return details.join('，')||'双方可以按这份方案安排';
  }
  function recordWedding(l,terms){
    const out=l.sex==='M'?terms.bridePrice:terms.dowry,income=l.sex==='M'?terms.dowry:terms.bridePrice;
    const ceremony=Math.min(20000,Math.max(0,l.savings-out));
    l.savings+=income-out-ceremony;
    if(l.finances?.year!==l.year)return;
    const f=l.finances;
    for(const [field,amount] of Object.entries(l.sex==='M'?{bridePriceOut:out,dowryIn:income,weddingCost:ceremony}:{dowryOut:out,bridePriceIn:income,weddingCost:ceremony})){
      if(amount)f[field]=(f[field]||0)+amount;
    }
    f.expense+=out+ceremony;f.balance+=income-out-ceremony;
  }
  function breakUp(l,name,text){
    G.CNSociety.rememberEx(l,l.partner);l.partner=null;if(l.romance)l.romance.proposal=false;
    l.flags.familyCrisisAge=l.age;l.stats.happy-=7;
    return `${text}你和${name}最终选择了分手。`;
  }
  function delayWedding(l){
    l.partner.marriageReview=l.age+2;if(l.romance)l.romance.proposal=false;
  }
  function marry(l,terms,log){
    const plan=weddingPlan(l,terms),name=l.partner.name;
    if(!plan.ready||terms.familyHome&&!shareableFamilyHome(l)){delayWedding(l);return '眼下的预算或资产变了，这份方案没有办成。你们约好两年后再谈。';}
    for(const purchase of [plan.home,plan.car].filter(Boolean))G.CNAssets.transact(l,purchase.action,purchase.args,log);
    const partner={...l.partner};delete partner.marriageReview;
    recordWedding(l,terms);
    l.spouse={...partner,marriedAge:l.age};
    if(terms.familyHome||l.sex==='F'&&terms.home){
      l.spouse.maritalHome=G.CNEconomy.address(l);
      if(terms.familyHome)l.spouse.maritalHome.familyShared=true;
      l.flags.livesWithParents=!!terms.familyHome&&G.CNSociety.parentsAlive(l);delete l.flags.livingWithChild;
      l.properties.filter(p=>p.use==='self').forEach(p=>p.use='vacant');
      G.CNAssets.sync(l);l.done.housing=true;
    }
    if(l.sex==='F'&&terms.car)l.spouse.maritalCar=true;
    l.flags.familyMilestoneAge=l.age;l.partner=null;if(l.romance)l.romance.proposal=false;
    l.stats.happy+=10;l.stats.social+=6;
    const gifts=[terms.bridePrice&&`男方付了 ${money(terms.bridePrice)} 彩礼`,terms.dowry&&`女方带来 ${money(terms.dowry)} 现金陪嫁`].filter(Boolean);
    const housing=terms.familyHome?'家人腾出了村里老屋的一间房。你们住了进去，房子仍由家人共同保留。':terms.home?'你们商量好，婚后住进婚房。':'你们开始一起安排住处和生活开支。';
    return `你和${name}领了结婚证。${gifts.length?gifts.join('，')+'。':''}${housing}`;
  }
  function marriage(l,{dec,opt,log},proposal=false){
    const p=l.partner;
    if(!p||p.distance||p.alive===false||p.sex===l.sex||l.spouse||l.age-p.sinceAge<2||l.flags.familyCrisisAge===l.age||l.flags.familyMilestoneAge===l.age)return null;
    const review=p.marriageReview;
    const discussed=l.choices.some(c=>c.age>=p.sinceAge&&/^marriage(?:_|$)/.test(c.id));
    if(review>l.age||review==null&&!proposal&&(l.age<26||discussed))return null;
    const used=l.done.marriage||l.choices.some(c=>c.id==='marriage');
    const id=used?`marriage_${p.sinceAge}_${l.age}`:'marriage';
    if(l.done[id])return null;
    const home=G.CNSociety.hometown(l,p),own={pref:l.birthPref,city:l.birthCity,rural:l.origin.settlement!=='城区',county:l.birthVillage?.county};
    const terms=l.sex==='M'?weddingTerms(l,home,own):weddingTerms(l,own,home);
    const plan=weddingPlan(l,terms),budget=weddingBudget(l,plan);
    const customary=!!(terms.bridePrice||terms.dowry||terms.home||terms.car);
    const options=[];
    if(plan.ready)options.push(opt(customary?'同意原方案，办理结婚':'决定结婚',customary?budget:'按现有积蓄量力安排婚礼',l=>marry(l,terms,log),2));
    else options.push(opt(l.sex==='M'?'坦白办不到，维持各自条件':'坚持原方案，听听对方的答复',budget+(terms.flexible?'，有机会商量延期':'，家里坚持原条件，可能分手'),l=>{
      if(terms.flexible){
        if(review==null){delayWedding(l);return `双方摊开预算，发现原方案还办不到。${p.name}愿意再等等，你们两年后再商量。`;}
        delete l.partner.marriageReview;if(l.romance)l.romance.proposal=false;
        return '预算依然有缺口。你们选择继续交往，先不约结婚的日子。';
      }
      return breakUp(l,p.name,'房车或礼金的条件谈不下来，双方也无法接受继续等。');
    }));
    const propose=(proposal,base)=>{
      const chance=Math.min(.9,base+l.stats.social*.0025+(terms.flexible?.12:0));
      if(l.r.chance(chance))return marry(l,proposal,log);
      if(l.r.chance(.35))return breakUp(l,p.name,'两家没有接受新的方案。你们都认真想过，还是决定各自生活。');
      if(review==null){delayWedding(l);return '对方没有同意修改条件。你们暂时不办婚事，约好两年后再谈。';}
      delete p.marriageReview;if(l.romance)l.romance.proposal=false;
      return '这次提议仍然没有谈成。你们保留交往，各自再考虑一阵。';
    };
    const giftOnly={...terms,home:false,car:false};
    if(terms.home&&terms.flexible&&shareableFamilyHome(l)){
      const shared={...terms,home:false,familyHome:true};
      if(weddingPlan(l,shared).ready)options.push(opt('提议婚后住进自家村里的老屋','现有房间可长期使用，对方可能拒绝',()=>propose(shared,.55)));
    }
    if(terms.flexible&&(terms.home||terms.car)&&(terms.bridePrice||terms.dowry)&&weddingPlan(l,giftOnly).ready){
      options.push(opt('商量暂缓买房买车，礼金照约定','先安排住处，房车等有需要再添置',l=>marry(l,giftOnly,log),2));
    }
    if(terms.flexible&&terms.bridePrice>0){
      const compromise={...terms,bridePrice:Math.round(terms.bridePrice/2),dowry:Math.round(terms.dowry/2)};
      const revised=weddingPlan(l,compromise);
      if(revised.ready)options.push(opt('提议礼金各减半，留下周转的钱',
        `彩礼 ${weddingMoney(compromise.bridePrice)}，现金陪嫁 ${weddingMoney(compromise.dowry)}，对方可能拒绝`,
        ()=>propose(compromise,.42)));
    }
    if(customary)options.push(opt('商量简办，房车和礼金先放下','对方可能同意、暂缓婚事或分手',()=>propose(simpleWedding,.30),terms.flexible?2:1));
    if(review==null)options.push(opt('先继续交往，两年后再谈','保留关系，到时按新的积蓄和房车状况重算',l=>{
      delayWedding(l);return `${p.name}答应先把结婚的事放一放。你们约好两年后再谈。`;
    }));
    options.push(opt('暂时不考虑结婚，继续交往','以后有新的求婚再谈',l=>{
      delete l.partner.marriageReview;if(l.romance)l.romance.proposal=false;return '你们把结婚的计划暂时收起来，继续过自己的日子。';
    }));
    options.push(opt('分开，各自生活','结束这段交往',l=>breakUp(l,p.name,'你们承认彼此对婚后的生活有不同的期待。')));
    const place=G.CNSociety.hometownLabel(home);
    const memory=terms.example?`女方家说起${terms.example.county}亲戚早年办的喜事。${terms.example.detail}`:'两家吃过一顿饭，回去又各自算了一遍。今天把礼金、房子和车的条件放到了同一张纸上。';
    const text=customary?`${p.name}的家乡在${place}。${memory}`:`${p.name}在${place}长大。聊到结婚，对方提议把钱先留给日常开支，婚礼也可以办得简单些。`;
    const d=dec(l,id,review!=null?'两年后，再谈结婚':'谈婚论嫁',text,options);
    d.terms=customary?[
      terms.bridePrice?`男方准备彩礼 ${weddingMoney(terms.bridePrice)}。`:'两边都同意不收彩礼。',
      terms.dowry?`女方准备现金陪嫁 ${weddingMoney(terms.dowry)}。`:'女方家没有安排现金陪嫁。',
      ...(terms.home?[`女方希望男方在${G.CNEconomy.locationName(l)}有一套可以自住的婚房。`]:[]),
      ...(terms.car?['女方希望男方婚前备一辆日常代步车。']:[]),
      budget+'。'
    ]:['两边都同意不办彩礼和陪嫁，婚前也没有买房买车的要求。'];
    d.terms.push('婚礼开支从付清约定款项后的积蓄中安排，最多 20,000 元。');
    return [d];
  }
  const spouseHome=l=>here(l,l.spouse?.maritalHome);
  function residence(l){
    const child=l.flags.livingWithChild;
    const location=G.CNEconomy.locationName(l)+' · ';
    const housing=G.CNHousehold.housing(l);
    if(housing.kind==='upsize')return location+'全家换租 '+housing.rooms+' 居';
    if(child)return location+'和'+child.name+'一家同住';
    if(l.house)return location+l.house.name;
    if(spouseHome(l))return location+(l.spouse.maritalHome.familyShared?'婚后与家人约定使用的老屋':'与伴侣同住婚房');
    if(l.age>=18&&!l.job&&['univ','college','grad'].includes(l.edu.stage)&&l.age<(l.flags.gradAge||22))return location+(l.edu.campus?.lodging==='commute'&&G.CNEngine.sameHome(l)?'从家里通学':'在校住宿');
    if(l.villageFamily?.route==='moved'&&l.age<18)return location+'与务工家人在当地生活';
    if(l.flags.livesWithParents||G.CNLocal.isDependent(l)){
      return location+(G.CNEconomy.sameLocation(l,G.CNEconomy.parentAddress(l))?l.fam.home:'与家人在当地生活');
    }
    return location+(housing.kind==='shared'?'合租':'租住 '+housing.rooms+' 居');
  }
  G.CNFamily={normalize,amounts,recipients,request,year,decisions,birthDecision,marriage,spouseHome,residence,childInterests,childStatus,validChildStep,validFamilyPlan,childExpenses,spouseIncome,laterExpenses};
})(typeof window!=='undefined'?window:globalThis);
