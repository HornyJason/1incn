/* 高考 → 成绩 → 院校志愿 → 专业志愿 → 录取。各阶段分别保存，不在报到时再选专业。 */
(function(G){
  const tiers=[['985',640],['211',600],['一本',550],['二本',480],['三本',410],['专科',200]];
  function enterHighSchool(l){
    const know=l.stats.know,rich=l.wealth>.6;
    const publicAdmission=l.r.chance(Math.min(.96,.35+know*.010));
    const privateAdmission=rich&&l.r.chance(publicAdmission?.13:.7);
    if(!publicAdmission&&!privateAdmission){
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
    if(!l.edu.admission&&l.age===18&&!l.done.further&&!l.job&&['hs','voc','training'].includes(stage)){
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
    const baseline=310+4.8*know+Math.min(36,growth*2.3)+(retry?28:0)-(vocational?35:0);
    const adjustment=performance==='正常发挥'?0:performance==='超常发挥'?80:-80;
    const median=baseline+adjustment;
    const raw=l.r.norm(median,24);
    const score=Math.round(Math.max(retry?200:80,Math.min(750,median+55,Math.max(median-55,raw))));
    return {performance,score};
  }
  function interests(l,majorId){
    const categories=[
      ['engineering',/自然观察|图鉴|观察册|路标|记录生长|编程|说明图|科学|水路绘图/],
      ['technical',/小制作|维修|链条|手艺|零件|装置|实操|夜灯/],
      ['design',/画画|连环画|音乐|小曲|设计|排灯|画稿|插画/],
      ['education',/读书|阅读|写作|故事|口述|旧书交换|小书|演讲|记下|课外书|试讲/],
      ['business',/接单|打包|组织|包装|销售|市场|账本|台账|招呼/]
    ];
    const experiences=l.choices.filter(c=>c.age<=17&&/^(interest|youthProject|schoolLife|workshopDoor|ruralSummer|ruralMarket|afterSchool_\w+|zhongkao|lifeScene\d+_\w+)$/.test(c.id))
      .map(c=>({label:c.label,weight:c.id==='youthProject'?3:2}));
    const own=l.actions?.filter(a=>a.id==='exploreInterest').at(-1);
    if(own)experiences.push({label:own.label,weight:4});
    for(const label of l.hobbies)experiences.push({label,weight:2});
    const ranked=G.CN_DATA.majors.map(major=>{
      const pattern=major.pattern||categories.find(([id])=>id===major.id)?.[1];
      const evidence=experiences.filter(e=>pattern?.test(e.label));
      return {major,score:evidence.reduce((n,e)=>n+e.weight,0)+(major.pattern&&evidence.length?.25:0),reason:evidence.sort((a,b)=>b.weight-a.weight)[0]?.label};
    }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score);
    return majorId?ranked.find(item=>item.major.id===majorId):ranked[0];
  }
  function tutoring(l,{dec,opt}){
    const junior=l.age>=13&&l.age<=14&&l.edu.stage==='jhs';
    if(!junior&&!(l.age>=16&&l.age<=17&&l.edu.stage==='hs'))return null;
    const id=junior?'juniorTutoring':'highTutoring';
    const minimum=junior?13:16;
    if(l.done[id]||l.age<minimum+(G.CNQueer.draw(l.seed,junior?0x54555401:0x54555402)<.45?1:0))return null;
    const cost=junior?900:2400,options=[
      opt('参加校内答疑和补习','免费，知识 +3',()=>{l.stats.know+=8;return '每周有一节免费答疑。你带去一道错题，拿着批过的草稿回家。下次做到同类的题，第一步不用再蒙。';},2),
      opt('和同学组学习小组','知识 +2，社交提升',()=>{l.stats.know+=5;l.stats.social+=4;return '小组里每个人讲一道题。轮到你，有同学追问中间怎么跳过去的，你回去把那一步重新算了一遍。';},2),
      opt('这段时间留给休息和兴趣','心情 +4',()=>{l.stats.happy+=4;return '你没在周末再排课。睡够了，再回学校听课时也没那么困。';})
    ];
    if(G.CNSociety.parentsAlive(l)&&l.fam.estate.cash>=cost)options.unshift(opt('去上周末补习班','家庭支出 '+cost.toLocaleString('zh-CN')+' 元，知识 +'+(junior?12:17)+'，心情 −10',()=>{
      l.fam.estate.cash-=cost;l.stats.know+=junior?12:17;l.stats.happy-=10;
      return '周六早上还是得设闹钟。第一周老师讲了那道作业里老扣分的题，下午原先约好的活动只好改天。';
    }));
    return dec(l,id,junior?'初中的题开始跟不上了':'除了上课，还想怎么准备？',
      '最近几次作业，有几道题总做不对。老师课后留时间答疑，同学也在组小组。要是周末报班，得先看家里能不能出这笔钱。',options);
  }
  function validCampus(c){
    return !!c&&['commute','dorm'].includes(c.lodging)&&
      (G.CN_DATA.provinces.some(p=>p.name===c.pref&&p.cities.includes(c.city))||
       !!G.CNEliteCampuses?.campuses.some(s=>s.pref===c.pref&&s.city===c.city&&s.school===c.school));
  }
  function annualDormFee(l,campus=l.edu.campus){
    if(campus?.lodging==='commute'&&G.CNEngine.sameHome(l))return 0;
    const city=campus?.city||l.city;
    // 匿名院校住宿档位参考公开收费样本，同一人生在同一校址的报价固定。
    const rates=city==='兰州'?[1200]:city==='赣州'?[800,1000]:[800,1000,1200];
    const cityKey=Array.from(city).reduce((key,c)=>Math.imul(key,31)+c.codePointAt(0),0);
    return G.LifeEngine.R(l.seed^cityKey^0x444f524d).pick(rates);
  }
  const largeCampusCities=new Set('北京 天津 沈阳 大连 长春 哈尔滨 上海 南京 苏州 徐州 杭州 宁波 合肥 福州 厦门 南昌 济南 青岛 郑州 武汉 长沙 广州 深圳 南宁 重庆 成都 贵阳 昆明 西安 兰州 石家庄 太原 乌鲁木齐 呼和浩特'.split(' '));
  function campusOptions(l,tier){
    const places=G.CN_DATA.provinces.flatMap(p=>p.cities.map(city=>({pref:p.name,city})));
    const available=tier==='985'&&G.CNEliteCampuses?G.CNEliteCampuses.campuses.map(({school,city,pref})=>({school,city,pref})):
      places.filter(c=>schoolFor(c.city,tier)).map(c=>({...c,school:schoolFor(c.city,tier)}));
    const local=available.filter(c=>c.pref===l.pref&&c.city===l.city);
    const provincial=available.filter(c=>c.pref===l.pref&&c.city!==l.city);
    const away=available.filter(c=>c.pref!==l.pref&&largeCampusCities.has(c.city));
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
    if(l.age!==18||l.edu.stage!=='hs'||l.edu.admission||l.done.further)return;
    const exam=examScore(l);
    l.edu.admission={route:'hs',phase:exam.score>=200?'major':'score',compact:true,...exam};
    l.done.further=true;
    log(l,'school','高考成绩公布。你考了 '+exam.score+' 分，'+exam.performance+'。',exam.performance==='失常发挥'?'neutral':'good');
  }
  function goToWork(l,a){
    a.phase='done';
    l.eduDone=a.route==='voc'||l.edu.stage==='voc'?'中职':a.route==='training'?(l.eduDone||'初中'):'高中';
    l.edu.stage='work';l.edu.label='寻找新的工作';l.flags.gradAge=l.age;
    return '这一轮先不读了。你把能写进简历的经历列出来，开始找工作。';
  }
  function decisions(l,{dec,opt}){
    const a=ensure(l);if(!a||a.phase==='done')return null;
    if(a.phase==='exam'&&['voc','training'].includes(a.route)){
      const vocational=a.route==='voc';
      return [dec(l,'further',vocational?'中职毕业，要考高职吗？':'现在找工作，还是再准备一次考试？',
        vocational?'实训作业已经交完。招聘会上有人来招学徒，今年的高职考试也还来得及报名。'
          :'前几年做过的活已经有几件能给人看。现在满 18 岁了，可以投简历，也可以用一年准备明年的升学考试。',[
          opt(vocational?'参加技能升学考核':'留一年准备升学考试',vocational?'考核成绩用于本局高职志愿':'明年参加考试，期间继续学习',l=>{
            if(!vocational){
              a.phase='repeat';a.retryAge=l.age+1;
              return '你借了考试用的教材，把要复习的科目列在同一张纸上，打算明年报名。';
            }
            Object.assign(a,examScore(l,false,true));
            a.compact=true;a.phase=a.score>=200?'major':'score';
            return '笔试和实操都考完了，总分 '+a.score+'。现在能按这个分数看高职志愿了。';
          },2),
          opt(vocational?'带作品去找工作':'凭手艺正式找工作','立即进入求职，保留实际完成的学历',l=>{
            a.phase='done';l.eduDone=vocational?'中职':(l.eduDone||'初中');l.edu.stage='work';l.edu.label='寻找新的工作';
            l.flags.gradAge=l.age;l.flags.jobType='skilled';
            return '你把这几年做过的活整理成一份介绍，开始和用人单位谈岗位。';
          },2)
        ])];
    }
    if(a.phase==='exam')return [dec(l,'further','六月，走进高考考场','准考证还在透明袋里。你到考点等开门，老师问起，才想起来再检查一遍自己的考场号。',[
      opt('参加高考','考完后查询成绩',l=>{Object.assign(a,examScore(l));a.phase='score';l.income=0;return `成绩公布了，你考了 ${a.score} 分，${a.performance}。${a.score>=200?'接下来要认真看招生计划，选择院校和专业。':'你没有达到专科投档线，可以选择复读或先学一门技能。'}`;},4),
      opt('先学技能，准备就业','结束这一阶段的在校生活',l=>{a.phase='done';l.eduDone=l.edu.stage==='voc'?'中职':'高中';l.edu.stage='work';l.flags.gradAge=18;l.flags.jobType='skilled';return '你决定把一门手艺学扎实，再去寻找工作。';})])];
    if(a.phase==='score'&&a.score<200)return [dec(l,'examRetry','分数没到专科线','今年的分数没到专科投档线。接下来可以花一年复读，也可以先学项技能，开始找工作。',[
      opt('复读一年','明年重新参加高考',l=>{a.phase='repeat';a.retryAge=l.age+1;l.edu.stage='hs';return '你找了复读要用的资料，办完报名手续。明年这个时候再查一次分。';}),
      opt('学习技能，开始找工作','进入招聘市场',l=>{a.phase='done';l.eduDone=a.route==='voc'?'中职':a.route==='training'?(l.eduDone||'初中'):'高中';l.edu.stage='work';l.flags.gradAge=l.age;return '你开始学习技能，也留意起招聘信息。';},3)])];
    if(a.phase==='repeat'){if(l.age<a.retryAge)return null;return [dec(l,'examAgain_'+l.age,a.route==='training'?'走进准备了一年的考场':a.route==='voc'?'再次参加技能升学考核':'又一次走进考场','最后一套卷子已经做完。临出门前，你把证件和笔都检查了一遍。',[
      opt('认真答完每一道题','查询这一次的成绩',l=>{Object.assign(a,examScore(l,true,a.route==='voc'));a.phase=a.compact?'major':'score';return `这一次，你考了 ${a.score} 分，${a.performance}。招生计划已经公布，可以开始填志愿了。`;})])];}
    if(a.phase==='score')return [dec(l,'collegeChoices','填报院校志愿',`${a.route==='voc'?'技能升学考核':'升学考试'} ${a.score} 分。你把想去的地方圈出来，核对往年的分数和今年的学费。`,tiers.filter(t=>(a.route!=='voc'||t[0]==='专科')&&a.score>=t[1]-35).map(([tier,line])=>opt(`${tier}院校`,a.score>=line?'分数较有把握':'冲一冲，有落档的可能',l=>{a.wish=tier;a.line=line;a.chooseCampus=true;a.phase='major';return `你在志愿表上填下了${tier}层次的院校，接下来选择想学的专业。`;},a.score>=line?3:1)).concat(opt('不填志愿，先去打工','结束在校学习，开始找工作',()=>goToWork(l,a))))];
    if(a.phase==='major'){
      const lean=interests(l);
      const interestText=lean?`想起「${lean.reason}」时，你发现自己还想接着学下去，可以看看${lean.major.name}的课程。`:'你对照了课程和常见的实习，看哪个方向想学得久一点。';
      const text=a.compact?'这次考了 '+a.score+' 分。'+interestText:interestText;
      const options=G.CN_DATA.majors.map(m=>opt(m.name,m.skill+(lean?.major===m?' · 你目前更感兴趣':''),l=>{
        l.flags.major=m.id;l.edu.major=m.name;a.phase='result';
        return '你填下了'+m.name+'方向。'+(a.chooseCampus||a.compact?'接下来核对学校和校区。':'接下来等候录取消息。');
      },lean?.major===m?4:1));
      if(a.compact)options.push(opt('今年不填志愿，先去工作','带着已完成的学历找工作',()=>goToWork(l,a)));
      return [dec(l,'major','选一个想读的专业',text,options)];
    }
    if(a.phase==='result'){
      const admit=(l,c,wish=a.wish,line=a.line)=>{
        a.wish=wish;a.line=line;
        const admitted=l.r.chance(admissionChance(l,a.score>=a.line?.94:Math.max(0,.28-(a.line-a.score)*.007)));
        const index=tiers.findIndex(t=>t[0]===a.wish);
        const selected=c||campusOptions(l,a.wish)[0];
        let campus=selected,tier=a.wish;
        if(!admitted&&a.wish!=='专科'){
          campus=null;
          for(const [lower,line] of tiers.slice(index+1)){
            if(a.score<line)continue;
            const local=selected&&schoolFor(selected.city,lower);
            const choice=local&&local!==selected.school?{...selected,school:local}:campusOptions(l,lower).find(alt=>alt.school!==selected?.school);
            if(choice){campus=choice;tier=lower;break;}
          }
        }
        if(!campus)return '这一轮没有投上。'+goToWork(l,a);
        moveToCampus(l,campus);
        l.edu.tier=tier;l.edu.school=campus?.school||schoolFor(l.city,tier);
        l.edu.funding={startAge:l.age,yearsWorked:0};
        l.edu.stage=tier==='专科'?'college':'univ';l.edu.label=tier==='专科'?'专科在读':'本科在读';
        l.flags.degree=tier==='专科'?'大专':'本科';l.flags.gradAge=l.age+(tier==='专科'?3:4);a.phase='done';
        return `${tier!==a.wish?'第一志愿没有投上，你通过后续志愿被录取':'录取结果已公布'}：${l.edu.school}，${l.edu.major}。${arrival(l)}`;
      };
      if(a.compact){
        const choices=tiers.filter(([tier,line])=>(a.route!=='voc'||tier==='专科')&&a.score>=line-(tier==='专科'?0:35)).slice(0,3);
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
        options.push(opt('先不提交志愿，去找工作','开始求职',()=>goToWork(l,a),.5));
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
      return [dec(l,'admission','核对院校所在地，提交志愿',a.wish+'是你刚选的批次，专业是'+l.edu.major+'。同一所学校如果既能通学也能住宿，会列成两个选项。第一志愿没录上，再查下面的志愿。',options)];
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
    log(l,'school','你完成了'+l.edu.school+'的学业，取得'+l.eduDone+'学历。毕业后先留在'+l.city+'看当地岗位。','good');
  }
  G.CNEducation={decisions,arrival,enterHighSchool,admissionChance,validCampus,annualDormFee,examScore,interests,moveToCampus,campusOptions,finishDegree,tutoring,sitSchoolExam};
})(typeof window!=='undefined'?window:globalThis);
