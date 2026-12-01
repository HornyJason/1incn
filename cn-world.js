/* 低频虚构社会背景，每年最多一项；不预测真实未来事件。 */
(function(G){
  const international=[
    {id:'ships',name:'海运改线，交期要重报',hear:'一条远洋航线临时改道。新一批进口用品得多等半个月。',factor:.95,prices:.09,work:'单位要重新报一批货的交期。'},
    {id:'energy',name:'海外能源涨价',hear:'加油站改了牌价，跑同一趟路也要多花一点。',prices:.07,car:.14},
    {id:'orders',name:'海外客户重新下单',hear:'海外订单回来了。零件厂和物流站都开始加班。',factor:1.06,work:'单位问谁能接这批新的订单。'},
    {id:'student',name:'海外院校开放暑访',hear:'一批高校开放了暑期线上交流。你在群里看到一份可以旁听的课程单。',study:true},
    {id:'crops',name:'进口粮油涨价',hear:'附近店里换了批油。老板把大瓶先收进去，说下一批还没到。',prices:.06},
    {id:'markets',name:'海外市场急跌',hear:'开盘没多久，手机上接连弹出市场提醒。',market:true},
    {id:'expo',name:'国际展会恢复办了',hear:'停办过的国际展会重新开门，附近展馆提前招人布置。',work:'有单位问你能不能帮着接待或布展。',factor:1.04}
  ];
  const windows=[[16,27,.62],[28,43,.65],[44,61,.6],[63,81,.5]];
  function internationalYear(l,log){
    const window=windows.find(([from,to])=>l.age>=from&&l.age<=to);
    if(!window)return false;
    const [from,to,chance]=window,draw=s=>G.CNQueer.draw(l.seed,s+from);
    if(draw(0x474c4f10)>=chance||l.age!==from+Math.floor(draw(0x474c4f11)*(to-from+1)))return false;
    const seen=l.flags.worldSeen||[],working=l.job&&!G.CNCareer.civil(l);
    const pool=international.filter(e=>!seen.includes(e.id)&&(!e.study||l.age<30));
    const event=pool[Math.floor(draw(0x474c4f12)*pool.length)];
    if(!event)return false;
    l.flags.worldSeen=[...seen,event.id];
    l.flags.worldPrices={age:l.age,daily:event.prices||0,car:event.car||0};
    if(working&&event.factor){
      const exposed=/物流|采购|工艺|港|跨境|外贸|工厂|供应链|配送|质检|制造/.test(l.job.title);
      l.flags.workShock={age:l.age,factor:exposed?event.factor:1+(event.factor-1)*.35};
    }
    if(event.market)l.flags.marketShockAge=l.age;
    if(event.study||event.work&&working)l.flags.worldChoice={id:event.id,age:l.age};
    log(l,'society',event.name+'。'+event.hear+(event.work&&working?' '+event.work:''),event.factor>1?'good':event.prices||event.market?'bad':'neutral');
    return true;
  }
  function choices(l,{dec,opt}){
    const pending=l.flags.worldChoice;
    if(!pending||pending.age!==l.age)return null;
    const id='world_'+pending.id;
    if(l.done[id])return null;
    const e=international.find(row=>row.id===pending.id);
    if(!e)return null;
    return [dec(l,id,e.name,e.study?'课程排在周末，要挪出两个下午。':'带班的人发来一份临时排班，接下来几个周末得多跑一趟。',[
      opt(e.study?'报名去听课':'接下这次临时活',e.study?'知识 +7':'额外到账 3,600 元，健康 −2',()=>{
        if(e.study){l.stats.know+=7;return '你听完了两节课，还用邮件问清老师没讲完的那一题。';}
        l.savings+=3600;l.stats.health-=2;
        if(l.finances?.year===l.year){l.finances.sideJobs=(l.finances.sideJobs||0)+3600;l.finances.balance+=3600;}
        return '忙完这几周，你从工钱里看到了多出来的 3,600 元。周末的闹钟总算可以关了。';
      },2),opt('按原计划过','照常安排时间',()=> '你留好了原来的时间。下次有空，再问问还有没有机会。')
    ])];
  }
  function costs(l,daily,car){
    const p=l.flags.worldPrices;
    return p?.age===l.age?Math.round(daily*p.daily+car*p.car):0;
  }
  function year(l,log){
    if(internationalYear(l,log))return null;
    if(l.age<6||!l.r.chance(.02))return null;
    const kind=l.r.int(0,4);let text;
    if(kind===0){text='本地推出了产业扶持和就业培训计划。招聘栏里多了几种岗位，你也留意起新的机会。';if(l.job&&!G.CNCareer.civil(l))l.flags.workShock={age:l.age,factor:1.04};}
    if(kind===1){text='一轮传染病流行打乱了日常。你减少外出，留意身体变化，也把工作和休息重新排了排。';l.stats.health-=l.r.int(1,3);l.stats.happy-=2;if(l.job&&!G.CNCareer.civil(l))l.flags.workShock={age:l.age,factor:.94};}
    if(kind===2){text='附近公交改了线路。有人多走一站，有人终于能在家门口上车。';l.stats.happy-=1;}
    if(kind===3){text='股市经历了一轮明显回调。有人谈起账户的涨跌，也有人照常去上班、买菜，把日子过下去。';l.flags.marketShockAge=l.age;l.stats.happy-=1;}
    if(kind===4){text='行业监管与用工规则发生调整，单位安排了新的培训。你花了些时间熟悉流程，也重新想了想自己的职业打算。';if(l.job){l.stats.know+=1;l.stats.happy-=1;}}
    log(l,'society',text,kind===0?'good':kind===4?'neutral':'bad');return kind;
  }
  G.CNWorld={year,choices,costs};
})(typeof window!=='undefined'?window:globalThis);
