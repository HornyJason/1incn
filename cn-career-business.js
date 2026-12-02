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
    b.base=Math.round(cap(b.base*factor,1,300000));
  };

  function year(l,log){
    const s=l.careerArcs,b=s?.business;
    if(!b)return;
    if(!operating(l,b)){delete s.business;return;}
    const years=l.age-b.start;
    if(years<1)return;
    const shock=draw(l,0x42555338+l.age*313);
    const multiplier=b.mode==='fixed'?.78+shock*.48:b.mode==='shared'?.69+shock*.65:
      shock<.20?.13+shock*.80:shock<.75?.53+shock*.85:1.52+(shock-.75)*2;
    const repeatClients=.85+l.stats.social*.003;
    const pay=Math.round(b.base*multiplier*repeatClients*(1+Math.min(6,years-1)*.025));
    l.income=pay;
    b.weak=pay<b.base*.65?Math.min(4,(b.weak||0)+1):0;
    l.job.salaryHistory.push(pay);if(l.job.salaryHistory.length>12)l.job.salaryHistory.shift();
    if(multiplier<.55){
      l.stats.happy-=3;
      log(l,'work',b.title+'这一年有几单没接成，全年经营所得 '+money(pay)+'。','bad');
    }else if(years<=3||multiplier>1.5){
      log(l,'work',b.title+'的全年经营所得是 '+money(pay)+'。',multiplier>1.4?'good':'neutral');
    }
  }

  function decisions(l,kit,effects){
    const b=l.careerArcs?.business,scene=b&&details[b.id];
    if(!scene||!operating(l,b)||l.employment?.pending||b.turn?.closed)return null;
    if(b.turn)return l.age>=b.turn.due?review(l,b,scene,kit,effects):null;
    const years=l.age-b.start;
    if(l.employment?.search||years<3||
      years<7&&(b.weak||0)<2&&draw(l,0x42545552+l.age*389)>=.26)return null;
    return first(l,b,scene,kit,effects);
  }
  function decision(l,b,step,kit,title,text,options){
    return [kit.dec(l,'careerBusiness_'+b.id+'_'+b.start+'_'+step,title,text,options)];
  }
  function close(l,b,{referralTo,returnToMarket}){
    const c=G.CNCareerCases[b.id];
    const local=c.local||b.home?.rural||b.home?.town||l.rural||l.town;
    referralTo(l,c.contract||c.producer||c.route,'skilled',1.24,
      '凭经营和交接记录应聘',{scope:local?'local':'portfolio',...(b.home?{home:b.home}:{})});
    returnToMarket(l);
  }
  function first(l,b,scene,kit,effects){
    const {cash}=effects,{opt}=kit,local=(b.home||l).rural||!!(b.home||l).town;
    const share=scene.kind==='partner',credit=scene.kind==='arrears';
    const years=credit?1:2;
    const fee=Math.round(cap(b.base*(share?.16:credit?.24:.30),3500,38000));
    const window=l.flags.retireAt||(l.age<60?60:65);
    const options=[];
    if(l.savings>=fee&&l.age+years<window){
      const exposure=share?'先投 '+money(fee)+'，按份额分收入，两年后再定是否继续合伙':
        '先垫 '+money(fee)+'，'+(credit?'明年核对欠款':'两年后结大单')+'，可能只能收回一部分';
      options.push(opt(scene.bet,exposure,()=>{
        cash(l,-fee);b.turn={at:l.age,due:l.age+years,capital:fee};
        if(share){setIncome(b,'shared',.94);l.stats.health+=3;}
        else setIncome(b,'variable',credit?.93:1);
        return share?'钱凑齐了。你们先坐下来把各自出多少钱、上几天班定下来。':
          credit?'你把对方答应分几次付写在单子上，先从手头拿钱把这批做完。':
            '你照对方定的量先垫了钱。等这批做完，才能拿到整笔款。';
      },b.weak>=2?1:3));
    }
    options.push(opt(scene.steady,'少接一些活，进账更稳定',()=>{
      setIncome(b,'fixed',.83);b.turn={at:l.age,closed:true};l.stats.health+=2;
      return '你只留了几笔按时付钱的活，下个月用不着先拿这么多钱出来。';
    },3));
    options.push(opt('把手里的活交清，回去找工作','停止经营，下年重新求职，留下这一行的经营经历',()=>{
      close(l,b,effects);
      return '你和手上还没交完的客户逐个确认了日期。最后一件交完，你开始看这一行的招聘。';
    },b.weak>=2?3:1));
    const intro=(local&&scene.localScene||scene.scene)+' 去年做这门生意，你拿到了约 '+money(l.income)+'。';
    return decision(l,b,'check',kit,local&&scene.localTitle||scene.title,intro,options);
  }
  function review(l,b,scene,kit,effects){
    const {cash}=effects,{opt}=kit,t=b.turn,share=scene.kind==='partner',credit=scene.kind==='arrears';
    const ability=credit?l.stats.social:share?(l.stats.social+l.stats.know)/2:l.stats.know;
    const odds=cap(.58+(ability-50)*.004-(b.weak||0)*.07,.28,.82);
    const good=draw(l,0x42534554+t.at*397)<odds;
    const amount=Math.round(share?t.capital*(good?1.55:.48):t.capital*(good?(credit?1.6:2.35):(credit?.48:.26)));
    const received='这轮能到账 '+money(amount)+'。';
    const finish=(mode,factor)=>{setIncome(b,mode,factor);b.turn={at:t.at,closed:true};};
    const options=[];
    let title,body;
    if(share){
      title='两个人还要不要一起做';
      body='对方愿意买下你这一份，报了 '+money(amount)+'。如果你想独自接手，对方也愿意按这个价退出。';
      options.push(opt('还是两个人做，重新分一下活','保留合伙收入，继续分摊订单与工时',()=>{
        finish('shared',good?1.12:.87);l.stats.health+=3;
        return '你们把最没生意的时段划掉，剩下的一人一半，忙不过来再搭手。';
      },3));
      if(l.savings>=amount)options.push(opt('买下对方这一份，今后自己做',
        '付 '+money(amount)+'，独自承担开支，也保留全部经营收入',()=>{
          cash(l,-amount);finish('variable',good?1.34:1.06);
          return '你按报的价把钱付了。对方把手里还在做的活交完，新的单以后由你自己定。';
        },good?2:1));
      options.push(opt('把自己的份额卖给对方','收 '+money(amount)+'，退出经营，下年开始求职',()=>{
        cash(l,amount);close(l,b,effects);
        return '转账到了。以后账本由对方收着，原来的客户也由对方接。你准备找下一份工作。';
      },good?1:3));
    }else{
      title=credit?'等了这么久，尾款给了个数':'最后一笔订单款要结了';
      body=received+(good?' 对方还想继续合作。':' 余下的款没有排进这次结算。');
      options.push(opt(credit?'收下这一笔，以后的单先付订金':good?'收款，把订单改成年度合同':'收款，往后只做能分段结账的小单',
        '收 '+money(amount)+'，以较稳定的规模接单',()=>{
          cash(l,amount);finish('fixed',good?(credit?1.05:1.26):.86);
          return credit?'尾款收了，你也还接活。下次有人问价，你先说定金要付多少。':
            good?'这笔钱到账之后，对方把下次什么时候交货也写清了。你可以照约定安排开工。':
              '你把这回的进账结了。下次有同样长的活，你会先问能不能分几段做完就结。';
        },3));
      if(good)options.push(opt(credit?'继续做熟客，给对方留付款时间':'拿回这笔钱，接下一轮更大的单',
        '收 '+money(amount)+'，扩大接单规模，之后仍可能遇到淡季',()=>{
          cash(l,amount);finish('variable',credit?1.18:1.4);
          return credit?'你收了款，把熟客的下一批也排进去。对方还按销量付，你得留够下一批的本钱。':
            '钱到以后，你给上回配合的人又打了电话。下一单有活，他们说还可以一起做。';
        },2));
      options.push(opt('结清这轮，准备下一份工作','收 '+money(amount)+'，停止经营，下年重新求职',()=>{
        cash(l,amount);close(l,b,effects);
        return '你收完这一笔，告诉还在问下次的人这回就做到这里。回去应聘时，你会带上做完的东西。';
      },good?1:3));
    }
    return decision(l,b,'review',kit,title,(good?scene.good:scene.bad)+' '+body,options);
  }

  function valid(l,b,location){
    if(!b)return true;
    const integer=(n,lo,hi)=>Number.isInteger(n)&&n>=lo&&n<=hi;
    const t=b.turn,scene=details[b.id];
    if(!Object.hasOwn(details,b.id)||!integer(b.start,18,l.age)||!integer(b.base,1,300000)||
      !['fixed','variable','shared'].includes(b.mode)||typeof b.title!=='string'||!b.title.length||b.title.length>110||
      b.home&&!location(b.home)||b.weak!=null&&!integer(b.weak,0,4))return false;
    if(t==null)return true;
    if(!t||!integer(t.at,b.start+3,l.age))return false;
    if(t.closed===true)return t.capital==null&&t.due==null;
    return t.closed==null&&t.due===t.at+(scene.kind==='arrears'?1:2)&&integer(t.capital,3500,38000);
  }
  G.CNCareerBusiness={year,decisions,operating,valid};
})(typeof window!=='undefined'?window:globalThis);
