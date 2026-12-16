(function(G){
  'use strict';
  const traits=[
    {name:'好胜',detail:'托人打听到了工作，心情 +3。'},
    {name:'恋家',detail:'见到家里人，心情多加 2 点。'},
    {name:'爱面子',detail:'托人找工作碰了钉子，心情 −3。'},
    {name:'心软',detail:'回绝亲友的请求，心情 −2。'},
    {name:'反骨',detail:'和伴侣起了争执，坚持己见，心情 +2。'},
    {name:'胆大',detail:'哪怕交情不深，你也敢开口。托人介绍工作时机会多些。'},
    {name:'敏感',detail:'和常走动的人谈心，心情 +2。'},
    {name:'知足',detail:'约个人见面，心情多加 2 点。'}
  ];
  const growingUp={
    ruralMarket:['胆大','敏感'],homeBreakfast:['心软','胆大'],homeKey:['胆大','恋家'],
    afterSchool_library:[null,'心软'],afterSchool_rehearsal:[null,'心软'],
    interest:[null,null,null,'反骨'],villageSkills:['好胜','恋家','知足'],
    juniorTutoring:['好胜'],highTutoring:['好胜'],ruralSummer:[null,'心软']
  };
  const bonds=['有了隔阂','生分','偶尔来往','聊得来','常走动','谈得深','有事能托付'];
  const money=amount=>G.CNEngine.money(amount);
  const esc=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
    .replaceAll('"','&quot;').replaceAll("'",'&#39;');
  function draw(life,id,salt){
    let hash=0x492ebe5d;
    for(const char of id)hash=Math.imul(hash^char.codePointAt(0),16777619);
    return G.CNQueer.draw(life.seed,hash+Math.imul(salt,6151));
  }
  const pick=(life,id,salt,items)=>items[Math.floor(draw(life,id,salt)*items.length)];
  function ensure(life){
    return life.people??={ties:[],habits:traits.map(()=>0),memories:[],plans:[],jobs:[]};
  }
  function trait(life){
    const born=pick(life,'self',0,traits);
    const scores=traits.map((item,index)=>(item===born?3:0)+(life.people?.habits[index]||0));
    for(const choice of life.choices){
      if(choice.age>=18)break;
      const habit=Object.hasOwn(growingUp,choice.id)&&growingUp[choice.id][choice.option];
      if(habit)scores[traits.findIndex(item=>item.name===habit)]+=2;
    }
    return traits[scores.indexOf(Math.max(...scores))];
  }
  function reinforce(life,name){
    const habits=ensure(life).habits;
    const index=traits.findIndex(item=>item.name===name);
    habits[index]=Math.min(100,habits[index]+1);
  }
  const tieFor=(life,id)=>life.people?.ties.find(row=>row.id===id);
  function partnerId(life,person){
    const linked=life.friends.find(friend=>G.CNSociety.isPartnerContact(life,friend));
    return linked?.id||'ex-'+(person.sinceAge??person.marriedAge??life.age)+'-'+person.name;
  }
  function bondLevel(life,id,kind,person){
    const tie=tieFor(life,id);
    const base=kind==='partner'||kind==='parent'||kind==='child'?4:person.role==='前任'?1:kind==='sibling'?3:2;
    if(!tie)return base;
    const years=life.age-Math.max(tie.last,person.lastContactAge??-1);
    const fading=kind==='friend'?Math.max(0,Math.floor(years/6)):0;
    return Math.max(Math.min(base,tie.bond),tie.bond-fading);
  }
  function relationshipFactor(life){
    const partner=life.spouse||life.partner;
    if(!partner||!life.people?.ties.length)return 1;
    const id=partnerId(life,partner);
    return [2.7,2.1,1.6,1.25,1,.75,.5][bondLevel(life,id,'partner',partner)];
  }
  const paths=[
    ['在印刷厂装订课本','接了学校的印刷活','开了间小印铺，常有人来印请柬','把印铺盘出去，自己还留了台裁纸机','文印店店员'],
    ['跟着师傅揉面','在早点铺掌勺','靠卖早点养家，下午两点准收摊','教年轻人发面，面粉撒得满围裙都是','面点学徒'],
    ['在花圃学扦插','租下了一小片苗圃','跟人合伙往外地送树苗','在家留了两盆当年自己嫁接的花','苗圃管护员'],
    ['在杂货店帮工','学着自己跑批发市场进货','把小店开到了车站旁边','碰上老顾客，还能说出人家爱吃哪种糖','门店理货员'],
    ['跟着跑货车','在货站管装卸','带着一班人跑短途运输','和以前一起出车的人约着下棋','货站调度员'],
    ['在裁缝铺学改裤脚','帮人做演出服','自己接活，专做新衣裳','还留着第一台缝纫机，偶尔给街坊改衣服','缝纫工'],
    ['在照相馆洗照片','跟人拍婚礼，周末常没空','给附近学校拍了十几届毕业照','替老同学修照片，常常修到睡过午觉的点','照相馆店员'],
    ['在饭店学配菜','在后厨管着十几个灶头','跟人搭伙开了家小饭馆','总有人想来学那道红烧鱼','后厨配菜员'],
    ['在戏班管道具','跟着剧团到处演出','靠做戏服和头饰养家','偶尔去戏园子，坐老位置，看年轻人唱戏','剧场场务']
  ];
  const earlierPaths=[
    ['跟着师傅学排字','在印刷厂管铅字','带徒弟装订课本','还留着刚进厂时用的那把尺子','印刷厂装订工'],
    ['在食堂帮忙择菜','往车间送午饭','在后厨管着两口大锅','逢年过节还会蒸两笼花馍','食堂帮厨'],
    ['在苗圃挑种子','学会了给果树嫁接','每到开春就忙着给人分树苗','屋前的枣树今年又挂了果','苗圃临时工'],
    ['在收购站学看秤','在供销社管布匹','把附近几户人家要的东西都记熟了','出门还是有人喊一声师傅','仓库保管员'],
    ['在车站检票','跟车送货，常到外县去','在运输队排车','在站门口晒太阳，见熟人就打个招呼','搬运工']
  ];
  function pathFor(life,id,year=life.year){
    if(year<1982)return pick(life,id,2,earlierPaths);
    if(id==='breakfast-kid')return paths[1];
    if(id==='zhou-402')return paths[5];
    return pick(life,id,2,paths);
  }
  function wishFor(life,entry){
    const past=life.people?.plans.find(plan=>plan.id===entry.id);
    if(past)return past.activity;
    const early=life.year<1982;
    const types=early?['board','film']:entry.age>=58?['choir','garden']:
      life.year<1995?['board','film','choir','garden']:['stall','course','choir','garden','run'];
    const preferred={敏感:'course',胆大:'stall',恋家:'garden',好胜:'run',爱面子:'choir'}[entry.trait];
    if(types.includes(preferred)&&draw(life,entry.id,33)<.45)return preferred;
    return pick(life,entry.id,12,types);
  }
  function news(life,entry){
    const {kind,id,age,person}=entry;
    if(person.alive===false)return '已故';
    if(kind==='parent'){
      const care=life.fam.parentCare;
      if(care?.key===id&&care.plan&&!care.closed&&life.age<=care.until)return '最近要去复诊';
      if(age<60)return person.job.title;
    }
    if(kind==='partner'){
      const held=life.people?.plans.find(plan=>plan.id===id);
      if(!held)return wishes[wishFor(life,entry)].news;
      if(!held.closed)return '最近在忙'+wishes[held.activity].hobby;
    }
    if(kind==='child'&&age<60){
      if(person.nextStep)return G.CNFamily.childStatus(person);
      if(age>=2&&age<6)return '喜欢拉着你到处看';
      if(person.interest)return '最近迷上了'+person.interest;
      if(person.schoolTrack)return '在读'+person.schoolTrack;
    }
    if(age<6)return age<2?'听到有人叫名字就扭头':'出门总往有小朋友的地方跑';
    if(age<18)return pick(life,id,Math.floor(age/3),age<12?
      ['一下课就往操场跑','在给班里的金鱼起名字','打算把最喜欢的书借给同桌','放学后常在门口等朋友一起走']:
      ['刚学会骑车，周末爱到处转','想参加校队，正在练长跑','最近爱写故事，结尾想了半个月','每天睡前听一段评书']);
    if(kind==='friend'||kind==='sibling'){
      if(id==='breakfast-kid'&&!life.done.homeBreakfastReturn)return '偶尔给家里的早点铺搭把手';
      return pathFor(life,id)[age<24?0:age<36?1:age<60?2:3];
    }
    const interests=age>=60?[
      '在跟邻居学唱戏，头一回分到了两句词','每天出门走一圈，路过菜摊就带点东西回来',
      '开始收拾家里的老照片，还差几个名字对不上','在找下棋的搭子，嫌楼下那几个人爱悔棋'
    ]:[
      '想试着摆个夜摊，最近在算本钱','看中一门周末课，担心上到一半没时间',
      '在攒路费，想趁放假出去看看','想学一道拿手菜，下次请朋友来家里吃'
    ];
    return pick(life,id,40+Math.floor(age/5),interests);
  }
  function contactNote(life,friend){
    const age=life.age+friend.ageDiff;
    if(age<18||friend.role==='前任'||friend.id==='other-life')return '';
    const report=news(life,{kind:'friend',id:friend.id,age,person:friend});
    const how=life.year<1995?'捎了封信回来':'来了一通电话';
    return how+'，说自己'+report+'。';
  }
  function roster(life,includeDead=false){
    const rows=[];
    const here=G.CNEconomy.address(life);
    const home=G.CNEconomy.parentAddress(life);
    const residents=G.CNHousehold.parentResidents(life);
    const at=age=>life.trail.findLast(place=>place.age<=age)||home;
    function add(id,kind,role,person,name,age,place){
      if(age<0||person.alive===false&&!includeDead||rows.some(row=>row.id===id))return;
      const near=place.city===here.city&&place.pref===here.pref;
      const entry={id,kind,role,person,name,age:person.alive===false&&Number.isInteger(person.deathAge)?person.deathAge:age,near,city:place.city,pref:place.pref,
        place:place.town?.name||place.countySeat||(place.rural?place.city+'乡下':place.city),
        bond:bondLevel(life,id,kind,person),trait:pick(life,id,1,traits).name};
      entry.news=news(life,entry);
      if(kind==='parent'&&rows.some(row=>row.news===entry.news)&&age>=60&&entry.news!=='已故'&&entry.news!=='最近要去复诊'){
        entry.news='想种两棵丝瓜，去隔壁要了几粒种子';
      }
      rows.push(entry);
    }
    const partner=life.spouse||life.partner;
    if(partner)add(partnerId(life,partner),'partner',life.spouse?'伴侣':'恋人',partner,partner.name,
      life.age+(partner.ageDiff||0),partner.distance||here);
    for(const key of ['father','mother']){
      const parent=life.fam[key],village=life.villageFamily;
      if(parent.unrecorded)continue;
      const away=life.age<18&&village?.away.includes(key)&&village.route!=='moved';
      const stayed=life.age<18&&village?.route==='moved'&&!village.away.includes(key);
      const place=residents.includes(key)?here:away?village.destination||home:stayed?G.CNEconomy.birthAddress(life):home;
      add(key,'parent',G.CNSociety.parentTitle(key,life),parent,(parent.sei||'')+parent.name,life.age+parent.age0,place);
    }
    life.kids.forEach((child,index)=>{
      const local=child.atParents||life.flags.livingWithChild?.id===child.id||!child.city;
      add('child-'+index,'child',child.sex==='F'?'女儿':'儿子',child,child.name,life.age-child.birthAge,local?here:child);
    });
    life.fam.siblings.forEach((sibling,index)=>{
      const role=sibling.age>0?(sibling.sex==='M'?'哥哥':'姐姐'):(sibling.sex==='M'?'弟弟':'妹妹');
      add('sibling-'+index,'sibling',role,sibling,(sibling.sei||life.name.sei)+sibling.name,life.age+sibling.age,home);
    });
    for(const friend of life.friends){
      const seen=G.CNSociety.firstSeen(friend);
      if(life.age<seen||G.CNSociety.isPartnerContact(life,friend))continue;
      const age=life.age+friend.ageDiff;
      const from=at(seen||friend.metAge||Math.max(0,friend.lastContactAge));
      const left=seen&&age>=22&&age<60&&draw(life,friend.id,3)<.38;
      const place=left?{pref:from.pref,city:G.CNEngine.province(from.pref).cities[0]}:from;
      const label=G.CNSociety.personLabel(friend,life);
      add(friend.id,'friend',label.slice(friend.name.length+1,-1),friend,friend.name,age,place);
    }
    return rows;
  }
  function remember(life,entry,change,text,important=false){
    const state=ensure(life);
    let tie=tieFor(life,entry.id);
    if(!tie){
      tie={id:entry.id};
      state.ties.push(tie);
    }
    tie.bond=Math.max(0,Math.min(6,entry.bond+change));
    tie.last=life.age;
    tie.text=text.slice(0,500);
    if(entry.kind==='friend')entry.person.lastContactAge=life.age;
    if(important){
      state.memories.push({age:life.age,id:entry.id,text:tie.text});
      if(state.memories.length>16)state.memories.shift();
    }
    return tie;
  }
  function favor(life,id,reason){
    const entry=roster(life).find(item=>item.id===id);
    if(!entry||!life.alive||!reason)return false;
    remember(life,entry,1,entry.name+'和你'+reason,true);
    return true;
  }
  const memories=life=>life.people?.memories||[];
  function cash(life,amount){
    life.savings+=amount;
    const books=life.finances;
    if(books?.year!==life.year)return;
    const field=amount<0?'homeStoryOut':'homeStoryIn';
    books[field]=(books[field]||0)+Math.abs(amount);
    books.balance+=amount;
    if(amount<0)books.expense-=amount;
  }
  const eligible=life=>life.alive&&life.age>=6&&!G.CNMissingChild?.separated(life)&&!G.CNCareerArcs?.confined(life);
  const expense=(life,n)=>G.CNPrices.cost(life,n);
  const fare=(life,entry)=>entry.near?0:expense(life,entry.pref===life.pref?450:900);
  const loan=(life,age=life.age)=>Math.round(expense({...life,year:life.born.y+age},2000)/100)*100;
  const studyGain=life=>Math.min(2,100-Math.round(life.stats.know));
  function need(life,entry){
    const tie=tieFor(life,entry.id);
    if(tie?.answered||entry.age<6||entry.role==='前任'||G.CNSociety.bereaved(life)||
        life.flags.familyCrisisAge===life.age)return null;
    if(life.age<18){
      if(life.age<8||!entry.near||entry.kind!=='friend'||entry.bond<3||Math.abs(life.age-entry.age)>2||
          life.people?.ties.some(item=>item.study))return null;
      return {action:'study',text:life.age<12?'“你帮我念题，我来算，一会儿再换过来，行吗？”':
        '“我攒了一本错题。你把你的也带来，放学咱俩挑着给对方讲？”',
        label:'放学一起做题',time:true,hint:(studyGain(life)>0?'知识 +'+studyGain(life)+'，':'')+'老同学会记得你帮过忙。'};
    }
    if(entry.kind==='parent'){
      const when=56+Math.floor(draw(life,entry.id,20)*12);
      if(entry.age<when||entry.age>when+3||life.fam.parentCare?.key===entry.id&&!life.fam.parentCare.closed)return null;
      const reunion=(entry.id==='father')===(draw(life,'parents',21)<.5);
      return {action:'trip',text:reunion?'“以前一起干活的人要聚一聚，我怕找不到地方。你能陪我去一趟吗？”':
        '“我想去小时候上学的地方看看。路都改了，你哪天陪我去找找？”',
        label:'陪'+entry.role+(reunion?'去见老朋友':'去找以前的小学'),cost:fare(life,entry)+expense(life,200),time:true,
        result:reunion?'你陪'+entry.role+'去见老朋友。好几个人只记得绰号，得先对着合照认一圈。':
          '你和'+entry.role+'在门口绕了两圈。校工说小学早搬走了，又给你们指了指那棵还在的老槐树。'};
    }
    if(entry.kind==='child'&&entry.age<=15){
      const when=7+Math.floor(draw(life,entry.id,27)*7);
      if(entry.age<when||entry.age>when+1)return null;
      if(entry.age>=12)return {action:'play',text:'“我报了八百米。你能来吗？快到终点了帮我看一眼时间。”',
        label:'去看校运会',time:true,result:entry.name+'跑过终点，弯着腰喘个不停。听说比上回快了两秒，直起身就去找老师报喜。'};
      return {action:'play',text:'“我们班周末演节目，你坐前面好不好？我一抬头就能看见你。”',
        label:'留出周末去看演出',time:true,result:entry.name+'一上台就朝第一排看。你举起手，孩子笑了一下，把话筒接了过去。'};
    }
    if(!['friend','sibling'].includes(entry.kind)||entry.age<23||entry.age>55||entry.bond<3)return null;
    if(!tie||life.age-tie.last>2)return null;
    const action=!entry.near||draw(life,entry.id,8)<.45?'lend':'help';
    if(life.people.ties.some(item=>item.request===action))return null;
    if(action==='lend'){
      const amount=loan(life);
      return {action:'lend',text:life.year<1995?'“老屋的瓦漏了，得趁天晴翻一遍。我手头还差 '+money(amount)+'，能匀我点吗？两年内还。”':
        '“房租得一次交半年，还差 '+money(amount)+'。你能借我周转一下吗？两年以内还你。”',
        label:'借出 '+money(amount),cost:amount,hint:'约好两年内还，可能收不回来。'};
    }
    return {action:'help',text:'“搬家的车约好了，就是大柜子我一个人抬不动。你周末能搭把手吗？”',
      label:'周末去帮忙搬家',time:true};
  }
  function actions(life,entry){
    const state=life.people||{},tie=tieFor(life,entry.id);
    const options=[];
    if(!eligible(life))return options;
    const plan=activePlan(life,entry);
    if(state.chat!==life.age&&entry.age>=5)options.push({action:'talk',
      label:plan&&plan.age<life.age?'问问'+wishes[plan.activity].hobby+'的事':entry.near?'聊会儿天':life.year<1995?'寄封信':'打个电话',
      hint:'今年可以找一个人谈心，不占空档。'});
    if(tie?.visit!==life.age&&(entry.near||life.age>=18)){
      const label=entry.near?(entry.kind==='partner'?'两个人出去吃晚饭':entry.age<5?'陪孩子玩':'一起走走'):'买票去'+entry.city;
      options.push({action:'visit',label,cost:fare(life,entry),time:true});
    }
    const request=need(life,entry);
    if(request)options.push(request,{action:'decline',label:'这回帮不上忙',hint:'这件事就到这里，对方会另想办法。'});
    if(life.age>=18&&!life.retired&&entry.near&&entry.age>=21&&entry.age<65&&entry.role!=='前任'&&['sibling','friend'].includes(entry.kind)&&
        state.asked!==life.age&&(tie?.asked==null||life.age-tie.asked>=4)){
      options.push({action:'work',label:'托人打听工作',hint:'每年只能托一个人。对方可能拒绝，推荐的岗位在当地求职时才有。'});
    }
    return options;
  }
  function activePlan(life,entry){
    if(entry.kind==='partner')return life.people?.plans.find(row=>!row.closed&&row.id===entry.id);
  }
  function freshLine(life,entry,lines){
    const previous=tieFor(life,entry.id)?.text;
    const unused=lines.filter(line=>line!==previous&&!life.log.some(row=>row.t===line));
    if(unused.length)return pick(life,entry.id,life.age+120,unused);
    return pick(life,entry.id,life.age+121,lines.filter(line=>line!==previous));
  }
  function conversation(life,entry){
    const who=entry.kind==='parent'?entry.role:entry.name;
    const plan=activePlan(life,entry);
    if(plan&&life.age>plan.age){
      const reply=wishes[plan.activity].reply;
      return who+(plan.route==='apart'?'有些意外：“你还记得这事啊？”过了一会儿，还是慢慢讲起来。':'说起最近的事。')+reply;
    }
    if(entry.age<2)return '你抱着'+who+'，扶着那只小手去摸窗上的雨点。玻璃上多了五个指头印。';
    if(entry.age<5)return freshLine(life,entry,[
      '你陪'+who+'把积木往高了搭。每倒一回，就得从头数一回。','你和'+who+'蹲在路边看蚂蚁搬家。回家一看，两双鞋上全是泥。',
      who+'非要给你讲睡前故事。讲到从前有座山，自己就睡着了。']);
    if(entry.role==='前任')return freshLine(life,entry,[
      who+'只说了句最近还好。你把原本想问的那几句话留在了心里。',who+'问起共同的朋友。你们小心地绕过了以前常去的地方。']);
    const lines=entry.age<18?[
      '把最近班里流行的顺口溜念给你听，后半段笑得一句都听不清。',
      '说起想养一只小狗，连名字都想了三个。','讲起上次跑接力时掉鞋的事，你们又笑了一阵。'
    ]:entry.kind==='partner'?[
      '想起头一次约会，突然问：“那天你等了我多久？”','问起你小时候最怕谁。聊到最后，两个人说的都是班主任。',
      '问你今天过得怎么样。你从早饭开始讲，讲到午饭才想起来问对方吃了没。'
    ]:entry.kind==='parent'?[
      '说你小时候认路全靠街口那家店。店名换了三回，你还叫着第一个名字。','问你吃得好不好，顺便教你怎么做小时候爱吃的那道菜。',
      '想不起你小时候哼的那支曲子了。你唱了两句，后半段就有人接上了。'
    ]:[
      '想知道你最近在忙什么。聊完才发现，上回说起这事已经是好几年前了。','跟你说起一个老熟人。你俩各记得半截名字，凑在一起才算认全了。',
      '说最近睡得早，天一亮就去买菜。还问你记不记得以前那家卖油条的。'
    ];
    const special=entry.id==='zhou-402'&&life.done.homeKeyAgain?'周姨提起你那本练习册。她说收拾屋子那天，光是分清哪本是谁的，就戴着老花镜看了一下午。':
      entry.id==='breakfast-kid'&&life.done.homeBreakfastReturn?'阿诚问你：“现在还不吃葱？”你说先报个价，看看一碗早饭涨了多少。':'';
    if(special&&!life.log.some(row=>row.t===special))return special;
    return freshLine(life,entry,lines.map(line=>who+line));
  }
  function recommend(life,entry,log){
    const state=ensure(life),self=trait(life).name;
    const learned=tieFor(life,entry.id)?.study==='helped';
    const trust=entry.bond*.13+life.stats.social*.003+(self==='胆大'?.16:0)+(entry.trait==='心软'?.12:0)+(learned?.18:0);
    state.asked=life.age;
    const ok=draw(life,entry.id,life.age+300)<Math.min(.96,trust);
    const title=pathFor(life,entry.id)[4];
    let text;
    if(ok){
      const place=G.CNEconomy.address(life);
      state.jobs=state.jobs.filter(job=>job.id!==entry.id&&life.age-job.age<=2);
      state.jobs.unshift({id:entry.id,name:entry.name,age:life.age,home:place});
      const start=learned?entry.name+'还记得放学一起做题的事：“有回你给我讲了三遍，我才算明白。”这回老同学':'';
      text=(start||entry.name)+'问到一个招'+title+'的地方，把你介绍给了管事的人。这份推荐在当地求职时能用到 '+(life.age+2)+' 岁。';
      if(self==='好胜')life.stats.happy+=3;
    }else{
      text=entry.name+(entry.bond<3?'好半天才回话：“咱们好久没联系了。你这几年做什么，我也说不上来。”':'打听了一圈，原先说要招人的地方已经招满了。');
      if(self==='爱面子')life.stats.happy-=3;
    }
    remember(life,entry,ok&&entry.bond>3?-1:0,text,ok).asked=life.age;
    reinforce(life,'胆大');
    log(life,'action',text,ok?'good':'neutral');
    return {ok:true,message:text};
  }
  function referrals(life,market=life){
    if(life.retired)return [];
    return (life.people?.jobs||[]).filter(job=>life.age-job.age<=2&&G.CNEconomy.sameLocation(market,job.home))
      .map(job=>({title:pathFor(life,job.id,life.born.y+job.age)[4],kind:'skilled',coefficient:1.17,
        source:job.name+'介绍',scope:'local',home:job.home,age:job.age}));
  }
  function act(life,args,log){
    const fail=message=>({ok:false,message});
    const entry=roster(life).find(row=>row.id===args?.id);
    const option=entry&&actions(life,entry).find(item=>item.action===args?.action);
    if(!option)return fail('这件事眼下办不了。');
    if(option.cost&&life.savings<option.cost)return fail('存款还不够。');
    if(option.time&&!G.CNEngine.useTime(life,option.label))return fail('今年的空档都排满了。');
    if(option.action==='work')return recommend(life,entry,log);
    const state=ensure(life),self=trait(life).name;
    if(option.cost)cash(life,-option.cost);
    const who=entry.kind==='parent'?entry.role:entry.name;
    let change=1,text;
    if(option.action==='talk'){
      state.chat=life.age;
      text=conversation(life,entry);
      if(entry.role==='前任')change=0;
      if(self==='敏感'&&entry.bond>=4)life.stats.happy+=2;
    }else if(option.action==='visit'){
      const distance=entry.kind==='partner'&&entry.person.distance;
      if(distance){distance.visitAge=life.age;distance.reviewAge=life.age;}
      if(!entry.near)text='你坐车去了'+entry.city+'。'+who+'来接你，路上就把接下来几顿吃什么都安排好了。';
      else if(entry.kind==='partner')text=freshLine(life,entry,[
        '你和'+who+'去吃晚饭。菜单翻了一遍，两个人还是点了上回那两道菜。',
        who+'点了碗面，跟老板要了两个碗。你把自己那份葱花全拨了过去。',
        '你和'+who+'找到一家新馆子。回来路上，连下回要点哪三道菜都商量好了。']);
      else if(entry.age<5)text=conversation(life,entry);
      else text=freshLine(life,entry,[
        '你和'+who+'走到路口又绕了一圈。说是散步，走到最后一人拎了一袋水果。',
        '你和'+who+'一路聊到天黑。走到岔路口，还在争刚才那只鸟到底叫什么。',
        '你和'+who+'在小摊前站了一会儿。谁也没带伞，雨停了才慢慢往回走。']);
      life.stats.happy+=self==='知足'||self==='恋家'&&entry.kind!=='friend'?5:3;
      change=2;
      reinforce(life,entry.kind==='friend'?'知足':'恋家');
    }else if(option.action==='decline'){
      text='你向'+who+'说了自己的难处。'+(entry.trait==='敏感'?'对方没再往下讲，过了一会儿才说好。':'对方说知道了，再想别的办法。');
      change=entry.trait==='敏感'?-1:0;
      if(self==='心软')life.stats.happy-=2;
      reinforce(life,'反骨');
    }else{
      reinforce(life,'心软');
      change=2;
      if(option.action==='study'){
        const gain=studyGain(life);
        life.stats.know+=4;
        text='你和'+who+'坐在窗边轮流讲题。有一道题，两个答案都对。你们一人拿着一本练习册，追出去让老师看。';
        if(gain>0)text+=' 知识 +'+gain+'。';
      }
      if(option.action==='trip'){
        text=option.result;
        const gain=Math.max(0,Math.min(3,Math.floor(100-entry.person.health)));
        entry.person.health+=gain;
        if(gain>0)text+=' '+who+'的健康 +'+gain+'。';
      }
      if(option.action==='play'){
        text=option.result;
        const previous=entry.person.social??30;
        entry.person.social=Math.min(100,previous+3);
        if(previous<100)text+=' '+who+'的社交 +'+(entry.person.social-previous)+'。';
      }
      if(option.action==='help')text='你和'+who+'把柜子拆开搬上了楼。收拾好屋子，墙角还剩下两颗螺丝。';
      if(option.action==='lend')text='你借给'+who+' '+money(option.cost)+'，约好在你 '+(life.age+2)+' 岁那年还清。';
    }
    if(option.cost)text+=' 存款 −'+money(option.cost)+'。';
    const request=option.action==='decline'?need(life,entry)?.action:option.action;
    const tie=remember(life,entry,change,text,!['talk','decline'].includes(option.action));
    if(option.action==='visit')tie.visit=life.age;
    else if(request==='study')tie.study=option.action==='decline'?'declined':'helped';
    else if(option.action!=='talk'){
      tie.answered=option.action;
      tie.request=request;
    }
    if(option.action==='lend')tie.repay=life.age+2;
    log(life,'action',text);
    return {ok:true,message:text};
  }
  const wishes={
    stall:{
      news:'想去早市摆摊，最近在算本钱',
      title:'周六早上，菜场门口还有个空摊',
      words:'“我烙的饼，街坊总让我多带两张。下个月有个摊子空出来，我想试试。就是得五点起床，你愿意陪我去吗？”',
      label:'一起出摊，分着做早饭',cost:600,
      start:'你们买了个二手炉子。第一天，天还没亮就有人来问能不能多放个蛋。',
      reply:'“有个大爷赶早班车，天天把零钱数好了，刚好够一个饼。今天还给我带了俩梨。”',
      end:'熟客一过来，你就知道该摊几个鸡蛋。分完账，你拿到 {pay}。',
      solo:'摆摊碰上了两回大雨，改成了有人订才烙。',hobby:'摊煎饼',income:3200
    },
    course:{
      news:'看中一门摄影课，担心上到一半没时间',
      title:'周末的课，还剩两个名额',
      words:'“我去夜校听了一节课，学怎么给人拍照。老师说接下来得每周六出去拍。你来不来？”',
      label:'报同一个班，周末出去拍照',cost:900,
      start:'你们只借到一台相机。老师让你们轮流拍，回去一看，一半拍的都是对方。',
      reply:'“老师说我拍的人太小了。我就往前挪了一步，人家看见我举相机，转身跑了。”',
      end:'你们替附近一家照相馆拍了几场婚礼。老板把 {pay}工钱交到你手里。',
      solo:'拍完了最后一组作业，请你从十张里面选一张挂在墙上。',hobby:'人像摄影',income:1800
    },
    choir:{
      news:'爱听戏，想自己上台试一回',
      title:'下半年要排一出戏',
      words:'“昨天去看票友唱戏，被拉去试了一段。下半年每周排两次，缺个敲锣的。跟我去凑个热闹？”',
      label:'跟着学锣鼓，空出两个晚上',cost:0,
      start:'头一回排练，你光顾着听唱，最后一声锣还是旁边的人帮忙补上的。',
      reply:'“这回有两句词。一紧张我连前头那个人的词也唱了，台上一下子没人出声。”',
      end:'这回你一敲锣，台上的人就知道该出场了。散场后你们一起坐在台阶上卸妆。',
      solo:'上了台，给你留了两张前排的票。',hobby:'戏曲锣鼓',income:0
    },
    board:{
      news:'在练写粉笔字，想去帮着出黑板报',
      title:'黑板报缺个画画的',
      words:'“他们让我写黑板报，我这字还行，画可真拿不出手。礼拜天你跟我去一趟？”',
      label:'去给黑板报画花边',cost:0,
      start:'你在黑板四角各画了一朵花。写到最后还差两行，右下角那朵先擦掉了。',
      reply:'“粉笔头短得抓不住，我给它套了小半截竹管，一直能写到头。”',
      end:'这回有人请你们去写门口的红榜，你带上了自己攒的一盒短粉笔。',
      solo:'学会了用白粉笔画牡丹。现在出黑板报，一个人就够了。',hobby:'画板报',income:0
    },
    film:{
      news:'认识了放映员，想跟着去放电影',
      title:'今晚谁去扯幕布',
      words:'“放映员喊我去搭把手。你来不来？电影散场了咱们还得一起收幕布。”',
      label:'和放映员一起去布置场地',cost:0,
      start:'一阵风把人脸吹得忽大忽小。你捏住幕布底下那个角，后头的小孩也过来帮着拉。',
      reply:'“有个小孩问我，没放完的那半截电影是不是夜里也得留个人盯着。”',
      end:'你们合放的最后一场电影散了。回去路上，两个人从头到尾把台词对了一遍。',
      solo:'已经能独自放完一整场电影了。你坐到后排，一回头就看见了那束光。',hobby:'电影放映',income:0
    },
    garden:{
      news:'攒了一袋花种，想找个地方种下去',
      title:'楼下有人在分花苗',
      words:'“街坊说好轮流照看这片花。我有时候得出门，你肯不肯替我浇几趟水？”',
      label:'两个人轮班浇花',cost:0,
      start:'你把浇水的日子记在挂历上。头一天赶上下雨，算是谁都没轮着。',
      reply:'“你猜门口那棵是谁种的？没人承认。大伙儿都等着看它能开出什么花。”',
      end:'花开了。隔壁要办喜事，来剪了两枝月季，隔天送回来一把喜糖。',
      solo:'从隔壁借了根水管，平时出门也有人接手照看。',hobby:'养花',income:0
    },
    run:{
      news:'晚饭后开始慢跑，打算报一次比赛',
      title:'报名表还缺一个名字',
      words:'“我想报两人接力，第一棒我来。你能不能陪我练练，跑后一棒？”',
      label:'报上名，晚饭后一起跑',cost:200,
      start:'头一次交棒，你们俩都忘了该伸哪只手，差点撞了满怀。',
      reply:'“今天换了双鞋，跑完才发现，两只鞋垫都塞在一只鞋里了。”',
      end:'这回交棒，你连头都没回。跑过终点后，身后那声加油还没喊完。',
      solo:'在队里找到了搭档，接力跑完，两个人一块儿拄着膝盖喘气。',hobby:'接力跑',income:0
    }
  };
  function decisions(life,{dec,opt}){
    const partner=life.spouse||life.partner;
    if(!partner||partner.distance||partner.alive===false||life.age<20||!eligible(life)||
        life.flags.familyCrisisAge===life.age||life.flags.familyMilestoneAge===life.age||
        G.CNSociety.bereaved(life)||G.CNCareerArcs?.active(life))return null;
    const since=partner.sinceAge??partner.marriedAge;
    if(!Number.isInteger(since)||life.done['together_'+since]||life.age-since<2||life.age-since>9)return null;
    const plans=life.people?.plans||[];
    if(plans.length>=2||plans.length&&life.age-plans.at(-1).age<8)return null;
    const id=partnerId(life,partner);
    if(plans.some(plan=>plan.id===id)||life.age-since<2+Math.floor(draw(life,id,11)*4))return null;
    const entry=roster(life).find(row=>row.kind==='partner');
    if(!entry)return null;
    const activity=wishFor(life,entry);
    const wish={...wishes[activity],cost:expense(life,wishes[activity].cost)};
    const choose=(route,text,change)=>{
      if(route==='both'){
        if((wish.cost>0&&life.savings<wish.cost)||!G.CNEngine.useTime(life,wish.label))return '你们又算了一遍，商量好这次各自安排。';
        if(wish.cost)cash(life,-wish.cost);
        reinforce(life,'胆大');
      }
      if(route==='apart'){
        life.stats.happy+=trait(life).name==='反骨'?2:-2;
        reinforce(life,'反骨');
      }
      ensure(life).plans.push({age:life.age,id,activity,route});
      remember(life,entry,change,entry.name+'提起了'+wish.hobby+'。'+text,true);
      return text;
    };
    const options=[];
    if(G.CNEngine.freeTime(life)&&(wish.cost===0||life.savings>=wish.cost)){
      options.push(opt(wish.label,'占 1 个空档'+(wish.cost?'，花 '+money(wish.cost):'')+'，两年后再看进展',
        ()=>choose('both',wish.start,1),2));
    }
    options.push(opt('“你先去，回头讲给我听。”','各忙各的，明年可以主动问起这件事',
      ()=>choose('solo',partner.name+'答应试一试。你们约好，忙完了再一起吃顿饭。',0),2));
    options.push(opt('“咱俩难得休息，我还是想一起过。”','对方也有自己的打算，可能吵起来',
      ()=>choose('apart',partner.name+'把日历翻给你看：“上回你临时有事，我也没拦着你啊。”这次谁也没让步。',-2)));
    return [dec(life,'together_'+since,wish.title,partner.name+'问你：'+wish.words,options)];
  }
  function settlePlan(life,plan,entry,log){
    plan.closed=true;
    if(!entry||entry.kind!=='partner')return;
    const wish=wishes[plan.activity];
    let text,change=0;
    if(plan.route==='both'){
      if(wish.income)cash(life,expense(life,wish.income));
      if(!life.hobbies.includes(wish.hobby))life.hobbies.push(wish.hobby);
      const activity={run:'练接力',garden:'浇花',film:'放电影',choir:'排戏',stall:'出摊',board:'出板报',course:'学摄影'};
      text='你和'+entry.name+'一起'+activity[plan.activity]+'，已经两年了。'+wish.end.replace('{pay}',money(expense(life,wish.income)));
      change=1;
    }else{
      const followed=tieFor(life,entry.id)?.last>plan.age;
      text=entry.name+wish.solo+(followed?'上回聊的事还没说完，今天吃饭又接着聊。':
        plan.route==='apart'?'你们闹别扭以后一直没谈过这事。消息还是从熟人那里听来的。':'说好一起吃的那顿饭，一拖就是两年。');
      change=followed?1:-1;
    }
    life.stats.happy+=change>0?4:-3;
    remember(life,entry,change,text,true);
    log(life,'family',text,change>0?'good':'neutral');
  }
  function year(life,log){
    const state=ensure(life);
    if(life.age<6||state.tick===life.age)return;
    state.tick=life.age;
    if(life.age%2===0){
      const habit={事业:'好胜',学习:'好胜',家人:'恋家',兴趣:'敏感',健康:'知足'}[life.focus];
      if(habit)reinforce(life,habit);
    }
    const due=state.plans.find(plan=>!plan.closed&&life.age>=plan.age+2);
    const repayments=state.ties.filter(tie=>life.age>=tie.repay);
    const family=life.focus==='家人'&&life.age%4===0&&!G.CNSociety.bereaved(life);
    if(!due&&!repayments.length&&!family)return;
    const contacts=roster(life);
    for(const tie of repayments){
      const amount=loan(life,tie.repay-2);
      delete tie.repay;
      const entry=contacts.find(row=>row.id===tie.id);
      if(!entry){
        log(life,'family','当初借出去的 '+money(amount)+'没能收回来。');
        continue;
      }
      const paid=draw(life,tie.id,13)<(entry.bond>=5?.8:.5);
      const text=entry.name+(paid?'把借的 '+money(amount)+'还了。你翻出那张借条，当面撕成了两半。':
        '说钱还没凑齐。过完年，你就再也没提那 '+money(amount)+'。');
      if(paid)cash(life,amount);
      remember(life,entry,paid?1:-2,text,true);
      log(life,'money',text,paid?'good':'bad');
    }
    if(due&&!G.CNSociety.bereaved(life))settlePlan(life,due,contacts.find(row=>row.id===due.id),log);
    if(family&&!due&&!repayments.length){
      const kin=contacts.filter(row=>row.kind!=='friend'&&row.age>=6);
      if(kin.length){
        const relative=pick(life,'family',life.age,kin);
        const text=conversation(life,relative);
        remember(life,relative,1,text);
        if(life.age%8===0)log(life,'family',text);
      }
    }
  }
  function render(life){
    if(!eligible(life))return '<p>眼下还联系不上家里。</p>';
    const self=trait(life),contacts=roster(life);
    const free=G.CNEngine.freeTime(life);
    const introduction='<h4>这几年的你</h4><div class="cn-asset-status"><b>'+self.name+'</b><span>'+self.detail+'</span></div>'+
      '<p class="small muted">小时候的选择、这些年最上心的事、常和谁走动，都会影响性格。</p>';
    const offers=referrals(life).map(job=>'<p>'+esc(job.source)+' · '+esc(job.title)+'，可用到 '+(job.age+2)+' 岁</p>').join('');
    const cards=contacts.map(entry=>{
      const tie=tieFor(life,entry.id);
      const request=need(life,entry);
      const status=entry.kind==='partner'&&life.year<2016?
        (G.CNFamily.spouseOnlyChild(life)?'独生子女':'有兄弟姐妹')+' · '+entry.news:entry.news;
      const buttons=actions(life,entry).map(option=>{
        const details=[option.cost?money(option.cost):'',option.time?'占 1 个空档':''].filter(Boolean).join('，');
        const blocked=option.time&&!free||option.cost>0&&option.cost>life.savings;
        const label=option.label+(option.cost&&option.action!=='lend'?' · '+money(option.cost):'');
        const args=JSON.stringify({id:entry.id,action:option.action});
        const hint=[details,option.hint].filter(Boolean).join('。');
        return '<button type="button" class="ghost small" data-asset="people" data-args="'+esc(args)+'" data-confirm="'+esc(hint)+'"'+(blocked?' disabled':'')+'>'+esc(label)+'</button>';
      }).join('');
      return '<details class="cn-move" data-open-key="people-'+esc(entry.id)+'"><summary>'+esc(entry.name)+'（'+esc(entry.role)+'） · '+(request?'有事找你':bonds[entry.bond])+'</summary>'+
        '<p class="small muted">'+esc(entry.age)+' 岁 · '+esc(entry.place)+' · '+entry.trait+(request?' · '+bonds[entry.bond]:'')+'</p><p>'+esc(status)+'</p>'+
        (tie?'<p class="small">你 '+tie.last+' 岁时　'+esc(tie.text)+'</p>':'')+
        (request?'<p>'+esc(request.text)+'</p>':'')+
        (tie?.repay?'<p>借出 '+money(loan(life,tie.repay-2))+'，约好你 '+tie.repay+' 岁那年还。</p>':'')+
        (G.CNLiving?.contact(life,entry)||'')+(buttons?'<div class="mopts">'+buttons+'</div>':'')+'</details>';
    });
    const chat=life.people?.chat===life.age?'今年已经找人谈过心了。':'每年能找一个人谈心。';
    return introduction+offers+'<h4>想找谁？</h4><p class="small muted">'+chat+'见面、帮忙占 1 个空档，今年还剩 '+free+' 个。</p>'+cards.join('');
  }
  function valid(life){
    const state=life.people;
    if(state==null)return true;
    const number=(value,limit)=>Number.isInteger(value)&&value>=0&&value<=limit;
    const age=value=>number(value,life.age);
    const text=value=>typeof value==='string'&&value.length<=500;
    const ties=state.ties;
    if(!Array.isArray(ties)||ties.length>100||ties.some(tie=>!tie||!text(tie.id)))return false;
    const ids=new Set(ties.map(tie=>tie.id));
    const list=(rows,limit,check)=>Array.isArray(rows)&&rows.length<=limit&&rows.every(row=>row&&ids.has(row.id)&&age(row.age)&&check(row));
    return [state.chat,state.asked,state.tick].every(value=>value==null||age(value))&&
      Array.isArray(state.habits)&&state.habits.length===traits.length&&state.habits.every(value=>number(value,100))&&
      list(state.jobs,3,row=>text(row.name)&&G.CNHousehold.validAddress(row.home))&&
      list(state.memories,16,row=>text(row.text))&&
      list(state.plans,2,row=>text(row.activity)&&Object.hasOwn(wishes,row.activity)&&['apart','solo','both'].includes(row.route)&&
        (row.closed==null||row.closed===true))&&
      ties.every(tie=>age(tie.last)&&number(tie.bond,6)&&
        text(tie.text)&&(tie.visit==null||age(tie.visit))&&(tie.asked==null||age(tie.asked))&&
        (tie.answered==null||['trip','play','help','decline','lend'].includes(tie.answered))&&
        (tie.study==null||['declined','helped'].includes(tie.study))&&
        (tie.request==null||['trip','play','help','lend'].includes(tie.request))&&
        (tie.repay==null||tie.answered==='lend'&&number(tie.repay,life.age+2)))&&
      ids.size===ties.length;
  }
  G.CNPeople={remember,ensure,valid,roster,trait,memories,year,decisions,render,act,favor,referrals,relationshipFactor,contactNote};
})(typeof window==='undefined'?globalThis:window);
