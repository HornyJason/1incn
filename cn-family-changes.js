/* 出生地留在出生记录。父母的后来住处和家用单独记。 */
(function(G){
  const draw=(l,s)=>G.CNQueer.draw(l.seed,s),money=n=>G.CNEngine.money(n);
  const who=key=>key==='mother'?'妈妈':'爸爸';
  function schedule(l,key,from,to,odds){
    return !l.fam[key]&&draw(l,0x46414d00+from)<odds&&l.age===from+Math.floor(draw(l,0x46414d01+to)*(to-from+1));
  }
  function move(l,log){
    l.fam.birthHome??=l.fam.home;
    const old=G.CNEconomy.parentAddress(l),p=G.CN_DATA.provinces.find(p=>p.name===old.pref);
    const cityChoices=p.cities.filter(c=>c!==old.city);
    const follows=l.age<18&&l.flags.livesWithParents&&!(l.villageFamily?.away.length&&l.villageFamily.route!=='moved');
    const to=old.rural||old.town?{pref:old.pref,city:old.city,rural:false}:
      cityChoices.length?{pref:old.pref,city:cityChoices[Math.floor(draw(l,0x46414d70)*cityChoices.length)],rural:false}:null;
    if(!to){
      l.fam.address={...old,age:l.age};l.fam.home='换租后的住处';
      log(l,'family',follows?'家里换了个小区。搬完那天床架还没装好，你先把第二天要交的作业从箱子里翻出来。':'爸妈把新地址发了过来。寄东西以前，得把手机里存的门牌换一下。');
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
      log(l,'family','家里搬到'+to.city+'。你把装课本的箱子单独留下，报到那天要先用。'+(old.rural?'老屋还在，放假还能回去。':''));
    }else {
      if(!G.CNEconomy.sameLocation(l,to))l.flags.livesWithParents=false;
      log(l,'family','爸妈说搬到'+to.city+'了，把新门牌和离得最近的公交站都发给了你。');
    }
    return true;
  }
  function income(l,log){
    const before=G.CNHousehold.currentIncome(l);
    const stronger=draw(l,0x46414d61)<.48;
    const alive=['father','mother'].filter(k=>l.fam[k].alive);
    const key=alive[Math.floor(draw(l,0x46414d62)*alive.length)];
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
    const stays=draw(l,0x44495601)<.63?'mother':'father',leaves=stays==='mother'?'father':'mother';
    l.fam.separation={age:l.age,primary:stays};
    l.stats.happy-=7;
    l.flags.familyCrisisAge=l.age;
    const lines=l.age<18?[
      '饭桌上少摆了一双筷子。'+who(stays)+'说，'+who(leaves)+'搬出去了，你平时跟自己住，周末还可以见另一边。',
      '爸妈坐在一起告诉你，他们办完离婚了。房间照旧，谁来接放学改成两个人轮着。'
    ]:[
      '爸妈分别给你打了电话。两人已经离婚，'+who(leaves)+'搬了出去，之后探望得另约。',
      '你发现家里的快递要寄两个地址。'+who(stays)+'说手续办完了，两边以后各过各的。'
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
