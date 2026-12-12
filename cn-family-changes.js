/* 出生地留在出生记录。父母的后来住处和家用单独记。 */
(function(G){
  const draw=(l,s)=>G.CNQueer.draw(l.seed,s),money=n=>G.CNEngine.money(n);
  const pair=l=>G.CNSociety.parentTitle('father',l)===G.CNSociety.parentTitle('mother',l);
  function schedule(l,key,from,to,odds){
    return !l.fam[key]&&draw(l,0x46414d00+from)<odds&&l.age===from+Math.floor(draw(l,0x46414d01+to)*(to-from+1));
  }
  function move(l,log){
    l.fam.birthHome??=l.fam.home;
    const old=G.CNEconomy.parentAddress(l),p=G.CN_DATA.provinces.find(p=>p.name===old.pref);
    const both=l.fam.mother.alive&&l.fam.father.alive;
    const parent=both&&!l.fam.separation?(pair(l)?'家里人':'爸妈'):G.CNSociety.parentTitle(both?l.fam.separation.primary:l.fam.mother.alive?'mother':'father',l);
    const cityChoices=p.cities.filter(c=>c!==old.city);
    const follows=l.age<18&&l.flags.livesWithParents&&!(l.villageFamily?.away.length&&l.villageFamily.route!=='moved');
    const to=old.rural||old.town?{pref:old.pref,city:old.city,rural:false}:
      cityChoices.length?{pref:old.pref,city:cityChoices[Math.floor(draw(l,0x46414d70)*cityChoices.length)],rural:false}:null;
    if(!to){
      l.fam.address={...old,age:l.age};l.fam.home='换租后的住处';
      log(l,'family',follows?'搬完家那晚，床架还没装。你从封好的纸箱里找到了明天要交的作业，才想起早上得换条路去上学。':
        parent+(l.year<2012?'托人捎来一张纸条，上面抄着新门牌和邮编，叮嘱你往后别寄错地方。':'发来一张新门口的照片，提醒你下次寄快递时先改地址。'));
      return true;
    }
    l.fam.address={...to,age:l.age};l.fam.home='搬家后租住的房子';
    if(follows){
      if(l.job)G.CNCareer.relocate(l,to.pref,to.city,false);
      else {
        Object.assign(l,to);delete l.countySeat;delete l.town;
        l.trail.push({age:l.age,...to});
        if(l.edu.stage==='elem')l.edu.school=to.city+'的片区小学';
        if(['jhs','hs','voc'].includes(l.edu.stage))l.edu.school=to.city+'的接收学校';
      }
      l.flags.livesWithParents=true;
      log(l,'family','家里搬到'+to.city+'。你给装课本的纸箱画了个圈，想在报到那天不用先拆完半个屋子。'+(old.rural?'老屋还在，放假还能回去。':''));
    }else {
      if(!G.CNEconomy.sameLocation(l,to))l.flags.livesWithParents=false;
      log(l,'family',parent+'说搬到'+to.city+'了，'+(l.year<2012?'信里还画了张路线图':'接着又发了张公交站的照片')+'：“下次到了车站，我来接你。”');
    }
    return true;
  }
  function income(l,log){
    const before=G.CNHousehold.currentIncome(l);
    const stronger=draw(l,0x46414d61)<.48;
    const alive=['father','mother'].filter(k=>l.fam[k].alive);
    const key=alive[Math.floor(draw(l,0x46414d62)*alive.length)];
    const who=key=>G.CNSociety.parentTitle(key,l);
    const variants=stronger?(l.origin.settlement==='城区'?
      ['单位要开新门店，'+who(key)+'接下了店长的活。','以前偶尔结款的订单稳定下来，家里今年多了一大笔收入。']:
      ['镇上食品厂招熟手，'+who(key)+'找到了一份常年有班的活。','今年有收购商上门签了单。家里不用再等集市开摊才有进账。']):
      (l.origin.settlement==='城区'?
      ['原来的单位关了一个部门，'+who(key)+'收入少了一大截。','做的几单生意收不回款，家里开始逐笔推迟大件开支。']:
      ['收购价跌了。地里的东西卖出去，剩下的钱比去年少一大截。','镇上接的活停了几个月。原本用来存钱的那笔收入接不上了。']);
    l.fam.incomeChange={age:l.age,factor:stronger?1.52:.57};
    const after=G.CNHousehold.currentIncome(l);
    log(l,'family',variants[Math.floor(draw(l,0x46414d63)*variants.length)]+' 家里的年收入从约 '+money(before)+' 变为 '+money(after)+'。',stronger?'good':'bad');
  }
  function divorce(l,log){
    const who=key=>G.CNSociety.parentTitle(key,l);
    const residents=G.CNHousehold.parentResidents(l);
    const stays=residents.length===1?residents[0]:draw(l,0x44495601)<.63?'mother':'father';
    const leaves=stays==='mother'?'father':'mother';
    l.fam.separation={age:l.age,primary:stays};
    l.stats.happy-=7;
    l.flags.familyCrisisAge=l.age;
    if(pair(l)){
      log(l,'family',l.fam[stays].name+'和'+l.fam[leaves].name+'决定分开过日子。'+
        (l.age<18?'两个人一起告诉你，以后谁接你放学，得先在日历上写好。':'再回老家，你得跑两处了。'),'bad');
      return;
    }
    const lines=l.age<18&&!residents.length?[
      '爸妈回来看你，这一次，把离婚的事也说了。你还是在这里上学。临走时，两个人各留了一个地址。',
      '你问爸妈下次是不是还一起回来。'+who(stays)+'沉默了一会儿，说他们已经离婚，以后会分开来看你。'
    ]:l.age<18?[
      '开饭前，你照旧拿出筷子。'+who(stays)+'接过去，放回一双：“我跟你'+who(leaves)+'离婚了。以后你跟我住，'+(l.year<1995?'礼拜天':'周末')+'想见'+who(leaves)+'，咱们就约。”',
      '爸妈都来接你放学，坐下才说已经办完离婚。你跟'+who(stays)+'住。下周谁来接你，他们写在了日历上。'
    ]:[
      (l.year<1995?'你回家才知道，爸妈已经办完离婚。':'爸妈前后打来两个电话，说离婚手续办完了。')+who(leaves)+'已经搬出去，之后你要是回去，也得再约一趟见面。',
      '你问过年该订哪一天的票。'+who(stays)+'把来回车次看了一遍，说离婚以后住的是两个地方，最好各留一个下午。'
    ];
    log(l,'family',lines[Number(draw(l,0x44495602)<.5)]+' 他们此后分开过日子，能一起拿出来的家用少了。','bad');
  }
  function year(l,log){
    if(!G.CNSociety.parentsAlive(l))return;
    if(schedule(l,'separation',6,22,.09)&&l.fam.father.alive&&l.fam.mother.alive){divorce(l,log);return;}
    if(schedule(l,'address',8,31,.19)&&move(l,log))return;
    if(schedule(l,'incomeChange',9,33,.24))income(l,log);
  }
  G.CNFamilyChanges={year};
})(typeof window==='undefined'?globalThis:window);
