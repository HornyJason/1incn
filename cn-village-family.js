/* 农村职业、务工流动与童年照护。各类家庭的抽签权重仅用于故事多样性。 */
(function (G) {
  const parentKeys = ['father','mother'];
  const parentName = {father:'爸爸', mother:'妈妈'};
  const localWork = ['镇上商店店员','县里工厂操作工','农机维修员','乡镇餐馆厨师','村镇快递员'];
  const migrantWork = ['物流分拣员','工厂质检员','餐馆厨师','商场售货员','设备维修工'];
  const labels = {farm:'两人务农',mixed:'务农兼业',local:'就近就业',oneAway:'一人外出务工',bothAway:'两人外出务工'};
  const source = {title:'国家统计局《2025年农民工监测调查报告》',url:'https://www.stats.gov.cn/sj/zxfb/202604/t20260430_1963472.html',use:'参考本地非农就业、外出务工和随迁子女就学等生活情形，家庭组合和事件概率为游戏设定。'};

  function create(l) {
    if (!l.rural || l.villageFamily) return;
    const r=G.LifeEngine.R(l.seed ^ 0x7611a9);
    const initial=r.pick(['farm','mixed','mixed','local','local','oneAway','oneAway','bothAway']);
    const kind=initial==='oneAway'&&G.CNQueer.draw(l.seed,0x56464132)<.25?'bothAway':initial;
    const first=r.pick(parentKeys), second=parentKeys.find(k=>k!==first);
    const farmJobs=['种植户','养殖户','蔬菜种植户'];
    if (['黑龙江省','吉林省','辽宁省'].includes(l.birthPref)) farmJobs.push('玉米种植户');
    if (['新疆维吾尔自治区','宁夏回族自治区','甘肃省'].includes(l.birthPref)) farmJobs.push('瓜果种植户');
    const ownProvince=G.CN_DATA.provinces.find(p=>p.name===l.birthPref);
    const others=G.CN_DATA.provinces.filter(p=>p.name!==l.birthPref);
    const dest=ownProvince.cities.length>1 && r.chance(.6)?ownProvince:r.pick(others);
    const away=kind==='bothAway'?[first,second]:kind==='oneAway'?[first]:[];
    const family={kind,away,guardian:r.pick(['奶奶','外婆','爷爷','外公'])};
    if (away.length) family.destination={pref:dest.name,city:r.pick(dest.cities.filter(c=>c!==l.birthCity))};
    for (const key of parentKeys) {
      const farming=kind==='farm'||((kind==='mixed'||kind==='oneAway') && key===second);
      l.fam[key].job.title=r.pick(away.includes(key)?migrantWork:farming?farmJobs:localWork);
    }
    l.villageFamily=family;
  }

  function carers(l) {
    const f=l.villageFamily;
    const withChild=parentKeys.filter(k=>l.fam[k].alive && (f.route==='moved'?f.away.includes(k):!f.away.includes(k)));
    return withChild.map(k=>parentName[k]).join('和') || (f.route==='moved'?'亲人':f.guardian);
  }

  function birthText(l) {
    const f=l.villageFamily;
    if (!f) return '';
    const jobs='爸爸是'+l.fam.father.job.title+'，妈妈是'+l.fam.mother.job.title+'。';
    if (!f.away.length) return jobs+'家里的住处是'+l.fam.home+'，他们在本地谋生，一家人住在一起。';
    if (f.away.length===2) return '你出生后，爸妈都回'+f.destination.city+'打工。'+jobs+'你留在村里，平时跟'+f.guardian+'一起住。';
    return jobs+f.away.map(k=>parentName[k]).join('和')+'在'+f.destination.city+'工作，你平日跟'+carers(l)+'在老家生活。';
  }

  function summary(l) {
    const f=l.villageFamily;
    if (!f) return '';
    const head='小时候家里'+labels[f.kind]+'。';
    // 成年后叙述已发生的童年经历，不根据几十年后的亲属生死改写记忆。
    if (l.age>=18) {
      if (f.route==='moved') return head+'上学时，你曾随家人搬到'+f.destination.city+'。';
      if (f.route==='returned') return head+'小时候，'+parentName[f.returnedParent]+'回乡找了工作。';
      if (f.route==='visits') return head+'童年有过趁假期去'+f.destination.city+'探亲的日子。';
      return head;
    }
    const away=f.away.filter(k=>l.fam[k].alive);
    return (f.route==='returned'?'小时候，'+parentName[f.returnedParent]+'回乡找了工作。':head)
      +(away.length&&f.route!=='moved'?away.map(k=>parentName[k]).join('和')+'在'+f.destination.city+'工作。':'')
      +'平日和'+carers(l)+'一起生活。';
  }

  function moveWithFamily(l) {
    const f=l.villageFamily,d=f.destination;
    if (!f.away.some(k=>l.fam[k].alive)) return '家里的安排有了变化，你先跟平时带你的家人商量。';
    f.route='moved';l.pref=d.pref;l.city=d.city;l.rural=false;l.flags.livesWithParents=true;
    l.trail.push({age:l.age,pref:d.pref,city:d.city,rural:false});
    if (l.edu.stage==='elem') l.edu.school=d.city+'某小学';
    l.stats.social+=3;
    return '家里在'+d.city+'租好了房，也找到了能上的小学。临走那天，大人把被子和你的书包装进了同一个袋子。';
  }

  function year(l,log) {
    const f=l.villageFamily;
    if(!f||f.route||l.done.villageBeforeSchool||l.age<5||l.age>6||!l.rural)return;
    const away=f.away.filter(key=>l.fam[key].alive);
    if(!away.length)return;
    l.done.villageBeforeSchool=true;
    l.done.villageReunion=true;
    const roll=G.CNQueer.draw(l.seed,0x56464631),key=away[0],who=parentName[key];
    const bothAway=away.length===2;
    const moveChance=bothAway?.32:.21;
    if(roll<moveChance){
      log(l,'family',moveWithFamily(l));
    }else if(roll<moveChance+.20){
      f.away=f.away.filter(k=>k!==key);f.returnedParent=key;f.route='returned';
      l.fam[key].job.title='镇上商店店员';l.flags.livesWithParents=true;
      log(l,'family',bothAway?who+'先回了村，下周去镇上的商店上班。另一位还在'+f.destination.city+'工作。你放学经过商店时，有时能看见'+who+'在柜台里忙。':
        who+'把在外地的房退了，回镇上的商店做事。下午放学，你从店门口过，柜台里就能看见'+who+'。');
    }else if(roll<.77){
      f.route='visits';
      log(l,'family',bothAway?'你留在村里读小学。爸妈轮着上班，商量着等放假接你到'+f.destination.city+'住几天。'+f.guardian+'先把车站的名字记到了日历上。':
        '家里把你的小学报在老家。'+who+'说等放假再来接你，顺手把往返的车次也发给了'+carers(l)+'。');
    }else{
      f.route='calls';
      log(l,'family',bothAway?'你留在村里读小学。爸妈下班的点不一样，饭桌上的电话有时响两回。'+f.guardian+'把它留在靠你那边，叫你接起来先讲今天老师教了什么。':
        '小学报在老家，'+who+'还在'+f.destination.city+'上班。这阵子逢周末晚饭一过，家里的电话就会响。');
    }
  }

  function decisions(l,{dec,opt}) {
    const f=l.villageFamily;
    if (!f || !l.alive) return null;
    if (!['farm','mixed','local'].includes(f.kind)||l.age!==8||l.done.villageSkills) return null;
    const farm=f.kind!=='local';
    const topic=farm?'种养观察':'生活记账';
    return [dec(l,'villageSkills',farm?'种下去的那一排什么时候发芽':'小票上少记了一笔',farm?
      '大人翻本子找去年播种的日子。一页上只画了两道线，谁也想不起那天是下雨了，还是刚浇过水。':
      '盘账时，家里人发现这一笔只写了收多少钱。柜台上还有三张小票，得重新算哪张对得上。',[
      opt(farm?'挑一个角落，连续观察一星期':'把日期、数量和单价分开记','知识 +4，获得兴趣「'+topic+'」',l=>{
        if (!l.hobbies.includes(topic)) l.hobbies.push(topic);l.stats.know+=4;
        return farm?'你每天画一张小图，才发现光看最后一天会漏掉好多事。本子上有了用你名字标的一栏。':'你把每一行都核了一遍，找回那笔忘记单写的零头。下次有了自己的零用钱，也能照这样记。';
      }),
      opt('拿起纸笔，画出大人平常工作的一天','心情 +3，获得兴趣「速写」',l=>{
        if (!l.hobbies.includes('速写')) l.hobbies.push('速写');l.stats.happy+=3;
        return '第一张把手画大了，你反倒很喜欢。慢慢地，家里人也愿意停一会儿，等你画完。';
      }),
      opt('约朋友出去玩，回来再听','社交 +3',l=>{l.stats.social+=3;return '你和院门外等你的朋友跑远了。大人收起本子，也没催你非得学会什么。';})])];
  }

  function valid(l) {
    const f=l.villageFamily;
    if (f==null) return true;
    if (!Object.hasOwn(labels,f.kind)||!Array.isArray(f.away)||f.away.length>2||new Set(f.away).size!==f.away.length||!f.away.every(k=>parentKeys.includes(k))) return false;
    if (!['奶奶','外婆','爷爷','外公'].includes(f.guardian)) return false;
    const migrant=['oneAway','bothAway'].includes(f.kind);
    if (migrant&&!G.CN_DATA.provinces.some(p=>p.name===f.destination?.pref && p.cities.includes(f.destination.city))) return false;
    if (f.route!=null&&(!migrant||l.age<5||!['calls','visits','moved','returned'].includes(f.route))) return false;
    const initialAway=f.kind==='oneAway'?1:f.kind==='bothAway'?2:0;
    if (f.away.length!==initialAway-(f.route==='returned'?1:0)) return false;
    return f.route!=='returned'||(l.age>=5&&parentKeys.includes(f.returnedParent)&&!f.away.includes(f.returnedParent));
  }
  G.CNVillageFamily={create,year,decisions,summary,birthText,valid,source};
})(typeof window!=='undefined'?window:globalThis);
