/* 稀有童年支线。离开、安置和重逢分别记入人生，不改写生辰与出生地。 */
(function(G){
  'use strict';
  const draw=(l,salt)=>G.CNQueer.draw(l.seed,salt);
  const separated=l=>!!l.missingChild&&l.missingChild.returnedAge==null;

  function move(l,to){
    delete l.town;delete l.countySeat;
    Object.assign(l,to);
    l.trail.push({age:l.age,...to});
  }
  function disappear(l){
    const regions=G.CN_DATA.provinces.filter(p=>p.name!==l.pref&&p.name!==l.birthPref);
    const r=G.LifeEngine.R(l.seed^0x4d495353);
    const pref=r.pick(regions),away={pref:pref.name,city:r.pick(pref.cities),rural:false};
    l.missingChild={start:l.age,home:G.CNEconomy.address(l),away,searchAge:l.age+r.int(1,2)};
    move(l,away);l.flags.livesWithParents=false;
    l.stats.happy-=12;
    return '家人找不到你，当天就报了警。你被人带到了外地。后来民警找到了你，先安排你在'+away.city+'暂住。你还没见到家里人，工作人员在查他们的消息。';
  }
  function start(l,{dec,opt}){
    const where=l.rural?'在镇上赶集':'在市场买东西';
    return dec(l,'missingChildStart','一回头，家里人不见了',
      '你跟家里人'+where+'。玩具摊前围上一圈人，你踮脚看了一会儿，再回头就找不着家里人了。一个陌生人指着出口说：“跟我走，我带你找。”',[
        opt('请摊主帮我找家里人','在摊位旁等，知识 +3',()=>{
          l.stats.know+=3;
          return '摊主请你先坐在自己旁边。等了几分钟，家里人从卖菜那排匆匆跑了过来。';
        },4),
        opt('留在这儿，喊家里人','在原地等，社交 +3',()=>{
          l.stats.social+=3;
          return '你喊了好几声。家里人就在隔壁一排，听见声音后跑了过来。';
        },3),
        opt('跟对方去找家里人','可能离开家乡，引出寻亲支线',()=>{
          if(draw(l,0x4d495354)<.35)return disappear(l);
          return '你刚走了几步，卖玩具的摊主就叫住了你。家里人正在摊位后面找你。';
        },1)
      ]);
  }
  function search(l,{dec,opt},state){
    const schedule=(wait,spoken)=>{
      state.returnAge=l.age+wait;
      if(spoken){l.stats.know+=4;return '你记得以前住的地方叫什么，也记得几个亲人的称呼。工作人员把你说的记了下来，打算和原先的寻人记录一起核对。';}
      l.stats.happy+=4;
      return '老师陪你坐了一会儿。工作人员答应等你准备好再问，你也可以下次把想得起来的画在纸上。';
    };
    return dec(l,'missingChildSearch','你还记得以前住在哪儿吗？',
      '老师把你叫到办公室。来找你家人的工作人员拿出张地图，问你还记得村口或家附近有什么。老师问你，要不要自己留在这儿陪你。',
      [opt('试着说说记得的地名和家里人','提供线索，知识 +4',()=>schedule(1,true),2),
       opt('请老师陪我，改天再说','先缓一缓，心情 +4',()=>schedule(2,false),2)]);
  }
  function reunion(l,{dec,opt},state){
    const parents=G.CNSociety.parentsAlive(l);
    const who=parents?'家里人':'老家的亲属';
    const text='工作人员说找到家了。'+who+'在隔壁等着，手里有张你学走路时的照片。老师说可以先见面，转学的时间还有得商量。';
    const finish=gradual=>{
      const address=l.fam.address||state.home;
      const {pref,city,rural,town,countySeat}=address;
      move(l,{pref,city,rural,...(town?{town}:{}),...(countySeat?{countySeat}:{})});
      state.returnedAge=l.age;l.flags.livesWithParents=parents;
      if(l.edu.stage==='elem')l.edu.school=(town?.name||countySeat||(rural?l.birthVillage?.town:'')||city)+(rural||town?'中心小学':'某小学');
      if(gradual){
        l.stats.happy+=5;
        return '你们先在老师办公室见了面。学期结束后，工作人员陪你搬回家乡，原来的老师把转学要用的材料交给了你。';
      }
      l.stats.social+=5;
      return who+'陪你收拾了书包。你们一起回到'+G.CNEconomy.locationName(l)+'，熟悉一下家里的住处，再去新学校报到。';
    };
    return dec(l,'missingChildReunion','坐在对面的，是你家里人',text,[
      opt('和家里人一起回去','回到家乡读书，社交 +5',()=>finish(false),2),
      opt('先见面，等这学期结束再转学','学期结束搬回家乡，心情 +5',()=>finish(true),2)
    ]);
  }
  function later(l,{dec,opt},state){
    return dec(l,'missingChildLater','原来那所学校还留着你的学籍材料',
      '小学老师从旧通讯录里找到家里的电话。学校在清档案柜，把你在'+state.away.city+'读书时的材料单独装了起来。老师问你现在住哪儿，好寄给你。',[
        opt('请老师寄来，顺便问问当年的同学','拿回材料，社交 +4',()=>{
          l.stats.social+=4;G.CNSociety.addContact(l,'missing-classmate','在外地读小学时的同学');
          return '老师先问了当年同桌愿不愿联系，才把你的号码转过去。对方发来一句：“你还记得我们教室在几楼吗？”';
        },2),
        opt('只取自己的材料，其他先放一放','保留记录，心情 +3',()=>{
          l.stats.happy+=3;return '快递里夹着你的第一张学生卡。你把卡放进抽屉，回了老师一句谢谢。';
        })
      ]);
  }
  function decisions(l,kit){
    const state=l.missingChild;
    if(!state&&l.age===5&&!l.done.missingChildStart&&draw(l,0x4d495352)<.012)return [start(l,kit)];
    if(!state)return null;
    if(separated(l)){
      if(state.returnAge!=null&&l.age>=state.returnAge)return [reunion(l,kit,state)];
      if(state.returnAge==null&&l.age>=state.searchAge)return [search(l,kit,state)];
      return [];
    }
    if(l.age>=20&&l.age<=24&&!l.done.missingChildLater)return [later(l,kit,state)];
    return null;
  }
  function valid(l){
    const s=l.missingChild;
    if(s==null)return true;
    const where=x=>x&&typeof x.rural==='boolean'&&G.CN_DATA.provinces.some(p=>p.name===x.pref&&p.cities.includes(x.city))&&
      G.CNEconomy.validCountySeat(x)&&(!x.town||G.CNEconomy.validTown(x));
    return s.start===5&&l.age>=s.start&&l.done.missingChildStart&&where(s.home)&&where(s.away)&&
      s.home.pref!==s.away.pref&&!s.away.rural&&[6,7].includes(s.searchAge)&&
      (s.returnAge==null?!l.done.missingChildSearch:[s.searchAge+1,s.searchAge+2].includes(s.returnAge)&&l.done.missingChildSearch)&&
      (s.returnedAge==null?!l.done.missingChildReunion:s.returnedAge===s.returnAge&&s.returnedAge<=l.age&&l.done.missingChildReunion)&&
      (!separated(l)||G.CNEconomy.sameLocation(l,s.away)&&!l.flags.livesWithParents);
  }
  G.CNMissingChild={separated,decisions,valid};
})(typeof window!=='undefined'?window:globalThis);
