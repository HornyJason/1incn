/* 招聘、年度薪酬、离职补偿与备考。统计锚点与法律口径集中在 ECONOMY.md。 */
(function(G){
  const cap=(v,a,b)=>Math.max(a,Math.min(b,v)),money=n=>G.CNEngine.money(n);
  function normalize(l){
    if(l.job){const last=l.jobHist?.at(-1);if(!Number.isInteger(l.job.sinceAge))l.job.sinceAge=last?.age??l.age;if(!Array.isArray(l.job.salaryHistory))l.job.salaryHistory=[Math.max(0,l.income)];
    }
    if(l.flags.lastPromotionAge==null&&l.done.career){
      const c=l.choices.find(c=>c.id==='career'&&c.option===0);
      if(c&&l.log[c.logIndex]?.t.includes('工资上涨了 30%'))l.flags.lastPromotionAge=c.age;
    }
    l.employment=l.employment||{pending:null,search:null,history:[]};return l.employment;
  }
  const civil=l=>!!l.job&&(l.job.sector==='civil'||/基层公共服务|公务员/.test(l.job.title));
  const educated=l=>['大专','本科','硕士','博士'].includes(G.CNEconomy.completedDegree(l));
  const canSitCivil=l=>l.year>=1994&&educated(l)&&!G.CNCareerArcs?.conviction(l);
  const floor=l=>G.CNEconomy.profile(l).minMonthly*12;
  function startSearch(l,delay=0){const e=normalize(l);e.searchCount=(e.searchCount||0)+1;delete e.searchStopped;e.search={uid:e.searchCount,since:l.age,availableAge:l.age+delay,kind:l.job?.kind||(/本科|硕士/.test(l.eduDone||l.flags.degree||'')?'college':'skilled'),previousIncome:l.income,round:0};return e.search;}
  function leave(l,delay=0,reason='resign'){
    const e=normalize(l);
    if(l.job&&l.age<30&&G.CNSociety.parentsAlive(l)){
      const id=(l.employment?.searchCount||0)+1;
      if(G.CNQueer.draw(l.seed,0x5052454e+l.age*131+id)<.8)l.employment.parentCheck={id,age:l.age,reason};
    }
    if(!e.searchStopped)startSearch(l,delay);
    l.job=null;l.income=0;l.edu.stage='work';l.edu.label=e.searchStopped?'暂不求职':'寻找新的工作';l.flags.flexible=false;
  }
  function hire(l,offer){
    const firstFromSchool=!l.jobHist.length&&(l.flags.earlyWork||Number.isInteger(l.flags.gradAge)||
      ['jhs','hs','voc','training','univ','college','grad'].includes(l.edu.stage));
    if(firstFromSchool)G.CNHousehold.settleLocal(l);
    if(firstFromSchool&&l.focus==='学习')l.focus='事业';
    l.income=offer.sector==='self'?Math.max(0,offer.income):Math.max(floor(l),offer.income);
    l.job={title:offer.title,kind:offer.kind,sector:offer.sector||'private',sinceAge:l.age,salaryHistory:[l.income],...(offer.unitHousing?{unitHousing:true}:{})};
    l.edu.stage='work';l.edu.label='工作';l.flags.flexible=offer.sector==='self';
    const e=normalize(l);e.search=null;delete e.searchStopped;if(l.living)delete l.living.leave;
    l.jobHist.push({age:l.age,title:offer.title,income:l.income});
  }
  function relocate(l,pref,city,rural=false,countySeat=null,town=null){
    const target={pref,city,rural,...(countySeat?{countySeat}:{}),...(town?{town}:{})};
    if(G.CNEconomy.sameLocation(l,target))return false;
    if(!l.retired&&!G.CNEconomy.localCountyMove(l,target))leave(l);
    else if(l.employment?.search){delete l.employment.search.offers;delete l.employment.search.offersAge;}
    G.CNHousehold.leaveHome(l);delete l.flags.rentByChoice;
    delete l.flags.livingWithChild;delete l.countySeat;delete l.town;
    Object.assign(l,target);delete l.flags.campusJobCity;
    l.flags.livesWithParents=G.CNEconomy.sameLocation(l,G.CNEconomy.parentAddress(l))&&G.CNSociety.parentsAlive(l);
    l.properties.filter(p=>p.use==='self').forEach(p=>p.use='vacant');
    l.trail.push({age:l.age,...target});G.CNAssets.sync(l);return true;
  }
  function severance(l){
    const p=G.CNEconomy.profile(l),monthly=Math.max(p.minMonthly,(l.job?.salaryHistory.at(-1)||l.income)/12),lastMonthly=l.income/12;
    const years=Math.max(1,l.age-l.job.sinceAge),high=monthly>3*p.averageMonthly,basis=high?3*p.averageMonthly:monthly,paidYears=high?Math.min(12,years):years;
    // 本事件为协商解除：N + 一个月额外补助；高薪双封顶不套到所有员工或 +1 部分。
    return {years,paidYears,monthly:Math.round(monthly),basis:Math.round(basis),high,cappedN:Math.round(basis*paidYears),extra:Math.round(lastMonthly),due:Math.round(basis*paidYears+lastMonthly)};
  }
  function changeRole(l,title,income){
    l.job.title=title;
    l.income=Math.max(l.job.sector==='self'?0:floor(l),Math.round(income));
    l.jobHist.push({age:l.age,title,income:l.income});
    l.peak.income=Math.max(l.peak.income,l.income);
  }
  function promote(l,title,factor=1.3){
    const pay=Math.ceil(l.income*factor);
    if(title){
      changeRole(l,title,pay);
      l.job.promotions=(l.job.promotions||0)+1;
    }else l.income=Math.max(floor(l),pay);
    l.flags.lastPromotionAge=l.age;
  }
  function canLayOff(l){
    if(l.year<2008)return false;
    return l.job&&!civil(l)&&!l.retired&&!l.flags.flexible&&!G.CNCareerArcs?.controlsEmployment(l)&&
      (l.flags.lastPromotionAge==null||l.age-l.flags.lastPromotionAge>=3);
  }
  function layoff(l,log){
    const e=normalize(l),job=l.job;if(!canLayOff(l))return false;
    const amounts=severance(l),withheld=l.r.chance(educated(l)?.09:.3);
    e.pending={age:l.age,title:job.title,kind:job.kind,previousIncome:l.income,...amounts,withheld};e.history.push({age:l.age,event:'layoff',title:job.title,due:amounts.due,received:0});leave(l,1,'layoff');l.stats.happy-=6;
    log(l,'work','公司业务收缩，决定裁撤你所在的岗位。你收到了裁员通知，工作收入暂时中断。','bad');return true;
  }
  function year(l,log){
    normalize(l);if(!l.job||l.retired)return;
    if(l.job.sector==='self'){
      if(G.CNCareerArcs?.runningBusiness(l))return;
      const demand=G.CNQueer.draw(l.seed,0x434c494e+l.age*199);
      const firstPay=l.jobHist.findLast(row=>row.age===l.job.sinceAge)?.income||l.income;
      const demandPay=firstPay*(.79+demand*.42+(l.stats.social-50)*.004);
      l.income=Math.round(Math.max(0,l.income*.7+demandPay*.3));
      l.job.salaryHistory.push(l.income);if(l.job.salaryHistory.length>12)l.job.salaryHistory.shift();
      return;
    }
    const r=l.r,old=l.income,knowledge=l.stats.know,stable=civil(l),ageRisk=l.age>=35?Math.min(.009,(l.age-34)*.00035):0;
    const last=l.employment.history.findLast(e=>e.event==='layoff');
    const layoffRisk=(.003+ageRisk+(100-knowledge)*.000045)*(last?.age==null?1:.45);
    if(canLayOff(l)&&(last?.age==null||l.age-last.age>=6)&&r.chance(layoffRisk)){layoff(l,log);return;}
    const roll=r(),region=G.CNEconomy.profile(l);
    const recession=G.CNQueer.draw(l.seed,0x45434f4e+l.age*71)<(stable?.025:l.flags.flexible?.12:.062);
    const experience=Math.max(l.careerYears||0,l.age-l.job.sinceAge);
    const occupation=G.CNWorkStories?.forJob(l)?.growth??({college:.013,skilled:.009,basic:.003}[l.job.kind]||0);
    const location={'大城市':.013,'区域中心城市':.008,'普通城市':.006,'县级市城区':.004,'县城':.003,'镇区':.001}[region.tier]||0;
    const degree={专科:.003,大专:.003,本科:.007,硕士:.012,博士:.015}[l.eduDone||l.flags.degree]||0;
    const early=experience<8?.009:0;
    const localRate=l.rural?.64:l.town?.78:l.countySeat?.9:1;
    const stage=experience<8?1:experience<16?.68:experience<24?.39:.20;
    const headroom=cap(1-Math.max(0,old/region.wage-1.15)*.63,.12,1);
    const scale=localRate*stage*headroom;
    const expectedGrowth=(stable?.027+degree*.35:.021+occupation+location+degree+early+knowledge*.00006+(l.focus==='事业'?.008:0))*scale;
    const ceiling=.072*scale;
    const freeze=(stable?.20:.15)+.24*(1-stage);
    const factor=recession?cap(r.norm(stable?.985:.947,.016),.88,.997):
      roll<freeze?1:1+cap(r.norm(expectedGrowth,.01*scale),0,ceiling);
    const catchup=old<region.wage*.65&&factor>1?1+.006*localRate*stage:1;
    const shock=l.flags.workShock?.age===l.age?l.flags.workShock.factor:1;
    const adjusted=G.CNEras?.salaryChange(l,factor*catchup)??factor*catchup;
    l.income=Math.round(Math.max(floor(l),old*adjusted*shock));
    l.job.salaryHistory.push(G.CNEconomy.earned(l));if(l.job.salaryHistory.length>12)l.job.salaryHistory.shift();
    const change=l.income-old,percent=Math.round(100*Math.abs(change)/Math.max(1,old));
    const comparison='月薪折合 '+money(old/12)+' → '+money(l.income/12)+'（'+(change<0?'−':'+')+percent+'%）。';
    if(l.income<old*.98){
      const reasons=l.year<1990?[l.rural?'今年分到手的钱比去年少。':'年底核算，实发的工钱比去年少了一些。']:l.flags.flexible?['订单少了，几位老客户也推迟了采购。','这一年有几次活谈到一半就停了，留下几个空闲月份。']:
        ['市场转弱，单位调减了奖金和绩效。','几笔订单没能落实，年度奖金比原先预计的少。','单位重新核算项目成本，全年到账比预算低了一些。'];
      const reason=reasons[Math.floor(G.CNQueer.draw(l.seed,0x57414700+l.age)*reasons.length)];
      log(l,'work',reason+comparison,'bad');
    }
  }
  const villageOpenings=[
    {job:['村镇商店店员',.82],kind:'basic',company:'附近村镇商店'},
    {job:['快递代收点店员',.86],kind:'basic',company:'镇上寄递网点'},
    {job:['农产品分拣员',.87],kind:'basic',company:'乡镇收购点'},
    {job:['乡镇工厂操作工',1.03],kind:'basic',company:'乡镇工厂'},
    {job:['农机维修学徒',1.02],kind:'basic',company:'镇上农机维修铺',fields:['technical']},
    {job:['农资门店记账员',1.04],kind:'basic',company:'镇上农资门店',fields:['business']},
    {job:['设备巡检员',1.25],kind:'skilled',company:'乡镇加工厂',fields:['engineering','technical']},
    {job:['包装厂制版员',1.11],kind:'skilled',company:'乡镇包装厂',fields:['design']},
    {job:['农产品网店打单员',1.13],kind:'skilled',company:'镇上农产品网店',fields:['business','engineering']},
    {job:['镇上文印店店员',.87],kind:'basic',company:'镇上文印店',fields:['education','design','media']},
    {job:['苗圃管护员',.95],kind:'basic',company:'乡镇苗圃',fields:['agriculture','environment']},
    {job:['冷链装卸调度员',1.05],kind:'skilled',company:'镇上果蔬冷库',fields:['transport','business']},
    {job:['农产品质检员',1.08],kind:'skilled',company:'乡镇食品厂',fields:['food','pharmacy']},
    {job:['镇上旅店前台',.92],kind:'basic',company:'乡镇旅店',fields:['tourism']},
    {job:['自建房测量员',1.03],kind:'skilled',company:'镇上施工队',fields:['civil']},
    {job:['照护站服务员',.95],kind:'basic',company:'乡镇养老服务站',fields:['medicine']},
    {job:['合作社出纳',1.04],kind:'skilled',company:'镇上农业合作社',fields:['accounting']},
    {job:['烘干设备值班员',1.06],kind:'basic',company:'镇上粮食收储点',fields:['mechanical','technical']},
    {job:['摩托车维修学徒',.92],kind:'basic',company:'镇上维修店',fields:['mechanical']}
  ];
  const townOpenings=[
    {job:['镇上药房店员',1.12],kind:'basic',company:'镇街药房',fields:['pharmacy','medicine']},
    {job:['包装线质检员',1.22],kind:'skilled',company:'镇工业园食品厂',fields:['food']},
    {job:['食品厂仓库管理员',1.05],kind:'basic',company:'镇工业园食品厂',fields:['transport','business']},
    {job:['客运站调度助理',1.16],kind:'skilled',company:'镇客运站',fields:['transport']},
    {job:['镇上旅店前台',.98],kind:'basic',company:'镇街旅店',fields:['tourism']},
    {job:['机电装配工',1.32],kind:'skilled',company:'镇工业园机电厂',fields:['technical','mechanical','engineering']},
    {job:['五金店配货员',1.03],kind:'basic',company:'镇街五金店'},
    {job:['卫生院挂号员',1.06],kind:'basic',company:'镇卫生院',fields:['medicine']},
    {job:['快递代收点店员',1.02],kind:'basic',company:'镇街快递网点',fields:['transport']},
    {job:['门店摄影助理',1.12],kind:'skilled',company:'镇街照相馆',fields:['design','media']},
    {job:['镇上商贸公司出纳',1.20],kind:'skilled',company:'镇上商贸公司',fields:['accounting','business']},
    {job:['小型工程测量员',1.15],kind:'skilled',company:'镇上施工队',fields:['civil','environment']}
  ];
  function relevantInternship(l,place,major){
    const p=l.flags.internship;
    if(!p||p.age>=l.age||l.age-p.age>6||major&&p.field!==major.id)return null;
    return p.pref===place.pref&&p.city===place.city||p.travel||p.strong?p:null;
  }
  function offerPay(l,row,r){
    if(row.rehire)return {income:Math.max(floor(l),row.rehire.income),reference:G.CNCareerArcs.referenceKey(row.rehire)};
    const {income:base,educationBonus,schoolBonus}=G.CNEconomy.payQuote(l,row.kind,row.job[1],r);
    const internship=row.internship;
    const internshipBonus=internship?Math.min(Math.round(base*(internship.strong?.12:.08)),internship.strong?18000:12000):0;
    const training=G.CNStudy.trainedFor(l,row.job[0]);
    const trainingBonus=training?Math.min(Math.round(base*.10),12000):0;
    return {income:base+internshipBonus+trainingBonus,...(educationBonus?{educationBonus}:{}),
      ...(schoolBonus?{schoolBonus}:{}),
      ...(internshipBonus?{internshipBonus}:{}),...(trainingBonus?{trainingBonus,trainingName:training.name}:{})};
  }
  function addTrainingOffer(l,rows,local){
    const record=l.skillCourses?.at(-1),course=record&&G.CNStudy.skillById(record.id,l);
    if(!course||rows.some(row=>[course.city[0],course.local[0]].includes(row.job[0])||course.match.test(row.job[0])))return;
    const i=rows.findLastIndex(row=>!row.matched&&!row.required&&!row.internship&&!row.referral&&!row.network);
    if(i<0)return;
    const job=local?course.local:course.city;
    rows[i]={job,kind:'skilled',matched:false,referral:'凭课程作品应聘 · '+job[2]};
  }
  function addReferrals(rows,references){
    const used=new Set();
    for(const r of references){
      if(used.size>=2)break;
      if(used.has(r.title))continue;
      const existing=rows.find(row=>row.job[0]===r.title);
      const rehire=r.scope==='return'?{rehire:r}:{};
      if(existing){
        if(existing.referral&&r.scope!=='return')continue;
        Object.assign(existing,{referral:r.source,...rehire});
      }else{
        const row={job:[r.title,r.coefficient],kind:r.kind,matched:false,referral:r.source,...rehire};
        if(rows.length<4)rows.push(row);
        else {
          const i=rows.findLastIndex(o=>!o.required&&!o.referral&&!o.internship&&!o.matched);
          if(i<0)continue;
          rows[i]=row;
        }
      }
      used.add(r.title);
    }
  }
  const graduateJobs={
    engineering:['软件研发工程师','计算与系统研究员','软件研发中心'],
    education:['课程研究专员','教育研究员','教育研究机构'],
    business:['经营分析专员','产业研究员','企业研究部'],
    design:['产品用户研究员','设计研究员','产品研究部门'],
    technical:['设备研发工程师','装备研发研究员','装备制造研发部'],
    accounting:['财务分析专员','成本与财务研究员','企业财务中心'],
    law:['合规研究专员','法务与政策研究员','企业合规研究部'],
    medicine:['康复项目研究助理','康复研究员','康复研究机构'],
    pharmacy:['药品研发助理','药物研发研究员','医药研发中心'],
    civil:['工程技术研发助理','工程研究员','工程技术研究院'],
    media:['传播数据分析员','传播研究员','内容研究部门'],
    food:['食品研发专员','食品研发研究员','食品研发中心'],
    agriculture:['种业试验专员','育种研究员','农业研发中心'],
    tourism:['旅游产品分析专员','旅游产业研究员','旅游研究机构'],
    mechanical:['机械研发工程师','智能制造研究员','制造业研发中心'],
    transport:['供应链分析专员','物流系统研究员','物流研究部门'],
    environment:['环境数据分析专员','生态与环境研究员','环境研究机构'],
    sport:['运动表现分析专员','运动科学研究员','运动研究机构']
  };
  function graduateOffer(degree,major){
    const titles=graduateJobs[major?.id]||['行业数据分析专员','行业研究员','本地研究机构'];
    return {job:[titles[degree==='博士'?1:0],degree==='博士'?1.66:1.53,titles[2]],kind:'college',
      matched:false,required:degree};
  }
  const internshipSource=p=>p.strong?'凭专业实习作品应聘':'凭假期实习证明应聘';
  function quoteRows(market,rows,random,references,local){
    const offers=rows.map((row,id)=>({
      id,title:row.job[0],kind:row.kind,matched:local?!!row.matched:row.matched,
      ...(row.required?{required:row.required}:{}),
      company:row.referral||row.company||(row.network?'熟人推荐 · '+(row.job[2]||'本地岗位'):row.job[2]||'本地用人单位')
    }));
    G.CNEras?.adaptOffers(market,offers,market,references);
    for(const offer of offers){
      const row=rows[offer.id];
      const adjusted=offer.title===row.job[0]?row:{...row,job:[offer.title,G.CNEras.jobFactor(offer,local)]};
      Object.assign(offer,offerPay(market,adjusted,random));
    }
    return offers;
  }
  function localOffers(l,r,major,matched,social,references){
    const openings=(l.town?townOpenings:villageOpenings).slice();
    const rows=[];
    if(matched){
      const related=openings.filter(o=>o.fields?.includes(major.id));
      if(related.length){const job=r.pick(related);rows.push({...job,matched:true});openings.splice(openings.indexOf(job),1);}
    }
    while(rows.length<3)rows.push(openings.splice(Math.floor(r()*openings.length),1)[0]);
    const project=l.flags.projectExperience,internship=relevantInternship(l,l,major);
    const internshipMatch=internship&&[...rows,...openings].find(o=>o.fields?.includes(internship.field));
    const localProject=project&&project.pref===l.pref&&project.city===l.city&&project.age<l.age&&
      (l.town?project.town?.code===l.town.code:project.village);
    const referral=localProject?[project.title,1.12]:G.CNWorkshop?.referral(l);
    if(internshipMatch){
      const index=rows.indexOf(internshipMatch),offer={...internshipMatch,internship,matched:true,
        company:internshipSource(internship)+' · '+internshipMatch.company};
      if(index>=0)rows[index]=offer;else rows.push(offer);
    }else if(referral&&!rows.some(o=>o.job[0]===referral[0])){
      rows.push({job:referral,kind:'skilled',referral:localProject?'凭本地项目作品应聘':'修车师傅推荐的镇上岗位'});
    }else if(openings.length){
      const roommate=l.town&&G.CNHomeStories?.referral(l);
      if(roommate||social)rows.push({...openings[0],network:true,company:roommate||'熟人推荐 · '+openings[0].company});
    }
    addTrainingOffer(l,rows,true);
    addReferrals(rows,references);
    return quoteRows(l,rows,r,references,true);
  }
  function offers(l){
    const e=normalize(l),s=e.search,inPlace=!l.flags.campusJobCity,village=l.rural&&inPlace,town=l.town&&inPlace;
    const jobMarket=inPlace?l:{...l,city:l.flags.campusJobCity,rural:false,countySeat:null,town:null};
    const degree=G.CNEconomy.completedDegree(l);
    const arc=G.CNCareerArcs;
    const references=[...(arc?.referrals(l,jobMarket)||[]),...(G.CNFollowups?.referrals(l,jobMarket)||[]),
      ...(G.CNPursuits?.referrals(l,jobMarket)||[]),...(G.CNPeople?.referrals(l,jobMarket)||[]),
      ...(G.CNEras?.referrals(l,jobMarket)||[]),...(G.CNThreads?.referrals(l,jobMarket)||[]),...(G.CNHistory?.referrals?.(l,jobMarket)||[])];
    references.sort((a,b)=>Number(b.scope==='return')-Number(a.scope==='return')||b.age-a.age);
    const market=[village?'village-v5':town?'town-v3':'city-v5',degree,l.skillCourses?.at(-1)?.id,
      jobMarket.pref,G.CNEconomy.locationName(jobMarket),...references.map(r=>arc?.referenceKey(r)??r.title+'|'+r.age)].join('|');
    if(s.offersAge===l.age&&s.offers&&s.market===market)return s.offers;
    const D=G.CN_DATA,r=G.LifeEngine.R((l.seed+Math.imul(l.age+1,9013)+Math.imul(s.round||0,7981))>>>0);r.norm=(m=0,sd=1)=>m+sd*Math.sqrt(-2*Math.log(Math.max(1e-12,r())))*Math.cos(2*Math.PI*r());
    const major=D.majors.find(m=>m.id===l.flags.major),matched=!!major&&educated(l)&&r()<cap(.4+(l.stats.social-50)*.006,.12,.72),kind=['本科','硕士','博士'].includes(degree)?'college':['中职','大专'].includes(degree)?'skilled':'basic';
    if(village||town){
      const social=l.stats.social>=60&&r()<.35+(l.stats.social-60)*.012;
      s.offers=localOffers(l,r,major,matched,social,references);s.offersAge=l.age;s.applied=[];s.market=market;
      return s.offers;
    }
    const exclusions=new Set(['中小学教师','医务人员','护理人员','农业从业者','软件工程师','产品设计师','土木工程师',major?.job[0]]);
    const regional=[
      [/深圳|杭州|北京|上海|成都/,['应用运营专员',1.5,'本地互联网公司'],['硬件测试员',1.41,'消费电子公司']],
      [/苏州|无锡|东莞|佛山|宁波|重庆|长春|沈阳/,['装配质量检验员',1.38,'零部件工厂'],['生产交付专员',1.41,'制造企业']],
      [/天津|上海|宁波|青岛|大连|广州|厦门|福州/,['港区单证专员',1.37,'港口物流企业'],['冷链调度员',1.32,'冷链仓储企业']],
      [/三亚|海口|桂林|大理|丽江|昆明|西安|洛阳/,['景区票务主管助理',1.28,'景区运营方'],['酒店收益专员',1.33,'旅游酒店']],
      [/哈尔滨|大庆|长春|呼和浩特|银川|兰州|乌鲁木齐/,['供热运行值班员',1.32,'热力公司'],['风电运维助理',1.39,'新能源企业']]
    ];
    const local=kind==='basic'?[]:regional.filter(([pattern])=>pattern.test(jobMarket.city)).flatMap(([, ...jobs])=>jobs);
    const generic=[...local,...D.jobs[kind],...D.jobs.basic];
    const pool=[...new Map(generic.filter(job=>!exclusions.has(job[0])).map(job=>[job[0],job])).values()];
    const rows=matched?[{job:r.pick([major.job,...major.related]),kind,matched:true,
      ...(kind==='college'?{required:'本科'}:{})}]:[];
    if(degree==='硕士'||degree==='博士')rows.push(graduateOffer(degree,major));
    else if(kind==='college'&&!rows.length){
      const professional=pool.filter(job=>D.jobs.college.includes(job));
      const job=r.pick(professional);
      pool.splice(pool.indexOf(job),1);
      rows.push({job,kind,matched:false,required:'本科'});
    }
    const previous=new Set(l.jobHist.slice(-4).map(job=>job.title));
    while(rows.length<3){
      const fresh=pool.filter(job=>!previous.has(job[0])&&!rows.some(row=>row.job[2]===job[2]));
      const localJobs=fresh.filter(job=>local.includes(job));
      const options=localJobs.length&&r()<.35?localJobs:fresh.length?fresh:pool;
      const job=r.wpick(options,j=>D.jobs.basic.includes(j)&&kind!=='basic'?.35:1);
      pool.splice(pool.indexOf(job),1);
      rows.push({job,kind:D.jobs.basic.includes(job)?'basic':kind,matched:false});
    }
    const internship=relevantInternship(l,jobMarket,major);
    const project=l.flags.projectExperience;
    const practice=project&&project.age<l.age&&project.pref===jobMarket.pref&&project.city===jobMarket.city&&
      !project.village&&project.town?.code===jobMarket.town?.code?project:null;
    const referral=internship?
      (major?r.pick([major.job,...major.related]):['商贸运营助理',1.23,'商贸企业']):
      practice?[practice.title,major?.job[1]||1.35]:G.CNWorkshop?.referral(l);
    if(referral){
      const source=internship?internshipSource(internship):practice?'凭社区项目作品应聘':'凭早年的作品和推荐应聘';
      const same=rows.find(row=>row.job[0]===referral[0]);
      if(same)Object.assign(same,{internship,referral:source});
      else rows.push({job:referral,kind:internship||practice?kind:'skilled',matched:!!major&&!!(internship||practice),referral:source,internship});
    }
    const roommate=G.CNHomeStories?.referral(l)||G.CNCampusStories?.referral(l);
    const socialNetwork=!referral&&l.stats.social>=60&&r()<.35+(l.stats.social-60)*.012;
    if(!referral&&(roommate||socialNetwork)&&pool.length){
      const already=new Set(rows.map(row=>row.job[0]));
      const job=pool.find(candidate=>!already.has(candidate[0]));
      if(job)rows.push({job,kind,network:true,referral:roommate});
    }
    addTrainingOffer(l,rows,false);
    addReferrals(rows,references);
    s.offers=quoteRows(jobMarket,rows,r,references,false);
    s.offersAge=l.age;s.applied=[];s.market=market;return s.offers;
  }
  function prepareExam(l){if(G.CNCareerArcs?.conviction(l))return '本局的招录记录暂不接受这次报名。';const hadJob=!!l.job,e=normalize(l);l.savings-=G.CNPrices.cost(l,3000);l.job=null;l.income=0;l.edu.stage='work';l.edu.label='全职备考';l.flags.flexible=false;e.search=null;e.gov={startAge:l.age,resultAge:l.age+1};return `${hadJob?'你办好离职手续，':''}你花了 ${money(G.CNPrices.cost(l,3000))} 准备资料与课程，开始全职备考。这一年没有工作收入，考试结果明年公布。`;}
  function decisions(l,{dec,opt,log}){
    const e=normalize(l),p=e.pending;
    const settle=amount=>{l.savings+=amount;if(l.finances?.year===l.year){l.finances.severance=(l.finances.severance||0)+amount;l.finances.balance+=amount;}if(e.history.at(-1))e.history.at(-1).received=amount;e.pending=null;};
    if(p)return [dec(l,'severance_'+p.age,'裁员通知',`公司将撤销你所在的岗位，交接时间由部门另行通知。${p.high?`经济补偿按当地职工月均工资三倍封顶，计付年限最多十二年：${money(p.basis)} × ${p.paidYears}；`:`经济补偿：${money(p.monthly)} × 工龄 ${p.years} 年；`}另有一个月协商补助 ${money(p.extra??p.monthly)}，合计 ${money(p.due)}。${p.withheld?'公司要求先确认解除事项，暂未提供付款日期。':'请核对通知与结算金额。'}`,p.withheld?[
      opt('整理证据，争取应得补偿','',l=>{const ok=l.r.chance(cap(.5+l.stats.know*.004,.5,.9)),n=ok?p.due:Math.round(p.due*.3);settle(n);return ok?`你保留材料并认真争取，最终拿到了 ${money(n)}。`:`这次争取并不顺利，只拿回 ${money(n)}。你保存好材料，准备重新找工作。`;},3),
      opt('协商一部分补偿，尽快离开','可拿到 50%',l=>{const n=Math.round(p.due*.5);settle(n);return `协商后，${money(n)} 到账。你收拾好工位，和熟悉的同事道了别。`;}),
      opt('先离开','暂时没有补偿到账',l=>{settle(0);return '你先离开了这个环境。这笔款没有到账，之后的生活需要重新安排。';})
    ]:[opt('确认通知，领取补偿','',l=>{settle(p.due);return `补偿 ${money(p.due)} 已到账。你留下一笔缓冲资金，准备明年重新找工作。`;})])];
    if(e.gov){if(l.age<e.gov.resultAge)return null;return [dec(l,'civilResult_'+e.gov.startAge,'考试结果公布了','面试后等了几周，报名系统发来提醒，录用名单已经可以查了。',[
      opt('查看结果','',l=>{const pass=l.r.chance(cap(.06+l.stats.know*.0035+l.stats.social*.001,.06,.38));e.gov=null;if(pass){hire(l,{title:'基层公共服务岗位',kind:'college',sector:'civil',income:G.CNEconomy.startingPay(l,'college',1.22)});return `你通过了笔试、面试和后续考察，收到录用通知，年收入约 ${money(l.income)}。`;}startSearch(l);return '这次没有进入录用名单。你收好复习资料，重新开始留意招聘信息。';})])];}
    if(e.parentCheck){
      const call=e.parentCheck;
      if(!G.CNSociety.parentsAlive(l)||l.job||l.retired)delete e.parentCheck;
      else{
        const opts=[
          opt('先在本地继续找工作','继续查看本地岗位',()=>{delete e.parentCheck;if(!e.search)startSearch(l);return '你说想先看看本地招聘，家里人答应等你确定以后再聊。';},3),
          opt('先休整一下，想清楚再说','保留现有求职安排',()=>{delete e.parentCheck;l.stats.happy+=3;return '你说明最近需要一点时间。电话那头说，有了想法随时打来。';})];
        if(canSitCivil(l))opts.push(opt('留一年全职准备考公','备考花费 '+money(G.CNPrices.cost(l,3000)),()=>{delete e.parentCheck;return prepareExam(l);}));
        const d=dec(l,'jobParent_'+call.age+'_'+call.id,l.year<1994?'家里问起工作的事':'工作变动以后，家里打来了电话',
          !canSitCivil(l)?'听说原来的工作不做了。下一份有着落吗？需不需要我们也帮你打听一下？':
          call.reason==='layoff'?'我听说你们公司在裁人，你那边还好吧？手头要是撑得住，要不要看看今年招考的岗位？':'你不是说辞职了吗？这回想接着找，还是留几个月试试考公？',opts);
        d.presentation={kind:'call',from:l.fam.mother.alive?'妈妈':'爸爸',msgs:[d.text,'你先跟我说说你的打算。']};
        return [d];
      }
    }
    const studying=['univ','college','grad'].includes(l.edu.stage)&&l.age<(l.flags.gradAge||99),admission=l.edu.admission&&l.edu.admission.phase!=='done';
    if(!l.job&&!l.retired&&l.age>=18&&!studying&&!admission&&!e.search&&!e.searchStopped&&l.age>=(l.flags.gradAge||99)){
      if(l.edu.stage==='univ'&&!l.done.postgrad)return null;
      const graduate=['univ','college','grad'].includes(l.edu.stage)&&l.edu.funding?.outcome!=='unfinished';
      l.eduDone=(graduate?l.flags.degree:'')||G.CNEconomy.completedDegree(l);
      if(graduate&&l.year<1990){
        const placement=G.CNEras?.placement(l,{dec,opt});
        if(placement)return placement;
      }
      if(graduate&&l.edu.campus?.lodging==='commute'&&(l.rural||l.town)){
        // 仍住在村里，第一轮投递覆盖通学城市。入职不用强制搬家。
        l.flags.campusJobCity=l.edu.campus.city;
      }
      l.done.jobEntry=true;startSearch(l);
      if(graduate&&G.CNSociety.parentsAlive(l)&&G.CNQueer.draw(l.seed,0x43495649+l.age)<.3)e.search.graduationPrompt=l.age;

    }
    const s=e.search;if(!s||l.job&&!s.onJob||l.retired||l.age<(s.availableAge??s.since)||e.gov)return null;
    const prompt=s.graduationPrompt;
    if(prompt!=null&&!l.done['graduationParent_'+prompt]&&G.CNSociety.parentsAlive(l)&&canSitCivil(l)){
      const d=dec(l,'graduationParent_'+prompt,'爸妈问起毕业后的打算','你那边快毕业了吧？我看招考岗位出了。你打算留在那儿找，还是想空一年准备考试？',[
        opt('先投当地企业的岗位','查看学校所在地的岗位',()=> '你说想先看看这里的招聘，家里把选择交给你。',3),
        opt('留一年全职准备考公','备考花费 '+money(G.CNPrices.cost(l,3000)),()=>prepareExam(l))]);
      d.presentation={kind:'line',from:l.fam.mother.alive?'妈妈':'爸爸',msgs:[d.text]};
      return [d];
    }
    const jobs=offers(l).filter(o=>!s.applied.includes(o.id)),id=`jobSearch_${l.age}_${s.uid||0}_${s.round||0}_${s.applied.length}`;if(l.done[id])return null;
    const workCity=l.flags.campusJobCity?G.CNEngine.place(l.pref,l.flags.campusJobCity)+'（可通勤）':l.rural?'本村和周边乡镇':G.CNEconomy.locationName(l);
    const hasExtraPay=['中职','大专','本科','硕士','博士'].includes(G.CNEconomy.completedDegree(l));
    const options=jobs.map(o=>{
      const educationBonus=hasExtraPay?o.educationBonus:0;
      const educationLabel=o.schoolBonus?'学历加薪（含院校）':'学历加薪';
      const details=[o.company,workCity,'月薪 '+money(o.income/12)];
      if(o.required)details.push('学历要求 '+o.required);
      if(o.matched)details.push('专业相关');
      if(educationBonus)details.push(educationLabel+' '+money(educationBonus/12)+'/月');
      if(o.trainingBonus)details.push('技能课程加薪 '+money(o.trainingBonus/12)+'/月');
      if(o.internshipBonus)details.push('实习经历加薪 '+money(o.internshipBonus/12)+'/月');
      return opt('入职 '+o.title,details.join(' · '),l=>{
        hire(l,o);
        if(o.reference)G.CNCareerArcs?.useReference(l,o.reference);
        const reasons=[educationBonus?(o.schoolBonus?'学历（含院校） ':'学历 ')+money(educationBonus/12):'',o.trainingBonus?'技能课程 '+money(o.trainingBonus/12):'',
          o.internshipBonus?'实习 '+money(o.internshipBonus/12):''].filter(Boolean);
        return (o.reference?'你接受原单位返聘，回去做'+o.title+'。':'你接受了'+o.title+'这份工作，')+'约定月薪 '+money(o.income/12)+'，年收入 '+money(l.income)+'。'+
          (reasons.length?'月薪里包括'+reasons.join('、')+'带来的加薪。':'');
      },3);
    });
    if(l.age<=35&&canSitCivil(l))options.push(opt('全职准备考公','花费 '+money(G.CNPrices.cost(l,3000))+'；停止工作，明年公布结果',l=>prepareExam(l)));
    if(l.year>=1990&&!l.done['jobMove_'+l.age])options.push(opt('换去大城市，重新找工作','搬迁安置费 '+money(G.CNPrices.cost(l,3000))+'；到当地后继续应聘',l=>{l.done['jobMove_'+l.age]=true;const choices=[['北京市','北京'],['上海市','上海'],['广东省','深圳']].filter(p=>p[1]!==l.city),p=l.r.pick(choices);l.savings-=G.CNPrices.cost(l,3000);relocate(l,...p);return `你拖着行李来到${p[1]}，先找到住处。工作还没有着落，需要在这里重新应聘。`;}));
    options.push(opt('先休整，明年再找',l.job?'保留目前的工作':'暂时不去报到',l=>{
      s.availableAge=l.age+1;
      return '你把招工的事先放下，明年再去看看还有哪些岗位。';
    },2));
    options.push(opt(l.job?'保留现在的工作，以后不再找':'停止求职，以后不再找',
      '以后由你从「生活安排 → 工作迁居」主动开启求职',()=>{
        e.search=null;e.searchStopped=true;
        if(!l.job)l.edu.label='暂不求职';
        return l.job?'你决定留在原来的岗位。':'你决定先不找工作了。';
      },.25));
    return [dec(l,id,l.year<1990?'招工栏上贴了新告示':'看看正在招聘的岗位',l.year<1990?
      '你把'+workCity+'几家单位的招工条件抄回家，逐条看自己能做哪样。':
      '你手上有几份'+workCity+'的录用意向。单位和工资都列在下面，答应了就可以约入职时间。',options)];
  }
  function requestSearch(l){
    const e=normalize(l);if(!l.alive||l.age<18||l.retired||G.CNCareerArcs?.confined(l)||e.gov||l.edu.admission&&l.edu.admission.phase!=='done'||['univ','college','grad'].includes(l.edu.stage)&&l.age<(l.flags.gradAge||99))return {ok:false,message:'现在暂不适合开始求职。'};
    if(e.pending||e.search&&l.age<(e.search.availableAge??l.age))return {ok:false,message:'这一轮工作安排已结束，明年继续。'};
    if(l.flags.jobRequestAge===l.age)return {ok:false,message:'今年已经整理过求职安排，明年再试。'};l.flags.jobRequestAge=l.age;if(l.job){startSearch(l);e.search.onJob=true;}else startSearch(l);return {ok:true,message:'已开始整理招聘信息，继续人生时可以应聘。'};
  }
  function requestResign(l){
    if(!l.alive||!l.job||l.retired||G.CNCareerArcs?.confined(l)||l.employment?.pending)return {ok:false,message:'目前没有可辞去的岗位。'};
    leave(l);return {ok:true,message:l.employment.searchStopped?'已办理离职，仍保持暂不求职。':'已办理离职。继续人生时可以找下一份工作。'};
  }
  G.CNCareer={normalize,promote,changeRole,civil,educated,year,layoff,decisions,severance,offers,startSearch,leave,hire,relocate,prepareExam,requestSearch,requestResign,floor};
})(typeof window!=='undefined'?window:globalThis);
