/* 放学后的各地生活。每局抽一条，做完的东西可能在成年后派上用场。 */
(function(G){
  const draw=(l,key)=>G.CNQueer.draw(l.seed,key);
  const stories={
    town:[
      ['minibus','末班小巴上留了一个座','几个同学放学要回村。车站把末班车提前了半小时，纸上的时刻表还没换。',
        ['问司机哪几天会改点，给同学抄一份','know','你跟着司机到发车点核对。第二天，几个要回村的同学照着你抄的时间下楼，没再跑空。','交通与物流'],
        ['先站在校门口等人，一起赶这班车','social','你把还在值日的同学喊下来。以后只要晚自习提前放，你们就在楼梯口互相等一下。'],
        ['镇上的客运点请你做一张过年班次表。平时只开一路，过年临时加车，问路的人一天能来几十趟。',
          '把加车时间和回程的位置画在一起','你把村名按方向分了三列。除夕前，窗口把这张表贴在了最显眼的位置。','客运站调度助理','transport']],
      ['photo','照相馆多洗了一张','办学生证要交寸照。照相馆留了一张没裁开的合影，窗台上还有一叠没人来拿的照片。',
        ['学着看底片编号，找出照片是哪一家的','know','你从纸袋上的日期倒着翻，找到了唯一一张拍于集日的照片。老板请你把它单独夹起来。','摄影'],
        ['陪老板打电话，问还有谁要来取','social','你报了日期和衣服颜色。第二天，有人骑车过来，从剩下的照片里一眼认出了自家孩子。'],
        ['镇上初中要留一份毕业合影，照相馆在找能帮忙拍照、核对姓名的人。',
          '请各班先自己核对一遍照片','你留了两版照片，也让漏拍的同学单独补了一张。交稿时，老师把你的联系方式留下了。','门店摄影助理','media']],
      ['counter','五金店的两卷线长得一样','家人请你去镇街买一截线。店主拿出两卷来，问你是晾衣服用，还是要从窗户外头拉过去。',
        ['请店主指一下两卷线有什么不同','know','你摸了摸外皮，又问了怎么标长度。下次替家里跑腿，你能把需要的规格先说清。','小制作'],
        ['回去问清楚用途，再来拿','social','你跑了两趟。后来店主认识了你，再遇到说不清的东西，就让你把旧零件直接带来。']]
    ],
    rural:[
      ['flood','涨水以后，哪条田埂还能走','下午雨停了，从学校回村的近路被水漫过。几个同学隔着沟喊你，问从哪边绕。',
        ['沿干路走到高处，记住三个能认出来的路口','know','你拿小卖部、机井房和一棵歪柳树做记号。雨后再走，同伴用这三个地方就找对了路。','水路绘图'],
        ['先陪走得最慢的同学绕出去','social','你们把书包举过浅水。快到村口时，才看见对方家里人已经出来等了。'],
        ['村里要给常被淹的路段做指路牌，问你还记不记得以前绕过的那条高路。',
          '走一遍，把需要拐弯的地方标给施工的人','你在有两条岔路的地方改了箭头。下次雨后，来接学生的小车沿着新牌子开了进去。','乡镇测量助理','civil']],
      ['seeds','谁家玉米让鸟啄过','粮食晒在院里。你看见家人收了一把小粒的玉米，说挑出来的还能留到明年。',
        ['问清哪些要留种，拿张纸把它们分开记','know','你把留种那一小袋写了日期。今年和去年的袋子终于能一眼分开。','种子观察'],
        ['帮邻居把晒在外面的也收进来','social','风一起来，对门就喊你一起拿簸箕。晚上你回去时，家里已经多了一碗刚煮好的花生。']],
      ['shop','有人赊了盐，账上没写人名','村里小店让你替看半小时。门槛上坐着的邻居拿了袋盐，说等他家里人过来再一块结。',
        ['记下拿了什么，等老板回来核对','know','老板拿回本子后把这一笔读给你听。后来你认得了这种只写日期、不把人名挂在外面的账。','记账'],
        ['问邻居什么时候回来，顺手把东西给人留好','social','你把盐和后来买的酱油放进同一个袋子。对方来结账时，记住了你认得他家的东西。']]
    ],
    city:[
      ['print','两页节目单印反了','学校汇演前，打印店装订好一摞节目单。你翻到背面才发现，舞蹈队的节目顺序被排到了散场以后。',
        ['重排顺序，先打一份样张','know','你把容易看反的两面折出来，重新对了一次。总算赶在第一批观众进场前拿到了节目单。','版面设计'],
        ['去后台把换过顺序的节目逐个通知','social','有人已经换好了衣服，你又陪她去问负责候场的人。散场后，那组同学帮你把没发完的节目单收了起来。'],
        ['附近的印务店临时缺人，有位老师还留着你当年改过的节目单。',
          '接两天校对和排版的活','你先打一份样张再批量出纸。老板结钱时，顺便问你下次有没有空接画册。','图文店排版员','design']],
      ['court','球场上还差一队','小区球场只有半片亮着灯。几拨人都想用，原先说好一队十分钟，场上那队已经打了二十分钟。',
        ['给每队写个上场顺序，按球权轮换','know','你把后来到的人加进去。最先嫌麻烦的那队打完，最后还是过来问自己下一轮几点。','赛事组织'],
        ['喊上落单的人凑一队，去空的半边打','social','那边光暗一点，你们把包放在篮下当发球线。后来亮着灯那边也有两个人换过来。']],
      ['library','闭馆前最后一张借书单','借书台旁有个同学抽不出手，卡和书散了一地。广播已经响了，管理员在一张张翻今天的登记纸。',
        ['先捡书，按借书单把书分好','know','书堆里混了一本要归架的。你找到相同的编号，赶在关灯前替同学办好了手续。','阅读'],
        ['陪同学把摔坏的书袋重新绑好','social','管理员拿出来一段棉线。你们把书袋提绳打了个结，一路拎到公交站才松手。']]
    ]
  };
  const all=Object.values(stories).flat();
  function decisions(l,{dec,opt}){
    const starting=l.choices.find(c=>c.id.startsWith('afterSchool_'));
    if(!starting&&!l.done.workshopDoor&&l.age>=13&&l.age<=16){
      if(l.flags.workshopOpening&&l.rural)return null;
      if(!l.flags.afterSchoolOpening&&draw(l,0x594f5554)>=(l.town ? .88 : .61))return null;
      const due=l.flags.afterSchoolOpening?14:draw(l,0x594f5555)<.35?13:14;
      if(l.age<due)return null;
      const local=stories[l.town?'town':l.rural?'rural':'city'];
      const [key,title,text,study,together]=local[Math.floor(draw(l,0x594f5556)*local.length)];
      return [dec(l,'afterSchool_'+key,title,text,[
        opt(study[0],'知识 +5，留下兴趣「'+study[3]+'」',()=>{
          l.stats.know+=5;
          if(!l.hobbies.includes(study[3]))l.hobbies.push(study[3]);
          return study[2];
        },2),
        opt(together[0],'社交 +5',()=>{l.stats.social+=5;return together[2];},2)
      ])];
    }
    if(!starting||starting.option!==0||l.done.afterSchoolReturn||l.age<21||l.age>26)return null;
    const follow=all.find(scene=>'afterSchool_'+scene[0]===starting.id)?.[5];
    const townStory=stories.town.some(scene=>'afterSchool_'+scene[0]===starting.id);
    const ruralStory=stories.rural.some(scene=>'afterSchool_'+scene[0]===starting.id);
    if(!follow||!G.CNEngine.sameHome(l)||townStory!==!!l.town||ruralStory!==!!l.rural)return null;
    const [text,label,result,title,field]=follow,pay=480;
    return [dec(l,'afterSchoolReturn','以前做的东西，又用上了',text,[
      opt(label,'工钱 480 元，留下本地求职作品，知识 +4',()=>{
        l.stats.know+=4;l.savings+=pay;
        const f=l.finances;if(f?.year===l.year){f.sideJobs=(f.sideJobs||0)+pay;f.balance+=pay;}
        l.flags.projectExperience={...G.CNEconomy.address(l),age:l.age,title,field,village:!!l.rural};
        return result+'这次做完，你收到 480 元。';
      },2),
      opt('手上有安排，这次先不接','留出周末，心情 +3',()=>{l.stats.happy+=3;return '你提前回了话，免得对方留着位置等你。';})
    ])];
  }
  const townLife={
    baby:['家人推着你去镇街买豆腐，回家时车兜里多了一把别人送的小葱。','傍晚县里的末班车进站。听到喇叭声，你先往门口爬了几步。'],
    child:['放学以后，快递点还开着。柜台阿姨知道你家是哪栋，先让你把书包放一边。','下雨放学，你和同学在文具店外面等。店主拉长了门口的遮雨篷，街上刚好容得下两排人。'],
    teen:['同学家住后头村里，周末要等赶集车才出来。你们把排练约到集日，散场还能一起吃面。','夜里穿过镇街时，最晚亮着的是药房和小超市。你特意绕了两步，走有灯的那边。'],
    young:['镇里加工厂交班时，卖盒饭的摊子要排一会儿。早点来的邻居替你留了一份。','你等县里的车回来。司机一开口就问你家附近那段路修好没有。'],
    adult:['县里下来做流动体检，在镇广场停两天。你给住在老街的人发了消息，请他们带上上次的报告。','镇街新画了一排停车线。逢集那天，你第一次能领着孩子从中间走过去。'],
    old:['你在卫生院取完常用的药，顺路在镇街坐了一会儿。对面摆摊的人已经会替你留把矮凳。','县城往回的车改了发车点。年轻邻居把接你的地方拍了张照片，开车前还打电话确认你看得清。']
  };
  G.CNYouthStories={decisions,townLife};
})(typeof window!=='undefined'?window:globalThis);
