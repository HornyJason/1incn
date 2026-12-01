/* 价格均按固定购买力运行，不将现实年份后的通胀外推到整个人生。口径与来源见 ECONOMY.md。 */
(function(G){
  const floorRows=[2540,2510,2380,2350,2380,2230,2230,2270,2740,2660,2660,2320,2265,2240,2400,2350,2400,2200,2680,2200,2250,2330,2330,2130,2270,2360,2376,2200,2080,2235,2270];
  const east=new Set(['北京市','天津市','河北省','上海市','江苏省','浙江省','福建省','山东省','广东省','海南省']);
  const central=new Set(['山西省','安徽省','江西省','河南省','湖北省','湖南省']);
  const northeast=new Set(['辽宁省','吉林省','黑龙江省']);
  const metro=new Set(['北京','上海','广州','深圳']),hub=new Set(['南京','苏州','无锡','杭州','宁波','福州','厦门','济南','青岛','郑州','武汉','长沙','成都','西安','天津','重庆','合肥','佛山','东莞']);
  function validCountySeat(p){
    if(p.countySeat==null)return true;
    return !p.rural&&typeof p.countySeat==='string'&&/[县市]$/.test(p.countySeat)
      &&G.CN_DATA.provinces.some(r=>r.name===p.pref&&r.cities.includes(p.city))
      &&!!G.CNVillages?.byCity[p.city]?.some(v=>v.county===p.countySeat);
  }
  function sameLocation(a,b){
    return a.pref===b.pref&&a.city===b.city&&!!a.rural===!!b.rural&&(a.countySeat||null)===(b.countySeat||null);
  }
  function locationName(p){
    if(p.countySeat)return p.countySeat+(p.countySeat.endsWith('市')?'城区':'城');
    return p.city+(p.rural?'乡村':'城区');
  }
  function homeCounty(l){
    if(l.origin?.settlement==='城区'||!l.birthVillage?.county||l.pref!==l.birthPref||l.city!==l.birthCity)return null;
    const seat={pref:l.birthPref,city:l.birthCity,countySeat:l.birthVillage.county,rural:false};
    return validCountySeat(seat)?seat:null;
  }
  function localCountyMove(l,to){
    const seat=homeCounty(l);
    return !!seat&&((l.rural&&sameLocation(seat,to))||(sameLocation(l,seat)&&to.rural&&to.pref===l.birthPref&&to.city===l.birthCity));
  }
  function returnHome(l){
    if(l.age<18)return null;
    const dest={pref:l.birthPref,city:l.birthCity,rural:l.origin.settlement!=='城区',returnHome:true};
    const onCampus=['univ','college','grad'].includes(l.edu.stage)&&l.age<(l.flags.gradAge||22);
    if(sameLocation(l,dest)||(onCampus&&!localCountyMove(l,dest)))return null;
    return dest;
  }
  const moveCost=(l,to)=>Math.round((localCountyMove(l,to)?600:1800)+profile(to).rent*2+(to.returnHome&&l.pref!==to.pref?600:0));
  function moveSupport(l,to,cost){
    if(!to.returnHome||!(l.fam.father.alive||l.fam.mother.alive))return 0;
    return Math.min(Math.max(0,cost-Math.max(0,l.savings)),Math.floor((l.fam.estate?.cash||0)*.1));
  }
  function profile(l){
    const provinces=G.CN_DATA.provinces,index=provinces.findIndex(p=>p.name===l.pref),big=metro.has(l.city),center=hub.has(l.city),rural=!!l.rural;
    // 各省一档作保守工资下限；已核实的独立城市覆盖。不会因县镇抽样压低全职工资。
    const minMonthly=l.city==='深圳'?2700:floorRows[index]||2400;
    const regional=east.has(l.pref)?80149:central.has(l.pref)?58627:northeast.has(l.pref)?54430:60923;
    const urbanWage=({上海:113914,深圳:99220}[l.city])||regional*(big?1.18:center?1.03:.92);
    const county=!!l.countySeat&&!rural;
    const wage=Math.round(urbanWage*(rural?.9:county?.94:1));
    const prices=county
      ? {rent:big?1050:center?780:550,food:big?980:center?860:750,tier:l.countySeat.endsWith('市')?'县级市城区':'县城',homePrice:big?1380000:center?890000:560000}:rural
      ? {rent:big?850:center?620:450,food:big?880:center?770:700,tier:big||center?'城市周边乡村':'乡村',homePrice:big?890000:center?610000:420000}
      : {rent:big?1500:center?1000:650,food:big?1150:center?950:800,tier:big?'大城市':center?'区域中心城市':'普通城市',homePrice:big?3200000:center?1400000:780000};
    return {minMonthly,wage,averageMonthly:Math.round(wage*1.8/12),...prices};
  }
  function startingPay(l,kind,k=1.2,random=l.r){
    const p=profile(l),school={985:1.23,211:1.14,'一本':1.06,'二本':1,'三本':.94,'专科':.88}[l.edu.tier]||1;
    const degreeFactor={硕士:1.12,博士:1.22}[l.eduDone||l.flags.degree]||1;
    const experience=Math.min(.25,(l.careerYears||0)*.008),base=kind==='basic'?.61:kind==='skilled'?.76:.82;
    return Math.round(Math.max(p.minMonthly*12,p.wage*base*(k/1.35)*school*degreeFactor*(1+experience)*Math.exp(random.norm(0,.13))));
  }
  function earned(l){
    if(!l.job||l.retired)return Math.round(l.income);
    const studyFactor=G.CNStudy.active(l)?.7:1;
    return Math.round(l.income*studyFactor*(G.CNParentCare?.wageFactor(l)??1));
  }
  const takeHome=l=>Math.round(earned(l)*(l.job&&!l.retired?.9:1));
  G.CNEconomy={profile,startingPay,takeHome,earned,validCountySeat,sameLocation,locationName,homeCounty,localCountyMove,returnHome,moveCost,moveSupport};
})(typeof window!=='undefined'?window:globalThis);
