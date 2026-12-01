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
  G.CNHousehold={income,birthIncome,currentIncome,provinces,sources};
})(typeof window!=='undefined'?window:globalThis);
