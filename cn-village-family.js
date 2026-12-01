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
    const kind=r.pick(['farm','mixed','mixed','local','local','oneAway','oneAway','bothAway']);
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
    return jobs+f.away.map(k=>parentName[k]).join('和')+'在'+f.destination.city+'工作，你平日跟'+carers(l)+'在老家生活。';
  }

  function summary(l) {
    const f=l.villageFamily;
    if (!f) return '';
    const head='小时候家里'+labels[f.kind]+'。';
    // 成年后叙述已发生的童年经历，不根据几十年后的亲属生死改写记忆。
    if (l.age>=18) {
      if (f.route==='moved') return head+'上学时，你曾随家人搬到'+f.destination.city+'。';
      if (f.route==='returned') return head+'小学时，'+parentName[f.returnedParent]+'回乡找了工作。';
      if (f.route==='visits') return head+'童年有过趁假期去'+f.destination.city+'探亲的日子。';
      return head;
    }
    const away=f.away.filter(k=>l.fam[k].alive);
    return (f.route==='returned'?'小学时，'+parentName[f.returnedParent]+'回乡找了工作。':head)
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
    return '家人先落实了租住的房间和上学安排，再把你的书包、被褥搬到'+d.city+'。以后上学、交朋友，都从这里开始。';
  }

  function decisions(l,{dec,opt}) {
    const f=l.villageFamily;
    if (!f || !l.alive) return null;
    const away=f.away.filter(k=>l.fam[k].alive);
    if (away.length && l.age===5 && !l.done.villageBeforeSchool) {
      const city=f.destination.city, worker=away.map(k=>parentName[k]).join('和');
      return [dec(l,'villageBeforeSchool','小学去哪里读',
        worker+'打电话说，'+city+'的房东答应让家里多住一个人。明年上小学，可以去那边，也可以留在老家跟'+carers(l)+'住。家里想在报名前听听你的意思。',[
        opt('想去一起生活，请大人安排搬家','随迁到'+city+'，入读当地学校，社交 +3',moveWithFamily),
        opt('先留在老家，放假去探亲','留在原学校片区，记下假期往返的约定，心情 +3',l=>{
          f.route='visits';l.stats.happy+=3;
          return '家里把下次放假的日子圈起来。你问能不能在那里也留一只枕头，下次去的时候用。';
        },2),
        opt('在熟悉的地方读书，固定时间通话','在老家上学，约好每周聊一件小事，社交 +3',l=>{
          f.route='calls';l.stats.social+=3;
          return '你挑了一个不用赶集的晚上。以后电话接通，先讲你最近的一件事，再听大人说说他们那边的生活。';
        })])];
    }
    if (away.length && l.age===10 && !l.done.villageReunion && ['visits','calls'].includes(f.route)) {
      const key=away[0],who=parentName[key];
      const reunion=f.route==='visits'?'你在家人务工的地方过了几周暑假。回程的车票已经买好，临走前':'这几年你们大多在电话里说话。这次家人休假回来，吃过饭';
      return [dec(l,'villageReunion','开学前再商量一次',reunion+'，你们重新商量开学后的生活。',[
        opt('搬到务工地，跟那边的家人一起住','迁居'+f.destination.city+'，转入当地小学，社交 +3',moveWithFamily),
        opt('希望在家乡一起生活',who+'接下本地工作，留在原校，心情 +4',l=>{
          f.away=f.away.filter(k=>k!==key);f.returnedParent=key;f.route='returned';
          l.fam[key].job.title='镇上商店店员';l.flags.livesWithParents=true;l.stats.happy+=4;
          return who+'原本就在等镇上商店的回信。这回接下工作，留在老家。放学路过柜台，你可以探头打声招呼。';
        }),
        opt('继续两头来往','继续在老家上学，社交 +3',l=>{
          l.stats.social+=3;
          return '你说出了最舍不得的人，也听到了大人留下工作的理由。大家留了份彼此的时间表，下次有人换班就及时说。';
        },2)])];
    }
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
    return f.route!=='returned'||(l.age>=10&&parentKeys.includes(f.returnedParent)&&!f.away.includes(f.returnedParent));
  }
  G.CNVillageFamily={create,decisions,summary,birthText,valid,source};
})(typeof window!=='undefined'?window:globalThis);
