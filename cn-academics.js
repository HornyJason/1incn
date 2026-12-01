/* 本科成绩、优质实习、升研和论文进度。 */
(function(G){
  const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  const draw=(l,key)=>G.CNQueer.draw(l.seed,key);
  const majors=()=>G.CN_DATA.majors;
  const stages=['univ','college'];
  const tiers=['三本','二本','一本','211','985'];
  const flagship=new Set(['北京大学','清华大学']);
  const fundingStart=l=>l.edu.funding?.startAge??((l.flags.gradAge||22)-(l.edu.stage==='grad'?3:l.edu.stage==='college'?3:4));

  function fit(l){
    const interest=G.CNEducation.interests(l,l.flags.major);
    return interest?Math.min(12,5+Math.round(interest.score)):0;
  }
  function grade(l){
    const work=l.finances?.studentWork||0;
    const noise=Math.floor(draw(l,0x47524144+l.age)*13)-6;
    return clamp(Math.round(53+l.stats.know*.40+fit(l)+(l.focus==='学习'?4:0)+noise-Math.min(7,Math.round(work/1100))),0,100);
  }
  function year(l,log){
    if(!stages.includes(l.edu.stage)||!l.flags.major||l.age<=fundingStart(l))return;
    const record=l.edu.academic??={total:0,years:0};
    if(record.age===l.age)return;
    record.score=grade(l);record.total+=record.score;record.years++;record.age=l.age;
    if(record.years===1||l.age===(l.flags.gradAge||22)){
      log(l,'school','这学年的平均成绩是 '+record.score+' 分，累计均分 '+average(l)+' 分。'+(fit(l)>=7?'专业是自己选的，课上有几件事，下了课你还想再弄明白。':''),record.score>=85?'good':'neutral');
    }
  }
  function average(l){
    const a=l.edu.academic;
    return a?.years?Math.round(a.total/a.years):grade(l);
  }
  function recommendation(l){
    const score=average(l);
    return score>=82&&draw(l,0x5245434d)<.09+(score-82)*.035;
  }
  function report(l){
    const record=l.edu.academic;
    const postgraduate=l.edu.graduate;
    if(postgraduate&&l.edu.stage==='grad')return '论文进度 '+Math.min(postgraduate.progress,5)+'/5';
    if(record?.years&&stages.includes(l.edu.stage))return '累计均分 '+average(l)+' 分'+(fit(l)>=7?' · 专业和兴趣相符':'');
    return '';
  }
  function internships(l,{dec,opt}){
    const studyYear=l.age-fundingStart(l),major=majors().find(m=>m.id===l.flags.major);
    if(!stages.includes(l.edu.stage)||!major||!l.edu.campus||studyYear<2||l.age>=(l.flags.gradAge||22)||
      l.done.academicInternship||l.flags.internship?.strong)return null;
    const score=average(l),odds=clamp((score-66)*.017+fit(l)*.028,.03,.90);
    if(score<69||draw(l,0x494e544e+l.age)>=odds)return null;
    const {city,pref}=l.edu.campus,pay=['engineering','mechanical'].includes(major.id)?7200:5400;
    const title=major.internship||'专业方向实习';
    return [dec(l,'academicInternship','老师转来一份实习报名表',
      '一位老师征得你的同意，把课程作业发给了合作单位。对方看完，问你暑假能不能留在'+city+'。岗位是'+title+'，做两个月，有人带你把一项工作从头做到尾。',[
        opt('留下来做这份实习','报酬 '+G.CNEngine.money(pay)+'，求职时可凭作品应聘，知识 +5',()=>{
          l.savings+=pay;
          if(l.finances?.year===l.year){l.finances.internshipPay=(l.finances.internshipPay||0)+pay;l.finances.balance+=pay;}
          l.stats.know+=5;l.stats.social+=3;
          l.flags.internship={age:l.age,title,field:major.id,city,pref,strong:true};
          return '实习结束前，带教帮你把做过的活儿整理成一份能给招聘方看的作品，还留了自己的联系方式。你拿到了 '+G.CNEngine.money(pay)+'。';
        },3),
        opt('这个暑假按原计划过','不接实习，心情 +3',()=>{l.stats.happy+=3;return '你谢过老师，提前回了消息。对方还来得及把名额留给下一位同学。';})
      ])];
  }

  function targets(l){
    const home={school:l.edu.school||l.city+'某大学',city:l.edu.campus?.city||l.city,
      pref:l.edu.campus?.pref||l.pref,lodging:l.edu.campus?.lodging||'dorm',tier:l.edu.tier||'一本'};
    if(G.CNEliteCampuses.campuses.some(c=>c.school===home.school))home.tier='985';
    const tier=Math.max(0,tiers.indexOf(home.tier));
    const possible=flagship.has(home.school)?[]:tier===4?
      G.CNEliteCampuses.campuses.filter(c=>flagship.has(c.school)).map(c=>({school:c.school,city:c.city,pref:c.pref,tier:'985',lodging:'dorm'})):
      tiers.slice(tier+1).flatMap(t=>G.CNEducation.campusOptions(l,t).map(c=>({...c,tier:t})));
    const higher=[...new Map(possible.filter(c=>c.school!==home.school).map(c=>[c.school,c])).values()];
    return {home,higher:higher.sort((a,b)=>tiers.indexOf(a.tier)-tiers.indexOf(b.tier)).slice(0,3)};
  }
  function enroll(l,target,route){
    const e=l.edu;
    e.undergraduate={school:e.school,tier:e.tier,campus:e.campus,average:average(l)};
    l.eduDone='本科';l.flags.degree='硕士';l.flags.gradAge=l.age+3;
    Object.assign(e,{stage:'grad',label:'硕士在读',school:target.school,tier:target.tier,funding:{startAge:l.age,yearsWorked:0},
      graduate:{startAge:l.age,route,progress:1}});
    if(G.CNEducation.validCampus(target))G.CNEducation.moveToCampus(l,target);
    return '你收到了'+target.school+'的硕士录取通知书。'+(target.school===e.undergraduate.school?'下学期还会走进这座校园，只是这次要自己找研究题目。':'你查了'+target.city+'的报到日期，准备搬去那里。');
  }
  function result(l,{dec,opt},application){
    const {target,home,route}=application;
    const score=average(l),isHome=target.school===home.school;
    const jump=tiers.indexOf(target.tier)-tiers.indexOf(home.tier);
    const base=(score-75)*.016+(l.stats.know-55)*.005;
    const prep=route==='exam'?(l.focus==='学习'?.08:0):.15;
    const odds=clamp(.57+base+prep-(isHome?0:.13+.09*Math.max(0,jump-1)),.12,.94);
    const pass=draw(l,0x47524131)<odds;
    const fallback=!isHome&&route==='exam'&&!pass&&draw(l,0x47524132)<clamp(.42+base,.08,.85);
    const title=route==='exam'?'考研结果出来了':'推免复试出结果了';
    return [dec(l,'graduateResult_'+l.age,title,
      (route==='exam'?'初试、复试都结束了。你打开研招系统看拟录取结果。':'复试结束了，你打开系统看待录取通知。')+'志愿是'+target.school+'。',[
        opt('查看结果','查询拟录取情况',()=>{
          delete l.edu.graduateApplication;
          if(pass)return enroll(l,target,route);
          if(fallback)return '你没进'+target.school+'的名单。本校还有缺额，你通过了本校的调剂复试。'+enroll(l,home,route);
          l.stats.happy-=4;
          return '你没有收到'+target.school+'的录取通知。'+(isHome||route==='recommend'?'':'本校的调剂也没录取你。')+'这段时间先把简历发出去。';
        })
      ])];
  }
  function postgrad(l,{dec,opt}){
    if(l.edu.stage!=='univ'||l.age!==(l.flags.gradAge||22))return null;
    const application=l.edu.graduateApplication;
    if(application)return result(l,{dec,opt},application);
    if(l.done.postgrad)return null;
    const qualified=recommendation(l);
    const {home,higher}=targets(l);
    const options=[];
    const apply=(route,target)=>{
      l.edu.graduateApplication={route,target,home};
      return route==='exam'?'你把'+target.school+'列为考研志愿。复习最紧的时候，周末也得留给真题。':'你拿到了推免资格，递交了'+target.school+'的申请，接下来等复试通知。';
    };
    if(qualified){
      options.push(opt('申请推免 · '+home.school,'免全国统考，仍需通过学校考核',()=>apply('recommend',home),2));
      for(const c of higher.slice(0,2))options.push(opt('申请推免 · '+c.school,'竞争外校名额，仍需参加复试',()=>apply('recommend',c)));
    }
    for(const c of higher)options.push(opt('考研 · '+c.school,'冲一所更高档的院校，未录取可争取本校调剂',()=>apply('exam',c)));
    options.push(opt('考研 · '+home.school,'报考本校，仍需通过初试和复试',()=>apply('exam',home),2),
      opt('参加毕业招聘','到学校所在城市看岗位',()=> '毕业照发给家人以后，你把实习和课程作品整理进了简历。',4));
    return [dec(l,'postgrad','毕业之后，还想继续读吗？','本科累计均分 '+average(l)+' 分。'+
      (qualified?'学院公示了推免名单，你在里面。':'你没进学院的推免名单，还可以参加全国统考。'),options)];
  }

  // 这些情节可发生在任意学校，与学校专属故事分开触发。
  const projects=[
    [1,'data','第六次结果还是对不上','组会要交图。你按师兄留下的步骤跑了六次，结果和旧报告差了一截。师兄已经毕业，给你回了句「我那时候就是这么跑的」。',
      [['延期两周，按原始记录重做',2,1,0,'拿到第三天的原始记录以后，你才发现筛选条件写反了。图赶不上这次组会，数据总算能对上。'],
       ['保留两组结果，请导师一起查',2,0,0,'你把跑不出来的图也贴上了。导师让组里查旧版本，有人终于找到了当时的参数文件。'],
       ['先把旧图交掉，自己歇一天',0,0,2,'你那晚睡得很早。等导师问起这张图时，你还是得从旧硬盘里把记录一份份翻出来。']]],
    [1,'errands','有人问，周末能不能来接一下人','导师在群里请人去车站接来访的人，消息发到你这里，已经是这个月第三次。那两天你约好了做访谈，错过又要从头约。',
      [['回一句我有访谈，请组里轮值',2,0,0,'群里安静了十分钟。后来有两个人说也排了事，你们干脆把接待日期排成了轮值表。'],
       ['接下来，晚上补上自己的进度',1,2,0,'来访的人当天就送到了。你的访谈挪到夜里，对方说只剩二十分钟，你只能先问最紧要的几件事。'],
       ['请师姐帮你换一班',2,1,0,'你答应下周替她一次。访谈照常做完，但那周周六你比平时多起了一次早。']]],
    [1,'topic','开题前，导师说换个题目','你原先联系的机构临时不再开放数据。开题表周五提交，导师给了一个手头有材料的题，你对那块几乎一无所知。',
      [['把原题缩小，改用能拿到的材料',2,1,0,'你删掉了最想做的那一部分，只留两项能核实的问题。开题会上，你终于说得清楚手里已有多少材料。'],
       ['接现成的题目，请同组带一遍',2,1,0,'同组把第一份资料和那几处坑圈给你。你学得慢，至少开题时没再被问倒在数据从哪儿来。'],
       ['先递原方案，等数据方回信',0,0,1,'周五你按原样交了。数据方始终没松口，开题得等下一批。']]],
    [1,'money','师弟问补助这个月到没到','补助晚了两个月，银行卡里只剩下这周饭钱。你手机里还有一条兼职群消息，今晚开始就能排班。',
      [['找秘书问时间，同时申请周转补助',2,0,0,'秘书告诉你卡在哪张表上。你办下临时补助，先把饭卡充上，论文照原计划做。'],
       ['接两个月晚班，把房租和饭钱补齐',0,2,0,'两个月一共拿到 3,600 元。跟晚班撞时间的几次访谈一直没能重新约上。',3600],
       ['先砍掉开销，留时间把手头写完',2,1,-1,'你把出去吃饭的约都推了，靠几袋挂面把月底撑了过去。初稿如期交上，跟同学倒是很久没见。']]],
    [2,'author','投稿名单上换了名字','文章从提纲到图都是你大半年来一点点做的。投稿前的新版本里，你排在第二位，第一位是后来加入的同门。',
      [['带初稿、记录和对方把贡献列清楚',2,1,0,'你们请导师把两个人做过的事都核了一遍。署名顺序改得能解释了，稿件也按时投了出去。'],
       ['先让稿件出去，保住毕业时间',2,0,-2,'你同意用原顺序投。以后面试要讲到这篇文章时，你专门留了一份自己做过的图。'],
       ['先撤回，另做一稿只用自己的结果',1,1,0,'你把合做的材料抽掉，开始补第三组数据。只剩自己署名了，时间也只剩最后一个学期。']]],
    [2,'advisor','组会通知变成了告别聚餐','导师要去另一家单位，组里的场地也只续到暑假。论文还没写完，院里让你决定在哪里接着做。',
      [['留在学校，找愿意接手的老师',2,1,0,'新老师只同意带其中一部分，你照着那一部分删改了提纲。毕业手续不用跨两个单位跑。'],
       ['跟着原团队，重新商量设备和通勤',2,2,0,'原导师愿意继续带。你每周多坐两趟车，但一直用着熟悉的设备，手头的实验没断。'],
       ['先留在原来的地方等正式安排',0,0,1,'直到旧门禁刷不开，你才知道后续的手续还没人交。该收的资料暂时找不回来了。']]],
    [2,'offer','入职日期碰上了预答辩','实习单位发来一份转正通知，要求下月到岗。学校刚发预答辩安排，修改稿也要在同一周交。',
      [['和人事谈晚一个月到岗',2,1,0,'人事留了下一批入职的日期。你连改几晚，终于在截止前把稿送进系统。'],
       ['先入职培训，论文下一批答辩',0,1,0,'单位同意先按实习发 4,800 元培训津贴，毕业后凭结业作品应聘。学院也把你移到了下一轮答辩名单。',4800,true],
       ['放弃转正，把最后一稿写完',2,0,-2,'你给带教回了消息，最后一周没再去公司。等论文交上，你得从头看招聘了。']]],
    [2,'review','匿名评审只给了四行字','评审说你的结论比证据走得远，要求补分析。下次统一送审还来得及，但你只剩一个多月。',
      [['缩小结论，补分析再送审',2,2,0,'你删去了摘要里最想保留的那句。补完分析以后，原先看着零散的几组结果反而合得上了。'],
       ['约导师逐条读评审，再定修改范围',2,1,0,'你们圈了两条必须解决的问题。最后一稿附上修改说明，评审能直接查到改在哪里。'],
       ['申请延到下一批，先把生活缓一缓',1,0,2,'学院收下了申请。你不用再赶这一轮，租房合同却得另签一份。',0,true]]]
  ];
  function research(l,{dec,opt}){
    const g=l.edu.graduate;
    if(l.edu.stage!=='grad'||!g)return null;
    const year=l.age-g.startAge;
    if(year<1||year>2)return null;
    const options=projects.filter(p=>p[0]===year);
    const [,key,title,text,choices]=options[Math.floor(draw(l,0x54485300+year)*options.length)];
    const id='graduateStory_'+key;
    if(l.done[id])return null;
    return [dec(l,id,title,text,choices.map(([label,progress,strain,mood,after,pay,delay])=>{
      const hint=['论文进度 +'+progress,strain?'健康 −'+(strain*2):'',mood?'心情 '+(mood>0?'+':'−')+Math.abs(mood):'',
        pay?'补贴 '+G.CNEngine.money(pay):'',delay?'毕业推迟一年':''].filter(Boolean).join('，');
      return opt(label,hint,()=>{
        g.progress+=progress;
        l.stats.health-=strain*2;l.stats.happy+=mood;
        if(pay){l.savings+=pay;if(l.finances?.year===l.year){l.finances.internshipPay=(l.finances.internshipPay||0)+pay;l.finances.balance+=pay;}}
        if(key==='offer'&&pay&&!l.flags.internship?.strong){
          const major=majors().find(m=>m.id===l.flags.major);
          l.flags.internship={age:l.age,title:major?.internship||'专业方向实习',field:major?.id||'general',city:l.city,pref:l.pref,strong:true};
        }
        if(delay)g.requestedDelay=true;
        return after;
      },progress?2:1);
    }))];
  }
  function beforeFinish(l,log){
    const g=l.edu.graduate;
    if(l.edu.stage!=='grad'||!g||l.age!==l.flags.gradAge||g.delayed)return;
    if(!g.requestedDelay&&g.progress>=5)return;
    g.delayed=true;l.flags.gradAge++;
    log(l,'school',g.requestedDelay?'毕业手续挪到了下一批。你续了一年学籍，等论文答辩和下一次授位。':
      '答辩前核对材料，论文还差一部分才能送审。你得再读一年，把缺的材料补上。','neutral');
  }
  function valid(l){
    const {academic:a,graduate:g,graduateApplication:p}=l.edu;
    const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
    const route=r=>['exam','recommend'].includes(r);
    const campus=c=>c&&tiers.includes(c.tier)&&typeof c.school==='string'&&c.school.length<=100&&G.CNEducation.validCampus(c);
    return (a==null||integer(a.years,1,l.age-18)&&integer(a.total,0,a.years*100)&&integer(a.score,0,100)&&integer(a.age,19,l.age))&&
      (g==null||route(g.route)&&integer(g.startAge,18,l.age)&&integer(g.progress,1,5)&&
        [g.delayed,g.requestedDelay].every(v=>v==null||v===true))&&
      (p==null||l.edu.stage==='univ'&&l.done.postgrad&&route(p.route)&&campus(p.target)&&campus(p.home)&&tiers.indexOf(p.target.tier)>=tiers.indexOf(p.home.tier));
  }
  G.CNAcademics={year,postgrad,beforeFinish,internships,research,report,valid};
})(typeof window!=='undefined'?window:globalThis);
