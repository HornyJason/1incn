/* 经营有了年头以后，才会接到这些订单、欠款和合伙选择。 */
(function(G){
  'use strict';
  const details=G.CNCareerBusinessCases;
  const money=n=>G.CNEngine.money(n);
  const cap=(n,min,max)=>Math.max(min,Math.min(max,n));
  const draw=(l,key)=>G.CNQueer.draw(l.seed,key);
  const operating=(l,b)=>b&&!l.retired&&l.job?.sector==='self'&&l.job.title===b.title&&l.job.sinceAge===b.start;
  const setIncome=(b,mode,factor)=>{
    b.mode=mode;
    b.base=Math.round(cap(b.base*factor,1,1200000));
  };

  function year(l,log){
    const s=l.careerArcs,b=s?.business;
    if(!b)return 0;
    if(!operating(l,b)){
      const pending=b.turn?.due;
      if(pending&&l.age<pending)return 0;
      delete s.business;
      if(!pending)return 0;
      const {amount}=settlement(l,b,details[b.id]);
      log(l,'money','原来经营时留下的那笔款结了，到账 '+money(amount)+'。');
      return amount;
    }
    const years=l.age-b.start;
    if(years<1)return 0;
    const shock=draw(l,0x42555338+l.age*313);
    const multiplier=b.mode==='fixed'?.78+shock*.48:b.mode==='shared'?.69+shock*.65:
      shock<.20?.13+shock*.80:shock<.75?.53+shock*.85:1.52+(shock-.75)*2;
    const repeatClients=.85+l.stats.social*.003;
    let pay=Math.round(b.base*multiplier*repeatClients*(1+Math.min(6,years-1)*.025));
    const reviewed=b.growth?.due===l.age;
    if(reviewed){
      const prev=b.growth.income;
      const up=draw(l,0x438f92+l.age*37)<b.growth.chance;
      pay=up?Math.max(pay,Math.round(prev*(1.13+shock*.24))):Math.round(prev*(.7+shock*.25));
      log(l,'work',(up?'多接的单子做完了，扣去新添的人手和房租，':'新添的工位有一半时间空着，扣掉工钱和租金，')+
        '全年经营收入从 '+money(prev)+' 变成 '+money(pay)+'。',up?'good':'bad');
      delete b.growth;
    }
    l.income=pay;
    b.weak=pay<b.base*.65?Math.min(4,(b.weak||0)+1):0;
    l.job.salaryHistory.push(pay);if(l.job.salaryHistory.length>12)l.job.salaryHistory.shift();
    if(reviewed)return 0;
    if(multiplier<.55&&pay<b.base*.65){
      l.stats.happy-=3;
      log(l,'work',b.title+'这一年有几单没接成，全年经营所得 '+money(pay)+'。','bad');
    }else if(years<=3||multiplier>1.5){
      log(l,'work',b.title+'的全年经营所得是 '+money(pay)+'。',multiplier>1.4?'good':'neutral');
    }
    return 0;
  }

  function decisions(l,kit,effects){
    const b=l.careerArcs?.business,scene=b&&details[b.id];
    if(!scene||!operating(l,b)||l.employment?.pending||l.employment?.search||b.turn?.closed)return null;
    if(b.turn)return l.age>=b.turn.due?review(l,b,scene,kit,effects):null;
    const years=l.age-b.start;
    if(years<4||
      years<7&&(b.weak||0)<2&&draw(l,0x42545552+l.age*389)>=.26)return null;
    return first(l,b,scene,kit,effects);
  }
  function decision(l,b,step,kit,title,text,options){
    return [kit.dec(l,'careerBusiness_'+b.id+'_'+b.start+'_'+step,title,text,options)];
  }
  function expansion(l,b,share){
    const annual=Math.max(b.base,l.income*.7,G.CNEconomy.profile(l).wage*.6);
    const capital=Math.round(cap(annual*(share?.52:.42),6500,450000));
    const chance=cap(Math.round(68+(l.stats.social+l.stats.know-90)*.13-(b.weak||0)*5),52,85);
    return {capital,chance,promise:'明年经营收入有 '+chance+'% 的机会提高，接不到单会亏掉一部分本钱',
      plan(){b.growth={due:l.age+1,chance:chance/100,income:Math.max(1,l.income)};}};
  }
  function first(l,b,scene,kit,effects){
    const {cash}=effects,{opt}=kit,local=(b.home||l).rural||!!(b.home||l).town;
    const share=scene.kind==='partner',credit=scene.kind==='arrears';
    const years=credit?1:2;
    const deal=expansion(l,b,share),fee=deal.capital;
    const window=l.flags.retireAt||(l.age<60?60:65);
    const options=[];
    if(l.savings>=fee&&l.age+years<window){
      const exposure=share?'扩大经营，先投 '+money(fee)+'，两年后按份额结算':
        '扩大经营，先垫 '+money(fee)+'，'+(credit?'明年核对欠款':'两年后结大单')+'，可能只收回一部分';
      options.push(opt(scene.bet,exposure+'。'+deal.promise,()=>{
        deal.plan();
        cash(l,-fee);b.turn={at:l.age,due:l.age+years,capital:fee};
        if(share){setIncome(b,'shared',1.22);l.stats.health+=3;}
        else setIncome(b,'variable',credit?1.08:1.15);
        return share?'你们把钱投了进去。下个月起，每周多开两天，能不能多挣还得看有多少回头客。':
          credit?'你把对方答应分几次付写在单子上，先从手头拿钱把这批做完。':
            '你照对方定的量先垫了钱。等这批做完，才能拿到整笔款。';
      },b.weak>=2?1:3));
    }
    options.push(opt('收缩经营，'+scene.steady,'少接一些活，进账更稳定',()=>{
      setIncome(b,'fixed',.83);b.turn={at:l.age,closed:true};l.stats.health+=2;
      return '你只留了几笔按时付钱的活，下个月用不着先拿这么多钱出来。';
    },3));
    options.push(opt('照现在的规模做','开支和接单方式照旧',()=>{
      b.turn={at:l.age,closed:true};
      return '你回了话，说眼下的活已经排满。接下来的日子还是照原来的安排。';
    },3));
    const intro=(local&&scene.localScene||scene.scene)+' 去年做这门生意，你拿到了约 '+money(l.income)+'。';
    return decision(l,b,'check',kit,local&&scene.localTitle||scene.title,intro,options);
  }
  function settlement(l,b,scene){
    const t=b.turn,share=scene.kind==='partner',credit=scene.kind==='arrears';
    const ability=credit?l.stats.social:share?(l.stats.social+l.stats.know)/2:l.stats.know;
    const odds=cap(.58+(ability-50)*.004-(b.weak||0)*.07,.28,.82);
    const good=draw(l,0x42534554+t.at*397)<odds;
    const amount=Math.round(share?t.capital*(good?1.55:.48):t.capital*(good?(credit?1.6:2.35):(credit?.48:.26)));
    return {amount,good};
  }
  function review(l,b,scene,kit,{cash}){
    const {opt}=kit,t=b.turn,share=scene.kind==='partner';
    const {amount,good}=settlement(l,b,scene),income='本次到账 '+money(amount);
    const finish=()=>{
      cash(l,amount);
      b.turn={at:t.at,closed:true};
    };
    const options=[],deal=expansion(l,b,share),cost=deal.capital;
    if(l.savings+amount>=cost)options.push(opt(share?'加一笔本钱，多排些活':'再备一批，接更大的单',
      income+'，再投入 '+money(cost)+' 扩大经营。'+deal.promise,()=>{
        deal.plan();
        finish();cash(l,-cost);setIncome(b,share?'shared':'variable',good?1.25:1.15);
        return share?'你们把多添的开支逐笔写进账里，排出了下一轮能接的班。':
          '你把收回的钱和新投的本钱分开记，下批要用的东西这次照订单备。';
      },good?2:1));
    options.push(opt('收缩经营，只留能按时结账的单',income+'，少接单，降低收入波动',()=>{
      finish();setIncome(b,'fixed',.81);l.stats.health+=2;
      return '账结完，你把最费工的几单从下个月划掉，只留下能按约回款的。';
    },2));
    options.push(opt('收下回款，照原来的规模做',income+'，经营安排照旧',()=>{
      finish();
      return '你收了这一笔，把对账单夹回账本，新的活照原来的办法接。';
    },3));
    const title=share?'这批合伙的账对完了':scene.kind==='arrears'?'拖了一阵的尾款有了数':'这批订单到了结款的时候';
    const body=income+'。'+(good?' 还有人来问下一批。':' 余下的钱暂时收不回来。');
    return decision(l,b,'review',kit,title,(good?scene.good:scene.bad)+' '+body,options);
  }

  function valid(l,b,location){
    if(!b)return true;
    const integer=(n,lo,hi)=>Number.isInteger(n)&&n>=lo&&n<=hi;
    const t=b.turn,scene=details[b.id];
    if(!Object.hasOwn(details,b.id)||!integer(b.start,18,l.age)||!integer(b.base,1,1200000)||
      !['fixed','variable','shared'].includes(b.mode)||typeof b.title!=='string'||!b.title.length||b.title.length>110||
      b.home&&!location(b.home)||b.weak!=null&&!integer(b.weak,0,4))return false;
    if(b.growth&&(!integer(b.growth.due,b.start,120)||!integer(b.growth.income,1,1e10)||!(b.growth.chance>=.52&&b.growth.chance<=.85)))return false;
    if(t==null)return true;
    if(!t||!integer(t.at,b.start+3,l.age))return false;
    if(t.closed===true)return t.capital==null&&t.due==null;
    return t.closed==null&&t.due===t.at+(scene.kind==='arrears'?1:2)&&integer(t.capital,3500,450000);
  }
  G.CNCareerBusiness={year,decisions,operating,valid,setIncome};
})(typeof window!=='undefined'?window:globalThis);
