/* 半工半读升学：工资口径与考试、在读、毕业分开。 */
(function(G){
  const skillCost=4000;
  const skills=[
    {id:'office',name:'办公表格与门店记账',project:'做出一份能核对进货和回款的表',
      match:/记账|财务|成本|结算|出纳|会计|行政|档案|数据录入/,fields:['accounting','business'],
      city:['结算助理',1.25,'本地商贸公司'],local:['门店记账员',1.16,'乡镇商贸门店']},
    {id:'repair',name:'设备巡检与维修',project:'跟师傅检查设备，写完一份故障交接单',
      match:/机修|维修|维保|机电|设备|装配|技术工|钳工|机械|模具|巡检|数控/,fields:['technical','mechanical'],
      city:['设备巡检技工',1.42,'本地维保公司'],local:['设备维修学徒',1.23,'乡镇维修铺']},
    {id:'logistics',name:'仓储盘点与配送排班',project:'排出一天的收发班次，找出两笔库存差错',
      match:/仓|配送|运送|物流|调度|装卸|分拣|快递|寄递|港区|货运|客运/,fields:['transport'],
      city:['仓储计划助理',1.32,'本地仓配公司'],local:['乡镇仓配助理',1.17,'乡镇寄递站点']},
    {id:'digital',name:'软件测试与数据整理',project:'给常用软件写一组测试用例和复现记录',
      match:/软件|测试|应用运营|数据标注|数据质检|嵌入式|程序|开发|运维/,fields:['engineering','environment'],
      city:['软件测试助理',1.43,'本地信息服务公司'],local:['网店后台与商品数据员',1.17,'乡镇电商服务站']},
    {id:'design',name:'图文排版与商品摄影',project:'拿一件商品做完拍摄、修图和版面样稿',
      match:/排版|印务|制版|文印|平面|设计|建模|摄影|剪辑|制样|图文|宣传/,fields:['design','media'],
      city:['图文制作助理',1.31,'本地图文工作室'],local:['图文排版店员',1.15,'乡镇文印店']},
    {id:'food',name:'餐饮备货与食品质检',project:'做完一次备货盘点和批次留样记录',
      match:/餐饮|西点|烘焙|厨师|食堂|食品|后厨|面包|品控|餐品/,fields:['food'],
      city:['食品抽检助理',1.35,'本地食品工厂'],local:['食品厂检验助理',1.19,'乡镇食品加工厂']},
    {id:'care',name:'养老照护与日常交接',project:'演练老人日常照护，写出下一班能直接用的交接单',
      match:/照护|养老|护理|康复|服务班组|服务流程|上门助老/,fields:['medicine'],
      city:['养老照护服务员',1.32,'本地照护机构'],local:['养老站照护服务员',1.15,'乡镇养老服务站']},
    {id:'retail',name:'门店运营与商品陈列',project:'清点货架存货，给下一轮促销画一份陈列图',
      match:/零售|门店|店员|商店|理货|柜员|商户|采购|陈列|营业|销售/,fields:['tourism','sport'],
      city:['门店运营助理',1.32,'本地连锁门店'],local:['门店陈列与理货员',1.17,'乡镇零售网点']},
    {id:'agriculture',name:'农产品分选与苗圃管理',project:'按收货规格分一批货，并把每筐的去处标清楚',
      match:/农业|园艺|苗圃|农产|果品|农技|育苗|温室|种子|农资/,fields:['agriculture'],
      city:['园艺苗圃管护员',1.27,'本地区域苗圃'],local:['农产品分选技术员',1.21,'乡镇农产品收购点']}
  ];
  const vocational={
    office:{name:'珠算和财会',project:'用算盘复核一张进货单，再把数目记进总账',city:['出纳员',1.25,'商贸公司']},
    logistics:{name:'仓库保管和盘点',project:'清点一批货，把实收的件数和货单对好',city:['仓库保管员',1.32,'运输站'],local:['乡镇仓库保管员',1.17,'乡粮站']},
    digital:{name:'微机录入和打字',project:'照着一页手稿录入、排版，再打出一张样稿',city:['数据录入员',1.43,'印刷厂'],local:['文印员',1.17,'镇上文印室']},
    design:{name:'照相和暗房冲印',project:'自己调一回光，洗出一张完整的黑白照片',city:['照相馆学徒',1.31,'照相馆'],local:['冲印员',1.15,'镇上照相馆']},
    care:{name:'生活护理',project:'跟着师傅给卧床的老人换床单',city:['护理员',1.32,'敬老院'],local:['生活护理员',1.15,'乡镇敬老院']},
    retail:{name:'百货销售和理货',project:'清点柜台里的存货，再换一次橱窗布置',city:['百货售货员',1.32,'百货公司'],local:['售货员',1.17,'镇上商店']}
  };
  const earlySkills=skills.map(course=>({...course,...vocational[course.id]}));
  const special={
    civil:['窗口办件与材料归档','整理一批退回的办件，列清补交材料'],
    education:['教学设计与课堂练习','根据学生的错题重做一份教案'],
    lab:['检测数据与误差分析','查出两批样品读数相差过大的原因'],
    health:['交接班与病历整理','把交班记录里漏掉的事项一一补齐'],
    construction:['工程识图与现场验收','对照图纸核算一批进场材料'],
    law:['合同审查与条款比对','比对两版合同，找出付款期限的变化'],
    media:['采访与音视频剪辑','把一段访谈剪成两分钟短片'],
    finance:['成本核算与月末对账','查清月底账上多出的一笔钱'],
    independent:['项目报价与回款','给下一单列出成本和分期收款日期'],
    general:['办公表格与业务交接','整理一份接班就能接着用的工作表']
  };
  const fieldFor=l=>l?.job?G.CNWorkStories?.category(l):null;
  function catalog(l){
    const field=fieldFor(l);
    if(l?.year<2000)return earlySkills;
    if(!special[field])return skills;
    return skills.map(course=>course.id===workCourses[field]?{...course,name:special[field][0],project:special[field][1]}:course);
  }
  const skillById=(id,l)=>{
    const record=l?.skillCourses?.find(row=>row.id===id);
    if(record?.name&&typeof record.name==='string'&&skills.some(c=>c.id===id))return {...skills.find(c=>c.id===id),name:record.name};
    const courses=record?(l.born.y+record.age<2000?earlySkills:skills):catalog(l);
    return courses.find(course=>course.id===id);
  };
  const workCourses={independent:'office',civil:'office',hardware:'repair',software:'digital',health:'care',lab:'digital',education:'office',construction:'repair',finance:'office',law:'office',logistics:'logistics',agriculture:'agriculture',food:'food',design:'design',media:'design',hospitality:'retail',commerce:'retail',general:'office'};
  function relevant(l,course){
    if(!l.job)return false;
    const field=G.CNWorkStories?.category(l);
    const title=l.job.baseTitle||l.job.title;
    return course.match.test(title)||course.id===workCourses[field]||l.job.sector==='self'&&['office','retail'].includes(course.id);
  }
  function benefit(l,course){
    if(!relevant(l,course))return '';
    const owner=l.job.sector==='self';
    return '结课后 1 至 3 年内仍做这行，'+(owner?'60% 的机会把经营收入提高 18%':'40% 的机会加薪 12%'+(G.CNCareer.civil(l)||l.job.promotions>=2?'':'，另有 15% 的机会获提拔，工资涨 30%'))+'。';
  }
  function reviewCourses(l,log){
    for(const item of l.skillCourses||[]){
      if(item.due!==l.age||item.reviewed)continue;
      item.reviewed=true;
      const course=skillById(item.id,l);
      if(!course||!relevant(l,course)||item.field&&item.field!==fieldFor(l)||l.retired||G.CNCareerArcs?.confined(l))continue;
      const owner=l.job.sector==='self',base=l.income;
      const roll=G.CNQueer.draw(l.seed,78615+item.age*37+skills.findIndex(c=>c.id===item.id));
      const role=G.CNWorkStories?.forJob(l);
      const target=role?.ladder[l.job.promotions||0]||(!l.job.promotions?l.job.title+'组长':null);
      let text='';
      if(!owner&&roll>=.4&&roll<.55&&target&&!G.CNCareer.civil(l)&&!l.job.workTrial&&(l.job.promotions||0)<2&&l.age-(l.flags.lastPromotionAge??0)>=3){
        if(role)l.job.workField=fieldFor(l);l.job.baseTitle??=l.job.title;
        G.CNCareer.promote(l,target);l.job.track='lead';l.job.nextOpportunity=l.age+4;
        text='主管拿你交的那份作业做了培训样本。新一轮调岗，你升到了'+target+'，年薪涨到 '+G.CNEngine.money(l.income)+'。';
      }else if(roll<(owner?.60:.40)){
        l.income=Math.round(base*(owner?1.18:1.12));
        const b=l.careerArcs?.business;
        if(owner&&b&&b.start===l.job.sinceAge)b.base=Math.min(1200000,Math.round(b.base*1.18));
        text=owner?'你用课上学的办法压低了成本，今年多挣了 '+G.CNEngine.money(l.income-base)+'。':'你接手了组里最费时间的那摊活。调薪时，每月多了 '+G.CNEngine.money((l.income-base)/12)+'。';
      }else text='你把课上的作业拿来改了改，用在了手头的活儿上。这次收入没变。';
      log(l,'work',item.age+' 岁学的「'+course.name+'」派上了用场。'+text);
    }
  }
  const recommendedSkill=(l,title=l.job?.title)=>
    catalog(l).find(course=>title===l.job?.title&&course.id===workCourses[fieldFor(l)]&&special[fieldFor(l)]&&fieldFor(l)!=='general')||catalog(l).find(course=>title&&course.match.test(title))||catalog(l).find(course=>relevant(l,course))||catalog(l).find(course=>course.fields.includes(l.flags.major))||catalog(l)[0];
  function trainedFor(l,title){
    const mostRecent=l.skillCourses?.findLast(row=>{
      const course=skillById(row.id,l);
      return course&&(course.match.test(title)||title===course.city[0]||title===course.local[0]);
    });
    return mostRecent&&skillById(mostRecent.id,l);
  }
  const completedSkill=(l,id)=>l.skillCourses?.some(row=>row.id===id);
  function finishSkill(l,course){
    l.skillCourses.push({id:course.id,age:l.age,...(relevant(l,course)?{name:course.name,field:fieldFor(l),due:l.age+1+Math.floor(G.CNQueer.draw(l.seed,47331+l.age)*3)}:{})});
    return '你学完了「'+course.name+'」，'+course.project+'。找相关工作时可以把作品带去。'+benefit(l,course);
  }
  function normalizeSkills(l){
    if(l.skillCourses)return;
    l.skillCourses=[];
    for(const entry of l.log||[]){
      if(entry.age<18||!['action','money'].includes(entry.c)||!/报名(职业技能课程|上一门技能课)/.test(entry.t))continue;
      const previous=l.jobHist.findLast(row=>row.age<=entry.age);
      const course=recommendedSkill(l,previous?.title||'');
      if(!l.skillCourses.some(row=>row.id===course.id))l.skillCourses.push({id:course.id,age:entry.age});
    }
  }
  const ranks=['高中','大专','本科','硕士','博士'];
  function rank(l){return Math.max(0,ranks.indexOf(G.CNEconomy.completedDegree(l)));}
  function target(l){return l.year<1980||['univ','college','grad'].includes(l.edu.stage)&&l.edu.funding?.outcome!=='completed'?'':ranks[rank(l)+1]||'';}
  function normalize(l){normalizeSkills(l);const s=l.flags.furtherStudy;
    if(s&&ranks.indexOf(s.target)<=rank(l)){delete l.flags.furtherStudy;return;}
    if(s&&!s.phase)s.phase='enrolled';return s;}
  function active(l){return !!normalize(l)||l.flags.studyReducedAge===l.age;}
  function begin(l){const targetDegree=target(l);if(!targetDegree)return '';l.flags.furtherStudy={phase:'prep',startAge:l.age,examAge:l.age+1,finishAge:l.age+4,target:targetDegree};return targetDegree;}
  function year(l,log){
    reviewCourses(l,log);
    const s=normalize(l);if(!s)return;
    l.flags.studyReducedAge=l.age;
    if(l.age>s.startAge)l.stats.know+=1;
    if(s.phase==='enrolled'&&l.age>=s.finishAge){
      l.eduDone=s.target;l.flags.degree=s.target;l.flags.lastStudyDegree=s.target;delete l.flags.furtherStudy;
      log(l,'school',`你完成了半工半读的课程和毕业要求，取得了${s.target}学历。领证那天，你把一直夹在工牌旁边的课程表收了起来。`,'good');
    }
  }
  function studentBudget(l){
    const available=G.CNHousehold.currentIncome(l),modern=!!l.edu.funding;
    const food=G.CNLocal.cityProfile(l).food;
    const daily=modern?Math.round(food*(l.edu.campus?.lodging==='commute'?8:13)/100)*100:Math.round(food*12*(l.flags.livesWithParents?.65:1));
    const entered=l.edu.funding?l.born.y+l.edu.funding.startAge:l.year;
    const tuition=entered<1989?0:G.CNPrices.cost(l,entered<1997?2200:l.edu.stage==='grad'?10000:8000),rent=G.CNEducation.annualDormFee(l);
    const support=modern?Math.min(daily,Math.round(available*.18/100)*100):Math.min(tuition+daily+rent,Math.round(available*.2));
    const tuitionSupport=modern?Math.min(tuition+rent,Math.max(0,Math.round(available*.23)-support)):0;
    const gap=Math.max(0,tuition+daily+rent-support-tuitionSupport);
    return {daily,tuition,rent,available,support,tuitionSupport,gap:entered<1989?0:gap};
  }
  function campusDecision(l,{dec,opt}){
    if(!l.alive||l.job||l.retired||l.age<18||l.age>=(l.flags.gradAge||22)||
       !['univ','college','grad'].includes(l.edu.stage)||
       l.edu.admission&&l.edu.admission.phase!=='done')return null;
    if(l.edu.funding&&l.age<=l.edu.funding.startAge)return null;
    if(studentBudget(l).gap<=Math.max(0,l.savings))return null;
    const retry=l.done.campusPlan;
    if(retry&&(!l.done.campusRetryAvailable||l.done.campusRetry))return null;
    const id=retry?'campusRetry':'campusPlan';
    return [dec(l,id,retry?'这学年还要不要申请补助？':'学费和生活费还差一笔',
      retry?'上回没领到困难补助。服务中心今年又在招值班的人，也可以重新递补助申请。'
        :'图书馆缺人整理还回来的书，按学年结算。学生服务中心也开始收困难补助申请，你可以先看哪一个更合适。',[
      opt('做校内勤工助学','完成本学年值班后到账 3,200 元，优先减少借款',l=>
        '你去图书馆登记，把有课的下午和搭档对开。书整理满一学年，再领报酬。'),
      opt('申请校内困难补助','次年审核学习开支与可用资金，最高补助 3,000 元',l=>
        '你把学费、住宿费和家里给的钱分别填好。表交上去，接下来等通知。'),
      opt('保留课余时间','心情 +3，把这些下午留给自己',l=>{
        l.stats.happy+=3;
        return '你没在值班表上签字。空出来的那几个下午，你想留给课程、朋友，还有偶尔睡个午觉。';
      })
    ])];
  }
  function settleCampus(l,studying,cost,support,log){
    const result={campusPay:0,campusGrant:0};
    if(studying&&(l.edu.funding?l.born.y+l.edu.funding.startAge:l.year)<1989){
      result.campusGrant=Math.max(0,cost-support);
      if(l.age===l.edu.funding?.startAge+1&&!G.CNHistory?.busy?.(l)){
        log(l,'school','这学年免学费。'+(result.campusGrant?'家里寄来的钱还差一点，学校发的伙食补助刚好补上。':'你领到一沓饭票，小心数好，夹进了课本。'));
      }
      return result;
    }
    const id=l.done.campusRetry?'campusRetry':'campusPlan';
    if(!l.done[id]||l.done[id+'Settled'])return result;
    const choice=l.choices.find(c=>c.id===id);
    if(!choice||l.age<=choice.age)return result;
    l.done[id+'Settled']=true;
    // 只结算紧接着的在校学年，旧进度、毕业离校都不补发。
    if(!studying||l.age!==choice.age+1||choice.option===2)return result;
    if(choice.option===0){
      result.campusPay=G.CNPrices.cost(l,3200);l.stats.social+=2;
      log(l,'money','这学年在图书馆值班的 3,200 元到账了。交接时，你带新来的同学把最容易放错的那排书认了一遍。','good');
    }else if(choice.option===1){
      const gap=Math.max(0,cost-support-Math.max(0,l.savings));
      const review=G.CNQueer.draw(l.seed,0x4b812+choice.age);
      if(gap>0&&review<.35+.35*gap/Math.max(1,cost)){
        result.campusGrant=Math.min(G.CNPrices.cost(l,3000),Math.round(gap));
        log(l,'money','这学年的困难补助获批，'+result.campusGrant.toLocaleString('zh-CN')+' 元已到账，计入求学开支。','good');
      }else{
        if(id==='campusPlan')l.done.campusRetryAvailable=true;
        log(l,'school',gap>0?'申请没批下来。饭卡还剩多少，学期还有多久，你重新算了一遍。':'核对家庭支持、手头结余和本学年开支后，这一轮没有核发困难补助。');
      }
    }
    return result;
  }
  function decisions(l,{dec,opt},includeCampus=true){
    const s=normalize(l);if(!s||s.phase!=='prep'||l.age<s.examAge)return includeCampus?campusDecision(l,{dec,opt}):null;
    return [dec(l,'studyExam_'+s.startAge,'查半工半读的录取结果','查询页面已经开了。下班后，你输进名字和考号，看这次有没有录取。',[
      opt('查看结果','',l=>{const pass=l.r.chance(Math.min(.85,.25+l.stats.know*.006+rank(l)*.035));l.flags.studyReducedAge=l.age;if(!pass){delete l.flags.furtherStudy;return '这次没能进入录取名单。你收好复习资料，先把工作和生活安顿下来；以后还可以再试。';}s.phase='enrolled';s.finishAge=l.age+3;return `你被${s.target}阶段的非全日制学习项目录取了。接下来三年继续半工半读，完成课程和毕业要求后才能取得新的学历。期间工作收入按原岗位的七成领取。`;})
    ])];
  }
  G.CNStudy={skills,benefit,relevant,catalog,skillById,recommendedSkill,trainedFor,completedSkill,finishSkill,skillCost,rank,target,normalize,active,begin,year,decisions,settleCampus,studentBudget};
})(typeof window!=='undefined'?window:globalThis);
