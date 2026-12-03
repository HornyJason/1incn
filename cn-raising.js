/* 家里谁带孩子、成年子女读书和两代人换住处。 */
(function(G){
  'use strict';
  const draw=(l,s)=>G.CNQueer.draw(l.seed,s),money=n=>G.CNEngine.money(n);
  const activeKids=(l,billing=false)=>l.kids.filter(k=>{
    if(k.alive===false)return false;
    const end=k.adopted?Math.max(6,(k.joinedAge??k.birthAge)-k.birthAge+1):3;
    return l.age-k.birthAge<end+Number(billing);
  });
  const adult=n=>n?.alive!==false;
  const parentNames={mother:'妈妈',father:'爸爸'};
  const childTitle=k=>k.sex==='F'?'女儿':'儿子';
  function childPartner(l,k){
    if(!k.grandchild)return null;
    const sex=k.sex==='F'?'M':'F',salt=0x46504152+k.birthAge*593;
    const d=G.CN_DATA;
    const name=d.surnames[Math.floor(draw(l,salt)*d.surnames.length)]+
      d.given[sex][Math.floor(draw(l,salt+1)*d.given[sex].length)];
    return {age:l.age-k.birthAge+Math.floor(draw(l,salt+2)*7)-3,sex,name,title:k.sex==='F'?'女婿':'儿媳'};
  }
  function caregiver(l,k){
    const p=l.fam[k];
    return p?.alive&&p.health>=52&&p.age0+l.age>=52;
  }
  function childcareAtHome(l,p){
    return activeKids(l,true).length>0&&G.CNEconomy.sameLocation(l,p.home||G.CNHousehold.parentPlace(l,p.since));
  }
  function plan(l){
    const p=l.kinship?.childcare;
    if(!p||p.mode==='refused')return null;
    if(p.mode==='spouse'&&l.spouse?.name!==p.name)return null;
    if(p.mode==='grandparent'&&(!caregiver(l,p.key)||!childcareAtHome(l,p)))return null;
    return p;
  }
  function quote(l){
    const p=G.CNEconomy.profile(l);
    return ({上海:9500,北京:9500,深圳:9000,广州:8400,杭州:8200,苏州:7700,成都:7800,武汉:6900})[!l.rural&&!l.countySeat&&!l.town?l.city:'']||
      (l.rural?4800:l.town?5000:l.countySeat?5200:p.tier==='区域中心城市'?6800:5800);
  }
  function careDecision(l,{dec,opt}){
    const k=activeKids(l)[0],previous=l.kinship.childcare;
    if(!k||plan(l))return null;
    const refusal=previous?.mode==='refused'&&previous.id===k.id;
    const id='childcare_'+k.id+(refusal?'_afterRefusal':previous?'_'+l.age:'');
    if(l.done[id])return null;
    const same=G.CNEconomy.sameLocation(l,G.CNEconomy.parentAddress(l));
    const backup=['mother','father'].find(key=>caregiver(l,key));
    const fee=quote(l),setup=same?350:650;
    const set=(mode,extra={})=>{l.kinship.childcare={mode,id:k.id,since:l.age,...extra};};
    const choices=[];
    const monthly=n=>Math.round(n/12).toLocaleString('zh-CN')+' 元';
    const halfPay=n=>'税前月薪 '+monthly(n)+' → '+monthly(n/2);
    const working=l.job&&!l.retired;
    choices.push(opt(working?'我改做兼职，腾出时间带孩子':'我先在家带孩子',
      working?halfPay(l.income):'目前没上班，带娃期间上班按半薪计算',()=>{
        set('self');
        return working?'你和单位约好暂时少上班，把空出来的时间用来带孩子。':'这段时间你先在家带孩子。家里的日常开支按现有收入来算。';
      },2));
    if(l.spouse)choices.push(opt('和'+l.spouse.name+'商量，由对方做兼职带孩子',halfPay(l.spouse.income),()=>{
      set('spouse',{name:l.spouse.name});
      return l.spouse.name+'同意先做兼职。你们把接下来每个月少领的工资重新算进了家用。';
    },2));
    choices.push(opt('请一位全职育儿嫂','每月 '+money(fee)+'，全年 '+money(fee*12),()=>{
      set('nanny');return '你们选定了长期白班，每月发工资。这笔钱在孩子上托班或上学之前都要留出来。';
    },.35));
    if(backup&&!refusal){
      const who=parentNames[backup];
      const housing=G.CNHousehold.rentChange(l,{addParents:[backup]});
      choices.push(opt('问问'+who+'能不能帮忙带',
        '可能婉拒。答应后同住，每月添 '+money(setup)+' 家用。'+housing,()=>{
          const trust=l.stats.social;
          const accepts=trust>=35&&draw(l,0x43435200+k.birthAge)<Math.min(.9,.43+(trust-35)*.012+(same?.12:0));
          if(!accepts){
            set('refused');return who+'没答应。“偶尔替你看一天行，天天带我吃不消。”你得再找个办法。';
          }
          set('grandparent',{key:backup,home:G.CNEconomy.address(l)});
          return who+'答应搬来一起住，白天帮你带孩子。'+housing+'。你们说好了，每月再添 '+money(setup)+' 家用。';
        },2));
    }
    const title=refusal?'长辈带不了，换个办法':previous?'接下来谁来带孩子？':
      k.adopted?'孩子接回家了，白天谁带？':'孩子出生了，白天谁带？';
    const text=refusal?'长辈说偶尔来一趟没问题，天天来实在排不开。下一周开始，白天还得找人。':
      (previous?'原先白天带孩子的人下个月就来不了了。':k.adopted?'你刚把'+k.name+'接回家。':k.name+'刚出生。')+
      '到了工作日，谁在家看孩子，还得先定下来。';
    return [dec(l,id,title,text,choices)];
  }
  function wage(l,mode){
    const selected=plan(l);
    return selected?.mode===mode&&activeKids(l,true).length?.5:1;
  }
  function careExpense(l){
    const p=plan(l);
    if(!p||!activeKids(l,true).length||l.age<=p.since)return 0;
    if(p.mode==='nanny')return quote(l)*12;
    if(p.mode==='grandparent')return (G.CNEconomy.sameLocation(l,G.CNEconomy.parentAddress(l))?350:650)*12;
    return 0;
  }
  function year(l){
    if(l.kinship?.childcare&&!activeKids(l,true).length)delete l.kinship.childcare;
  }
  function careLabel(l){
    const p=plan(l);
    if(!p||!activeKids(l).length)return '';
    return {self:'你负责白天带孩子 · 工资减半',spouse:p.name+'负责白天带孩子 · 工资减半',
      nanny:'全职育儿嫂 · 每月 '+money(quote(l)),grandparent:parentNames[p.key]+'白天帮忙带孩子'}[p.mode]||'';
  }
  function develop(l,k,i,age){
    if(age>18)return;
    const cap=n=>Math.min(100,Math.max(1,Math.round(n)));
    const degree=({'中职':1,'大专':2,'本科':3,'硕士':4,'博士':5})[G.CNEconomy.completedDegree(l)]||0;
    const seed=0x4348494c+k.birthAge*1597+i*97;
    if(k.know==null)k.know=cap(10+draw(l,seed)*32+degree*1.6+l.stats.know*.16+age*.8);
    else k.know=cap(k.know+draw(l,seed+age*13)*1.6+l.stats.know*.005+(k.interest?.length?.28:0));
    if(k.social==null)k.social=cap(8+draw(l,seed+1)*34+degree*.6+l.stats.social*.18+age*.6);
    else k.social=cap(k.social+draw(l,seed+age*13+1)*1.3+l.stats.social*.006);
  }
  function school(l,k,i,age,log){
    if(age===12&&!k.middleSchool){
      k.middleSchool=(l.rural?'镇中心初中':l.city+'的片区初中');
      log(l,'family',k.name+'收到了'+k.middleSchool+'的报到通知。周一带户口资料过去，放学时间比小学晚半小时。','good');
    }
    if(age===15&&!k.highSchool){
      const academic=Math.max(.23,Math.min(.91,.60+(k.interest?.length?.06:0)+((k.know??38)-38)*.007));
      const passed=draw(l,0x48494748+k.birthAge*31+i)<academic;
      k.schoolTrack=passed?'高中':'中职';
      k.highSchool=passed?(l.rural?'县里的普通高中':l.city+'的普通高中'):(l.rural?'县里的中职学校':l.city+'的职业学校');
      log(l,'family',passed?k.name+'中考过了普高线，录取到'+k.highSchool+'。':k.name+'中考没过普高线，决定去'+k.highSchool+'。',passed?'good':'neutral');
    }
  }
  function admission(l,k,i,subject){
    const roll=draw(l,0x434f4c00+k.birthAge*11+i)-((k.know??40)-40)*.004;
    const tier=k.schoolTrack==='中职'?'专科':roll<.08?'985':roll<.24?'211':roll<.80?'一本':'专科';
    const candidates=G.CNEducation.campusOptions(l,tier);
    const chosen=candidates[Math.floor(draw(l,0x434f4c01+k.birthAge*11+i)*candidates.length)];
    if(!chosen)return '录取手续办好了，想去读'+subject+'。';
    Object.assign(k,{pref:chosen.pref,city:chosen.city});
    Object.assign(k.nextStep,{school:chosen.school,tier});
    return '我考上了'+chosen.school+'，在'+chosen.city+'。想读'+subject+'。';
  }
  const access={work:'用课余打工补缺口',basic:'能正常吃饭通学，额外开支要算着来',open:'能自付异地实习或材料费'};
  const baseline=(l,k)=>Math.round(G.CNEconomy.profile({pref:k.pref||l.pref,city:k.city||l.city,rural:false}).food*.81/100)*100;
  function allowanceOptions(l,k,opt,finish){
    const income=G.CNEconomy.earned(l)+(l.spouse?.income||0)*.55;
    const capacity=Math.max(0,l.savings)+income*.36;
    return [3800,2600,1800,1200,600,0].filter(amount=>!amount||amount*12<=Math.max(7200,capacity)&&capacity>=amount*4).map(amount=>{
      const need=baseline(l,k),track=amount<need?'work':amount<need+1100?'basic':'open';
      return opt(amount?'每月给 '+money(amount):'生活费由孩子自己筹',
        (amount?'一年最多 '+money(amount*12)+' · ':'')+access[track],()=>{
          finish(amount);
          return amount?'你答应每月转 '+money(amount)+'。'+k.name+'说每月一号要交住宿网费，先算进来了。':
            k.name+'把助学岗和补助申请日期抄在桌上，准备先问辅导员。';
        },amount===1200||amount===1800?2:1);
    });
  }
  function settle(l,available,log){
    let spent=0;
    for(const k of l.kids){
      const p=k.nextStep,a=l.age-k.birthAge;
      if(k.alive===false||a<=18||a>(p?.delayed?23:22)||p?.route!=='study'||p.completed||p.monthlyAllowance==null)continue;
      const annual=Math.min(p.monthlyAllowance*12,Math.max(0,Math.floor(available-spent)));
      spent+=annual;
      const received=Math.floor(annual/12),need=baseline(l,k);
      const track=received<need?'work':received<need+1100?'basic':'open';
      const before=p.supportLevel;
      p.supportLevel=track;p.paidMonthly=received;
      if(track==='work')p.shortYears=(p.shortYears||0)+1;
      if(!before||before!==track){
        const text={
          work:['这学期去食堂收餐盘。周五有门课卡着下班时间，只能和同事换班。','来电话说周末在便利店替班，原来约一起做作业的同学先走了。'],
          basic:['把伙食、交通和话费分开放。社团要先垫一笔材料费，打算下月再参加。','发来一张这个月的开支表。食堂卡够用，周末那趟出城就先不去了。'],
          open:['报了暑假的外地实习。单位不给住宿补贴，好在能先把床位订下来。','买齐了做作品的材料。舍友去问哪里借设备，孩子跟着去约了一次。']
        }[track];
        log(l,'family',k.name+text[Math.floor(draw(l,0x4d4f4e00+l.age+k.birthAge)*text.length)],track==='work'?'neutral':'good');
      }
    }
    return spent;
  }
  function allowanceRequest(l,{dec,opt}){
    for(const k of l.kids){
      const p=k.nextStep,a=l.age-k.birthAge,id='childAllowance_'+k.id;
      if(k.alive===false||a!==20||p?.supportLevel!=='work'||p.monthlyAllowance==null||l.done[id]||
        draw(l,0x4d4f4e11+k.birthAge)>.24)continue;
      const ask=baseline(l,k),current=p.monthlyAllowance;
      const options=[opt('暂时加不了','维持每月 '+money(current),()=>{
        return k.name+'把周末两班都接了，问你放假能不能回来住几天。';
      })];
      for(const amount of [400,800])if(current+amount<=6000&&l.savings+G.CNEconomy.earned(l)*.12>=amount*6)options.unshift(
        opt('每月加 '+money(amount),'此后每年多支出 '+money(amount*12),()=>{
          p.monthlyAllowance+=amount;return '下个月起，你每月多转 '+money(amount)+'。'+k.name+'说可以先少上一班周末班。';
        },2));
      return [dec(l,id,k.name+'问能不能多给一点生活费',''+k.name+'把这月的饭钱、车费和杂费列在消息里：“我算了一下，每个月大概要 '+money(ask)+'。这个月还能靠多上一班凑，家里下个月能加一点吗？”',options)];
    }
    return null;
  }
  function finishStudy(l,k,log){
    const p=k.nextStep;
    if(p.route!=='study')return false;
    if(!p.delayed&&(p.shortYears||0)>=2&&draw(l,0x47524144+k.birthAge)<.18){
      p.delayed=true;
      log(l,'family',k.name+'有门课没修完。连着打工的几个学期，缺的课一直没补上，毕业要推迟一年。','neutral');
      return true;
    }
    if(p.delayed&&l.age-k.birthAge===22)return true;
    return false;
  }
  function finished(k){
    if(k.nextStep?.supportLevel==='open')return '毕业前做过的外地实习留下了推荐信。';
    if(k.nextStep?.supportLevel==='work')return '排课时得给兼职让时间，毕业后总算可以换掉夜班。';
    if(k.nextStep?.supportLevel==='basic')return '孩子把剩下的餐卡钱退了，说第一份工资到了要请你吃饭。';
    return '';
  }
  function retireAge(l){
    if(l.flags.retiredAge!=null)return l.flags.retiredAge;
    const c=l.choices.find(row=>row.id==='retirement');
    return l.flags.retireAt??c?.age??60;
  }
  function moveNear(l,k,together,fee){
    const old={pref:l.pref,city:l.city,rural:l.rural,countySeat:l.countySeat};
    G.CNCareer.relocate(l,k.pref,k.city);
    l.flags.livesWithParents=false;
    if(l.spouse){l.spouse.pref=k.pref;l.spouse.city=k.city;}
    if(together){
      l.properties.filter(p=>p.use==='self').forEach(p=>p.use='vacant');
      G.CNAssets.sync(l);delete k.atParents;
      l.flags.livingWithChild={id:k.id,name:k.name,pref:k.pref,city:k.city};
    }
    l.savings-=fee;
    if(old.pref!==l.pref||old.city!==l.city)l.flags.moveYear=l.age;
  }
  function laterDecisions(l,{dec,opt}){
    if(l.choices.some(c=>c.age===l.age)||l.retired&&l.age<=retireAge(l))return null;
    if(l.retired&&!l.done.retireMove&&!l.flags.livingWithChild){
      const delay=1+Math.floor(draw(l,0x5245544d)*2),elapsed=l.age-retireAge(l);
      const k=l.kids.find(k=>adult(k)&&l.age-k.birthAge>=22&&k.city&&!k.atParents&&
        !(l.pref===k.pref&&l.city===k.city));
      if(k&&elapsed>=delay&&elapsed<=3){
        const cost=G.CNEconomy.moveCost(l,{pref:k.pref,city:k.city});
        const options=[];
        if(l.savings>=cost)options.push(opt('在'+k.city+'另租一套，住近一点','安置费 '+money(cost)+'，以后按当地支付租金',()=>{
          moveNear(l,k,false,cost);return '新家离'+k.name+'家三站公交。你们先约了每周一起吃一顿饭。';
        },2));
        if(l.savings>=cost&&l.stats.social>=40)options.push(opt('问'+k.name+'能不能一起住','看孩子是否同意，搬过去可免租',()=>{
          if(draw(l,0x5245544e+k.birthAge)>.46+(l.stats.social-40)*.011)return k.name+'说现在那套房住不开。你先留在原住处。';
          moveNear(l,k,true,cost);return '搬过去那天，'+childTitle(k)+'把床铺好了。'+
            (k.grandchild?'孩子听见门响，从屋里跑出来看自己房间隔壁住谁。':'晚上谁也没来得及做饭，你们在楼下吃了一顿。');
        }));
        options.push(opt('先留在现在的住处','往来探望',()=> '你们约好了过一阵在家见。下次来住几天，先不用收拾行李。',2));
        return [dec(l,'retireMove','退休以后，要不要住得近一点？',k.name+'在'+k.city+'住了几年。上次见面，孩子带你绕了小区一圈，说同一条街上最近有套房在出租，离公交站也近。',options)];
      }
    }
    if(l.done.childReturns||l.flags.livingWithChild||l.retired&&l.age<=retireAge(l)+2)return null;
    const k=l.kids.find(k=>{
      const age=l.age-k.birthAge;
      return adult(k)&&age>=24&&age<=32&&k.city&&!k.atParents&&
        draw(l,0x43485200+k.birthAge)<.43&&age>=24+Math.floor(draw(l,0x43485201+k.birthAge)*6);
    });
    if(!k)return null;
    const housing=G.CNHousehold.housing(l),next=G.CNHousehold.housing(l,{addChild:k});
    const room=next.monthly<=housing.monthly;
    const who=childTitle(k),family=childPartner(l,k);
    const options=[];
    if(room||l.savings>=next.monthly)options.push(opt(room?'把空房收拾出来，让孩子住两年':'同意，一起换租 '+next.rooms+' 居',
      G.CNHousehold.rentChange(l,{addChild:k})+'，孩子分担家用',()=>{
        k.atParents={age:l.age,extraRent:!room,oldPref:k.pref,oldCity:k.city};k.pref=l.pref;k.city=l.city;
        return who+'把行李搬了进来。'+(family?family.title+'牵着孩子，先问小书桌能放哪儿。':'吃饭时你重新拿了套餐具，摆回以前那个位置。')+
          '他们先住两年，水电和饭钱每月一起算。';
      },3));
    options.push(opt('帮忙看看附近的出租房','各自住，不增加家用',()=> '你把两处房源发过去，周末顺便一起看看。'));
    return [dec(l,'childReturns',who+'想回来住一阵',who+'发来房东催续租的消息。'+
      (family?'“我们商量了，想回去住两年。我找工作，孩子上学也在附近看。你那儿住得开吗？”':
        '“我不想续了，找工作也想换个地方。要是家里住得开，我能不能先回来住一阵？”'),options)];
  }
  function cohabitation(l,log){
    const k=l.kids.find(k=>k.atParents&&k.alive!==false);
    if(!k)return {food:0,pay:0};
    if(l.age>k.atParents.age+2||l.pref!==k.pref||l.city!==k.city){
      delete k.atParents;log(l,'family',k.name+'找到了自己的住处。门口那对纸箱终于搬空了。');return {food:0,pay:0};
    }
    if(l.age<=k.atParents.age)return {food:0,pay:0};
    const p=G.CNEconomy.profile(l),pay=Math.min(10800,Math.round(p.food*6/100)*100);
    return {food:Math.round(p.food*(k.grandchild?9:5)),pay};
  }
  G.CNRaising={year,careDecision,childcareAtHome,wage,careExpense,careLabel,quote,develop,school,admission,allowanceOptions,settle,allowanceRequest,finishStudy,finished,laterDecisions,cohabitation,childPartner,retireAge};
})(typeof window==='undefined'?globalThis:window);
