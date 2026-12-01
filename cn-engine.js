/* 基于 1injp 的种子随机数及人生状态结构扩展的中国现代模式。MIT，见 LICENSE。 */
(function (G) {
  const base = G.LifeEngine, D = G.CN_DATA;
  const clamp = (n,a=0,b=100) => Math.max(a,Math.min(b,n));
  const nameOf = l => l.name.sei+l.name.mei;
  const place = (pref,city) => pref===city+'市'?pref:pref+city+(city.endsWith('市')?'':'市');
  function attachR(l) {
    const raw = base.R(l.seed); for(let i=0;i<(l.rngCount||0);i++) raw();
    const r=()=>{l.rngCount=(l.rngCount||0)+1;return raw();};
    r.pick=a=>a[Math.floor(r()*a.length)]; r.int=(a,b)=>a+Math.floor(r()*(b-a+1)); r.chance=p=>r()<p;
    r.norm=(m=0,s=1)=>m+s*Math.sqrt(-2*Math.log(Math.max(r(),1e-12)))*Math.cos(2*Math.PI*r());
    r.wpick=(a,fn)=>{let x=r()*a.reduce((s,v)=>s+fn(v),0);return a.find(v=>(x-=fn(v))<=0)||a[a.length-1];};
    l.r=r; return l;
  }
  function log(l,c,t,tone='neutral',note='') {
    l.log.push({age:l.age,year:l.year,c,t,tone,note});
  }
  const province=n=>D.provinces.find(p=>p.name===n);
  function birthplace(l) {
    const city = place(l.birthPref,l.birthCity), v = l.birthVillage;
    if(l.birthTown){
      const town=l.birthTown, cityName=l.birthCity+'市';
      return city+(town.county===cityName?'':town.county)+town.name;
    }
    if (v) {
      const cityName=l.birthCity+'市';
      return city+(v.county===cityName?'':v.county)+v.town+v.village;
    }
    return city+(l.origin?.settlement!=='城区'?'附近的村里':'城区');
  }
  function trailPlace(l,entry) {
    if(entry.age === 0 || (entry.rural && entry.pref === l.birthPref && entry.city === l.birthCity && l.birthVillage)) return birthplace(l);
    if(entry.town) return place(entry.pref,entry.city)+(entry.town.county===entry.city+'市'?'':entry.town.county)+entry.town.name;
    if(entry.countySeat) return G.CNEconomy.locationName(entry);
    return place(entry.pref,entry.city)+(entry.rural===true?'附近的村里':entry.rural===false?'城区':'');
  }
  function sameHome(l) {
    return G.CNEconomy.sameLocation(l,G.CNEconomy.birthAddress(l));
  }
  function createLife(o={}) {
    const l=attachR({version:D.version,seed:o.seed>>>0,rngCount:0});const r=l.r;
    const p=province(o.pref)||r.wpick(D.provinces,p=>p.estimatedBirths*(o.settlement==='rural'?p.ruralShare:['urban','town'].includes(o.settlement)?1-p.ruralShare:1));
    const sex=o.sex||(r()<.515?'M':'F');
    let city=r.pick(p.cities);
    const drawnRural=r.chance(p.ruralShare),rural=o.settlement==='rural'||(!o.settlement&&drawnRural),wealth=r.norm(0,.65);
    const geo=G.LifeEngine.R(l.seed ^ 0x56494c4c), villages=G.CNVillages?.byCity;
    if(rural && villages && !villages[city]?.length) {
      const available=p.cities.filter(c=>villages[c]?.length);
      if(available.length) city=geo.pick(available);
    }
    const candidates=rural && villages?.[city], village=candidates?.length ? {...geo.pick(candidates)} : null;
    let town=null;
    if(!rural&&(o.settlement==='town'||!o.settlement&&G.CNQueer.draw(l.seed,0x544f574e)<.22)){
      const towns=G.CNVillages?.townsByCity;
      const cities=p.cities.filter(c=>towns?.[c]?.length);
      if(towns?.[city]?.length||cities.length){
        if(!towns[city]?.length)city=geo.pick(cities);
        town={...geo.pick(towns[city])};
      }
    }
    const localHospital=village?.county?.endsWith('县')?'县城的综合医院产科':village?.county?.endsWith('区')?'区里的综合医院产科':'附近的综合医院产科';
    const facilities=rural?[localHospital,'当地妇幼保健院产科','市里的综合医院产科','有产科的中心卫生院']:['当地妇幼保健院产科','附近的综合医院产科','市妇幼保健院产科'];
    const facility=base.R(l.seed ^ 0x42495254).pick(town?['县里的妇幼保健院产科','县里的综合医院产科','有产科的中心卫生院']:facilities);
    const date=new Date(o.date||Date.now()),parentIncome=G.CNHousehold.birthIncome({rural,town,province:p.name,wealth});
    const initialKnowledge=base.R(l.seed^0x4b4e4f57).int(5,50);
    const initialSocial=base.R(l.seed^0x534f4349).int(5,50);
    l.learningStart=initialKnowledge;
    l.startingAbilities=2;
    Object.assign(l,{
      name:{sei:r.pick(D.surnames),mei:r.pick(D.given[sex])},birthVillage:village,...(town?{town,birthTown:{...town}}:{}),sex,pref:p.name,city,birthPref:p.name,birthCity:city,
      born:{y:date.getFullYear(),m:date.getMonth()+1,d:date.getDate(),weight:clamp(r.norm(3.2,.4),1.8,4.5),place:facility},
      year:date.getFullYear(),age:0,alive:true,era:'modern',rural,wealth,
      stats:{health:clamp(r.norm(85,6)),happy:clamp(r.norm(74,8)),know:initialKnowledge,social:initialSocial},
      fam:{father:{name:r.pick(D.parentNames.M),age0:r.int(26,36),alive:true,job:{title:r.pick(['技术工人','企业职员','个体经营者','物流从业者'])}},mother:{name:r.pick(D.parentNames.F),age0:r.int(24,34),alive:true,job:{title:r.pick(['企业职员','社区工作人员','商店经营者','医护人员'])}},parentHH:parentIncome,incomeModel:'province2025',home:rural?geo.pick(['村里的自建房','村里的自建房','村里与家人合住的老屋','村里租住的小院']):r.pick(town?['镇街上租住的房子','镇上的自建房','镇上单位的旧家属楼']:['城市租住房','普通商品房','老小区住房']),siblings:[]},
      edu:{stage:'baby',school:'',label:'婴儿',level:''},eduDone:'',job:null,jobHist:[],income:0,savings:0,debt:0,
      focus:'平衡',flags:{},done:{},log:[],snaps:[],notes:[],kids:[],spouse:null,partner:null,retired:false,
      house:null,healthCondition:null,hobbies:[],peak:{income:0,savings:0},nisa:0,choices:[],trail:[{age:0,pref:p.name,city,rural,...(town?{town}:{})}]
    });
    G.CNLocal.normalize(l);
    if(rural) l.origin.settlement='乡村';
    if(town){
      l.origin.settlement='镇区';
      if(l.wealth>=-.6&&l.wealth<=.65)l.origin.family='镇上的普通家庭';
      l.fam.father.job.title=geo.pick(['食品厂包装工','镇上五金店老板','县城客运司机','镇里供电所维修工']);
      l.fam.mother.job.title=geo.pick(['镇上药房店员','早点店经营者','中心小学后勤','就近工厂质检员']);
    }
    G.CNVillageFamily?.create(l);
    if(l.villageFamily){
      l.fam.parentHH=G.CNHousehold.birthIncome({rural,province:p.name,wealth,livelihood:l.villageFamily.kind});
      l.fam.estate.cash=Math.round(l.fam.estate.cash*l.fam.parentHH/Math.max(1,parentIncome));
    }
    log(l,'birth',`${l.born.y} 年 ${l.born.m} 月 ${l.born.d} 日，你出生在${birthplace(l)}。${sex==='M'?'男孩':'女孩'}，${Math.round(l.born.weight*1000).toLocaleString('zh-CN')} 克。`,'good','出生省份按估算出生数加权，乡村占比参考地区常住人口，镇区用游戏抽样，具体家庭随机生成。');
    if(o.opening==='workshop'&&rural)l.flags.workshopOpening=true;
    if(o.opening==='afterSchool'||o.opening==='workshop'&&!rural)l.flags.afterSchoolOpening=true;
    if (!G.CNCareStory?.birth(l,log,o.opening)) log(l,'family',(G.CNVillageFamily?.birthText(l)||`你和父母住在${l.fam.home}里。`)+`这个家庭的年可支配收入约为${money(l.fam.parentHH)}。`,'neutral','家庭年可支配收入参考本省城乡居民统计，按家庭成员与生计近似折算。');
    if(r.chance(.33)) l.fam.siblings.push({name:r.pick(D.given[r.chance(.5)?'M':'F']),age:r.int(2,7)});
    G.CNLocal.init(l);
    if(rural) l.origin.settlement='乡村';
    snapshot(l);return l;
  }
  const money=n=>Math.abs(n)>=10000?(n/10000).toLocaleString('zh-CN',{maximumFractionDigits:1})+'万元':Math.round(n).toLocaleString('zh-CN')+'元';
  const socialFactor=l=>l.age<18||['univ','college','grad'].includes(l.edu.stage)&&l.age<(l.flags.gradAge||22)?1.35:.45;
  const progressRate=.6;
  function integerStats(text){
    return text.replaceAll('知识小幅提升','知识 +1').replace(/(健康|心情|知识|社交) ([+−-])(\d+\.\d+)/g,(_,label,sign,n)=>
      label+' '+sign+Math.round(Number(n)));
  }
  function choiceGain(key,raw,social){
    const prior=Math.max(1,Math.round(raw*(key==='know'?.4:social)));
    return Math.max(1,Math.round(prior*progressRate));
  }
  function slowProgress(l,before,social=null,explicit=false){
    for(const key of ['know','social']){
      const delta=l.stats[key]-before[key];
      if(delta>0)l.stats[key]=before[key]+(social==null?(explicit?Math.max(1,Math.round(delta*progressRate)):delta*progressRate):choiceGain(key,delta,social));
    }
  }
  const opt=(label,hint,apply,w=1)=>({label,hint,apply,w});
  function getJob(l,type,preferred) {
    const major=D.majors.find(m=>m.id===l.flags.major);
    const [title,k]=preferred||(type==='college'&&major&&l.r.chance(.4)?major.job:l.r.pick(D.jobs[type]));
    l.flags.flexible=false;
    l.job={title,kind:type,sector:'private',sinceAge:l.age,salaryHistory:[]};l.edu.stage='work';
    l.income=G.CNEconomy.startingPay(l,type,k);
    l.job.salaryHistory=[l.income];
    l.jobHist.push({age:l.age,title,income:l.income});
    log(l,'work',`你成为一名${title}，第一年的收入约为${money(l.income)}。`,'good');
  }
  function dec(l,id,title,text,options) {
    return {id,title,text,options:options.map((o,i)=>({...o,i,hint:integerStats(o.hint.replace(/(知识|社交) \+(\d+(?:\.\d+)?)/g,(_,label,n)=>label+' +'+Math.min(Math.round(100)-Math.round(l.stats[label==='知识'?'know':'social']),choiceGain(label==='知识'?'know':'social',Number(n),socialFactor(l)))))}))};
  }
  function earlySchoolExit(l){
    if(l.sex!=='F'||l.birthTown||l.origin.settlement==='城区'||!G.CNSociety.parentsAlive(l))return false;
    const median=G.CNHousehold.birthIncome({province:l.birthPref,rural:true,wealth:0});
    return G.CNHousehold.currentIncome(l)<=median*.6&&G.CNQueer.draw(l.seed,0x44524f50)<.45;
  }
  function schoolExitDecision(l){
    return dec(l,'zhongkao','中考结束，家里摊开了几本账','今年家里可支配的钱比往常紧。家人希望你先别读高中，等满 16 岁就在本地找份工作。你也可以找老师问问还有哪些升学办法。',[
      opt('问老师有没有助学名额，争取继续读高中','继续争取高中录取，知识 +3',()=>{
        const result=G.CNEducation.enterHighSchool(l);l.stats.know+=3;return '老师陪你核对助学情况，你决定争取继续读。'+result;
      }),
      opt('先读家附近的中职，学一门技能','继续在校，保留升学和就业两条路',()=>{
        l.edu.stage='voc';l.edu.label='中等职业学校';l.edu.school=l.city+'某职业学校';l.stats.know+=5;
        return '你把家里的难处告诉了老师，最后选择了离家近的中职。每天还能回家，实训时也开始接触想学的技能。';
      },2),
      opt('先不读高中，满 16 岁以后找工作','初中学历，下一年开始求职',()=>{
        l.flags.earlyWork=true;l.eduDone='初中';l.flags.degree='初中';l.edu.stage='training';l.edu.label='初中毕业，等待就业';
        return '你先离开了学校，等满 16 岁才准备正式入职。你把班主任的号码留下，以后想念书还可以再问。';
      },6)]);
  }
  function earlyJob(l){
    if(!l.flags.earlyWork||l.age<16||l.age>17||l.done.earlyJob)return null;
    const work=(title,coefficient)=>()=>{getJob(l,'basic',[title,coefficient]);return '你核对了工时和薪资，签下第一份入职手续。以后会有自己能支配的收入。';};
    return [dec(l,'earlyJob','第一次正式找工作','过了十六岁生日，你拿着初中毕业证去问镇上的日间岗位。两家小店愿意让你先从基本的事情学起。',[
      opt('去文印店做日间助理','办好入职手续，开始领取工资',work('文印店助理',.82),2),
      opt('去家附近的门店做日间店员','办好入职手续，可继续住家里',work('门店日间店员',.8),2),
      opt('改变主意，报名读中职','暂缓就业，恢复在校学习',()=>{
        delete l.flags.earlyWork;l.edu.stage='voc';l.edu.label='中等职业学校';l.edu.school=l.city+'某职业学校';
        return '你回去问了班主任。商量了一阵，你决定先回学校，试着学一项以后用得上的技能。';
      })])];
  }
  function socialDecision(l){
    const [title,text,accept,activity,role,format]=[
      ['吃饭时，隔壁一桌也在拼桌','周末小馆只剩一张大桌子，同事问你愿不愿意和几位没见过的人拼桌。','过去拼个桌，聊聊近况','你和同桌的人换着推荐各自最爱的一道菜，吃完还站在店外聊了一阵。','同事介绍的朋友','line'],
      ['一场业余球赛临时缺人','朋友原本凑齐的球赛少了一个人，问你能不能来凑个数，顺便认识常来打球的人。','去打球，和新队友磨合','你起初忘了对方习惯站哪边，打了两回合才配合起来。散场时有人问你下次还来不来。','球友','call'],
      ['旧物交换摊留出一个空位','周末有人组织旧物交换，朋友邀你搭把手。有人拿着老唱片，有人只带来几本看完的书。','去换样东西，帮忙看一会儿摊','你把一本旧书换成了别人做的书签，还约了摊友下回一起看新来的书。','旧物摊的朋友','notice'],
      ['朋友发来一张多出来的电影票','有人临时有事，朋友问你想不想一起看片，散场以后还能去附近走一走。','去看电影，散场后再聊聊','你们走了两条街才把电影聊完。有人和你最喜欢的是同一段，顺手交换了联系方式。','影友','line'],
      ['邻居在楼下招呼你去搭把手','大家正在搬活动桌，楼道里有几张椅子还没摆好。一位邻居说，忙完会留点茶点给帮忙的人。','帮忙摆桌，和邻居认识一下','你们放好最后一把椅子，一边喝茶一边聊起各自是什么时候搬来的。','邻居','sheet'],
      ['一个周末的小队在找同行的人','朋友打算沿着附近的一条步道走走，问你要不要加入。路不远，走半程也可以。','一起出门，到半路再决定走多远','有人认路，有人带水。你们停下拍照时才慢慢聊起各自平常的生活。','徒步伙伴','call']
    ][Math.floor(G.CNQueer.draw(l.seed,0x534f4331)*6)];
    const d=dec(l,'social',title,text,[
      opt(accept,'社交 +8，有机会认识新朋友或对象',()=>{
        l.stats.social+=8;
        if(l.r.chance(.2+l.stats.social*.007)&&G.CNSociety.meet(l,role))return activity+' '+l.romance.candidate.name+'想找时间和你单独聊聊。';
        const p=G.CNSociety.addContact(l,'social-'+l.age,role);
        return activity+(p?' 你记下了'+G.CNSociety.personLabel(p,l)+'的名字。':'');
      },2),
      opt('把这天留给自己','心情 +5',()=>{l.stats.happy+=5;return '你为这天留出一点空白。睡够以后，做的第一件事是慢慢吃一顿早饭。';}),
      opt('这次先婉拒，下次再约','保留自己的时间',()=> '你回了消息，把手头的事处理完。下回有空，再认真约一次。')]);
    const friend=l.friends.filter(p=>p.alive&&l.age>=G.CNSociety.firstSeen(p)&&!G.CNSociety.isPartnerContact(l,p)).at(-1);
    const from=friend?G.CNSociety.personLabel(friend,l):'活动发起人';
    if(format==='notice')d.presentation={kind:'notice',doc:'周末旧物交换',from:'公告栏',msgs:[text]};
    else if(format!=='sheet')d.presentation={kind:format,from,msgs:[text]};
    else d.presentation={kind:'sheet'};
    return [d];
  }
  function pendingDecisions(l) {
    if(!l.alive)return [];
    const a=l.age,s=l.stats;
    const missingChild=G.CNMissingChild?.decisions(l,{dec,opt});if(missingChild)return missingChild;
    const care=G.CNCareStory?.decisions(l,{dec,opt});if(care)return care;
    const villageFamily=G.CNVillageFamily?.decisions(l,{dec,opt});if(villageFamily)return villageFamily;
    const people=G.CNSociety?.decisions(l,{dec,opt,log});if(people)return people;
    const family=G.CNFamily?.decisions(l,{dec,opt,log});if(family)return family;
    const kit={dec,opt,log,getJob};
    const parentCare=G.CNParentCare?.decisions(l,kit);if(parentCare)return parentCare;
    const studying=G.CNStudy.decisions(l,kit,false);if(studying)return studying;
    const education=G.CNEducation?.decisions(l,kit);if(education)return education;
    const academic=G.CNLocal.academicDecisions(l,kit);if(academic)return academic;
    if(l.workshop&&a>=21&&a<=23){
      const returnToWorkshop=G.CNWorkshop?.decisions(l,kit);if(returnToWorkshop)return returnToWorkshop;
    }
    const eliteStory=G.CNEliteCampuses?.decisions(l,kit);if(eliteStory)return eliteStory;
    const research=G.CNAcademics?.research(l,kit);if(research)return research;
    const internship=G.CNAcademics?.internships(l,kit);if(internship)return internship;
    const campusStory=G.CNCampusStories?.decisions(l,kit);if(campusStory)return campusStory;
    const career=G.CNCareer?.decisions(l,kit);if(career)return career;
    const leaving=earlyJob(l);if(leaving)return leaving;
    const queer=G.CNQueer.decisions(l,kit);if(queer)return queer;
    if(a===15&&!l.done.zhongkao&&earlySchoolExit(l))return [schoolExitDecision(l)];
    if(a===15&&!l.done.zhongkao)return [dec(l,'zhongkao','中考后，去哪里？','九年义务教育结束。你的兴趣、成绩和家庭条件，都会影响接下来的路。',[
      opt('继续读高中','继续高中课程，准备高考',l=>{const text=G.CNEducation.enterHighSchool(l);s.know+=3;return text;},2),
      opt('选择职业学校','学习技能，毕业后可就业或继续升学',l=>{l.edu.stage='voc';l.edu.label='中等职业学校';l.edu.school=l.city+'某职业学校';s.know+=5;return '你进入职业学校，第一次在实训课上亲手操作设备。';}),
      opt('暂缓升学，先学技能','在家庭支持下学习；成年后再正式就业',l=>{l.edu.stage='training';l.edu.label='技能学习';l.edu.school='技能培训';l.flags.earlySkill=true;s.happy+=3;return '你开始学习一门手艺。未来还很长，你准备先找到自己的立足点。';})])];
    const marriage=G.CNFamily.marriage(l,{dec,opt,log});if(marriage)return marriage;
    if(a>=28&&l.partner&&!l.partner.distance&&a-l.partner.sinceAge>=2&&l.flags.familyMilestoneAge!==a&&l.flags.familyCrisisAge!==a&&l.partner.sex===l.sex&&!l.done.commitment)return [dec(l,'commitment','怎样继续两个人的生活？',`你和${l.partner.name}开始谈论共同的未来。你们可以选择承诺、继续相处或告别。`,[
      opt('成为长期伴侣，一起生活','共同生活与开支；记录为伴侣承诺',l=>{l.spouse={...l.partner,union:'partnership',marriedAge:l.age};l.flags.familyMilestoneAge=l.age;l.partner=null;s.happy+=10;s.social+=6;return `你和${l.spouse.name}决定长期相伴，认真商量住处、共同开支和彼此的照料。`;},2),
      opt('保持交往，慢慢来','尊重彼此节奏',l=>'你们决定继续相处，让承诺在日常里慢慢生长。'),
      opt('结束这段关系','诚实告别，各自出发',l=>{G.CNSociety.rememberEx(l,l.partner);l.partner=null;l.flags.familyCrisisAge=l.age;s.happy-=3;return '你们诚实地谈过，然后选择了不同的生活。';})])];
    if(a>=31&&l.spouse&&a-l.spouse.marriedAge>=2&&l.flags.familyMilestoneAge!==a&&l.flags.familyCrisisAge!==a&&l.spouse.sex!==l.sex&&!l.done.children)return [dec(l,'children','关于孩子，你们的决定','你们认真讨论了时间、照料分工和家庭开支。每一种选择，都有自己的生活。',[
      opt('尝试迎接一个孩子','增加家庭开支，建立新的关系',l=>{l.flags.familyMilestoneAge=l.age;if(l.r.chance(.03)){l.flags.fertilityDifficulty=true;l.flags.familyCrisisAge=l.age;return '迟迟没有等到消息，检查后医生解释，你们遇到了生育困难。你们花了很久消化这件事，决定先照顾彼此，再商量今后的选择。';}if(l.r.chance(.85)){const sex=l.r.chance(.5)?'M':'F';const child={name:l.name.sei+l.r.pick(D.given[sex]),sex,birthAge:l.age};l.kids.push(child);s.happy+=9;return `孩子${child.name}来到你们身边。家里多了奶瓶、玩具，也多了一种牵挂。`;}return '你们暂时没有迎来孩子，决定先照顾好彼此，按照自己的节奏生活。';},2),
      opt('暂时不要孩子','更多时间与财务空间',l=>{s.happy+=4;return '你们决定先过好两个人的生活，把时间留给工作、旅行和彼此。';})])];
    if(a>=38&&l.job&&!l.done.career)return [dec(l,'career','到了职业的岔路口','几年工作之后，你更了解自己的能力，也开始重新衡量想过的生活。',[
      opt('争取晋升','晋升成功，工资至少增加 30%',l=>{if(G.CNQueer.blocked(l))return '在这个单位里，公开身份后的歧视让这次晋升没有进入评审。你开始考虑争取支持或更换工作环境。';if(l.r.chance(Math.min(.8,.5+G.CNStudy.rank(l)*.035+s.know*.001+s.social*.0014+(l.flags.major&&[l.flags.projectExperience,l.flags.internship].some(p=>p?.field===l.flags.major)?.06:0)))){G.CNCareer.promote(l);s.happy+=4;return '你争取到了一个更有责任的岗位，工资上涨了 30%。新的岗位也要负责更多工作。';}s.health-=3;return '这次没有成功晋升。你给自己放了几天假，重新整理下一步的打算。';}),
      opt('学习一项新技能','积蓄 -8,000 元，知识 +4',l=>{l.savings-=8000;s.know+=4;return '你下班后去上课。重新做学生很累，但你找回了一点久违的好奇心。';},2),
      opt('保持现在的节奏','健康 +5，社交 +5',l=>{s.health+=5;s.social+=5;return '你没有换工作，而是开始认真保护下班后的时间。';})])];
    if(a>=42&&!l.done.housing)return [G.CNLocal.housing(l,{dec,opt})];
    if(a>=60&&!l.done.retirement)return [dec(l,'retirement','慢一点，也可以','你开始考虑未来几年的工作安排。',[
      opt('逐步退休，留出生活',`每月养老金 ${money(G.CNPension.quote(l).monthly)}${G.CNPension.quote(l).annuity?'（含职业年金）':''}，健康 +7`,l=>{G.CNPension.retire(l);s.health+=7;s.happy+=6;return '你慢慢放下了工作，把早晨留给散步，把下午留给喜欢的事。';},2),
      opt('再工作几年','65 岁结束全职工作',l=>{l.flags.retireAt=65;s.know+=3;return '你决定再工作几年，也开始培养能够接手的年轻同事。';})])];
    if(a>=72){
      const relative=[l.spouse,l.partner,...l.kids,...l.fam.siblings].find(p=>p&&p.alive!==false);
      const grandchild=l.kids.find(k=>k.grandchild)?.grandchild;
      const close=relative?.name||(l.fam.father.alive?'爸爸':l.fam.mother.alive?'妈妈':grandchild?.name);
      const place=l.rural?'村口晒谷场边':'小区活动室门口';
      if(!l.done.later){
        const options=[];
        if(close)options.push(opt('和'+close+'留些相处的时间','社交 +6，心情 +4',()=>{
          l.flags.laterPlan='family';s.social+=6;s.happy+=4;
          return '你和'+close+'约好，隔一段时间就聊聊近况，见得上面就一起做顿便饭。';
        },2));
        if(l.friends.length<30)options.push(opt('去'+place+'参加散步小组','结识一位散步伙伴，社交 +5',()=>{
          const r=base.R(l.seed^0x4e454947),sex=r.pick(['F','M']),name=r.pick(D.surnames)+r.pick(D.given[sex]);
          l.friends.push({id:'later-walker',role:'散步伙伴',name,sex,ageDiff:-r.int(0,6),alive:true,lastContactAge:l.age});
          l.flags.laterPlan='walk';s.social+=5;
          return '在'+place+'，'+name+'先跟你打了招呼。走到半路两个人都想坐一会儿，约好下回也照这个速度走。';
        },2));
        options.push(opt('把自己的兴趣继续下去','知识 +6，心情 +5',()=>{
          l.flags.laterPlan='interest';s.know+=6;s.happy+=5;
          return '你挑了一件喜欢的事，为它空出每周一个下午。想和人交流时就出门，想专心时就在家慢慢做。';
        }),opt('照自己的节奏，写几页人生记录','心情 +6，留下自己的故事',()=>{
          l.flags.laterPlan='solo';l.flags.memoir=true;s.happy+=6;
          return '你决定把清静的上午留给自己。纸上头一行，是今天早饭吃了什么。写完抬头，阳光刚好照到桌角。';
        }));
        return [dec(l,'later','下星期空出一个下午','你把下星期的日历翻了一遍。星期三下午没事，想先约点什么？',options)];
      }
      const first=l.flags.laterPlan&&!l.done.laterReturn&&l.choices.find(c=>c.id==='later');
      if(first&&a>=first.age+4){
        const walker=l.flags.laterPlan==='walk'&&l.friends.find(p=>p.id==='later-walker');
        const text=walker?(walker.alive?walker.name+'发来问候。你想起初次结伴散步的那段路。':'旧纸条上还记着和'+walker.name+'散步的日子。对方已经去世，你把纸条收进了本子。'):
          l.flags.laterPlan==='solo'?'四年前写下的早饭清单还在，如今旁边已经多了一沓手记。':l.flags.laterPlan==='family'?'你翻过这几年的日历，上面留着几处特意圈起来的日子。':'给兴趣留出的那些下午，已经攒成了厚厚一本记录。';
        const options=[];
        if(walker?.alive)options.push(opt('给'+walker.name+'回个电话','更新联络记录，社交 +4',()=>{
          walker.lastContactAge=l.age;s.social+=4;return '电话那头的'+walker.name+'说起最近常走的一条小路。你们各讲了件新鲜事，又一次聊过了原本打算挂电话的时间。';
        }));
        else if(close)options.push(opt('问问'+close+'最近怎么样','社交 +3',()=>{
          s.social+=3;return '你和'+close+'留了点时间，听彼此把最近的小事讲完。';
        }));
        options.push(opt('按自己的步调，给今天留个记号','心情 +4，继续自己的安排',()=>{
          s.happy+=4;return '你记下今天最舒服的一刻，又留了半页空白。下次想写，就接着写。';
        }),opt('去看看附近最近有什么活动','社交 +3，心情 +2',()=>{
          s.social+=3;s.happy+=2;return '你路过'+place+'，停下来听大家商量下一次活动的时间，把日子记在了手边。';
        }));
        return [dec(l,'laterReturn','几年以后，再翻开这页',text,options)];
      }
    }
    if(l.choices.some(choice=>choice.age===a))return [];
    const contact=G.CNLocal.schoolContact(l,kit);if(contact)return contact;
    if(l.flags.workshopOpening&&a===14){
      const opening=G.CNWorkshop?.decisions(l,kit);if(opening)return opening;
    }
    const tutoring=G.CNEducation.tutoring(l,kit);if(tutoring)return [tutoring];
    const workshop=G.CNWorkshop?.decisions(l,kit);if(workshop)return workshop;
    const youth=G.CNYouthStories?.decisions(l,kit);if(youth)return youth;
    const world=G.CNWorld?.choices(l,kit);if(world)return world;
    const transport=G.CNAssets?.mobilityDecision(l,kit);if(transport)return transport;
    const campus=G.CNStudy.decisions(l,kit);
    if(campus&&(!l.edu.funding||campus[0]?.id==='campusRetry'))return campus;
    const homeStory=G.CNHomeStories?.decisions(l,kit);if(homeStory)return homeStory;
    const localStory=G.CNCityStories?.decisions?.(l,kit);if(localStory)return localStory;
    const extra=G.CNLocal.addDecisions(l,kit);if(extra)return extra;
    if(campus)return campus;
    const social=25+Math.floor(G.CNQueer.draw(l.seed,0x534f4332)*6);
    if(a>=social&&a<=29&&!l.done.social)return socialDecision(l);
    const laterFamily=G.CNRaising?.laterDecisions(l,kit);if(laterFamily)return laterFamily;
    const story=G.CNLifeStories?.decisions(l,kit);if(story)return story;
    return [];
  }
  function choiceState(l) {
    return {...l.stats, savings:l.savings, debt:l.debt, income:l.income, city:G.CNEconomy.locationName?.(l)||place(l.pref,l.city)+(l.rural?'乡村':'城区'), job:l.job?.title, school:l.edu?.label};
  }
  function choiceEffect(before, l) {
    const after = choiceState(l), changes = [];
    for (const [key, label] of Object.entries({health:'健康', happy:'心情', know:'知识', social:'社交', savings:'积蓄', debt:'借款', income:'年收入'})) {
      const delta = Math.round(after[key])-Math.round(before[key]);
      if (delta) changes.push(label + (delta > 0 ? ' +' : ' −') + Math.abs(delta).toLocaleString('zh-CN') + (['savings','debt','income'].includes(key) ? ' 元' : ''));
    }
    if (after.city !== before.city) changes.push('迁居' + after.city);
    if (after.job !== before.job && after.job) changes.push('入职' + after.job);
    if (after.school !== before.school && after.school && !after.job) changes.push(after.school);
    return changes.join(' · ');
  }
  function resolve(l,d,i) {
    if(l.done[d.id])return;const o=d.options.find(o=>o.i===i);if(!o)throw new Error('无效选择');
    l.done[d.id]=true;l.choices.push({age:l.age,id:d.id,option:i,label:o.label});
    const beforeChoice=choiceState(l);
    const before=l.savings,booked=l.finances?.balance||0,social=socialFactor(l);
    const t=o.apply(l);
    slowProgress(l,beforeChoice,social);
    G.CNLocal.normalize(l);G.CNAssets.clearAffordableDebt(l,log);
    if(l.finances&&l.finances.year===l.year){const extra=before-l.savings+(l.finances.balance-booked);l.finances.other=(l.finances.other||0)+extra;l.finances.expense+=extra;l.finances.balance-=extra;}
    clampStats(l);
    if(t) {
      log(l,'choice',t,'choice');
      l.choices[l.choices.length-1].logIndex=l.log.length-1;
      const effect=choiceEffect(beforeChoice,l);
      if(effect) l.log[l.log.length-1].effect=effect;
    }
    snapshot(l);
  }
  const autoChoice=(l,d)=>l.r.wpick(d.options,o=>Math.max(0,o.w)).i;
  function clampStats(l){for(const k in l.stats)l.stats[k]=clamp(l.stats[k]);l.income=Math.round(Math.max(0,l.income));l.savings=Math.round(l.savings);l.debt=Math.round(Math.max(0,l.debt));}
  const stories={
    baby:['洗完的小衣服晾在手够不到的地方。你看着袖子一晃一晃，过了半天也没舍得走开。','大人把掉在地上的发圈捡起来。你又把它扔了一回，等着看看还会不会发生同一件事。','你睡醒后没马上哭，先摸到刚才抓着的那件小衣服，才慢慢坐直。','有人从地上捡了片形状像鱼的叶子。你一路攥着它，回去以后还放在碗沿看。','那天风小，手里的纸带只动了一点点。你把胳膊举高一些，总算看见它直起来。','出门时你坚持自己拎空袋子。回来的时候，袋子里真的多了一样用得上的东西。','到门口前，熟悉的脚步声停了一下。你没等门响，就跑去指给旁边的人看。','大人给你唱了一首总忘词的歌。唱到忘掉的地方，你们就一起哼过去。'],
    child:['你在课间和同学玩游戏，直到上课铃响才跑回教室。','你背着书包回家，路过的小店飘出烤红薯的香味。','你在班级活动里完成了自己的任务，有人认真地夸了你。','家人带你坐了一次高铁，你看了一路的田野和房子。','中秋节，大家把月饼切成小块，坐在一起聊家常。','一个下雨的放学日，你看见家人撑着伞站在校门口。','你和朋友约好，长大以后也要经常见面。'],
    teen:['晚自习结束，你和同学一边走一边聊未来。','你第一次觉得，有些烦恼不一定能马上告诉家人。','运动会那天，你为朋友喊到嗓子都哑了。','你在旧书里发现一张很久以前写下的纸条。','一次考试没有发挥好，老师和你一起分析了错题。','毕业合照里，大家笑得有点拘谨，又有点舍不得。','你在夜里听完一张专辑，好像有人说出了你的心事。'],
    young:['你第一次自己交水电费，忽然有了一点长大的实感。','你和朋友在路边吃了一顿夜宵，聊到店家准备收摊。','你在手机上抢到了回家的车票。','你学会了一道家常菜，拍照发进家庭群。','有一天你准时下班，发现傍晚的天空很好看。','你给家人打电话，问起一件小时候总觉得普通的小事。','你坐上去往另一座城市的高铁，开始一次短暂旅行。','你学会把一部分收入存下来，给自己多一点选择。'],
    adult:['春节的团圆饭上，你发现自己已经坐到了照顾别人的位置。','你在忙碌中抽出半天，去见一位很久没见的朋友。','你清理手机相册，看到几年前的自己。','晚饭后，你和家人在楼下慢慢散步。','你开始认真看体检报告，也开始少熬一点夜。','你在超市挑了半天菜，回家做了一顿还不错的晚饭。','老同学聚会时，有人笑着讲起以前的糗事。','你修好了一件用了很多年的东西，不舍得就这样丢掉。'],
    old:['早晨，你和邻居在公园里打了个招呼。','你翻开旧相册，有些细节比想象中还清楚。','天气好时，你坐在窗边晒太阳，读完几页书。','家里人发来一张近照，你放大了看了很久。','你把拿手菜的做法告诉了晚辈，叮嘱他们火别开太大。','你和老朋友喝茶，聊起年轻时去过的地方。','你记住了今天路边开着的花，想着明天再去看看。']
  };
  function qx(sex,a){if(a===0)return .0028;if(a<15)return .00012;return Math.min(.96,1-Math.exp(-(sex==='M'?.000024:.000016)*Math.exp(a/10)));}
  function step(l){
    if(!l.alive||pendingDecisions(l).length)return false;
    const r=l.r,s=l.stats;l.age++;l.year=l.born.y+l.age;const a=l.age,openingSavings=l.savings,beforeAbility={...s};
    const separated=G.CNMissingChild?.separated(l);
    if(a===3||a===4)G.CNLocal.kindergartenYear(l,log);
    if(a===6){l.edu={stage:'elem',label:'小学',school:l.town?l.town.name+'中心小学':l.rural?(l.birthVillage?.town||'乡镇')+'中心小学':l.city+'某小学'};log(l,'school',separated?'暂住的地方安排你到附近的小学读书。老师先帮你领了一套课本。':l.town?'你从镇街走到中心小学。门口卖包子的刚揭开蒸笼，家人让你下午放学在老地方等。':l.rural?'你背着新书包，沿着熟悉的小路走到乡镇小学。开学第一天，有同学在门口等你一起进去。':'你背着新书包走进小学，开始了自己的学生时代。','good');}
    if(a===12){l.edu={stage:'jhs',label:'初中',school:l.town?l.town.name+'中学':l.rural?(l.birthVillage?.town||'乡镇')+'中学':l.city+'某中学'};log(l,'school',l.town?'你开始在镇上读初中。放学比小学时晚了，有同学得赶回村的车，你可以走路回家。':l.rural?'你开始去镇上读初中。放学后，还得算着末班车的时间。':'你进入初中，科目变多了，也开始有自己的小秘密。','good');}
    if(a>=6&&a<18&&!l.job)s.know+=Math.max(0,r.norm(l.focus==='学习'?1.25:.85,.3))*clamp(1-s.know/130,.25,1);
    if(['univ','college','grad'].includes(l.edu.stage)&&a<=(l.flags.gradAge||22))s.know+=Math.max(0,r.norm(1.1,.35));
    G.CNEducation.sitSchoolExam(l,log);
    if(a>=25&&l.focus!=='学习'&&!l.flags.furtherStudy)s.know-=.04+(s.know>60?.04:0);
    if(!l.edu.funding&&a===(l.flags.gradAge||-1))log(l,'school',`你完成了${l.flags.degree||'技能'}学习，站在新的起点。`,'good');
    if(!separated)G.CNFamilyChanges?.year(l,log);
    G.CNWorld.year(l,log);
    if(l.job&&!l.retired){G.CNCareer?.year(l,log);if(r.chance(.045)){const cost=r.int(1000,7000);l.savings-=cost;log(l,'money',`计划外的支出让你花了${money(cost)}，你重新调整了这一年的预算。`,'neutral');}}
    if(l.flags.retireAt&&a>=l.flags.retireAt&&!l.retired){G.CNPension.retire(l);log(l,'work','你结束了全职工作。第一次不用定闹钟的周一，还是醒得很早。','good');}
    G.CNParentCare?.year(l,log);
    G.CNLocal.year(l,{log});
    for(const key of ['father','mother']){
      const p=l.fam[key];
      if(!p.alive)continue;
      const naturalDeath=r.chance(qx(key==='father'?'M':'F',p.age0+a)*(p.health>=80?.7:1));
      if(naturalDeath||G.CNParentCare?.terminal(l,key)){
        p.alive=false;p.deathAge=p.age0+a;s.happy-=12;G.CNSociety.onParentDeath(l,key,log);
      }
    }
    if(!separated){G.CNSociety.year(l,log);G.CNFamily?.year(l,log);G.CNCityStories.year(l,log);}
    G.CNAssets.clearAffordableDebt(l,log);
    if(l.retired&&l.focus==='事业')l.focus='平衡';
    const group=a<6?'baby':a<13?'child':a<19?'teen':a<35?'young':a<62?'adult':'old';
    if(!separated&&r.chance(.72)){
      const vignette=G.CNLocal.contextualStory(l,group,stories[group]);
      if(vignette){log(l,group==='baby'?'family':'story',vignette);s.happy+=r.norm(.8,1.2);}
    }
    if(a>=30&&r.chance(.035)){s.health-=r.int(3,10);l.savings-=r.int(500,5000);log(l,'health','身体发出了一点提醒。你去医院做了检查，接下来准备认真休息、调整作息。','bad');}
    if(a>=45)s.health-=.65+(a-45)*.012;
    for(const [k,v] of Object.entries(l.age>=6?D.focus[l.retired&&l.focus==='事业'?'平衡':l.focus]||{}:{}))s[k]+=k==='social'?v*socialFactor(l):v;
    s.happy+=(65-s.happy)*.075+r.norm(0,1);s.social+=(55-s.social)*(a<18?.012:.003);
    slowProgress(l,beforeAbility);
    if(l.finances){const other=Math.round(openingSavings+l.finances.balance-l.savings);l.finances.other=(l.finances.other||0)+other;l.finances.expense+=other;l.finances.balance-=other;}
    clampStats(l);l.peak.income=Math.max(l.peak.income,l.income);l.peak.savings=Math.max(l.peak.savings,l.savings);
    if(a>=115||r.chance(qx(l.sex,a)*clamp(1+(60-s.health)/110,.65,1.9))){l.alive=false;l.deathAge=a;l.deathCause=a>=75?'生命自然走到了终点':'因疾病或意外离世';log(l,'death',`${l.year} 年，你的人生在 ${a} 岁这一年结束。${a>=75?'那些普通的日子，也是一生。':'有些路还没来得及走，但你留下的陪伴与记忆仍在。'}`,'neutral','寿命使用简化的年龄风险模型，尚未按中国生命表校准；不代表个人寿命预测。');}
    snapshot(l);return true;
  }
  function snapshot(l){l.snaps[l.age]={age:l.age,health:Math.round(l.stats.health),happy:Math.round(l.stats.happy),know:Math.round(l.stats.know),social:Math.round(l.stats.social),savings:l.savings,pref:l.pref};}
  function statusLabel(l){if(!l.alive)return l.playback?'回望这一年':`${l.deathAge} 岁 · ${l.deathCause}`;if(l.retired)return '退休生活';if(l.job)return l.job.title;if(l.employment?.search)return '寻找新的工作';if(l.age<3)return '在家人的照顾下长大';if(l.edu.stage==='elem')return `小学 ${Math.min(6,l.age-5)} 年级`;if(l.edu.stage==='jhs')return l.age<15?`初中 ${l.age-11} 年级`:'中考后的路口';return l.edu.label||'寻找下一步';}
  function runAuto(l,maxAge=120){for(let n=0;l.alive&&l.age<maxAge&&n<1000;n++){let ds=pendingDecisions(l);if(ds.length){for(const d of ds)resolve(l,d,autoChoice(l,d));}else step(l);}return l;}
  function serialize(l){return JSON.parse(JSON.stringify(l,(k,v)=>k==='r'?undefined:v));}
  function hydrate(x){
    const fail=()=>{throw new Error('存档格式或版本不受支持，请选择本游戏导出的 JSON 记录。');};
    if(!x||!['cn-0.1.0','cn-0.2.0',D.version].includes(x.version)||!Number.isInteger(x.seed)||x.seed<0||x.seed>4294967295||!Number.isInteger(x.rngCount)||x.rngCount<0||x.rngCount>100000||!province(x.pref)||!province(x.birthPref))fail();
    if(!x.name||typeof x.name.sei!=='string'||typeof x.name.mei!=='string'||!x.name.sei.trim()||!x.name.mei.trim()||x.name.sei.length>4||x.name.mei.length>8||!['M','F'].includes(x.sex))fail();
    if(!Number.isInteger(x.age)||x.age<0||x.age>115||typeof x.alive!=='boolean'||!x.born||!Number.isInteger(x.born.y)||x.born.y<1900||x.born.y>2100||x.year!==x.born.y+x.age||(!x.alive&&x.deathAge!==x.age))fail();
    if(!x.stats||['health','happy','know','social'].some(k=>!Number.isFinite(x.stats[k])||x.stats[k]<0||x.stats[k]>100)||!Number.isFinite(x.savings)||Math.abs(x.savings)>1e12||!Number.isFinite(x.income)||x.income<0||x.income>1e10||!Number.isFinite(x.debt)||x.debt<0||x.debt>1e12)fail();
    if(!Array.isArray(x.log)||x.log.length>5000||x.log.some(e=>!e||typeof e.t!=='string'||e.t.length>3000||!Number.isInteger(e.age)||e.age<0||e.age>x.age)||!Array.isArray(x.snaps)||!Array.isArray(x.kids)||x.kids.length>20||!Array.isArray(x.notes)||x.notes.length>500||!Array.isArray(x.choices)||x.choices.length>2000||!Array.isArray(x.trail)||x.trail.length>200)fail();
    const text=v=>typeof v==='string'&&v.length<=3000,list=(v,max,check)=>Array.isArray(v)&&v.length<=max&&v.every(check);
    for(const c of x.choices){
      if(!c||typeof c.id!=='string'||typeof c.label!=='string')fail();
      if(c.logIndex!=null && (!Number.isInteger(c.logIndex) || x.log[c.logIndex]?.c!=='choice' || x.log[c.logIndex].age!==c.age)) fail();
      const p=c.presentation;if(p==null)continue;
      if(!['letter','line','call','mail','exam','sign','notice','payslip','sheet'].includes(p.kind)||!text(p.title)||!text(p.text)||!text(p.name)||!text(p.surname)||!Number.isInteger(p.age)||p.age<0||p.age>x.age||p.year!==x.born.y+p.age||!list(p.options,20,o=>o&&Number.isInteger(o.i)&&text(o.label)&&text(o.hint)))fail();
      if(['from','doc','head','sub'].some(k=>p[k]!=null&&!text(p[k]))||['msgs','terms'].some(k=>p[k]!=null&&!list(p[k],20,text))||p.result!=null&&!list(p.result,100,e=>e&&text(e.t))||p.replies!=null&&!list(p.replies,20,r=>r&&text(r.say)&&text(r.reply)))fail();
    }
    if(!x.fam||!x.fam.father||!x.fam.mother||!Array.isArray(x.fam.siblings)||!x.edu||!x.done||typeof x.done!=='object'||!x.flags||typeof x.flags!=='object'||!x.peak||!Array.isArray(x.hobbies)||typeof x.city!=='string'||typeof x.birthCity!=='string')fail();
    const finite=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b;
    if(x.edu.campus!=null&&!G.CNEducation.validCampus(x.edu.campus))fail();
    if(G.CNAcademics&&!G.CNAcademics.valid(x))fail();
    if(G.CNHomeStories?.valid&&!G.CNHomeStories.valid(x))fail();
    if(G.CNMissingChild&&!G.CNMissingChild.valid(x))fail();
    const funding=x.edu.funding;
    if(funding&&(!Number.isInteger(funding.startAge)||!finite(funding.startAge,18,x.age)||!Number.isInteger(funding.yearsWorked)||!finite(funding.yearsWorked,0,x.age-funding.startAge)||funding.delayed!=null&&funding.delayed!==true||funding.outcome!=null&&!['completed','unfinished'].includes(funding.outcome)))fail();
    if(G.CNParentCare&&!G.CNParentCare.valid(x))fail();
    if(x.fam.remembrance&&!list(x.fam.remembrance,2,r=>r&&['father','mother'].includes(r.key)&&Number.isInteger(r.age)&&finite(r.age,0,x.age)&&['kept','quiet'].includes(r.choice)&&text(r.memory)))fail();

    if(x.edu.highSchool&&(!['重点高中','普通高中','私立高中'].includes(x.edu.highSchool.type)||!finite(x.edu.highSchool.bonus,0,.05)))fail();
    if(x.kinship){const k=x.kinship;
      if(!list(k.gifts,1000,g=>g&&Number.isInteger(g.age)&&finite(g.age,g.occasion==='兄弟姐妹婚礼'?15:18,x.age)&&text(g.to)&&text(g.name)&&text(g.occasion)&&finite(g.amount,200,10000))||!list(k.pendingGifts,25,g=>g&&text(g.id)&&text(g.name)&&text(g.kind)&&text(g.text)))fail();
      if(k.adoption&&(!Number.isInteger(k.adoption.age)||!finite(k.adoption.age,30,x.age)||k.adoption.resultAge!==k.adoption.age+1||!finite(k.adoption.childAge,1,5)||!['M','F'].includes(k.adoption.sex)||!text(k.adoption.name)))fail();
      if(k.care&&(!text(k.care.childId)||!x.kids.some(c=>c.id===k.care.childId)||!province(k.care.pref)||!text(k.care.city)||!text(k.care.name)||!text(k.care.grandchild)))fail();
    }
    if(x.kids.some(k=>k.grandchild&&(!text(k.grandchild.name)||!['M','F'].includes(k.grandchild.sex)||!Number.isInteger(k.grandchild.birthAge)||!finite(k.grandchild.birthAge,k.birthAge+18,x.age))))fail();
    if(x.kids.some(k=>!G.CNFamily.validChildStep(x,k)))fail();
    if(x.kids.some(k=>k.interest!=null&&!G.CNFamily.childInterests.includes(k.interest)))fail();
    if(x.flags.livingWithChild&&(!text(x.flags.livingWithChild.id)||!text(x.flags.livingWithChild.name)||!province(x.flags.livingWithChild.pref)||!text(x.flags.livingWithChild.city)))fail();
    if([x.fam.father,x.fam.mother].some(p=>!finite(p.age0,14,65)||typeof p.name!=='string'||typeof p.alive!=='boolean'||!p.job||typeof p.job.title!=='string'))fail();
    if(x.kids.some(k=>typeof k.name!=='string'||!Number.isInteger(k.birthAge)||k.birthAge<18||k.birthAge>x.age)||x.trail.some(t=>!province(t.pref)||typeof t.city!=='string'||!Number.isInteger(t.age)||t.age<0||t.age>x.age)||x.notes.some(n=>typeof n.t!=='string'||n.t.length>300)||x.snaps.some(s=>s&&(!finite(s.age,0,x.age)||!finite(s.health,0,100)||!finite(s.happy,0,100))))fail();
    if(!Number.isInteger(x.born.m)||x.born.m<1||x.born.m>12||!Number.isInteger(x.born.d)||x.born.d<1||x.born.d>31||!finite(x.fam.parentHH,0,1e11)||!finite(x.peak.income,0,1e11)||!finite(x.peak.savings,0,1e12)||!Array.isArray(x.jobHist)||x.jobHist.length>300)fail();
    if(x.jobHist.some(j=>!j||typeof j.title!=='string'||!finite(j.income,0,1e11)||!Number.isInteger(j.age)||j.age<0||j.age>x.age)||x.hobbies.some(h=>typeof h!=='string'||h.length>100)||x.fam.siblings.some(p=>!p||typeof p.name!=='string'||!finite(p.age,0,30)))fail();
    if(x.job&&(typeof x.job.title!=='string'||typeof x.job.kind!=='string'))fail();
    if(x.job?.salaryHistory&&(!Array.isArray(x.job.salaryHistory)||x.job.salaryHistory.length>12||x.job.salaryHistory.some(n=>!finite(n,0,1e10))))fail();
    if(x.employment){const e=x.employment;if(!Array.isArray(e.history)||e.history.length>500)fail();if(e.search&&(!finite(e.search.since,0,x.age)||!finite(e.search.previousIncome,0,1e10)||typeof e.search.kind!=='string'))fail();if(e.pending&&(!finite(e.pending.age,0,x.age)||!finite(e.pending.monthly,0,1e10)||!finite(e.pending.due,0,1e12)||!finite(e.pending.years,1,115)||typeof e.pending.withheld!=='boolean'))fail();}
    if(x.playback&&(!Number.isInteger(x.playback.start)||!Number.isInteger(x.playback.end)||x.playback.start<0||x.playback.end<x.playback.start||x.playback.end>x.log.length||x.playback.age!==x.age||!finite(x.playback.progress,0,1)))fail();
    if(x.pension){const p=x.pension;if(!Number.isInteger(p.years)||!finite(p.years,0,100)||!finite(p.indexTotal,0,300)||!finite(p.personal,0,1e11)||!finite(p.annuity,0,1e11)||!finite(p.civilYears,0,p.years)||p.lastYear!=null&&!finite(p.lastYear,x.born.y,x.year)||typeof p.calculated!=='boolean'||!finite(p.monthly,0,1e9)||p.breakdown&&(!finite(p.breakdown.basic,0,1e9)||!finite(p.breakdown.personal,0,1e9)||!finite(p.breakdown.annuity,0,1e9)))fail();}
    if(x.investments&&(!list(x.investments,30,p=>p&&text(p.id)&&['deposit','balanced','equity'].includes(p.product)&&finite(p.principal,1000,1e12)&&finite(p.value,0,1e12)&&Number.isInteger(p.age)&&finite(p.age,18,x.age)&&(p.lastYear==null||finite(p.lastYear,x.born.y,x.year)))||new Set(x.investments.map(p=>p.id)).size!==x.investments.length))fail();
    if(x.investmentHistory&&!list(x.investmentHistory,2000,h=>h&&Number.isInteger(h.age)&&finite(h.age,18,x.age)&&text(h.kind)&&text(h.text)&&finite(h.amount,-1e12,1e12)))fail();
    if(x.flags.workShock&&(!finite(x.flags.workShock.age,0,x.age)||!finite(x.flags.workShock.factor,.5,1.5)))fail();
    if(x.flags.furtherStudy&&(!finite(x.flags.furtherStudy.startAge,18,115)||!finite(x.flags.furtherStudy.finishAge,x.flags.furtherStudy.startAge+1,118)||!['大专','本科','硕士','博士'].includes(x.flags.furtherStudy.target)))fail();
    if(x.flags.furtherStudy?.phase&&(!['prep','enrolled'].includes(x.flags.furtherStudy.phase)||x.flags.furtherStudy.phase==='prep'&&x.flags.furtherStudy.examAge!==x.flags.furtherStudy.startAge+1))fail();
    const person=p=>p&&text(p.name)&&['M','F'].includes(p.sex)&&typeof p.alive==='boolean';
    if(x.friends&&(!list(x.friends,30,p=>person(p)&&text(p.id)&&text(p.role)&&finite(p.ageDiff,-10,65)&&finite(p.lastContactAge,-1,x.age))))fail();
    if([x.fam.father,x.fam.mother].some(p=>p.health!=null&&!finite(p.health,0,100)))fail();
    if(x.fam.estate&&(!finite(x.fam.estate.cash,0,1e12)||!finite(x.fam.estate.homeValue,0,1e12)||typeof x.fam.estate.cashSettled!=='boolean'||typeof x.fam.estate.homeSettled!=='boolean'))fail();
    if(x.fam.funeral&&!list(x.fam.funeral,2,f=>f&&['father','mother'].includes(f.key)&&finite(f.age,0,x.age)&&text(f.name)))fail();
    if(x.romance&&(x.romance.candidate&&!person(x.romance.candidate)||x.romance.count!=null&&!finite(x.romance.count,0,500)))fail();
    const location=p=>p&&province(p.pref)?.cities.includes(p.city);
    const yearAge=n=>Number.isInteger(n)&&finite(n,0,x.age);
    if(x.fam.address&&(!location(x.fam.address)||!yearAge(x.fam.address.age)||typeof x.fam.address.rural!=='boolean'))fail();
    if(x.fam.incomeChange&&(!yearAge(x.fam.incomeChange.age)||!finite(x.fam.incomeChange.factor,.4,2)))fail();
    if(x.fam.separation&&(!yearAge(x.fam.separation.age)||!['mother','father'].includes(x.fam.separation.primary)))fail();
    const childcare=x.kinship?.childcare;
    if(childcare&&(!yearAge(childcare.since)||!x.kids.some(k=>k.id===childcare.id)||
      !['self','spouse','grandparent','nanny','refused'].includes(childcare.mode)||
      childcare.mode==='spouse'&&!text(childcare.name)||childcare.mode==='grandparent'&&!['father','mother'].includes(childcare.key)))fail();
    if(x.kids.some(k=>k.atParents&&(!yearAge(k.atParents.age)||typeof k.atParents.extraRent!=='boolean')))fail();
    if(x.flags.retiredAge!=null&&!yearAge(x.flags.retiredAge))fail();
    const world=x.flags.worldPrices;
    if(world&&(!yearAge(world.age)||!finite(world.daily,0,.2)||!finite(world.car,0,.3)))fail();
    if(x.flags.worldSeen&&!list(x.flags.worldSeen,7,text))fail();
    const trip=x.edu.trip,distance=x.partner?.distance;
    if(trip&&(!location(trip)||!Number.isInteger(trip.age)||!finite(trip.age,18,x.age)||!Number.isInteger(trip.scene)||!finite(trip.scene,0,11)||!text(trip.detail)))fail();
    if(distance&&(!location(distance)||[distance.reviewAge,distance.visitAge].some(n=>n!=null&&(!Number.isInteger(n)||!finite(n,x.partner.sinceAge,x.age)))))fail();
    if(x.flags.lastPromotionAge!=null&&(!Number.isInteger(x.flags.lastPromotionAge)||!finite(x.flags.lastPromotionAge,18,x.age)))fail();
    const admission=x.edu.admission;if(admission&&(!['exam','score','repeat','major','result','done'].includes(admission.phase)||admission.score!=null&&!finite(admission.score,0,750)||admission.line!=null&&!finite(admission.line,0,750)||admission.retryAge!=null&&!finite(admission.retryAge,18,116)))fail();
    const employment=x.employment;if(employment?.gov&&(!finite(employment.gov.startAge,18,x.age)||employment.gov.resultAge!==employment.gov.startAge+1))fail();
    if(employment?.search){const s=employment.search;if(s.availableAge!=null&&!finite(s.availableAge,0,116)||s.round!=null&&!finite(s.round,0,2)||s.offers&&!list(s.offers,4,o=>o&&text(o.title)&&text(o.company)&&text(o.kind)&&finite(o.income,0,1e10)&&Number.isInteger(o.id))||s.applied&&!list(s.applied,4,n=>Number.isInteger(n)&&n>=0&&n<(s.offers?.length||4)))fail();}
    if([x.partner,x.spouse].some(p=>p&&(typeof p.name!=='string'||p.name.length>40)))fail();
    const review=x.partner?.marriageReview,maritalHome=x.spouse?.maritalHome;
    if(review!=null&&(!Number.isInteger(review)||!finite(review,20,117)))fail();
    if(maritalHome&&(!province(maritalHome.pref)||!text(maritalHome.city)||typeof maritalHome.rural!=='boolean'))fail();
    if(x.spouse?.maritalCar!=null&&typeof x.spouse.maritalCar!=='boolean')fail();
    if(x.actions&&(!Array.isArray(x.actions)||x.actions.length>116||x.actions.some(a=>!a||typeof a.id!=='string'||!Number.isInteger(a.age)||a.age<0||a.age>x.age)))fail();
    if(x.actions?.some(a=>a.id==='exploreInterest'&&(typeof a.label!=='string'||!a.label.trim()||a.label.length>24||a.age<6||a.age>=18)))fail();
    if(x.origin&&(typeof x.origin.settlement!=='string'||typeof x.origin.family!=='string'))fail();
    if(x.studentDebt!=null&&!finite(x.studentDebt,0,1e12))fail();
    if(x.mortgage&&(!finite(x.mortgage.balance,0,1e12)||!finite(x.mortgage.rate,0,.2)||!finite(x.mortgage.annualPayment,0,1e10)||!finite(x.mortgage.yearsLeft,0,50)))fail();
    if(x.properties&&(!Array.isArray(x.properties)||x.properties.length>5||x.properties.some(p=>!p||typeof p.id!=='string'||typeof p.name!=='string'||!province(p.pref)||typeof p.city!=='string'||!['self','rent','vacant'].includes(p.use)||!finite(p.value,0,1e11)||!finite(p.purchasePrice,1,1e11)||p.loan&&(!finite(p.loan.balance,0,1e12)||!finite(p.loan.rate,0,.2)||!finite(p.loan.annualPayment,0,1e10)||!finite(p.loan.yearsLeft,0,50)))||new Set(x.properties.map(p=>p.id)).size!==x.properties.length))fail();
    if(x.car&&(typeof x.car.name!=='string'||!finite(x.car.value,0,1e9)||!finite(x.car.purchasePrice,1,1e9)))fail();
    if(x.assetHistory&&(!Array.isArray(x.assetHistory)||x.assetHistory.length>2000||x.assetHistory.some(a=>typeof a.text!=='string'||!finite(a.delta,-1e12,1e12))))fail();
    if(x.queer&&(typeof x.queer.enabled!=='boolean'||!['self','admirer'].includes(x.queer.type)||!['gay','straight'].includes(x.queer.orientation)||!x.queer.out||Object.entries(x.queer.out).some(([k,v])=>!['friends','family','work'].includes(k)||!['support','strained'].includes(v))||x.queer.openToBoth!=null&&typeof x.queer.openToBoth!=='boolean'||x.queer.pending!=null&&!['friends','family','work'].includes(x.queer.pending)))fail();
    const locations=[x,...x.trail,...(x.properties||[]),x.spouse?.maritalHome,x.fam.address].filter(Boolean);
    if(locations.some(p=>!G.CNEconomy.validCountySeat(p)||p.town!=null&&!G.CNEconomy.validTown(p)))fail();
    if(x.birthTown!=null&&(x.birthVillage!=null||x.origin?.settlement!=='镇区'||!G.CNEconomy.validTown(G.CNEconomy.birthAddress(x))))fail();
    if(x.startingAbilities!=null&&x.startingAbilities!==2)fail();
    if(x.learningStart!=null&&(!Number.isInteger(x.learningStart)||
      x.learningStart<(x.startingAbilities===2?5:24)||x.learningStart>(x.startingAbilities===2?50:68)))fail();
    if (x.birthVillage != null) {
      const v=x.birthVillage;
      if(typeof v !== 'object' || !/^\d{12}$/.test(v.code) || ['county','town','village'].some(k=>typeof v[k]!=='string'||v[k].length>100) || !v.village || x.origin?.settlement==='城区') fail();
    }
    if (G.CNVillageFamily && !G.CNVillageFamily.valid(x)) fail();
    if (G.CNMarket && !G.CNMarket.valid(x)) fail();
    if (G.CNWorkshop && !G.CNWorkshop.valid(x) || G.CNCareStory && !G.CNCareStory.validate(x)) fail();
    if (x.log.some(e => e.effect != null && (!text(e.effect) || e.effect.length > 500))) fail();
    x.version=D.version;G.CNLocal.normalize(x);return attachR(x);
  }
  function act(l,id){const before={...l.stats};const ok=G.CNLocal.act(l,id,log);if(ok){slowProgress(l,before,null,true);clampStats(l);snapshot(l);}return ok;}
  function transact(l,action,args){const before={...l.stats};const result=['marketStart','marketBuy','marketSell','marketClose'].includes(action)?G.CNMarket.transact(l,action,args,log):['invest','redeem'].includes(action)?G.CNFinance.transact(l,action,args,log):['adopt','gift'].includes(action)?G.CNFamily.request(l,action,args,log):action==='jobSearch'?G.CNCareer.requestSearch(l):action==='resign'?G.CNCareer.requestResign(l):['study','moveCity','wellbeing','exploreInterest'].includes(action)?G.CNLocal.spend(l,action,args,log):G.CNAssets.transact(l,action,args,log);if(result.ok){G.CNAssets.clearAffordableDebt(l,log);slowProgress(l,before,null,true);clampStats(l);snapshot(l);}return result;}
  function peers(l,maxAge=120){return Array.from({length:5},(_,i)=>{const date=`${l.born.y}-${String(l.born.m).padStart(2,'0')}-${String(l.born.d).padStart(2,'0')}T12:00:00+08:00`;return runAuto(createLife({seed:(l.seed+Math.imul(i+1,2654435761))>>>0,date}),maxAge);});}
  function settleDebts(l){const ok=G.CNAssets.clearAffordableDebt(l,log);if(ok){clampStats(l);snapshot(l);}return ok;}
  G.CNEngine={integerStats,birthplace,trailPlace,sameHome,settleDebts,transact,assetOptions:G.CNAssets.options,assetTotals:G.CNAssets.totals,privateOptions:G.CNQueer.options,requestPrivate:G.CNQueer.request,createLife,step,pendingDecisions,resolve,autoChoice,runAuto,serialize,hydrate,statusLabel,money,nameOf,province,place,qx,act,peers,actionOptions:G.CNLocal.actionOptions,achievements:G.CNLocal.achievements,cityProfile:G.CNLocal.cityProfile,supportedVersions:['cn-0.1.0','cn-0.2.0',D.version],version:D.version};
})(typeof window !== 'undefined' ? window : globalThis);
