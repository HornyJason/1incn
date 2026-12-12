/* 本科成绩、优质实习、升研和论文进度。 */
(function(G){
  const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  const draw=(l,key)=>G.CNQueer.draw(l.seed,key);
  const majors=l=>G.CNEras?.majors(l)||G.CN_DATA.majors;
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
      log(l,'school','这学年的平均成绩是 '+record.score+' 分，累计均分 '+average(l)+' 分。'+(fit(l)>=7?'有几门正好是你想学的，交完作业以后，你还去找了老师推荐的资料。':''),record.score>=85?'good':'neutral');
    }
  }
  function average(l){
    const a=l.edu.academic;
    return a?.years?Math.round(a.total/a.years):grade(l);
  }
  function recommendation(l){
    if(l.year<1985)return false;
    const score=average(l);
    return score>=82&&draw(l,0x5245434d)<.09+(score-82)*.035;
  }
  function report(l){
    const record=l.edu.academic;
    const postgraduate=l.edu.graduate;
    if(postgraduate&&l.edu.stage==='grad')return '论文进度 '+Math.min(postgraduate.progress*20,100)+'%';
    if(record?.years&&stages.includes(l.edu.stage))return '累计均分 '+average(l)+' 分'+(fit(l)>=7?' · 专业和兴趣相符':'');
    return '';
  }
  function internships(l,{dec,opt}){
    const studyYear=l.age-fundingStart(l),major=majors(l).find(m=>m.id===l.flags.major);
    if(!stages.includes(l.edu.stage)||!major||!l.edu.campus||studyYear<2||l.age>=(l.flags.gradAge||22)||
      l.done.academicInternship||l.flags.internship?.strong)return null;
    const score=average(l),odds=clamp((score-66)*.017+fit(l)*.028,.03,.90);
    if(score<69||draw(l,0x494e544e+l.age)>=odds)return null;
    const {city,pref}=l.edu.campus;
    const earlier=l.year<1990;
    const pay=earlier?Math.round(G.CNEconomy.profile(l).wage/240)*10:['engineering','mechanical'].includes(major.id)?7200:5400;
    const title=major.internship||'专业方向实习';
    const description=earlier?'系里给了两个去'+city+'做'+title+'的名额。老师把你上回的作业带过去，对方肯接收，问你暑假能不能留两个月。':
      '你同意老师把作业给合作单位看。对方回了消息，问你暑假是不是还在'+city+'。岗位是'+title+'，时间是两个月，有位带教会跟你做同一项工作。';
    const benefit=earlier?'实习补贴 '+G.CNEngine.money(pay)+'，分配工作时定级更高':'报酬 '+G.CNEngine.money(pay)+'，求职时可凭作品应聘';
    return [dec(l,'academicInternship','课程老师问你暑假想不想去实习',
      description,[
        opt('留下来做这份实习',benefit+'，知识 +5，社交 +3',()=>{
          l.savings+=pay;
          if(l.finances?.year===l.year){l.finances.internshipPay=(l.finances.internshipPay||0)+pay;l.finances.balance+=pay;}
          l.stats.know+=5;l.stats.social+=3;
          l.flags.internship={age:l.age,title,field:major.id,city,pref,strong:true};
          if(earlier)return '最后一天，带你的师傅把鉴定表交给你。表上盖着红章，背面还写了你这两个月单独做过的活。你领了 '+G.CNEngine.money(pay)+' 补贴。';
          return '交接前，带教和你把可以对外展示的成果挑出来，留了个号码，让你求职时发给招聘的人。你拿到了 '+G.CNEngine.money(pay)+'。';
        },3),
        opt('这个暑假按原计划过','不接实习，心情 +3',()=>{l.stats.happy+=3;return '你告诉老师暑假已经排好了。对方没再等你回复，把名额给了另一位同学。';})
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
    const odds=clamp(.57+base+prep-(isHome?0:.13+.09*Math.max(0,jump-1))-(l.year<1990?.19:0),.12,.94);
    const pass=draw(l,0x47524131)<odds;
    const fallback=!isHome&&route==='exam'&&!pass&&draw(l,0x47524132)<clamp(.42+base,.08,.85);
    const title=route==='exam'?'查考研拟录取名单':'学校回了推免申请';
    const message=l.year<2012?'复试过后，系里贴出了名单。':
      route==='exam'?'复试考完后，研招系统的拟录取一栏终于可以点开了。':'复试结束，推免系统发来新通知。你点进去看是不是待录取。';
    return [dec(l,'graduateResult_'+l.age,title,message+'志愿是'+target.school+'。',[
        opt('查看结果','查询拟录取情况',()=>{
          delete l.edu.graduateApplication;
          if(pass)return enroll(l,target,route);
          if(fallback)return '你没进'+target.school+'的名单。本校还有缺额，你通过了本校的调剂复试。'+enroll(l,home,route);
          l.stats.happy-=4;
          return '你没有收到'+target.school+'的录取通知。'+(isHome||route==='recommend'?'':'本校的调剂也没录取你。')+
            (l.year<1990?'你回系里问过，毕业分配还赶得上。':'这段时间先把简历发出去。');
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
    options.push(opt('考研 · '+home.school,'报考本校，仍需通过初试和复试',()=>apply('exam',home),2));
    if(l.year<1990){
      options.push(opt('登记参加毕业分配','去系里填工作志愿',()=> '你把毕业照装进信封寄回家。分配表放在桌上，明天得去系里问问都有哪些接收单位。',5));
      return [dec(l,'postgrad','毕业前还有一次考试','本科累计均分 '+average(l)+' 分。'+
        (qualified?'老师通知你，系里愿意推荐你读研。':'老师问你打算跟着同学一起参加研究生考试，还是等毕业分配。'),options)];
    }
    options.push(opt('参加毕业招聘','到学校所在城市看岗位',()=> '毕业照发给家人以后，你把实习和课程作品整理进了简历。',4));
    return [dec(l,'postgrad','简历和考研资料，都摆在桌上','本科累计均分 '+average(l)+' 分。'+
      (qualified?'学院刚贴了推免名单，你的名字在上面。各校的复试还得单独过。':'推免名单上没有你。想继续读，可以报名参加统考。'),options)];
  }

  // 这些情节可发生在任意学校，与学校专属故事分开触发。
  const projects=[
    [1,'data','照旧报告跑了六回，图还是长得不一样','下次组会要看结果。你照着旧报告又跑了一回，差的还是那几个点。已经毕业的师兄回了消息，说只记得当时也是这么跑的。',
      [['延期两周，按原始记录重做',2,1,0,'第三天的原始记录找回来以后，你发现筛选条件写反了。组会那一页没能按时做完，修好的数据倒是对上了。'],
       ['保留两组结果，请导师一起查',2,0,0,'你把两版图都贴到同一页上。导师问了以前做过的人，有人从备份里翻出了当时的参数。'],
       ['先把旧图交掉，自己歇一天',0,0,2,'你先把旧图交了。组会上导师追问这张的参数，你下去又得翻旧硬盘。']]],
    [1,'errands','周末又轮到你接站','导师发来车次，问周末能不能去接人。这个月已经接了两次，这回的时间正撞上你好不容易约好的访谈。',
      [['回一句我有访谈，请组里轮值',2,0,0,'群里等了一会儿才有人回，也说那天有安排。你们把之后几次接站排到不同人头上，这回访谈不用改。'],
       ['接下来，晚上补上自己的进度',1,2,0,'接站送完人，已经是晚上。受访者只剩二十分钟，你先问了本来排在后面的几件事。'],
       ['请师姐帮你换一班',2,1,0,'师姐替你去接，你答应下周帮她补一次。访谈没改时间，下个周六又要起早跑一趟车站。']]],
    [1,'topic','周五交开题表，数据却拿不到了','原先答应给数据的机构改了口。周五就得交开题表，导师手头另有一份材料，只是那方向你没做过。',
      [['把原题缩小，改用能拿到的材料',2,1,0,'你把原题收窄到手头能核实的两件事。开题会上有人追问材料从哪来，你终于能逐项答上来。'],
       ['接现成的题目，请同组带一遍',2,1,0,'同组的人把第一批资料和容易看错的地方标给你。你跟着读了几天，把来源也填进了开题表。'],
       ['先递原方案，等数据方回信',0,0,1,'原方案照样交上去了。负责材料的人还是没松口，你没赶上这批开题。']]],
    [1,'money','补助两个月没到账','师弟发消息问你的补助到了没有。你打开账户，里面只够吃这一周的饭。兼职群里刚好有人问今晚谁能上班。',
      [['找秘书问时间，同时申请周转补助',2,0,0,'秘书查到少了一张表，也帮你问了临时补助。钱打过来，你先充了饭卡，访谈没改时间。'],
       ['接两个月晚班，把房租和饭钱补齐',0,2,0,'晚班做了两个月，拿到 3,600 元。有几次访谈改期以后，受访者一直没再约到一起。',3600],
       ['先砍掉开销，留时间把手头写完',2,1,-1,'你推掉了几顿饭，每天买最便宜的吃。初稿赶上期限交了，组里的朋友已经好一阵没碰见你。']]],
    [2,'author','投出去前，你发现自己排到了第二','提纲和主要几张图都是你做的。投稿前传来的那版封面上，你的位置却变了，第一位是后来加进来的同门。',
      [['带上初稿和记录，请导师一起核对',2,3,-6,'你把初稿和每张图的修改记录都带去了。当晚三个人重新定了署名，赶在截止前投了出去。'],
       ['先按这个顺序投，赶上毕业送审',2,1,-9,'稿件投了出去，你还是第二作者。你把原图另存了一份，以后面试要讲起这篇文章，还能翻出来。'],
       ['暂停投稿，另写一篇只用自己的结果',1,4,-7,'导师同意先不投。你把合做的部分从稿里删掉，得在剩下一个学期里补一组数据。']]],
    [2,'advisor','论文没做完，导师要调走了','导师在组会上说要去别的单位。原来的场地只能用到暑假，院里请你尽早答复，后面打算在哪里做论文。',
      [['留在学校，找愿意接手的老师',2,1,0,'校内有位老师肯接手，但只带他熟悉的部分。你跟他重定了提纲，之后手续也能在学校办。'],
       ['跟着原团队，重新商量设备和通勤',2,2,0,'原导师答应继续带你。每周多出两趟车，设备还是熟悉的那套，做到一半的实验没停。'],
       ['先留在原来的地方等正式安排',0,0,1,'几天后旧门禁停了，接续手续也没人交。还有几份资料留在里面，你暂时拿不到。']]],
    [2,'offer','两个通知都催你同一周去','实习单位让你下月到岗。学院也发了通知，预答辩和交修改稿都排在入职那一周。',
      [['和人事谈晚一个月到岗',2,1,0,'人事给你留了下一批。正式入职前多出的这几周，你用来改完论文，按时提交了修改稿。'],
       ['先入职培训，论文下一批答辩',0,1,0,'你先去培训，按实习领了 4,800 元。等毕业还能拿培训作品再应聘，答辩则改到下一批。',4800,true],
       ['放弃转正，把最后一稿写完',2,0,-2,'你告诉带教，这次不能转正了。交完论文以后，你又打开了招聘网站，重新投简历。']]],
    [2,'review','盲审回来，剩一个月补分析','评审意见里有一条说现有数据撑不起最后那句结论，要再补分析。离下一轮送审只剩一个多月。',
      [['缩小结论，补分析再送审',2,2,0,'你改了摘要里那句结论，补了几组分析。写说明时，几组数字终于能放到同一张表里。'],
       ['约导师逐条读评审，再定修改范围',2,1,0,'你和导师把非改不可的两条先挑出来。重交时，你在说明上标清了对应的页码。'],
       ['申请延到下一批，先把生活缓一缓',1,0,2,'学院同意下次再送审。这轮不用连夜赶，住处却得再续一段。',0,true]]]
  ];
  function research(l,{dec,opt}){
    const g=l.edu.graduate;
    if(l.edu.stage!=='grad'||!g)return null;
    const year=l.age-g.startAge;
    if(year<1||year>2)return null;
    const options=projects.filter(p=>p[0]===year&&(l.year>=1995||!['offer','money','data'].includes(p[1])));
    const [,key,title,text,choices]=options[Math.floor(draw(l,0x54485300+year)*options.length)];
    const id='graduateStory_'+key;
    if(l.done[id])return null;
    return [dec(l,id,title,text,choices.map(([label,progress,strain,mood,after,pay,delay])=>{
      const next=Math.min(5,g.progress+progress),progressText='论文进度 '+g.progress*20+'%'+(next>g.progress?' → '+next*20+'%':'（持平）');
      const hint=[progressText,strain?'健康 −'+(strain*2):'',mood?'心情 '+(mood>0?'+':'−')+Math.abs(mood):'',
        pay?'补贴 '+G.CNEngine.money(pay):'',delay?'毕业推迟一年':''].filter(Boolean).join('，');
      return opt(label,hint,()=>{
        g.progress=next;
        l.stats.health-=strain*2;l.stats.happy+=mood;
        if(pay){l.savings+=pay;if(l.finances?.year===l.year){l.finances.internshipPay=(l.finances.internshipPay||0)+pay;l.finances.balance+=pay;}}
        if(key==='offer'&&pay&&!l.flags.internship?.strong){
          const major=majors(l).find(m=>m.id===l.flags.major);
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
