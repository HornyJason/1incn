/* 年代价格参数见 ECONOMY.md。 */
if(typeof module!=='undefined'&&module.exports&&!globalThis.CNPrices){require('./cn-wealth.js');require('./cn-property.js');}
(function(G){
  const floorRows=[2540,2510,2380,2350,2380,2230,2230,2270,2740,2660,2660,2320,2265,2240,2400,2350,2400,2200,2680,2200,2250,2330,2330,2130,2270,2360,2376,2200,2080,2235,2270];
  const east=new Set(['北京市','天津市','河北省','上海市','江苏省','浙江省','福建省','山东省','广东省','海南省']);
  const central=new Set(['山西省','安徽省','江西省','河南省','湖北省','湖南省']);
  const northeast=new Set(['辽宁省','吉林省','黑龙江省']);
  const metro=new Set(['北京','上海','广州','深圳']),hub=new Set(['南京','苏州','无锡','杭州','宁波','福州','厦门','济南','青岛','郑州','武汉','长沙','成都','西安','天津','重庆','合肥','佛山','东莞']);
  const cityFood={
    北京:2380,上海:2480,深圳:2430,广州:2100,杭州:2050,南京:1880,苏州:1850,厦门:1890,
    天津:1640,成都:1690,重庆:1550,武汉:1620,长沙:1580,郑州:1430,西安:1510,青岛:1750,
    宁波:1760,福州:1670,昆明:1510,三亚:1780,大连:1510,哈尔滨:1400,乌鲁木齐:1430
  };
  // 中指研究院 2026 年 11 月的城市租金。取样本均价与中位数之间的 45 平方米一居估算。
  const cityRent={
    北京:3510,上海:3640,深圳:3260,广州:1940,杭州:2110,南京:1620,苏州:1480,厦门:1660,
    天津:1240,成都:1330,重庆:950,武汉:1050,长沙:1040,郑州:830,西安:980,青岛:1090,
    宁波:1310,福州:1360,昆明:920,兰州:970,三亚:1650,大连:1220,哈尔滨:980,乌鲁木齐:1030,
    合肥:1070,济南:1000,南昌:840,南宁:910,贵阳:810,石家庄:830,太原:770,沈阳:930,
    长春:910,银川:610,西宁:930,海口:1090,佛山:970,东莞:1080,无锡:1080,珠海:1370
  };
  const rentSource={title:'中指研究院 · 2026 年 11 月住宅租赁价格指数',
    url:'https://www.cih-index.com/data/index/rentIndex.html',
    use:'有采样的城区参考单位面积租金。游戏按卧室数估算户型面积，其余城市、县镇和村庄沿用区域档位。'};
  function address(l){
    return {pref:l.pref,city:l.city,rural:!!l.rural,...(l.countySeat?{countySeat:l.countySeat}:{}),...(l.town?{town:l.town}:{})};
  }
  function birthAddress(l){
    return {pref:l.birthPref,city:l.birthCity,rural:!l.birthTown&&l.origin?.settlement!=='城区',...(l.birthTown?{town:l.birthTown}:{})};
  }
  function validTown(p){
    return !p.rural&&!p.countySeat&&G.CN_DATA.provinces.some(r=>r.name===p.pref&&r.cities.includes(p.city))&&
      !!G.CNVillages?.townsByCity[p.city]?.some(t=>t.code===p.town?.code&&t.name===p.town.name&&t.county===p.town.county);
  }
  function parentAddress(l){
    if(l.fam?.address)return l.fam.address;
    const f=l.villageFamily;
    if(f?.route==='moved'&&f.destination)return {...f.destination,rural:false};
    return birthAddress(l);
  }
  function validCountySeat(p){
    if(p.countySeat==null)return true;
    return !p.rural&&typeof p.countySeat==='string'&&/[县市]$/.test(p.countySeat)
      &&G.CN_DATA.provinces.some(r=>r.name===p.pref&&r.cities.includes(p.city))
      &&!!G.CNVillages?.byCity[p.city]?.some(v=>v.county===p.countySeat);
  }
  function sameLocation(a,b){
    return a.pref===b.pref&&a.city===b.city&&!!a.rural===!!b.rural&&(a.countySeat||null)===(b.countySeat||null)&&a.town?.code===b.town?.code;
  }
  function locationName(p){
    if(p.town)return p.town.name;
    if(p.countySeat)return p.countySeat+(p.countySeat.endsWith('市')?'城区':'城');
    return p.city+(p.rural?'乡村':'城区');
  }
  function homeCounty(l){
    const county=l.birthTown?.county||l.birthVillage?.county;
    if(!county||l.pref!==l.birthPref||l.city!==l.birthCity)return null;
    const seat={pref:l.birthPref,city:l.birthCity,countySeat:county,rural:false};
    return validCountySeat(seat)?seat:null;
  }
  function localCountyMove(l,to){
    const seat=homeCounty(l);
    const home=birthAddress(l);
    return !!seat&&((sameLocation(l,home)&&sameLocation(seat,to))||(sameLocation(l,seat)&&sameLocation(home,to)));
  }
  function returnHome(l){
    if(l.age<18)return null;
    const dest={...birthAddress(l),returnHome:true};
    const onCampus=['univ','college','grad'].includes(l.edu.stage)&&l.age<(l.flags.gradAge||22);
    if(sameLocation(l,dest)||(onCampus&&!localCountyMove(l,dest)))return null;
    return dest;
  }
  const atLocation=(l,to)=>({...to,age:l.age,year:l.year,eraState:l.eraState});
  const moveCost=(l,to)=>Math.round(G.CNPrices.cost(l,(localCountyMove(l,to)?600:1800)+(to.returnHome&&l.pref!==to.pref?600:0)-(G.CNPrices.auto(l)?(localCountyMove(l,to)?250:650):0))+profile(atLocation(l,to)).rent*2);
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
    const county=!!l.countySeat&&!rural,town=!!l.town;
    const wage=Math.round(urbanWage*(rural?.9:town?.92:county?.94:1));
    const rent=cityRent[l.city]??(center?(east.has(l.pref)?1750:1450):(east.has(l.pref)?1180:920));
    const food=cityFood[l.city]??(center?1560:1280);
    const prices=county
      ? {rent:Math.min(big?1360:center?900:710,Math.round(rent*.8)),food:big?1540:center?1370:1160,tier:l.countySeat.endsWith('市')?'县级市城区':'县城',homePrice:big?1380000:center?890000:560000}
      : town?{rent:Math.min(big?1200:center?800:620,Math.round(rent*.7)),food:big?1430:center?1250:1060,tier:'镇区',homePrice:big?1040000:center?740000:490000}
      : rural?{rent:Math.min(big?1070:center?690:490,Math.round(rent*.56)),food:big?1340:center?1130:975,tier:big||center?'城市周边乡村':'乡村',homePrice:big?890000:center?610000:420000}
      : {rent,food,tier:big?'大城市':center?'区域中心城市':'普通城市',homePrice:big?3200000:center?1400000:780000};
    const rates=G.CNEras?.rates(l);
    if(rates){
      prices.rent=Math.round(prices.rent*rates.rent);
      prices.homePrice=Math.round(G.CNPrices.housePrice(l,prices.homePrice)*rates.district);
      prices.food=Math.round(prices.food*rates.daily);
    }
    const future=G.CNLiving?.district(l);
    if(future)prices.rent=10*Math.round(prices.rent*future.rent/10);
    const localWage=Math.round(wage*(rates?.wage??1)*(future?.wage??1));
    return {minMonthly:Math.round(minMonthly*(rates?.floor??1)),wage:localWage,averageMonthly:Math.round(localWage*1.8/12),...prices};
  }
  function completedDegree(l){
    const inSchool=['univ','college','grad'].includes(l.edu.stage)&&l.edu.funding?.outcome!=='completed';
    const stage=l.edu.stage;
    const junior=stage==='jhs'||stage==='training'||l.flags.earlyWork||l.edu.admission?.route==='training'||
      l.age<18&&['hs','voc'].includes(stage);
    const fallback=stage==='baby'?'未入学':stage==='elem'?'小学':
      junior?'初中':'高中';
    const completed=l.edu.funding?.outcome==='completed';
    const awarded=completed?(l.edu.graduate?'硕士':l.edu.tier==='专科'?'大专':l.edu.tier?'本科':''):'';
    const order=['未入学','小学','初中','高中','中职','大专','本科','硕士','博士'];
    const aliases={'专科':'大专','高职':'大专','大学专科':'大专','普通本科':'本科','大学本科':'本科','本科毕业':'本科','硕士研究生':'硕士','博士研究生':'博士'};
    const records=[l.eduDone,l.flags.lastStudyDegree,awarded];
    if(!inSchool&&l.edu.funding?.outcome!=='unfinished')records.push(l.flags.degree);
    return records.map(d=>Object.hasOwn(aliases,d)?aliases[d]:d)
      .reduce((best,d)=>order.indexOf(d)>order.indexOf(best)?d:best,'')||fallback;
  }
  const degreePay={
    '中职':{basic:.025,skilled:.10,college:0},
    '大专':{basic:.04,skilled:.17,college:.06},
    '本科':{basic:.06,skilled:.22,college:.20},
    '硕士':{basic:.07,skilled:.28,college:.39},
    '博士':{basic:.07,skilled:.31,college:.57}
  };
  function payQuote(l,kind,k=1.2,random=l.r){
    const p=profile(l),degree=completedDegree(l);
    let school=0;
    if(degreePay[degree]&&['大专','本科','硕士','博士'].includes(degree)){
      // 游戏内的高竞争院校样本，不代表现实排名。
      const selective=['北京大学','清华大学','复旦大学','上海交通大学','浙江大学','中国科学技术大学','南京大学','中国人民大学','武汉大学','华中科技大学'].includes(l.edu.school);
      const graduate=degree==='硕士'||degree==='博士';
      school=(graduate&&selective?(degree==='博士'?.69:.59):({985:graduate?.26:.18,211:.10}[l.edu.tier]||0))*
        (kind==='basic'?.15:kind==='skilled'?.55:1);
    }
    const experience=Math.min(.25,(l.careerYears||0)*.008),base=kind==='basic'?.61:kind==='skilled'?.76:.82;
    const raw=p.wage*base*(k/1.35)*(1+experience)*Math.exp(random.norm(0,.13)),floor=p.minMonthly*12;
    const baseline=Math.round(Math.max(floor,raw));
    const degreeFactor=1+(degreePay[degree]?.[kind]||0);
    const degreeIncome=Math.round(Math.max(floor,raw*degreeFactor));
    const income=Math.round(Math.max(floor,raw*(degreeFactor+school)));
    return {income,educationBonus:income-baseline,schoolBonus:income-degreeIncome};
  }
  const startingPay=(l,kind,k,random)=>payQuote(l,kind,k,random).income;
  function earned(l){
    if(!l.job||l.retired)return Math.round(l.income);
    const studyFactor=G.CNStudy.active(l)?.7:1;
    return Math.round(l.income*(l.flags.weekdayCare>=l.age?.9:1)*studyFactor*(G.CNHistory?.payFactor?.(l)??1)*(G.CNParentCare?.wageFactor(l)??1)*(G.CNRaising?.wage(l,'self')??1)*(G.CNCareerArcs?.workPayFactor(l)??1));
  }
  const takeHome=l=>Math.round(earned(l)*(l.job&&!l.retired?.9:1));
  G.CNEconomy={profile,address,atLocation,birthAddress,validTown,parentAddress,completedDegree,payQuote,startingPay,takeHome,earned,validCountySeat,sameLocation,locationName,homeCounty,localCountyMove,returnHome,moveCost,moveSupport,rentSource};
})(typeof window!=='undefined'?window:globalThis);
