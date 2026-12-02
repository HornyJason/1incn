/* 职业长支线。每个选择只打开自己的后续节点，尚未走过的节点不写入存档。 */
(function(G){
  'use strict';
  const cases=G.CNCareerCases;
  const draw=(l,key)=>G.CNQueer.draw(l.seed,key);
  const money=n=>G.CNEngine.money(n);
  const cap=(n,min,max)=>Math.max(min,Math.min(max,n));
  const state=l=>l.careerArcs;
  const active=l=>state(l)?.active;
  const confined=l=>!!state(l)?.custody;
  const conviction=l=>state(l)?.record;
  const address=l=>G.CNEconomy.address(l);
  const suburb=l=>l.rural||!!l.town||!!l.countySeat;
  function cash(l,amount){
    l.savings+=amount;
    const f=l.finances;
    if(f?.year!==l.year)return;
    const key=amount<0?'careerProjectCost':'careerProjectPay';
    f[key]=(f[key]||0)+Math.abs(amount);
    if(amount<0)f.expense-=amount;
    f.balance+=amount;
  }
  function familyCost(l){
    const child=l.kids.find(k=>k.alive!==false&&l.age-k.birthAge<12);
    if(child)return ' 还要留出'+child.name+'的照看时间。';
    if(G.CNParentCare?.annualCost(l)>0)return ' 家里现在还有陪诊和照护要安排。';
    if(l.spouse)return ' 这件事也得和'+l.spouse.name+'把家用重新算一下。';
    return '';
  }
  const trained=(l,a)=>!!G.CNStudy.trainedFor(l,a.job);
  const roll=(l,a,offset)=>draw(l,0x41524300+Math.imul(a.start,719)+offset);
  const next=(l,a,stage,years=1)=>{a.stage=stage;a.due=l.age+years;};
  function sameEmployer(l,a){
    return l.job?.sinceAge===a.hired&&(l.job?.sector||'private')===a.sector&&G.CNEconomy.sameLocation(l,a.home);
  }
  function open(l,id){
    l.careerArcs??={history:[]};
    const a={id,start:l.age,due:l.age+1,stage:'',home:address(l),job:l.job.title,
      kind:l.job.kind,hired:l.job.sinceAge??l.age,sector:l.job.sector||'private',pay:l.income};
    l.careerArcs.active=a;
    return a;
  }
  function finish(l,a,result){
    const s=state(l);
    s.history.push({id:a.id,start:a.start,end:l.age,result,...(!a.stage?{declined:true}:{})});
    s.active=null;
  }
  function referralTo(l,title,kind,coefficient,source){
    state(l).referral={title,kind,coefficient,source,home:address(l),age:l.age};
  }
  function switchRole(l,a,title,ratio){
    const pay=Math.round(Math.max(l.income,a.pay)*ratio);
    if(sameEmployer(l,a))G.CNCareer.changeRole(l,title,pay);
    else G.CNCareer.hire(l,{title,kind:a.kind,sector:a.sector==='civil'?'private':a.sector,income:pay});
  }
  function endEmployment(l,label){
    const e=G.CNCareer.normalize(l);
    e.search=null;e.pending=null;e.gov=null;delete e.parentCheck;delete e.searchStopped;
    delete l.flags.furtherStudy;delete l.flags.studyReducedAge;
    l.job=null;l.income=0;l.flags.flexible=false;l.edu.stage='work';l.edu.label=label;
  }
  function selfEmployed(l,a,title,base,mode){
    G.CNCareer.hire(l,{title,kind:'skilled',sector:'self',income:base});
    state(l).business={id:a.id,start:l.age,base,mode,title};
  }
  function returnToMarket(l){
    delete state(l).business;
    endEmployment(l,'正在重新找工作');
    G.CNCareer.startSearch(l,1);
  }
  const choices=(l,a,kit,title,text,options)=>[kit.dec(l,'careerArc_'+a.id+'_'+a.start+'_'+a.stage,title,text,options)];
  function opener(l,id,c,kit,options){
    return [kit.dec(l,'careerArc_'+id+'_'+l.age+'_entry',c.title,'你现在做'+l.job.title+'。'+c.intro,options)];
  }

  function creatorEntry(l,id,c,kit){
    const {opt}=kit;
    return opener(l,id,c,kit,[
      opt('自己出镜，按平常说话的样子拍','次年看传播结果，健康 −2',()=>{
        const a=open(l,id);a.route='camera';next(l,a,'audience');l.stats.health-=2;
        return '你对着镜头讲了'+c.subject+'。剪完发布那天，熟悉的人先把链接发到了群里。';
      },2),
      opt('不上镜，帮着把片子做出来','留下成片，次年可能转做内容，知识 +3',()=>{
        const a=open(l,id);a.route='edit';next(l,a,'audience');l.stats.know+=3;
        return '你照着实际做过的事写脚本，跟完一条成片。对方答应保留你参与过的版本。';
      },2),
      opt('只做原来的工作','保留岗位，结束这次机会',()=>{
        const a=open(l,id);finish(l,a,'放下出镜机会');return '你说明手头的事腾不出来。这条片后来换了别人拍。';
      },2)
    ]);
  }
  function creatorAudience(l,a,c,kit){
    const {opt}=kit;
    const p=.15+l.stats.social*.004+(l.flags.major==='media'||trained(l,a)?.12:0);
    const reach=a.route==='edit'?'portfolio':roll(l,a,9)<p?'viral':roll(l,a,9)<p+.38?'steady':'quiet';
    const body={
      viral:c.clip+' 播放量上百万，两家要谈合作的人发来了报价。',
      steady:c.small+' 有人问能不能隔周再更新一次。',
      quiet:c.flop,
      portfolio:'负责发布的人把你参与的版本单独存下来。过了几个月，又有人问能不能给下一个项目做同样的片子。'
    }[reach];
    const options=[];
    const canSide=reach==='viral'||reach==='steady';
    const sidePay=reach==='viral'?26000:9000;
    if(canSide)options.push(opt('工资照拿，先用周末做自己的账号',
      '这一年试做，预计带来 '+money(sidePay)+' 收入',()=>{
        a.reach=reach;a.side=sidePay;next(l,a,'creatorReview');
        return '你把公司那份素材留在原账号，自己另拍。新的合作只约周末，也说清楚先试一年。';
      },3));
    const cost=reach==='viral'?6000:10000;
    if(canSide&&l.savings>=cost+G.CNEconomy.profile(l).food*3){
      const first=reach==='viral'?Math.round(cap(a.pay*1.15,62000,230000)):Math.round(cap(a.pay*.74,36000,145000));
      options.push(opt(l.job?'离开现职，全职做短视频':'全职做短视频',
        '设备和制作 '+money(cost)+'，首年预计 '+money(first)+'，之后按实际接单结算',()=>{
          cash(l,-cost);a.reach=reach;
          selfEmployed(l,a,'短视频创作者',first,'variable');
          next(l,a,'creatorReview');l.stats.social+=5;l.stats.health-=4;
          return '第一笔合作到账后，你开始自己排选题、剪片和回款的时间。原来最忙的时候还可以把其中一件交给同事。';
        },reach==='viral'?2:.75));
    }
    if(sameEmployer(l,a)&&a.sector!=='civil'&&(reach!=='quiet')){
      options.push(opt('留在单位，转做'+c.producer,'转岗，年薪加约 12%',()=>{
        switchRole(l,a,c.producer,1.12);l.stats.know+=4;
        referralTo(l,c.producer,'skilled',1.32,'凭发布过的作品应聘');
        finish(l,a,'转做'+c.producer);
        return '你把已经做过的片子带去谈分工。今年的排班改了，固定有时间制作内容。';
      },2));
    }else if(reach==='portfolio'||reach==='quiet'){
      options.push(opt('把成片放进求职作品','以后可以凭作品投内容岗位，保持现有安排',()=>{
        referralTo(l,c.producer,'skilled',1.29,'凭发布过的作品应聘');
        finish(l,a,'作品留在简历里');l.stats.know+=3;
        return '你挑了能公开的几段放进作品集。下回有人招聘内容岗，可以直接发给对方看。';
      },2));
    }
    options.push(opt('到这里为止，按原来的安排过','结束这次尝试',()=>{
      finish(l,a,'离开拍摄项目');return '你婉拒了后面的合作，片子还留在原账号，平时照原先安排过。';
    }));
    return choices(l,a,kit,{viral:'一条片突然被全网转了',steady:'有人问下周还更不更新',
      quiet:'这次发出去，水花不大',portfolio:'有单位看过你做的成片'}[reach],body+familyCost(l),options);
  }
  function creatorReview(l,a,c,kit){
    const {opt}=kit,b=state(l).business;
    const own=b?.id===a.id&&l.job?.sector==='self'&&!l.retired;
    const earned=own?l.income:a.lastSide??a.side??0;
    if(!own&&!a.side){
      return choices(l,a,kit,'那批旧片的合同到期了','你的主要工作已经换了。有人问之前的片子还要不要留作作品。',[
        opt('结清合同，保留自己有权公开的片子','保持目前的工作',()=>{
          referralTo(l,c.producer,'skilled',1.30,'有已发布的内容作品');
          finish(l,a,'整理旧账号的作品');return '你结完这一轮，把已经确认能公开的成片留在了作品集。';
        })
      ]);
    }
    const switchBack=()=>{finish(l,a,'结束创作，回到招聘市场');if(own)returnToMarket(l);};
    return choices(l,a,kit,'又有人来谈下一轮合作',
      '过去一年这件事带来的收入约 '+money(earned)+'。'+c.sponsor+familyCost(l),[
        opt('接保底合作，按约定交片','收入波动减小，仍要留出交片时间',()=>{
          if(own)b.mode='fixed';else a.side=Math.max(11000,Math.round(earned*.8));
          if(own)finish(l,a,'全职创作，签了保底合作');else next(l,a,'creatorLater',2);
          return '你只答应能做完的期数，把收款日也写上。到时间照样得交片，但可以先排下个月的开支。';
        },3),
        opt('继续做自己的号，合作逐条谈','保留选题自由，收入随订单变化',()=>{
          if(own){b.mode='variable';finish(l,a,'独立做自媒体');}
          else {a.side=Math.max(7000,Math.round(earned*.7));next(l,a,'creatorLater',2);}
          return '你留着自己的更新表。有人来问合作就一条条谈，没单的月份还是按原先的开支过。';
        },2),
        opt(own?'停止全职创作，准备重新求职':'停掉副业，留时间给现在的生活',
          own?'下一年可以重新投简历':'结束额外收入与拍摄排期',()=>{
            switchBack();l.stats.health+=3;
            return own?'你把未交的最后一条做完，暂停接单，把旧简历重新翻了出来。':'你跟合作的人说完最后一条哪天交。以后周末不再专门空给拍摄。';
          })
      ]);
  }
  function creatorLater(l,a,c,kit){
    const {opt}=kit;
    const offer=l.savings>=6500&&!l.retired;
    const options=[
      opt('保留作品，结束每周更新','结束副业，增加相关求职机会',()=>{
        referralTo(l,c.producer,'skilled',1.34,'凭账号作品应聘');
        finish(l,a,'带着作品结束副业');return '你发了最后一条说明，以往能公开的成片留着，找相关工作时还能用。';
      },3)
    ];
    if(offer)options.unshift(opt('把副业变成正职','支出 6,500 元，之后收入另按接单结算',()=>{
      cash(l,-6500);selfEmployed(l,a,'短视频创作者',Math.round(cap(a.side*3,42000,165000)),'variable');
      finish(l,a,'从副业转为全职创作');return '前几期做完都能按时结款，你这才交接原来的工作，开始按自己的排期接活。';
    },2));
    return choices(l,a,kit,'副业已经做过两轮','以前来看的人还会发消息，新合作却得靠你主动找。你抽了一晚把工资和账号的回款分开列。'+familyCost(l),options);
  }

  function integrityEntry(l,id,c,kit){
    const {opt}=kit;
    return opener(l,id,c,kit,[
      opt('拒绝，按正常流程处理','不收款，保持原来的工作',()=>{
        const a=open(l,id);finish(l,a,'拒绝违规请求');
        return '你把东西推回去，说这事照正式流程来。对方没再把信封留在你这里。';
      },4),
      opt('请有权限的人正式核查','可能调岗，也可能要换单位，社交 +2',()=>{
        const a=open(l,id);next(l,a,'reported');l.stats.social+=2;
        return '你把自己看到的经过交给了负责核查的人。接下来怎么安排，要等查完再说。';
      },3),
      opt(c.action,'这次收到 '+money(c.gain)+'，后续可能被追责',()=>{
        const a=open(l,id);cash(l,c.gain);next(l,a,'questioned');l.stats.happy-=3;
        return '那笔钱进了你的存款。下一次对账时，有人请你到会议室解释当时是怎么回事。';
      },.65)
    ]);
  }
  function reported(l,a,c,kit){
    const supported=roll(l,a,37)<.55+l.stats.social*.003;
    const role=c.place+'复核员';
    const options=[];
    if(supported&&sameEmployer(l,a))options.push(kit.opt('去独立复核组，接下新的工作','转任 '+role+'，年薪约加 14%',()=>{
      switchRole(l,a,role,1.14);finish(l,a,'核查后转入独立复核');l.stats.social+=4;
      return '原来那位经手人退出了项目。你换了工位，新组里要做的第一件事就是把复核权限分清楚。';
    },3));
    options.push(kit.opt('与原组划清分工，暂时留任','保留目前的工作，健康 +2',()=>{
      finish(l,a,'核查后保留现职');l.stats.health+=2;return '你把以后经你手的事项写进交接单，剩下的请有权限的人处理。';
    },2),kit.opt('请经手单位出证明，主动找别的工作','可凭核查经历应聘，重新投递',()=>{
      referralTo(l,role,'skilled',1.31,'凭合规复核经历应聘');
      finish(l,a,'举报后转向别的单位');returnToMarket(l);
      return '你领到了一份说明，写清自己参与了哪一段复核。带着这份材料，你开始看别的单位。';
    }));
    return choices(l,a,kit,supported?'核查结果出来了':'查完以后，原组气氛变了',
      c.report+(supported?' 负责复核的负责人愿意为你的工作作证。':' 处理意见发下来以后，原来与你共事的人开始避开这件事。'),options);
  }
  function questioned(l,a,c,kit){
    const options=[
      kit.opt('主动退回已收款项，如实配合','退回 '+money(c.gain)+'，处理时会考虑后续配合',()=>{
        cash(l,-c.gain);a.repaid=true;next(l,a,'ruling');return '你归还了收下的钱，把自己经手的经过如实讲清楚。后续会另行通知。';
      },3),
      kit.opt('请人看材料，等调查结论','支出 3,000 元，最终责任按调查结果决定',()=>{
        cash(l,-3000);next(l,a,'ruling');return '你拿到一份书面说明。什么时候出结论，要等后续通知。';
      },1)
    ];
    return choices(l,a,kit,'单位找你谈那笔钱',c.caseNote+' 你收到一份关于返还款项和接受调查的通知。',options);
  }
  function ruling(l,a,c,kit){
    const jail=roll(l,a,49)<(a.repaid?.46:.82);
    const years=a.repaid?1+Math.floor(roll(l,a,50)*2):2+Math.floor(roll(l,a,50)*2);
    const fine=jail?(a.repaid?5000:12000):0;
    return choices(l,a,kit,jail?'法院送来了判决':'单位送来处理决定',
      jail?'案件已经宣判。本次剧情中的服刑期为 '+years+' 年，原岗位解除，工作收入中断。':
        '这笔钱和你在'+c.place+'中的责任已经查明。单位解除原岗位，决定和追缴结果一起发到你手里。',[
        kit.opt(jail?'让家人知道，开始服刑':'交接岗位，离开单位',
          (jail?'无工作收入 '+years+' 年，罚款 '+money(fine)+'。':'重新应聘。')+(!a.repaid?' 退回 '+money(c.gain)+'。':''),()=>{
            cash(l,-fine-(a.repaid?0:c.gain));
            const still=sameEmployer(l,a);
            if(jail||still)endEmployment(l,jail?'服刑中':'离职后重新安排');
            l.stats.happy-=jail?15:8;l.stats.social-=jail?8:4;
            if(jail){
              state(l).record={age:l.age,released:null};
              state(l).custody={until:l.age+years};
              next(l,a,'release',years);
              return '原来的排班表很快换了名字。你把家里的联系电话写下来，服刑期间停了工作。';
            }
            finish(l,a,'因违规被解除原工作关系');
            if(still)G.CNCareer.startSearch(l,1);
            return still?'你交回原来的工牌，取回自己的东西。下一轮要重新找工作。':
              '原单位将处理决定寄到了你目前的住处。归还的钱、之前的工作记录和现在的安排都一起记下了。';
          })
      ]);
  }
  function release(l,a,c,kit){
    const w=G.CNEconomy.profile(l).wage;
    const begin=()=>{
      delete state(l).custody;state(l).record.released=l.age;
      if(l.retired)l.income=(l.pension?.monthly||0)*12;
    };
    const job=suburb(l)?'镇上仓配学徒':'仓配学徒';
    if(l.retired)return choices(l,a,kit,'回家以后怎么安排','手续已经办完，家里等你回去。之前的工作和退休记录都还在。',[
      kit.opt('先安顿住处，恢复退休生活','恢复领取原有养老金',()=>{
        begin();finish(l,a,'出狱后恢复退休生活');return '你和家人回去，把还用得上的东西从旧箱子里翻出来。';
      })
    ]);
    return choices(l,a,kit,'出狱以后，先做哪件事',
      '出门那天，有人给了你一张本地招学徒的单子。手里的开支还要重新算。游戏中的公职招录会保留这段记录，普通工作仍然可以找。',[
        kit.opt('从仓配学徒做起','开始领取工资，重新积累稳定工作经历',()=>{
          begin();G.CNCareer.hire(l,{title:job,kind:'basic',income:Math.round(w*.49)});
          finish(l,a,'出狱后从学徒做起');l.stats.know+=3;
          return '你选了份有人带的活，先从点货和交接学起。第一周结束，对方把下个月的班次发给了你。';
        },3),
        kit.opt('带着原有技能，重新投简历','重新找工作，可以继续用学历和课程作品',()=>{
          begin();G.CNCareer.startSearch(l,1);finish(l,a,'出狱后重新求职');
          l.edu.label='重新找工作';return '你把这些年做过的活写进简历，也准备好必要时说明那段空档。';
        },2),
        kit.opt('先回家安顿，过阵子由自己找活','暂不自动求职，心情 +3',()=>{
          begin();G.CNCareer.normalize(l).searchStopped=true;l.edu.label='暂不求职';
          finish(l,a,'出狱后先安顿生活');l.stats.happy+=3;
          return '你先把住处和能求助的联系人定下来。手头的简历收好，等准备好再拉开下一页。';
        })
      ]);
  }

  function ventureEntry(l,id,c,kit){
    const {opt}=kit;
    const trial=Math.round(c.stake*.15/100)*100;
    const reserve=G.CNEconomy.profile(l).food*6;
    const options=[
      opt('用现职空出来的时间试一单','试单支出 '+money(trial)+'，保留原工资与岗位',()=>{
        const a=open(l,id);a.route='pilot';cash(l,-trial);l.stats.know+=4;
        next(l,a,'ventureResult');return '你没先租地方，只'+c.work+'。钱单独记，做完看回款能不能盖住花销。';
      },3),
      opt('先跟单位谈，把这件事做成项目','保留现职，次年看项目是否能立起来',()=>{
        const a=open(l,id);a.route='company';next(l,a,'ventureResult');l.stats.social+=3;
        return '你把预算和谁来负责写成一页，先拿给能决定的人。批复前照原来的班表工作。';
      },2),
      opt('放下这个机会','保留当前工作和存款',()=>{
        const a=open(l,id);finish(l,a,'没接'+c.project);return '你把原定的工作做完，给问你的人回了话，说这次不接。';
      },2)
    ];
    if(l.job.sector==='self')options.splice(1,1);
    if(l.savings<trial+reserve)options.shift();
    if(l.savings>=c.stake+reserve){
      options.splice(options.length-1,0,opt('离开原岗，投钱和人做'+c.project,
        '投入 '+money(c.stake)+'，工资停止，之后收入由项目决定',()=>{
          const a=open(l,id);a.route='own';cash(l,-c.stake);
          selfEmployed(l,a,c.job,Math.round(cap(a.pay*c.factor*.64,26000,135000)),'variable');
          next(l,a,'ventureResult');l.stats.health-=5;
          return '你把手上的事交完，和商量好的人开始'+c.donation+'。以前固定发薪的那一天，现在要看客户有没有付款。';
        },.9));
    }
    return opener(l,id,c,kit,options);
  }
  function ventureResult(l,a,c,kit){
    const {opt}=kit,b=state(l).business;
    const odds=.34+l.stats.know*.003+l.stats.social*.0018+(trained(l,a)?.08:0)+(a.route==='pilot'?.04:0);
    const good=roll(l,a,62)<odds;
    const own=b?.id===a.id&&l.job?.sector==='self'&&!l.retired;
    const options=[];
    const payout=a.route==='pilot'?(good?Math.round(c.stake*.34):0):0;
    const settle=()=>{if(payout)cash(l,payout);};
    if(!own&&sameEmployer(l,a)&&!G.CNCareer.civil(l)&&a.route==='company'&&good){
      options.push(opt('接下单位的项目岗','转任 '+c.contract+'，年薪加 23%',()=>{
        switchRole(l,a,c.contract,1.23);l.stats.social+=4;
        finish(l,a,'在原单位转任'+c.contract);
        return '预算批了，项目有了单独的人手。你转到新岗位，第一件事还是'+c.donation+'。';
      },3));
    }
    const cost=Math.round(c.stake*(good?.82:.60)/100)*100;
    if(!own&&l.savings+payout>=cost+G.CNEconomy.profile(l).food*6&&a.route!=='company'){
      options.push(opt(good?'接下后续订单，自己做':'缩小规模，再做一轮',
        '投入 '+money(cost)+'，转为经营，下一年再算回款',()=>{
          settle();cash(l,-cost);
          const pay=Math.round(cap(a.pay*c.factor*(good?.99:.53),24000,175000));
          selfEmployed(l,a,c.job,pay,'variable');next(l,a,'ventureReview');l.stats.health-=3;
          return good?'第一轮回款到了，你照对过的成本接下一轮，并把原来的工作交了。':
            '你只用付得起的那部分重开。有几样原先说要添的东西，这回还是先借着用。';
        },good?2:.65));
    }
    if(own){
      options.push(opt('先保住一份稳定的长期单','收入波动减小，规模先维持现状',()=>{
        b.mode='fixed';b.base=Math.round(b.base*(good?1.30:.86));next(l,a,'ventureReview');
        return '你把能按时交的部分留下，其他单暂时不接。每个月约好同一天核对回款。';
      },3));
      options.push(opt('按自己的打算继续做','按市场接单，收入仍有起伏',()=>{
        b.base=Math.round(b.base*(good?1.39:.72));next(l,a,'ventureReview');l.stats.health-=2;
        return '你照原来的办法去谈下一轮。再遇到赔钱的单，这回会单独记下来。';
      }));
    }
    options.push(opt(own?'停下经营，回到招聘市场':'把经过留作作品，暂时不接下去',
      (payout?'试单净到账 '+money(payout)+'。':'')+(own?'次年重新求职':'保留现有生活，有对口求职去处'),()=>{
        settle();referralTo(l,c.contract,'skilled',good?1.39:1.12,'做过行业项目，凭记录应聘');
        finish(l,a,own?'结清项目后重新求职':'留下'+c.project+'的项目经历');
        if(own)returnToMarket(l);
        return '你把结款和没做成的地方记在一起。以后投相关工作，就把这份记录带上。';
      },2));
    return choices(l,a,kit,good?'第一轮回款已经到了':'忙完才发现这单没赚到钱',
      (good?c.success:c.shortfall)+' '+c.market+familyCost(l),options);
  }
  function ventureReview(l,a,c,kit){
    const b=state(l).business;
    if(!b||b.id!==a.id||l.job?.sector!=='self'){
      return choices(l,a,kit,'以前合作的人把余下的账发过来了','你现在的工作已经换了。对方问，要不要把这段经历当一份已结的项目留着。',[
        kit.opt('确认结清，整理项目记录','保持现有工作',()=>{
          referralTo(l,c.contract,'skilled',1.29,'有相关项目交付经历');
          finish(l,a,'结清旧项目');return '你看过明细，把收到的最后一份单据和交付记录放在一起。';
        })
      ]);
    }
    const revenue=l.income,weak=revenue<b.base*.6;
    return choices(l,a,kit,weak?'账算下来，第二年还有缺口':'能不能把这个活长期做下去',
      c.market+' 上一年的经营净收入约 '+money(revenue)+'。'+familyCost(l),[
        kit.opt('继续独立经营，接单前先算清成本','保留自己的业务，未来收入根据订单变化',()=>{
          b.mode='variable';finish(l,a,'经营自己的'+c.project);
          return '你把新一年的固定费用列好。再有人来问价格，你会先把交付内容和回款日期问清。';
        },weak?1:3),
        kit.opt('缩小业务，留下可靠的长期客户','降低收入波动，每年仍有经营收入',()=>{
          b.mode='fixed';b.base=Math.round(b.base*.90);
          finish(l,a,'改为小规模长期经营');l.stats.health+=3;
          return '你把最占时间的几类单停了。剩下的几家能提前定下个月，终于不用每天都守着消息。';
        },2),
        kit.opt('办完交接，回去找一份固定工作','次年重新求职，保留行业经历',()=>{
          referralTo(l,c.contract,'skilled',1.35,'有相关经营与交付经历');
          finish(l,a,'从经营回到固定岗位');returnToMarket(l);
          return '你把手上的承诺逐项结清。找工作时，至少能说清一件事从报价到回款是怎么做完的。';
        },weak?3:1)
      ]);
  }

  function incidentEntry(l,id,c,kit){
    const {opt}=kit;
    return opener(l,id,c,kit,[
      opt('提出暂停，当面把问题说明','当天进度受影响，次年等复查，健康 −2',()=>{
        const a=open(l,id);a.route='stop';l.stats.health-=2;next(l,a,'incidentReview');
        return '你在见到能决定的人之前没签字，把'+c.concern+'当面讲清了。原来的日期只好重新定。';
      },3),
      opt('叫相关的人再查一轮，由另一组复核','多花时间核对，知识 +3',()=>{
        const a=open(l,id);a.route='check';l.stats.know+=3;next(l,a,'incidentReview');
        return '你把两份说不清的记录分开，请不在这一班的人重新核了一遍，留下了单独的结论。';
      },3),
      opt(c.underPressure,'按原计划交接，保住本次绩效，有后续责任风险',()=>{
        const a=open(l,id);a.route='sign';cash(l,2600);next(l,a,'incidentReview');
        return '当天照原计划交了。绩效先发下来，后来又有人问你能不能来解释那次交接。';
      },.7)
    ]);
  }
  function incidentReview(l,a,c,kit){
    const {opt}=kit;
    const serious=roll(l,a,71)<({stop:.13,check:.23,sign:.77}[a.route]);
    const accountable=serious&&a.route==='sign';
    const options=[];
    if(!accountable&&sameEmployer(l,a)){
      options.push(opt('接下整改，在原单位负责新的流程','转任 '+c.role+'，年薪加 16%，知识 +4',()=>{
        switchRole(l,a,c.role,1.16);l.stats.know+=4;
        finish(l,a,'转任'+c.role);return '你先把那一次交接重新过了一遍。以后碰到同样的问题，知道该找谁当场做决定。';
      },3));
    }
    if(accountable&&sameEmployer(l,a)){
      options.push(opt('接受调岗，先离开原项目','失去原来的职责，年薪减少 18%',()=>{
        G.CNCareer.changeRole(l,'现场交接助理',Math.round(l.income*.82));l.stats.happy-=6;
        finish(l,a,'被调离原项目');return '你把手里的权限交了出去，改做基础的交接。工资单也按新岗位重开了一份。';
      },3));
    }
    if(!accountable)options.push(opt('把记录交出去，继续做原来的工作','保留目前岗位，心情 +3',()=>{
      finish(l,a,'交接后留任');l.stats.happy+=3;
      return '你把有用的那几份记录留在组里。新流程有人接着管，自己的班表照旧。';
    },2));
    options.push(opt(accountable?'接受处分，离开岗位':'带着复查经验，主动离开',
      accountable?'停止领取原工资，次年重新找工作':'留下对口岗位推荐，次年可换工作',()=>{
        if(!accountable)referralTo(l,c.role,'skilled',1.28,'有行业复核经历');
        finish(l,a,accountable?'因交接责任离岗':'带着复查记录转行求职');
        if(sameEmployer(l,a))returnToMarket(l);
        return accountable?'处理单签完以后，你把手里的活交干净了。再投简历时，原来那段要自己解释。':
          '你把参与过的检查整理好。下次面试时，能给人看到当时自己具体做了什么。';
      },2));
    const result=accountable?c.harm:serious?c.after+' 有问题的部分确实牵连了别人。复查记录也写明了你之前提出过异议。':
      a.route==='sign'?c.after+' 这次事情没继续扩大，但负责人还是问，下一次谁能把这一处拦下来。':c.good;
    return choices(l,a,kit,serious?'处理结果出来了':'复查的人带回了结果',result,options);
  }

  function destination(l,a){
    const region=G.CN_DATA.provinces.find(p=>p.name===a.home.pref);
    const local=region.cities.filter(city=>city!==a.home.city).slice(0,5);
    if(local.length)return {pref:region.name,city:local[Math.floor(roll(l,a,83)*local.length)],rural:false};
    const centers=[['北京市','北京'],['上海市','上海'],['广东省','广州'],['江苏省','南京'],['天津市','天津']]
      .filter(([pref])=>pref!==a.home.pref);
    const [pref,city]=centers[Math.floor(roll(l,a,83)*centers.length)];
    return {pref,city,rural:false};
  }
  function transferEntry(l,id,c,kit){
    const {opt}=kit;
    return opener(l,id,c,kit,[
      opt('先过去看一次，再决定签不签','单位报销考察路费，下一年可决定去留',()=>{
        const a=open(l,id);a.route='visit';a.target=destination(l,a);next(l,a,'transferTerms');l.stats.know+=3;
        return '你给那边回了话，约到'+a.target.city+'看一趟。先看住在哪里，再谈需要负责哪些事。';
      },3),
      opt('把本地的条件先谈清楚','保留住处，争取在本地接一段工作',()=>{
        const a=open(l,id);a.route='stay';next(l,a,'transferTerms');l.stats.social+=3;
        return '你说想留在这里。对方让你先把留在本地能接哪段活说清楚，排班出来后再一起看。';
      },2),
      opt('不参加这轮调动','保持现在的岗位与家庭安排',()=>{
        const a=open(l,id);finish(l,a,'留在原地，没有参与调动');
        return '你的名字从外派名单上撤了下来。原来的工作继续做，通勤和家里的事照旧。';
      },2)
    ]);
  }
  function transferTerms(l,a,c,kit){
    const {opt}=kit;
    const target=a.target;
    const visit=!!target;
    const cost=visit?G.CNEconomy.moveCost(l,target):0;
    const salary=visit?Math.max(G.CNEconomy.profile(target).minMonthly*12,Math.round(a.pay*c.factor)):0;
    const options=[];
    if(visit&&l.savings>=cost&&!l.retired&&!G.CNEconomy.sameLocation(l,target)){
      options.push(opt('签合同，去'+target.city+'工作',
        '搬迁花 '+money(cost)+'，转任 '+c.arrival+'，年薪 '+money(salary),()=>{
          G.CNCareer.relocate(l,target.pref,target.city,false);cash(l,-cost);
          G.CNCareer.hire(l,{title:c.arrival,kind:a.kind,sector:a.sector==='civil'?'civil':'private',income:salary});
          delete l.employment.parentCheck;
          next(l,a,'transferReview',2);l.stats.health-=3;
          return '你搬到'+target.city+'。行李先放到住处，第二天去看新一批人的排班，照旧要从头核一遍。';
        },2));
    }
    if(sameEmployer(l,a)){
      options.push(opt('留在本地，接下'+c.anchor+'的活',
        '不搬家，年薪加约 10%，保持家里的安排',()=>{
          switchRole(l,a,c.anchor,1.10);finish(l,a,'在本地转任'+c.anchor);l.stats.social+=3;
          return '你跟那边的人对过第一次交接。回家那晚走的还是平常那条路，工作换到了新的一组。';
        },3));
    }
    options.push(opt('两边都先婉拒，照常生活','不改变现有工作',()=>{
      finish(l,a,'婉拒这轮调动');return '你答复说眼下排不开。最近要交的东西照常交，搬家的事没有再往下办。';
    },1));
    return choices(l,a,kit,visit?'看完住处，再决定往哪儿走':'留下来的岗位定了',
      (visit?target.city+'那边的职位已经写进合同。'+c.detail:c.fallback)+familyCost(l),options);
  }
  function transferReview(l,a,c,kit){
    const still=G.CNEconomy.sameLocation(l,a.target);
    const cost=G.CNEconomy.moveCost(l,a.home);
    const options=[
      kit.opt('保持现在的住处和工作','把这段经历记入履历',()=>{
        referralTo(l,c.arrival,a.kind,1.36,'有跨城项目的交付经历');
        finish(l,a,'跨城项目结束后留在现居地');
        return '第一批人的名字已经能叫全了。你把以前用的两地车票收起来，接着过这里的日子。';
      },3)
    ];
    if(!l.retired&&!G.CNEconomy.sameLocation(l,a.home)&&l.savings>=cost){
      options.push(kit.opt('搬回以前的地方，从当地重新找工作','安置费 '+money(cost)+'，保留项目履历',()=>{
        const home=a.home;
        G.CNCareer.relocate(l,home.pref,home.city,home.rural,home.countySeat,home.town);
        if(!l.job&&!l.employment.search)G.CNCareer.startSearch(l,1);
        cash(l,-cost);referralTo(l,c.anchor,a.kind,1.29,'有跨城项目的交付经历');
        finish(l,a,'回到原居地重新求职');return '你重新去看原单位和周边单位的招聘。项目做过，住在哪儿可以重选。';
      }));
    }
    return choices(l,a,kit,'上一轮跨城项目已经做完',
      (still?'你在'+a.target.city+'已经过完两个年头。新来的同事开始来问你的意见。':
        '项目的最后一份交接通知发到了你手机上。你也搬到了新的地方，有人问起之前那一段。')+familyCost(l),options);
  }

  function recoveryEntry(l,id,c,kit){
    const {opt}=kit;
    const consult=2800;
    const options=[
      opt('申请调到低负担的岗位','换成 '+c.coach+'，年薪减少约 13%，下一年再看身体',()=>{
        const a=open(l,id);a.route='adjust';next(l,a,'recoveryReview');switchRole(l,a,c.coach,.87);
        l.stats.health+=4;
        return '你从原来的班上撤了下来。头一周不用再赶同样的工时，工资也按新的岗位算。';
      },3),
      opt('请一段假，先把身体稳下来','支出 '+money(consult)+'，下一年工作到账按七成五结算',()=>{
        const a=open(l,id);a.route='rest';next(l,a,'recoveryReview');cash(l,-consult);
        l.stats.health+=5;return '你把几天需要换班的日子划出来。现在按检查后的安排先休，何时回去还得再看。';
      },3),
      opt('旺季结束前先照常做','保留目前工资，身体可能继续变差',()=>{
        const a=open(l,id);a.route='push';next(l,a,'recoveryReview');l.stats.health-=5;
        return '你把检查单收起来，先把眼下排好的班顶过去。下一次排班表发来时，几天都和之前一样长。';
      },1)
    ];
    if(l.savings<consult)options.splice(1,1);
    return opener(l,id,c,kit,options);
  }
  function recoveryReview(l,a,c,kit){
    const {opt}=kit;
    const risk={adjust:.13,rest:.20,push:.68}[a.route];
    const relapse=roll(l,a,95)<risk+(1-l.stats.health/100)*.1;
    const options=[];
    if(sameEmployer(l,a)){
      options.push(opt(a.route==='adjust'?'继续做带教和交接':'申请转做'+c.coach,
        a.route==='adjust'?'保留新岗位，健康 +5':'换到低负担的岗位，年薪减少约 13%，健康 +5',()=>{
          if(l.job.title!==c.coach)switchRole(l,a,c.coach,.87);
          l.stats.health+=5;l.stats.know+=4;finish(l,a,'因身体原因转为带教工作');
          return '你先带了一位新人。原来由你亲手做完的活，现在可以让新人照着顺序来，自己把最后一道关。';
        },3));
    }
    if(!relapse&&a.route!=='adjust')options.push(opt('按新的时间表回到常规岗位','保留原岗和薪资，健康 +3',()=>{
      l.stats.health+=3;finish(l,a,'恢复后留在原岗位');
      return '你重新接了一部分原来的活。要是排班又挤到一起，就及时换后面的那两天。';
    },2));
    const fee=relapse?4600:2500;
    options.push(opt('暂时离开，先恢复再转行',
      '安排恢复支出 '+money(fee)+'，下一年能找更轻的工作',()=>{
        cash(l,-fee);l.stats.health+=relapse?6:3;
        referralTo(l,c.coach,'skilled',1.14,'有多年实操经历，考虑较轻体力的岗位');
        finish(l,a,'离开原行业，按身体情况重新找工作');
        if(sameEmployer(l,a))returnToMarket(l);
        return '你不再把下一次排班当成已经答应的事。找工作时，先问这份活一天要站多久、有没有人换手。';
      },relapse?2:1));
    return choices(l,a,kit,relapse?'身体还是接不住原来的班':'终于能按新的办法过一周',
      (relapse?c.relapse:c.made)+familyCost(l),options);
  }

  function closureEntry(l,id,c,kit){
    const {opt}=kit;
    const owed=Math.round(cap(l.income*.125,4000,30000));
    return opener(l,id,c,kit,[
      opt('先拿能结的部分，另找工作','先到账 '+money(Math.round(owed*.50))+'，保留后续结算单',()=>{
        const a=open(l,id);a.route='leave';a.owed=owed;cash(l,Math.round(owed*.50));next(l,a,'closureTerms');
        returnToMarket(l);
        return '你签下已经收到的部分，带走结算单。这周把工位清完，下周就开始看别的地方。';
      },3),
      opt('跟同事一起核对工时，等统一结算','下一年工资可能短发，追回欠款的机会更大',()=>{
        const a=open(l,id);a.route='together';a.owed=owed;next(l,a,'closureTerms');l.stats.social+=3;
        return '你们商量好各自把哪几天写出来，等能查明账的人来对。忙还是照常忙，拖着的钱还没到。';
      },3),
      opt('先问客户能否转到别处，给自己留条路','保留工作和业务联系人，次年决定是否换行',()=>{
        const a=open(l,id);a.route='clients';a.owed=owed;next(l,a,'closureTerms');
        l.stats.know+=3;
        return '你把做到哪一份、谁还在等交付写了下来。等结算通知的时候，有几位客户问你下一步去哪儿。';
      },2)
    ]);
  }
  function closureTerms(l,a,c,kit){
    const {opt}=kit;
    const quota=roll(l,a,111)<(.39+l.stats.social*.0045+(a.route==='together'?.18:0))?.95:.40;
    const sent=a.route==='leave'?Math.round(a.owed*.5):0;
    const payout=Math.max(0,Math.round(a.owed*quota)-sent);
    const quit=()=>{
      if(payout)cash(l,payout);
      if(sameEmployer(l,a))returnToMarket(l);
    };
    const options=[
      opt('和同事收好结算单，继续找工作',
        '结算到账 '+money(payout)+'，可凭交接经历找对口岗位',()=>{
          quit();referralTo(l,c.route,'skilled',1.27,'有关停后的交接经历');
          finish(l,a,'结清后进入招聘市场');
          return '你把收到的钱和已经交到哪一步各记了一遍。下次再遇到要求当日签交接的人，也有一份可对的记录。';
        },3)
    ];
    const mayBuy=a.route==='clients'&&l.savings+payout>=c.stake+G.CNEconomy.profile(l).food*6;
    if(mayBuy)options.push(opt('和同事接下部分业务，自己做',
      '投入 '+money(c.stake)+'，下一年清点回款',()=>{
        quit();cash(l,-c.stake);
        selfEmployed(l,a,c.takeover,Math.round(cap(a.pay*.60,25000,140000)),'variable');
        next(l,a,'closureOwnership');l.stats.health-=4;
        return '对方同意把能交接的那一段留给你们。布置好手边的东西以后，你先给愿意留下的客户逐个回话。';
      },1.6));
    if(quota<.5)options.push(opt('只结清眼前一笔，另外学门手艺','保留现在的安排，下一年可投基础岗位',()=>{
      quit();l.stats.know+=4;
      referralTo(l,suburb(l)?'镇上仓配协助员':'仓储交接助理','basic',1.07,'有一线班组交接记录');
      finish(l,a,'关停后换到另一个行业');
      return '剩下的账一时结不出来。你把旧的活留在履历中，先找一份从头也能学的。';
    },2));
    if(a.route==='leave')options.push(opt('先用手里的结算款把生活安顿好',
      '保持当前工作或求职状态，心情 +3',()=>{
        if(payout)cash(l,payout);l.stats.happy+=3;finish(l,a,'关停后按自己的安排继续');
        return '你把下个月非得花的钱先留出来。接下来的日子，按眼下已经定好的安排过。';
      }));
    return choices(l,a,kit,'原来的地方已经关了',
      c.team+' 这次还能补到 '+money(payout)+'。手里剩下的是'+c.dues+'的记录。',options);
  }
  function closureOwnership(l,a,c,kit){
    const b=state(l).business,own=b?.id===a.id&&l.job?.sector==='self'&&!l.retired;
    const options=[];
    if(own)options.push(kit.opt('缩小规模，固定接一份长期订单','留在新行业，降低收入波动',()=>{
      b.mode='fixed';b.base=Math.round(b.base*.92);finish(l,a,'接手后保住长期客户');
      return '你们没再接新场地，手头留下能按月结的那一家。下个月的排班第一回能提前贴出来。';
    },3));
    options.push(kit.opt('把旧业务交接完，准备下一份工作',own?'停止经营，恢复求职':'现有工作照旧',()=>{
      if(own)returnToMarket(l);
      referralTo(l,c.route,'skilled',1.30,'有实际业务接管经历');
      finish(l,a,'接手业务后回到招聘市场');
      return '你把还有承诺的几件事都交完。再有人问能不能直接接整组活，你知道该先问什么。';
    },2));
    return choices(l,a,kit,'接下的这段活，做满了一年','原来的客户有些还在，有些已经换了人。要不要继续，要先看你愿不愿把下半年的时间也留出来。'+familyCost(l),options);
  }

  function workPayFactor(l){
    const a=active(l);
    if(!a||!sameEmployer(l,a)||l.age!==a.start+1)return 1;
    const mode=cases[a.id].mode;
    if(mode==='recovery'&&a.route==='rest')return .75;
    if(mode==='closure'&&a.route==='together')return .79;
    return 1;
  }
  function controlsEmployment(l){
    const a=active(l);
    if(!a||!sameEmployer(l,a))return false;
    const mode=cases[a.id].mode;
    return mode==='closure'||mode==='integrity'&&['questioned','ruling'].includes(a.stage);
  }
  const entryFor={creator:creatorEntry,integrity:integrityEntry,venture:ventureEntry,incident:incidentEntry,transfer:transferEntry,recovery:recoveryEntry,closure:closureEntry};
  const stages={audience:creatorAudience,creatorReview,creatorLater,reported,questioned,ruling,release,
    ventureResult,ventureReview,incidentReview,transferTerms,transferReview,recoveryReview,closureTerms,closureOwnership};
  function eligible(l,c,field){
    const title=l.job.title;
    return c.fields.includes(field)&&(!c.authority||c.authority.test(title))&&
      (!c.position||c.position.test(title))&&(!c.exclude||!c.exclude.test(title))&&
      (!c.local||suburb(l))&&(c.mode!=='recovery'||l.age>=33&&l.stats.health<83)&&l.age-(l.job.sinceAge??l.age)>=(c.tenure||3);
  }
  function entry(l,kit){
    const s=state(l);
    if(!l.job||l.retired||l.age<23||l.age>62||s?.active||s?.record&&!s.record.released||
      (s?.history?.length||0)>=7||s?.history.filter(row=>!row.declined).length>=3||l.choices.some(row=>row.age===l.age)||
      l.flags.familyCrisisAge===l.age||l.employment?.pending||l.employment?.search||
      l.age-(s?.history?.at(-1)?.end??-20)<(s?.history?.at(-1)?.declined?3:5))return null;
    const field=G.CNWorkStories.category(l);
    if(!field)return null;
    const catalog=Object.entries(cases).filter(([id,c])=>eligible(l,c,field)&&!s?.history.some(row=>row.id===id));
    if(!catalog.length||draw(l,0x41524301+l.age*127)>=.16)return null;
    const [id,c]=catalog[Math.floor(draw(l,0x41524302+l.age*127)*catalog.length)];
    return entryFor[c.mode](l,id,c,kit);
  }
  function follow(l,kit){
    const a=active(l);
    if(!a||l.age<a.due)return null;
    return stages[a.stage](l,a,cases[a.id],kit);
  }
  function year(l,log){
    const s=state(l);
    if(!s||confined(l))return 0;
    const b=s.business;
    if(b&&(l.retired||l.job?.sector!=='self'||l.job?.title!==b.title))delete s.business;
    else if(b&&l.age>b.start){
      const phase=l.age-b.start;
      const shock=draw(l,0x42555338+l.age*313);
      const stable=b.mode==='fixed';
      const multiplier=stable?.78+shock*.48:shock<.20?.13+shock*.80:shock<.75?.53+shock*.85:1.52+(shock-.75)*2;
      const pay=Math.round(b.base*multiplier*(1+Math.min(6,phase-1)*.025));
      l.income=pay;
      l.job.salaryHistory.push(pay);if(l.job.salaryHistory.length>12)l.job.salaryHistory.shift();
      if(multiplier<.55){
        l.stats.happy-=3;
        log(l,'work','这一年几笔单没接成。'+b.title+'的全年收入只有 '+money(pay)+'。','bad');
      }else if(phase<=3||multiplier>1.5){
        log(l,'work',b.title+'的几笔账结完了，全年收入 '+money(pay)+'。',multiplier>1.4?'good':'neutral');
      }
    }
    const a=s.active;
    if(!a?.side)return 0;
    const amount=Math.round(a.side*(.77+draw(l,0x53494411+l.age*309)*.45));
    a.lastSide=amount;
    l.stats.health-=2;
    log(l,'work','工作之外做的几条内容结了款，今年多到账 '+money(amount)+'。','good');
    return amount;
  }
  function referral(l){
    const r=state(l)?.referral;
    return r&&l.age-r.age<=7&&G.CNEconomy.sameLocation(l,r.home)?r:null;
  }
  function summary(l){
    const s=state(l);
    if(!s)return null;
    return {
      current:s.active?{id:s.active.id,start:s.active.start,title:cases[s.active.id]?.title}:null,
      history:s.history.map(row=>({...row,title:cases[row.id]?.title})),
      record:!!s.record,confined:!!s.custody,until:s.custody?.until,
      business:l.job?.sector==='self'&&!l.retired?s.business?.title||'':''
    };
  }
  const paths={
    creator:{audience:['camera','edit'],creatorReview:['camera','edit'],creatorLater:['camera']},
    integrity:{reported:[],questioned:[],ruling:[],release:[]},
    venture:{ventureResult:['pilot','company','own'],ventureReview:['pilot','own']},
    incident:{incidentReview:['stop','check','sign']},
    transfer:{transferTerms:['visit','stay'],transferReview:['visit']},
    recovery:{recoveryReview:['adjust','rest','push']},
    closure:{closureTerms:['leave','together','clients'],closureOwnership:['clients']}
  };
  function valid(l){
    const s=state(l);
    if(s==null)return true;
    const number=(v,lo,hi)=>Number.isInteger(v)&&v>=lo&&v<=hi;
    const past=v=>number(v,18,l.age);
    const text=(v,max=110)=>typeof v==='string'&&v.length>0&&v.length<=max;
    const location=x=>x&&typeof x.rural==='boolean'&&G.CN_DATA.provinces.some(p=>p.name===x.pref&&p.cities.includes(x.city))&&
      G.CNEconomy.validCountySeat(x)&&(!x.town||G.CNEconomy.validTown(x));
    const caseExists=id=>typeof id==='string'&&Object.hasOwn(cases,id);
    if(!Array.isArray(s.history)||s.history.length>7||s.history.filter(row=>row&&!row.declined).length>3||s.history.some(row=>!row||!caseExists(row.id)||
      !past(row.start)||!number(row.end,row.start,l.age)||!text(row.result)||row.declined!=null&&typeof row.declined!=='boolean'))return false;
    if(new Set(s.history.map(row=>row.id)).size!==s.history.length)return false;
    const a=s.active;
    if(a&&(!caseExists(a.id)||!Object.hasOwn(stages,a.stage)||!past(a.start)||!number(a.due,a.start+1,117)||
      !number(a.hired,16,a.start)||!location(a.home)||!text(a.job)||!['private','civil','self'].includes(a.sector)||
      !['basic','skilled','college'].includes(a.kind)||!number(a.pay,0,1e10)||
      a.target&&!location(a.target)||a.owed!=null&&!number(a.owed,4000,30000)||a.side!=null&&!number(a.side,0,150000)))return false;
    if(a){
      const mode=cases[a.id].mode,routes=paths[mode][a.stage];
      if(!routes||routes.length&&!routes.includes(a.route)||!routes.length&&a.route!=null)return false;
      if(s.history.some(row=>row.id===a.id)||s.history.length>=7||s.history.filter(row=>!row.declined).length>=3)return false;
      if(mode==='transfer'&&(a.route==='visit')!==!!a.target)return false;
      if(mode==='closure'&&a.owed==null)return false;
      if(a.stage==='creatorLater'&&!a.side)return false;
      if(a.lastSide!=null&&!number(a.lastSide,0,200000)||a.repaid!=null&&typeof a.repaid!=='boolean')return false;
      if(a.stage==='release'&&!s.custody)return false;
    }
    if(s.custody&&(!s.record||a?.stage!=='release'||s.custody.until!==a.due||l.job||l.income!==0||
      !number(s.custody.until,s.record.age+1,s.record.age+3)))return false;
    if(s.record&&(!past(s.record.age)||s.record.released!=null&&!number(s.record.released,s.record.age+1,l.age)||
      !s.custody&&s.record.released==null))return false;
    if(s.business&&(!caseExists(s.business.id)||!past(s.business.start)||!number(s.business.base,1,300000)||
      !['fixed','variable'].includes(s.business.mode)||!text(s.business.title)))return false;
    const r=s.referral;
    if(r&&(!text(r.title)||!text(r.source)||!past(r.age)||!location(r.home)||!['basic','skilled','college'].includes(r.kind)||
      !Number.isFinite(r.coefficient)||r.coefficient<.7||r.coefficient>2))return false;
    return true;
  }
  G.CNCareerArcs={active,confined,conviction,controlsEmployment,workPayFactor,year,entry,follow,referral,summary,valid};
})(typeof window!=='undefined'?window:globalThis);
