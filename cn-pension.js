/* 养老金按当年工资累计，历史年份按游戏工资与日用指数调整，详见 ECONOMY.md。 */
(function(G){
  const cap=(n,a,b)=>Math.max(a,Math.min(b,n));
  const civil=l=>G.CNCareer.civil(l);
  const reference=l=>Math.round(G.CNEconomy.profile(l).wage/12);
  const selfEmployed=l=>!!l.job&&!l.retired&&(l.job.sector==='self'||l.flags.flexible||
    /^(生产队社员|生产队记工员|生产队小组长|种植户|蔬菜育苗户|养殖户|农民|务农)$/.test(l.job.title));
  // 用试点启动年近似当地开始参保的年份，不另分县市。
  // https://www.ln.gov.cn/web/zwgkx/lnsrmzfgb/2009n/qk/2009n_dsqq/gwywj/31200E7862C14515A366616AAF2E0D96/index.shtml
  // https://www.ndrc.gov.cn/fggz/jyysr/jysrsbxf/201106/t20110628_1126639.html
  const residentStart=l=>l.rural?2009:2011;
  const residentMinimum=l=>cap(l.born.y+60-residentStart(l),0,15);
  const plans={resident:'城乡居民养老',employee:'自行缴职工养老',none:'暂不缴养老保险'};
  const plan=l=>l.flags.pensionPlan||'resident';
  function selfCost(l,p){
    if(l.year<residentStart(l))return 0;
    if(p==='employee')return Math.round(reference(l)*.6*12*.20);
    return p==='resident'&&(l.age<60||residentMinimum(l)>0)?300:0;
  }
  function normalize(l){
    if(l.pension)return l.pension;
    const years=Math.max(0,Math.min(80,l.careerYears||0)),ref=reference(l),avg=years?l.careerIncome/years/12:0,base=cap(avg,ref*.6,ref*3);
    // 老存档只保存累计职业收入，按已有记录补齐近似账户；新人生逐年记录。
    const isCivil=civil(l)||/基层公共服务|公务员/.test(l.jobHist.at(-1)?.title||'');
    l.pension={years,indexTotal:years*base/ref,personal:Math.round(base*12*.08*years),annuity:Math.round(isCivil?base*12*.12*years:0),civilYears:isCivil?years:0,lastYear:years?l.year:null,calculated:false,monthly:0};
    return l.pension;
  }
  function record(l){
    const p=normalize(l);if(!l.job||l.retired||p.lastYear===l.year)return false;
    p.lastYear=l.year;
    const individual=selfEmployed(l),choice=individual?plan(l):'employee';
    p.contribution=individual?selfCost(l,choice):0;
    if(individual&&l.savings+G.CNEconomy.takeHome(l)<p.contribution)p.contribution=0;
    if(individual&&!p.contribution)return false;
    if(choice==='resident'){
      p.residentYears=(p.residentYears||0)+1;
      p.residentPersonal=(p.residentPersonal||0)+p.contribution;
      return true;
    }
    const ref=reference(l),base=individual?ref*.6:cap(G.CNEconomy.earned(l)/12,ref*.6,ref*3);
    p.years++;p.indexTotal+=base/ref;p.personal+=Math.round(base*12*.08);
    if(civil(l)){p.annuity+=Math.round(base*12*.12);p.civilYears++;}
    return true;
  }
  const cost=l=>!l.retired&&l.pension?.lastYear===l.year?(l.pension.contribution||0):0;
  // 游戏按整岁推进。用出生年月算延迟月数，跨过生日的部分留到下一个整岁办理。
  // https://www.spp.gov.cn/tt/202409/t20240913_666042.shtml
  // https://www.ssf.gov.cn/portal/rootfiles/2025/01/17/1738811824430039-1738811824438875.pdf
  // 岗位按当前职业近似，未模拟各地转岗、特殊工种等规则。
  // https://zhsi.zhuhai.gov.cn/rdwt/content/post_3754082.html
  // https://rsj.sh.gov.cn/tyldycx_17560/20240207/t0035_1421165.html
  const minimum=year=>Math.min(20,15+Math.max(0,year-2029)*.5);
  function schedule(l){
    const p=normalize(l),individual=selfEmployed(l);
    const title=l.job?.title||l.jobHist.at(-1)?.title||'';
    const professional=individual||civil(l)||l.job?.kind==='college'||
      /技术员|工程师|教师|教员|医生|医师|护士|会计|主管|经理|负责人|主任|组长|店长|科长|厂长|公务员|基层公共服务/.test(title);
    const base=l.sex==='M'?60:professional?55:50;
    const months=(l.born.y+base-2025)*12+l.born.m;
    const delay=cap(Math.ceil(months/(base===50?2:4)),0,base===50?60:36);
    const normal=base+Math.ceil(delay/12);
    const threshold=minimum(Math.min(l.year,l.born.y+normal));
    const active=l.job&&(!individual||plan(l)==='employee');
    if(!active&&p.years<threshold)return {employee:false,normal:60,earliest:60,threshold};
    return {employee:true,normal,earliest:Math.max(base,normal-3),threshold,delay,base};
  }
  // 个人账户计发月数，50–70 岁。居民档仍按 139 个月折算。
  // https://rsj.sh.gov.cn/tshbx_17729/20220117/t0035_1405188.html
  const divisors=[195,190,185,180,175,170,164,158,152,145,139,132,125,117,109,101,93,84,75,65,56];
  function quote(l){
    const p=normalize(l);if(p.calculated)return {monthly:p.monthly,...p.breakdown};
    const ref=reference(l),index=p.years?p.indexTotal/p.years:0;
    const employee=p.years>=schedule(l).threshold;
    const required=residentMinimum(l);
    const resident=!employee&&l.age>=60&&l.year>=residentStart(l)&&
      (required===0&&plan(l)==='resident'||(p.residentYears||0)>0&&p.years+p.residentYears>=required);
    const divisor=employee?divisors[cap(l.age,50,70)-50]:139;
    const basic=employee?Math.round(ref*(1+index)/2*p.years*.01):resident?163:0;
    const personal=employee?Math.round(p.personal/divisor):resident?Math.round((p.personal+(p.residentPersonal||0))/139):0;
    const annuity=employee?Math.round(p.annuity/divisor):0;
    return {monthly:basic+personal+annuity,basic,personal,annuity,years:p.years,resident,divisor};
  }
  function adjustment(year){
    if(year>2025)return 1;
    const now=G.CNPrices.index(year),last=G.CNPrices.index(year-1);
    return Math.max(1,.55*now.wage/last.wage+.45*now.daily/last.daily);
  }
  function adjust(l){
    const p=l.pension;
    if(!l.retired||!p?.calculated||p.adjusted===l.year||l.year>2025||!p.monthly)return;
    const ratio=adjustment(l.year);
    const parts=p.breakdown;
    if(parts){
      for(const k of ['basic','personal','annuity'])parts[k]=Math.round((parts[k]||0)*ratio);
      p.monthly=parts.basic+parts.personal+parts.annuity;
    }else p.monthly=Math.round(p.monthly*ratio);
    p.adjusted=l.year;
    l.income=p.monthly*12;
  }
  function retire(l){
    const p=normalize(l),q=quote(l);p.adjusted=l.year;p.monthly=q.monthly;p.breakdown={...q};delete p.breakdown.monthly;p.calculated=true;
    l.flags.retiredAge??=l.age;l.retired=true;l.job=null;l.income=q.monthly*12;l.flags.pensionCalculated=true;
    if(l.employment){l.employment.search=null;delete l.employment.gov;}
    return q;
  }
  function forecast(l,age){
    // 保持目前的工作和参保方式，不预知未来的加薪、裁员或转行。
    const copy={...l,pension:{...l.pension}};
    while(copy.age<age){copy.age++;copy.year++;record(copy);}
    return quote(copy);
  }
  function retirementDecision(l,{dec,opt}){
    if(!l.alive||l.age<50||l.retired||l.done.retirement||l.flags.retireAt!=null)return null;
    const {employee,normal,earliest,threshold,delay,base}=schedule(l);
    if(l.age<earliest)return null;
    const p=l.pension,now=quote(l),short=employee&&p.years<threshold;
    if(short&&(l.age<normal||l.age<60))return null;
    const pension=q=>q.monthly?'每月约 '+G.CNEngine.money(q.monthly)+(q.annuity?'（含职业年金）':''):'按现有记录领不到养老金';
    const early=l.age<normal;
    const label=early?'今年提前退休':!now.monthly?'今年退休，先靠家里的钱过日子':now.resident?'今年开始领居民养老金':'今年办退休';
    const options=[opt(label,pension(now)+'，健康 +7，心情 +6',()=>{
      retire(l);l.stats.health+=7;l.stats.happy+=6;
      return now.monthly?'手续办完，你在日历上圈出第一笔养老金到账的日子。第二天还是醒得很早，翻了个身，又睡了一觉。':
        '你把上个月的饭钱和水电费加在一起，重新算了遍家用。往后要买大件，得提前几个月打算。';
    },early?1:3)];
    function later(age,label,weight){
      const then=forecast(l,age);
      options.push(opt(label,(then.monthly?l.job?'照现在的工作和缴费算，':'按已有缴费算，':'')+pension(then),()=>{
        l.flags.retireAt=age;
        return '你在日历背面写下了 '+(l.born.y+age)+' 年，打算 '+age+' 岁再办。'+
          (l.job?'你把明年想休的几天假也圈了出来。':'你把这几年的生活费单列出来，先算算存款够不够。');
      },weight));
    }
    if(early)later(normal,'照原计划，'+normal+' 岁办退休',3);
    if(!employee||short){
      if(l.age<65)later(65,l.job?'再干到 65 岁':'先不退休，到 65 岁再算',1);
    }else if(delay&&l.job&&!civil(l)&&!selfEmployed(l)&&l.age<normal+3){
      later(normal+3,'跟单位商量好，干到 '+(normal+3)+' 岁',1);
    }
    const fixed=options.length===1;
    if(fixed&&now.monthly){
      const [activity,result]=[
        ['去教邻居家的孩子下棋','你拿了副象棋去找邻居家的孩子。教到第三天，孩子就能看出你故意送了个车。'],
        ['跟老朋友约好每周见一面','第一次约在早摊，卖豆浆的来收了两次碗，谁都没想起来看表。'],
        ['去帮人排一出小戏','你答应帮忙提词。排到第三回，台上的人忘了词，台下倒有七八个人一起接上了。']
      ][l.seed%3];
      options.push(opt('办完退休，'+activity,pension(now)+'，社交 +6，心情 +5',()=>{
        retire(l);l.stats.social+=6;l.stats.happy+=5;
        return '退休后头一个星期，'+result;
      }));
    }
    const text=l.job&&!selfEmployed(l)?'单位让你核对历年的缴费记录。你拿铅笔顺着年份往下划，在最后一行停了很久。':
      '你把去年的账本翻出来，想看看以后每个月有多少钱可用。';
    const type=employee?'职工养老已缴 '+p.years+' 年'+(short?'，按整年算还差 '+Math.ceil(threshold-p.years)+' 年':''):
      p.residentYears?'居民养老已缴 '+p.residentYears+' 年':now.resident?'试点开始时已满 60 岁':'目前没有足够的缴费记录';
    const timing=employee&&delay?'原来是 '+base+' 岁，这一批推迟 '+delay+' 个月，游戏里按 '+normal+' 岁办。':
      employee?'按现在的岗位，通常 '+normal+' 岁办退休。':'居民养老按 60 岁算。';
    const d=dec(l,'retirement',fixed?'退休以后，怎么过日子？':'打算哪年办退休？',text,options);
    d.presentation={kind:'sign',doc:'退休安排',terms:[type+'。'+timing,'按整岁模拟，金额是游戏估算。']};
    return [d];
  }
  function arrangements(l){
    return selfEmployed(l)&&l.year>=residentStart(l)?Object.entries(plans).map(([id,label])=>({id,label,cost:selfCost(l,id),selected:plan(l)===id})):[];
  }
  function request(l,id){
    if(!selfEmployed(l)||l.year<residentStart(l)||!Object.hasOwn(plans,id))return {ok:false,message:'目前不能调整个人参保。'};
    l.flags.pensionPlan=id;
    return {ok:true,message:'之后每年按「'+plans[id]+'」结算。'};
  }
  G.CNPension={adjust,adjustment,normalize,record,cost,quote,retire,retirementDecision,arrangements,request};
})(typeof window!=='undefined'?window:globalThis);
