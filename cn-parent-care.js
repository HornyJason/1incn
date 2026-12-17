/* 父母照护与家庭安排。病程和就医开销均为虚构剧情参数。 */
(function(G){
  'use strict';
  const variants=['steady','hidden','sudden','late'];
  const plans={
    leave:{name:'请假亲自陪护',annual:2400,wage:.75},
    share:{name:'与亲友轮流照护',annual:3600,wage:1},
    hire:{name:'请人上门照护',annual:10800,wage:1},
    return:{name:'搬回老家照护',annual:1800,wage:1},
    room:{name:'接到城里短住',annual:6800,wage:.9},
    remote:{name:'在外地协调照护',annual:900,wage:1}
  };
  const parent=key=>key==='father'?'爸爸':'妈妈';
  const relative=(l,key)=>l.fam[key==='father'?'mother':'father']?.alive?parent(key==='father'?'mother':'father'):
    l.fam.siblings.find(s=>s.alive!==false)?.name||'家里的亲友';
  const draw=(l,salt)=>G.CNQueer.draw(l.seed,salt);
  const money=n=>G.CNEngine.money(n);
  const localCost=(l,n)=>Math.round(n*(G.CNEras?.rates(l)?.daily??1));
  const estimate=(l,id)=>localCost(l,plans[id].annual);
  const model=l=>l.fam.parentCare;
  function year(l,log){
    const c=model(l);
    if(c){
      if(c.closed||!l.fam[c.key].alive)return;
      if(c.plan&&l.age>=c.reviewAge&&c.type!=='late'&&c.reviewed&&l.age>c.until){
        c.closed=true;
        log(l,'family','家里把下个月的陪诊排好了，你不用再每周请假。要是临时换日子，他们会先给你打个电话。');
      }
      return;
    }
    const start=36+Math.floor(draw(l,0x43415245)*16);
    if(l.age<start||l.age>54||draw(l,0x43415231)>.89||l.done.care)return;
    const living=['father','mother'].filter(k=>l.fam[k].alive);
    if(!living.length)return;
    const key=living[Math.floor(draw(l,0x43415250)*living.length)];
    let type=variants[Math.floor(draw(l,0x43415256)*variants.length)];
    if(type==='late'&&G.CNThreads?.parentSchedule?.(l,key,l.year+2)===false)type='hidden';
    l.fam.parentCare={key,type,onset:l.age};
    if(type==='steady')log(l,'family',parent(key)+'说菜场门口添了把长凳。最近走到那儿，总要先坐几分钟才能接着逛。');
    if(type==='hidden')log(l,'family',l.year<2012?'回家吃饭，'+parent(key)+'把桌上一沓纸收进抽屉，说赶紧洗手，汤要凉了。':
      '视频里，'+parent(key)+'把医院的袋子从桌上拿开，问你要不要看今天买的菜。');
    if(type==='sudden')log(l,'family',l.year<2000?relative(l,key)+'托人带了口信，让你赶紧往医院回个电话。':
      '你忙完手头的事才看到，'+relative(l,key)+'连着打了三个电话。','bad');
    if(type==='late')log(l,'family',relative(l,key)+(l.year<2012?'从医院打来电话。那头有人叫号，说到一半，电话里突然安静了。':'发来消息，请你找个安静的地方接电话。'),'bad');
  }
  function charge(l,n){
    l.savings-=n;
    if(l.finances?.year===l.year){
      l.finances.care=(l.finances.care||0)+n;l.finances.expense+=n;l.finances.balance-=n;
    }
  }
  function help(l,c){
    const other=c.key==='father'?'mother':'father';
    const sib=l.fam.siblings.find(s=>s.alive!==false);
    const neighbor=G.CNHomeStories?.careContact(l);
    if(sib)return sib.name+'愿意接其中几天';
    if(neighbor)return neighbor+'记得这家人的情况，愿意先搭一把手';
    if(G.CNHomeStories?.parentKnowsCity(l)&&l.fam[other].alive)return parent(other)+'还认得上次试住时走过的路，愿意过来接手几天';
    if(!l.fam.separation&&l.fam[other].alive&&l.fam[other].health>=(c.heard?62:70))return parent(other)+'愿意把自己能做的时段写下来';
    return '';
  }
  function intro(l,c,{dec,opt}){
    const who=parent(c.key);
    const cost=localCost(l,G.CNEngine.sameHome(l)?250:900);
    const text=c.type==='steady'?who+'把病历袋挂在门边。这阵子走路总要停下来歇歇，打算去医院看看，问你哪天有空。':
      (l.year<2012?'你去抽屉里找剪刀，碰到刚才收起来的那沓纸。全是复诊单，':'家里请你从抽屉拿根充电线。下面压着好几张复诊单，')+
      '最早一张是几个月前开的。'+who+'说之前一直自己去，打算等查清楚再说。';
    const d=dec(l,'careLead','这次要不要一起去医院',text,[
      opt('下回陪'+who+'去一趟','交通和请假开支 '+money(cost)+'，下次会一起商量',()=>{
        c.heard=true;charge(l,cost);
        return '等着叫号时，'+who+'把这几个月的事从头讲了一遍，最后才说：“你先别急着请长假，听听我怎么想的。”';
      },2),
      opt('先打电话问清，再把紧急联系人写好','暂时留在现居地，之后还能调整',()=>{
        c.heard=false;return '你记下下次去医院的日期，也先问清遇到急事应该打给谁。挂电话前，你们约定具体安排等本人想清楚再谈。';
      })]);
    d.presentation=c.type==='hidden'||l.year<2012?{kind:'sheet'}:{kind:'line',from:who,msgs:['这阵子我走远一点就得停下来歇歇。想挂个号问问，你这周哪天有空？']};
    return [d];
  }
  function arrangement(l,c,kit){
    const {dec,opt}=kit,who=parent(c.key),sender=relative(l,c.key);
    const main=c.type==='hidden'?who+'把几张复诊单摊开。下个月还有两趟，从家到车站的路一个人走不动了。':
      c.type==='steady'?who+'拿来一张复诊单，有几次正赶上工作日。'+(c.heard?'上回你陪着去了，这次还想有人陪。':'上次是自己去的，以后想找人一起听听医生怎么说。'):
      c.type==='sudden'?who+'在菜场晕倒，卖菜的邻居叫了救护车。'+sender+'已经在医院，说人醒了，医生开始和家里商量出院后的安排。':
      sender+'从医院打来电话。'+who+'这阵子吃不下饭，拖到这周才来查，医生说已经是癌症晚期。'+who+'想先讲讲回家住的事，再商量谁有空过来。';
    const options=[],helper=help(l,c),home=G.CNEconomy.returnHome(l);
    const annual=id=>money(estimate(l,id)),setup=localCost(l,2200);
    const set=(id)=>{
      c.plan=id;c.planAge=l.age;c.reviewAge=l.age+1;c.until=l.age+(c.type==='sudden'?1:3);
      if(c.type==='late')c.lastYear=c.onset+2;
    };
    options.push(opt(l.job&&!l.retired?'和单位商量减班，亲自陪护':'把自己的时间空出来陪护',
      (l.job&&!l.retired?'照护期间工资按 75% 到账，':'')+'每年预计 '+annual('leave'),()=>{
        set('leave');return '你把不能请假的几天标出来，其他时段亲自陪着。'+who+'请你每周照常留出一个自己的晚上。';
      },2));
    if(helper)options.push(opt('和家人或熟人轮班','保留工作，每年预计 '+annual('share')+'，要约好交接',()=>{
      set('share');return helper+'。你们把能接手的日子写进同一张表，还约好临时有事要提前告诉下一位。';
    },3));
    if(Math.max(0,l.savings)+Math.round(l.income*.2)>=estimate(l,'hire'))options.push(opt('出一笔钱，请人上门帮忙',
      '保留工作，每年预计 '+annual('hire'),()=>{
        set('hire');return '你把上门的时段和家里人核对好。前几次你打了电话确认，后来'+who+'自己也会说哪一段时间需要帮忙。';
      }));
    if(c.type==='sudden'&&home&&!l.rural&&(l.house||G.CNHomeStories?.parentKnowsCity(l))&&l.savings>=setup){
      const housing=G.CNHousehold.rentChange(l,{addParents:[c.key]});
      options.push(opt('接到城里短住，恢复后再商量',
        '安置费 '+money(setup)+'，照护每年 '+annual('room')+'。'+housing+(l.job&&!l.retired?'，照护期间工资按 90% 到账':''),()=>{
          charge(l,setup);set('room');
          c.home=G.CNEconomy.address(l);
          return who+'搬来和你住。'+housing+'。出门去医院的路，你们先一起走了一遍。';
        }));
    }
    if(home){
      const cost=G.CNEconomy.moveCost(l,home);
      if(l.savings>=cost)options.push(opt('搬回老家，住近一点',
        '安置费 '+money(cost)+'，此后每年预计 '+annual('return')+(l.job&&!G.CNEconomy.localCountyMove(l,home)?'，重新在当地求职':''),()=>{
          G.CNCareer.relocate(l,home.pref,home.city,home.rural,home.countySeat,home.town);
          charge(l,cost);set('return');
          return '你把一件件东西搬回老家，先找到了常放来回车票的地方。'+who+'把家里最安静的一间留给了你。';
        }));
    }
    options.push(opt('先留在现居地，安排应急联系',
      '保留工作和住处，每年预计 '+annual('remote'),()=>{
        set('remote');return '你给医院往返安排了备用联系人，也与'+who+'说好，哪一通电话需要你马上赶回。你暂时留在现在的地方。';
      }));
    const titles={hidden:'家里瞒着你的那几次复诊',steady:'以后谁陪着去复诊',sudden:'出院以后，怎么过日子',late:'有些事，得让爸妈自己决定'};
    const text=c.heard?'你们上次把各自的顾虑说开了。'+main:main;
    const d=dec(l,'parentCare',titles[c.type],text,options);
    if(l.year<2012)d.presentation={kind:'sheet'};
    else if(c.type==='sudden'||c.type==='late'){
      const patient=sender==='爸爸'||sender==='妈妈'?'你'+who[0]:who;
      const msgs=c.type==='sudden'
        ? ['我在医院。'+patient+'今天在菜场晕倒了，卖菜的人叫了救护车。','人已经醒了。等能回家，你看咱们怎么轮着过去？']
        : ['你现在能接电话吗？'+patient+'这阵子吃不下饭，今天来医院查了。','医生刚说是癌症晚期。'+patient+'想先回家住。你有空的话，回来一起听听怎么安排。'];
      d.presentation={kind:'call',from:sender,msgs};
    }
    else if(c.type==='hidden')d.presentation={kind:'notice',doc:'家里一起商量',from:who,msgs:[text]};
    else d.presentation={kind:'line',from:who,msgs:['我今天看过医生了。下个月还有几次复诊，我把日子发给你。','有几回最好找个人一起去。你帮我看看，哪几天家里能有人过去？']};
    return [d];
  }
  function review(l,c,{dec,opt}){
    const who=parent(c.key);
    const context={
      leave:(l.job&&!l.retired?'你在工作日挪出了时间，收入也比从前少了一截。':'你把不少时间挪给了家里。')+who+'发现你有几次把自己的事往后推。',
      share:'上周临时换了一次班。两个人都以为对方会过去，直到晚饭点，才知道那天谁也没去。',
      hire:'上门的人现在已经认得药盒了。'+who+'说取药可以请对方跑一趟，这次复诊还是想叫家里人来。',
      return:'你在老家住了快一年。原来那边的朋友约了个周末，问那几天有没有人替你搭把手。',
      room:'在你这边住了几个月，'+who+'已经能在附近自己走走，也开始问哪天可以回家。',
      remote:'那张应急联系人名单一直贴在桌边。你接了不少电话，有几回也在想，是不是有些话见面才好说。'
    }[c.plan];
    const serious=c.type==='late';
    const longTrip=serious&&!G.CNEngine.sameHome(l)&&['remote','hire'].includes(c.plan);
    const fare=longTrip?localCost(l,l.pref===l.birthPref?900:2800):0;
    const options=[];
    if(l.savings>=fare||fare===0)options.push(
      opt(serious?(longTrip?'买票回去，留一个晚上好好讲件旧事':'留一个晚上，说说想记住的事'):'照现在的办法再过一段',
        fare?'行程和短住 '+money(fare)+'，保留现有分工':'延续当前分工',()=>{
          if(fare)charge(l,fare);
          c.reviewed=true;c.memory=serious?(l.year<2012?'那晚写在旧照片背面的话':'那晚录下的语音'):null;
          if(c.type==='sudden')c.until=l.age+1;
          if(serious&&l.year<2012)return '你们聊起老照片里没拍全的那个人。'+who+'一边说，你一边在背面记下名字。写完才发现，纸上还挤着一行当年照相馆的地址。';
          return serious?'你照对方的意思，没有急着翻出合照。你们先聊一件以前以为早忘了的小事。':
            '你们把下一段的日子核对好，决定先保持现在的分工，有困难及时说出来。';
        },2));
    options.push(opt(longTrip?'把要紧的话留在电话里':'重新分工，把自己接不下的事说清楚',
      serious?'改为联络和协调，留下一段自己能掌握的相处时间':'结束现有长期安排，改为定期联系',()=>{
        c.reviewed=true;c.memory=serious?(longTrip?'最后一次长电话里记下的话':'临别前对方写下的几行字'):null;
        if(serious){c.plan='remote';c.planAge=l.age;}
        else c.closed=true;
        return longTrip?'你等到对方想接电话的时候拨过去，一直没有催。说到一半，谁也没想起原本还有一句什么要交代。':
          '你把自己能做和暂时做不到的事都说清楚。商量过后，家里人接下了其中一部分。';
      }));
    return [dec(l,'careReview',serious?'还有哪些事想当面说':'今年的陪护还要不要照旧',context,options)];
  }
  function decisions(l,kit){
    const c=model(l);
    if(!c||c.closed||!l.fam[c.key].alive)return null;
    if(c.plan)return l.age>=c.reviewAge&&!c.reviewed?review(l,c,kit):null;
    if(['steady','hidden'].includes(c.type)){
      if(!l.done.careLead)return intro(l,c,kit);
      if(l.age<=c.onset)return null;
    }
    return arrangement(l,c,kit);
  }
  function active(l){
    const c=model(l);
    return c?.plan&&!c.closed&&l.fam[c.key].alive&&l.age>c.planAge&&l.age<=c.until?c:null;
  }
  function annualCost(l){
    const c=model(l);
    if(!c?.plan)return null;
    const current=active(l);
    return current?estimate(l,current.plan):0;
  }
  const wageFactor=l=>active(l)?plans[active(l).plan].wage:1;
  const terminal=(l,key)=>model(l)?.key===key&&model(l).lastYear!=null&&l.age>=model(l).lastYear;
  function summary(l){
    const c=model(l);
    return c?.plan&&!c.closed&&l.fam[c.key].alive?parent(c.key)+' · '+plans[c.plan].name+' · 每年预计 '+money(estimate(l,c.plan)):'';
  }
  function valid(l){
    const c=model(l);
    if(c==null)return true;
    const age=n=>Number.isInteger(n)&&n>=30&&n<=118;
    return !!c&&['mother','father'].includes(c.key)&&variants.includes(c.type)&&age(c.onset)&&c.onset<=l.age&&
      (c.plan==null||Object.hasOwn(plans,c.plan)&&age(c.planAge)&&c.planAge<=l.age&&age(c.reviewAge)&&age(c.until)&&c.until>=c.reviewAge)&&
      (c.lastYear==null||c.type==='late'&&age(c.lastYear)&&c.lastYear===c.onset+2)&&
      (c.memory==null||typeof c.memory==='string'&&c.memory.length<=60)&&
      (c.home==null||G.CNHousehold.validAddress(c.home));
  }
  G.CNParentCare={year,decisions,annualCost,wageFactor,terminal,summary,valid};
})(typeof window==='undefined'?globalThis:window);
