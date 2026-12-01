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
  const model=l=>l.fam.parentCare;
  function year(l,log){
    const c=model(l);
    if(c){
      if(c.closed||!l.fam[c.key].alive)return;
      if(c.plan&&l.age>=c.reviewAge&&c.type!=='late'&&c.reviewed&&l.age>c.until){
        c.closed=true;
        log(l,'family','家人逐步接手了日常安排。你们约好，等情况有变化再摊开来商量。');
      }
      return;
    }
    const start=36+Math.floor(draw(l,0x43415245)*16);
    if(l.age<start||l.age>54||draw(l,0x43415231)>.89||l.done.care)return;
    const living=['father','mother'].filter(k=>l.fam[k].alive);
    if(!living.length)return;
    const key=living[Math.floor(draw(l,0x43415250)*living.length)];
    const type=variants[Math.floor(draw(l,0x43415256)*variants.length)];
    l.fam.parentCare={key,type,onset:l.age};
    if(type==='steady')log(l,'family',parent(key)+'说近来走到菜场得歇一趟。以前天天经过的路，这几个月走得慢了。');
    if(type==='hidden')log(l,'family','视频通话时，'+parent(key)+'把桌上一张单子顺手塞到了杯底，只问你工作忙不忙。');
    if(type==='sudden')log(l,'family','你忙完手头的事才看到，'+relative(l,key)+'连着打了三个电话。','bad');
    if(type==='late')log(l,'family',relative(l,key)+'发来消息，请你找个安静的地方接电话。','bad');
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
    const text=c.type==='steady'?who+'把病历袋和鞋并排放在门口。最近走远一点总觉得吃力，想去医院问一问，又怕耽误你。':
      '回家拿充电线的时候，你翻到了几张不同日期的复诊单。'+who+'承认这阵子一直自己去医院，本来想等事情清楚再告诉你。';
    const d=dec(l,'careLead','桌上的病历袋',text,[
      opt('找个时间回去，先听本人怎么说','交通和请假开支 '+money(G.CNEngine.sameHome(l)?250:900)+'，下次会一起商量',()=>{
        c.heard=true;charge(l,G.CNEngine.sameHome(l)?250:900);
        return '你们找了个吃完饭的晚上，把最近几次去医院的经过慢慢说清。'+who+'也讲了自己最怕你知道以后会替自己决定什么。';
      },2),
      opt('先打电话问清，再把紧急联系人写好','暂时留在现居地，之后还能调整',()=>{
        c.heard=false;return '你记下下次去医院的日期，也先问清遇到急事应该打给谁。挂电话前，你们约定具体安排等本人想清楚再谈。';
      })]);
    d.presentation=c.type==='hidden'?{kind:'sheet'}:{kind:'line',from:who,msgs:[text]};
    return [d];
  }
  function arrangement(l,c,kit){
    const {dec,opt}=kit,who=parent(c.key),sender=relative(l,c.key);
    const main=c.type==='hidden'?who+'等拿齐了几次复诊的记录，才同意把情况告诉大家。以后还要多次往返医院，连从车站走回家都得缓一缓。':
      c.type==='steady'?who+'按上回说好的时间看了医生。医生讲过接下来会有几次复诊，你们回家后发现，最难安排的是每次由谁陪。':
      c.type==='sudden'?who+'在菜场突然倒下。邻居拨了急救电话，人已经在医院了。'+sender+'说，人现在醒着，出院以后做饭、来回检查都要有人搭把手。':
      sender+'先问你是不是一个人。'+who+'最近吃不下饭，到医院排查后才知道是癌症晚期。'+who+'想先商量以后怎么过，哪些事要让自己做主。';
    const options=[],helper=help(l,c),home=G.CNEconomy.returnHome(l);
    const set=(id)=>{
      c.plan=id;c.planAge=l.age;c.reviewAge=l.age+1;c.until=l.age+(c.type==='sudden'?1:3);
      if(c.type==='late')c.lastYear=c.onset+2;
    };
    options.push(opt(l.job&&!l.retired?'和单位商量减班，亲自陪护':'把自己的时间空出来陪护',
      (l.job&&!l.retired?'照护期间工资按 75% 到账，':'')+'每年预计 '+money(plans.leave.annual),()=>{
        set('leave');return '你把不能请假的几天标出来，其他时段亲自陪着。'+who+'请你每周照常留出一个自己的晚上。';
      },2));
    if(helper)options.push(opt('和家人或熟人轮班','保留工作，每年预计 '+money(plans.share.annual)+'，要约好交接',()=>{
      set('share');return helper+'。你们把能接手的日子写进同一张表，还约好临时有事要提前告诉下一位。';
    },3));
    if(Math.max(0,l.savings)+Math.round(l.income*.2)>=plans.hire.annual)options.push(opt('出一笔钱，请人上门帮忙',
      '保留工作，每年预计 '+money(plans.hire.annual),()=>{
        set('hire');return '你把上门的时段和家里人核对好。前几次你打了电话确认，后来'+who+'自己也会说哪一段时间需要帮忙。';
      }));
    if(c.type==='sudden'&&home&&!l.rural&&(l.house||G.CNHomeStories?.parentKnowsCity(l))&&l.savings>=2200){
      options.push(opt('接到城里短住，恢复后再商量',
        '现在花 2,200 元，每年预计 6,800 元'+(l.job&&!l.retired?'，照护期间工资按 90% 到账':''),()=>{
          charge(l,2200);set('room');
          return '你腾出睡觉的地方，把医院和菜场的路走给'+who+'看。你们先试一段时间，再由本人决定什么时候回去。';
        }));
    }
    if(home){
      const cost=G.CNEconomy.moveCost(l,home);
      if(l.savings>=cost)options.push(opt('搬回老家，住近一点',
        '安置费 '+money(cost)+'，此后每年预计 '+money(plans.return.annual)+(l.job&&!G.CNEconomy.localCountyMove(l,home)?'，重新在当地求职':''),()=>{
          G.CNCareer.relocate(l,home.pref,home.city,home.rural,home.countySeat,home.town);
          charge(l,cost);set('return');
          return '你把一件件东西搬回老家，先找到了常放来回车票的地方。'+who+'把家里最安静的一间留给了你。';
        }));
    }
    options.push(opt('先留在现居地，安排应急联系',
      '保留工作和住处，每年预计 '+money(plans.remote.annual),()=>{
        set('remote');return '你给医院往返安排了备用联系人，也与'+who+'说好，哪一通电话需要你马上赶回。你暂时留在现在的地方。';
      }));
    const titles={hidden:'家里瞒着你的那几次复诊',steady:'以后谁陪着去复诊',sudden:'出院以后，怎么过日子',late:'有些事，得让爸妈自己决定'};
    const text=c.heard?'你们上次把各自的顾虑说开了。'+main:main;
    const d=dec(l,'parentCare',titles[c.type],text,options);
    if(c.type==='sudden'||c.type==='late')d.presentation={kind:'call',from:sender,msgs:[main,'下几周能怎么排，我们慢慢说。']};
    else if(c.type==='hidden')d.presentation={kind:'notice',doc:'家里一起商量',from:who,msgs:[text]};
    else d.presentation={kind:'line',from:who,msgs:[text]};
    return [d];
  }
  function review(l,c,{dec,opt}){
    const who=parent(c.key);
    const context={
      leave:(l.job&&!l.retired?'你在工作日挪出了时间，收入也比从前少了一截。':'你把不少时间挪给了家里。')+who+'发现你有几次把自己的事往后推。',
      share:'交接表用了很久。最近有人临时有事，另外两个人才知道各自以为对方会去。',
      hire:'家里已经和上门的人熟了。'+who+'说有些事可以交给对方，也有些话想留给家里人说。',
      return:'你在老家重新理顺了生活。原来住的地方有朋友问，你什么时候回去看看。',
      room:'在你这边住了几个月，'+who+'已经能在附近自己走走，也开始问哪天可以回家。',
      remote:'那张应急联系人名单一直贴在桌边。你接了不少电话，有几回也在想，是不是有些话见面才好说。'
    }[c.plan];
    const serious=c.type==='late';
    const longTrip=serious&&!G.CNEngine.sameHome(l)&&['remote','hire'].includes(c.plan);
    const fare=longTrip?(l.pref===l.birthPref?900:2800):0;
    const options=[];
    if(l.savings>=fare||fare===0)options.push(
      opt(serious?(longTrip?'买票回去，留一个晚上好好讲件旧事':'留一个晚上，说说想记住的事'):'照现在的办法再过一段',
        fare?'行程和短住 '+money(fare)+'，保留现有分工':'延续当前分工',()=>{
          if(fare)charge(l,fare);
          c.reviewed=true;c.memory=serious?'那晚录下的语音':null;
          if(c.type==='sudden')c.until=l.age+1;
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
    return [dec(l,'careReview',serious?'把剩下的日子安排得舒服些':'这套安排过了一年',context,options)];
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
    return current?plans[current.plan].annual:0;
  }
  const wageFactor=l=>active(l)?plans[active(l).plan].wage:1;
  const terminal=(l,key)=>model(l)?.key===key&&model(l).lastYear!=null&&l.age>=model(l).lastYear;
  function summary(l){
    const c=model(l);
    return c?.plan&&!c.closed&&l.fam[c.key].alive?parent(c.key)+' · '+plans[c.plan].name+' · 每年预计 '+money(plans[c.plan].annual):'';
  }
  function valid(l){
    const c=model(l);
    if(c==null)return true;
    const age=n=>Number.isInteger(n)&&n>=30&&n<=118;
    return !!c&&['mother','father'].includes(c.key)&&variants.includes(c.type)&&age(c.onset)&&c.onset<=l.age&&
      (c.plan==null||Object.hasOwn(plans,c.plan)&&age(c.planAge)&&c.planAge<=l.age&&age(c.reviewAge)&&age(c.until)&&c.until>=c.reviewAge)&&
      (c.lastYear==null||c.type==='late'&&age(c.lastYear)&&c.lastYear===c.onset+2)&&
      (c.memory==null||typeof c.memory==='string'&&c.memory.length<=60);
  }
  G.CNParentCare={year,decisions,annualCost,wageFactor,terminal,summary,valid};
})(typeof window==='undefined'?globalThis:window);
