/* 住在哪里、把钱和时间花给谁。未来的地方变化是同城同年的虚构情景。 */
(function(G){
  'use strict';
  const E=()=>G.CNEngine,P=G.CNPrices,m=n=>E().money(Math.round(n));
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const roll=(l,n)=>G.CNQueer.draw(l.seed,n);
  const inCity=l=>!l.rural&&!l.town&&!l.countySeat;
  const districts={
    rail:['通勤线','城东到市中心要修一条通勤线。车站开始打地基，路过的公交暂时绕行。','通勤线开通了。沿线房租涨了，住远一点也能坐车上班。',1.1,1.09,1.025],
    mill:['厂区搬迁','厂区开始往外搬。门口那排饭馆已经有两家在转租。','最后一班厂车开走了。附近房租降了，小店的熟客也少了一批。',.90,.87,.94],
    park:['新厂招工','河对岸的厂房封顶了。','新厂开工，路口多了两趟早班车。招工的工资比附近原来高，房租也跟着涨了。',1.06,1.07,1.09],
    tools:['办公自动化','几家公司开始试用能核单、排班的软件。','不少单位把重复的活儿交给了软件，招文员的少了。',1,1,.97],
    hub:['集散市场','路口的空地上开始建冷库。','新市场开门，头一辆冷藏车天没亮就到了。做买卖的人多了。',1.04,1.02,1.055]
  };
  function district(l,year=l.year){
    if(!(year>=2027)||!l.city)return null;
    let n=31;for(const c of l.city)n=(Math.imul(n,33)+c.charCodeAt(0))>>>0;
    const start=2027+n%5;if(year<start)return null;
    const cycle=Math.floor((year-start)/12),at=(year-start)%12;
    const pool=inCity(l)?['rail','mill','tools','park']:['hub','mill','park'];
    const id=pool[(cycle+n)%pool.length],d=districts[id];
    const weight=at<2?0:Math.min(1,(12-at)/4);
    const rate=v=>1+(v-1)*weight;
    return {id:at<2?'plan':id,topic:id,name:d[0],at,cycle,start:start+12*cycle,text:d[at<2?1:2],rent:rate(d[3]),price:rate(d[4]),wage:rate(d[5])};
  }
  const metro={北京:1998,天津:2006,上海:1998,广州:1999,深圳:2005,南京:2006,杭州:2013,成都:2011,武汉:2013,重庆:2006,西安:2012,苏州:2013,青岛:2016,长沙:2015,郑州:2014,合肥:2017,南宁:2017,昆明:2015,宁波:2015,无锡:2015,福州:2017,厦门:2018,沈阳:2011,大连:2016,南昌:2016,哈尔滨:2014};
  const areas={
    old:{name:'老城步梯两居',size:'small',factor:.81,desc:'离单位近，每两年心情 +1。没电梯，60 岁后每两年健康 −1。'},
    outer:{name:'远郊三居',size:'family',factor:.72,desc:'多一间房。上班每年健康 −1，每两年少一个空档。有汽车或通勤线开通后免除。'},
    metro:{name:'地铁口两居',size:'small',factor:1.18,desc:'上班不用换乘，每两年多一个空档。'}
  };
  function offers(l){
    if(l.age<18||!inCity(l)||l.year<1998||G.CNEras?.access(l).housing===false)return [];
    return Object.keys(areas).filter(id=>id!=='metro'||l.year>=metro[l.city]);
  }
  function time(l){
    const a=l.house?.area;
    let extra=l.living?.helper===l.age?1:0;
    if(l.job&&l.age%2===0&&a){
      if(a==='outer'&&!P.auto(l)&&district(l)?.id!=='rail')extra--;
      if(a==='metro')extra++;
    }
    return extra;
  }
  function properties(l,renderOffer){
    const items=offers(l).map(area=>renderOffer(l,areas[area].size,area));
    return items.length?'<details class="cn-move" data-open-key="blocks"><summary>按地段看房 · '+items.length+' 套自住房</summary>'+items.join('')+'</details>':'';
  }
  function choices(l,opt){
    return offers(l).flatMap(area=>{
      const {size,name,desc}=areas[area],q=G.CNAssets.quote(l,size,'loan',area);
      if(l.savings<q.down+q.fees||!G.CNAssets.canFinance(l,q,'self'))return [];
      return [opt('买下'+name,'首付含手续费 '+m(q.down+q.fees)+'，月供约 '+m(q.annualPayment/12)+'。'+desc,()=>{
        const result=G.CNAssets.transact(l,'buyHome',{size,mode:'loan',use:'self',area},()=>{});
        if(!result.ok)return result.message;
        l.stats.happy+=4;
        return {old:'搬完最后一箱书，你坐在楼梯上歇了半天。好在明早能多睡半小时。',outer:'小房间也能放下一张床。你算了算路上要花的时间，把闹钟往前拨了四十分钟。',metro:'第一天早高峰，你多坐了一站。到公司还是比平时早了十分钟。'}[area];
      },1)];
    });
  }
  function book(l,amount){
    l.savings+=amount;
    const f=l.finances;
    if(f?.year!==l.year)return;
    f.balance+=amount;
    if(amount<0){f.expense-=amount;f.livingOut=(f.livingOut||0)-amount;}
    else f.livingIn=(f.livingIn||0)+amount;
  }
  function friends(l,min=3){
    return G.CNPeople.roster(l).filter(e=>e.kind==='friend'&&e.near&&e.age>=18&&e.bond>=min&&e.person?.alive!==false);
  }
  function shopCost(l){return Math.round(G.CNEconomy.profile(l).wage*(l.rural?.38:l.town?.48:.64));}
  function shopName(l){
    const title=l.job?.title||l.jobHist.at(-1)?.title||'';
    return /厨|餐|烘焙/.test(title)?'早点铺':/维修|电工|机械/.test(title)?'五金店':l.rural?'杂货铺':l.town?'粮油店':l.year<2005?'小卖部':'便当店';
  }
  function childHomePrice(l,k){
    const place=k.city&&k.pref?{...l,city:k.city,pref:k.pref,town:null,countySeat:null,rural:false}:l;
    return G.CNEconomy.profile(place).homePrice;
  }
  function provision(l,k,kind,cost){
    const house=kind==='house';
    (k.provided??={})[kind]={year:l.year,amount:cost,paidInFull:true};
    l.stats.happy+=4;
    G.CNPeople.favor(l,'child-'+l.kids.indexOf(k),'一起挑了'+(house?'房子':'车'));
    return house?k.name+'拿到钥匙，先领你去看朝南的小卧室：“你们来就睡这间。”':k.name+'提车那天，副驾上的塑料膜都没来得及撕，就先来接你兜了一圈。';
  }
  function catalog(l){
    if(l.age<18||G.CNLocal.isDependent(l)||G.CNMissingChild?.separated(l))return [];
    const s=l.living||{},h=l.house,options=[],home=G.CNHousehold.housing(l),year=l.year;
    const add=(id,label,fee,hint,apply,free=false)=>options.push({id,label,fee,hint,apply,free});
    const cost=n=>P.cost(l,n);
    if(year>=1990&&s.helper!==l.age)add('helper','请钟点工来一年',cost(l.rural?2600:5500),'今年多一个空档，不续费。',v=>{
      v.helper=l.age;return '周六不用赶着洗床单、擦地了。你把这半天留给了自己。';
    },true);
    if(h&&!h.fitted&&home.kind==='owned')add('fit',h.restricted?'翻修老屋':'重新装修',Math.round(h.value*.036),'心情 +6，三年内每年心情 +1。',()=>{
      h.fitted=year;l.stats.happy+=6;return '你把厨房那扇碍事的门拆了。两个人同时转身，总算不会再撞到一起。';
    });
    if(year>=1985&&(!s.appliance||year-s.appliance>=12))add('appliance',s.appliance?'换台冰箱':'添一台大冰箱',cost(3900),'接下来六年，每年省下约 '+m(cost(520))+' 菜钱。',v=>{
      v.appliance=year;return '赶集买的鱼分成几袋冻了起来。下班晚了，拿一袋出来就能做饭。';
    });
    if(year>=1978&&G.CNSociety.parentsAlive(l)&&!s.rebuilt&&l.fam.estate&&!l.fam.estate.homeSettled){
      const rural=G.CNEconomy.parentAddress(l).rural;
      add('parents',rural?'给爸妈翻修老屋':'给爸妈家装扶手、改浴室',cost(rural?36000:15800),'在世的父母各加 5 点健康。',v=>{
        for(const k of ['father','mother'])if(l.fam[k].alive)l.fam[k].health=Math.min(100,l.fam[k].health+5);
        v.rebuilt=year;
        return rural?'屋顶重新铺了瓦。下了场大雨，墙角那几个接水的盆终于收起来了。':'洗澡的地方铺了防滑砖。家里嫌扶手装得太高，师傅又往下挪了两寸。';
      });
    }
    if(s.trip!==l.age&&P.auto(l))add('drive','开车出去玩几天',cost(1900),'含油费、过路费和住宿，心情 +6。',v=>{
      v.trip=l.age;v.travel='drive';l.stats.happy+=6;
      return roll(l,l.age+290)<.5?'路边有个卖桃的摊子。你停下来挑了半筐，回来一路车里都是桃味。':'刚过收费站就堵了。你临时下了高速，在县城吃了碗面，天黑才到湖边。';
    });
    if(s.trip!==l.age&&year>=1997)add('abroad','坐飞机出国旅行',cost(l.spouse?22600:12800),'往返机票和住宿，心情 +9，知识 +3。',v=>{
      v.trip=l.age;v.travel='abroad';l.stats.happy+=9;l.stats.know+=3;
      return roll(l,l.age+180)<.5?'在大阪坐反了电车。下车问路时，有位大叔干脆陪你走到了对面站台。':'曼谷的夜市开到很晚。你跟摊主学了两句泰语，第二天又去吃了同一家炒粉。';
    });
    const together=home.residentParents?.length||l.spouse||home.kind!=='dorm'&&l.kids.some(k=>k.alive!==false&&(k.atParents||l.age-k.birthAge<18));
    if(year>=1985&&s.trip!==l.age)add('trip',together?'全家出去玩几天':'给自己放个假',cost(together?6800:2800),'心情 +7，健康 +2。',v=>{
      v.trip=l.age;v.travel='holiday';l.stats.happy+=7;l.stats.health+=2;
      return together?'回程的车上，大家还在争哪家面馆最好吃。车到站了，也没争出个结果。':'你在海边住了三天。头一天还想着明早得早起，最后一天睡到了中午。';
    });
    for(const k of l.kids){
      const age=l.age-k.birthAge;
      if(k.alive===false||age<18||age>38||k.livingGift)continue;
      const study=age<22&&k.nextStep?.route==='study'&&!k.nextStep.completed;
      for(const kind of study?['study']:['start','house']){
        if((year<1998||k.provided?.house)&&kind==='house'||year<1985&&kind==='start')continue;
        const amount=kind==='study'?cost(8800):kind==='house'?Math.round(G.CNEconomy.profile(l).homePrice*.09):cost(24000);
        const word=kind==='study'?'添学费':kind==='house'?'凑首付':'做点小生意';
        add(kind+'_'+l.kids.indexOf(k),'帮'+k.name+word,amount,'每个孩子只能帮一次。两年后再看结果。',()=>{
          k.livingGift={year,kind,amount};l.stats.happy+=2;
          return k.name+'把钱收下，过了一会儿又问：“家里还够用吗？”';
        });
      }
    }
    for(const [i,k] of l.kids.entries()){
      if(l.age-k.birthAge<18||k.alive===false)continue;
      const fee=childHomePrice(l,k),car=P.cars(l).find(c=>c.id==='compact');
      if(year>=1998&&!k.provided?.house&&!(k.livingGift?.kind==='house'&&k.livingGift.ok)&&G.CNEras.access(l).housing!==false)
        add('childHouse_'+i,'给'+k.name+'买套两居',fee,'全款赠给孩子，不计入你的名下。以后谈婚事不必再凑首付。',()=>provision(l,k,'house',fee));
      if(car&&!k.provided?.car)add('childCar_'+i,'给'+k.name+'买辆代步车',car.price,'孩子自己承担养车费，婚事里不再重复买车。',()=>provision(l,k,'car',car.price));
    }
    if(s.shop){
      const shop=s.shop;
      add('close','把'+shop.name+'盘出去',0,'收回约 '+m(shop.refund)+'，不再分红或承担亏损。',v=>{
        book(l,shop.refund);delete v.shop;v.closed=year;
        return '把柜台和货架留给了下一家。结清货款，你收回 '+m(shop.refund)+'。';
      },true);
      if(s.shop.city===l.city&&s.shop.tended!==year)add('tend','周末去店里搭把手',0,'下一年生意更容易有赚头，健康 −1。',v=>{
        v.shop.tended=year;l.stats.health--;return '你站了两天柜台，记下了好几样总有人问、店里却没进的货。';
      });
    }else if(year>=1985&&s.closed!==year&&!G.CNCareer.civil(l)){
      const partners=[null,...friends(l).slice(0,5)];
      for(const friend of partners){
        const fee=Math.round(shopCost(l)/(friend?2:1)),name=shopName(l);
        add('shop'+(friend?.id||''),(friend?'和'+friend.name+'合开':'自己开一家')+name,fee,
          (friend?'两人各出一半，盈亏对半分。':'自己出本钱，盈亏自己担。')+'开店后每年结账一次。',v=>{
            v.shop={city:l.city,place:G.CNEconomy.address(l),name,year,capital:fee,refund:Math.round(fee*.3),total:0,losses:0,partner:friend?.id,who:friend?.name};
            if(friend)G.CNPeople.favor(l,friend.id,'合伙开了家'+name);
            return (friend?'你和'+friend.name+'合伙做起生意。':'')+'卷帘门拉起来，头一个进门的是来问路的。午饭前，'+name+'总算开了张。';
          });
      }
    }
    if(l.age>=45&&l.job&&!l.retired&&!l.employment?.pending&&!G.CNCareerArcs?.active(l)&&l.savings>=G.CNEconomy.profile(l).food*36)
      add('leave','提前停工，靠存款过日子',0,'辞去现在的工作。到退休年龄再按参保记录算养老金，中途可以重新求职。',v=>{
        const e=G.CNCareer.normalize(l);e.searchStopped=true;e.search=null;G.CNCareer.leave(l);delete e.parentCheck;
        v.leave=l.age;l.edu.label='靠积蓄生活';l.stats.happy+=4;
        return '最后一趟下班车，你在离家还有两站的地方下了车，慢慢走了回去。工资从今天起停了。';
      },true);
    return options;
  }
  function act(l,args,log){
    const action=catalog(l).find(o=>o.id===args?.id);
    if(!action||action.fee>l.savings&&action.fee>0)return {ok:false,message:'这项安排现在办不了，看看手头的存款吧。'};
    if(!action.free&&!E().useTime(l,action.label))return {ok:false,message:'今年已经排满了。'};
    const state=l.living??={};
    book(l,-action.fee);
    const message=action.apply(state)+(action.fee?'这次花了 '+m(action.fee)+'。':'');
    log(l,'money',message);
    return {ok:true,message};
  }
  function options(l,btn,section){
    if(l.age<18)return '';
    const a=catalog(l),d=district(l),s=l.living||{},shop=s.shop;
    const note=shop?'<p>'+esc(shop.city+'的'+shop.name)+' · '+(shop.who?'与'+esc(shop.who)+'合伙':'独自经营')+'，累计'+(shop.total<0?'亏损 ':'盈利 ')+m(Math.abs(shop.total))+'，连续亏损 '+shop.losses+' 年。</p>':'';
    const local=d?'<p class="small muted">'+d.start+' 年起的'+d.name+'　'+d.text+'</p>':'';
    const list=a.filter(o=>section==='family'?/^child/.test(o.id):section==='car'?o.id==='drive':section==='fit'?o.id==='fit':section==='business'?/^(shop|close|tend)/.test(o.id):!/^(child|shop|close|tend)/.test(o.id)).map(o=>'<article class="cn-asset-card">'+btn(o.label+(o.fee?' · '+m(o.fee):''),'living',{id:o.id},o.hint,o.fee>l.savings&&o.fee>0||!o.free&&!E().freeTime(l))+'<p class="small muted">'+esc(o.hint)+(o.free?'':' 占 1 个空档。')+'</p></article>').join('');
    if(section==='business'){
      const reason=l.year<1985?'游戏里从 1985 年起可以开店。':G.CNCareer.civil(l)?'在公职岗位上不能开店。':
        s.closed===l.year?'今年刚关了店，明年可以重新开张。':!a.length?'还在家里供养的阶段，等能独立生活了再开店。':
        !E().freeTime(l)?'今年没有空档了。':!shop&&a.filter(o=>o.id.startsWith('shop')).every(o=>o.fee>l.savings)?'存款还不够付开店的本钱。':'';
      return '<h3>'+(shop?'照看生意':'开一家店')+'</h3>'+note+(d&&['hub','mill','park'].includes(d.id)?local:'')+
        '<p>'+(l.retired?'开店不影响养老金。':l.job?'不用辞职，工资照领。':'')+'每年算一次账，赚的钱存起来，亏了得拿存款补。连续亏三年就要关门。</p>'+
        (reason?'<p class="small muted">'+reason+'</p>':'')+list;
    }
    if(section==='car'||section==='fit')return list;
    if(section==='family')return list?'<details class="cn-move" data-open-key="children"><summary>给孩子买房、买车</summary>'+list+'</details>':'';
    return local+note+(list?'<details class="cn-move" data-open-key="everyday"><summary>家里添置和生活打算</summary>'+list+'</details>':'');
  }
  function contact(l,entry){
    if(entry.kind!=='friend'||l.age<18||entry.age<18)return '';
    const s=l.living?.shop;
    if(s?.partner===entry.id)return '<p>和你一起经营'+esc(s.name)+'，赚了赔了都各算一半。</p>';
    if(!entry.near||s||l.year<1985||G.CNCareer.civil(l)||G.CNLocal.isDependent(l)||l.living?.closed===l.year)return '';
    if(entry.bond===2)return '<p class="small muted">住在同一座城，多走动几回，熟了可以一起开店。</p>';
    if(!friends(l).slice(0,5).some(f=>f.id===entry.id))return '';
    const id=esc(JSON.stringify({id:'shop'+entry.id})),fee=Math.round(shopCost(l)/2);
    return '<button class="ghost small" data-asset="living" data-args="'+id+'" data-confirm="两人各出 '+m(fee)+'，盈亏平分。开店占 1 个空档，连续亏三年关门。" '+(l.savings<fee||!E().freeTime(l)?'disabled':'')+'>合开'+shopName(l)+' · '+m(fee)+'</button>';
  }
  function year(l,log){
    if(l.age<18)return;
    const s=l.living??={},h=l.house,a=l.age,d=district(l),y=l.year;
    if(l.divisionDue&&l.savings>0){
      const paid=Math.min(l.divisionDue,Math.ceil(l.savings*.4));
      book(l,-paid);l.divisionDue-=paid;G.CNAssets.sync(l);
      log(l,'money','这年付了 '+m(paid)+' 房车折价款。'+(l.divisionDue?'还有 '+m(l.divisionDue)+' 没付清。':'这笔账结清了。'));
    }
    if(s.leave&&(l.job||l.retired||l.employment?.search))delete s.leave;
    if(d&&(d.at===0||d.at===2))log(l,'world',''+l.city+' · '+d.text);
    if(h?.area==='old'&&a%2===0){
      if(l.job)l.stats.happy++;
      if(a>=60){l.stats.health--;if(!h.stairs){h.stairs=true;log(l,'life','拎菜上楼，你在三楼窗台歇了一会儿。楼上还有两层。以后每两年健康 −1。');}}
    }
    if(h?.fitted&&y-h.fitted<=3)l.stats.happy++;
    if(s.appliance&&y-s.appliance<=6)book(l,P.cost(l,520));
    if(s.stool&&!l.done.homeChair&&a>=22&&!s.stoolAgain&&G.CNSociety.parentsAlive(l)&&(s.rebuilt||roll(l,1850+a)<.065)){
      s.stoolAgain=y;log(l,'family','家里收拾旧东西，翻出你 '+s.stool+' 年坐过的小板凳。'+(l.fam.mother.alive?'妈妈':'爸爸')+'把它往鞋柜旁边一搁：“换鞋正好坐。”');l.stats.happy+=2;
    }
    if(s.firstBike&&y-s.firstBike===8&&l.car?.id==='bike'&&l.car.purchaseYear===s.firstBike){
      log(l,'life','车铃早就不响了。骑到老路口，你的拇指还是往下按了两下。');
    }
    if(s.keys&&h&&y-h.purchaseYear===10&&h.purchaseYear===s.keys){
      log(l,'life','换锁的时候，你把用了十年的那把钥匙从钥匙圈上卸了下来。齿都快磨平了。');
    }
    if(s.trip===a-1&&l.spouse)l.stats.happy+=2;
    for(const k of l.kids){
      const gift=k.livingGift;if(!gift||gift.year!==y-2||k.alive===false)continue;
      const home=gift.kind==='house',good=gift.kind==='study'||roll(l,k.birthAge+374)<(home?.73:.58);
      gift.ok=good;
      const back=gift.kind==='start'&&good?Math.round(gift.amount*.4):0;
      if(back)book(l,back);
      l.stats.happy+=good?4:-2;
      log(l,'family',k.name+(gift.kind==='study'?'拿着那笔钱报了两门课，跟着老师做完了第一个项目。':home?
        good?'把新家的钥匙递给你一把：“你来的时候，别在楼下等了。”':'看了十几套房，算完月供还是续了租。给的那笔钱另存了一张卡。':
        good?'的生意有了回头客，先还了你 '+m(back)+'。':'把摊子收了，清完货只剩几个空架子。'),good?'good':'neutral');
    }
    const shop=s.shop;
    if(shop){
      const partner=shop.partner&&G.CNPeople.roster(l).find(e=>e.id===shop.partner);
      if((shop.partner&&!partner)||(!partner&&!G.CNEconomy.sameLocation(l,shop.place))||G.CNCareer.civil(l)){
        book(l,shop.refund);delete s.shop;s.closed=y;
        log(l,'money','你没法再照看'+shop.name+'，把铺子转了出去。结清账款，收回 '+m(shop.refund)+'。');
      }else{
        const market=district(shop.place,y),push=shop.tended===y-1;
        const localDemand=market?.id==='mill'?-.19:['park','hub'].includes(market?.id)?.13:0;
        const score=roll(l,85407+y)+l.stats.social/600+(partner?.bond>=4?.07:0)+(push?.22:0)+localDemand;
        const profit=Math.round(shop.capital*(score<.41?-.12-score*.16:.09+Math.min(.4,(score-.41)*.48)));
        book(l,profit);shop.total+=profit;shop.losses=profit<0?shop.losses+1:0;
        const closing=shop.losses>=3||profit<0&&l.savings<0;
        if(closing||y-shop.year===1||profit<0||push||(y-shop.year)%4===0){
          let text=(shop.who?'你和'+shop.who+'对完账，':'')+shop.name+'今年'+(profit<0?'要你补 ':'给你分了 ')+m(Math.abs(profit))+'。';
          if(closing){book(l,shop.refund);delete s.shop;s.closed=y;text+='店开不下去了，转手收回 '+m(shop.refund)+'。';}
          log(l,'money',text,profit<0?'bad':'good');
        }
      }
    }
    if((!l.flags.familyCrisisAge||l.flags.familyCrisisAge<a)&&G.CNHousehold.housing(l).kind!=='dorm'){
      if(a>23&&a-(s.lastGuest||0)>7&&roll(l,97111+a)<.075&&!G.CNSociety.bereaved(l)){
        const guest=friends(l,2).sort((a,b)=>b.bond-a.bond)[0];
        if(guest){
          s.visit={name:guest.name,sex:guest.person.sex,age:guest.age,year:y};s.lastGuest=a;
          G.CNPeople.favor(l,guest.id,'在家里吃了顿饭');
          l.stats.happy+=3;
          log(l,'life',guest.name+'来家里吃饭。'+(l.kids.some(k=>a-k.birthAge<12&&k.alive!==false)?'菜还没上齐，孩子已经把一盒积木全倒在客人脚边了。':'饭吃完了，茶又续了三回。送到楼下，你们还站着聊了好一会儿。'));
        }
      }
    }
  }
  function decisions(l,{dec,opt}){
    if(l.age<23||l.age>82||l.flags.familyMilestoneAge===l.age||l.flags.familyCrisisAge===l.age||l.choices.some(c=>c.id.startsWith('wealth_')&&c.age>=l.age-5)||G.CNCareerArcs?.active(l))return null;
    const s=l.living||{},d=district(l),sp=l.spouse,shop=s.shop;
    const story=(id,title,text,options)=>[dec(l,'wealth_'+id,title,text,options)];
    const engaged=l.kids.find(k=>k.alive!==false&&!k.grandchild&&!k.wedding&&l.age-k.birthAge>=24&&l.age-k.birthAge<=36&&
      !l.done['wealth_childWedding_'+l.kids.indexOf(k)]&&roll(l,32071+k.birthAge*23+l.age)<.16);
    if(engaged&&l.year>=1998){
      const k=engaged,son=k.sex==='M';
      const gifts=son?G.CNFamily.childBridePrice(l,k):0;
      const house=son&&!k.provided?.house&&!(k.livingGift?.kind==='house'&&k.livingGift.ok)&&roll(l,4031+k.birthAge)<.65?Math.round(childHomePrice(l,k)*.2):0;
      const car=son&&!k.provided?.car&&l.year>=2005&&roll(l,4060+k.birthAge)<.4?P.cars(l).find(c=>c.id==='used').price:0;
      const banquet=P.cost(l,12000),total=gifts+house+car+banquet;
      const bill=[gifts&&'彩礼 '+m(gifts),house&&'首付 '+m(house),car&&'买车 '+m(car),'酒席 '+m(banquet)].filter(Boolean).join('，');
      const help=amount=>()=>{
        book(l,-amount);k.wedding={year:l.year,amount};l.stats.happy+=amount?4:1;
        if(amount===total){
          k.provided??={};
          if(house)k.provided.house={year:l.year,amount:house,paidInFull:false};
          if(car)k.provided.car={year:l.year,amount:car};
        }
        if(amount)G.CNPeople.favor(l,'child-'+l.kids.indexOf(k),'一起张罗婚事');
        return amount===total?'两家人把日子定了下来。你和'+k.name+'坐在饭桌边，一张张写请帖。':amount?'你把办酒的钱给了'+k.name+'。两个人把桌数减了几桌，剩下的自己来想办法。':'你把家里的账说清楚了。他们决定先领证，酒席往后再办。';
      };
      const choices=[opt('让他们自己商量着办','不动存款，心情 +1',help(0))];
      if(l.savings>=banquet&&total>banquet)choices.unshift(opt('只出办酒的钱','支出 '+m(banquet)+'，心情 +4',help(banquet)));
      if(l.savings>=total)choices.unshift(opt('这几笔家里来出','支出 '+m(total)+'，心情 +4',help(total)));
      if(choices.length>=2)return story('childWedding_'+l.kids.indexOf(k),k.name+'要结婚了',k.name+'带对象回来吃饭。等人走了，才掏出一张纸：“我们算了一下，'+bill+'。家里能帮多少？”',choices);
    }
    if(d?.id==='tools'&&d.at===2&&!l.done.wealth_tools&&l.job&&!l.retired&&/会计|财务|行政|文员|调度|统计|运营|客服|助理/.test(l.job.title)){
      const fee=P.cost(l,1600),rise=Math.round(l.income*.09);
      const options=[opt('留在原岗，接手难处理的单子','健康 −2，社交 +3',()=>{l.stats.health-=2;l.stats.social+=3;return '同事拿不准的单子都往你桌上放。慢慢地，几个老客户也只找你。';}),
        opt('下班后跟同事一起学','心情 −3，知识 +4',()=>{l.stats.happy-=3;l.stats.know+=4;return '你俩轮流出题。一个月后，半天的活一早上就能做完。';})];
      if(l.savings>=fee)options.push(opt('报名学新系统，转去带新人','花 '+m(fee)+'，年薪增加 '+m(rise),()=>{
        book(l,-fee);l.income+=rise;l.job.salaryHistory?.push(l.income);if(l.job.salaryHistory?.length>12)l.job.salaryHistory.shift();
        return '新人头一次独立核单，找出了两笔重复的款。下个月起，你多拿一份带教津贴。';
      }));
      return story('tools','原来的活儿只剩一半','单位换了系统。主管把排班表摊开：“下个月只留两个人核单，其他人想做什么，今天跟我说。”',options);
    }
    if(shop?.partner&&shop.losses&&!l.done.wealth_ledger&&shop.year<l.year){
      return story('ledger','这笔账谁来管',shop.who+'把一沓进货单放在桌上：“咱俩白天都有事，再这么各进各的货，压在库里的东西只会更多。”',[
        opt('我来盘货，每晚对一次账','健康 −2，明年更容易盈利',()=>{l.stats.health-=2;shop.tended=l.year;G.CNPeople.favor(l,shop.partner,'一起清点过库存');return '你腾出一晚上，才发现同一种货，上个月两个人各进了三箱。';}),
        opt('趁早散伙，先把钱分清楚','收回 '+m(shop.refund)+'，不再参与经营',()=>{book(l,shop.refund);delete s.shop;s.closed=l.year;return '最后一笔货款结了。临走前，你把铺子的钥匙留在了柜台上。';})
      ]);
    }
    // 有持续的用车需求才询问。给首年开销和三个月日常开支留足余量。
    const rural=l.rural||l.town,old=l.year<1995;
    const schoolRun=l.kids.some(k=>k.alive!==false&&l.age-k.birthAge>=4&&l.age-k.birthAge<=11);
    const remote=l.house?.remote&&d?.id!=='rail';
    if(l.age>=26&&l.age<=46&&l.job&&!l.retired&&!l.car&&!P.auto(l)&&!l.done.wealth_ride&&
       !l.assetHistory?.some(row=>row.kind==='buyCar')&&(rural||old||remote||schoolRun||/销售|采购|业务|配送|维修/.test(l.job.title))&&
       roll(l,23744+l.age)<(remote||schoolRun?.24:.12)){
      const q=G.CNEconomy.profile(l),all=P.cars(l);
      const models=(old?['bike','moto']:['used',schoolRun?'family':'compact','ev'])
        .map(id=>all.find(c=>c.id===id)).filter(c=>c&&l.savings>=c.price+P.running(l,c).total+3*(q.food+G.CNHousehold.housing(l).monthly));
      if(models.length){
        const intro=old?'同事把车后座擦了擦，捎你到路口。平常走半小时的路，今天十分钟就到了。':
          schoolRun?'连着下了三天雨。放学时校门口挤满了伞，好不容易挤上公交，孩子书包里的画都湿了。':
          rural?'赶集买了两袋米，班车刚好开走。下一趟还得等一个多小时。':
          remote?'到家的时候饭菜都凉了。你在换乘站等的时间，够把饭重新做一遍。':
          '上午要跑三个地方，光倒车就花了一个钟头。最后一家到得太晚，扑了个空。';
        const choices=models.map(c=>opt('买辆'+c.name,m(c.price)+'，每年养车约 '+m(P.running(l,c).total)+'。心情 +3',()=>{
          const result=G.CNAssets.transact(l,'buyCar',{id:c.id,paint:['blue','ivory','silver','red'][l.seed%4]},()=>{});
          if(!result.ok)return result.message;
          l.stats.happy+=3;
          return c.id==='bike'?'骑到家门口，你又绕着院子骑了一圈。':c.id==='moto'?'第一回骑去上班，到得比开门的师傅还早。':'头一回自己开回家，停车倒了四把。熄火以后，你又在车里坐了一会儿。';
        },2));
        choices.push(opt('先不买，留着这笔钱','存款不变，仍可自己去看车',()=>old?'你记下同事常走的那条近路。':'你把买车和养车的钱分两行一写，还是把本子合上了。',3));
        return story('ride',old?'每天上班这段路':'要不要买辆车',intro,choices);
      }
    }
    if(sp&&l.wallet&&!l.done.wealth_weekend&&l.year>=1995&&l.age>=(sp.marriedAge||18)+3&&roll(l,21158+l.age)<.12&&l.job){
      const save=l.wallet.habit==='节省'||l.house?.loan,price=P.cost(l,save?1200:4800);
      const who=G.CNPeople.roster(l).find(e=>e.kind==='partner');
      const agree=()=>{if(who)G.CNPeople.favor(l,who.id,'一起商量过怎么过周末');};
      const choices=[opt(save?'一起在家做饭，少下几次馆子':'把周末空出来，一块儿出去走走','今年用掉一个空档，心情 +5',()=>{
        E().useTime(l,'和伴侣过周末');agree();l.stats.happy+=5;
        return save?'头回包饺子，两个人擀出来的皮一厚一薄。谁擀的谁吃，倒也公平。':'走到河边，才想起上次两个人这样散步还是搬家以前。';
      }),opt('这阵子多接点活儿','多挣 '+m(price)+'，健康 −2，心情 −3',()=>{
        book(l,price);l.stats.health-=2;l.stats.happy-=3;
        if(who)G.CNPeople.remember(l,who,-1,'说好一起过周末，临时又加了班',true);
        return sp.name+'没再劝你。周六你回家，锅里给你留着饭，桌上的碗已经收了。';
      })];
      if(!E().freeTime(l))return null;
      return story('weekend','下个周末还加班吗',sp.name+(save?'把买菜的钱单独放好：“咱俩一忙起来就去外面吃，算下来比买菜贵了好几倍。周六一起去趟菜场？”':'问你：“这个月咱俩有哪天是一起吃晚饭的？周末别接活了，行吗？”'),choices);
    }
    return null;
  }
  function valid(l){
    if(l.divisionDue!=null&&(!Number.isSafeInteger(l.divisionDue)||l.divisionDue<0||l.divisionDue>1e12))return false;
    const s=l.living,amt=v=>Number.isSafeInteger(v)&&Math.abs(v)<=1e12;
    if(l.kids.some(k=>k.livingGift&&(!amt(k.livingGift.amount)||!amt(k.livingGift.year)||!['study','start','house'].includes(k.livingGift.kind))))return false;
    const validGift=g=>g==null||amt(g.amount)&&g.amount>=0&&amt(g.year)&&g.year<=l.year;
    if(l.kids.some(k=>!validGift(k.wedding)||!validGift(k.provided?.house)||!validGift(k.provided?.car)))return false;
    if(!s)return true;
    if(s.travel!=null&&!['drive','abroad','holiday'].includes(s.travel))return false;
    const shop=s.shop;
    return typeof s==='object'&&!Array.isArray(s)&&['helper','appliance','leave','rebuilt','trip','stool','keys','firstBike','closed','lastGuest'].every(k=>s[k]==null||amt(s[k]))&&
      (!s.visit||typeof s.visit.name==='string'&&amt(s.visit.year))&&(!shop||[shop.name,shop.city].every(t=>typeof t==='string'&&t.length<=80)&&
      G.CNHousehold.validAddress(shop.place)&&[shop.year,shop.capital,shop.refund,shop.total,shop.losses].every(amt)&&shop.capital>0&&shop.refund>=0&&shop.refund<=shop.capital);
  }
  G.CNLiving={valid,year,district,areas,offers,properties,choices,time,act,options,contact,decisions};
})(typeof window==='undefined'?globalThis:window);
