/* 高考 → 成绩 → 院校志愿 → 专业志愿 → 录取。各阶段分别保存，不在报到时再选专业。 */
(function(G){
  const tiers=[['985',640],['211',600],['一本',550],['二本',480],['三本',410],['专科',200]];
  function preparation(l){
    // 旧人生保留原有分值；新人生里，在校积累比开局同样一分更能帮助备考。
    if(l.learningStart==null)return l.stats.know;
    return Math.max(0,3+(l.learningStart-46)*.35+(l.stats.know-l.learningStart));
  }
  function enterHighSchool(l){
    const publicAdmission=l.r.chance(Math.min(.95,.46+preparation(l)/180)),rich=l.wealth>.6;
    const privateAdmission=rich&&l.r.chance(publicAdmission?.18:.8);
    if(!publicAdmission&&!privateAdmission){l.edu.stage='voc';l.edu.label='中等职业学校';l.edu.school=l.city+'某职业学校';return '没有被理想的高中录取。你进入了一所职业学校，决定先学好一门技术。';}
    const type=privateAdmission?'私立高中':l.r.chance(Math.min(.4,.2+preparation(l)/200))?'重点高中':'普通高中';
    l.edu.stage='hs';l.edu.label=type;l.edu.school=l.city+'某'+type;l.edu.highSchool={type,bonus:type==='重点高中'?.05:type==='私立高中'?.03:0};
    return `你收到了${type}的录取通知书。${type==='私立高中'?'家里商量好学费，支持你继续读书。':'新课本比初中的厚了许多。'}`;
  }
  const admissionChance=(l,base)=>Math.min(.99,Math.max(0,base)+Math.max(0,Math.min(.05,l.edu.highSchool?.bonus||0)));
  function ensure(l){
    const stage=l.edu.stage;
    if(!l.edu.admission&&l.age===18&&!l.done.further&&!l.job&&['hs','voc','training'].includes(stage)){
      l.edu.admission={phase:'exam',route:stage};
    }
    return l.edu.admission;
  }
  // 匿名志愿提供一组可选校址；重点院校只用有相应院校的城市，不给每个县虚构大学。
  // 教育部历史名单：https://www.moe.gov.cn/srcsite/A22/s7065/200612/t20061206_128833.html
  // https://www.moe.gov.cn/srcsite/A22/s7065/200512/t20051223_82762.html
  const highCities=new Set('北京 天津 大连 沈阳 长春 哈尔滨 上海 南京 杭州 合肥 厦门 济南 青岛 武汉 长沙 广州 成都 重庆 西安 兰州'.split(' '));
  const additionalCities=new Set('太原 呼和浩特 延吉 苏州 无锡 徐州 福州 南昌 郑州 南宁 海口 贵阳 昆明 拉萨 西宁 银川 乌鲁木齐'.split(' '));
  function validCampus(c){
    return !!c&&['commute','dorm'].includes(c.lodging)&&
      G.CN_DATA.provinces.some(p=>p.name===c.pref&&p.cities.includes(c.city));
  }
  function annualDormFee(l,campus=l.edu.campus){
    if(campus?.lodging==='commute'&&G.CNEngine.sameHome(l))return 0;
    const city=campus?.city||l.city;
    // 匿名院校住宿档位参考公开收费样本，同一人生在同一校址的报价固定。
    const rates=city==='兰州'?[1200]:city==='赣州'?[800,1000]:[800,1000,1200];
    const cityKey=Array.from(city).reduce((key,c)=>Math.imul(key,31)+c.codePointAt(0),0);
    return G.LifeEngine.R(l.seed^cityKey^0x444f524d).pick(rates);
  }
  function campusOptions(l,tier){
    const places=G.CN_DATA.provinces.flatMap(p=>p.cities.map(city=>({pref:p.name,city})));
    const available=places.filter(c=>tier==='985'?highCities.has(c.city):
      tier==='211'?highCities.has(c.city)||additionalCities.has(c.city):true);
    const nearby=available.find(c=>c.pref===l.pref&&c.city===l.city);
    const provincial=available.filter(c=>c.pref===l.pref&&c.city!==l.city);
    const away=available.filter(c=>c.pref!==l.pref);
    const r=G.LifeEngine.R(l.seed^0x63616d70);
    const list=[];
    if(nearby){
      // 部分校址有可行的通学线路；住得远的同城学生仍可以住校。
      if(G.CNEngine.sameHome(l)&&(!l.rural||G.CNQueer.draw(l.seed,271831)<.5)){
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
      Object.assign(l,target);delete l.countySeat;
      l.trail.push({age:l.age,...target});
      for(const h of l.properties)if(h.use==='self')h.use='vacant';
      G.CNAssets.sync(l);
    }
    l.flags.livesWithParents=false;
    delete l.flags.livingWithChild;
  }
  function arrival(l){
    if(l.edu.campus?.lodging==='commute'){
      if(l.stats.social<35||l.queer?.out.family==='strained'||!G.CNSociety.parentsAlive(l))return '开学那天，你独自试了一遍从家到学校的路线，办完手续又沿着原路回了家。';
      const who=l.fam.father.alive?(l.fam.mother.alive?'父母':'父亲'):'母亲';
      return '开学那天，'+who+'陪你走了一遍通学的路。晚上你照常回家，饭桌上多了几件新鲜事。';
    }
    if(l.stats.social<35||l.queer?.out.family==='strained')return '开学那天，你独自背着行李走进校门，把报到手续一项项办完。';
    const parents=[l.fam.father,l.fam.mother].filter(p=>p.alive);
    return parents.length===2?'开学那天，父母陪你走到宿舍楼下。临走时，他们红了眼眶，反复叮嘱你照顾好自己。':parents.length===1?`开学那天，${l.fam.father.alive?'父亲':'母亲'}帮你提着行李，走到校门口时又忍不住回头，眼里含着泪。`:'开学那天，你自己提着行李走进校门，先找到宿舍，再去食堂吃了第一顿饭。';
  }
  function decisions(l,{dec,opt}){
    const a=ensure(l);if(!a||a.phase==='done')return null;
    if(a.phase==='exam'&&['voc','training'].includes(a.route)){
      const vocational=a.route==='voc';
      return [dec(l,'further',vocational?'中职毕业，手艺往哪里用？':'学了几年手艺，下一步怎么走？',
        vocational?'实训课的工件已经交了，招聘会上也有人来招学徒。你可以带着作品去应聘，也可以选一条继续读高职的路。'
          :'手头已经有了几样能拿得出手的活儿。成年后可以正式应聘，也可以留出一年准备升学考试。',[
          opt(vocational?'参加技能升学考核':'留一年准备升学考试',vocational?'考核成绩用于本局高职志愿':'明年参加考试，期间继续学习',l=>{
            if(!vocational){
              a.phase='repeat';a.retryAge=l.age+1;
              return '你给接下来的一年排了复习计划，借来教材，准备明年参加升学考试。';
            }
            a.score=Math.round(Math.max(80,Math.min(740,l.r.norm(350+G.CNQueer.draw(l.seed,17291)*260+preparation(l)*5-65,65))));
            a.phase='score';
            return '你完成了实操考核和笔试，这一次拿到 '+a.score+' 分。接下来可以对照高职志愿的要求。';
          },2),
          opt(vocational?'带作品去找工作':'凭手艺正式找工作','立即进入求职，保留实际完成的学历',l=>{
            a.phase='done';l.eduDone=vocational?'中职':(l.eduDone||'初中');l.edu.stage='work';l.edu.label='寻找新的工作';
            l.flags.gradAge=l.age;l.flags.jobType='skilled';
            return '你把这几年做过的活整理成一份介绍，开始和用人单位谈岗位。';
          },2)
        ])];
    }
    if(a.phase==='exam')return [dec(l,'further','六月，走进高考考场','你把准考证和文具放进透明袋。铃声响起，三年的准备落在面前的试卷上。',[
      opt('参加高考','考完后查询成绩',l=>{a.score=Math.round(Math.max(80,Math.min(740,l.r.norm(350+G.CNQueer.draw(l.seed,17291)*260+preparation(l)*5+(l.edu.stage==='hs'?25:-65),65))));a.phase='score';l.income=0;return `成绩公布了，你考了 ${a.score} 分。${a.score>=200?'接下来要认真看招生计划，选择院校和专业。':'你没有达到专科投档线，可以选择复读或先学一门技能。'}`;},4),
      opt('先学技能，准备就业','结束这一阶段的在校生活',l=>{a.phase='done';l.eduDone=l.edu.stage==='voc'?'中职':'高中';l.edu.stage='work';l.flags.gradAge=18;l.flags.jobType='skilled';return '你决定把一门手艺学扎实，再去寻找工作。';})])];
    if(a.phase==='score'&&a.score<200)return [dec(l,'examRetry','成绩之后，下一步怎么走？','这次的分数没有达到投档线。你可以再准备一年，也可以换一条路。',[
      opt('复读一年','明年重新参加高考',l=>{a.phase='repeat';a.retryAge=l.age+1;l.edu.stage='hs';return '你收起成绩单，重新买了一套复习资料。明年，再试一次。';}),
      opt('学习技能，开始找工作','进入招聘市场',l=>{a.phase='done';l.eduDone=a.route==='voc'?'中职':a.route==='training'?(l.eduDone||'初中'):'高中';l.edu.stage='work';l.flags.gradAge=l.age;return '你开始学习技能，也留意起招聘信息。';},3)])];
    if(a.phase==='repeat'){if(l.age<a.retryAge)return null;return [dec(l,'examAgain_'+l.age,a.route==='training'?'走进准备了一年的考场':a.route==='voc'?'再次参加技能升学考核':'又一次走进考场','你做完最后一张模拟卷，把考试用品逐一装进了包。',[
      opt('认真答完每一道题','查询这一次的成绩',l=>{a.score=Math.round(Math.max(200,Math.min(740,l.r.norm(400+G.CNQueer.draw(l.seed,17291)*220+preparation(l)*5,60))));a.phase='score';return `这一次，你考了 ${a.score} 分。招生计划已经公布，可以开始填志愿了。`;})])];}
    if(a.phase==='score')return [dec(l,'collegeChoices','填报院校志愿',`${a.route==='voc'?'技能升学考核':'升学考试'} ${a.score} 分。你翻看招生计划，把分数、城市和学费放在一起比较。`,tiers.filter(t=>(a.route!=='voc'||t[0]==='专科')&&a.score>=t[1]-35).map(([tier,line])=>opt(`${tier}院校`,a.score>=line?'分数较有把握':'冲一冲，有落档的可能',l=>{a.wish=tier;a.line=line;a.chooseCampus=true;a.phase='major';return `你在志愿表上填下了${tier}层次的院校，接下来选择想学的专业。`;},a.score>=line?3:1)).concat(opt('不填志愿，先去打工','结束在校学习，开始找工作',l=>{a.phase='done';l.eduDone=a.route==='voc'||l.edu.stage==='voc'?'中职':a.route==='training'?(l.eduDone||'初中'):'高中';l.edu.stage='work';l.edu.label='寻找新的工作';l.flags.gradAge=l.age;return '你把志愿表收好，决定先去工作。你整理了自己的经历，开始留意正在招聘的岗位。';})))];
    if(a.phase==='major')return [dec(l,'major','填报专业志愿','专业要和院校志愿一起提交。你查阅了课程内容，也认真想了想自己愿意学什么。',G.CN_DATA.majors.map(m=>opt(m.name,m.skill,l=>{l.flags.major=m.id;l.edu.major=m.name;a.phase='result';return a.chooseCampus?`你填下了${m.name}方向，最后还需要核对院校所在的城市，再提交志愿。`:`你填下了${m.name}方向，核对信息后提交了志愿。接下来等候录取消息。`;})))];
    if(a.phase==='result'){
      const admit=(l,c)=>{
        const admitted=l.r.chance(admissionChance(l,a.score>=a.line?.94:.38));
        const index=tiers.findIndex(t=>t[0]===a.wish);
        const tier=admitted?a.wish:tiers[Math.min(tiers.length-1,index+1)][0];
        if(c)moveToCampus(l,c);
        l.edu.tier=tier;l.edu.school=(c?c.city+'的':'')+(tier==='专科'?'一所职业技术学院':tier+'院校');
        l.edu.stage=tier==='专科'?'college':'univ';l.edu.label=tier==='专科'?'专科在读':'本科在读';
        l.flags.degree=tier==='专科'?'大专':'本科';l.flags.gradAge=l.age+(tier==='专科'?3:4);a.phase='done';
        return `${admitted?'你被填报的院校录取了':'第一志愿没有投上，你通过后续志愿被录取'}：${l.edu.school}，${l.edu.major}。${arrival(l)}`;
      };
      if(!a.chooseCampus)return [dec(l,'admission','录取结果公布','你打开录取查询页面，输入准考证号。',[
        opt('查看录取结果','',l=>admit(l,null))])];
      const options=campusOptions(l,a.wish).map(c=>{
        const local=c.pref===l.pref&&c.city===l.city;
        const area=local?'本地':c.pref===l.pref?'省内':'外省';
        const commute=c.lodging==='commute';
        return opt(area+' · '+c.city+' · '+(commute?'通学':'住宿'),
          commute?'继续住家里，校内住宿费 0 元':'在'+c.city+'住校，住宿费每学年 '+annualDormFee(l,c).toLocaleString('zh-CN')+' 元',l=>admit(l,c));
      });
      return [dec(l,'admission','核对院校所在地，提交志愿',a.wish+'层次、'+l.edu.major+'方向已选好。选择一组同城院校志愿，确认后投档并查询结果。',options)];
    }
    return null;
  }
  G.CNEducation={decisions,arrival,enterHighSchool,admissionChance,validCampus,annualDormFee};
})(typeof window!=='undefined'?window:globalThis);
