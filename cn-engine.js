/* 基于 1injp 的种子随机数及人生状态结构扩展的中国现代模式。MIT，见 LICENSE。 */
(function (G) {
  const base = G.LifeEngine, D = G.CN_DATA;
  const clamp = (n,a=0,b=100) => Math.max(a,Math.min(b,n));
  const nameOf = l => l.name.sei+l.name.mei;
  const place = (pref,city) => pref===city+'市'?pref:pref+city+(city.endsWith('市')?'':'市');
  const originalMethods=new WeakMap();
  function domainRandom(l,domain){
    const methods=originalMethods.get(l.r);
    if(!G.CNThreads||!methods||Object.keys(methods).some(key=>methods[key]!==l.r[key]))return l.r;
    return G.CNThreads.random(l,domain);
  }
  function attachR(l) {
    const raw = base.R(l.seed); for(let i=0;i<(l.rngCount||0);i++) raw();
    const r=()=>{l.rngCount=(l.rngCount||0)+1;return raw();};
    r.pick=a=>a[Math.floor(r()*a.length)]; r.int=(a,b)=>a+Math.floor(r()*(b-a+1)); r.chance=p=>r()<p;
    r.norm=(m=0,s=1)=>m+s*Math.sqrt(-2*Math.log(Math.max(r(),1e-12)))*Math.cos(2*Math.PI*r());
    r.wpick=(a,fn)=>{let x=r()*a.reduce((s,v)=>s+fn(v),0);return a.find(v=>(x-=fn(v))<=0)||a[a.length-1];};
    originalMethods.set(r,{...r});
    l.r=r; return l;
  }
  function log(l,c,t,tone='neutral',note='') {
    if(c!=='history')t=G.CNEras?.wording(l,t,c)??t;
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
    if(o.opening==='lamp')o={...o,settlement:'urban'};
    const l=attachR({version:D.version,seed:o.seed>>>0,rngCount:0});const r=l.r;
    const p=province(o.pref)||r.wpick(D.provinces,p=>p.estimatedBirths*(o.settlement==='rural'?p.ruralShare:['urban','town'].includes(o.settlement)?1-p.ruralShare:1));
    const sex=o.sex||(r()<.515?'M':'F');
    let city=p.cities.includes(o.city)?o.city:r.pick(p.cities);
    const drawnRural=r.chance(p.ruralShare),rural=o.settlement==='rural'||(!o.settlement&&drawnRural),wealth=r.norm(0,.65);
    const geo=G.LifeEngine.R(l.seed ^ 0x56494c4c), villages=G.CNVillages?.byCity;
    if(rural && villages && !villages[city]?.length) {
      const available=p.cities.filter(c=>villages[c]?.length);
      if(available.length) city=geo.pick(available);
    }
    const candidates=rural && villages?.[city], village=candidates?.length ? {...(o.linked&&o.villageCode&&candidates.find(item=>item.code===o.villageCode)||geo.pick(candidates))} : null;
    let town=null;
    if(!rural&&(o.settlement==='town'||!o.settlement&&G.CNQueer.draw(l.seed,0x544f574e)<.22)){
      const towns=G.CNVillages?.townsByCity;
      const cities=p.cities.filter(c=>towns?.[c]?.length);
      if(towns?.[city]?.length||cities.length){
        if(!towns[city]?.length)city=geo.pick(cities);
        town={...(o.linked&&o.townCode&&towns[city].find(item=>item.code===o.townCode)||geo.pick(towns[city]))};
      }
    }
    const localHospital=village?.county?.endsWith('县')?'县城的综合医院产科':village?.county?.endsWith('区')?'区里的综合医院产科':'附近的综合医院产科';
    const facilities=rural?[localHospital,'当地妇幼保健院产科','市里的综合医院产科','有产科的中心卫生院']:['当地妇幼保健院产科','附近的综合医院产科','市妇幼保健院产科'];
    const facility=base.R(l.seed ^ 0x42495254).pick(town?['县里的妇幼保健院产科','县里的综合医院产科','有产科的中心卫生院']:facilities);
    const date=new Date(o.date||Date.now()),parentIncome=G.CNHousehold.birthIncome({rural,town,province:p.name,wealth});
    if(Number.isInteger(o.eraYear)&&o.eraYear>=1949&&o.eraYear<=new Date().getFullYear()){
      const month=date.getMonth();
      date.setFullYear(o.eraYear);
      if(month!==date.getMonth())date.setDate(0);
    }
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
    if(town){
      if(l.wealth>=-.6&&l.wealth<=.65)l.origin.family='镇上的普通家庭';
      l.fam.father.job.title=geo.pick(['食品厂包装工','镇上五金店老板','县城客运司机','镇里供电所维修工']);
      l.fam.mother.job.title=geo.pick(['镇上药房店员','早点店经营者','中心小学后勤','就近工厂质检员']);
    }
    G.CNVillageFamily?.create(l);
    if(l.villageFamily){
      l.fam.parentHH=G.CNHousehold.birthIncome({rural,province:p.name,wealth,livelihood:l.villageFamily.kind});
      l.fam.estate.cash=Math.round(l.fam.estate.cash*l.fam.parentHH/Math.max(1,parentIncome));
    }
    G.CNEras?.ensure(l,o.eraYear);
    log(l,'birth',`${l.born.y} 年 ${l.born.m} 月 ${l.born.d} 日，你出生在${birthplace(l)}。${sex==='M'?'男孩':'女孩'}，${Math.round(l.born.weight*1000).toLocaleString('zh-CN')} 克。`,'good','出生省份按估算出生数加权，乡村占比参考地区常住人口，镇区用游戏抽样，具体家庭随机生成。');
    if(o.opening==='workshop'&&rural)l.flags.workshopOpening=true;
    if(o.opening==='afterSchool'||o.opening==='workshop'&&!rural)l.flags.afterSchoolOpening=true;
    if(o.opening==='lamp')l.flags.lamp=true;
    if (o.linked||l.flags.lamp||!G.CNCareStory?.birth(l,log,o.opening)) log(l,'family',(G.CNVillageFamily?.birthText(l)||`你和父母住在${l.fam.home}里。`)+`这个家庭的年可支配收入约为${money(l.fam.parentHH)}。`,'neutral',l.fam.incomeModel==='historical'?'按出生那年父母的工作和当地收入估算。':'家庭年可支配收入参考本省城乡居民统计，按家庭成员与生计近似折算。');
    if(r.chance(G.CNFamily?.siblingChance?.(l)??.33)) l.fam.siblings.push({name:r.pick(D.given[r.chance(.5)?'M':'F']),age:r.int(2,7)});
    G.CNLocal.init(l);
    G.CNPeople?.ensure(l);
    G.CNPursuits?.ensure(l);
    if(!o.linked)G.CNHistory?.birth?.(l,log,!!o.eraYear);
    l.origin.familyIncome=l.fam.parentHH;
    l.origin.parentJobs={father:l.fam.father.job.title,mother:l.fam.mother.job.title};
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
    G.CNCareer.hire(l,{title,kind:type,income:G.CNEconomy.startingPay(l,type,k)});
    log(l,'work',`你成为一名${title}，第一年的收入约为${money(l.income)}。`,'good');
  }
  function dec(l,id,title,text,options) {
    return {id,title,text,options:options.map((o,i)=>({...o,i,hint:integerStats(o.hint.replace(/(知识|社交) \+(\d+(?:\.\d+)?)/g,(_,label,n)=>label+' +'+Math.min(Math.round(100)-Math.round(l.stats[label==='知识'?'know':'social']),choiceGain(label==='知识'?'know':'social',Number(n),socialFactor(l)))))}))};
  }
  function earlySchoolExit(l){
    if(l.sex!=='F'||l.birthTown||l.origin.settlement==='城区'||!G.CNSociety.parentsAlive(l))return false;
    const median=G.CNEras?.familyBenchmark?.(l)??G.CNHousehold.birthIncome({province:l.birthPref,rural:true,wealth:0});
    return G.CNHousehold.currentIncome(l)<=median*.6&&G.CNQueer.draw(l.seed,0x44524f50)<.45;
  }
  function schoolExitDecision(l){
    return dec(l,'zhongkao','家里问你能不能先不读高中','中考结束，家里在算下学期的费用。钱一时凑不齐，大人问你愿不愿意等满 16 岁在镇上找活。班主任的电话你还留着。',[
      opt('问老师有没有助学名额，争取继续读高中','继续争取高中录取，知识 +3',()=>{
        const result=G.CNEducation.enterHighSchool(l);l.stats.know+=3;return '你请班主任帮你问了助学金怎么申请，继续填了高中志愿。'+result;
      }),
      opt('先读家附近的中职，学一门技能','继续在校，保留升学和就业两条路',()=>{
        l.edu.stage='voc';l.edu.label='中等职业学校';l.edu.school=l.city+'某职业学校';l.stats.know+=5;
        return '你选了家附近的中职，放学还能回家。第一次进实训室，老师让你先挑一个想学的工位。';
      },2),
      opt('先不读高中，满 16 岁以后找工作','初中学历，下一年开始求职',()=>{
        l.flags.earlyWork=true;l.eduDone='初中';l.flags.degree='初中';l.edu.stage='training';l.edu.label='初中毕业，等待就业';
        return '你等满 16 岁再找工作。临走前，班主任把号码抄给你，说以后想回来读书还能问他。';
      },6)]);
  }
  function earlyJob(l){
    if(!l.flags.earlyWork||l.age<16||l.age>17||l.done.earlyJob)return null;
    const work=(title,coefficient)=>()=>{getJob(l,'basic',[title,coefficient]);return '你问清几点上班、哪天发薪，签了合同。这是你的第一份正式工作。';};
    return [dec(l,'earlyJob','第一次正式找工作','满 16 岁以后，你在镇上问到两份白班。文印店愿意教你用机器，另一家门店缺人理货和看柜台。',[
      opt('去文印店做日间助理','办好入职手续，开始领取工资',work('文印店助理',.82),2),
      opt('去家附近的门店做日间店员','办好入职手续，可继续住家里',work('门店日间店员',.8),2),
      opt('改变主意，报名读中职','暂缓就业，恢复在校学习',()=>{
        delete l.flags.earlyWork;l.edu.stage='voc';l.edu.label='中等职业学校';l.edu.school=l.city+'某职业学校';
        return '班主任帮你问到中职还有名额。你看过学什么以后，决定先去报到。';
      })])];
  }
  function socialDecision(l){
    const [title,text,accept,activity,role,format,spoken]=[
      ['吃饭时，隔壁一桌也在拼桌','周末小馆只剩一张大桌子，同事问你愿不愿意和几位没见过的人拼桌。','过去拼个桌，聊聊近况','你和同桌的人换着推荐各自最爱的一道菜，吃完还站在店外聊了一阵。','同事介绍的朋友','line','我们订的店没小桌了，能跟隔壁那几个人拼一桌。你要是来，我给你留把椅子。'],
      ['一场业余球赛临时缺人','朋友原本凑齐的球赛少了一个人，问你能不能来凑个数，顺便认识常来打球的人。','去打球，和新队友磨合','你起初忘了对方习惯站哪边，打了两回合才配合起来。散场时有人问你下次还来不来。','球友','call','喂，下午那场球少一个人。你能来吗？鞋和水自己带就行。'],
      ['旧物交换摊留出一个空位','周末有人组织旧物交换，朋友邀你搭把手。有人拿着老唱片，有人只带来几本看完的书。','去换样东西，帮忙看一会儿摊','你把一本旧书换成了别人做的书签，还约了摊友下回一起看新来的书。','旧物摊的朋友','notice','周六旧物交换。欢迎带上闲置书、唱片或小物件。愿意帮忙看摊的，请在入口登记。'],
      ['朋友手里多了一张电影票','有人临时有事，朋友问你想不想一起看片，散场以后还能去附近走一走。','去看电影，散场后再聊聊','你们走了两条街才把电影聊完。有人和你最喜欢的是同一段，顺手交换了联系方式。','影友','line','有人临时来不了，我这儿剩张电影票。你想来吗？看完附近还有店开着。'],
      ['邻居在楼下招呼你去搭把手','大家正在搬活动桌，楼道里有几张椅子还没摆好。一位邻居说，忙完会留点茶点给帮忙的人。','帮忙摆桌，和邻居认识一下','你们放好最后一把椅子，一边喝茶一边聊起各自是什么时候搬来的。','邻居','sheet'],
      ['一个周末的小队在找同行的人','朋友打算沿着附近的一条步道走走，问你要不要加入。路不远，走半程也可以。','一起出门，到半路再决定走多远','有人认路，有人带水。你们停下拍照时才慢慢聊起各自平常的生活。','徒步伙伴','call','周日我们走河边那条步道。你来不来？走半程就有站，想先回去也行。']
    ][Math.floor(G.CNQueer.draw(l.seed,0x534f4331)*6)];
    const d=dec(l,'social',title,text,[
      opt(accept,'社交 +8，有机会认识新朋友或对象',()=>{
        l.stats.social+=8;
        if(l.r.chance(.2+l.stats.social*.007)&&G.CNSociety.meet(l,role))return activity+' '+l.romance.candidate.name+'想找时间和你单独聊聊。';
        const p=G.CNSociety.addContact(l,'social-'+l.age,role);
        return activity+(p?' 你记下了'+G.CNSociety.personLabel(p,l)+'的名字。':'');
      },2),
      opt('把这天留给自己','心情 +5',()=>{l.stats.happy+=5;return '你为这天留出一点空白。睡够以后，做的第一件事是慢慢吃一顿早饭。';}),
      opt('这次先婉拒，下次再约','保留自己的时间',()=> '你说今天实在走不开，等忙过这几天，换你来约。')]);
    const friend=l.friends.filter(p=>p.alive&&l.age>=G.CNSociety.firstSeen(p)&&!G.CNSociety.isPartnerContact(l,p)).at(-1);
    const from=friend?G.CNSociety.personLabel(friend,l):'活动发起人';
    if(format==='notice')d.presentation={kind:'notice',doc:'周末旧物交换',from:'公告栏',msgs:[spoken]};
    else if(format!=='sheet')d.presentation={kind:format,from,msgs:[spoken]};
    else d.presentation={kind:'sheet'};
    return [d];
  }
  function pendingDecisions(l){
    return nextDecisions(l).filter(d=>G.CNEras?.adapt(l,d)!==false);
  }
  function nextDecisions(l) {
    if(!l.alive)return [];
    const a=l.age,s=l.stats,kit={dec,opt,log,getJob};
    const arc=G.CNCareerArcs;
    if(arc?.confined(l))return arc.follow(l,kit)||[];
    const missingChild=G.CNMissingChild?.decisions(l,{dec,opt});if(missingChild)return missingChild;
    const care=G.CNCareStory?.decisions(l,{dec,opt});if(care)return care;
    const villageFamily=G.CNVillageFamily?.decisions(l,{dec,opt});if(villageFamily)return villageFamily;
    const people=G.CNSociety?.decisions(l,{dec,opt,log});if(people)return people;
    const move=l.villageFamily;
    if(a>=5&&a<=6&&move?.route==='moved'&&l.trail.at(-1)?.age===a&&!l.done.villageMoveNotice){
      const title='你搬到'+move.destination.city+'了';
      const notice=dec(l,'villageMoveNotice',title,'接下来，你和在这边工作的家人一起住。家里已经找好了住处，也问清了小学报到的日子。',[opt('知道了','',()=>{})]);
      notice.acknowledge=true;
      notice.presentation={kind:'sheet',acknowledge:true};
      return [notice];
    }
    const shared=G.CNThreads?.decisions(l,kit);if(shared)return shared;
    const family=G.CNFamily?.decisions(l,{dec,opt,log});
    if(family&&family[0]?.id!=='gift_friend_once')return family;
    const follow=arc?.follow(l,kit);if(follow)return follow;
    if(family)return family;
    const parentCare=G.CNParentCare?.decisions(l,kit);if(parentCare)return parentCare;
    const studying=G.CNStudy.decisions(l,kit,false);if(studying)return studying;
    const education=G.CNEducation?.decisions(l,kit);if(education)return education;
    const academic=G.CNLocal.academicDecisions(l,kit);if(academic)return academic;
    if(l.workshop&&a>=21&&a<=23){
      const returnToWorkshop=G.CNWorkshop?.decisions(l,kit);if(returnToWorkshop)return returnToWorkshop;
    }
    const schoolFamily=G.CNHousehold.studentDecision(l,kit);if(schoolFamily)return schoolFamily;
    const eliteStory=G.CNEliteCampuses?.decisions(l,kit);if(eliteStory)return eliteStory;
    const research=G.CNAcademics?.research(l,kit);if(research)return research;
    const internship=G.CNAcademics?.internships(l,kit);if(internship)return internship;
    const campusStory=G.CNCampusStories?.decisions(l,kit);if(campusStory)return campusStory;
    if(!arc?.active(l)&&l.flags.familyCrisisAge!==a&&!G.CNSociety.bereaved(l)){
      const historical=G.CNHistory?.decisions?.(l,kit);if(historical)return historical;
    }
    if(!arc?.active(l)&&!l.employment?.pending&&!l.done.retirement){
      const retirement=G.CNPension.retirementDecision(l,kit);
      if(retirement)return retirement;
    }
    const career=G.CNCareer?.decisions(l,kit);if(career)return career;
    const leaving=earlyJob(l);if(leaving)return leaving;
    const queer=G.CNQueer.decisions(l,kit);if(queer)return queer;
    if(a===15&&!l.done.zhongkao&&earlySchoolExit(l))return [schoolExitDecision(l)];
    if(a===15&&!l.done.zhongkao)return [dec(l,'zhongkao','中考成绩出来了','班主任把高中和中职的招生页发给大家。你可以接着上学，也可以先学一门手艺。',[
      opt('继续读高中','继续高中课程，准备高考',l=>{const text=G.CNEducation.enterHighSchool(l);s.know+=3;return text;},2),
      opt('选择职业学校','学习技能，毕业后可就业或继续升学',l=>{l.edu.stage='voc';l.edu.label='中等职业学校';l.edu.school=l.city+'某职业学校';s.know+=5;return '你去中职报到。实训第一天，老师教你认设备，一轮下来你也上手试了。';}),
      opt('暂缓升学，先学技能','在家庭支持下学习；成年后再正式就业',l=>{l.edu.stage='training';l.edu.label='技能学习';l.edu.school='技能培训';l.flags.earlySkill=true;s.happy+=3;return '你没再填学校，先报名学门手艺。学到能独立上手，再看能去哪儿工作。';})])];
    const marriage=G.CNFamily.marriage(l,{dec,opt,log});if(marriage)return marriage;
    if(a>=28&&l.partner&&!l.partner.distance&&a-l.partner.sinceAge>=2&&l.flags.familyMilestoneAge!==a&&l.flags.familyCrisisAge!==a&&l.partner.sex===l.sex&&!l.done.commitment)return [dec(l,'commitment','要不要认真谈谈一起住？',`${l.partner.name}问起下一份房租，接着问你们要不要长久住在一起。你想先把自己的打算说清楚。`,[
      opt('成为长期伴侣，一起生活','共同生活与开支；记录为伴侣承诺',l=>{l.spouse={...l.partner,union:'partnership',marriedAge:l.age};l.flags.familyMilestoneAge=l.age;l.partner=null;s.happy+=10;s.social+=6;return `你和${l.spouse.name}决定长期一起过。你们把房租怎么算、有一方生病谁能请假，都提前谈了。`;},2),
      opt('保持交往，慢慢来','尊重彼此节奏',l=>'你们先照常约会，各住各的。等两个人都愿意再谈同住。'),
      opt('结束这段关系','诚实告别，各自出发',l=>{G.CNSociety.rememberEx(l,l.partner);l.partner=null;l.flags.familyCrisisAge=l.age;s.happy-=3;return '两个人对同住的打算差得太远。你们把想说的话讲完，这次决定分开。';})])];
    const birth=G.CNFamily.birthDecision(l,kit);if(birth)return birth;
    const turningPoint=l.year>=2012&&arc?.entry(l,kit);if(turningPoint)return turningPoint;
    if(!arc?.active(l)&&!arc?.runningBusiness(l)){
      const workStory=l.year<1990?G.CNEras?.advancement(l,kit):G.CNWorkStories?.advancement(l,kit);if(workStory)return workStory;
    }
    if(!arc?.active(l)&&!l.done.housing&&l.flags.familyMilestoneAge!==a&&l.flags.familyCrisisAge!==a&&!G.CNSociety.bereaved(l)&&G.CNAssets.canOfferHousing(l))return [G.CNLocal.housing(l,{dec,opt})];
    if(a>=72){
      const relative=[l.spouse,l.partner,...l.kids,...l.fam.siblings].find(p=>p&&p.alive!==false);
      const grandchild=l.kids.find(k=>k.grandchild)?.grandchild;
      const close=relative?.name||(l.fam.father.alive?'爸爸':l.fam.mother.alive?'妈妈':grandchild?.name);
      const place=l.rural?'村口晒谷场边':'小区活动室门口';
      if(!l.done.later){
        const options=[];
        if(close)options.push(opt('和'+close+'留些相处的时间','社交 +6，心情 +4',()=>{
          l.flags.laterPlan='family';s.social+=6;s.happy+=4;
          return '你跟'+close+'定了个方便说话的时间。在一个地方的时候，就约到饭桌边聊。';
        },2));
        if(l.friends.length<30)options.push(opt('去'+place+'参加散步小组','结识一位散步伙伴，社交 +5',()=>{
          const r=base.R(l.seed^0x4e454947),sex=r.pick(['F','M']),name=r.pick(D.surnames)+r.pick(D.given[sex]);
          l.friends.push({id:'later-walker',role:'散步伙伴',name,sex,ageDiff:-r.int(0,6),alive:true,lastContactAge:l.age});
          l.flags.laterPlan='walk';s.social+=5;
          return '在'+place+'，'+name+'先跟你打了招呼。走到半路两个人都想坐一会儿，约好下回也照这个速度走。';
        },2));
        options.push(opt('把自己的兴趣继续下去','知识 +6，心情 +5',()=>{
          l.flags.laterPlan='interest';s.know+=6;s.happy+=5;
          return '你在日历上给自己的爱好留了半天。这个下午有人来约别的事，你也能直接告诉对方哪天再约。';
        }),opt('照自己的节奏，写几页人生记录','心情 +6，留下自己的故事',()=>{
          l.flags.laterPlan='solo';l.flags.memoir=true;s.happy+=6;
          return '你找了本空本子。第一行先写今天吃过的早饭，第二行才写自己还记得小时候谁做过同样的东西。';
        }));
        return [dec(l,'later','周三下午，要不要和人约一下？','周三下午原本有事，临时取消了。你翻到那一格，想看看这半天能怎么过。',options)];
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
          s.happy+=4;return '你记了今天的一件事。写完没翻页，把剩下的位置留到下次。';
        }),opt('去看看附近最近有什么活动','社交 +3，心情 +2',()=>{
          s.social+=3;s.happy+=2;return '你路过'+place+'，停下来听大家商量下一次活动的时间，把日子记在了手边。';
        }));
        return [dec(l,'laterReturn','还记得那年约过的下午吗？',text,options)];
      }
    }
    const count=l.choices.filter(choice=>choice.age===a).length;
    if(count){
      if(count>=2||G.CNSociety.bereaved(l)||l.flags.familyCrisisAge===a||arc?.active(l))return [];
      // Give a closing window one more chance. Ordinary scenes still wait for a quieter year.
      const closingTutoring=(a===14||a===17)&&G.CNEducation.tutoring(l,kit);
      if(closingTutoring)return [closingTutoring];
      const closingYouth=a===17&&G.CNYouthStories?.decisions(l,kit);
      if(closingYouth)return closingYouth;
      if(l.flags.worldChoice?.age===a-2){
        const world=G.CNWorld?.choices(l,kit);if(world)return world;
      }
      if(a===25||a===37||l.choices.some(c=>c.id==='adultPlan'&&a===Math.max(26,c.age+3)+2)){
        const timed=G.CNLocal.timedDecisions(l,kit);if(timed)return timed;
      }
      return [];
    }
    if(l.flags.quietAge===a)return [];
    const contact=G.CNLocal.schoolContact(l,kit);if(contact)return contact;
    if(!G.CNSociety.bereaved(l)&&l.flags.familyCrisisAge!==a){
      const newStory=G.CNHistory?.moments?.(l,kit)||G.CNWealth.scenes?.(l,kit)||G.CNPeople?.decisions(l,kit)||G.CNPursuits?.decisions(l,kit)||G.CNEras?.decisions(l,kit)||G.CNLiving?.decisions(l,kit);
      if(newStory)return newStory;
    }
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
    for (const [key, label] of Object.entries({health:'健康', happy:'心情', know:'知识', social:'社交', savings:'存款', debt:'借款', income:'年收入'})) {
      const delta = Math.round(after[key])-Math.round(before[key]);
      if (delta) changes.push(label + (delta > 0 ? ' +' : ' −') + Math.abs(delta).toLocaleString('zh-CN') + (['savings','debt','income'].includes(key) ? ' 元' : ''));
    }
    if (after.city !== before.city) changes.push('迁居' + after.city);
    if (after.job !== before.job && after.job) changes.push((before.job?'转任':'入职') + after.job);
    if (after.school !== before.school && after.school && !after.job) changes.push(after.school);
    return changes.join(' · ');
  }
  function resolve(l,d,i) {
    if(l.done[d.id])return;const o=d.options.find(o=>o.i===i);if(!o)throw new Error('无效选择');
    if(d.acknowledge){l.done[d.id]=true;return;}
    l.done[d.id]=true;l.choices.push({age:l.age,id:d.id,option:i,label:o.label});
    const beforeChoice=choiceState(l);
    const before=l.savings,booked=l.finances?.balance||0,social=socialFactor(l);
    const childrenBefore=l.kids.length,wasMarried=!!l.spouse;
    let t=drawFor(l,'choice:'+d.id,()=>o.apply(l));
    if(l.kids.length>childrenBefore&&G.CNHistory)t=(t||'')+G.CNHistory.welcome(l,childrenBefore);
    slowProgress(l,beforeChoice,social);
    G.CNLocal.normalize(l);if(l.spouse&&!wasMarried)G.CNWealth.join(l,log,true);G.CNAssets.clearAffordableDebt(l,log);
    if(l.finances&&l.finances.year===l.year){const extra=before-l.savings+(l.finances.balance-booked);l.finances.other=(l.finances.other||0)+extra;l.finances.expense+=extra;l.finances.balance-=extra;}
    clampStats(l);
    if(t) {
      log(l,'choice',t,'choice');
      l.choices[l.choices.length-1].logIndex=l.log.length-1;
      G.CNHistory?.connect(l,d.id,l.log.at(-1));
      const effect=choiceEffect(beforeChoice,l);
      if(effect) l.log[l.log.length-1].effect=effect;
    }
    snapshot(l);
  }
  function drawFor(l,domain,action){
    if(!G.CNThreads)return action();
    const original=l.r;
    l.r=domainRandom(l,domain);
    try{return action();}finally{l.r=original;}
  }
  const autoChoice=(l,d)=>drawFor(l,'auto:'+d.id,()=>l.r.wpick(d.options,o=>Math.max(0,o.w)).i);
  function clampStats(l){for(const k in l.stats)l.stats[k]=clamp(l.stats[k]);l.income=Math.round(Math.max(0,l.income));l.savings=Math.round(l.savings);l.debt=Math.round(Math.max(0,l.debt));}
  const stories={
    baby:[
      '你伸手够刚洗完的衣服，先抓到一只湿袖子。大人把衣架往上挪了一点。',
      '发圈掉到地上，大人弯腰捡给你。你攥了一会儿，又把它抛在原来的地方。',
      '睡醒时，你先用脚碰了碰旁边那件衣服，才扶着床边坐起来。',
      '有人给你捡了片窄叶子。吃饭的时候你还抓着它，连勺都不肯换手拿。',
      '手里的纸带一开始垂着。你把胳膊伸出门，纸带突然往外抖了一下。',
      '出门非要拿那个空袋子。到家时，袋子里有一包刚买的馒头，你一路没肯放。',
      '门外的脚步在门前停住。你还没听见开锁，就抬手指向那里。',
      '大人唱到同一句又忘了词。你跟着拉长音，下一句还是一起哼过去。'],
    child:[
      '课间打球正缺个人，你站过去替了一轮。上课铃一响，球就滚进了桌底。',
      '放学路上，烤红薯的炉子刚搬出来。你经过两次，第二次才问多少钱。',
      '班里轮到你分练习本。发错一本，同桌帮你找到了封面上那个写得很小的名字。',
      '家人带你坐高铁。车进隧道时，窗玻璃里突然能看见隔壁座的人。',
      '中秋的月饼切成了好几小块。你挑完最爱吃的，给还没来的人留了一份。',
      '放学下雨，你在门口看了几眼才认出家人。平常在用的那把伞被借走了。',
      '朋友说搬家以后还走原来的路来看你。你们先约好下次在校门口等。'],
    teen:[
      '晚自习下楼，你和同学聊起各自想报的学校。说到最后一站，才发现两人想去的地方不一样。',
      '有件事你还没想好怎么跟家里说。同学问起来，你说等放学后再聊。',
      '运动会上你替朋友喊了半程。等对方跑回来，你一开口才发现声音已经哑了。',
      '旧书中夹着一张买书那年的小票。你顺着背面的字找到原主人，才知道还有一本下册。',
      '错题前半段你都写对了。老师指着算式，让你从唯一跳过去的那一步重算。',
      '毕业合照刚开始拍，后排有人没站稳。第二张按快门时，前后两排都在笑。',
      '有首歌你反复听到最后一句。第二天同学问，你只记得其中一段，又把它找了出来。'],
    young:[
      '第一次自己交水电费，你把下次缴费的日期记进了手机。',
      '夜宵店老板已经开始摞椅子。你和朋友把最后半碟菜吃完，约了下回谁去谁家。',
      '回家的票终于买到了。你先把到站时间发给家里，再去找行李箱。',
      '你照着以前见过的做法做菜，出锅后拍张照片发到家庭群。有人回消息问，是不是忘了放葱？',
      '这天你比平时走得早，正好赶上路口卖饭的人还没收摊。',
      '你打电话问起小时候学校门口那棵树。家人说早就换了一棵，自己也差点没认出来。',
      '短途旅行只带了一个包。到站后，你先找准回来的检票口，才出站去吃饭。',
      '你把手头的钱分出一点存起来，顺手在备忘录上记下每月还想存多少。'],
    adult:[
      '除夕饭刚吃完，你开始查回去的车。借钥匙、拿药的事，现在家里都先问你。',
      '好久没见的朋友只有半天有空。你把别的行程挪开，约在两个人都不用转车的地方。',
      '清手机照片时，连翻几页都是好几年前住的房子。你把能认出来的那几张留了下来。',
      '晚饭后你和家人下楼走了一圈。路过早餐店时才想起来，明天没人能起早买早饭。',
      '体检报告出来，你先记下复查日期。这几天到了之前总拖过的点，就把灯关了。',
      '你在超市选了好一阵。回家炒完菜，发现味道最好的还是摊主顺手送的那把葱。',
      '聚会上有人提起一件旧事。四个人抢着讲，只有最后来的那位还记得到底发生在哪一年。',
      '用了多年的东西坏了。你把还能用的部分装回去，发现花一点钱就能接着用。'],
    old:[
      '早晨到公园，平常坐的长椅已经有人。那人认出你，往旁边留了一段位置。',
      '翻到一张老照片，你刚想问拍照的是谁，才发现手指压着背面的签名。',
      '天气难得好，你把书挪到窗边读。太阳出来时，已经读过原先夹书签的那一页。',
      '家里人发来合照，你放大了看，最先认出的还是那个老爱站在最边上的人。',
      '晚辈来问那道菜怎么做。你念到第三步，特地让他记一句，火别开得太大。',
      '你和老朋友喝茶，提起年轻时走过的一条路。摊开地图找了半天，两个人才指到旧站的位置。',
      '楼下花刚开。你回家的时候停下来认了一遍，打算明天出来再看一眼。']
  };
  function qx(sex,a){if(a===0)return .0028;if(a<15)return .00012;return Math.min(.96,1-Math.exp(-(sex==='M'?.000024:.000016)*Math.exp(a/10)));}
  function dailyScenes(life,group){
    if(life.year>=2012)return stories[group];
    const common=stories[group].filter(text=>!/高铁|手机|发到家庭群|发给家里|备忘录|你打电话|超市|水电费|放大了看|网购|发来合照/.test(text));
    if(group==='child')common.push('你提着两个空瓶去打酱油。路上试了三回，发现让它们碰一下就能敲出两种声音。');
    if(group==='young')common.push('回家的火车开到半道停了。你把窗户往上抬了一格，等人从外头递进来一兜橘子。','你试着做了一回家里的菜。快吃完了才想起来，刚才切好的葱还在案板上。');
    if(group==='adult')common.push('换季收东西，摸到一张发黄的车票。上面那两个地名，你已经好多年没念过了。');
    return common;
  }
  function step(l){
    if(!l.alive||pendingDecisions(l).length)return false;
    const yearStart=l.log.length;
    const s=l.stats;l.age++;l.year=l.born.y+l.age;const a=l.age,openingSavings=l.savings,beforeAbility={...s};
    const random=domain=>domainRandom(l,domain);
    const r=random('growth'),health=random('health');
    delete l.calendar;
    const separated=G.CNMissingChild?.separated(l);
    if(!separated)G.CNVillageFamily?.year(l,log);
    if(a===3||a===4)G.CNLocal.kindergartenYear(l,log);
    if(a===6){
      l.edu={stage:'elem',label:'小学',school:l.town?l.town.name+'中心小学':l.rural?(l.birthVillage?.town||'乡镇')+'中心小学':l.city+'某小学'};
      const story=separated?'暂住的地方安排你到附近的小学读书。老师先帮你领了一套课本。':G.CNEveryday?.schoolStart(l);
      log(l,'school',story||'小学开学了。老师在门口招手，叫大家先到教室里坐。','good');
    }
    if(a===12){
      l.edu={stage:'jhs',label:'初中',school:l.town?l.town.name+'中学':l.rural?(l.birthVillage?.town||'乡镇')+'中学':l.city+'某中学'};
      log(l,'school',G.CNEveryday?.schoolStart(l)||'初中开学了，老师把新课表贴在黑板旁边。','good');
    }
    if(a<6)s.know+=.7*clamp(1-s.know/140,.4,1);
    if(a>=6&&a<18&&!l.job)s.know+=Math.max(0,r.norm(.85,.3))*clamp(1-s.know/130,.25,1);
    if(['univ','college','grad'].includes(l.edu.stage)&&a<=(l.flags.gradAge||22))s.know+=Math.max(0,r.norm(1.1,.35));
    const confined=G.CNCareerArcs?.confined(l);
    G.CNHistory?.year?.(l,log,separated||confined);
    drawFor(l,'school',()=>G.CNEducation.sitSchoolExam(l,log));
    if(l.job&&a>=18&&a<65)s.know+=.26*clamp(1-s.know/115,.12,1);
    if(!l.edu.funding&&a===(l.flags.gradAge||-1))log(l,'school',`你完成了${l.flags.degree||'技能'}学习，站在新的起点。`,'good');
    if(!separated)drawFor(l,'household',()=>G.CNFamilyChanges?.year(l,log));

    if(!confined){

      G.CNEras?.year(l,log);
      drawFor(l,'world',()=>G.CNWorld.year(l,log));
    }
    const careerRevenue=drawFor(l,'project',()=>G.CNCareerArcs?.year(l,log))||0;
    if(l.job&&!l.retired&&!confined){
      drawFor(l,'career',()=>G.CNCareer?.year(l,log));
      if(r.chance(.045)){const cost=G.CNPrices.cost(l,r.int(1000,7000));l.savings-=cost;log(l,'money',`计划外的支出让你花了${money(cost)}，你重新调整了这一年的预算。`,'neutral');}
    }

    G.CNParentCare?.year(l,log);
    drawFor(l,'budget',()=>G.CNLocal.year(l,{log,careerRevenue}));
    if(!confined&&!separated){G.CNWealth.year?.(l,log);G.CNLiving?.year(l,log);}
    if(!confined)G.CNHistory?.settle?.(l,log);
    if(l.flags.retireAt&&a>=l.flags.retireAt&&!l.retired&&!confined&&!G.CNCareerArcs?.active(l)){const wasWorking=!!l.job;G.CNPension.retire(l);log(l,'work',wasWorking?'你结束了全职工作。第一次不用定闹钟的周一，还是醒得很早。':l.income?'退休手续办完了，开始领养老金。':'你不再找全职工作，把存款和每个月的开销重新算了一遍。','good');}
    for(const key of ['father','mother']){
      const p=l.fam[key];
      if(!p.alive)continue;
      const naturalDeath=random(key).chance(qx(key==='father'?'M':'F',p.age0+a)*(p.health>=80?.7:1));
      const recorded=G.CNThreads?.parentSchedule?.(l,key);
      if(recorded??(naturalDeath||G.CNParentCare?.terminal(l,key))){
        const sharedHome=G.CNHousehold.parentResidents(l).includes(key);
        p.alive=false;p.deathAge=p.age0+a;s.happy-=12;G.CNSociety.onParentDeath(l,key,log,sharedHome);
      }
    }
    if(!separated){
      drawFor(l,'society',()=>G.CNSociety.year(l,log));
      drawFor(l,'kids',()=>G.CNFamily?.year(l,log));
      if(!confined){
        drawFor(l,'city',()=>G.CNCityStories.year(l,log));
        G.CNPeople?.year(l,log);

        G.CNThreads?.year(l,log);
      }
    }
    G.CNAssets.clearAffordableDebt(l,log);
    if(l.retired&&l.focus==='事业')l.focus='平衡';
    const group=a<6?'baby':a<13?'child':a<19?'teen':a<35?'young':a<62?'adult':'old';
    if(!separated&&!confined&&!G.CNHistory?.busy?.(l)&&r.chance(.72)&&!(l.year>=2012&&G.CNFollowups?.deliver(l,log,yearStart))){
      const vignette=G.CNEveryday?.pick(l)||G.CNLocal.contextualStory(l,group,dailyScenes(l,group));
      if(vignette){log(l,group==='baby'?'family':'story',vignette);s.happy+=r.norm(.8,1.2);}
    }
    if(a>=30&&!confined&&health.chance(.035)){s.health-=health.int(3,10);l.savings-=G.CNPrices.cost(l,health.int(500,5000));log(l,'health',G.CNEveryday?.healthReminder(l)||'你去医院做了检查，之后打算早点休息。','bad');}
    if(a>=45)s.health-=.65+(a-45)*.012;
    const lowMood=a>=6&&(beforeAbility.happy<=25);
    l.flags.lowMoodYears=lowMood?Math.min(8,(l.flags.lowMoodYears||0)+1):0;
    if(l.flags.lowMoodYears>=2){
      s.health-=2;
      if(l.flags.lowMoodYears===2)log(l,'health',l.edu.stage==='work'?
        '这两年常睡不踏实，白天干活也累得早。持续低落，健康 −2。':
        '这两年常睡不踏实，有时候一道题看了好几遍才读进去。持续低落，健康 −2。','bad');
    }
    for(const [k,v] of Object.entries(l.age>=6?D.focus[l.retired&&l.focus==='事业'?'平衡':l.focus]||{}:{}))s[k]+=k==='social'?v*socialFactor(l):v;
    s.happy+=(65-s.happy)*.075+r.norm(0,1);s.social+=(55-s.social)*(a<18?.012:.003);
    slowProgress(l,beforeAbility);
    if(a>=6&&l.focus==='学习')s.know+=1;
    if(l.flags.lowMoodYears>=2&&s.know>beforeAbility.know)s.know=beforeAbility.know+(s.know-beforeAbility.know)*.75;
    if(!confined&&!separated)G.CNPursuits?.year(l,log);
    if(l.finances){const other=Math.round(openingSavings+l.finances.balance-l.savings);l.finances.other=(l.finances.other||0)+other;l.finances.expense+=other;l.finances.balance-=other;}
    clampStats(l);l.peak.income=Math.max(l.peak.income,l.income);l.peak.savings=Math.max(l.peak.savings,l.savings);
    if(a>=115||!G.CNThreads?.catchingUp?.(l)&&random('lifespan').chance(qx(l.sex,a)*clamp(1+(60-s.health)/110,.65,1.9))){
      l.alive=false;l.deathAge=a;l.deathCause=a>=75?'生命自然走到了终点':'因疾病或意外离世';
      log(l,'death',`${l.year} 年，${nameOf(l)}在${l.city}离世，终年 ${a} 岁。`,'neutral');
    }
    snapshot(l);return true;
  }
  function snapshot(l){
    G.CNBook?.capture(l);
    l.snaps[l.age]={age:l.age,health:Math.round(l.stats.health),happy:Math.round(l.stats.happy),
      know:Math.round(l.stats.know),social:Math.round(l.stats.social),savings:l.savings,
      netWorth:G.CNAssets.totals(l).netWorth,pref:l.pref};
  }
  function statusLabel(l){if(!l.alive)return l.playback?'回望这一年':`${l.deathAge} 岁 · ${l.deathCause}`;if(G.CNCareerArcs?.confined(l))return '服刑中';if(l.retired)return '退休生活';if(l.job)return l.job.title;if(l.employment?.search)return '寻找新的工作';if(l.age<3)return '在家人的照顾下长大';if(l.edu.stage==='elem')return `小学 ${Math.min(6,l.age-5)} 年级`;if(l.edu.stage==='jhs')return l.age<15?`初中 ${l.age-11} 年级`:'中考后的路口';return l.edu.label||'寻找下一步';}
  function runAuto(l,maxAge=120){for(let n=0;l.alive&&l.age<maxAge&&n<1000;n++){let ds=pendingDecisions(l);if(ds.length){for(const d of ds)resolve(l,d,autoChoice(l,d));}else step(l);}return l;}
  function serialize(l){return JSON.parse(JSON.stringify(l,(k,v)=>k==='r'?undefined:v));}
  function hydrate(x){
    const fail=()=>{throw new Error('存档格式或版本不受支持，请选择本游戏导出的 JSON 记录。');};
    if(!x||!['cn-0.1.0','cn-0.2.0',D.version].includes(x.version)||!Number.isInteger(x.seed)||x.seed<0||x.seed>4294967295||!Number.isInteger(x.rngCount)||x.rngCount<0||x.rngCount>100000||!province(x.pref)||!province(x.birthPref))fail();
    if(!x.name||typeof x.name.sei!=='string'||typeof x.name.mei!=='string'||!x.name.sei.trim()||!x.name.mei.trim()||x.name.sei.length>4||x.name.mei.length>8||!['M','F'].includes(x.sex))fail();
    if(!Number.isInteger(x.age)||x.age<0||x.age>115||typeof x.alive!=='boolean'||!x.born||!Number.isInteger(x.born.y)||x.born.y<1900||x.born.y>(x.thread&&G.CNThreads?G.CNThreads.lastLinkedYear:2100)||x.year!==x.born.y+x.age||(!x.alive&&x.deathAge!==x.age))fail();
    if(!x.stats||['health','happy','know','social'].some(k=>!Number.isFinite(x.stats[k])||x.stats[k]<0||x.stats[k]>100)||!Number.isFinite(x.savings)||Math.abs(x.savings)>1e12||!Number.isFinite(x.income)||x.income<0||x.income>1e10||!Number.isFinite(x.debt)||x.debt<0||x.debt>1e12)fail();
    if(!Array.isArray(x.log)||x.log.length>5000||x.log.some(e=>!e||typeof e.t!=='string'||e.t.length>3000||!Number.isInteger(e.age)||e.age<0||e.age>x.age)||!Array.isArray(x.snaps)||!Array.isArray(x.kids)||x.kids.length>20||!Array.isArray(x.notes)||x.notes.length>500||!Array.isArray(x.choices)||x.choices.length>2000||!Array.isArray(x.trail)||x.trail.length>200)fail();
    const text=v=>typeof v==='string'&&v.length<=3000,list=(v,max,check)=>Array.isArray(v)&&v.length<=max&&v.every(check);
    for(const c of x.choices){
      if(!c||typeof c.id!=='string'||typeof c.label!=='string')fail();
      if(c.logIndex!=null && (!Number.isInteger(c.logIndex) || x.log[c.logIndex]?.c!=='choice' || x.log[c.logIndex].age!==c.age)) fail();
      const p=c.presentation;if(p==null)continue;
      if(!['letter','line','call','mail','exam','sign','notice','payslip','sheet'].includes(p.kind)||!text(p.title)||!text(p.text)||!text(p.name)||!text(p.surname)||!Number.isInteger(p.age)||p.age<0||p.age>x.age||p.year!==x.born.y+p.age||!list(p.options,20,o=>o&&Number.isInteger(o.i)&&text(o.label)&&text(o.hint)))fail();
      if(['from','doc','head','sub'].some(k=>p[k]!=null&&!text(p[k]))||['msgs','terms'].some(k=>p[k]!=null&&!list(p[k],20,text))||p.result!=null&&!list(p.result,100,e=>e&&text(e.t))||p.replies!=null&&!list(p.replies,20,r=>r&&text(r.say)&&text(r.reply)))fail();
      if(c.id==='homeKeyAgain'&&p.kind==='letter'&&p.msgs?.length===1&&p.text)p.msgs.push(p.text);
      if(p.noticeLine!=null&&(!Number.isInteger(p.noticeLine)||p.noticeLine<0||p.noticeLine>=(p.msgs?.length||0)))fail();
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
    if(!G.CNFamily.validFamilyPlan(x))fail();
    if(!G.CNHousehold.validHosting(x))fail();
    if(G.CNFollowups&&!G.CNFollowups.valid(x))fail();
    if(x.fam.remembrance&&!list(x.fam.remembrance,2,r=>r&&['father','mother'].includes(r.key)&&Number.isInteger(r.age)&&finite(r.age,0,x.age)&&['kept','quiet'].includes(r.choice)&&text(r.memory)))fail();

    if(x.edu.highSchool&&(!['重点高中','普通高中','私立高中'].includes(x.edu.highSchool.type)||!finite(x.edu.highSchool.bonus,0,.05)))fail();
    if(x.kinship){const k=x.kinship;
      if(!list(k.gifts,1000,g=>g&&Number.isInteger(g.age)&&finite(g.age,g.occasion==='兄弟姐妹婚礼'?15:18,x.age)&&text(g.to)&&text(g.name)&&text(g.occasion)&&Number.isInteger(g.amount)&&finite(g.amount,1,10000))||!list(k.pendingGifts,25,g=>g&&text(g.id)&&text(g.name)&&text(g.kind)&&text(g.text)))fail();
      if(k.adoption&&(!Number.isInteger(k.adoption.age)||!finite(k.adoption.age,30,x.age)||k.adoption.resultAge!==k.adoption.age+1||!Number.isInteger(k.adoption.childAge)||!finite(k.adoption.childAge,Math.max(1,k.adoption.age-65),15)||k.adoption.age>75||!['M','F'].includes(k.adoption.sex)||!text(k.adoption.name)))fail();
      if(k.care&&(!text(k.care.childId)||!x.kids.some(c=>c.id===k.care.childId)||!province(k.care.pref)||!text(k.care.city)||!text(k.care.name)||!text(k.care.grandchild)))fail();
    }
    if(x.kids.some(k=>k.grandchild&&(!text(k.grandchild.name)||!['M','F'].includes(k.grandchild.sex)||!Number.isInteger(k.grandchild.birthAge)||!finite(k.grandchild.birthAge,k.birthAge+18,x.age))))fail();
    if(x.kids.some(k=>!G.CNFamily.validChildStep(x,k)))fail();
    if(x.kids.some(k=>k.interest!=null&&!G.CNFamily.childInterests.includes(k.interest)))fail();
    if(x.kids.some(k=>['know','social'].some(key=>k[key]!=null&&(!Number.isInteger(k[key])||!finite(k[key],1,100)))))fail();
    if(x.flags.pensionPlan!=null&&!['resident','employee','none'].includes(x.flags.pensionPlan))fail();
    if(x.flags.livingWithChild&&(!text(x.flags.livingWithChild.id)||!text(x.flags.livingWithChild.name)||!province(x.flags.livingWithChild.pref)||!text(x.flags.livingWithChild.city)))fail();
    if([x.fam.father,x.fam.mother].some(p=>p?.parentSex!=null&&!['M','F'].includes(p.parentSex)||p?.unrecorded!=null&&p.unrecorded!==true))fail();
    if([x.fam.father,x.fam.mother].some(p=>!finite(p.age0,14,65)||typeof p.name!=='string'||typeof p.alive!=='boolean'||!p.job||typeof p.job.title!=='string'))fail();
    if(x.kids.some(k=>typeof k.name!=='string'||!Number.isInteger(k.birthAge)||k.birthAge<18||k.birthAge>x.age)||x.trail.some(t=>!province(t.pref)||typeof t.city!=='string'||!Number.isInteger(t.age)||t.age<0||t.age>x.age)||x.notes.some(n=>typeof n.t!=='string'||n.t.length>300)||x.snaps.some(s=>s&&(!finite(s.age,0,x.age)||!finite(s.health,0,100)||!finite(s.happy,0,100)||s.netWorth!=null&&!finite(s.netWorth,-1e13,1e13))))fail();
    if(!Number.isInteger(x.born.m)||x.born.m<1||x.born.m>12||!Number.isInteger(x.born.d)||x.born.d<1||x.born.d>31||!finite(x.fam.parentHH,0,1e11)||!finite(x.peak.income,0,1e11)||!finite(x.peak.savings,0,1e12)||!Array.isArray(x.jobHist)||x.jobHist.length>300)fail();
    if(x.jobHist.some(j=>!j||typeof j.title!=='string'||!finite(j.income,0,1e11)||!Number.isInteger(j.age)||j.age<0||j.age>x.age)||x.hobbies.some(h=>typeof h!=='string'||h.length>100)||x.fam.siblings.some(p=>!p||typeof p.name!=='string'||!finite(p.age,0,30)))fail();
    if(x.job&&(typeof x.job.title!=='string'||typeof x.job.kind!=='string'))fail();
    if(x.job?.promotions!=null&&(!Number.isInteger(x.job.promotions)||!finite(x.job.promotions,0,6)))fail();
    if(x.job?.nextOpportunity!=null&&(!Number.isInteger(x.job.nextOpportunity)||!finite(x.job.nextOpportunity,22,121)))fail();
    if(x.job?.seniorProjectDone!=null&&typeof x.job.seniorProjectDone!=='boolean')fail();
    if(x.job?.baseTitle!=null&&!text(x.job.baseTitle))fail();
    if(x.job?.track!=null&&!['lead','specialist'].includes(x.job.track))fail();
    if(x.job?.workTrial){
      const t=x.job.workTrial;
      if(!Number.isInteger(t.age)||!finite(t.age,22,x.age)||!text(t.before)||!finite(t.pay,0,1e10)||
        t.track!=null&&!['lead','specialist'].includes(t.track))fail();
    }
    if(x.job?.salaryHistory&&(!Array.isArray(x.job.salaryHistory)||x.job.salaryHistory.length>12||x.job.salaryHistory.some(n=>!finite(n,0,1e10))))fail();
    if(x.employment){const e=x.employment;if(!Array.isArray(e.history)||e.history.length>500)fail();if(e.search&&(!finite(e.search.since,0,x.age)||!finite(e.search.previousIncome,0,1e10)||typeof e.search.kind!=='string'))fail();if(e.searchStopped!=null&&typeof e.searchStopped!=='boolean')fail();if(e.pending&&(!finite(e.pending.age,0,x.age)||!finite(e.pending.monthly,0,1e10)||!finite(e.pending.due,0,1e12)||!finite(e.pending.years,1,115)||typeof e.pending.withheld!=='boolean'))fail();}
    if(x.playback&&(!Number.isInteger(x.playback.start)||!Number.isInteger(x.playback.end)||x.playback.start<0||x.playback.end<x.playback.start||x.playback.end>x.log.length||x.playback.age!==x.age||!finite(x.playback.progress,0,1)))fail();
    if(x.pension){const p=x.pension;if(!Number.isInteger(p.years)||!finite(p.years,0,100)||!finite(p.indexTotal,0,300)||!finite(p.personal,0,1e11)||!finite(p.annuity,0,1e11)||!finite(p.civilYears,0,p.years)||p.lastYear!=null&&!finite(p.lastYear,x.born.y,x.year)||typeof p.calculated!=='boolean'||!finite(p.monthly,0,1e9)||p.breakdown&&(!finite(p.breakdown.basic,0,1e9)||!finite(p.breakdown.personal,0,1e9)||!finite(p.breakdown.annuity,0,1e9)))fail();}
    if(x.investments&&(!list(x.investments,30,p=>p&&text(p.id)&&['deposit','balanced','equity'].includes(p.product)&&finite(p.principal,1,1e12)&&finite(p.value,0,1e12)&&Number.isInteger(p.age)&&finite(p.age,18,x.age)&&(p.lastYear==null||finite(p.lastYear,x.born.y,x.year)))||new Set(x.investments.map(p=>p.id)).size!==x.investments.length))fail();
    if(x.investmentHistory&&!list(x.investmentHistory,2000,h=>h&&Number.isInteger(h.age)&&finite(h.age,18,x.age)&&text(h.kind)&&text(h.text)&&finite(h.amount,-1e12,1e12)))fail();
    if(x.flags.workShock&&(!finite(x.flags.workShock.age,0,x.age)||!finite(x.flags.workShock.factor,.5,1.5)))fail();
    if(x.flags.furtherStudy&&(!finite(x.flags.furtherStudy.startAge,18,115)||!finite(x.flags.furtherStudy.finishAge,x.flags.furtherStudy.startAge+1,118)||!['大专','本科','硕士','博士'].includes(x.flags.furtherStudy.target)))fail();
    if(x.flags.furtherStudy?.phase&&(!['prep','enrolled'].includes(x.flags.furtherStudy.phase)||x.flags.furtherStudy.phase==='prep'&&x.flags.furtherStudy.examAge!==x.flags.furtherStudy.startAge+1))fail();
    const person=p=>p&&text(p.name)&&['M','F'].includes(p.sex)&&typeof p.alive==='boolean';
    if(x.friends&&(!list(x.friends,30,p=>person(p)&&text(p.id)&&text(p.role)&&finite(p.ageDiff,p.id==='other-life'&&x.thread?-65:-10,65)&&finite(p.lastContactAge,-1,x.age)&&(p.metAge==null||Number.isInteger(p.metAge)&&finite(p.metAge,0,x.age)))))fail();
    if([x.fam.father,x.fam.mother].some(p=>p.health!=null&&!finite(p.health,0,100)))fail();
    if(x.fam.estate&&(!finite(x.fam.estate.cash,0,1e12)||!finite(x.fam.estate.homeValue,0,1e12)||typeof x.fam.estate.cashSettled!=='boolean'||typeof x.fam.estate.homeSettled!=='boolean'))fail();
    if(x.fam.funeral&&!list(x.fam.funeral,50,f=>f&&typeof f.key==='string'&&/^(father|mother|partner|spouse|sibling-\d+|child-\d+)$/.test(f.key)&&finite(f.age,0,x.age)&&text(f.name)&&(f.cause==null||text(f.cause))&&(f.noticePending==null||f.noticePending===true&&['father','mother'].includes(f.key))))fail();
    if(x.romance&&(x.romance.candidate&&!person(x.romance.candidate)||x.romance.count!=null&&!finite(x.romance.count,0,500)))fail();
    const location=p=>p&&province(p.pref)?.cities.includes(p.city);
    const yearAge=n=>Number.isInteger(n)&&finite(n,0,x.age);
    if(x.fam.address&&(!location(x.fam.address)||!yearAge(x.fam.address.age)||typeof x.fam.address.rural!=='boolean'))fail();
    if(x.fam.incomeChange&&(!yearAge(x.fam.incomeChange.age)||!finite(x.fam.incomeChange.factor,.4,2)))fail();
    if(x.fam.separation&&(!yearAge(x.fam.separation.age)||!['mother','father'].includes(x.fam.separation.primary)))fail();
    const childcare=x.kinship?.childcare;
    if(childcare&&(!yearAge(childcare.since)||!x.kids.some(k=>k.id===childcare.id)||
      !['self','spouse','grandparent','nanny','refused'].includes(childcare.mode)||
      childcare.mode==='spouse'&&!text(childcare.name)||childcare.mode==='grandparent'&&(!['father','mother'].includes(childcare.key)||
        childcare.home!=null&&!G.CNHousehold.validAddress(childcare.home))))fail();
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
    if(x.skillCourses&&(!list(x.skillCourses,G.CNStudy.skills.length,row=>row&&G.CNStudy.skillById(row.id)&&
      Number.isInteger(row.age)&&finite(row.age,18,x.age)&&
      (row.due==null||Number.isInteger(row.due)&&finite(row.due,row.age+1,row.age+3))&&
      (row.name==null||typeof row.name==='string'&&row.name.length<=60)&&
      (row.field==null||typeof row.field==='string'&&row.field.length<40))||new Set(x.skillCourses.map(row=>row.id)).size!==x.skillCourses.length))fail();
    if(x.actions&&(!Array.isArray(x.actions)||x.actions.length>116||x.actions.some(a=>!a||typeof a.id!=='string'||!Number.isInteger(a.age)||a.age<0||a.age>x.age)))fail();
    if(x.actions?.some(a=>a.id==='exploreInterest'&&(typeof a.label!=='string'||!a.label.trim()||a.label.length>24||a.age<6||a.age>=18)))fail();
    if(x.origin&&(typeof x.origin.settlement!=='string'||typeof x.origin.family!=='string'))fail();
    if(x.studentDebt!=null&&!finite(x.studentDebt,0,1e12))fail();
    if(x.housingShortfall!=null&&!finite(x.housingShortfall,0,1e12))fail();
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
    if(G.CNCareerArcs&&!G.CNCareerArcs.valid(x))fail();
    if(x.origin?.familyIncome!=null&&!finite(x.origin.familyIncome,0,1e11))fail();
    if(x.origin?.parentJobs!=null&&['father','mother'].some(key=>!text(x.origin.parentJobs[key])||x.origin.parentJobs[key].length>120))fail();
    if(x.flags.frugalRent!=null&&typeof x.flags.frugalRent!=='boolean')fail();
    if(x.flags.awayJob&&(!Number.isInteger(x.flags.awayJob.until)||!finite(x.flags.awayJob.net,-1e9,1e9)||!text(x.flags.awayJob.city)))fail();
    if(G.CNBook?.valid(x)===false||G.CNLiving?.valid(x)===false||!G.CNWealth.valid(x)||!G.CNHousehold.validStudentFamily(x))fail();
    if(G.CNHistory?.valid&&!G.CNHistory.valid(x))fail();
    if(x.calendar&&(!Number.isInteger(x.calendar.age)||!finite(x.calendar.age,0,x.age)||!Number.isInteger(x.calendar.extra??0)||!finite(x.calendar.extra??0,0,2)||!list(x.calendar.used,2+(x.calendar.extra??0),value=>text(value)&&value.length<=80)))fail();
    if(x.calendar&&x.calendar.age!==x.age)delete x.calendar;
    for(const module of [G.CNEras,G.CNPeople,G.CNPursuits,G.CNThreads]){
      if(module&&!module.valid(x))fail();
    }
    x.version=D.version;G.CNLocal.normalize(x);if(x.spouse&&!x.wallet)G.CNWealth.join(x,log);
    G.CNEras?.ensure(x);
    G.CNPeople?.ensure(x);
    G.CNPursuits?.ensure(x);
    return attachR(x);
  }
  function commitment(l){
    if(l.kinship?.childcare?.mode==='self')return '带孩子';
    const care=l.fam.parentCare;
    if(care&&!care.closed&&['leave','return'].includes(care.plan))return '陪护家人';
    if(l.flags.furtherStudy)return '在职进修';
    return l.job&&!l.retired&&l.focus==='事业'?'忙工作':'';
  }
  function freeTime(l){
    const used=l.calendar?.age===l.age?l.calendar.used.length:0;
    return Math.max(0,2+(G.CNLiving?.time(l)||0)-used-Number(!!commitment(l)));
  }
  function useTime(l,label){
    if(!l.alive||!freeTime(l))return false;
    if(l.calendar?.age!==l.age)l.calendar={age:l.age,used:[]};
    const extra=G.CNLiving?.time(l)||0;
    if(extra>0)l.calendar.extra=Math.max(l.calendar.extra||0,extra);
    l.calendar.used.push(label.slice(0,80));
    return true;
  }
  function timeCost(action,args){
    if(action==='study'&&args?.id!=='degree')return args?.id==='skill'?'职业课':'阅读课';
    if(action==='wellbeing')return {gym:'健身',match:'相亲'}[args?.id];
  }
  function act(l,id){if(G.CNCareerArcs?.confined(l))return false;const before={...l.stats};const ok=G.CNLocal.act(l,id,log);if(ok){slowProgress(l,before,null,true);clampStats(l);snapshot(l);}return ok;}
  function transact(l,action,args){
    if(!l.alive)return {ok:false,message:'这一生已经结束。'};
    if(action==='study'&&args?.id==='degree'&&!commitment(l)&&!freeTime(l))return {ok:false,message:'今年已经排满，明年再开始进修吧。'};
    const cost=timeCost(action,args);
    if(cost&&!freeTime(l))return {ok:false,message:'今年排满了，明年再安排吧。'};
    if(G.CNCareerArcs?.confined(l))return {ok:false,message:'服刑期间不能安排工作、迁居或资产交易。'};
    const before={...l.stats};
    const result=action==='living'?G.CNLiving.act(l,args,log):action==='household'?G.CNWealth.act(l,args,log):action==='wallet'?G.CNWealth.change(l,args,log):action==='people'?G.CNPeople.act(l,args,log):
      action==='pursuit'?G.CNPursuits.act(l,args,log):
      action==='replyFollowup'?G.CNFollowups.reply(l,args,log):
      ['marketStart','marketBuy','marketSell','marketClose'].includes(action)?G.CNMarket.transact(l,action,args,log):
      ['invest','redeem'].includes(action)?G.CNFinance.transact(l,action,args,log):
      ['tryChild','adopt','gift','hostParents'].includes(action)?G.CNFamily.request(l,action,args,log):
      action==='jobSearch'?G.CNCareer.requestSearch(l):action==='resign'?G.CNCareer.requestResign(l):
      action==='pensionPlan'?G.CNPension.request(l,args?.id):
      ['study','moveCity','wellbeing','exploreInterest'].includes(action)?G.CNLocal.spend(l,action,args,log):G.CNAssets.transact(l,action,args,log);
    if(result.ok){
      if(cost)useTime(l,cost);
      if(action!=='wallet')G.CNAssets.clearAffordableDebt(l,log);
      slowProgress(l,before,null,true);clampStats(l);snapshot(l);
    }
    return result;
  }
  function peers(l,maxAge=120){return Array.from({length:5},(_,i)=>{const date=`${l.born.y}-${String(l.born.m).padStart(2,'0')}-${String(l.born.d).padStart(2,'0')}T12:00:00+08:00`;return runAuto(createLife({seed:(l.seed+Math.imul(i+1,2654435761))>>>0,date}),maxAge);});}
  function restoreLegacy(l,archive){
    const link=l.thread;
    if(!l.alive||link?.kind!=='child'||link.legacy||!Array.isArray(archive))return false;
    const raw=archive.find(p=>p?.seed===link.sourceSeed&&p.born?.y===link.sourceYear&&!p.alive);
    if(!raw)return false;
    let parent;
    try{parent=hydrate(serialize(raw));}catch{return false;}
    if(!G.CNThreads.restoreLegacy(l,parent))return false;
    G.CNSociety.estate(l,log);
    if(link.legacy.settledAge!=null)snapshot(l);
    return true;
  }
  function settleDebts(l){const ok=G.CNAssets.clearAffordableDebt(l,log);if(ok){clampStats(l);snapshot(l);}return ok;}
  G.CNEngine={integerStats,birthplace,trailPlace,sameHome,settleDebts,restoreLegacy,transact,assetOptions:G.CNAssets.options,assetTotals:G.CNAssets.totals,privateOptions:G.CNQueer.options,requestPrivate:G.CNQueer.request,createLife,step,pendingDecisions,resolve,autoChoice,runAuto,serialize,hydrate,statusLabel,money,nameOf,province,place,qx,act,peers,actionOptions:G.CNLocal.actionOptions,achievements:G.CNLocal.achievements,cityProfile:G.CNLocal.cityProfile,supportedVersions:['cn-0.1.0','cn-0.2.0',D.version],version:D.version};
  Object.assign(G.CNEngine,{commitment,freeTime,useTime,timeCost});
})(typeof window !== 'undefined' ? window : globalThis);
