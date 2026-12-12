(function (G) {
  'use strict';

  const draw=(life,salt)=>G.CNQueer.draw(life.seed,salt);
  const home=life=>G.CNEconomy.address(life);
  const same=(first,second)=>G.CNEconomy.sameLocation(first,second);
  const busy=life=>!!G.CNHistory?.busy?.(life);
  function access(life){
    const year=life.year??2026;
    return {housing:year>=1998,car:year>=1990,courses:year>=1990,adultStudy:year>=1980};
  }
  const priceIndex=[
    [1949,.29,.33,.09,.26,.70],
    [1956,.36,.33,.12,.26,.74],
    [1961,.30,.46,.11,.26,.65],
    [1965,.38,.37,.13,.26,.74],
    [1977,.43,.40,.16,.26,.77],
    [1984,.54,.46,.21,.29,.88],
    [1989,.60,.61,.29,.35,.88],
    [1993,.67,.66,.36,.39,.90],
    [1998,.73,.71,.48,.44,.91],
    [2003,.79,.78,.61,.55,.92],
    [2009,.87,.85,.76,.70,.95],
    [2015,.94,.93,.90,.89,.98],
    [2020,1,1,1,1,1]
  ];
  function economy(year,rural){
    if(year>=2020||!Number.isFinite(year))return {wage:1,daily:1,rent:1,housing:1};
    const index=priceIndex.findLastIndex(([since])=>year>=since);
    const low=priceIndex[Math.max(0,index)],high=priceIndex[Math.max(0,index)+1];
    const pct=Math.max(0,(year-low[0])/(high[0]-low[0]));
    const ratio=column=>low[column]+pct*(high[column]-low[column]);
    return {wage:ratio(1)*(rural?ratio(5):1),daily:ratio(2),rent:ratio(3),housing:ratio(4)};
  }
  const trades={
    farm:{
      name:'育苗',job:'苗圃育苗员',title:'这畦苗要留给谁',
      invitation:'认识一个育苗的师傅。师傅送来两包种子，一包早熟，一包耐寒，让你在自家门口试种。',
      learn:'一边种一包，天天记出苗的日子',hobby:'育苗和种植',
      result:'早熟的先冒了头。降温那天，你给两畦苗盖了草帘，第二天起来，耐寒的那一排已经顶开了帘子。',
      echo:'师傅来找那年记出苗的本子。他换了块背阴地，想按你试过的日子晚播一周。'
    },
    shop:{
      name:'进货',job:'百货采购员',title:'一个布包，三摞零钱',
      invitation:'认识一个跑批发的阿姨。星期天她要去进货，问你想不想学学怎么买东西能便宜点。',
      learn:'跟她去，试着谈一笔价',hobby:'进货和算账',
      result:'你磨了半天，人家一分没让。阿姨叫上旁边两家店凑了个整箱，回来一算，每家都省了运费。',
      echo:'阿姨捎来一包新到的饼干。包装还是老样子，数一数，每包少了两块。这回是你先看出来的。'
    },
    counter:{
      name:'配货',job:'供销社配货员',title:'三把算盘只剩一把能响',
      invitation:'认识供销社管配货的师傅。几处代销点都来领肥皂，单子上有的写箱，有的写块。',
      learn:'坐在柜台旁，跟师傅拨算盘',hobby:'算盘和记账',
      result:'一箱摆了四层，每层十二块。你拨完算盘，师傅拆了箱让你自己数，底下还压着一块碎的。',
      echo:'供销社换了纸箱，外头没写装多少块。师傅一拍柜台，叫你这个老熟人来算。'
    },
    machine:{
      name:'机修',job:'机修学徒',title:'坏了的闹钟能拿回来吗',
      invitation:'认识一位修机器的师傅。他攒了一抽屉坏闹钟，答应教你拼一个能走的。',
      learn:'搬个小板凳去学拆闹钟',hobby:'机械和齿轮',
      result:'你把一根铜轴装反了。师傅拨了两下指针，叫你听。两只钟贴着耳朵一比，果然差了一拍。',
      echo:'师傅的闹钟又停了。你一听就认得那阵响动，这回自己把铜轴装正了。'
    },
    teaching:{
      name:'校对',job:'校对员',title:'校样上有个错别字',
      invitation:'认识印刷厂的老师傅。他送了几张校样来，说里面有个错别字，你能找出来吗？',
      learn:'找本字典，替他校一遍',hobby:'校报和写作',
      result:'翻了好几页字典，原来错的是书脊上那个大字。你在旁边画了个圈，师傅把它带回厂里重排。',
      echo:'师傅给你留了本新书。你第一件事是翻到书脊，看当年那个字还在不在。'
    },
    road:{
      name:'货运',job:'货运调度员',title:'两车苹果送三家',
      invitation:'认识货站的调度员。年根底下，三家人赶着收苹果，站里只有两辆车能出门。',
      learn:'摊开地图，给两辆车画条路',hobby:'货运和排班',
      result:'你把路画到桥头，才想起那座桥刚封。调度员递了块橡皮，问能不能把第二家的货匀到头一车上。',
      echo:'调度员寄来了新地图。桥通了，沿着你画过的那条路，现在一趟能把三家都跑完。'
    }
  };

  const districts={
    station:{
      name:'客运站搬迁',role:'客运站调度员',wage:1.06,rent:1.09,housing:1.07,
      start:'客运站要搬了。老站门口的面馆把桌椅摆出来卖，站牌上贴着去新站的走法。',
      ask:'新站的第一班车',text:'车站缺人带路，头班车五点四十就发。赶第一班，得在天亮前出门。',
      work:'去站里带六个早班',result:'卖茶叶蛋的大姐每天给你捎两个馒头。到第六天，你闭着眼都能背出最早那几班车。',
      train:'跟调度员学排车',practice:'你跟着调度员跑了一个月，末班车晚点时，得先想好怎么把最后一拨人接走。',
      open:'新站门口开了三家旅馆。第一家开门的面馆，连桌子上的裂缝都跟老站那家一模一样。',
      later:'老站的候车厅改成了菜场。广播还在响，这回喊的是谁把自行车堵在了门口。'
    },
    cold:{
      name:'冷库收货',role:'冷库验收员',wage:1.12,rent:1.04,housing:1.05,
      start:'镇上要建冷库。第一批来定地方的人，拿粉笔在墙上写下了各家要存多少筐。',
      ask:'冷库开门，先收谁家的货',text:'摘果子的都赶在太阳下山前交货。库里正招临时工，有人手分筐，也有人跟师傅学验货。',
      work:'去分筐，赶六个晚班',result:'一整排筐贴好了户名。最后一筐没写字，老乡一看筐沿上缠的红布条就认出来了。',
      train:'跟师傅学验货',practice:'师傅切开一筐里最大的果子，递给你尝了一口。再往底下翻，你才知道为什么验货得多开几筐。',
      open:'村口的果子能进冷库存着卖了。今年头一趟收货车开走时，好几家还在树下慢慢挑。',
      later:'冷库第二排库房也满了。赶集有人拿出去年留的苹果，一刀切开，水珠顺着刀口往下淌。'
    },
    factory:{
      name:'新厂招工',role:'装配检验员',wage:1.14,rent:1.11,housing:1.09,
      start:'城边那块空地围了起来。新厂还没封顶，门卫室的玻璃上已经贴了招工启事。',
      ask:'头一批货等着装箱',text:'厂里第一条线开工，缺人赶六天的活。检验班的师傅也愿意带人，不过得跟满一个月。',
      work:'帮忙装箱，干完六天就走',result:'头一天你把箱子封得太严，自己也拆不开。到最后一天，手一扯就能留出拉口。',
      train:'跟一个月检验班',practice:'你挑出一个孔打偏了的零件。师傅把台灯往前挪了一点，叫大伙儿过来看看。',
      open:'厂门口多了两班通勤车。下夜班的人一上车，早摊的锅贴也就卖完了。',
      later:'老厂房拆了半边，剩下半边改成了技校的实训车间。门口还挂着头一年招工用的黑板。'
    },
    port:{
      name:'货场扩建',role:'货场理货员',wage:1.11,rent:1.06,housing:1.04,
      start:'货场扩建，靠河那条小路封了。原来卖渔具的铺子腾出半个柜台，改卖手套和雨鞋。',
      ask:'一船货，两个收货人',text:'码头加开了夜班，找人帮忙卸货。老理货员说，肯留下来学的，可以跟他认唛头。',
      work:'去干六个夜班',result:'天亮了，最后一摞箱子才搬完。你到早市买了包子，回家倒头睡到下午。',
      train:'跟理货员学看货单',practice:'两批箱子上的字只差了一横。你拦住车，跟货主核了一遍，果然该送去另一头。',
      open:'新货场投了用。原先靠河的路重新开了，路边一排小饭馆，半夜还冒着腾腾热气。',
      later:'旧码头改成了公园。你在长椅旁边找到一块老秤台，秤砣早就没影了。'
    },
    arcade:{
      name:'老商场关门',role:'服装改样师',wage:.93,rent:.89,housing:.91,
      start:'老商场准备停业。裁缝把摊位挪到楼梯口，说最后这几个月，老顾客的裤脚他还管。',
      ask:'商场清柜的最后几天',text:'几家店合租了一间临街铺子。搬货的活儿有工钱，裁缝也想找人跟他学一个月。',
      work:'跟车搬六天货',result:'门面太小，衣架进不去。你们把架子上头卸了，正好给玻璃窗让出一条缝。',
      train:'跟着裁缝学改衣裳',practice:'一件旧西服改小了两寸。师傅说肩线还得往上提一点，拆了三遍才让你交给客人。',
      open:'老商场的卷帘门落了锁。散在周边的摊主把各自的新地址写在同一张纸上，贴在门口。',
      later:'临街的小铺子又添了一张案板。来取衣裳的人，还是喊它“二楼东头那家”。'
    }
  };
  const childhood=[
    [1952,'家里买来一盏新煤油灯。你把作业本搬过去，写了两行，鼻子让灯烟熏得乌黑。','门口的石板一下雨就能写字。你拿小树枝蘸水，把今天认的字写给家里人看。'],
    [1955,'学校让自带饭盒。中午开饭，蒸笼一揭，你才知道全班有十几个一模一样的铝饭盒。','队里称粮食。轮到你家，大人让你盯着秤杆看，回屋再念给记账的人听。'],
    [1960,'课本是上一届留下的。第五页有个铅笔画的小人，你在旁边又添了一个。','村里借来一架手摇风车。你使劲摇了两圈，衣兜里、鞋子里全是谷壳。'],
    [1970,'粮本夹在旧课本里。你拿错本子背去学校，家里人在校门口等了整整一节课。','村里的喇叭喊人去领新书。你挑了一本边角最齐的，回家拿报纸包了两层。'],
    [1980,'隔壁搬来一台黑白电视。家里派你端个板凳去占座，散场才发现坐错了板凳。','放电影的人把白布扯平。你头一回钻到背面看，发现骑车的人全往反方向走了。'],
    [1990,'你借来一盒磁带。听到最喜欢的那一句，就用铅笔把带子卷回去一点。','赶集有人摆了一地连环画。你花了半天，把缺了下册的故事接着讲完了。'],
    [2000,'第一次进机房，全班先在门口套鞋套。下课时，你还在猜那个叫“我的电脑”的东西到底归谁。','文具摊进了会唱歌的贺卡。你站在摊前，把同一段曲子听了二十几遍。'],
    [2010,'家里翻出一部旧手机。相册里最早那张照片，正好是你刚学会走路的背影。','学校来了辆流动图书车。你借的书没看完，整个月都记着下一趟车来的星期。']
  ];
  const firstJobs=[
    {until:1978,title:'一张蜡纸刻了半个下午',job:'油印员',hobby:'刻蜡纸和油印',
      text:'学校要印一套算术题。老师把蜡纸铺在钢板上，刻到一半，钢笔尖把纸戳破了。他问你下了工能不能来帮忙。',
      try:'下了工去学校学刻蜡纸',result:'老师教你把破洞补起来。第一张印出来，“八”字少了半截，第二张总算能看清了。',
      again:'学校换了台新油印机。老师留了一沓新印的算术题给你，头一张还是你刻过的那道题。'},
    {until:1989,title:'收音机里来了两个人的声音',job:'收音机维修员',hobby:'电路维修',
      text:'百货店新到一批收音机，拧到头也调不准台。师傅说要在这里待三个星期，想找个人搭把手。',
      try:'跟着师傅调收音机',result:'师傅不让你盯着刻度看，叫你闭上眼听。两段唱腔慢慢分开，最后只剩一把胡琴。',
      again:'那批收音机还在用。一个老顾客隔着柜台认出了你，问怎么才能听清早上那段戏。'},
    {until:2001,title:'头一趟往南边进货的车',job:'服装采购员',hobby:'服装设计与进货',
      text:'有人包车去南边进牛仔裤。带队的说还剩个座，愿意搭把手看货的，管吃管住，来回得三个星期。',
      try:'把行李塞进座位底下，一块去',result:'一路上你把裤脚卷了又放。到了批发市场，领队让你自己挑两条，看看回去谁的卖得快。',
      again:'带队的人寄了条牛仔裤来。裤腰里缝着个布标，印的是当年大巴车上的外号。'},
    {until:2012,title:'头一页该放哪张照片',job:'网站美工',hobby:'网页设计',
      text:'照相馆想把样片挂到网上。老板买了一本教人做网页的书，自己弄了半个月，点开来只有一排小红叉。',
      try:'借照相馆的电脑，做三个星期',result:'你给照片一张张改了文件名。老板盯着屏幕等了半天，第一张显出来的，是他自己试灯时的半张脸。',
      again:'照相馆的旧网址还在。老板翻出开张那天的照片，说总有人问，第一页上那半张脸是谁。'},
    {until:2021,title:'网店里还有最后一件',job:'网店运营员',hobby:'商品摄影',
      text:'同学开了家卖旧书的网店。有人一口气拍了四本，他翻遍库房只找着三本。想请你帮忙重拍一遍书架。',
      try:'带上相机，帮他理三个星期的书',result:'缺的那本藏在两排书中间。你们把书架连着编号拍了一遍。后来有人特地来问，边上那只猫卖不卖。',
      again:'同学说最早来问猫的人回购了三十几次，包裹里除了书还得塞一张猫的近照。'},
    {until:Infinity,title:'“下一站”怎么念',job:'录音助理',hobby:'方言录音与剪辑',
      text:'客运站找人录方言报站。站名里有个字，合成的声音回回念错。老售票员来试了一次，司机听完都说像回了家。',
      try:'用三个周末，帮老售票员录完这条线',result:'报站词都录完了，老售票员没摘耳机，又补了一句“小心脚下”。你把这句也剪了进去。',
      again:'车队换了新车，报站的还是那一把嗓子。末尾的“小心脚下”也跟着换了车。'}
  ];
  function firstJob(life){
    const age=life.choices.find(choice=>choice.id==='eraWork')?.age??life.age;
    return firstJobs.find(entry=>life.born.y+age<entry.until);
  }
  function familyTrade(title,year) {
    if(/种植|农户|农民|养殖|务农/.test(title))return 'farm';
    if(/商店|百货|经营|售货|餐|厨师|供销|作坊/.test(title))return year<1985?'counter':'shop';
    if(/运输|物流|货运|客运|司机|快递/.test(title))return 'road';
    if(/机械|机修|工人|电|维修|操作工|钳工|工厂|质检|技术|包装/.test(title))return 'machine';
    return 'teaching';
  }
  // 金额都按今天的购买力。早年用两份工钱估算，之后逐步过渡到本省城乡收入分布。
  const parentWages={
    '农民':.42,'种植户':.48,'农机维修员':.67,'机修工人':.85,'小学教师':.78,'货车司机':.84,
    '厂里会计':.83,'供销社售货员':.68,'纺织工人':.76,'卫生院护士':.78
  };
  function familyPay(life,combined,wealth,baseline){
    const wages=G.CNEconomy.profile(life).wage;
    const spread=Math.max(.55,Math.min(1.45,1+wealth*(life.rural?.32:.18)));
    const household=wages*combined*spread*(life.town?.93:1);
    const survey=baseline*rates(life).wage;
    const weight=(Math.max(0,life.year-1978)/42)**1.5;
    return Math.round(household*(survey/household)**weight);
  }
  function familyBenchmark(life){
    if(!life.eraState||life.year>=2020)return null;
    const area=G.CNEconomy.atLocation(life,G.CNEconomy.parentAddress(life));
    const typical=G.CNHousehold.birthIncome({province:area.pref,rural:area.rural,town:area.town,wealth:0});
    return familyPay(area,area.rural?.94:1.56,0,typical);
  }
  function startFamily(life) {
    const random=G.LifeEngine.R(life.seed^0x55515340);
    const original=life.fam.parentHH;
    if(life.born.y<1990){
      life.name.mei=random.pick(life.sex==='F'?['玉兰','凤英','玲','红梅','兰','秋霞','春燕','丽华','小琴','梅']:['建平','明','永强','大勇','志华','卫东','国华','军','海生','斌']);
      life.born.place=life.rural?(life.born.y<1965?'村里的家中':'乡卫生院'):life.town?'镇卫生院':'市里的医院';
      if(life.rural){
        if(life.villageFamily){
          life.villageFamily.kind=random.pick(['farm','farm','mixed']);
          life.villageFamily.away=[];
          delete life.villageFamily.destination;
        }
        life.fam.father.job.title=life.villageFamily?.kind==='mixed'?'农机维修员':'种植户';
        life.fam.mother.job.title='种植户';
        if(life.born.y<1978){
          if(life.fam.father.job.title==='种植户')life.fam.father.job.title='农民';
          life.fam.mother.job.title='农民';
          if(!life.fam.home.includes('租'))life.fam.home='村里的老屋';
        }
        life.fam.parentHH=G.CNHousehold.birthIncome({province:life.pref,rural:true,wealth:life.wealth,livelihood:life.villageFamily?.kind});
      }else{
        life.fam.father.job.title=random.pick(['机修工人','小学教师','货车司机','厂里会计']);
        life.fam.mother.job.title=random.pick(['供销社售货员','纺织工人','卫生院护士','小学教师']);
        life.fam.home=random.pick(life.born.y<1958?['大杂院的两间房','家属院的平房']:['家属院的平房','租住的两间房','单位分的筒子楼']);
        life.fam.estate.homeValue=0;
      }
    }
    if(life.born.y<2020){
      life.fam.incomeModel='historical';
      const jobPay=parent=>parentWages[parent.job.title]??(life.rural?.58:.8);
      life.fam.parentHH=familyPay(life,jobPay(life.fam.father)+jobPay(life.fam.mother),life.wealth,life.fam.parentHH);
      life.fam.estate.cash=Math.round(life.fam.estate.cash*life.fam.parentHH/Math.max(1,original));
      for(const parent of [life.fam.father,life.fam.mother]){
        parent.job.title=parent.job.title.replace('村镇快递员','乡邮员').replace('物流分拣员','货站理货员').replace('物流从业者','运输队职工');
      }
    }
  }
  function ensure(life) {
    if(life.eraState)return life.eraState;
    const parent=draw(life,0x61787567)<.5?'father':'mother';
    const state=life.eraState={parent,areas:[]};
    if(life.age===0&&life.log?.length===0)startFamily(life);
    return state;
  }
  function valid(life) {
    const state=life.eraState;
    if(state==null)return true;
    if(life.job?.unitHousing!=null&&typeof life.job.unitHousing!=='boolean')return false;
    const age=value=>Number.isInteger(value)&&value>=0&&value<=life.age;
    if(!['father','mother'].includes(state.parent)||!Array.isArray(state.areas)||state.areas.length>2)return false;
    if(!state.areas.every((area,index)=>area&&typeof area.kind==='string'&&Object.hasOwn(districts,area.kind)&&age(area.since)&&
      area.since>=24&&area.since<=56&&G.CNHousehold.validAddress(area.home)&&
      (!index||area.since>=state.areas[0].since+14&&area.kind!==state.areas[0].kind&&!same(area.home,state.areas[0].home))))return false;
    if(state.trade==null)return state.learned==null&&state.from==null;
    return typeof state.trade==='string'&&Object.hasOwn(trades,state.trade)&&G.CNHousehold.validAddress(state.from)&&age(state.learned)&&state.learned>=10&&state.learned<=13;
  }
  function rates(life) {
    if(!Array.isArray(life.eraState?.areas))return null;
    const area=life.eraState.areas.find(row=>same(life,row.home)&&life.age>=row.since+3);
    const near=area?districts[area.kind]:null;
    const base=economy(life.year,life.rural);
    return {
      wage:base.wage*(near?.wage??1),floor:base.wage,
      rent:base.rent*(near?.rent??1)*(life.job?.unitHousing&&life.year<1998?.5:1),daily:base.daily,
      housing:base.housing*(near?.housing??1)
    };
  }
  function homeChange(life,property){
    if(!life.eraState||life.year===property.purchaseYear)return 1;
    const area=life.eraState.areas.find(row=>same(property,row.home)&&life.age===row.since+3);
    const local=area?districts[area.kind].housing:1;
    if(life.year>2020)return local;
    return local*economy(life.year).housing/economy(life.year-1).housing;
  }
  function householdChange(life){
    if(life.year>2020||!G.CNSociety.parentsAlive(life))return;
    const under60=['father','mother'].some(key=>life.fam[key].alive&&life.fam[key].age0+life.age<60);
    if(!under60)return;
    const rural=G.CNEconomy.parentAddress(life).rural;
    const index=economy(life.year,rural).wage/economy(life.year-1,rural).wage;
    life.fam.parentHH=Math.round(life.fam.parentHH*index);
  }
  function householdCost(life,pay,essential,spousePay=0){
    if(!life.eraState||life.year>=2000||!life.job||life.retired||!(pay>0))return 0;
    const together=!!life.flags.livesWithParents&&G.CNSociety.parentsAlive(life);
    if(essential==null){
      const food=G.CNEconomy.profile(life).food*(life.spouse?1.6:1)*(together?.65:1);
      essential=(food+G.CNHousehold.housing(life).monthly)*12;
    }
    // 工分换来的口粮、家里共用的煤和布等都算在收入里，不能再当成个人存款。
    // 吃住、养育等已另行扣过。收入紧张时少分摊，避免为这项开销借钱。
    const room=Math.max(0,pay+spousePay-essential);
    const farm=/生产队|种植户|育苗户|农民|务农/.test(life.job.title);
    const dependents=life.fam.siblings.some(s=>s.alive!==false&&s.age+life.age<18);
    const living=life.rural?.105:.13;
    const goods=farm?.15:life.rural?.08:.04;
    const share=together?(life.rural?.22:life.town?.32:.28)+(dependents?.02:0):0;
    const extra=pay*(living+goods+share)+spousePay*(living+share);
    const weight=life.year<=1978?1:life.year<=1985?1-(life.year-1978)*.015:(2000-life.year)/15*.895;
    return Math.round(Math.min(extra,room*(together?.82:.67))*weight);
  }
  function salaryChange(life,normal){
    if(!life.eraState)return normal;
    const movement=life.eraState.areas.find(area=>same(area.home,life)&&life.age===area.since+3);
    const demand=movement?1+(districts[movement.kind].wage-1)*.4:1;
    if(life.year>2020)return normal*demand;
    const current=economy(life.year,life.rural);
    const growth=current.wage/economy(life.year-1,life.rural).wage;
    if(life.year<1978){
      const step=(life.age-life.job.sinceAge)%4===0?1.05:1;
      return step*demand*(life.rural?growth:1);
    }
    const performance=life.year<1992?.5:.78;
    return (1+(normal-1)*performance)*demand*(1+(growth-1)*(life.year<1992?.85:.6));
  }
  function summary(life) {
    const state=life.eraState;
    if(!state)return '';
    const area=state.areas.find(row=>same(life,row.home));
    const career=state.trade&&life.age<=30?'跟熟人学过'+trades[state.trade].name:'';
    const place=area&&life.age-area.since<=10?districts[area.kind].name+'第 '+(life.age-area.since+1)+' 年':'';
    const era=life.born.y<2010?String(Math.floor(life.born.y/10)*10).slice(-2)+'后':'';
    const housing=life.year<1998&&life.job?.unitHousing?'单位安排住宿':'';
    return [era,career,housing,place].filter(Boolean).join(' · ');
  }
  function familyDecision(life,{dec,opt}) {
    const state=life.eraState;
    if(life.done.eraFamily||life.age<10||life.age>13||life.age<10+Math.floor(draw(life,0x44877051)*3))return null;
    if(life.born.y>=2010&&draw(life,0x44877052)>.46)return null;
    const parent=life.fam[state.parent];
    if(!parent.alive||life.fam.separation&&life.fam.separation.primary!==state.parent)return null;
    const who=state.parent==='father'?'爸爸':'妈妈';
    const trade=familyTrade(parent.job.title,life.year);
    const story=trades[trade];
    const work=['种植户','农民'].includes(parent.job.title)?'在家种地':'做'+parent.job.title;
    return [dec(life,'eraFamily',story.title,who+work+'，'+story.invitation,[
      opt(story.learn,'知识 +5，长大可以请熟人介绍本地的工作',()=>{
        state.trade=trade;state.from=home(life);state.learned=life.age;
        if(!life.hobbies.includes(story.hobby))life.hobbies.push(story.hobby);
        life.stats.know+=5;
        return story.result;
      },2),
      opt('这几个周日，想跟同学一起玩','社交 +4，心情 +3',()=>{
        life.stats.social+=4;life.stats.happy+=3;
        return '你们从早玩到晚。回家才发现，两个人裤脚上沾了同一块泥。';
      })
    ])];
  }
  function areaChange(life,index,log) {
    const area=life.eraState.areas[index];
    const passed=life.age-area.since;
    if(passed!==3&&passed!==10)return;
    const local=same(life,area.home);
    const ties=same(area.home,G.CNEconomy.parentAddress(life))&&G.CNSociety.parentsAlive(life);
    if(!local&&!ties&&!life.properties.some(property=>same(property,area.home)))return;
    const place=G.CNEconomy.locationName(area.home);
    const story=districts[area.kind];
    if(passed===10){
      log(life,'society',place+'。'+story.later);
      return;
    }
    const rate=ratio=>(ratio>=1?'涨了':'降了')+Math.round(Math.abs(ratio-1)*100)+'%';
    const impact='附近的房租'+rate(story.rent)+'，新招工的工资也'+rate(story.wage)+'。';
    const familyBusiness=ties&&life.year>=1980&&['father','mother'].some(key=>life.fam[key].alive&&
      /经营|店老板|个体|种植|农民|养殖/.test(life.fam[key].job.title));
    if(familyBusiness)life.fam.parentHH=Math.round(life.fam.parentHH*story.wage);
    log(life,'society',place+'。'+story.open+impact+(familyBusiness?'家里的生意也受了影响，年收入'+rate(story.wage)+'。':''));
  }
  function earlyWork(life,{dec,opt}) {
    if(life.done.eraWork||life.age<19||life.age>24||life.born.y>=2010||life.year===1977||life.edu.admission?.phase==='repeat')return null;
    const story=firstJob(life);
    const days=story.job==='录音助理'?'去车站，帮两天忙':'只抽两天去帮忙';
    const pay=2*Math.round(G.CNEconomy.profile(life).wage/360);
    return [dec(life,'eraWork',story.title,story.text,[
      opt(story.try,'知识 +7，没有工钱，学成后可应聘'+story.job,()=>{
        if(!life.hobbies.includes(story.hobby))life.hobbies.push(story.hobby);
        life.stats.know+=7;
        return story.result;
      },2),
      opt(days,'两天工钱 '+G.CNEngine.money(pay)+'，健康 −1',()=>{
        sidePay(life,pay);life.stats.health--;
        return '你帮忙打了两天杂，结清了 '+G.CNEngine.money(pay)+' 工钱。坐车回家的路上，差点睡过了站。';
      }),
      opt('这阵子有别的安排','留出自己的时间',()=> '你把差事推了，照原来的计划过。')
    ])];
  }
  function sidePay(life,pay) {
    life.savings+=pay;
    if(life.finances?.year===life.year){
      life.finances.sideJobs=(life.finances.sideJobs||0)+pay;
      life.finances.balance+=pay;
    }
  }
  const collective=['生产队社员','生产队记工员','生产队小组长'];
  function recentFarmer(life){
    return life.year>=1985&&life.year<=1987&&!life.done.farmSeason&&life.rural&&
      life.job?.title==='种植户'&&collective.includes(life.jobHist.at(-2)?.title);
  }
  function farmSeason(life,{dec,opt}){
    const clerk=life.jobHist.at(-2).title==='生产队记工员'||life.eraState.trade==='counter';
    const mechanic=life.eraState.trade==='machine'||life.hobbies.includes('机械维修');
    const grower=life.eraState.trade==='farm';
    const price=grower?500:800;
    const options=[
      opt('替几家人排好用拖拉机的日子',(clerk||mechanic?'知识 +5，':'')+'社交 +5，健康 −2，明年起能应聘农机站调度员',()=>{
        life.stats.social+=5;life.stats.health-=2;
        if(clerk||mechanic)life.stats.know+=5;
        return (clerk?'你翻出记工的旧本子，把地挨着的几户排在同一天。':
          mechanic?'你认得几台车的毛病，先把远处的活排给刚修好的那台。':
          '头一天，三户人家跑来改日子。第二天一早，你索性把大伙叫到地头一起商量。')+
          '农机站的师傅看了那张表，说来年还想请你帮忙。';
      },clerk||mechanic?3:1),
      opt('先种够自家吃的粮','不另花钱，健康 +3',()=>{
        life.stats.health+=3;
        return '晒干的粮收进了缸。你拿着碗在缸沿刮了一下，刚好舀平，够一家人吃一顿。';
      },2)
    ];
    if(life.savings>=price)options.push(opt('留一块地，试着卖菜苗','先花 '+price+' 元。明年留下种地，卖得好收入涨 30%，卖不掉就赔这笔钱',()=>{
      life.savings-=price;
      const f=life.finances;
      if(f?.year===life.year){f.other=(f.other||0)+price;f.expense+=price;f.balance-=price;}
      return (grower?'当年教你育苗的师傅匀了些种子给你，省下了三百块。':'你去集上买了种子和一卷薄膜。')+
        '地头插了两块木牌，写好下种的日子。一批赶早市，一批留给附近几户人家。';
    },grower?3:1));
    return [dec(life,'farmSeason','拖拉机先去谁家','隔壁几家都要借农机站的拖拉机，偏偏赶在同一天。大伙儿蹲在地头排日子，有人说今年想留一块地试试卖菜苗。',options)];
  }
  function firstHarvest(life,log){
    const choice=life.choices.find(c=>c.id==='farmSeason'&&c.age===life.age-1);
    if(!choice||choice.option!==2||life.job?.title!=='种植户'||life.job.sinceAge>choice.age||life.trail.at(-1)?.age>choice.age)return;
    const chance=Math.min(.88,.34+(life.stats.know+life.stats.social)*.003+(life.eraState.trade==='farm'?.18:0));
    if(draw(life,0x2b516762)<chance){
      G.CNCareer.changeRole(life,'蔬菜育苗户',life.income*1.3);
      log(life,'work','第一拨菜苗刚摆上摊，就有人拿着旧竹筐来预订下一拨。你把旁边两畦地也腾了出来，靠育苗吃饭。这份活的年收入比原先高了 30%。','good');
    }else{
      life.stats.know+=5;
      log(life,'work','赶早市那天，半条街都在卖菜苗。收摊只收回来几把零钱。你把剩下的苗分给左邻右舍，在木牌背面记下了该提早几天下种。','bad');
    }
    if(life.log.at(-1)?.year===life.year&&life.log.at(-1)?.c==='work')life.log.at(-1).fromYear=life.year-1;
  }
  function year(life,log) {
    const state=ensure(life);
    if(G.CNMissingChild?.separated(life)||G.CNCareerArcs?.confined(life))return;
    householdChange(life);
    if(life.year>=1985&&life.job&&collective.includes(life.job.title)){
      G.CNCareer.changeRole(life,'种植户',Math.round(life.income*1.12));
      if(!busy(life))log(life,'work','地分到户以后，家里留多少粮，拿多少去卖，都得自己盘算了。年底一结账，种地的收入多了 12%。');
    }
    if(life.year>=1986&&life.year<=1988)firstHarvest(life,log);
    if(life.year===1998&&life.job?.unitHousing&&!busy(life)){
      log(life,'money','单位原先补的一半房租停了。你拿到一张新缴费单，照着上面的数重算了一遍家用。');
    }
    if(life.age===8&&!busy(life)){
      const scene=childhood.find(([until])=>life.born.y<until);
      if(scene)log(life,'story',scene[life.rural?2:1]);
    }
    if(state.trade&&life.age===state.learned+3&&same(life,state.from)){
      log(life,'story',trades[state.trade].echo);
      life.stats.know+=2;
    }
    const placement=life.choices.find(choice=>choice.id==='eraWork'&&choice.option===0);
    if(placement&&life.age===placement.age+4&&firstJob(life)){
      const site=life.trail.findLast(stop=>stop.age<=placement.age);
      if(site&&same(site,life)){
        log(life,'story',firstJob(life).again);
        life.stats.happy+=3;
      }
    }
    state.areas.forEach((area,index)=>areaChange(life,index,log));
    if(life.year<1985||busy(life)||recentFarmer(life))return;
    const since=Math.max(24,1985-life.born.y)+Math.floor(draw(life,0x33026841)*10);
    if(life.age<since||life.age>56||state.areas.length>=2||
      state.areas.some(area=>same(area.home,life)||life.age-area.since<14))return;
    if(life.flags.familyCrisisAge===life.age||life.flags.familyMilestoneAge===life.age)return;
    const choices=life.rural?['cold','station','cold']:life.town||life.countySeat?['station','factory','cold','arcade']:
      /天津|上海|厦门|广州|大连|青岛|宁波|武汉|南京|福州/.test(life.city)?['port','port','factory','arcade']:['station','factory','arcade'];
    const available=choices.filter(kind=>!state.areas.some(area=>area.kind===kind));
    if(!available.length)return;
    const kind=available[Math.floor(draw(life,0x33026842+state.areas.length)*available.length)];
    state.areas.push({kind,since:life.age,home:home(life)});
    log(life,'society',G.CNEconomy.locationName(life)+'。'+districts[kind].start);
  }
  function decisions(life,kit) {
    if(!life.eraState||busy(life)||G.CNMissingChild?.separated(life)||G.CNCareerArcs?.active(life))return null;
    if(life.age<18)return familyDecision(life,kit);
    if(life.age<25)return earlyWork(life,kit);
    if(recentFarmer(life))return farmSeason(life,kit);
    const {dec,opt}=kit;
    const area=life.eraState.areas.find(row=>life.age-row.since>=1&&life.age-row.since<=2&&same(row.home,life));
    if(!area||life.done['district_'+area.kind]||life.retired)return null;
    const story=districts[area.kind];
    const pay=6*Math.round(G.CNEconomy.profile(life).wage/360);
    return [dec(life,'district_'+area.kind,story.ask,story.text,[
      opt(story.work,'六天共 '+G.CNEngine.money(pay)+'，健康 −2',()=>{
        life.stats.health-=2;sidePay(life,pay);
        return story.result+'领了 '+G.CNEngine.money(pay)+' 工钱。';
      }),
      opt(story.train,'知识 +6，一个月没有工钱，以后在本地能应聘'+story.role,()=>{
        life.stats.know+=6;
        return story.practice+'以后找工作，带着这段经历就能应聘'+story.role+'。';
      }),
      opt('最近抽不开身','照原来的安排过',()=> '你把时间空给了原先约好的事。')
    ])];
  }
  function referrals(life,market) {
    const state=life.eraState;
    if(!state||life.retired)return [];
    const rows=[];
    const early=life.choices.find(choice=>choice.id==='eraWork'&&choice.option===0);
    const story=firstJob(life);
    if(early&&story&&life.age-early.age<=8){
      rows.push({title:story.job,source:'凭经验应聘 · '+story.hobby,kind:'skilled',coefficient:1.38,age:early.age,scope:'portfolio',home:home(market)});
    }
    if(state.trade&&life.age>=18&&life.age<=30&&same(market,state.from)){
      const trade=trades[state.trade];
      rows.push({title:trade.job,source:'家里认识的熟人推荐 · '+trade.name,kind:'skilled',coefficient:1.28,age:state.learned,scope:'local',home:state.from});
    }
    const farm=life.choices.find(choice=>choice.id==='farmSeason'&&choice.option!==1);
    if(farm&&life.age>farm.age&&life.age<=farm.age+7){
      const place=life.trail.findLast(stop=>stop.age<=farm.age);
      if(place&&same(market,place)){
        const [title,source]=farm.option===0?['农机站调度员','替村里排过农机班次']:['苗圃育苗员','自己种过菜苗'];
        rows.push({title,source,kind:'skilled',coefficient:1.36,age:farm.age,scope:'local',home:home(place)});
      }
    }
    for(const area of state.areas){
      if(life.age>area.since+10||!same(area.home,market))continue;
      if(!life.choices.some(choice=>choice.id==='district_'+area.kind&&choice.option===1))continue;
      const story=districts[area.kind];
      rows.push({title:story.role,source:'本地师傅推荐 · '+story.name,kind:'skilled',coefficient:1.37,age:area.since,scope:'local',home:area.home});
    }
    return rows;
  }

  const modernFields={
    media:['新闻与出版','采访、摄影和排版'],
    mechanical:['机械制造','制图、车床和装配'],
    engineering:['电子工程','电路、信号和仪器'],
    transport:['交通运输','调度、仓储和运输组织']
  };
  const earlierFields={
    accounting:['财务会计','会计、珠算和成本核算'],
    law:['法律','法律文书和案件调查'],
    business:['商业经济','商品流通、供销和计划'],
    tourism:['外语与接待','外语、翻译和外宾接待'],
    design:['工艺美术','素描、图案和装帧'],
    environment:['地理与测绘','地质、测量和制图'],
    sport:['体育教育','田径、球类和教学'],
    medicine:['卫生与护理','卫生防疫和护理实训']
  };
  const studentWork={
    engineering:'电子厂实习',education:'中学教育实习',business:'百货商店实习',design:'美术编辑实习',
    technical:'机床操作实习',accounting:'财会实习',law:'法院见习',medicine:'医院见习',
    pharmacy:'药厂实习',civil:'工程测量实习',media:'报社实习',food:'食品检验实习',
    agriculture:'农场育苗实习',tourism:'招待所实习',mechanical:'机械厂实习',
    transport:'车站调度实习',environment:'野外测绘实习',sport:'体育教学实习'
  };
  function majors(life) {
    if(life.year>=2018)return G.CN_DATA.majors;
    return G.CN_DATA.majors.map(subject=>{
      if(life.year>=2012)return subject.id==='mechanical'?{...subject,name:'机械制造'}:subject;
      const field=subject.id==='engineering'&&life.year>=1990?['计算机应用','编程、计算机原理和硬件']:
        modernFields[subject.id]||(life.year<1990&&earlierFields[subject.id]);
      const internship=subject.id==='engineering'&&life.year>=1990?'机房实习':studentWork[subject.id];
      return {...subject,...(field?{name:field[0],skill:field[1]}:{}),internship};
    });
  }

  const careers={
    engineering:['电子厂技术员','电子厂'],education:['教务员','学校'],business:['业务员','百货公司'],
    design:['美工','印刷厂'],technical:['电工','机修厂'],accounting:['会计','供销社'],
    law:['合同办事员','物资公司'],medicine:['护理员','卫生院'],pharmacy:['制剂员','制药厂'],
    civil:['绘图员','建筑设计院'],media:['校对员','报社'],food:['食品检验员','食品厂'],
    agriculture:['农技员','农技站'],tourism:['接待员','招待所'],mechanical:['工艺员','机械厂'],
    transport:['调度员','运输队'],environment:['测绘员','地质队'],sport:['体育教员','学校']
  };
  function placement(life,{dec,opt}){
    const id='unitPlacement_'+life.age;
    if(life.done[id]||life.year>=1990||life.job||life.retired)return null;
    const [title,unit]=careers[life.flags.major]||['技术员','机械厂'];
    const local=life.edu.campus?{pref:life.edu.campus.pref,city:life.edu.campus.city,rural:false}:home(life);
    const parents=G.CNEconomy.parentAddress(life);
    const kind=life.eduDone==='大专'?'skilled':'college';
    const options=[];
    function assign(nearby,target,role,workplace,dorm,weight){
      const market={...life,countySeat:null,town:null,...target};
      const practice=life.flags.internship;
      const experienced=practice&&practice.field===life.flags.major;
      const quote=G.CNEconomy.payQuote(market,kind,(nearby?1.36:1.23)*(experienced?(practice.strong?1.1:1.05):1),{norm:()=>0});
      const where=G.CNEconomy.locationName(target);
      const label=(nearby?'留在'+where:'去'+where)+'，到'+workplace+'做'+role;
      const benefit=dorm?'单位安排住宿，房租减半':'跟家里人住，省下房租';
      options.push(opt(label,'月收入约 '+G.CNEngine.money(quote.income/12)+(experienced?'，实习经历算进定级':'')+'，'+benefit,()=>{
        if(!same(life,target))G.CNCareer.relocate(life,target.pref,target.city,!!target.rural,target.countySeat,target.town);
        delete life.flags.campusJobCity;
        life.flags.livesWithParents=!dorm;
        life.done.jobEntry=true;
        G.CNCareer.hire(life,{title:role,kind,income:quote.income,unitHousing:dorm});
        return '派遣证上写的是'+where+'的'+workplace+'。'+(dorm?'你去人事科报到，领了一把宿舍钥匙。床铺靠窗，墙上还有上一个人钉的两枚钉子。':
          '你提着铺盖回家。原来的床已经堆满杂物，家里人忙着把它腾出来。');
      },weight));
    }
    assign(true,local,title,unit,true,3);
    const withParents=G.CNSociety.parentsAlive(life)&&!life.spouse;
    const ruralJob=parents.rural||parents.town;
    const alternate=ruralJob?
      (['education','media','sport'].includes(life.flags.major)?['教师','中心小学']:
        ['medicine','pharmacy'].includes(life.flags.major)?['卫生员','卫生院']:['技术员','农技站']):
      (title==='教务员'?['小学教师','小学']:['资料员','地方档案馆']);
    if(!same(local,parents)||withParents)assign(false,parents,alternate[0],alternate[1],!withParents,2);
    if(options.length===1)assign(false,local,'资料员','地方档案馆',true,1);
    return [dec(life,id,'毕业分配表发下来了','系里通知你去填毕业分配志愿。桌上放着一叠接收单位的介绍信，报到的日子都写好了。',options)];
  }
  const leads=[
    ['field',/生产队记工员/,'两块地都等着人去','河边那块地还没收完，坡上又等着播种。队长把名册推给你，说你天天记工，最清楚谁擅长干什么。',
      '对着名册，把两拨人分好','生产队小组长','你把会使牲口的几个人留给坡上，自己带人沿河收庄稼。过几天再集合，大家都到你这儿来问今天去哪块地。'],
    ['field',/生产队社员/,'一页工分少了三行','记工本被雨淋湿了，三户人家的出工记录挤成一团。队长说，谁能帮着对清楚，往后就请谁来记工。',
      '挨家去问，把工分补齐','生产队记工员','你挨家问了一遍，终于把那三行补上。再出工时，队长把记工本递给了你。'],
    ['field',/育苗户|农技|苗圃|果园/,'雨后谁来挑苗','连下了两天雨，苗圃里有几排只剩空穴。隔壁的师傅想把剩下的苗分开养，缺个能天天来看的人。',
      '每天来一趟，把缺苗的地方补上','育苗组长','你在刚补的苗旁边插了截竹签。一个月后回头找，不看竹签还真分不出来。师傅把这几畦都交给你管了。'],
    ['field',/种植户/,'谁去联系收粮的车','附近几家凑够了一车粮，得有人提前去粮站排队。大家愿意给跑这趟的人算工钱。',
      '带着各家的单子去粮站','粮食经纪人','你在粮站过了一遍秤，又替隔壁两家核了数。赶集的人路过，问秋天收粮还能不能找你。'],
    ['school',/教师|教员|教务/,'两个班借一间教室','开学多招了一个班，教室还没腾出来。校长说，谁能把临时课表排开，往后就请谁管这整个年级。',
      '把各班老师的课表借来对一遍','年级组长','一个班上操，另一个班用教室。头天还有人跑错门，第二天孩子们自己就调过来了。校长让你接着带这个年级。'],
    ['clinic',/护理员|护士|卫生员/,'最后一班车开走之前','卫生院换班时来了几位坐末班车回家的病人。一本交班簿传了三个人的手，谁该先走，谁还要等，越问越乱。',
      '记下回程的班次，重新排值班表','护理组长','你和同事说好，以后每天提早一刻钟交班。过了一个月，院里把排班的事交给你，还特地换了本厚些的本子。'],
    ['shop',/售货员|营业员|配货员|采购员/,'一张提货单跑了三趟','门市部和仓库各记一本账。顾客拿着提货单来回跑，跑到第三趟，干脆搬了张凳子坐在柜台前。',
      '去趟仓库，把两边的货单对起来','柜组长','你把提货单改成一式两份，柜台留一份，仓库收一份。主任把柜组的钥匙交给你，以后开门得早到十分钟。'],
    ['press',/校对|编辑|制版|油印|美工|装订/,'同一页有两个页码','一捆校样摊开，第二十页背面还是第二十页。今天交不出去，装订那边一屋子人都得等。',
      '找来原稿，按折页顺序逐张核对','印制组长','你把纸折成书的样子，一眼看出哪一版拼反了。下一批活送过来，师傅让你带着大伙儿过第一遍。'],
    ['transport',/调度|司机|运输|搬运|理货/,'谁留到最后一趟车','末班车到站，卸货的人已经下班了。站长说，下个月得换个排法，想找个人管晚班。',
      '试着把早晚两班错开一小时','调度班长','车到站时，晚班的人正好吃完饭。那张改了好几回的班表贴在门后，排班的人写的是你。'],
    ['factory',/工|机|维修|车床|装配|质检|检验|技术员/,'轮到你带徒弟','厂里来了两个学徒。老师傅快退休了，想找个人接班。他把一张零件图纸铺在你面前。',
      '接过图纸，带他们试一班','班组长','你带着两个学徒，一人守一台机器。头一班交活，老师傅没急着走，在门口一直看到你把电源关了。'],
    ['unit',/./,'两本账为什么对不上','月末对账，领料单多出一页。科长要调走了，想看看谁能把这摊事接下来。',
      '去库房找底单，核一遍','科室负责人','你把两本账按日期摊开，查到夜里。原来同一批东西，入库那天记了一回，领走又记了一回。']
  ];
  function advancement(life,{dec,opt}){
    const job=life.job;
    if(!job||life.retired||life.employment?.search||life.age<22||busy(life)||recentFarmer(life)||
      life.flags.familyCrisisAge===life.age||life.choices.some(c=>c.age===life.age)||life.year===1977)return null;
    const next=job.nextOpportunity??job.sinceAge+4+Math.floor(draw(life,0x51604611)*3);
    if(life.age<next||job.promotions>=2||G.CNQueer.blocked(life))return null;
    const [field,,title,text,volunteer,role,result]=leads.find(([,match])=>match.test(job.title))||leads.at(-1);
    const id='eraLead_'+field;
    if(life.done[id]||role===job.title||job.promotions)return null;
    const nextTime=()=>{job.nextOpportunity=life.age+6;};
    return [dec(life,id,title,text,[
      opt(volunteer,'有机会做'+role+'，成功后收入涨 30%',()=>{
        nextTime();
        if(!life.r.chance(Math.min(.91,.34+life.stats.know*.004+life.stats.social*.004))){
          life.stats.know+=5;
          return '最后挑了一个做得比你久的人。你跟他忙了几天，回头把不懂的几处记了下来。';
        }
        G.CNCareer.promote(life,role);life.stats.social+=4;
        return result+'收入比原先多了 30%。';
      },2),
      opt('只管好手头的活','留在原岗位，健康 +2',()=>{
        nextTime();life.stats.health+=2;
        return '你把自己那份活干完，照旧回家吃晚饭。';
      })
    ])];
  }
  const oldJobs={
    college:[['生产计划员','机械厂'],['代课教师','学校'],['统计员','棉纺厂'],['编辑助理','出版社'],['技术员','电机厂']],
    skilled:[['车工','机械厂'],['电工','机修车间'],['出纳','百货公司'],['质检员','食品厂'],['制版员','印刷厂']],
    basic:[['售货员','百货商店'],['搬运工','运输站'],['服务员','饭馆'],['仓库保管员','粮站'],['炊事员','食堂']],
    local:[['供销社营业员','镇供销社'],['农机修理工','农机站'],['饲养员','养殖场'],['粮站保管员','乡粮站'],['果园帮工','附近果园']]
  };
  const marketJobs={
    college:[['生产计划员','机械厂'],['外贸业务员','外贸公司'],['商场会计','百货商场'],['报刊编辑','出版社'],['技术员','电机厂'],['电脑排版员','印刷厂']],
    skilled:[['样衣工','制衣厂'],['仪表维修工','电机厂'],['收银员','百货商场'],['检验员','食品厂'],['制版员','印刷厂'],['机修工','家电厂']],
    basic:[['营业员','百货商店'],['搬运工','批发市场'],['服务员','饭馆'],['理货员','副食品市场'],['后厨帮工','小吃店'],['缝纫工','制衣厂']],
    local:[['机修工','乡镇机械厂'],['售货员','镇上商店'],['饲养员','养殖场'],['粮库保管员','镇上粮库'],['营业员','农资门店'],['织布工','纺织厂']]
  };
  function jobFactor(offer,local){
    if(offer.required==='博士'||offer.required==='硕士')return 1.56;
    if(offer.matched)return local?1.24:1.43;
    const base=offer.kind==='college'?1.31:offer.kind==='skilled'?1.15:.99;
    const technical=/机修|电工|外贸|技术员|车工|制版|排版|维修/.test(offer.title);
    return base+(technical?.09:0)-(local?.05:0);
  }
  function adaptOffers(life,offers,market,references=[]) {
    if(life.year>=2018)return;
    const keep=offer=>references.some(ref=>ref.title===offer.title&&ref.source===offer.company)||offer.company?.startsWith('凭课程作品应聘');
    const known=new Set(offers.filter(keep).map(row=>row.title));
    const random=G.LifeEngine.R(life.seed^Math.imul(life.age+1,0x26837));
    for(const offer of offers){
      if(keep(offer))continue;
      const label=offer.title+offer.company;
      const late=/智能制造|算法标注|数据标注/.test(label)||life.year<2012&&/跨境|客户成功|新媒体|短视频|应用运营|民宿运营/.test(label)||
        life.year<2005&&/电商|网店|游戏运营|直播|自媒体/.test(label);
      if(life.year<2000||late){
        const pool=life.year<1990?oldJobs:marketJobs;
        const jobs=market.rural||market.town?pool.local:pool[offer.kind]||pool.basic;
        const internship=/实习/.test(offer.company);
        const field=(offer.matched||internship)&&!market.rural&&!market.town&&careers[life.flags.major];
        const [title,company]=field&&!known.has(field[0])?field:random.pick(jobs.filter(([title])=>!known.has(title)));
        offer.title=title;
        const source=internship?'凭实习证明应聘 · ':life.year<1993&&offer.kind==='college'?'学校介绍 · ':'';
        offer.company=source+company;
        offer.matched=!!field&&field[0]===title;
      }
      known.add(offer.title);
    }
  }

  const oldSchoolLabels={'985':'全国重点','211':'重点','一本':'本科一批','二本':'本科二批','三本':'普通本科'};
  const oldScenes=[
    ['周岁那天有人赶不回来。','周岁那天有人赶不回来。家里特意请人拍张照。洗出来才发现，大人都笑着看镜头，只有你扭头盯着院里的鸡。'],
    ['外地打来视频。','外地寄来一张照片。家里人指着照片教你喊人。你不肯开口，伸出手指头，摸了摸照片里那张脸。'],
    ['要查资料，家里的网有些慢。','老师留了道题，家里的书上找不到答案。村里的阅览室正好开着，你翻了一下午的书。'],
    ['换完手机电池，','手表慢了五分钟。你拿到店里，师傅一翻表带，认出去年换表带时自己刻的小字，说这回不收钱。'],
    ['清手机照片时，','翻相册时，一连好几页都是从前住的房子。你在照片背面写上了还记得的几户人家。'],
    ['你照着以前见过的做法做菜，出锅后拍张照片','你照着记忆炒了一盘菜，刚端上桌就有人问，怎么没放葱？'],
    ['车停好才发现手机没电了。','车停好了，找遍口袋也没零钱。看车的人在纸票上打了个勾，交代下回再一起付。']
  ];
  function wording(life,text) {
    if(life.year>=2018||typeof text!=='string')return text;
    if(life.year>=2012)return text.replaceAll('机械与智能制造','机械制造');
    const oldScene=oldScenes.find(([start])=>text.startsWith(start));
    if(oldScene)return oldScene[1];
    let line=text.replaceAll('机械与智能制造','机械制造').replaceAll('新闻与数字媒体','新闻与出版')
      .replaceAll('工科与计算机',life.year<1990?'电子工程':'计算机应用').replaceAll('交通与物流','交通运输')
      .replaceAll('软件测试实习','电子厂实习').replaceAll('电商运营实习','百货商店实习')
      .replaceAll('视频制作实习','报社实习').replaceAll('视频电话','电话')
      .replaceAll('外卖','送餐').replaceAll('骑手','送餐员').replaceAll('高铁','火车')
      .replaceAll('快递员','邮递员').replaceAll('快递点','邮局').replaceAll('快递','包裹')
      .replace('视频里，','你刚进门，').replace('手机里还留着','屋里还放着').replace('复诊的预约','复诊的挂号条')
      .replace('室友把手机往前翻，找到两笔差不多的转账','室友翻开账本，找到两笔差不多的水费')
      .replace('对照转账时间','对照交钱的日子').replace('结算截图','结算单')
      .replace('用旧手机找聊天记录','收拾抽屉').replace('顺手又发了一条，','打了个电话来，')
      .replace('同学群里，','吃完饭，').replace('贴了张两居室的照片','拿出一张两居室的照片')
      .replace('房东把新合同发到群里','房东送来了新合同').replace('在群里把费用各转了一半','各付了一半的钱')
      .replace('把下次见面的日子写进手机','把下次见面的日子记在本子上').replace('记进了手机','记在日历上')
      .replace('手机上还有一条没用上的车次提醒','桌上还搁着一张没用上的车票')
      .replace('群里有人发来一串笑脸','大家才坐下来吃午饭').replace('在群里转发了时间','把时间抄在纸上贴出来')
      .replace('在群里发第一条消息','开第一次碰头会').replace('在群里约个时间','约个时间')
      .replace('回一条消息','回封信').replace('回条消息','捎个口信')
      .replace('收到另一组发来的消息','听另一组的人说').replace('说，说明天','说，明天')
      .replace('你拍了张自己家开着灯的照片。过了一会儿，对方回了两个字，好着。','你在信里画了一盏灯。回信也是一盏灯，底下写了两个字，好着。')
      .replace('放学后给你发消息','放学后等你一起走')
      .replace('群里等了一会儿才有人回','等了一会儿才有人接话').replace('兼职群里刚好有人问','食堂刚好有人来问')
      .replace('试用群里都问','试用的人都问')
      .replace('发来一张招聘截图','带来一张招聘启事').replace('在朋友圈点个赞','打个电话')
      .replace('屏幕上显示了好几次“正在输入”，最后只发来一句','家里回了一封很短的信，只写了几个字')
      .replace('录取查询开始了。你从透明袋里抽出准考证，把号码照着输到查询页。','学校门口贴着录取名单。你取出准考证，一行一行找自己的考号。');
    if(life.year<2000){
      line=line.replace(/(^| · |填下了|你想报)(985|211|一本|二本|三本)(?=院校|层次| · )/g,
        (_,prefix,tier)=>prefix+oldSchoolLabels[tier]).replaceAll('高职','大专')
        .replaceAll('系统会接着查后面的志愿','还会按后面的志愿录取')
        .replace('打开了招聘网站','翻开了招工简章').replace('你打开账户','你翻了翻存折')
        .replace('电子稿','底稿')
        .replace('旧门禁停了','旧出入证作废了').replace('你在超市选了好一阵','你在菜场逛了好一阵')
        .replace('小区门口','院门口').replace('小区球场','院里的球场').replace('中介','房东的熟人')
        .replace('对方回了消息','对方捎来口信').replace('师弟发消息问','师弟碰见你，问')
        .replace('又得翻旧硬盘','又得翻老记录').replace('师兄回了消息','师兄回了信')
        .replace('查询页面已经开了。下班后，你输进名字和考号，看这次有没有录取。','下了班，你跑到学校门口看榜。红纸贴得高，挤到跟前才看清名字。')
        .replace('报名系统发来提醒，录用名单已经可以查了','招录单位贴出了名单')
        .replaceAll('手机','电话').replaceAll('电子邮件','信').replaceAll('邮件','信')
        .replaceAll('回消息','回信').replaceAll('发来消息','捎来口信').replaceAll('打视频','打电话');
    }
    if(life.year<1990){
      line=line.replace('发来一张','捎来一张').replace('夜宵店老板','食堂师傅').replace('回得晚的先留个电话','回得晚的先报个名字')
        .replace('电梯检修','楼梯修补')
        .replace('可以投简历','可以去登记招工').replace('和用人单位谈岗位','打听哪儿还能招工')
        .replace('带一份简历','带封介绍信').replace('这段时间先把简历发出去','接下来先去问问毕业分配的事')
        .replace('查看学校所在地的岗位','听听学校的分配安排');
      if(life.year<1980)line=line.replaceAll('老板','师傅').replace('门店','供销社');
    }
    return line;
  }
  function adapt(life,decision) {
    if(life.year>=2012)return true;
    const original=decision.presentation;
    const messages=original?.msgs||decision.letter?.msgs;
    if(life.year<1980&&/烧烤摊|模拟法庭/.test(decision.text+decision.title))return false;
    if(/^(lifeScene|lifeExtra|toddler|preschool|afterSchool|schoolLife|placeProject|youthProject|campusDorm|campus985_)/.test(decision.id)&&
      /手机|快递|线上|扫码|网店|直播|微信|外卖|宽带|触屏|软件|编程|导航|高铁|视频|拍过仪器|发来定位|宿舍群|自动续费|多开了几个线程/.test(decision.text+decision.title+decision.options.map(option=>option.label).join('')))return false;
    decision.title=wording(life,decision.title);
    decision.text=wording(life,decision.text);
    for(const option of decision.options){
      option.label=wording(life,option.label);
      option.hint=wording(life,option.hint);
    }
    if(messages){
      decision.presentation={...(original||{kind:'letter'}),from:original?.from||decision.letter?.from||'家里',
        msgs:messages.map(message=>wording(life,message))};
    }
    return true;
  }
  G.CNEras={ensure,valid,year,decisions,summary,rates,access,homeChange,salaryChange,familyBenchmark,householdCost,placement,advancement,referrals,adaptOffers,jobFactor,majors,wording,adapt};
})(typeof window!=='undefined'?window:globalThis);
