/* 养老金按固定购买力累计；结构参考基本养老保险与职业年金，简化口径见 ECONOMY.md。 */
(function(G){
  const cap=(n,a,b)=>Math.max(a,Math.min(b,n));
  const civil=l=>G.CNCareer.civil(l);
  const reference=l=>Math.round(G.CNEconomy.profile(l).wage/12);
  const selfEmployed=l=>!!l.job&&!l.retired&&(l.job.sector==='self'||l.flags.flexible);
  const plans={resident:'城乡居民养老',employee:'自行缴职工养老',none:'暂不缴养老保险'};
  const plan=l=>l.flags.pensionPlan||'resident';
  const selfCost=(l,p)=>p==='employee'?Math.round(reference(l)*.6*12*.20):p==='resident'?300:0;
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
  function quote(l){
    const p=normalize(l);if(p.calculated)return {monthly:p.monthly,...p.breakdown};
    const ref=reference(l),divisor=l.age>=65?101:139,index=p.years?p.indexTotal/p.years:0;
    const yearsNeeded=Math.min(20,15+Math.max(0,l.year-2029)*.5);
    const employee=p.years>=yearsNeeded;
    const resident=!employee&&(p.residentYears||0)>0&&p.years+p.residentYears>=15;
    const basic=employee?Math.round(ref*(1+index)/2*p.years*.01):resident?163:0;
    const personal=employee?Math.round(p.personal/divisor):resident?Math.round((p.personal+(p.residentPersonal||0))/139):0;
    const annuity=employee?Math.round(p.annuity/divisor):0;
    return {monthly:basic+personal+annuity,basic,personal,annuity,years:p.years,resident,divisor};
  }
  function retire(l){
    const p=normalize(l),q=quote(l);p.monthly=q.monthly;p.breakdown={...q};delete p.breakdown.monthly;p.calculated=true;
    l.flags.retiredAge??=l.age;l.retired=true;l.job=null;l.income=q.monthly*12;l.flags.pensionCalculated=true;
    return q;
  }
  function arrangements(l){
    return selfEmployed(l)?Object.entries(plans).map(([id,label])=>({id,label,cost:selfCost(l,id),selected:plan(l)===id})):[];
  }
  function request(l,id){
    if(!selfEmployed(l)||!Object.hasOwn(plans,id))return {ok:false,message:'目前不能调整个人参保。'};
    l.flags.pensionPlan=id;
    return {ok:true,message:'之后每年按「'+plans[id]+'」结算。'};
  }
  G.CNPension={normalize,record,cost,quote,retire,arrangements,request};
})(typeof window!=='undefined'?window:globalThis);
