/* 低频虚构社会背景，每年最多一项；不预测真实未来事件。 */
(function(G){
  const international=[
    {id:'ships',name:'海运改线，交期要重报',hear:'进货的店把到货时间往后改了两周，说货船换了航线，原来那一班赶不上。',factor:.95,prices:.09,work:'单位要重新报一批货的交期。'},
    {id:'energy',name:'海外能源涨价',hear:'加油站换了价牌。跑长途的司机掏出昨天那张油票，算了算，同一趟车又得多花一笔钱。',prices:.07,car:.14},
    {id:'orders',name:'海外客户重新下单',hear:'几家零件厂重新接到海外的单，门口的招聘纸下面又加了一行，招夜班。',factor:1.06,work:'单位问谁能接这批新的订单。'},
    {id:'student',name:'海外院校开放暑访',hear:'群里有人转来一份海外大学的暑课名单。有几门可以线上旁听，这两年都可以报名。',study:true},
    {id:'crops',name:'进口粮油涨价',hear:'小店把食用油的价格重新贴了一遍。老板说新到的每瓶都贵了些。',prices:.06},
    {id:'markets',name:'海外市场急跌',hear:'市场开盘没一会儿，财经应用连着弹出跌幅提醒。下午的行情也没回到早上的位置。',market:true},
    {id:'expo',name:'国际展会恢复办了',hear:'停了几年的国际展会重新定了日子。展馆附近贴出临时招工单，开门前要先把展位装好。',work:'有单位问你能不能帮着接待或布展。',factor:1.04}
  ];
  const windows=[[16,27,.62],[28,43,.65],[44,61,.6],[63,81,.5]];
  function internationalYear(l,log){
    const window=windows.find(([from,to])=>l.age>=from&&l.age<=to);
    if(!window)return false;
    const [from,to,chance]=window,draw=s=>G.CNQueer.draw(l.seed,s+from);
    if(draw(0x474c4f10)>=chance||l.age!==from+Math.floor(draw(0x474c4f11)*(to-from+1)))return false;
    const seen=l.flags.worldSeen||[],working=l.job&&!G.CNCareer.civil(l);
    const pool=international.filter(e=>!seen.includes(e.id)&&(!e.study||l.age<30&&l.year>=2012)&&(!e.market||l.year>=2012));
    const event=pool[Math.floor(draw(0x474c4f12)*pool.length)];
    if(!event)return false;
    l.flags.worldSeen=[...seen,event.id];
    l.flags.worldPrices={age:l.age,daily:event.prices||0,car:event.car||0};
    const exposed=working&&/物流|采购|工艺|港|跨境|外贸|工厂|供应链|配送|质检|制造|仓库|理货|装配|电工|车工|制版|样衣|缝纫|机修|搬运/.test(l.job.title);
    if(working&&event.factor){
      l.flags.workShock={age:l.age,factor:exposed?event.factor:1+(event.factor-1)*.35};
    }
    if(event.market)l.flags.marketShockAge=l.age;
    const extra=event.work&&working&&(exposed||event.id==='expo');
    if(event.study||extra)l.flags.worldChoice={id:event.id,age:l.age};
    log(l,'society',event.name+'。'+event.hear+(extra?' '+event.work:''),event.factor>1?'good':event.prices||event.market?'bad':'neutral');
    return true;
  }
  function choices(l,{dec,opt}){
    const pending=l.flags.worldChoice;
    if(!pending||l.age<pending.age||l.age>pending.age+2)return null;
    const id='world_'+pending.id;
    if(pending.age!==l.age&&pending.id!=='student'&&(!l.job||l.retired||l.job.sinceAge>pending.age))return null;
    if(l.done[id])return null;
    const e=international.find(row=>row.id===pending.id);
    if(!e)return null;
    const pay=Math.round(3600*(G.CNEras?.rates(l)?.wage??1)/100)*100;
    const amount=pay.toLocaleString('zh-CN')+' 元';
    const ask=e.study?'报名页列了两节能旁听的课，都排在周末下午。报了名，就得把这两段时间空出来。':
      e.id==='expo'?'展馆在找临时工，周末帮忙布展，散场还得留下来收桌椅。':
      pending.age===l.age?'带班的人问谁能多上几天。临时班都排在周末，工钱另付。':
      '上回那批货出了以后，单位每隔一阵还会添几个周末班。带班的人问你这次能不能来。';
    return [dec(l,id,e.name,ask,[
      opt(e.study?'报名去听课':e.id==='expo'?'去展馆帮忙':'接下这次临时活',e.study?'知识 +7':'额外到账 '+amount+'，健康 −2',()=>{
        if(e.study){l.stats.know+=7;return '你听完了两节课，还用邮件问清老师没讲完的那一题。';}
        l.savings+=pay;l.stats.health-=2;
        if(l.finances?.year===l.year){l.finances.sideJobs=(l.finances.sideJobs||0)+pay;l.finances.balance+=pay;}
        return (e.id==='expo'?'最后一张桌子收进了库房。':'忙完这几周，周末的闹钟总算可以关了。')+'你领了 '+amount+' 工钱。';
      },2),opt('按原计划过','照常安排时间',()=> '你留好了原来的时间。下次有空，再问问还有没有机会。')
    ])];
  }
  function costs(l,daily,car){
    const p=l.flags.worldPrices;
    return p?.age===l.age?Math.round(daily*p.daily+car*p.car):0;
  }
  function year(l,log){
    if(l.year<1990||G.CNHistory?.busy?.(l)||l.flags.worldPrices?.age===l.age||
      l.flags.workShock?.age===l.age||l.log?.some(entry=>entry.age===l.age&&entry.c==='society'))return null;
    if(internationalYear(l,log))return null;
    if(l.age<6||!l.r.chance(.02))return null;
    const kind=l.r.int(0,4);let text;
    if(l.retired&&(kind===0||kind===4)){
      log(l,'society',kind===0?'常走那条路多了几个带靠背的座椅。早上过去时，有人已经把买来的青菜搁在椅边。':
        '附近的活动室改成上午也开门。以前只在傍晚见到的几个人，午饭前就到了。');
      return kind;
    }
    if(kind===0){text='街道的招聘栏添了几张新招工单，底下贴着免费的技能培训时间。有几个人站在牌子前抄电话。';if(l.job&&!G.CNCareer.civil(l))l.flags.workShock={age:l.age,factor:1.04};}
    if(kind===1){text='一轮传染病流行起来。常去的地方改了开放时间，原来排在这周的几件事不得不往后挪。';l.stats.health-=l.r.int(1,3);l.stats.happy-=2;if(l.job&&!G.CNCareer.civil(l))l.flags.workShock={age:l.age,factor:.94};}
    if(kind===2){text='公交站牌上贴了新的线路图。平常等的那一路车不再走这边，附近的人正在问该换到哪一站。';l.stats.happy-=1;}
    if(kind===3){
      if(l.year<1998){
        text='星期天，门口的报摊来了晚报。头版登了张招工表，学校门口几个人抄到天黑。';
      }else{
        text='股市连着跌了几天，平常很少说起炒股的人，也在问买的基金要不要先放着。';l.flags.marketShockAge=l.age;l.stats.happy-=1;
      }
    }
    if(kind===4){
      text=l.job?'单位换了张交班表。以前领班签一次就行，现在接班的人也要签名。':
        '离家近的市场把开门时间提早了。门口贴了张手写的纸，送货的人以后得提前半小时到。';
      if(l.job){l.stats.know+=1;l.stats.happy-=1;}
    }
    log(l,'society',text,kind===0?'good':kind===4?'neutral':'bad');return kind;
  }
  G.CNWorld={year,choices,costs};
})(typeof window!=='undefined'?window:globalThis);
