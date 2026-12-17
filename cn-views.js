/* 账本、同日人生、人生册：纯渲染，存档变更由 cn-app.js 管理。 */
(function(G){
  const E=G.CNEngine,D=G.CN_DATA;
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const m=n=>esc(E.money(Number.isFinite(n)?n:0));
  function budget(l){
    const f=l.finances,p=E.cityProfile(l);
    if(!f)return '<h3>把日子算清楚</h3><p class="small muted">推进一年后，这里会生成新的年度账本。旧版存档的历史收支仍保留在原记录中。</p>';
    if(G.CNLocal.isDependent(l))return `<h3>家人撑起的日常</h3><p>你还在成长，日常开支由家庭承担。</p><dl class="famlist"><dt>父母当前年可支配收入</dt><dd>${m(G.CNHousehold.currentIncome(l))}</dd><dt>出生环境</dt><dd>${esc(l.origin.settlement)}</dd><dt>家庭底色</dt><dd>${esc(l.origin.family)}</dd></dl>`;
    const row=(title,value,format=m)=>`<div><span>${title}</span><b>${format(value)}</b></div>${title==='你的到账'&&f.severance?`<div><span>离职赔偿到账</span><b>${m(f.severance)}</b></div>`:''}`;
    const item=(title,key)=>f[key]?row(title,f[key]):'';
    const shift=(f.internalTransfer||0)-(f.reserveChange||0);
    const totalChange=f.balance-shift;
    const transfer=shift?row(shift>0?'从其他账户转入':'转入其他账户',Math.abs(shift))+row('可用存款变化',f.balance):'';
    const received=item('家里帮忙付首付','homeHelp')+item('伴侣带入存款','joinedCash')+item('伴侣继承','partnerLegacy')+item('育儿补贴','childSupport')+item('年代补贴和额外收入','historyIn')+item('家人资助返乡','moveSupport')+item('校内勤工助学','campusPay')+item('课余打工收入','studentWork')+item('假期实习报酬','internshipPay')+item('退回的日常支出','otherRefund')+item('校内困难补助','campusGrant')+item('旧书摊回款','marketIn')+item('零工收入','sideJobs')+item('小店分红和家用返还','livingIn')+item('职业项目与合作收入','careerProjectPay')+item('成年子女分担家用','cohabPay')+item('收到彩礼','bridePriceIn')+item('收到陪嫁','dowryIn')+item('邻里和家事收入','homeStoryIn');
    const extras=item('伴侣个人支出','partnerSpending')+item('伴侣偿还旧债','partnerDebt')+item('分担家用与实物折抵','householdCost')+item('求学期间家属房租','campusRent')+item('家属伙食','campusFood')+item('两地往返','campusTravel')+item('物价变化和应急开支','historyOut')+item('家庭医疗','medical')+item('高龄照护','elderCare')+item('带孩子的开销','childcare')+item('子女大学生活费','childAllowance')+item('国际价格波动带来的开销','worldCost')+item('假期与异地交通','vacationCost')+item('邻里和家事开支','homeStoryOut')+item('旧书摊进货与摊费','marketOut')+item('支付彩礼','bridePriceOut')+item('支付陪嫁','dowryOut')+item('婚礼开支','weddingCost')+item('职业项目及相关支出','careerProjectCost')+item('外派住宿和往返','careerPostingCost')+item('个人缴纳养老保险','pensionCost');
    return `<h3>${f.year} 年，家里的小账本</h3><p class="small muted">${esc(G.CNEconomy.locationName(l))} · ${esc(p.tier)} · 推进年份后更新</p><div class="cn-budget income">${row('你的到账',f.pay)}${received}${f.inheritance?row('继承遗产',f.inheritance):''}${f.spousePay?row('伴侣到账',f.spousePay):''}${f.support?row(f.tuitionSupport==null?'家庭求学支持':'父母给的生活费（每月约 '+E.money(f.support/12)+'）',f.support):''}${item('父母分担学费和住宿','tuitionSupport')}${f.loanFunding?row('教育借款到账',f.loanFunding):''}${f.rentalIncome?row('出租房租金到账',f.rentalIncome):''}${f.assetIn?row('出售资产净到账',f.assetIn):''}${f.investmentIn?row('资金账户取回',f.investmentIn):''}</div><div class="cn-budget">${row((l.spouse&&!f.campusFood?'两人':'个人')+'吃饭、交通和日常',f.daily)}${f.rent?row(f.tuition?'学年住宿费':'住房租金'+(f.rentRooms?'（'+f.rentRooms+' 居）':''),f.rent,G.CNHousehold.rentMoney):''}${f.children?row('孩子的生活与学习',f.children):''}${f.care?row('父母照护',f.care):''}${f.tuition?row('学费',f.tuition):''}${f.mortgagePay?row('本年月供合计',f.mortgagePay):''}${item('偿还卖房后的差额','shortfallPay')}${f.studentPay?row('偿还教育借款',f.studentPay):''}${f.propertyCost?row('房产维护',f.propertyCost):''}${f.carCost?row('车辆使用与维护',f.carCost):''}${f.assetOut?row('购置资产及手续费',f.assetOut):''}${item('家庭添置、出游和经营支出','livingOut')}${f.investmentOut?row('转入资金账户',f.investmentOut):''}${extras}${f.other?row('其他支出及选择',f.other):''}</div><p class="small muted">日常开支约每人每月 ${m(f.daily/(l.spouse&&!f.campusFood?2:1)/12)}，住宿、孩子和还款另列。${f.savedRent?' 自住代替租房，本地同类租金约 '+m(f.savedRent)+' / 年。':''}</p><div class="cn-budget total">${row(totalChange>=0?'本年存下':'本年超支',Math.abs(totalChange))}${transfer}${row('当前未还借款',l.debt)}${l.housingShortfall?row('其中：卖房后待还差额',l.housingShortfall):''}${row('资产净值（含房车）',E.assetTotals(l).netWorth)}</div>${f.valueChange?`<p class="small muted">本年房产估值变动：${f.valueChange>0?'+':''}${m(f.valueChange)}（未出售，不计入现金）</p>`:''}`;
  }

  const assetButton=(label,action,args,hint,disabled,context='')=>`<button class="ghost small" data-asset="${action}" data-args="${esc(JSON.stringify(args))}" data-confirm="${esc(hint)}" ${context?'data-home-context="'+esc(context)+'"':''} ${disabled?'disabled':''}>${esc(label)}</button>`;
  function dailySpending(l){
    const button=assetButton;
    const price=n=>G.CNPrices.cost(l,n);
    const used=l.flags.studyYear===l.age,ongoing=l.flags.furtherStudy,separated=G.CNMissingChild?.separated(l);
    const reading=button(l.age<18?(separated?'参加学校的阅读课':'阅读课 · 家里付费'):'读书与兴趣课程 · '+m(price(300)),'study',{id:'reading'},
      l.age<18?(separated?'请老师帮忙报名，知识 +1。':'家里付费，知识 +1。'):'花费 '+m(price(300))+' 上课，知识 +1。',
      !l.alive||used||l.age>=18&&l.savings<price(300));
    const degreeTitle=G.CNStudy.target(l);
    const unavailable=!l.alive||used||!!ongoing||G.CNEconomy.completedDegree(l)==='博士'||!l.job||l.retired||l.savings<price(20000);
    const degree=l.age>=18&&(degreeTitle||ongoing)?button(ongoing?ongoing.phase==='prep'?'半工半读备考中 · 明年查分':`半工半读在读 · ${ongoing.finishAge} 岁结业`:
      '在职升'+degreeTitle+' · '+m(price(20000)),'study',{id:'degree'},
      '支付 '+m(price(20000))+' 备考和学习，期间工作收入按七成领取。明年查分，通过后再读三年，毕业后可应聘新学历对应的岗位。',unavailable):'';
    const record=l.age>=18?'<p class="small muted">已取得学历 · '+esc(G.CNEconomy.completedDegree(l))+(l.edu.funding?.outcome==='unfinished'?'（上次离校时未毕业）':'')+'</p>':'';
    const courses='<h4>读书与深造</h4>'+record+'<div class="mopts">'+reading+degree+'</div>';
    if(l.age<18){
      const planned=l.actions.find(a=>a.age===l.age);
      const freeTime=planned
        ? '<p class="small muted">今年的安排 · '+esc(planned.label)+'</p>'
        : '<form id="interestPlan" class="cn-interest-plan"><label for="interestName">今年想试什么？</label><input id="interestName" name="interest" maxlength="24" required autocomplete="off" placeholder="比如做一本树叶图鉴"><button type="submit" class="ghost small">记入计划</button></form>';
      return '<h4>我的课余计划</h4>'+freeTime+courses+services(l);
    }
    const preferred=G.CNStudy.recommendedSkill(l);
    const tracks=[preferred,...(G.CNStudy.catalog?.(l)||G.CNStudy.skills).filter(course=>course.id!==preferred.id)];
    const training=tracks.map(course=>{
      const record=l.skillCourses?.find(r=>r.id===course.id);
      const hint=record?(record.due>l.age?'已结课，'+record.due+' 岁时看这门课有没有帮上忙。':''):G.CNStudy.benefit(l,course);
      const done=G.CNStudy.completedSkill(l,course.id);
      return '<div class="cn-course">'+button((record?.name||course.name)+(done?' · 已学完':'')+(course===preferred&&!done?' · 推荐':''),
        'study',{id:'skill',field:course.id},'花费 '+E.money(price(G.CNStudy.skillCost))+'。这门课要'+course.project+'。作品可用于应聘对口岗位。知识 +2。'+hint,
        !l.alive||used||l.retired||done||l.savings<price(G.CNStudy.skillCost))+(hint?'<small>'+esc(hint)+'</small>':'')+'</div>';
    }).join('');
    const workshop=l.retired||l.year<1990?'':`<details class="cn-move"><summary>职业课程 · 每门 ${m(price(G.CNStudy.skillCost))}</summary>
      <p class="small muted">每年可学一门。对口应聘加薪 10%，每月最多加 1,000 元。标有概率的课程也能用在当前工作上。</p>
      <div class="mopts">${training}</div></details>`;
    return courses+workshop+services(l);
  }
  function careerTrace(l,story){
    if(!story)return '';
    const current=story.current;
    const chosen=episode=>l.choices.filter(c=>c.id.startsWith('careerArc_'+episode.id+'_'+episode.start+'_')||
      c.id.startsWith('careerBusiness_'+episode.id+'_'));
    const trail=choices=>choices.length?'<ol class="cn-career-trace">'+choices.map(c=>'<li>'+c.age+' 岁 · '+esc(c.label)+'</li>').join('')+'</ol>':'';
    const previous=story.history.map(row=>{
      const choices=chosen(row),last=choices.at(-1),later=last?.age>row.end;
      const end=later?last.age:row.end,age=end===row.start?row.start:row.start+'–'+end;
      return `<li><details><summary><strong>${esc(row.title)}</strong>
        <small>${age} 岁 · ${esc(later?last.label:row.result)}</small></summary>${trail(choices)}</details></li>`;
    }).join('');
    const decisions=current?trail(chosen(current)):'';
    const references=story.references.map(r=>{
      const where=r.scope==='portfolio'?'可带到其他城市应聘':G.CNEconomy.locationName(r.home);
      return '<li><strong>'+esc(r.title)+'</strong><small>'+esc(r.source)+' · '+esc(where)+' · 可用至 '+r.until+' 岁</small></li>';
    }).join('');
    if(!current&&!previous)return '';
    return `<details class="cn-move cn-career-history"><summary>我的职业经历</summary>${current?'<p class="small muted">正在经历</p><strong>'+esc(current.title)+'</strong>'+decisions:''}
      ${previous?'<ol class="cn-career-trace">'+previous+'</ol>':''}
      ${references?'<p class="small muted">求职时能用的经历</p><ul class="cn-career-trace">'+references+'</ul>':''}</details>`;
  }
  function workSpending(l){
    const button=assetButton,economy=G.CNEconomy;
    const arc=G.CNCareerArcs?.summary(l),trace=careerTrace(l,arc);
    if(arc?.confined)return '<h4>目前在服刑</h4><p class="small muted">'+arc.until+' 岁可以重新安排住处和接下来的工作。目前没有工作工资。</p>'+trace;

    const seat=economy.homeCounty(l);
    const destinations=D.provinces.map(p=>({pref:p.name,city:p.cities[0]}));
    if((l.rural||l.countySeat||l.town)&&!destinations.some(p=>p.pref===l.pref&&p.city===l.city))destinations.unshift({pref:l.pref,city:l.city});
    if(seat&&(l.rural||l.town||l.countySeat)){
      if(seat.countySeat===l.city+'市'){
        const index=destinations.findIndex(d=>d.pref===l.pref&&d.city===l.city);
        if(index>=0)destinations.splice(index,1);
      }
      if(l.rural||l.town)destinations.unshift(seat);
    }
    const home=economy.returnHome(l);
    if(home){
      const duplicate=destinations.findIndex(d=>economy.sameLocation(home,d));
      if(duplicate>=0)destinations.splice(duplicate,1);
      destinations.unshift(home);
    }
    const cities=destinations.map(p=>{
      const cost=economy.moveCost(l,p),support=economy.moveSupport(l,p,cost),local=economy.localCountyMove(l,p);
      const label=p.returnHome?'回'+(p.rural?(l.birthVillage?.village||p.city+'附近的乡村'):economy.locationName(p)):p.countySeat?'搬到'+economy.locationName(p):p.city+((l.rural||l.countySeat||l.town)&&p.city===l.city?'城区':'');
      const hint=(p.returnHome?'回家乡生活':('搬到'+p.pref+economy.locationName(p)))+'，搬迁安置费 '+E.money(cost)+'。'+(support?'家人愿从存款中帮付 '+E.money(support)+'。':'')
        +(local?'在本县域内通勤，已有的工作和学业可以继续。':l.retired?'退休安排照旧。':'原有工作结束，需在当地重新求职。');
      return button(esc(label)+' · '+E.money(cost),'moveCity',p,hint,!l.alive||l.savings+support<cost||l.flags.moveYear===l.age||economy.sameLocation(l,p));
    });
    const job=l.job&&!l.retired?'<b>'+esc(l.job.title)+'</b><span>'+(arc?.business?'经营年收入 ':'税前年收入 ')+m(economy.earned(l))+'</span>':l.retired?'<b>退休生活</b>':'<b>暂无全职工作</b>';
    const credential=G.CNEconomy.completedDegree(l);
    const skillNames=(l.skillCourses||[]).map(row=>G.CNStudy.skillById(row.id,l)?.name).filter(Boolean);
    const qualification='<p class="small muted">学历 '+esc(credential)+(skillNames.length?' · 已完成课程 '+esc(skillNames.join('、')):'')+'</p>';
    const posting=arc?.posting?`<p class="small muted">在${esc(arc.posting.city)}外派，${arc.posting.until} 岁到期。住宿和往返每年 ${m(arc.posting.annual)}。</p>`:'';
    const searchStatus=l.employment?.searchStopped?'<p class="small muted">已停止自动求职。需要时可在这里重新开启。</p>':'';
    const resign=l.job&&!l.retired?button('辞去当前工作','resign',{},l.employment?.searchStopped?'辞职后停止领取工资，保持暂不求职。':'辞职后停止领取工资，进入本地求职。',!l.alive):'';
    const plans=G.CNPension.arrangements(l);
    const pension=plans.length?`<details class="cn-move"><summary>个人参保</summary><div class="mopts">${plans.map(row=>
      button(row.label+(row.cost?' · 每年 '+E.money(row.cost):''),'pensionPlan',{id:row.id},
        '下年开始按此方式缴费。原有缴费记录保留。',!l.alive||row.selected)).join('')}</div></details>`:'';
    const search=l.retired?'':`<div class="mopts">${button('重新找工作','jobSearch',{},l.job?'先保留目前的工作，比较岗位后选择入职。':'整理简历，比较岗位内容和薪资，选择一份工作。',!l.alive||!!l.employment?.gov||!!l.employment?.pending||l.flags.jobRequestAge===l.age)}${resign}</div>`;
    return `<h4>当前工作</h4><div class="cn-asset-status">${job}</div>${posting}${qualification}${searchStatus}${search}${pension}${trace}<details class="cn-move"><summary>搬家与迁居</summary><p class="small muted">搬家后，租金和住房价格按新住处计算。自住房搬空后可以保留或出租。</p><div class="cn-asset-actions">${cities.join('')}</div></details>`;
  }
  function services(l,family=false){
    const rows=family?[
      ['parents','给父母安排体检',600*[l.fam.father,l.fam.mother].filter(p=>p.alive).length,18,'提醒复查，改善父母的健康'],
      ['match','安排一次相亲',300,20,'见面后再决定是否交往']
    ]:[
      ['gym',l.year<1995?'买双布鞋，去晨练':'健身房月卡',l.year<1995?60:180,16,'健康 +1，心情 +1'],
      ['checkup','年度体检',600,18,'健康 +1']
    ];
    const options=rows.map(([id,title,cost,...rest])=>[id,title,G.CNPrices.cost(l,cost),...rest]).filter(([id,,cost,age])=>l.age>=age&&cost>0).map(([id,title,cost,,hint])=>
      assetButton(`${title} · ${E.money(cost)}`,'wellbeing',{id},`花费 ${E.money(cost)}，${hint}。`,!l.alive||l.savings<cost||l.flags['service_'+id]===l.age||id==='match'&&!!(l.partner||l.spouse||l.romance?.candidate))).join('');
    return options?`<h4>${family?'家人和感情':'健康'}</h4><div class="mopts">${options}</div>`:'';
  }
  function assetSections(l){
    const daily={id:'daily',label:'学习日常',render:()=>dailySpending(l)};
    if(G.CNCareerArcs?.confined(l))return [{id:'work',label:'工作迁居',render:()=>workSpending(l)}];
    const personal=[daily];
    if(G.CNPursuits)personal.push({id:'pursuit',label:'想做的事',render:()=>G.CNPursuits.render(l)});
    if(G.CNPeople)personal.push({id:'people',label:'找人聊聊',render:()=>G.CNPeople.render(l)});
    if(l.age<18)return personal;
    return [...personal,
      {id:'work',label:'工作迁居',render:()=>workSpending(l)},
      ...(G.CNLiving?[{id:'business',label:'创业',render:()=>G.CNLiving.options(l,assetButton,'business')}]:[]),
      {id:'money',label:'资金',render:page=>funds(l,page)},
      {id:'family',label:'家人',render:()=>familySpending(l)}
    ];
  }
  function assets(l){return assetSections(l).map(section=>section.render()).join('');}
  function investmentSpending(l){
    const F=G.CNFinance,button=assetButton;
    return `<h4>存款与理财</h4><div class="cn-asset-status"><b>资金账户 ${m(F.value(l))}</b><span>取回后可用于日常开支</span></div><div class="cn-investment-options">${(F.available?.(l)||F.products).map(p=>`<article class="cn-asset-card"><b>${esc(p.name)}</b><p class="small muted">${esc(p.detail)}</p><div class="cn-asset-actions">${[.25,.5].map(fraction=>{const amount=F.deposit(l,fraction);return button(`转入 ${Math.round(fraction*100)}% · ${E.money(amount)}`,'invest',{product:p.id,fraction},`将 ${E.money(amount)} 转入${p.name}。${p.detail}。`,!l.alive||amount<F.minimum(l)||l.investments.length>=30);}).join('')}</div></article>`).join('')}${l.investments.map(p=>`<article class="cn-asset-card"><b>${esc(F.products.find(x=>x.id===p.product).name)}</b><p>当前 ${m(p.value)} · 本金 ${m(p.principal)}</p>${button('取回这笔资金','redeem',{id:p.id},`取回当前的 ${E.money(p.value)}，金额回到存款。`,!l.alive)}</article>`).join('')}</div>`;
  }
  function housingStatus(l){
    const h=G.CNHousehold.housing(l);
    const parents=h.residentParents?.map(G.CNHousehold.parentName)||[];
    return `<h4>现在的住处</h4><div class="cn-asset-status"><b>${esc(G.CNFamily.residence(l))}</b>
      <span>${h.monthly?'房租 '+G.CNHousehold.rentMoney(h.monthly)+' / 月':h.kind==='family'&&/租/.test(l.fam.home)?'房租由家里承担':'无需另付房租'}${h.fee?` · 学校住宿费 ${G.CNHousehold.rentMoney(h.fee)} / 学年`:''}${parents.length?' · 与'+parents.join('、')+'同住':''}</span></div>`;
  }
  function parentHosting(l){
    const options=G.CNHousehold.hostingOptions(l);
    const parents=G.CNHousehold.parentResidents(l).map(G.CNHousehold.parentName);
    if(!options.length&&!parents.length)return '';
    return `<h4>父母同住</h4>${parents.length?`<div class="cn-asset-status"><b>与${parents.join('、')}同住</b></div>`:''}
      <div class="mopts">${options.map(o=>assetButton(o.label,'hostParents',{id:o.id},o.hint+'。'+
        (o.hint.startsWith('换租')?'新租金从下一次年度结算起算。':''))).join('')}</div>`;
  }
  function familySpending(l){
    const family=G.CNFamily,button=assetButton,care=G.CNParentCare?.summary(l),childcare=G.CNRaising?.careLabel(l);
    const plan=family.planning(l);
    const planning=plan?'<article class="cn-asset-card"><b>生育打算</b><p>'+esc(plan.reason||'两个人一起商量。可能没怀上，孩子出生后要安排照护。')+'</p>'+
      button(plan.label,'tryChild',{},'这次就跟对方商量。要是没怀上，隔两年才能再试。',!!plan.reason)+'</article>':'';
    const application=G.CNFamily.adoptionPlan(l);
    const info='申请时孩子 '+application.min+' 至 '+application.max+' 岁。材料和路费共 '+m(application.fee)+'，明年出结果。';
    const adoption=`<h4>领养孩子</h4><div class="mopts">${button(l.kinship.adoption?'领养申请审核中':'开始办理领养','adopt',{},info,!l.alive||!!application.reason)}</div><p class="small muted">${esc(application.reason||info)}</p>`;
    return (childcare?`<h4>育儿安排</h4><div class="cn-asset-status"><b>${esc(childcare)}</b></div>`:'')+(care?`<h4>父母照护</h4><div class="cn-asset-status"><b>${esc(care)}</b></div>`:'')+parentHosting(l)+planning+adoption+(G.CNLiving?.options(l,button,'family')||'')+services(l,true)+`<details class="cn-move"><summary>包一份红包</summary><p class="small muted">按预算表达心意，每年可给同一个人送一次日常红包。</p>${family.recipients(l).map(p=>`<article class="cn-asset-card"><b>${esc(p.label)}</b><div class="cn-asset-actions">${family.amounts(l).map(amount=>button(E.money(amount),'gift',{id:p.id,amount},`给${p.label}包 ${E.money(amount)} 红包。`,!l.alive||l.savings<amount||l.kinship.gifts.some(g=>g.age===l.age&&g.to===p.id&&g.occasion==='日常心意'))).join('')}</div></article>`).join('')||'<p>暂时没有可以送红包的人。</p>'}</details>`;
  }
  function assetInventory(l){
    const totals=E.assetTotals(l),offers=E.assetOptions(l),adult=l.alive&&l.age>=18;
    const button=(label,action,args,confirm,disabled=false)=>`<button class="ghost small" data-asset="${action}" data-args="${esc(JSON.stringify(args))}" data-confirm="${esc(confirm)}" ${!adult||disabled?'disabled':''}>${esc(label)}</button>`;
    const uses={self:'自住',rent:'出租',vacant:'空置'};
    return `<div class="cn-asset-summary"><div><small>房产 / 车辆市值</small><b>${m(totals.propertyValue+totals.carValue)}</b></div><div><small>未还借款</small><b>${m(totals.debt)}</b></div><div><small>资金账户</small><b>${m(totals.investmentValue)}</b></div><div><small>资产净值</small><b>${m(totals.netWorth)}</b></div></div>${!adult?'<p class="small muted">成年后可主动购置资产。现在可以先看看家庭生活。</p>':''}${housingStatus(l)}<h4>名下的房子 <span class="muted">${l.properties.length} / 5</span></h4>${l.properties.length?l.properties.map(p=>{const net=Math.round(p.value*.98-(p.loan?.balance||0));return `<article class="cn-asset-card"><div class="cn-section-title"><b>${esc(G.CNEconomy.locationName(p))} · ${esc(p.name)}</b><span class="cn-asset-tag">${p.due?'预计 '+p.due+' 年交房':p.restricted?'自建房':p.remote?'远郊 · '+uses[p.use]:uses[p.use]}</span></div><p>估值 ${m(p.value)} <span class="small muted">购入 ${m(p.purchasePrice)} · ${p.purchaseYear} 年</span></p><p class="small muted">${p.loan?.balance?'借款余额 '+m(p.loan.balance)+' · 剩余 '+p.loan.yearsLeft+' 年 · 年还款约 '+m(p.loan.annualPayment):'无住房借款'}${' · 预计月租 '+m(G.CNAssets.monthlyRent(p,l))+(p.use==='rent'?'（实收随空置情况变化）':'')}</p><div class="cn-asset-actions">${['self','rent','vacant'].map(use=>button(use==='self'?'搬入自住':use==='rent'?'挂出出租':'暂时空置','useHome',{id:p.id,use},use==='self'?`搬入${p.city}的${p.name}，原自住房将空置；这套房停止收租。`:use==='rent'?'预计月租 '+E.money(G.CNAssets.monthlyRent(p,l))+'，出租后从下一年结算。'+(p.use==='self'?'搬出后需另找住处。':''):'停止收租，仍需支付维护和借款。',!!p.due||p.restricted&&use==='rent'||use===p.use)).join('')}${p.loan?.balance?button(l.savings<p.loan.balance?'提前还清还差 '+exactYuan(p.loan.balance-l.savings):'提前还清房贷','payMortgage',{id:p.id},'用存款还清这套房的剩余贷款 '+exactYuan(p.loan.balance)+'。',l.savings<p.loan.balance):''}${button('出售房产','sellHome',{id:p.id},`按当前估值 ${E.money(p.value)} 出售，扣除 2% 手续费与借款后${net>=0?'净到账':'需补付'} ${E.money(Math.abs(net))}。`,!!p.due||p.restricted||p.unlock>l.year||net+l.savings<0)}</div></article>`;}).join(''):'<p class="cn-asset-empty">目前没有房产。</p>'}${offers.houses.length?`<h4>在${esc(l.city)}看房 · ${l.year} 年</h4><p class="small muted">手续费为总价 2% · 可用存款 ${exactYuan(l.savings)}。月供预算已扣除日常开支和已有贷款。</p>`:'<p class="small muted">这一年还没有商品房可选。有人住宿舍，有人和家里人挤一挤。</p>'}<div class="cn-house-offers">${offers.houses.map(o=>homeOffer(l,o.size,'',o.name)).join('')}</div>`;
  }
  const exactYuan=n=>Math.round(n).toLocaleString('zh-CN')+' 元';
  function homeOffer(l,size,area='',name=''){
    const place=area&&G.CNLiving.areas[area];
    if(place)name=place.name;
    const uses=area?['self']:['self','rent'];
    const plan=(mode,use,fitBudget=false)=>G.CNAssets.purchasePlan(l,{size,area,mode,use,fitBudget});
    const loan=plan('loan','self'),cash=plan('cash','self');
    const q=loan.q,fmt=exactYuan;
    function buy(mode,use,p,fitBudget=false){
      const kind=use==='self'?'自住':'出租';
      const title=fitBudget?'自住多付 '+fmt(p.q.down-q.down)+' 首付，月供降至 '+fmt(p.monthly):
        (mode==='cash'?'全款':'首付')+kind;
      const args={size,mode,use,...(mode==='loan'?{installments:true}:{}),...(area?{area}:{}),...(fitBudget?{fitBudget:true}:{}),...(p.gap?{acceptRisk:true}:{})};
      const now='含手续费共付 '+fmt(p.cost);
      const terms=mode==='loan'?'，贷款 '+fmt(p.q.balance)+'，月供约 '+fmt(p.monthly):'';
      const hint=name+'，'+kind+'。'+now+terms+'。'+p.warning+
        (use==='self'&&l.house?'原自住房会空置。':'')+'每年需要支付维护费。';
      const context=name+' · 可用存款 '+fmt(l.savings)+' · '+now+
        (mode==='loan'?' · 月供 '+fmt(p.monthly)+' · 每月预算 '+fmt(p.room):'')+' · '+(p.reason||p.warning||'可购买');
      return assetButton(title,'buyHome',args,hint,!!p.reason,context);
    }
    const warning=loan.reason?'':uses.map(use=>{
      const p=use==='self'?loan:plan('loan',use);
      if(!p.gap)return '';
      return (use==='self'?'自住':'出租')+'每月差 '+fmt(p.gap);
    }).filter(Boolean).join('，');
    const status=loan.reason||(warning?warning+'，要动用存款。':'');
    const adjusted=loan.gap&&!loan.reason&&loan.room>0?plan('loan','self',true):null;
    return `<article class="cn-asset-card cn-home-offer">
      <div class="cn-section-title"><b>${esc(name)}</b><span class="cn-home-price"><strong>${q.price.toLocaleString('zh-CN')}</strong> 元</span></div>
      ${place?'<p class="small muted">'+esc(place.desc)+'</p>':''}
      <p class="small muted">手续费 ${fmt(q.fees)} · 可用存款 ${fmt(l.savings)}</p>
      <section><b>首付含手续费 ${fmt(loan.cost)}</b>
        ${q.years>=5?`<p class="small muted">${q.years} 年 · 年利率 ${Number((q.rate*100).toFixed(2))}% · 月供约 ${fmt(loan.monthly)}<br>自住每月预算 ${fmt(loan.room)}</p>`:''}
        ${status?`<p class="cn-buy-note">${esc(status)}</p>`:''}
        <div class="cn-asset-actions">${uses.map(use=>buy('loan',use,use==='self'?loan:plan('loan',use))).join('')}</div>
        ${adjusted&&!adjusted.reason?'<div class="cn-asset-actions">'+buy('loan','self',adjusted,true)+'</div>':''}
      </section>
      <section><b>全款含手续费 ${fmt(cash.cost)}</b>
        ${cash.reason?`<p class="cn-buy-note">${esc(cash.reason)}</p>`:''}
        <div class="cn-asset-actions">${uses.map(use=>buy('cash',use,cash)).join('')}</div>
      </section>
    </article>`;
  }
  function carsPage(l){
    const c=l.car,P=G.CNPrices;
    const costs=c=>{
      const k=P.running(l,c);
      return `<p class="small muted">每年约 ${m(k.total)} · 保养 ${m(k.maintenance)}${k.energy?' · 能源 '+m(k.energy)+' · 保险 '+m(k.insurance):''}${k.parking?' · 停车 '+m(k.parking):''}</p>`;
    };
    if(c){
      const q=c.credit,net=c.value-(q?.balance||0);
      return `<h4>${esc(c.name)} · ${{ivory:'米白',blue:'湖蓝',red:'朱红',green:'松绿',silver:'银灰',black:'墨黑'}[c.paint]||'米白'} · ${c.purchaseYear||l.year} 年买入</h4><article class="cn-asset-card">
        <b>残值 ${m(c.value)}</b> · 每年折旧约 ${Math.round((c.loss||.15)*100)}%${costs(c)}
        ${q?.balance?`<p>车贷还剩 ${m(q.balance)} · ${q.yearsLeft} 年 · 月供 ${m(q.annualPayment/12)}</p>`:''}
        ${assetButton('卖车'+(net>=0?'到账 ':'补款 ')+m(Math.abs(net)),'sellCar',{},'出售后结清剩余车贷。',net<0&&net+l.savings<0)}</article>`+(G.CNLiving?.options(l,assetButton,'car')||'')+G.CNWealth.options(l,assetButton,'car');
    }
    return `<h4>${l.year} 年 · 在${esc(l.city)}看车</h4><label class="cn-paint">车身颜色<select id="carPaint"><option value="ivory">米白</option><option value="blue">湖蓝</option><option value="red">朱红</option><option value="green">松绿</option><option value="silver">银灰</option><option value="black">墨黑</option></select></label><div class="cn-car-offers">`+P.cars(l).map(model=>{
      const q=P.installment(model.price),out=q.annualPayment+P.running(l,model).total;
      const allowed=G.CNAssets.monthlyMortgageRoom(l,'rent')*12>=out;
      return `<article class="cn-asset-card"><b>${model.name} · ${m(model.price)}</b>${costs(model)}
        <div class="cn-asset-actions">${assetButton('全款购买','buyCar',{id:model.id},'支付 '+m(model.price)+' 购入'+model.name+'。',l.savings<model.price)}
        ${l.year>=1998&&!P.light(model)?assetButton('首付 '+m(q.down)+' · 月供 '+m(q.annualPayment/12),'buyCar',{id:model.id,mode:'loan'},'分三年还完，含利息共还 '+m(3*q.annualPayment)+'。',l.savings<q.down||!allowed):''}</div>
        ${l.year>=1998&&!P.light(model)&&!allowed?'<small>扣除家用后，余钱不够还贷和养车。</small>':''}</article>`;
    }).join('')+'</div>';
  }
  function cashCurve(l){
    const rows=l.snaps.filter(r=>r&&r.age>=18&&Number.isFinite(r.netWorth));
    if(rows.length<2)return '';
    const low=Math.min(0,...rows.map(r=>r.netWorth)),high=Math.max(0,...rows.map(r=>r.netWorth));
    const y=n=>Math.round(82-(n-low)*74/(high-low||1));
    const points=rows.map((r,i)=>`${Math.round(300*i/(rows.length-1))},${y(r.netWorth)}`).join(' ');
    return `<details class="cn-curve"><summary>历年净资产 · ${l.born.y+rows[0].age} 至 ${l.year} 年</summary>
      <svg viewBox="0 0 300 90" role="img" aria-label="家庭净资产变化"><path d="M0 ${y(0)}H300" stroke="var(--line)"/><polyline fill="none" stroke="var(--accent)" stroke-width="2" points="${points}"/></svg>
      <div class="cn-curve-rows">${rows.reverse().map(r=>`<div>${l.born.y+r.age} 年 <b>${m(r.netWorth)}</b></div>`).join('')}</div></details>`;
  }
  function inheritance(l){
    const v=l.thread?.legacy;
    if(v?.settledAge==null)return '';
    const {total,share,credit}=G.CNThreads.division(v);
    const row=(label,n)=>'<div><span>'+label+'</span><b>'+exactYuan(n)+'</b></div>';
    return '<details class="cn-move" data-open-key="inheritance"><summary>'+
      (l.born.y+v.settledAge)+' 年 · 父母留下的家产</summary><div class="cn-budget">'+
      row('家里存款',v.cash)+row('理财折现',v.investments)+
      (v.homes?row('房产折现 · '+v.homes+' 套',v.value)+row('卖房手续费',-v.fees):'')+
      (v.debt?row('待还欠款',-v.debt):'')+row('可分的家产',total)+
      (v.heirs>1?row(v.heirs+' 个孩子平分，你的那份',share):'')+
      (v.previous?row('以前已经领过',v.previous):'')+row('这次到账',credit)+'</div></details>';
  }
  function funds(l,page='overview'){
    const w=l.wallet,W=G.CNWealth,total=E.assetTotals(l),P=G.CNPrices;
    const tabs={overview:'总览',bills:'家庭收支',homes:'房产',cars:'车辆',invest:'投资负债'};
    const nav='<nav aria-label="资金分类" class="cn-funds">'+Object.entries(tabs).map(([id,label])=>`<button type="button" data-funds="${id}" ${id===page?'aria-current="page"':''}>${label}</button>`).join('')+'</nav>';
    const f=l.finances||{},self=G.CNEconomy.takeHome(l),spouse=W.spouseNet(l);
    const row=(label,n)=>`<div><span>${esc(label)}</span><b>${m(n)}</b></div>`;
    const loans=l.properties.reduce((n,p)=>n+(p.loan?.balance?p.loan.annualPayment:0),0)+(l.car?.credit?.balance?l.car.credit.annualPayment:0)+(l.legacyMortgage?.annualPayment||0);
    const cash=l.savings+W.reserve(l);
    const housing=G.CNHousehold.housing(l);
    const recurring=['children','childcare','care','tuition','medical','elderCare','childAllowance','householdCost','campusRent','campusFood','campusTravel','pensionCost','studentPay'].reduce((s,k)=>s+(f[k]||0),0);
    const daily=G.CNLocal.isDependent(l)?0:housing.kind==='frugal'?G.CNEconomy.profile(l).food*12*.61:
      f.budgetRoom==='frugal'?G.CNEconomy.profile(l).food*12:f.daily||G.CNEconomy.profile(l).food*12;
    const spend=recurring+loans+(l.car?P.running(l,l.car).total:0)+housing.monthly*12+
      daily+l.properties.reduce((v,h)=>v+h.value*.003,0)+(f.partnerSpending||0)+(f.partnerDebt||0);
    const gap=spend-spouse;
    const settings=w?`<details class="cn-accounts" data-open-key="household"><summary>家庭资金管理 · ${W.modes[w.mode]}</summary>
      <p>${esc(l.spouse.name)} · ${esc(w.education)} · ${w.offUntil>l.age?'暂时没上班':l.age+(l.spouse.ageDiff||0)>=62?'已退休':esc(w.work)} · ${esc(w.habit)}</p>
      <div class="cn-budget">${row('合账时你带入',w.ownStart)}${row('伴侣带入',w.otherStart)}${row('伴侣旧债余额',w.otherDebt)}
      ${row(w.mode==='joint'?'共同存款':'你能动用的存款',l.savings)}${w.mode==='split'||w.mode==='fund'?row('伴侣存款',w.other):''}${w.mode==='fund'||w.mode==='managed'?row('家用余额',w.fund):''}</div>
      <div class="mopts">${Object.entries(W.modes).map(([id,label],i)=>{
        const hint=['两份收入、存款一起用。','各收各的工资，按到手收入分摊家用。','每人每月交 '+m(w.monthly)+'，不够按收入补。','自己每月留 '+m(w.monthly)+'，剩下的交给伴侣付家用。'][i];
        return assetButton(label,'wallet',{id},hint,w.mode===id);
      }).join('')}</div>
      ${['fund','managed'].includes(w.mode)?`<p>${w.mode==='fund'?'每人每月交':'每月零用钱'} ${m(w.monthly)}</p><div class="cn-asset-actions">${[.1,.25,.4].map(k=>{
        const monthly=Math.max(1,Math.round((self+spouse)*k/24));
        return assetButton('改为 '+m(monthly),'wallet',{id:w.mode,monthly},'下次结算按新约定分配。',monthly===w.monthly);
      }).join('')}</div>`:''}
      <p class="small muted">按年结算。分账后大额消费只用手头可用存款。房车、投资仍列在家庭净资产里。</p>
      ${w.transfers.slice(-4).reverse().map(t=>`<small>${l.born.y+t.age} 年 · ${esc(t.label)} · 可用 ${m(t.available)}</small>`).join('<br>')}</details>`:'';
    if(page==='bills')return nav+inheritance(l)+settings+budget(l);
    if(page==='overview'&&G.CNLocal.isDependent(l))return nav+inheritance(l)+budget(l);
    if(page==='homes')return nav+(G.CNLiving?.options(l,assetButton,'fit')||'')+(G.CNLiving?.properties(l,homeOffer)||'')+G.CNWealth.options(l,assetButton,'home')+assetInventory(l);
    if(page==='cars')return nav+carsPage(l);
    if(page==='invest')return nav+`<h4>未还借款 · ${m(l.debt)}</h4><div class="cn-budget">${row('房贷及住房欠款',l.debt-(l.car?.credit?.balance||0)-(w?.otherDebt||0)-l.studentDebt-(l.divisionDue||0))}${row('房车折价款',l.divisionDue||0)}${row('车贷',l.car?.credit?.balance||0)}${row('教育借款',l.studentDebt)}${row('伴侣借款',w?.otherDebt||0)}</div>`+investmentSpending(l)+(G.CNMarket?.view(l)||'');
    return nav+inheritance(l)+(l.divisionDue?'<p>尚欠房车折价款 '+m(l.divisionDue)+'，每年最多拿四成存款偿还。</p>':'')+(G.CNLiving?.options(l,assetButton)||'')+`<section class="cn-totals"><small>${l.year} 年 · ${esc(l.city)} · ${w?'家庭':'个人'}净资产</small><strong>${m(total.netWorth)}</strong>
      <div class="cn-budget">${row('全部存款',cash)}${row('房产',total.propertyValue)}${row('车辆',total.carValue)}${row('投资',total.investmentValue)}${row('借款',total.debt)}</div></section>`+settings+
      `<h4>按眼下的收入和开销估算</h4><div class="cn-budget">${row('本人每月到手',self/12)}${w?row('伴侣每月到手',spouse/12)+row('每月合计', (self+spouse)/12):''}${row('月均开销',spend/12)}${loans?row('其中每月还贷',loans/12):''}${row(self+spouse>=spend?'每月能存':'每月缺口',Math.abs(self+spouse-spend)/12)}</div>
      ${l.retired?'':`<p class="cn-runway">${l.job?'如果你停薪':'没有工资的日子'}，${gap<=0?'伴侣收入能覆盖日常开销。':'全家存款约能撑 <b>'+Math.floor(Math.max(0,cash)*12/gap)+' 个月</b>。'}</p>`}
      <p class="small muted">按全年经常性开销估算，包含还贷。未计卖房、卖车和投资变现。</p>`+cashCurve(l);
  }

  const peerCache=new Map();
  function peers(l){
    const key=[l.seed,l.born.y,l.age,l.alive,D.version].join(':');
    if(!peerCache.has(key)){if(peerCache.size>10)peerCache.clear();peerCache.set(key,E.peers(l,l.alive?l.age:120));}
    const lives=peerCache.get(key);
    return `<h3>同一天，五种人生</h3><p class="small muted">同一天出生，也会走向不同的路。以下是另外生成的 5 段虚构人生，${l.alive?'只展示到你当前的年龄':'展示各自的完整结局'}。</p><div class="cn-peers">${lives.map(p=>`<article><div class="cn-peer-avatar">${G.CN_PIXEL.pixelChar(p)}</div><div><b>${esc(E.nameOf(p))}</b><small>${esc(p.birthPref)} · ${p.age} 岁${!p.alive?'已结束':''}</small><p>${esc(E.statusLabel(p))}</p><small>${esc(p.eduDone||p.edu.label)} · ${p.kids.length} 个孩子</small></div></article>`).join('')}</div><p class="small muted">小样本用于体验差异，不是统计研究，也不预测你的未来。</p>`;
  }
  function badges(l){const a=E.achievements(l);return `<h3>这一生，记住的小事</h3><p class="small muted">已点亮 ${a.filter(a=>a.unlocked).length} / ${a.length}。每种生活都有自己的分量。</p><div class="cn-badges">${a.map(b=>`<div class="cn-badge${b.unlocked?' unlocked':''}"><span aria-hidden="true">${b.unlocked?'✦':'·'}</span><b>${esc(b.title)}</b><small>${esc(b.text)}</small></div>`).join('')}</div>`;}
  function biography(l){
    const lines=[E.nameOf(l)+'出生在'+E.birthplace(l)+'。'];
    const cities=[...new Set(l.trail.map(point=>point.city))];
    const first=l.jobHist[0],last=l.jobHist.at(-1);
    if(cities.length>1)lines.push('后来在'+cities.slice(1,5).join('、')+'住过。');
    if(first)lines.push(first.age+' 岁那年，你开始做'+first.title+'。');
    if(last&&last.title!==first.title)lines.push('到 '+last.age+' 岁，你已经是'+last.title+'了。');
    const kids=l.kids.map(child=>child.name);
    if(kids.length)lines.push(kids.join('、')+'叫你'+(l.sex==='M'?'爸爸':'妈妈')+'。');
    if(l.thread)lines.push('你还记得'+l.thread.source+'，上一段人生里的你。');
    return lines.join('');
  }
  function highlight(l){
    const personal=l.log.findLast(row=>row.c==='note'&&row.t)||l.log.findLast(row=>row.star&&row.c!=='death');
    const close=l.choices.findLast(event=>/^(lampWednesday|homeKeyAgain|homeChairAgain|sharedMeeting|homeRentAgain|homeBreakfastAgain|pursuitEnd_|together_|history_)/.test(event.id));
    const activity=G.CNPursuits?.memories(l).at(-1)||G.CNPeople?.memories(l).at(-1);
    const moment=personal||l.log[close?.logIndex]||activity||l.log.findLast(row=>row.c==='story'&&row.tone!=='bad')||l.log[0];
    return moment?moment.age+' 岁　'+(moment.t||moment.text):E.nameOf(l);
  }
  function recollections(l) {
    const stories=[];
    const pairs=[
      ['workshopDoor','workshopPass','那间修车铺'],
      ['careAlbum','careProject','家里留下的旧照片'],
      ['villageBeforeSchool','villageReunion','两地之间的一家人'],
      ['ruralSummer','ruralCoop','在村里学的本事'],
      ['zhongkao','admission','离开初中以后'],
      ['homeChair','homeChairClaim',l.flags.homeMealBox?'给地里送饭的搪瓷盒':'灶边那把矮椅子'],
      ['homeKey','homeKeyReturn',!l.flags.lamp&&l.born.y+(l.choices.find(event=>event.id==='homeKey')?.age??l.age)<1980?'周姨的备用钥匙':'402 的备用钥匙'],
      ['homeBreakfast','homeBreakfastReturn','楼下的早餐铺'],
      ['homeRentStart','homeRentEnd','一起合租的日子'],
      ['homeParentVisit','homeParentVisitAgain','爸妈到城里来住'],
      ['parentCare','careReview','家人商量过的照护安排']
    ];
    for(const [first,last,title] of pairs) {
      const extension={homeChair:['homeChairAgain'],homeKey:['lampSchool','homeKeyAgain','lampWednesday'],homeBreakfast:['homeBreakfastAgain'],homeRentStart:['homeRentMiddle','homeRentAgain']};
      const events=l.choices.filter(event=>[first,last,...(extension[first]||[])].includes(event.id));
      const a=events.find(event=>event.id===first),b=events.at(-1);
      if(a && b && b.age>a.age) stories.push({title,a,b,events});
    }
    for(const a of l.choices.filter(c=>c.id.startsWith('placeProject_'))) {
      const key=a.id.split('_')[1],b=l.choices.find(c=>c.id==='placeFollow_'+key && c.age>a.age);
      if(b) stories.push({title:'在当地遇见的机会',a,b});
    }
    for(const child of l.kids) {
      const a=l.choices.find(c=>c.id==='childExplore_'+child.id), b=l.choices.find(c=>c.id==='gift_college_'+child.id);
      if(a&&b&&a.age<b.age) stories.push({title:child.name+'慢慢长大',a,b});
    }
    const personal=[
      ...l.log.filter(row=>row.star||row.c==='note').map(row=>({age:row.age,text:row.t})),
      ...(G.CNPursuits?.memories(l)||[]),...(G.CNPeople?.memories(l)||[]),
      ...l.choices.filter(event=>event.id==='sharedMeeting').map(event=>({age:event.age,text:l.log[event.logIndex]?.t||event.label}))
    ].sort((left,right)=>left.age-right.age);
    if(!stories.length&&!personal.length)return '';
    const outcome=c=>l.log[c.logIndex]?.t || c.presentation?.result?.at(-1)?.t || c.label;
    const memory=event=>{
      const letter=event.id==='homeKeyAgain'?(event.presentation?.msgs?.at(-1)||'你妈在便条上写着：“今天又要晚点下班。写完作业先吃饭，别等我。”'):'';
      return `<p><b>${event.age} 岁</b>　${letter?esc(letter)+'<br>':''}${esc(outcome(event))}</p>`;
    };
    const collection=personal.length?`<details><summary>想留住的事 · ${personal.length} 件</summary>${personal.map(row=>`<p><b>${row.age} 岁</b>　${esc(row.text)}</p>`).join('')}</details>`:'';
    return `<section class="cn-recollections"><h3>后来怎么样了</h3>${collection}${stories.sort((x,y)=>x.a.age-y.a.age).map(({title,a,b,events})=>
      `<details><summary>${esc(title)} · ${a.age} 岁到 ${b.age} 岁</summary>${(events||[a,b]).map(memory).join('')}</details>`).join('')}</section>`;
  }
  function chronicle(life,onlyImpact=false){
    const records=life.log.filter((row,index)=>row.c==='history'&&G.CNPlayback.visible(life,index)).reverse();
    const later=new Map(),indices=new Map();
    life.log.forEach((row,index)=>{
      indices.set(row,index);
      if(!Number.isInteger(row.fromYear)||row.year<=row.fromYear||!G.CNPlayback.visible(life,index))return;
      if(!later.has(row.fromYear))later.set(row.fromYear,[]);
      later.get(row.fromYear).push(row);
    });
    const effects=row=>row?.effect?'<small class="cn-choice-effect">'+esc(E.integerStats(row.effect))+'</small>':'';
    const entries=[];
    for(const record of records){
      const fact=G.CNChronicle.timeline.get(record.year);
      if(!fact)continue;
      const decisions=life.choices.filter(event=>event.age===record.age&&
        (event.logIndex==null||G.CNPlayback.visible(life,event.logIndex))&&
        (/^(history_|winterExam|winterResult|eraPlacement|unitPlacement|policy_|birthPolicy|earlyWork|campusFamily|retirement|farmSeason|eraWork)/.test(event.id)||
        record.year===1978&&life.done.winterExam&&['major','admission'].includes(event.id)||
        event.id==='further'&&record.year>=1966&&record.year<1977));
      const after=later.get(record.year)||[];
      const detail=record.t.startsWith(fact.title+'。')?record.t.slice(fact.title.length+1):'';
      if(onlyImpact&&!record.effect&&!decisions.length&&!after.length&&!record.fromYear)continue;
      const personal=decisions.map(event=>{
        const entry=life.log[event.logIndex];
        return '<p data-index="'+(indices.get(entry)??indices.get(record))+'"><b>'+esc(event.label)+'</b><br>'+esc(entry?.t||'')+effects(entry)+'</p>';
      }).join('');
      const future=after.map((entry,i)=>{
        const headline=G.CNChronicle.timeline.get(entry.year)?.title+'。';
        const text=entry.c==='history'&&entry.t.startsWith(headline)&&entry.t.length>headline.length?entry.t.slice(headline.length):entry.t;
        const heading=i&&after[i-1].year===entry.year?'':'<b>'+esc(String(entry.year))+' 年 · '+entry.age+' 岁</b><br>';
        const action=entry.c==='choice'&&life.choices.find(choice=>choice.logIndex===indices.get(entry));
        const selected=action?'<strong>'+esc(action.label)+'</strong><br>':'';
        return '<p class="cn-later" data-index="'+indices.get(entry)+'">'+heading+selected+esc(text)+effects(entry)+'</p>';
      }).join('');
      const badge=after.length?'<span class="cn-after">后来 · '+esc(String(after[0].year))+' 年</span>':decisions.length?'<span class="cn-after">当年的选择</span>':'';
      entries.push(`<details data-entry="${record.year}" data-index="${indices.get(record)}"><summary><span>${record.year} · ${record.age} 岁</span>${badge}
        <strong>${esc(fact.title)}</strong>${effects(record)}</summary>
        <p>${esc(detail||fact.detail)}</p>${personal}${future}</details>`);
    }
    return entries.join('')||'<p class="small muted">这一段还没有记下影响收支、成长或选择的事。</p>';
  }
  function album(l){
    const groups=[...new Set(l.log.map(e=>e.age))].sort((a,b)=>a-b);
    return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(E.nameOf(l))}的人生册</title><style>body{max-width:760px;margin:48px auto;padding:24px;font:16px/1.9 'PingFang SC','Microsoft YaHei',sans-serif;color:#27231e;background:#fffdf8}h1,h2{font-family:'Songti SC',serif}h1{font-size:40px}header{border-bottom:2px solid #ba4435;padding-bottom:24px}small,footer{color:#786e63}section{break-inside:avoid;border-top:1px solid #e4dccf;margin-top:28px;padding-top:12px}.note{background:#f5eee2;padding:12px}.star{color:#b43c2c}footer{margin-top:40px;font-size:13px}@media print{body{margin:0;padding:12px;background:white}h2{break-after:avoid}}</style></head><body><header><small>十四亿分之一 · 一份可以留下的人生记录</small><h1>${esc(E.nameOf(l))}</h1><p>${l.born.y}—${l.year} · ${l.age} 岁${l.alive?'，人生仍在继续':''}</p><p>${esc(biography(l))}</p></header>${recollections(l)}${groups.map(age=>`<section><h2>${age} 岁 <small>· ${l.born.y+age} 年</small></h2>${l.log.filter(e=>e.age===age).map(e=>`<p class="${e.c==='note'?'note':''}">${e.star?'<span class="star">★ </span>':''}${esc(e.t).replace(/\n/g,'<br>')}${e.effect?`<br><small>${esc(E.integerStats(e.effect))}</small>`:''}</p>`).join('')}</section>`).join('')}<footer>本记录为虚构人生模拟。地区人口与全国指标来自公开统计，事件、收入、住房、借款和寿命包含游戏设定。代码基于 satorunet/1injp（MIT）改编。此文件不加载外部脚本或上传数据。</footer></body></html>`;
  }
  G.CNViews={assets,assetSections,budget,peers,badges,biography,highlight,recollections,chronicle,album};
})(typeof window!=='undefined'?window:globalThis);
