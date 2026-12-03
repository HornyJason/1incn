/* 家庭收入以 2025 年价格表示。每行保留该省统计公报或住户收支发布的原文地址。 */
(function(G){
  'use strict';
  // 2025 年，按常住地，元/人/年。先城镇、后农村。
  const rows=[
    ["北京市",96292,42012,"https://www.beijing.gov.cn/renwen/bjgk/202607/t20260710_4756991.html"],
    ["天津市",60099,34465,"https://www.tj.gov.cn/sq/tjgb/202603/t20260327_7271193.html"],
    ["河北省",47544,23319,"https://www.hbshgzb.gov.cn/2026-04/13/content_9499919.htm"],
    ["山西省",44649,19766,"https://wjw.shanxi.gov.cn/xwzx/szyw/202601/t20260126_10048164.shtml"],
    ["辽宁省",50057,23942,"https://www.ln.gov.cn/web/sqgk/rmsh/2026040910105851179/index.shtml"],
    ["吉林省",40817,21911,"https://tjj.jl.gov.cn/tjsj/tjgb/ndgb/202604/t20260427_3627028.html"],
    ["黑龙江省",39901,22188,"https://tjj.hlj.gov.cn/tjj/c106779/202603/c00_31925539.shtml"],
    ["上海市",96842,48122,"https://tjj.sh.gov.cn/tjgb/20260330/e0772941e8e041eaaad2df850b44ef98.html"],
    ["江苏省",68956,34147,"https://tj.jiangsu.gov.cn/art/2026/3/19/art_85764_11744302.html"],
    ["浙江省",81649,45154,"https://zjzd.stats.gov.cn/zwgk/zfxxgkml/tjxx/tjgb/art/2026/art_48c3c7315981425f9c25b53eab4d65d0.html"],
    ["福建省",61437,30162,"https://fj.gov.cn/zwgk/sjfb/tjgb/202603/t20260313_7109476.htm"],
    ["山东省",56444,26613,"https://www.sdxc.gov.cn/jryw/snzdxw/202603/t20260303_17499908.htm"],
    ["河南省",43926,22550,"https://www.hnwx.gov.cn/2026/04-17/75329.html"],
    ["湖北省",49164,23921,"https://tjj.hubei.gov.cn/tjsj/tjgb/ndtjgb/qstjgb/202603/t20260318_5894639.shtml"],
    ["湖南省",53369,23501,"https://tjj.hunan.gov.cn/hntj/tpxw/202603/t20260325_33940711.html"],
    ["广东省",63974,28170,"https://gdzd.stats.gov.cn/sjfb/sjjd/202601/t20260120_182629_mo.html"],
    ["海南省",45829,23307,"https://stats.hainan.gov.cn/tjj/ywdt/xwfb/202601/t20260123_4015998.html"],
    ["重庆市",51854,23448,"https://tjj.cq.gov.cn/zwgk_233/fdzdgknr/tjxx/sjjd_55469/202603/t20260326_15568538.html"],
    ["云南省",46699,18514,"https://www.ynrd.gov.cn/html/2026/szyw2025_0401/4045337.html"],
    ["西藏自治区",58794,23184,"https://www.xizang.gov.cn/zwgk/zfsj/ndtjgb/202603/t20260331_532204.html"],
    ["甘肃省",43910,15001,"https://fgw.pingliang.gov.cn/gsyw/art/2026/art_622541bfa5c14968812de16371a964dc.html"],
    ["宁夏回族自治区",46593,20142,"https://fzggw.nx.gov.cn/sjfb/yxfx/202601/t20260126_5149368.html"],
    ["新疆维吾尔自治区",45106,20793,"https://www.xinjiang.gov.cn/xinjiang/tjgb/202607/2bb53ad182344d03a31714993ecd71af.shtml"],
    ["内蒙古自治区",52829,23855,"https://szb.nmgnews.com.cn/nmgrb/html/2026-04/09/content_56221_278097.htm"],
    ["安徽省",51737,23828,"https://api.app.anhuinews.com/pc/content/9164285.html"],
    ["江西省",49580,23956,"https://jiangxi.jxnews.com.cn/system/2026/03/26/031086616.shtml"],
    ["广西壮族自治区",44793,21149,"https://ssw.gxrb.com.cn/json/interface/epaper/index.php?code=005&date=2026-04-09&name=gxrb&xuhao=3"],
    ["四川省",49428,22494,"https://static.scjjrb.cn/files/app/scjjbapp/html/News/202603/17/99186154.html?_t=1773711735"],
    ["贵州省",46289,16764,"https://kjt.guizhou.gov.cn/xwzx/mtjj/202601/t20260122_89325017.html"],
    ["陕西省",49053,19286,"https://www.ylq.gov.cn/zfxxgk/bmxxgk/zfbm/tjj/xxgk/2044609285155172354.html"],
    ["青海省",43879,17721,"https://epaper.tibet3.com/qhrb/html/202602/28/content_261322.html"]
  ];
  const provinces=Object.fromEntries(rows.map(([province,urban,rural,url])=>[province,{urban,rural,url}]));
  const national={urban:56502,rural:24456};
  const nationalMedian={urban:51115,rural:20711};
  function income({province,rural,wealth,members=3}){
    const group=rural?'rural':'urban';
    const mean=provinces[province]?.[group]??national[group];
    // 以全国同组中位数／均值校准模拟分布，各省只代入本省同组均值。
    // 引擎传入 N(0,0.65²) 的家庭随机项；转换回标准正态，波动均值为 1。
    const variance=2*Math.log(national[group]/nationalMedian[group]);
    const variation=Math.exp(Math.sqrt(variance)*wealth/.65-variance/2);
    return Math.round(mean*members*variation);
  }
  const sources=[{title:'国家统计局 · 2025 年居民收入和消费支出情况',url:'https://www.stats.gov.cn/sj/zxfb/202601/t20260119_1962321.html',use:'全年城镇人均可支配收入均值 56,502 元、中位数 51,115 元；农村均值 24,456 元、中位数 20,711 元。游戏出生家庭以本省城乡均值和三人家庭近似估算，组内波动参考全国对应组的中位数与均值之比。各省调查来源见 cn-household.js。'}];
  function birthIncome({province,rural,wealth,livelihood,town}){
    const kind={farm:.84,mixed:.93,local:1,oneAway:1.12,bothAway:1.27};
    if(town){
      const village=income({province,rural:true,wealth,members:2.75});
      const urban=income({province,rural:false,wealth,members:2.75});
      return Math.round(village*.40+urban*.60);
    }
    return Math.round(income({province,rural,wealth,members:rural?2.5:3})*(rural?(kind[livelihood]??1):1));
  }
  function currentIncome(l){
    const living=Number(l.fam.father.alive)+Number(l.fam.mother.alive);
    return Math.round(l.fam.parentHH*living/2*(l.fam.incomeChange?.factor??1)*(l.fam.separation&&living===2?.67:1));
  }
  const parents=['father','mother'];
  const parentName=key=>key==='father'?'爸爸':'妈妈';
  const parentPlace=(l,age)=>l.trail.findLast(t=>t.age<=age)||G.CNEconomy.address(l);
  const near=(l,home)=>!!home&&G.CNEconomy.sameLocation(l,home);
  const pendingDeath=(l,key)=>l.fam.funeral?.some(f=>f.key===key&&f.noticePending);
  const campusLife=l=>l.age>=18&&!l.job&&['univ','college','grad'].includes(l.edu.stage)&&l.age<(l.flags.gradAge||22);
  function parentResidents(l){
    if(G.CNMissingChild?.separated(l)||campusLife(l)&&l.edu.campus?.lodging!=='commute')return [];
    const atHome=l.flags.livesWithParents&&near(l,G.CNEconomy.parentAddress(l));
    const away=l.villageFamily;
    const hosted=l.fam.hostedParents;
    const child=l.kinship?.childcare,care=l.fam.parentCare;
    return parents.filter(key=>l.fam[key].alive&&(
      atHome&&(!l.fam.separation||l.fam.separation.primary===key)&&
        (!away||l.age>=18||(away.route==='moved')===away.away.includes(key))||
      hosted?.keys.includes(key)&&near(l,hosted.home)||
      child?.mode==='grandparent'&&child.key===key&&G.CNRaising?.childcareAtHome(l,child)||
      care?.key===key&&care.plan==='room'&&!care.closed&&l.age<=care.until&&near(l,care.home||parentPlace(l,care.planAge))
    ));
  }
  function rentalPrice(place,rooms){
    const sqm=[0,45,68,90,115,140][rooms]??140+(rooms-5)*22;
    return Math.round(G.CNEconomy.profile(place).rent*sqm/450)*10;
  }
  const rentMoney=amount=>Math.round(amount).toLocaleString('zh-CN')+' 元';
  const childrenAtHome=l=>l.kids.filter(k=>k.alive!==false&&(l.age-k.birthAge<18||k.atParents));
  function housing(l,{addParents=[],addChild=null,omitParents=[]}={}){
    if(campusLife(l)){
      const fee=G.CNEducation.annualDormFee(l);
      return {kind:l.edu.campus?.lodging==='commute'?'commute':'dorm',rooms:0,monthly:0,fee};
    }
    if(l.flags.livingWithChild)return {kind:'childHome',rooms:0,monthly:0};
    const residentParents=[...new Set([...parentResidents(l),...addParents])].filter(key=>!omitParents.includes(key));
    const kids=childrenAtHome(l);
    if(addChild)kids.push(addChild);
    const rooms=1+kids.length+kids.filter(k=>k.grandchild&&(k.atParents||k===addChild)).length+
      (l.fam.separation?residentParents.length:Number(residentParents.length>0));
    const originHome=l.flags.livesWithParents&&near(l,G.CNEconomy.parentAddress(l));
    const shownParents=residentParents.some(key=>addParents.includes(key)||!originHome||l.fam.separation&&l.fam.separation.primary!==key);
    const guests=shownParents||addChild!=null||kids.some(k=>k.atParents);
    const self=l.house,spouseHome=G.CNFamily.spouseHome(l);
    const familyHome=l.flags.livesWithParents||G.CNLocal.isDependent(l);
    const owned=self||spouseHome;
    const capacity=self?G.CNAssets.homeRooms(self):spouseHome?(l.spouse.maritalHome.familyShared?3:2):
      familyHome?(/自建|老屋/.test(l.fam.home)?3:2):0;
    const base={rooms,capacity,guests,residentParents};
    if(capacity&&(!guests||rooms<=capacity))return {...base,kind:owned?'owned':'family',monthly:0};
    const factor=rooms===1?(G.CNHomeStories?.rentFactor(l)??1):1;
    return {...base,kind:capacity?'upsize':factor<1?'shared':'rent',monthly:Math.round(rentalPrice(l,rooms)*factor)};
  }
  function rentChange(l,options){
    const current=housing(l),next=housing(l,options);
    const change=next.monthly-current.monthly;
    if(change===0)return next.monthly?'现有住处够住，房租照旧':'现有住处够住，房租 0 元';
    if(change>0)return '换租 '+next.rooms+' 居，每月租金 '+rentMoney(next.monthly)+'（多 '+rentMoney(change)+'）';
    return '每月租金降到 '+rentMoney(next.monthly);
  }
  function hostingOptions(l){
    if(!l.alive||l.age<18||G.CNLocal.isDependent(l)||campusLife(l)||l.flags.livingWithChild||G.CNMissingChild?.separated(l))return [];
    const current=(l.fam.hostedParents?.keys||[]).filter(key=>l.fam[key].alive);
    const together=l.flags.livesWithParents?parentResidents(l).filter(key=>near(l,G.CNEconomy.parentAddress(l))):[];
    const invite=parents.filter(key=>l.fam[key].alive&&!current.includes(key)&&!together.includes(key));
    const options=invite.map(key=>({id:key,label:'接'+parentName(key)+'来同住',hint:rentChange(l,{addParents:[key]})}));
    if(invite.length===2&&!l.fam.separation)options.push({id:'both',label:'接父母来同住',hint:rentChange(l,{addParents:parents})});
    if(current.length)options.push({id:'end',label:'结束这次同住',hint:'商量好后回各自的住处，带孩子或陪护仍按原安排。'});
    return options;
  }
  function host(l,id,log){
    const option=hostingOptions(l).find(o=>o.id===id);
    if(!option)return {ok:false,message:'目前不能更改这项同住安排。'};
    if(id==='end'){
      delete l.fam.hostedParents;
      log(l,'family','你们把回去的日子商量好，接下来各住各的。');
    }else{
      const added=id==='both'?parents:[id];
      const keys=[...new Set([...(l.fam.hostedParents?.keys||[]),...added])].filter(key=>l.fam[key].alive);
      l.fam.hostedParents={keys,home:G.CNEconomy.address(l)};
      log(l,'family',(id==='both'?'爸妈':parentName(id))+'把衣服和洗漱用品搬了过来，以后和你一起住。'+option.hint+'。');
    }
    return {ok:true,message:'同住安排已记下。'};
  }
  function validHosting(l){
    const h=l.fam.hostedParents;
    return h==null||Array.isArray(h.keys)&&h.keys.length>=1&&h.keys.length<=2&&new Set(h.keys).size===h.keys.length&&
      h.keys.every(key=>parents.includes(key))&&validAddress(h.home);
  }
  function validAddress(home){
    const economy=G.CNEconomy;
    return !!home&&typeof home.rural==='boolean'&&G.CN_DATA.provinces.some(p=>p.name===home.pref&&p.cities.includes(home.city))&&
      economy.validCountySeat(home)&&(home.town==null||economy.validTown(home));
  }
  function leaveHome(l){
    delete l.fam.hostedParents;
    const care=l.fam.parentCare;
    if(care?.plan==='room'){
      care.plan='remote';
      delete care.home;
    }
  }
  G.CNHousehold={income,birthIncome,currentIncome,provinces,sources,parentName,parentPlace,parentResidents,pendingDeath,
    rentalPrice,rentMoney,housing,rentChange,hostingOptions,host,validHosting,validAddress,leaveHome};
})(typeof window!=='undefined'?window:globalThis);
