/* 高考 → 成绩 → 院校志愿 → 专业志愿 → 录取。各阶段分别保存，不在报到时再选专业。 */
(function(G){
  const tiers=[['985',640],['211',600],['一本',550],['二本',480],['三本',410],['专科',200]];
  const schoolTiers=l=>l.year===1978&&l.edu.admission?.restart?[['985',620],['211',590],['一本',565],['二本',540],['专科',515]]:
    l.year<1982?[['985',595],['211',555],['一本',525],['二本',500],['专科',458]]:
    l.year<1990?[['985',600],['211',560],['一本',520],['二本',465],['专科',395]]:
    l.year<1997?[...tiers.slice(0,4),['专科',325]]:tiers;
  const minimum=l=>schoolTiers(l).at(-1)[1];
  const suspended=l=>l.year>=1966&&l.year<=1976;
  const studentStage=l=>['hs','voc','training'].includes(l.edu.stage);
  function historical(l,{dec,opt}){
    if(l.year<1966&&l.age===15&&!l.done.zhongkao){
      return [dec(l,'zhongkao','初中快念完了','班主任发下两张报名表，一张升高中，另一张报技术学校。放学前只收一张。',[
        opt('报高中，准备升学','继续读书，知识 +4',()=>{
          Object.assign(l.edu,{stage:'hs',label:'高中',school:l.city+'某中学'});
          l.stats.know+=4;
          return '开学，教算术的老师换成了一个戴眼镜的年轻人。他在黑板上写了两个大字，“代数”。';
        },2),
        opt('报技校，跟师傅学手艺','开始实习，知识 +4，社交 +3',()=>{
          Object.assign(l.edu,{stage:'voc',label:'技校',school:l.city+'技工学校'});
          l.stats.know+=4;l.stats.social+=3;
          if(!l.hobbies.includes('机械维修'))l.hobbies.push('机械维修');
          return '第一天去实习，师傅让你把钳子按大小挂在墙上。收工前又发下一块布，叫你把油擦干净。';
        })
      ])];
    }
    if(suspended(l)&&l.age===15&&!l.done.zhongkao){
      return [dec(l,'zhongkao','讲台上还剩几本书','原先准备的升学考试先不考了。老师把几本旧教材留在讲台上，让想看的同学带回家。',[
        opt('把书带回去，跟同学一起学','保留学籍，知识 +6',()=>{
          Object.assign(l.edu,{stage:'hs',label:'中学在读'});
          l.stats.know+=6;
          return '你俩只领到一本书。你跟同桌商量好，一人带回家看一天。';
        },2),
        opt('跟师傅学手艺，先从认工具开始','学徒，社交 +4，知识 +3',()=>{
          Object.assign(l.edu,{stage:'training',label:'跟师傅学手艺',school:''});
          l.stats.social+=4;l.stats.know+=3;
          if(!l.hobbies.includes('机械维修'))l.hobbies.push('机械维修');
          return '师傅给了你一把旧锉刀。你磨了一下午，铁块总算能平平稳稳地立在桌上。';
        })
      ])];
    }
    if(suspended(l)&&l.age===18&&!l.done.further&&!l.job&&studentStage(l)){
      const role=l.rural?'生产队社员':'街道装订工';
      const trade=l.rural?'农机修理员':'车工学徒';
      const sign=(title,training,study)=>{
        const route=l.edu.stage;
        l.eduDone=l.flags.degree=route==='hs'?'高中':route==='voc'?'中职':'初中';
        l.edu.admission={phase:'done',route,interrupted:true,selfStudy:study};
        l.flags.gradAge=l.age;
        const kind=training?'skilled':'basic';
        G.CNCareer.hire(l,{title,kind,income:G.CNEconomy.startingPay(l,kind,training?1.12:.95)});
        if(study){l.stats.know+=7;l.stats.happy-=3;}
        else l.stats.social+=5;
        return '你做了'+title+'。'+(study?'回家吃过晚饭，你拿出课本。从前嫌老师留的题多，现在倒想再借几本来。':
          '第一回领到工钱，你拿着布票去扯了块布。老师傅帮你算好尺寸，剩下的布头还能做两只袖套。');
      };
      return [dec(l,'further','课本还留不留','这一年没有普通高考。'+(l.rural?'生产队要添人，农机站也有老师傅肯带徒弟。':'街道有活儿干，厂里也来招学徒。')+'家里腾柜子，问那摞课本还要不要。',[
        opt('留着课本，白天干活，晚上看书',role+'，知识 +7，心情 −3，以后考试能用上',()=>sign(role,false,true),2),
        opt('先跟着师傅，把手艺学好',trade+'，收入高一些，社交 +5',()=>sign(trade,true,false),2)
      ])];
    }
    if(l.year!==1977||l.age<18||l.age>30||l.done.winterExam||l.edu.funding||l.retired)return null;
    const previous=l.edu.admission;
    if(!previous?.interrupted&&!(l.age===18&&studentStage(l)))return null;
    const older=l.age>25||!!l.spouse;
    const personal=older?'你把这些年干过的活写了两页纸，拿去报名。过了几天，通知下来了，你也能考。':
      previous?.selfStudy?'老师说当年借你的教材不用急着还。你打开书，最上面还夹着那张没做完的卷子。':
      l.job?'下了班，你赶去看贴在墙上的招生简章。边上几个跟你一起干活的人，手上都沾着油。':'老师刚领回一摞报名表。班上好几个人留在教室里，商量去哪儿找旧试卷。';
    return [dec(l,'winterExam','冬天的考场','今年恢复高考了。'+personal,[
      opt('报上名，把晚上的时间腾出来','心情 −3，参加冬季高考，明年春天看结果'+(l.job?'，录取前保留工作':''),()=>{
        const exam=examScore(l);
        const preparation=(previous?.selfStudy?35:0)+(l.hobbies.includes('机械维修')?8:0);
        l.done.further=true;
        l.edu.admission={route:previous?.route||l.edu.stage,phase:'repeat',restart:true,compact:true,
          retryAge:l.age+1,...exam,score:Math.min(750,exam.score+preparation)};
        l.stats.happy-=3;
        return '冬天手冷，写一会儿字就得搓一搓。你把卷子翻过来，从头到尾又看了一遍。'+(l.job?'交完卷，第二天照旧上工。':'交完卷一出门，天已经黑了。');
      },4),
      opt(l.job?'不报了，接着上班':'不报考，先去工作',l.job?'保留工作和收入，心情 +3':'按目前的学历找工作',()=>{
        l.done.further=true;
        if(l.job){l.stats.happy+=3;return '你把报名表放回桌上。过了几天，去考试的同事托你帮着顶半天班。';}
        const a=l.edu.admission={route:previous?.route||l.edu.stage,phase:'done'};
        return goToWork(l,a);
      })
    ])];
  }
  function enterHighSchool(l){
    const know=l.stats.know,rich=l.wealth>.6;
    const seats=l.year<1988?.72:l.year<1999?.85:1;
    const publicAdmission=l.r.chance(Math.min(.96,(.35+know*.010)*seats));
    const privateAdmission=rich&&l.year>=1995&&l.r.chance(publicAdmission?.13:.7);
    if(!publicAdmission&&!privateAdmission){
      if(l.year<1990){
        Object.assign(l.edu,{stage:'voc',label:'技校',school:l.city+'技工学校'});
        return '高中没录上你。本地技工学校有名额，开学第一天，你领了一套蓝色工作服。';
      }
      l.edu.stage='voc';l.edu.label='中等职业学校';l.edu.school=l.city+'某职业学校';
      return '中考成绩没过普高线，你去了本地的中职。';
    }
    const selective=know>=38&&l.r.chance(Math.min(.78,.18+(know-38)*.022));
    const type=privateAdmission?'私立高中':selective?'重点高中':'普通高中';
    l.edu.stage='hs';l.edu.label=type;l.edu.school=(l.town?.county||l.city)+'某'+type;l.edu.highSchool={type,bonus:type==='重点高中'?.05:type==='私立高中'?.03:0};
    return '你收到了'+type+'的录取通知书。';
  }
  const admissionChance=(l,base)=>Math.min(.99,Math.max(0,base)+Math.max(0,Math.min(.05,l.edu.highSchool?.bonus||0)));
  function ensure(l){
    const stage=l.edu.stage;
    if(!l.edu.admission&&l.year>=1978&&l.age===18&&!l.done.further&&!l.job&&studentStage(l)){
      l.edu.admission={phase:'exam',route:stage};
    }
    return l.edu.admission;
  }
  // 市内有多个校区时，取游戏采用的常见办学城市。
  // 学校名称参考教育部全国高校名单；录取层次和专业方向由游戏模拟。
  const schools={
    北京:['北京大学','北京交通大学','北京工商大学','北京信息职业技术学院'],
    天津:['南开大学','天津医科大学','天津工业大学','天津医学高等专科学校'],
    石家庄:['','','河北师范大学','石家庄职业技术学院'],
    保定:['','华北电力大学（保定）','河北大学','保定职业技术学院'],
    太原:['','太原理工大学','山西大学','山西职业技术学院'],
    呼和浩特:['','内蒙古大学','内蒙古师范大学','内蒙古电子信息职业技术学院'],
    沈阳:['东北大学','辽宁大学','沈阳工业大学','辽宁省交通高等专科学校'],
    大连:['大连理工大学','大连海事大学','大连大学','大连职业技术学院'],
    长春:['吉林大学','东北师范大学','长春工业大学','长春职业技术学院'],
    延吉:['','延边大学','',''],
    哈尔滨:['哈尔滨工业大学','哈尔滨工程大学','黑龙江大学','黑龙江职业学院'],
    上海:['复旦大学','上海大学','上海理工大学','上海电子信息职业技术学院'],
    南京:['南京大学','南京师范大学','南京工业大学','江苏经贸职业技术学院'],
    苏州:['','苏州大学','苏州科技大学','苏州工业园区职业技术学院'],
    徐州:['','中国矿业大学','江苏师范大学','徐州工业职业技术学院'],
    杭州:['浙江大学','','杭州电子科技大学','浙江机电职业技术大学','浙江交通职业技术学院'],
    宁波:['','','宁波大学','宁波职业技术大学','宁波城市职业技术学院'],
    合肥:['中国科学技术大学','安徽大学','安徽建筑大学','安徽职业技术大学','安徽水利水电职业技术学院'],
    福州:['','福州大学','福建师范大学','福建船政交通职业学院'],
    厦门:['厦门大学','','集美大学','厦门城市职业学院'],
    南昌:['','南昌大学','江西师范大学','江西交通职业技术学院'],
    赣州:['','','江西理工大学','江西应用技术职业学院'],
    济南:['山东大学','','济南大学','山东商业职业技术学院'],
    青岛:['中国海洋大学','中国石油大学（华东）','青岛大学','青岛职业技术学院'],
    郑州:['','郑州大学','河南工业大学','郑州铁路职业技术学院'],
    武汉:['武汉大学','武汉理工大学','湖北工业大学','武汉船舶职业技术学院'],
    长沙:['湖南大学','湖南师范大学','长沙理工大学','长沙民政职业技术学院'],
    广州:['中山大学','暨南大学','广东工业大学','广东轻工职业技术大学','广州铁路职业技术学院'],
    深圳:['','','深圳大学','深圳城市职业学院'],
    南宁:['','广西大学','广西民族大学','广西交通职业技术学院'],
    海口:['','海南大学','海南师范大学','海南职业技术学院'],
    重庆:['重庆大学','西南大学','重庆工商大学','重庆工程职业技术学院'],
    成都:['四川大学','西南交通大学','成都大学','成都职业技术学院'],
    贵阳:['','贵州大学','贵州师范大学','贵州交通职业技术学院'],
    昆明:['','云南大学','昆明理工大学','云南交通职业技术学院'],
    拉萨:['','西藏大学','','西藏职业技术学院'],
    西安:['西安交通大学','西北大学','西安理工大学','陕西国防工业职业技术学院'],
    兰州:['兰州大学','','兰州理工大学','兰州职业技术学院'],
    西宁:['','青海大学','青海师范大学','青海交通职业技术学院'],
    银川:['','宁夏大学','北方民族大学','宁夏职业技术大学','宁夏工商职业技术学院'],
    乌鲁木齐:['','新疆大学','新疆师范大学','新疆交通职业技术学院']
  };
  function schoolFor(city,tier){
    const row=schools[city];if(!row)return '';
    if(tier==='985')return row[0];
    if(tier==='211')return row[1];
    if(tier==='专科')return row[4]||row[3];
    return row[2];
  }
  function examScore(l,retry=false,vocational=false){
    const roll=G.CNQueer.draw(l.seed,0x4558414d+l.age);
    const performance=roll<.075?'失常发挥':roll<.15?'超常发挥':'正常发挥';
    const know=l.stats.know;
    const growth=l.learningStart==null?0:Math.max(0,know-l.learningStart);
    const competition=l.year<1982?133:l.year<1990?92:l.year<1999?56:l.year<2007?20:0;
    const baseline=310+4.8*know+Math.min(36,growth*2.3)+(retry?28:0)-(vocational?35:0)-competition;
    const adjustment=performance==='正常发挥'?0:performance==='超常发挥'?80:-80;
    const median=baseline+adjustment;
    const raw=l.r.norm(median,24);
    const score=Math.round(Math.max(retry?200:80,Math.min(750,median+55,Math.max(median-55,raw))));
    return {performance,score};
  }
  function interests(l,majorId){
    const categories=[
      ['engineering',/自然观察|图鉴|观察册|路标|记录生长|编程|说明图|科学|水路绘图|代数|无线电/],
      ['technical',/小制作|维修|链条|手艺|零件|装置|实操|夜灯|电子装配/],
      ['design',/画画|连环画|音乐|小曲|设计|排灯|画稿|插画|人物速写|电脑排版|裁剪/],
      ['education',/读书|阅读|写作|故事|口述|旧书交换|小书|演讲|记下|课外书|试讲|教人认字/],
      ['business',/接单|打包|组织|包装|销售|市场|进货|账本|台账|招呼|外贸英语|店铺记账/]
    ];
    const experiences=l.choices.filter(c=>c.age<=17&&/^(interest|youthProject|schoolLife|workshopDoor|ruralSummer|ruralMarket|afterSchool_\w+|zhongkao|lifeScene\d+_\w+)$/.test(c.id))
      .map(c=>({label:c.label,weight:c.id==='youthProject'?3:2}));
    const own=l.actions?.filter(a=>a.id==='exploreInterest').at(-1);
    if(own)experiences.push({label:own.label,weight:4});
    for(const label of l.hobbies)experiences.push({label,weight:2});
    const ranked=(G.CNEras?.majors(l)||G.CN_DATA.majors).map(major=>{
      const pattern=major.pattern||categories.find(([id])=>id===major.id)?.[1];
      const evidence=experiences.filter(e=>pattern?.test(e.label));
      return {major,score:evidence.reduce((n,e)=>n+e.weight,0)+(major.pattern&&evidence.length?.25:0),reason:evidence.sort((a,b)=>b.weight-a.weight)[0]?.label};
    }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score);
    return majorId?ranked.find(item=>item.major.id===majorId):ranked[0];
  }
  function tutoring(l,{dec,opt}){
    if(suspended(l))return null;
    const junior=l.age>=13&&l.age<=14&&l.edu.stage==='jhs';
    if(!junior&&!(l.age>=16&&l.age<=17&&l.edu.stage==='hs'))return null;
    const id=junior?'juniorTutoring':'highTutoring';
    const minimum=junior?13:16;
    if(l.done[id]||l.age<minimum+(G.CNQueer.draw(l.seed,junior?0x54555401:0x54555402)<.45?1:0))return null;
    const level=l.stats.know<(junior?29:36)?0:l.stats.know<(junior?47:55)?1:2;
    if(G.CNQueer.draw(l.seed,junior?0x54555406:0x54555407)>[.9,.63,.39][level])return null;
    const scenes=junior?[
      ['第三回栽在同一道题上','数学老师把两张旧卷子摊在你面前。三道题连错的地方都一样。','放学留下来，跟老师从头算一遍','你把式子写在黑板上。老师只把第二行的负号圈了起来。这回你自己算到了底。'],
      ['同桌说你俩正好反过来','同桌看了看你的卷子。“你会做大题，怎么填空总丢分？”你指着他的最后一题笑了。','带两份试卷去找老师','老师给你俩各出了一道题。你刚要往下写，同桌把题干里那个“小于”指给你看。'],
      ['卷子背面还有一道题','数学老师在卷子背面多印了一道题，说有兴趣的放学来试试。你写了两种解法，答案差了一倍。','带着两种解法去办公室','你跟老师算到第二张草稿纸，才发现同一种情形算了两遍。']
    ]:[
      ['黑板擦了，第二步还没抄完','你抄了满满一本笔记，周测时却连第一步都没想起来。物理老师每周留一个晚自习答疑。','带上笔记去问老师','老师把笔记合上，让你说说小车到底往哪边跑。你比画了几下，忽然知道该画哪条线了。'],
      ['晚自习空出一节课','年级把周四最后一节改成了自习。隔壁有老师答疑，后排几个人准备凑一桌轮着讲题。','每周四去隔壁教室听答疑','你带着自己算不准的题去。后来老师刚把图画了一半，你就知道漏了哪个条件。'],
      ['压轴题谁来讲','老师把参考答案收了起来。“这题你用的办法比我短。下周上来给大伙儿讲讲？”','找老师一起备课，试讲一遍','你讲到一半，同学问了句“为什么”。你推了半块黑板才说清。第二天老师把那一段也印进了讲义。']
    ];
    const [title,text,ask,reply]=scenes[level];
    const cost=G.CNPrices.cost(l,junior?900:2400);
    const options=[
      opt(ask,'免费，知识 +8',()=>{l.stats.know+=8;return reply;},2),
      opt(junior?'约同桌放学后互相讲题':'找几个同学轮流出题','知识 +5，社交 +4',()=>{
        l.stats.know+=5;l.stats.social+=4;
        return junior?'同桌给你讲了半天，自己先绕晕了。你俩蹲在楼梯口又画了一遍图，终于得出一样的答案。':'你出的题没人做对。大家把你围在中间，一行行往上查，查出题目少了个条件。';
      },2),
      opt(junior?'周末想出去玩，先不加课':'这阵子想早点睡','心情 +4',()=>{
        l.stats.happy+=4;
        return junior?'周日你跟同学出去玩了一天。傍晚到家才想起来，明天该你做值日。':'你把卷子留在学校。早自习铃还没响，你就醒了。';
      })
    ];
    if(l.year>=1990&&G.CNSociety.parentsAlive(l)&&l.fam.estate.cash>=cost)options.unshift(opt(junior?'去上周末补习班':'报个周末冲刺班','家庭支出 '+cost.toLocaleString('zh-CN')+' 元，知识 +'+(junior?12:17)+'，心情 −10',()=>{
      l.fam.estate.cash-=cost;l.stats.know+=junior?12:17;l.stats.happy-=10;
      return junior?'周六早上还是得设闹钟。你跑到教室，发现班里好几个熟面孔，连座位都照着学校的排好了。':'连着八个周日都在限时做题。最后一次交卷，你还剩了七分钟，趴在桌上睡着了。';
    }));
    return dec(l,id,title,text,options);
  }
  function validCampus(c){
    return !!c&&['commute','dorm'].includes(c.lodging)&&
      (G.CN_DATA.provinces.some(p=>p.name===c.pref&&p.cities.includes(c.city))||
       !!G.CNEliteCampuses?.campuses.some(s=>s.pref===c.pref&&s.city===c.city&&s.school===c.school));
  }
  function annualDormFee(l,campus=l.edu.campus){
    if((l.edu.funding?l.born.y+l.edu.funding.startAge:l.year)<1989)return 0;
    if(campus?.lodging==='commute'&&G.CNEngine.sameHome(l))return 0;
    const city=campus?.city||l.city;
    // 匿名院校住宿档位参考公开收费样本，同一人生在同一校址的报价固定。
    const rates=city==='兰州'?[1200]:city==='赣州'?[800,1000]:[800,1000,1200];
    const cityKey=Array.from(city).reduce((key,c)=>Math.imul(key,31)+c.codePointAt(0),0);
    return G.CNPrices.cost(l,G.LifeEngine.R(l.seed^cityKey^0x444f524d).pick(rates));
  }
  const largeCampusCities=new Set('北京 天津 沈阳 大连 长春 哈尔滨 上海 南京 苏州 徐州 杭州 宁波 合肥 福州 厦门 南昌 济南 青岛 郑州 武汉 长沙 广州 深圳 南宁 重庆 成都 贵阳 昆明 西安 兰州 石家庄 太原 乌鲁木齐 呼和浩特'.split(' '));
  function campusOptions(l,tier){
    const places=G.CN_DATA.provinces.flatMap(p=>p.cities.map(city=>({pref:p.name,city})));
    const available=tier==='985'&&G.CNEliteCampuses?G.CNEliteCampuses.campuses.map(({school,city,pref})=>({school,city,pref})):
      places.filter(c=>schoolFor(c.city,tier)).map(c=>({...c,school:schoolFor(c.city,tier)}));
    const campuses=l.year<1985?available.filter(c=>!['深圳','宁波'].includes(c.city)):available;
    const local=campuses.filter(c=>c.pref===l.pref&&c.city===l.city);
    const provincial=campuses.filter(c=>c.pref===l.pref&&c.city!==l.city);
    const away=campuses.filter(c=>c.pref!==l.pref&&largeCampusCities.has(c.city));
    const r=G.LifeEngine.R(l.seed^0x63616d70);
    const nearby=local.length>1?r.pick(local):local[0];
    const list=[];
    if(nearby){
      // 部分校址有可行的通学线路；住得远的同城学生仍可以住校。
      if(G.CNEngine.sameHome(l)&&(!l.rural&&!l.town||G.CNQueer.draw(l.seed,271831)<.5)){
        list.push({...nearby,lodging:'commute'});
      }
      list.push({...nearby,lodging:'dorm'});
    }
    if(provincial.length)list.push({...r.pick(provincial),lodging:'dorm'});
    if(away.length)list.push({...r.pick(away),lodging:'dorm'});
    return list;
  }
  function moveToCampus(l,c){
    l.edu.campus={...c};
    if(c.lodging==='commute')return;
    const target={pref:c.pref,city:c.city,rural:false};
    if(!G.CNEconomy.sameLocation(l,target)){
      Object.assign(l,target);delete l.countySeat;delete l.town;
      l.trail.push({age:l.age,...target});
      for(const h of l.properties)if(h.use==='self')h.use='vacant';
      G.CNAssets.sync(l);
    }
    l.flags.livesWithParents=false;
    delete l.flags.livingWithChild;
    G.CNHousehold.leaveHome(l);
  }
  function arrival(l){
    if(l.year<1990)return l.edu.campus?.lodging==='commute'?
      '你把课程表抄在纸上，算好了每天从家里出门的时间。':
      '你提着铺盖去报到。宿舍门上贴着一页名单，找到名字才敢推门进去。';
    if(l.edu.campus?.lodging==='commute'){
      if(l.stats.social<35||l.queer?.out.family==='strained'||!G.CNSociety.parentsAlive(l))return '报到当天，你先试了从家到校门要多久。手续办完，回程又走了一遍，记下了两头的车站。';
      const who=l.fam.father.alive?(l.fam.mother.alive?'父母':'父亲'):'母亲';
      return '开学那天，'+who+'陪你试了上学的路。到家吃晚饭时，还问校门口下车后要走多久。';
    }
    if(l.stats.social<35||l.queer?.out.family==='strained')return '你自己提着行李去报到。领完钥匙，先上楼把床铺出来。';
    const parents=[l.fam.father,l.fam.mother].filter(p=>p.alive);
    return parents.length===2?'爸妈送你到宿舍楼下。临走前还回头问，屋里缺的那几样，是今天买还是以后再寄过来。':parents.length===1?`开学那天，${l.fam.father.alive?'父亲':'母亲'}陪你到宿舍放下行李。离开后又打电话，问刚才说好买的插线板有没有记上。`:'你拿着报到单找宿舍。铺完床去食堂，午饭窗口已经只剩两家还开着。';
  }
  function sitSchoolExam(l,log){
    if(l.year<1978)return;
    const winter=l.edu.admission;
    if(winter?.restart&&winter.phase==='repeat'&&l.age===winter.retryAge){
      winter.phase=winter.score>=minimum(l)?'major':'score';
      log(l,'school','开春，冬季高考出了成绩。按游戏里的满分 750 分折算，你考了 '+winter.score+' 分，'+winter.performance+'。'+(winter.phase==='score'?'这次没过录取线。':''),'neutral');
      if(l.year===1978&&l.log.at(-1)?.c==='school')l.log.at(-1).fromYear=1977;
      return;
    }
    if(l.age!==18||l.edu.stage!=='hs'||l.edu.admission||l.done.further)return;
    const exam=examScore(l);
    l.edu.admission={route:'hs',phase:exam.score>=minimum(l)?'major':'score',compact:true,...exam};
    l.done.further=true;
    log(l,'school','高考成绩公布。你考了 '+exam.score+' 分，'+exam.performance+'。',exam.performance==='失常发挥'?'neutral':'good');
  }
  function goToWork(l,a){
    a.phase='done';
    if(a.restart){
      delete a.restart;
      if(l.job)return '你把材料收好，回去接着做'+l.job.title+'。';
    }
    l.eduDone=a.route==='voc'||l.edu.stage==='voc'?'中职':a.route==='training'?(l.eduDone||'初中'):'高中';
    l.edu.stage='work';l.edu.label='寻找新的工作';l.flags.gradAge=l.age;
    if(l.year<1990)return '你把书还给学校，托老师打听附近哪家单位还招人。';
    return '这一轮先不读了。你把能写进简历的经历列出来，开始找工作。';
  }
  function decisions(l,{dec,opt}){
    const early=historical(l,{dec,opt});
    if(early)return early;
    const a=ensure(l);if(!a||a.phase==='done')return null;
    const levels=schoolTiers(l);
    const skillsExam=a.route==='voc'&&!a.restart&&!a.generalExam&&l.year>=1990;
    if(a.restart&&a.phase==='score'){
      const work=l.job?'保留现有工作':'开始找工作';
      return [dec(l,'winterResult','冬天没考上，夏天再试一次？','分数条在口袋里揣了几天，纸都揉软了。老师捎来口信，今年夏天还考，问你要不要把课本再借半年。',[
        opt('借半年课本，夏天再考','健康 −3，知识 +6，没考上也能'+work,()=>{
          l.stats.know+=6;l.stats.health-=3;
          const exam=examScore(l,true);
          Object.assign(a,exam,{summer:true});
          const result='这回天热，卷子垫在胳膊下头，写完才看见蹭了一手蓝墨水。成绩折合 '+a.score+' 分。';
          const line=minimum(l);
          if(a.score>=line){a.phase='major';return result+'这次过了线。';}
          goToWork(l,a);
          return result+'离录取线还差 '+(line-a.score)+' 分。你把课本还了回去。';
        },2),
        opt('不再考试了，有空自己读书','知识 +8，'+work,()=>{
          l.stats.know+=8;goToWork(l,a);
          return '你在看不懂的几道题边画了圈。下回见到老师，要请他再给讲一遍。';
        }),
        opt('把复习资料借给下一届考生','社交 +5，'+work,()=>{
          l.stats.social+=5;goToWork(l,a);
          return '书借出去了。过了几天，对方又跑来找你，问书页里夹着的准考证是不是还得留下。';
        })
      ])];
    }
    if(a.phase==='exam'&&['voc','training'].includes(a.route)){
      const vocational=skillsExam;
      return [dec(l,'further',vocational?'中职毕业，要考高职吗？':'现在找工作，还是再准备一次考试？',
        vocational?'实训作业已经交完。招聘会上有人来招学徒，今年的高职考试也还来得及报名。'
          :l.year<1990?'师傅说厂里还缺人。你去问了老师，想接着念书也来得及，借套课本，明年就能去考试。'
          :'前几年做过的活已经有几件能给人看。现在满 18 岁了，可以投简历，也可以用一年准备明年的升学考试。',[
          opt(vocational?'参加技能升学考核':'留一年准备升学考试',vocational?'考核成绩用于本局高职志愿':'明年参加考试，期间继续学习',l=>{
            if(!vocational){
              a.phase='repeat';a.retryAge=l.age+1;a.generalExam=true;
              if(l.year<1990)a.compact=true;
              return '你借了考试用的教材，把要复习的科目列在同一张纸上，打算明年报名。';
            }
            Object.assign(a,examScore(l,false,true));
            a.compact=true;a.phase=a.score>=minimum(l)?'major':'score';
            return '笔试和实操都考完了，总分 '+a.score+'。现在能按这个分数看高职志愿了。';
          },2),
          opt(vocational?'带作品去找工作':'凭手艺正式找工作','立即进入求职，保留实际完成的学历',l=>{
            a.phase='done';l.eduDone=a.route==='voc'?'中职':(l.eduDone||'初中');l.edu.stage='work';l.edu.label='寻找新的工作';
            l.flags.gradAge=l.age;l.flags.jobType='skilled';
            if(l.year<1990)return '师傅把你带到厂里。人事科登记了你的名字，又问你会用哪几台机器。';
            return '你把这几年做过的活整理成一份介绍，开始和用人单位谈岗位。';
          },2)
        ])];
    }
    if(a.phase==='exam')return [dec(l,'further','六月，走进高考考场','准考证还在透明袋里。你到考点等开门，老师问起，才想起来再检查一遍自己的考场号。',[
      opt('参加高考','考完后查询成绩',l=>{Object.assign(a,examScore(l));a.phase='score';l.income=0;return `成绩公布了，你考了 ${a.score} 分，${a.performance}。${a.score>=minimum(l)?'接下来要认真看招生计划，选择院校和专业。':'你没有达到专科投档线，可以选择复读或先学一门技能。'}`;},4),
      opt('先学技能，准备就业','结束这一阶段的在校生活',l=>{a.phase='done';l.eduDone=l.edu.stage==='voc'?'中职':'高中';l.edu.stage='work';l.flags.gradAge=18;l.flags.jobType='skilled';return '你决定把一门手艺学扎实，再去寻找工作。';})])];
    const repeat=()=>opt('复读一年，明年再考','这次不报学校。再读一年，只能复读一次',()=>{
      a.phase='repeat';a.retryAge=l.age+1;l.edu.stage=skillsExam?'voc':'hs';l.edu.label='复读';
      l.done.examRetry=true;delete a.wish;delete a.line;delete a.chooseCampus;
      return '你把志愿表收了起来，去学校报了复读班。明年得重新考，分数也要重新算。';
    },.45);
    const canRepeat=!l.done.examRetry&&!a.retryAge&&!a.restart&&!l.job;
    if(a.phase==='score'&&a.score<minimum(l)&&l.done.examRetry){
      return [dec(l,'examRetryEnd','复读这一年','成绩单拿到了，这回还是没过线。老师带了一张招工表来，让你看看有没有合适的。',[
        opt('跟老师问问招工的事','开始找工作',()=>goToWork(l,a))
      ])];
    }
    if(a.phase==='score'&&a.score<minimum(l))return [dec(l,'examRetry','分数没到专科线','今年的分数没到专科投档线。接下来可以花一年复读，也可以先学项技能，开始找工作。',[
      opt('复读一年','明年重新参加高考',l=>{a.phase='repeat';a.retryAge=l.age+1;l.edu.stage=skillsExam?'voc':'hs';return '你找了复读要用的资料，办完报名手续。明年这个时候再查一次分。';}),
      opt('学习技能，开始找工作','进入招聘市场',l=>{a.phase='done';l.eduDone=a.route==='voc'?'中职':a.route==='training'?(l.eduDone||'初中'):'高中';l.edu.stage='work';l.flags.gradAge=l.age;return '你开始学习技能，也留意起招聘信息。';},3)])];
    if(a.phase==='repeat'){if(l.age<a.retryAge)return null;return [dec(l,'examAgain_'+l.age,a.generalExam||a.route==='training'?'走进准备了一年的考场':skillsExam?'再次参加技能升学考核':'又一次走进考场','最后一套卷子已经做完。临出门前，你把证件和笔都检查了一遍。',[
      opt('认真答完每一道题','查询这一次的成绩',l=>{Object.assign(a,examScore(l,true,skillsExam));a.phase=a.compact&&a.score>=minimum(l)?'major':'score';return `这一次，你考了 ${a.score} 分，${a.performance}。`+(a.score>=minimum(l)?'招生计划已经公布，可以开始填志愿了。':'这回还差 '+(minimum(l)-a.score)+' 分。');})])];}
    if(a.phase==='score')return [dec(l,l.done.collegeChoices?'collegeChoicesAgain':'collegeChoices','填报院校志愿',`${skillsExam?'技能升学考核':'升学考试'} ${a.score} 分。你把想去的地方圈出来，核对招生名额和录取线。`,levels.filter(t=>(!skillsExam||t[0]==='专科')&&a.score>=t[1]-35).map(([tier,line])=>opt(`${tier}院校`,a.score>=line?'分数较有把握':'冲一冲，有落档的可能',l=>{a.wish=tier;a.line=line;a.chooseCampus=true;a.phase='major';return `你在志愿表上填下了${tier}层次的院校，接下来选择想学的专业。`;},a.score>=line?3:1)).concat(opt('不填志愿，先去打工','结束在校学习，开始找工作',()=>goToWork(l,a))).concat(canRepeat?[repeat()]:[]))];
    if(a.phase==='major'){
      const lean=interests(l);
      const interestText=lean?`想起「${lean.reason}」时，你发现自己还想接着学下去，可以看看${lean.major.name}的课程。`:'你对照了课程和常见的实习，看哪个方向想学得久一点。';
      const text=a.compact?'这次考了 '+a.score+' 分。'+interestText:interestText;
      const majors=G.CNEras?.majors(l)||G.CN_DATA.majors;
      const options=majors.map(m=>opt(m.name,m.skill+(lean?.major.id===m.id?' · 你目前更感兴趣':''),l=>{
        l.flags.major=m.id;l.edu.major=m.name;a.phase='result';
        return '你填下了'+m.name+'方向。'+(a.chooseCampus||a.compact?'接下来核对学校和校区。':'接下来等候录取消息。');
      },lean?.major.id===m.id?4:1));
      if(a.compact)options.push(opt(l.job?'不填志愿，留在原单位':'今年不填志愿，先去工作',l.job?'保留现有工作和收入':'带着已完成的学历找工作',()=>goToWork(l,a)));
      if(a.compact&&canRepeat)options.push(repeat());
      return [dec(l,l.done.major?'majorAgain':'major','选一个想读的专业',text,options)];
    }
    if(a.phase==='result'){
      const admit=(l,c,wish=a.wish,line=a.line)=>{
        a.wish=wish;a.line=line;
        const admitted=l.r.chance(admissionChance(l,a.score>=a.line?.94:Math.max(0,.28-(a.line-a.score)*.007)));
        const index=levels.findIndex(t=>t[0]===a.wish);
        const selected=c||campusOptions(l,a.wish)[0];
        let campus=selected,tier=a.wish;
        if(!admitted&&a.wish!=='专科'){
          campus=null;
          for(const [lower,line] of levels.slice(index+1)){
            if(a.score<line)continue;
            const local=selected&&schoolFor(selected.city,lower);
            const choice=local&&local!==selected.school?{...selected,school:local}:campusOptions(l,lower).find(alt=>alt.school!==selected?.school);
            if(choice){campus=choice;tier=lower;break;}
          }
        }
        if(!campus)return '这一轮没有投上。'+goToWork(l,a);
        if(a.restart){
          l.job=null;l.income=0;l.flags.flexible=false;
          const employment=G.CNCareer.normalize(l);
          employment.search=null;
          delete employment.searchStopped;
          delete employment.parentCheck;
        }
        moveToCampus(l,campus);
        l.edu.tier=tier;l.edu.school=campus?.school||schoolFor(l.city,tier);
        l.edu.funding={startAge:l.age,yearsWorked:0};
        l.edu.stage=tier==='专科'?'college':'univ';l.edu.label=tier==='专科'?'专科在读':'本科在读';
        l.flags.degree=tier==='专科'?'大专':'本科';l.flags.gradAge=l.age+(tier==='专科'?3:4);a.phase='done';
        const result=tier!==a.wish?'第一志愿没有投上，你通过后续志愿被录取':'录取结果已公布';
        const start=a.restart?(a.summer?'入秋':'开春')+'，你拿着通知书去办入学手续。'+(l.jobHist.length?'原来的工作已经交接好了。':''):arrival(l);
        return result+'，'+l.edu.school+'，'+l.edu.major+'。'+start;
      };
      if(a.compact){
        const choices=levels.filter(([tier,line])=>(!skillsExam||tier==='专科')&&a.score>=line-(tier==='专科'?0:35)).slice(0,3);
        const schoolsShown=new Set();
        const options=choices.flatMap(([tier,line])=>campusOptions(l,tier).flatMap(c=>{
          const identity=[c.pref,c.city,c.school,c.lodging].join('|');
          if(schoolsShown.has(identity))return [];
          schoolsShown.add(identity);
          const area=c.city===l.city&&c.pref===l.pref?'本地':c.pref===l.pref?'省内':'外省';
          const lodging=c.lodging==='commute'?'通学':'住宿';
          const fee=annualDormFee(l,c);
          return [opt(area+' · '+c.school+' · '+c.city+' · '+tier+' · '+lodging,
            (a.score>=line?'分数较有把握':'可以冲一冲')+'，'+(fee?'每学年住宿费 '+fee.toLocaleString('zh-CN')+' 元':'免校内住宿费'),()=>admit(l,c,tier,line),a.score>=line?3:1)];
        }));
        options.push(opt(l.job?'不提交，回原单位上班':'先不提交志愿，去找工作',l.job?'保留现有工作和收入':'开始求职',()=>goToWork(l,a),.5));
        return [dec(l,'admission','选学校，查录取','成绩单上是 '+a.score+' 分，专业填了'+l.edu.major+'。你可以先选一所学校。第一志愿没录上，系统会接着查后面的志愿。',options)];
      }
      if(!a.chooseCampus)return [dec(l,'admission','录取结果公布','录取查询开始了。你从透明袋里抽出准考证，把号码照着输到查询页。',[
        opt('查看录取结果','',l=>admit(l,null))])];
      const options=campusOptions(l,a.wish).map(c=>{
        const local=c.pref===l.pref&&c.city===l.city;
        const area=local?'本地':c.pref===l.pref?'省内':'外省';
        const commute=c.lodging==='commute';
        return opt(area+' · '+c.school+' · '+c.city+' · '+(commute?'通学':'住宿'),
          commute?'继续住家里，校内住宿费 0 元':'在'+c.city+'住校，住宿费每学年 '+annualDormFee(l,c).toLocaleString('zh-CN')+' 元',l=>admit(l,c));
      });
      return [dec(l,'admission','核对院校所在地，提交志愿','你想报'+a.wish+'层次的院校，专业是'+l.edu.major+'。同一所学校如果既能通学也能住宿，会列成两个选项。第一志愿没录上，再查下面的志愿。',options)];
    }
    return null;
  }
  function finishDegree(l,log){
    const study=l.edu.funding;
    const roll=study.yearsWorked?G.CNQueer.draw(l.seed,0x5343484c+study.startAge):1;
    if(!study.delayed&&roll<.05){
      study.outcome='unfinished';
      l.eduDone=l.edu.stage==='grad'?'本科':l.edu.admission?.route==='voc'?'中职':l.edu.admission?.route==='training'?'初中':'高中';
      l.flags.degree=l.eduDone;l.edu.stage='work';l.edu.label='肄业，寻找工作';
      log(l,'school','这几年上班占去不少时间，必修课和实习没补齐。你办了离校手续，'+l.edu.school+'的这段学业没能毕业。','bad');
      return;
    }
    if(!study.delayed&&!l.edu.graduate?.delayed&&roll<.20){
      study.delayed=true;l.flags.gradAge++;
      log(l,'school','工作占了上课和实习的时间。学校说毕业条件还差几项，得再留一学年补上。','neutral');
      return;
    }
    study.outcome='completed';
    if(l.edu.graduate)l.edu.graduate.progress=5;
    l.eduDone=l.flags.degree||l.eduDone;
    const plan=l.year<1990?'系里让大伙儿别急着走，等毕业分配的消息。':'毕业后先留在'+l.city+'看当地岗位。';
    log(l,'school','你完成了'+l.edu.school+'的学业，取得'+l.eduDone+'学历。'+plan,'good');
  }
  G.CNEducation={decisions,arrival,enterHighSchool,admissionChance,validCampus,annualDormFee,examScore,interests,moveToCampus,campusOptions,finishDegree,tutoring,sitSchoolExam};
})(typeof window!=='undefined'?window:globalThis);
