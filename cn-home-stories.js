/* 家里和街坊的故事。后续从已经发生的选择、生活地点和联系人推导。 */
(function(G){
  'use strict';
  const draw=(l,salt)=>G.CNQueer.draw(l.seed,salt);
  const chose=(l,id)=>l.choices.find(c=>c.id===id);
  const friend=(l,id)=>l.friends.find(p=>p.id===id);
  const money=n=>G.CNEngine.money(n);
  function cash(l,amount,field){
    l.savings+=amount;
    const f=l.finances;
    if(f?.year!==l.year)return;
    f[field]=(f[field]||0)+Math.abs(amount);
    f.balance+=amount;
    if(amount<0)f.expense-=amount;
  }
  function chair(l,{dec,opt}){
    const start=chose(l,'homeChair'),saved=chose(l,'homeChairClaim');
    const mealBox=l.flags.homeMealBox===true;
    if(!start&&l.age>=5&&l.age<=8&&l.rural&&l.origin.settlement!=='城区'&&!l.birthTown&&draw(l,0x43484149)<.64){
      return dec(l,'homeChair','两个饭盒，别把菜拎错了',
        '家里人要去地里送午饭。桌上两只搪瓷饭盒差不多大，一只装饭，一只装菜。表哥伸手就要拎，大人按住提手，问他能不能分清哪只装菜。',[
          opt('用红绳给装菜的那只做个记号','以后能分清两只饭盒，知识 +3',()=>{
            l.flags.homeMealBox=true;l.stats.know+=3;
            return '你找了截红绳，缠到装菜的饭盒提手上。到了地头，大人先拿有绳的那只，再问谁还要添饭。';
          }),
          opt('请大人把两只饭盒分别交给你和表哥','和家里人一起送饭，社交 +4',()=>{
            l.flags.homeMealBox=true;l.stats.social+=4;
            return '你拎装饭的，表哥拎装菜的。从田埂上转过去时，他在后面喊了一声，叫你走慢点。';
          })]);
    }
    const object=mealBox?'饭盒':'矮椅子';
    const visit=G.CNEngine.sameHome(l)?'':'回村探亲时，';
    if(start&&!saved&&l.age>=start.age+21+Math.floor(draw(l,0x4348414a)*7)){
      const mark=mealBox?(start.option===0?'提手上还有截褪了色的红绳。':'你想起小时候和表哥各拎一只饭盒走上田埂。'):
        (start.option===0?'椅面底下还有一道铅笔画的圆。':'你想起小时候和别的孩子轮流坐着等饭。');
      const opening=mealBox?'舅舅收拾碗柜，从里头翻出一只旧饭盒，叫你过来看。':'舅舅搬东西时，翻出那把你小时候在灶边坐过的矮椅子。';
      const ask=mealBox?'他把盖子扣回去，试着拎了拎：“我下地有时还得带饭。这个盒还能用，给我吧？”':
        '他提起来看了看当年修过的椅腿：“这个没坏。我想摆在家门口，换鞋时坐。你还想要吗？”';
      return dec(l,'homeChairClaim',mealBox?'舅舅想留下那只旧饭盒':'舅舅来问灶边那把椅子',visit+opening+mark+ask,[
          opt('给舅舅留着','以后也可以找舅舅搭把手',()=>{
            G.CNSociety.addContact(l,'chair-uncle','家里亲戚',{sex:'M',name:'小舅',ageDiff:22});
            return mealBox?'舅舅把饭盒洗干净，搁在明早要带走的水壶旁边。他临走说，你以后回村就到他家来吃饭。':
              '舅舅搬走前又把椅腿拧紧了一遍。临走他说，下回回村就到他家来吃饭。';
          },2),
          opt(mealBox?'和收拾出的旧东西一起寄回家':'带回自己现在住的地方',
            mealBox?'打包和邮寄共花 180 元，饭盒留在自己家':'运输和修整花 180 元，椅子留在自己家',()=>{
              cash(l,-180,'homeStoryOut');
              return mealBox?'你把饭盒放在那箱旧照片和碗之间，寄回了自己家。拆箱时先听见盖子响了一声。':
                '你把椅子包好带回家，修了修椅腿，放在门口坐着换鞋。';
            }),
          opt('先留在老屋，回来的人也能用','请亲戚照看',()=>mealBox?
            '舅舅把盒子洗好，倒扣在碗柜里，说以后谁回村待上几天都能拿来用。':'你把松了的那根椅腿拧紧，搁回老屋门边。以后谁来，也能顺手拿去坐。')]);
    }
    if(saved&&!l.done.homeChairAgain&&l.age>=saved.age+12){
      const uncle=friend(l,'chair-uncle');
      const place=['舅舅家','你家','老屋'][saved.option];
      let detail;
      if(saved.option===0&&uncle?.alive===false){
        detail='舅舅家里人收拾东西，把当年那件'+object+'交给你，说他后来一直留着。';
      }else if(mealBox){
        detail='整理'+place+'的碗柜时，旧饭盒盖沿上那处掉漆一下就认得出来。盒子里叠着几块用来垫手的布。';
      }else{
        detail='你在'+place+'找地方换鞋，一低头，又看见了当年那把矮椅子。椅腿的钉子还在原来那一侧。';
      }
      return dec(l,'homeChairAgain',mealBox?'碗柜里还能认出那只饭盒':'门边又见了那把矮椅子',(saved.option===1?'':visit)+detail,[
        opt('跟家里人讲讲它是怎么留下的','社交 +4',()=>{
          l.stats.social+=4;
          return mealBox?'说起小时候给地里送饭，表哥还记得那段田埂在哪儿拐弯。你原先只记得他叫你走慢点。':
            '你讲起谁修过椅腿。亲戚听了才想起，家里等开饭的小孩后来长高了，那个位置就换给了下一拨。';
        }),
        opt(mealBox?'洗一洗，留着下次装饭':'把椅子摆回门边','心情 +4',()=>{
          l.stats.happy+=4;
          return mealBox?'你把饭盒洗好，等水干了再扣上盖。下回家里有人要带饭，拿起来就能用。':
            '你擦了擦椅面，把椅子摆回门边。后来过来的人顺手坐着换了鞋。';
        })]);
    }
    return null;
  }
  function keyStory(l,{dec,opt}){
    const first=chose(l,'homeKey'),last=chose(l,'homeKeyReturn'),aunt=friend(l,'zhou-402');
    const courtyard=!l.flags.lamp&&l.born.y+(first?.age??l.age)<1980;
    if(!first&&!l.flags.lamp&&l.thread?.kind!=='aunt'&&l.age>=7&&l.age<=10&&!l.rural&&l.origin.settlement==='城区'&&draw(l,0x43495459)<.53){
      const end=()=>G.CNSociety.addContact(l,'zhou-402','老邻居',{sex:'F',name:'周姨',ageDiff:27});
      const intro=courtyard?'你放学回来，家门上挂着锁。院子对面，周姨把煤油灯的灯芯挑高了一点：“作业拿过来吧，趁着亮写。”':
        '你放学到家，大人还没下班。对门 402 的周姨把门打开：“我把台灯开了。你要不要过来写作业？”';
      return dec(l,'homeKey',courtyard?'周姨先把灯点上了':'对门先把书桌灯开着',intro,[
        opt('抱上作业本，去对门写','认识一位老邻居，社交 +4',()=>{end();l.stats.social+=4;return '你后来常把练习册放在周姨那边。冬天你妈下班晚，等你写完，对门的灯也一直亮着。';},2),
        opt('今天想在自己家，但请她帮忙看一下作业','认识一位老邻居，知识 +4',()=>{end();l.stats.know+=4;return '你把最拿不准的一题拿到门口问她。周姨在你的练习册里夹了条窄纸，让你第二天别忘记交。';})]);
    }
    if(first&&!last&&l.age>=first.age+19){
      const alive=aunt?.alive;
      const place=courtyard?'对门那间屋':'402';
      const text=alive?'周姨要搬去跟女儿住，临走想起你家还替她收着 '+place+' 的钥匙。她说新家也没多远，问以后回来还能不能去你家坐坐。':
        place+' 已经换了住户，你家抽屉里还有那把打不开门的钥匙。周姨的女儿来清东西，说找到了你以前留在隔壁的练习册。';
      return dec(l,'homeKeyReturn',(courtyard?'周姨':'402 ')+'的备用钥匙，还在你家',text,[
        opt(alive?'送她去新家，再约个日子吃饭':'和她女儿约见，取回练习册','保留这个联系人，预留 180 元出行',()=>{
          cash(l,-180,'homeStoryOut');if(aunt?.alive)aunt.lastContactAge=l.age;
          if(!alive)G.CNSociety.addContact(l,'zhou-daughter','老邻居的女儿',{sex:'F',name:'周宁',ageDiff:3});
          if(alive&&l.year<2012)return '你跟着周姨走到新家门口。她把下回见面的日子圈在挂历上，问你那天能不能早点来。';
          return alive?'你们一路说到新家门口。分开时你把下次见面的日子写进手机，她立刻问那天能不能早点来。':'你们认出几本并不属于同一个人的练习册，坐到门口慢慢分。周宁把烧水壶拎过来，和她妈妈当年一样。';
        },2),
        opt(alive?'把钥匙交还，认真道个别':'请她寄回一张照片就好','保留回忆，各自安顿',()=>courtyard?
          '你放下钥匙。关上院门，手背碰到门环，你又照小时候的习惯敲了两下。':'你把那串钥匙放下。走到楼梯拐角，又折回来，照小时候的习惯在门上敲了两下。')]);
    }
    if(last?.option===0&&!l.done.homeKeyAgain&&l.age>=last.age+5&&
      (friend(l,'zhou-402')?.alive||friend(l,'zhou-daughter')?.alive||l.kids.some(p=>p.alive!==false))){
      const from=friend(l,'zhou-402')?.alive?'周姨':'周姨的家人';
      const d=dec(l,'homeKeyAgain','练习册里夹着一张便条',
        from+'寄来一本练习册。翻开第一页，有你妈当年写的字：“今天又要晚点下班。写完作业先吃饭，别等我。”',[
          l.year<2012?opt('回一封信，讲讲现在住的地方','维持联系，社交 +4',()=>{l.stats.social+=4;return '你在信纸背面画了张小图，特意把桌子旁边那盏灯也画了进去。';}):
            opt('回一条消息，说说今天轮到谁等你','维持联系，社交 +4',()=>{l.stats.social+=4;return '你拍了张自己家开着灯的照片。过了一会儿，对方回了两个字，好着。';}),
          opt('把这几页夹进现在的相册','心情 +4',()=>{l.stats.happy+=4;return '你把那件事记在自己的相册里。后来别人问起这是谁的字，你一下就能说出是哪一年。';})]);
      d.presentation={kind:'letter',from,msgs:['前两天翻东西，又找到一本你的练习册。里头夹了张纸，我没拿出来，你翻开看看。',d.text]};return d;
    }
    return null;
  }
  function breakfastShift(l,{dec,opt},intro){
    const pay=Math.round(480*(G.CNEras?.rates(l)?.wage??1));
    return dec(l,'homeBreakfastReturn','上早班的人都赶这十分钟',
      intro+'门口挤满了赶早班的人。里面喊要一碗，外头也喊要一碗。阿诚看看你：“明早能来替我记个数吗？”',[
        opt('来帮两个早班','工钱 '+pay+' 元，和阿诚一起守窗口',()=>{
          cash(l,pay,'homeStoryIn');
          const cheng=G.CNSociety.addContact(l,'breakfast-kid','早点铺的街坊',{sex:'M',name:'阿诚',ageDiff:1});
          if(cheng)cheng.lastContactAge=l.age;
          return '你把一截粉笔掰成两半，坐下来吃的记左边，提饭盒走的记右边。第二天收摊，阿诚给你结了 '+pay+' 元工钱。';
        },2),
        opt('没法来，帮他腾出一个窗口','让提饭盒的人去窗边排队',()=> '你们把窗下的两张凳子搬进去。次日开门，最先在窗边等着的是夜班刚下工的那拨人。'),
        opt('明早有事，今天先吃碗热的','心情 +3',()=>{l.stats.happy+=3;return '阿诚把碗放在你面前，顺手把那小碟葱推给了旁边的人。';})]);
  }
  function breakfast(l,{dec,opt}){
    const first=chose(l,'homeBreakfast'),last=chose(l,'homeBreakfastReturn');
    if(!first&&!l.flags.lamp&&l.thread?.kind!=='cook'&&l.age>=8&&l.age<=12&&!l.rural&&l.origin.settlement==='城区'&&draw(l,0x43495459)>=.53){
      return dec(l,'homeBreakfast','老板放葱前总要问一声','上学前，你跟家里人在楼下买早饭。老板刚要往碗里撒葱，他儿子阿诚从作业本上抬起头：“这碗别放。”',[
        opt('坐到柜台边，和他对一下题','这个人会记得你，知识 +4',()=>{
          G.CNSociety.addContact(l,'breakfast-kid','童年街坊',{sex:'M',name:'阿诚',ageDiff:1});
          l.stats.know+=4;return '你们常问到同一道题，答案却次次不一样。后来大人喊你的时候，他已经知道今天那碗不用放葱。';
        },2),
        opt('自己跟老板说清不要放葱','记住店家，社交 +3',()=>{l.stats.social+=3;return '老板听完，把葱碟往里挪了一点。以后你刚进门，他就先把你的碗放到另一边。';})]);
    }
    const oldPlace=first&&l.trail.findLast(t=>t.age<=first.age);
    const onVisit=oldPlace&&!G.CNEconomy.sameLocation(l,oldPlace);
    if(first&&!last&&l.age>=first.age+15&&l.age<=first.age+24&&friend(l,'breakfast-kid')?.alive!==false){
      const reunion=first.option===0?'他认出了你，叫你坐下：“你那碗还不放葱？”':'你认出了以前在柜台里写作业的阿诚，点单时还是照旧说了句不要葱。';
      if(l.year<2014)return breakfastShift(l,{dec,opt},(onVisit?'回'+oldPlace.city+'办事，':'')+'你在小学旁边的早点铺见到了阿诚。'+reunion);
      return dec(l,'homeBreakfastReturn','阿诚接了他爸的早餐铺',
        (onVisit?'回'+oldPlace.city+'办事，你顺路去小学旁边吃早饭。':'路过以前的小学，你又进了那家早餐铺。')+
        reunion+'一位骑手来取餐，借过两次才挤到柜台。阿诚擦着桌子说：“我爸以前只管店里这几桌，现在外卖也得做。周末你有空吗？我想试试把两拨人分开，缺个人在门口帮忙。”',[
          opt('周末来帮两个早上','工钱 480 元，试着分开堂食和取餐',()=>{
            cash(l,480,'homeStoryIn');
            const cheng=G.CNSociety.addContact(l,'breakfast-kid','早餐铺老板',{sex:'M',name:'阿诚',ageDiff:1});
            if(cheng)cheng.role='早餐铺老板';
            return '阿诚在窗边贴上取餐的牌子，你留在门口招呼进来吃饭的人。周日收摊，他把两天的工钱 480 元转给了你。';
          },2),
          opt('周末来不了，指给他看窗边的空位','阿诚自己试摆取餐架',()=> '你比了比窗边的宽度。阿诚隔着玻璃往外看了一眼，准备下午找一张窄桌试试。'),
          opt('说声来不了，坐下来吃完早饭','心情 +3',()=>{l.stats.happy+=3;return '你跟他说了声周末有事。他端来一碗热的，问你现在还知不知道小学门口那条近路。';})]);
    }
    if(last&&last.option<2&&!l.done.homeBreakfastAgain&&l.age>=last.age+4&&(friend(l,'breakfast-kid')?.alive!==false)){
      const early=l.born.y+last.age<2014;
      const text=(onVisit?'这趟回来，你又经过那家早餐铺。':'经过早餐铺，你往里看了一眼。')+(last.option===0?
        '阿诚还留着堂食的位子。柜台里有个小孩在写作业，铅笔掉下来，一路滚到你脚边。':
        early?'窗台下的木板让饭盒底磨出了一道道印子。阿诚伸手敲敲那块板，隔窗问你，今天坐下来吃吧？':
        '取餐的架子摆在窗外，骑手从街上伸手就够得着。阿诚隔窗招呼你，问你今天在店里吃还是带走。');
      return dec(l,'homeBreakfastAgain','这回你的碗摆在另一头',text,[
        opt('停下来吃完，再走剩下的路','重续旧联系，社交 +4',()=>{l.stats.social+=4;return early?'你坐下来等他忙完。等到阿诚解下围裙，早班的人都走了。你们总算能好好说几句话。':'你是真的吃完了才走。临走两个人重新加了联系方式，约好不光在叫餐的时候说话。';}),
        opt('替今天一起上班的人多带一份','把旧地方介绍给现在的人，心情 +3',()=>{l.stats.happy+=3;return '另一个人拿到热乎的那份，问你怎么这么熟。你讲起早上赶着上学的那条路。';})]);
    }
    return null;
  }
  const canShare=l=>!(l.year<1998&&l.job?.unitHousing)&&!l.rural&&!l.house&&!l.spouse&&!l.flags.livesWithParents&&!l.flags.livingWithChild&&
    !['univ','college','grad'].includes(l.edu.stage)&&!l.kids.some(k=>k.alive!==false&&(l.age-k.birthAge<18||k.atParents))&&
    !G.CNHousehold.parentResidents(l).length;
  const roommate=l=>friend(l,l.flags.sharedRental?.id||'yang-roommate');
  function sharedRent(l){
    const start=chose(l,'homeRentStart');
    return start?.option===0&&!l.done.homeRentEnd?start:null;
  }
  const arrangements=[
    ['招租照片里的那把椅子',
      name=>'你看房时，'+name+'给你推开那间空房的门。衣柜是前一个人留下的，厨房和卫生间要两人合用。',
      '你们把柜子分了层，合用的那层先放洗洁精。搬进来第一晚，你找了半天才找到门边的灯开关。'],
    ['早班之前，顺路看看房',
      name=>name+'下班时拦住你，说合租的人要搬走。那间房走到公司只要十来分钟，但和同事住一起，上夜班回来得注意动静。',
      '你们先对了一次班表。谁在晚班回来，就把外套放在离卧室远一点的钩子上。'],
    ['房门上那张招租纸要撕了',
      name=>'朋友说邻居'+name+'想找人平摊房租。带你看完能晒衣服的阳台，对方又指着门后的那块表说，电费得两个人一起算。',
      '你把入住那天的表数拍了下来。'+
      '房间里的桌子靠窗，早上不用开灯就能吃完早饭。'],
    ['一人带冰箱，一人带餐桌',
      name=>'同学群里，'+name+'贴了张两居室的照片。厨房只有一口灶，也没什么家具。对方问，你要是能带张桌子来，冰箱自己想办法。',
      '搬家那天一趟装桌子，一趟装冰箱。晚饭点菜前，你们终于把燃气灶擦干净了。']
  ];
  const oldArrangements=[
    ['布告栏上的招租纸',name=>'你照着纸上的门牌号找过去。'+name+'领你看了里屋的小床，床头有一只前房客留下的木箱。',
      '箱盖有点松。你在五金店找了两个合页换上，两个人换季的被子都放了进去。'],
    arrangements[1],
    ['房门上那张招租纸要撕了',arrangements[2][1],
      '你把入住那天的电表读数抄了两份。室友把一份贴在门后，另一份让你收起来。'],
    ['一人带锅，一人带桌子',name=>'老同学碰到你，提起'+name+'空着半间房。厨房里有灶没锅，有凳子没桌子。你们一碰头，发现正好凑得齐。',
      '第一顿饭还没开锅，桌子就支好了。等到揭锅，谁都没想到还缺两双筷子。']
  ];
  function leaseCandidate(l){
    const r=G.LifeEngine.R(l.seed^0x4c454153);
    const origin=r.pick(l.job?[0,1,2,3]:[0,2,3]);
    const sex=r.chance(.58)?l.sex:l.sex==='F'?'M':'F';
    const D=G.CN_DATA,names=l.friends.map(f=>f.name);
    let name=r.pick(D.surnames)+r.pick(D.given[sex]);
    if(names.includes(name))name=r.pick(D.surnames)+r.pick(D.given[sex]);
    const rent=G.CNEconomy.profile(l).rent;
    const factor=r.pick([.66,.70,.74,.78]);
    return {person:{name,sex,ageDiff:r.int(-3,4)},origin,factor,deposit:Math.max(600,Math.round(rent*factor/100)*100),
      scene:r.int(0,3),ending:r.int(0,3),until:l.age+r.int(2,4),address:G.CNEconomy.address(l),id:'rental-roommate'};
  }
  function sameLeasePlace(l){
    const lease=l.flags.sharedRental;
    return lease?G.CNEconomy.sameLocation(l,lease.address):l.flags.sharedRentCity===l.pref+'/'+l.city;
  }
  function leaseStart(l,{dec,opt},lease){
    const [title,text,after]=(l.year<2012?oldArrangements:arrangements)[lease.origin],name=lease.person.name;
    return dec(l,'homeRentStart',title,
      text(name)+' 你的押金是 '+money(lease.deposit)+'，每月房租约 '+money(Math.round(G.CNEconomy.profile(l).rent*lease.factor))+'。',[
        opt('付押金，搬进去合租','押金 '+money(lease.deposit)+'，合租期间房租为独租的 '+Math.round(lease.factor*100)+'%',()=>{
          const {person,...state}=lease;
          l.flags.sharedRental=state;
          cash(l,-lease.deposit,'homeStoryOut');G.CNSociety.addContact(l,lease.id,'合租室友',person);
          return after;
        },2),
        opt('还是自己住','按独租价格结算',()=> '你提前把话说清，'+name+'把招租消息接着挂了出去。')]);
  }
  const midLease=[
    ['洗衣机过了十一点还在甩','最近有人上夜班，洗衣机只有深夜才空着。卧室那面墙跟着震，第二天你要早起。',
      ['直接约好洗衣和洗澡的时间','社交 +5，少为作息争执','你们商量出两个都能用的时间段。后来谁临时换班，就在晚饭前打声招呼。','social',5],
      ['花 120 元买防震垫，一起试试','支出 120 元，健康 +3','垫子装好以后，甩干还听得见，但桌上的水杯不再跟着跳。','health',3,120]],
    ['冰箱里有一格一直清不出来','两个人买的菜全挤在中间一格。周末要准备饭，翻出来两盒已经坏了的豆腐。',
      ['各给自己留一层，腾一格放公用的','社交 +4','你们清了冰箱。下一回买东西回来，东西放哪儿不用再问。','social',4],
      ['各买各的，先把那两盒扔了','心情 +2','你把中间那格擦干净，让室友先选要用的位置。后来做饭，两个人各买各的。','happy',2]],
    ['账单比上个月多了一截','电费一下比平时多。一个人常开空调，一个房间还接着厨房插座，按人头分怎么算都有人不服。',
      ['问清电路，记两周读数再定怎么分','知识 +4，找到分账办法','你们看完读数，先把公共电器按两人分，房间常开的空调另算。下一张账单没再吵。','know',4],
      ['这次多出 180 元，先把刚需交上','支出 180 元，心情 +3','你把多出来的那笔先垫了。下个月交账单之前，对方先来问该怎么算。','happy',3,180]],
    ['有人连住了三个周末','室友说对象只借住两晚。连续几个周末出来喝水，你都看到沙发上铺着被子，这次对方把牙刷也放到了卫生间。',
      ['和室友谈清访客能住几晚','社交 +5，先把住法说清','你们说定要过夜先打个招呼，超过两晚重新商量。之后沙发上没再留过一床不知道该谁收的被子。','social',5],
      ['先找下一个住处，明年退租','心情 +4，合租提前结束','你找了附近的空房，跟室友定下交接的月份。接下来的住处只用自己一把钥匙。','happy',4,0,true]]
  ];
  function leaseMiddle(l,{dec,opt},lease,name){
    const [title,text,...choices]=midLease[lease.scene];
    return dec(l,'homeRentMiddle',title,text+' 你想找'+name+'说说。',choices.map(([label,hint,after,key,amount,fee,shorten])=>
      opt(label,hint,()=>{
        l.stats[key]+=amount;
        if(fee)cash(l,-fee,'homeStoryOut');
        if(shorten)lease.until=Math.min(lease.until,l.age+1);
        return after;
      },2)));
  }
  const endings=[
    ['下一期房租涨了','房东把新合同发到群里，月租比上期高。你和室友看过附近几间房，都打算搬，接下来要定退房当天谁在。',
      ['约同一天搬，把房间一起收拾完',0,'房东当场验完房，押金全退。两份行李堆在楼下时，你们才开始商量以后在哪儿见。',true],
      ['请保洁来，自己先搬',160,'你请人打扫，把钥匙放在约好的位置，先回新住处拆箱。',false],
      ['两家东西拼一车，分两处卸',100,'司机先送走另一家的东西。你抵达新住处时，路灯刚开。',true]],
    ['室友下个月要去外地','室友把调动通知给你看，下月就得去外地上班。房东回话，有人接着租，就能退全押金；没找到人，提前交钥匙得扣一点钱。',
      ['一起带人看房，找到接手的人再走',0,'你们轮流带了三拨人看房。新租客在月底接过钥匙，房东把押金全退。',true],
      ['赶时间，和房东商量扣一笔提前解约',300,'你在退租单上签了字。剩下的钱当天就到账了，搬家时间也不用再等。',false],
      ['请中介代带看，分头把行李寄走',180,'中介按两个人都方便的时间交接，你们在群里把费用各转了一半。',true]],
    ['押金单找到了，水费单还差一张','钥匙都放桌上了，房东又提起上个月的水费。室友把手机往前翻，找到两笔差不多的转账，都没写是哪一月。',
      ['把两张账单要来，对照转账时间',70,'旧账终于对上，还差的用水费结清了。你们今后各自交账单，也都记得写上月份。',true],
      ['先交钥匙，接受按估算扣款',240,'你没为等账单再跑一趟。房东转回剩下的押金，你拎起门口那个最后没人认领的袋子。',false],
      ['分清自己的月份，只承担这一笔',120,'房东按你在住的月份重算了费用。你把结算截图留给室友，后面各自核完。',true]],
    ['退房那天，楼下敲门说漏水','楼下在退房前敲门，说天花板湿了一块。房东蹲到洗衣机后面看了眼，要先从押金扣修接头的钱。',
      ['约维修师傅现场确认，两人分摊',200,'师傅查出是接头老化。房东拿到维修单才重新结算，你们各出一半。',true],
      ['搬家车在等，先按房东的单子结账',380,'你把能退的先拿回来。车开走时，师傅还没到，屋里的水已经关上了。',false],
      ['拿入住照片和房东谈，只出自己该出的部分',120,'你翻出入住时接头就锈了的照片。房东把更换零件的费用认了，双方只分了上门费。',true]]
  ];
  function leaseEnd(l,{dec,opt},lease,person){
    const contact=person?.alive!==false;
    const name=person?.name||'之前的室友';
    const staying=sameLeasePlace(l)&&canShare(l);
    const [title,text,...choices]=!contact?['室友家人带来了那串钥匙',
      name+'去世后，家人带着箱子来清房。房东也到了，手里的押金单还只有一个总数，两份怎么退得当面算清。',
      ['核对清单，把各自的押金分开退',0,'你们按两份清单收清楚了钱。临走时，家人把钥匙交给了房东。',false],
      ['先帮家人清出几件大件，约时间退押金',150,'两趟车把屋里清空了。几天后房东发来押金单，你把两份分别算好。',false]
    ]:l.year<2012?[
      '房东让你们把水电本也交了',name+'把抽屉翻了个底朝天，找到了每月抄表的本子。房东要拿走，你们还没对过最后一个月的账。',
      ['把表再抄一遍，三个人当面结清',0,'房东把押金数了两回。你和室友一人揣着一叠钱，出门后又把钥匙送了回来。',true],
      ['车在等，留一笔钱抵水电',160,'你收好押金和房东开的收条，拎起箱子赶上了车。',false],
      ['让室友代交，再跑一趟拿钱',80,'你去室友的新住处拿押金，顺路带去一只落在你行李里的搪瓷缸。',true]
    ]:endings[staying?lease.ending:2];
    return dec(l,'homeRentEnd',title,!staying&&contact?'你先搬了出去。'+text:text,choices.map(([label,cost,after,kept])=>{
      const refund=Math.max(0,lease.deposit-cost);
      return opt(label,'退回 '+money(refund)+(kept?'，往后还能联系 '+name:''),()=>{
        cash(l,refund,'homeStoryIn');lease.kept=kept;
        if(kept&&person)person.lastContactAge=l.age;
        return after+' 你拿回 '+money(refund)+'。';
      },kept?2:1);
    }));
  }
  function legacyLeaseEnd(l,{dec,opt}){
    const person=roommate(l),name=person?.name||'当年的室友';
    const alive=person?.alive!==false;
    const detail=alive?name+'把最后一箱东西封上，问现在能不能交钥匙。':'室友家人刚收完留下的几件东西，正等房东验房。';
    return dec(l,'homeRentEnd','退房那天，房东要扣七百',
      detail+' 房东说洗衣机漏水，要从押金里扣 700 元修理。',[
        opt('商量一下，各承担一半','拿回 1,450 元',()=>{
          cash(l,1450,'homeStoryIn');delete l.flags.sharedRentCity;
          return '这笔费用各出一半。账结好后，最后一串钥匙也交给了房东。';
        },2),
        opt('认下这 700 元，今天交钥匙','拿回 1,100 元',()=>{
          cash(l,1100,'homeStoryIn');delete l.flags.sharedRentCity;
          return '搬家的车等在楼下。你签了退租单，收下 1,100 元，拎着最后一袋垃圾下了楼。';
        }),
        opt('先请人检查，再和房东谈','按实际修理金额结账，晚一点退房',()=>{
          cash(l,1320,'homeStoryIn');delete l.flags.sharedRentCity;
          if(person?.alive)person.lastContactAge=l.age;
          return '师傅查出排水管接口坏了，修理只要 480 元。房东改了退租单，你拿回 1,320 元。';
        })]);
  }
  function leaseAgain(l,{dec,opt},end,person,lease){
    const name=person.name;
    const nearby=!lease||sameLeasePlace(l);
    const warm=lease?.kept??end.option===2;
    const messages=[
      name+'拍了张以前住处的照片发来：“楼下早餐店换人了，靠门那桌倒还放在那儿。你最近回来过吗？”',
      name+'帮以前的单位找人，翻到你的号码。对方问这几年在忙什么，还记得以前谁早起关门最轻。',
      name+'用旧手机找聊天记录，翻出了你们对过的那张账单。顺手又发了一条，问要不要找天吃饭。'
    ];
    const early=l.year<2012;
    const text=early?name+'打来电话，说以前住的那栋楼刚刷了墙。以前门框边上记的电表数，全给刷没了。':
      messages[Math.floor(draw(l,0x4c454152)*messages.length)];
    return dec(l,'homeRentAgain',early?'合租过的室友来电话了':warm?'以前合租的人发来消息':'那位室友换了头像',text,[
      opt(nearby?'约出来坐坐，问问彼此的近况':'回个电话，听听对方这几年过得怎样',
        nearby?'支出 160 元，获得本地求职推荐':'社交 +5，重新联系这位朋友',()=>{
          person.lastContactAge=l.age;
          if(!nearby){l.stats.social+=5;return '电话打到天黑。聊到关灯之前，你们把各自现在住在哪儿说清楚了。';}
          cash(l,-160,'homeStoryOut');l.flags.roommateReferral={...G.CNEconomy.address(l),age:l.age};
          return '见面后，'+name+'说有几家认识的单位在招人。你把岗位记下来，也给对方留了现在用的号码。';
        },2),
      opt(early?'说两句近况，先挂了':'回条简短消息','各自忙眼下的事',()=>early?'挂断前你又问了一遍现在的号码，记在电话本上。':'你回了最近还好，也问了一句近况。之后你们偶尔会在朋友圈点个赞。')]);
  }
  function rentStory(l,kit){
    const start=chose(l,'homeRentStart'),end=chose(l,'homeRentEnd'),lease=l.flags.sharedRental;
    if(!start&&l.year>=1995&&l.age>=22&&l.age<=33&&canShare(l)&&l.friends.length<30&&draw(l,0x52454e54)<.64){
      const offer=leaseCandidate(l);
      if(l.savings>=offer.deposit)return leaseStart(l,kit,offer);
    }
    const person=roommate(l);
    if(start?.option===0&&!end){
      const until=lease?.until??start.age+3;
      if(l.age>=until||!canShare(l)||!sameLeasePlace(l)||person?.alive===false)return lease?leaseEnd(l,kit,lease,person):legacyLeaseEnd(l,kit);
      if(lease&&person&&l.age>=start.age+1&&!l.done.homeRentMiddle)return leaseMiddle(l,kit,lease,person.name);
    }
    if(end&&!l.done.homeRentAgain&&person?.alive&&l.age>=end.age+(lease?4+Math.floor(draw(l,0x4c454154)*5):7)){
      return leaseAgain(l,kit,end,person,lease);
    }
    return null;
  }
  function visit(l,{dec,opt}){
    if(!G.CNHousehold.parentsAway(l))return null;
    const start=chose(l,'homeParentVisit');
    const alive=G.CNSociety.parentsAlive(l),wage=l.job&&!l.retired;
    if(!start&&l.age>=26&&l.age<=44&&!l.rural&&!G.CNEngine.sameHome(l)&&!l.flags.livesWithParents&&!sharedRent(l)&&alive){
      const who=l.fam.mother.alive&&l.fam.father.alive?'爸妈':l.fam.mother.alive?'妈妈':'爸爸';
      const fare=wage?Math.max(160,Math.round(l.income/450)):160;
      const sender=l.fam.mother.alive?'妈妈':'爸爸';
      const early=l.year<2012;
      const options=[
        opt(wage?'调半天班，去车站接人':'去车站接人','出行和改签 '+money(fare)+'，家人来住两晚',()=>{
          cash(l,-fare,'homeStoryOut');l.stats.social+=3;
          if(early)return '你提早到站，守在出站口旁边。隔着人群，'+who+'还没看见你，先朝一个穿着同样颜色外套的人挥起手。';
          return '你把见面的出口和车牌发过去。车到站时，你已经在出口等着。晚上吃饭，'+who+'还问起你住的这栋楼是不是只走楼梯就能到。';
        },2),
        opt(early?'换白天的车，把路线讲清楚':'改成白天到，发一份从车站过来的路线','家人来住两晚，往后愿意自己再来',()=>{
          l.stats.know+=2;
          if(early)return '你说一段，'+who+'记一段。第二天敲门时，你写在纸上的那几个路口，一个没走错。';
          return '你们换了白天的车，把换乘和下车的地方写在一条消息里。'+who+'到站后照着找到楼下，打电话喊你下来开门。';
        },3),
        opt('这周先别来，下次回老家见','保留这周的安排，另约团聚时间',()=>{
          l.stats.happy+=2;
          return '你把这周实在空不开的时间说了。'+who+'退了票，你们约好等你回老家，再留一顿饭慢慢聊。';
        })
      ];
      const d=dec(l,'homeParentVisit','家里买了周五来你这儿的票',
        who+'想来看看你现在住哪儿，先买了周五的票。车要晚上九点才到，你那时还有事。家里问，是晚一点来，还是改到白天。',options);
      d.presentation={kind:'line',from:sender,msgs:[
        (who==='爸妈'?'我跟你爸':'我')+'买了周五的票，想过去住两晚看看你。车要九点才到，你那时候方便吗？',
        '白天还有一班，能改。你看哪趟合适？'
      ]};
      return d;
    }
    if(start&&!l.done.homeParentVisitAgain&&l.age>=start.age+8&&l.age<=start.age+15&&alive&&!l.rural&&!G.CNEngine.sameHome(l)){
      const text=start.option===1?'家里打电话说想搬到离医院近一点的地方。上回自己找到了你家，想问能不能再来住几天，看看买菜和看病方不方便。':
        start.option===0?'家里问起你附近的房租。这回想住得近些，也想先认熟路，免得每次出门都要你放下手头的事。':
        '上次没凑出一起住的时间。这次家里问，要是在你附近单租个小套间，平时各忙各的，你觉得方不方便。';
      const options=[
        opt('先帮着找一周住处，让家人试住','出行和短住 1,400 元，照护时多一个家人接应',()=>{
          cash(l,-1400,'homeStoryOut');l.flags.parentsTriedCity={pref:l.pref,city:l.city};return '你提出先住一周。有一天你不在，他们自己去了趟菜场，把可能会常去的站认清了。';
        }),
        opt('说清楚目前住处，按需到老家探望','家人留在老家，继续已有安排',()=> '你们在电话里把目前的住处和预算说清楚，先留下常去探望的几个日子。')];
      if(l.savings<1400)options.shift();
      return dec(l,'homeParentVisitAgain','这回说的是来住一阵子',text,options);
    }
    return null;
  }
  function decisions(l,kit){
    const stories=[chair,keyStory,breakfast,rentStory,visit];
    for(const story of stories){
      const next=story(l,kit);
      if(next)return [next];
    }
    return null;
  }
  function rentFactor(l){
    const start=sharedRent(l);
    const lease=l.flags.sharedRental;
    return start&&l.age<=(lease?.until??start.age+3)&&canShare(l)&&sameLeasePlace(l)?lease?.factor??.7:1;
  }
  function careContact(l){
    const uncle=friend(l,'chair-uncle');
    if(uncle?.alive)return '舅舅';
    const seen=chose(l,'homeKeyReturn');
    if(seen?.option===0&&friend(l,'zhou-402')?.alive)return '周姨';
    return '';
  }
  function referral(l){
    const contact=l.flags.roommateReferral;
    if(!contact||!roommate(l)?.alive)return '';
    const local=l.flags.sharedRental?G.CNEconomy.sameLocation(l,contact):contact.pref===l.pref&&contact.city===l.city;
    return local&&l.age-contact.age<=7?'合租过的朋友推荐的本地岗位':'';
  }
  function parentKnowsCity(l){
    const previous=l.flags.parentsTriedCity;
    return !l.rural&&previous?.pref===l.pref&&previous?.city===l.city;
  }
  function valid(l){
    const lease=l.flags.sharedRental;
    if(!lease)return true;
    const ranged=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
    const at=lease.address,start=chose(l,'homeRentStart');
    return lease.id==='rental-roommate'&&start?.option===0&&ranged(lease.until,start.age+2,start.age+4)&&
      ranged(lease.deposit,600,4200)&&[.66,.70,.74,.78].includes(lease.factor)&&ranged(lease.origin,0,3)&&
      ranged(lease.scene,0,3)&&ranged(lease.ending,0,3)&&(lease.kept==null||typeof lease.kept==='boolean')&&
      at?.rural===false&&(G.CN_DATA.provinces.some(p=>p.name===at.pref&&p.cities.includes(at.city))||
        G.CNEliteCampuses?.campuses.some(c=>c.pref===at.pref&&c.city===at.city))&&
      G.CNEconomy.validCountySeat(at)&&(!at.town||G.CNEconomy.validTown(at))&&!!roommate(l);
  }
  G.CNHomeStories={decisions,rentFactor,valid,careContact,referral,parentKnowsCity};
})(typeof window==='undefined'?globalThis:window);
