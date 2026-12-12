/* 大学假期、宿舍和异地关系。选择和后续跟着同一个人走。 */
(function(G){
  'use strict';
  const draw=(l,salt)=>G.CNQueer.draw(l.seed,salt);
  const money=n=>G.CNEngine.money(n);
  const inSchool=l=>['univ','college','grad'].includes(l.edu.stage)&&!l.job&&l.age<(l.flags.gradAge||22);
  const trips=[
    ['福建省','厦门','坐船去鼓浪屿',1400,'渡轮码头改了登船口'],
    ['山东省','青岛','去海边住几天',1300,'海边起了雾，栈桥临时封了一段'],
    ['云南省','大理','去洱海边骑车',1700,'借来的自行车在环湖路上掉了链条'],
    ['陕西省','西安','逛城墙和博物馆',1200,'你到了门口，发现预约的是明天'],
    ['四川省','成都','去成都找朋友吃饭',1200,'馆子坐满了，店员叫你去外面拼桌'],
    ['海南省','三亚','去海边待几天',2200,'同伴把两个人的返程日子订反了'],
    ['湖南省','长沙','坐高铁去长沙',1100,'手机快没电，回程票还在订单里'],
    ['黑龙江省','哈尔滨','去东北看雪',1800,'雪一下大，回城的末班车提前停了'],
    ['广东省','广州','去广州看展',1300,'展馆只留了一个寄存柜，你的行李塞不进去'],
    ['广西壮族自治区','桂林','去桂林坐竹筏',1300,'下游涨水，船工让大家先去村里等'],
    ['江苏省','苏州','去苏州住两晚',1000,'民宿窗外在修路，老板问你愿不愿意换房'],
    ['湖北省','武汉','去武汉逛两天',1000,'轮渡下来了，你才发现搭错了方向']
  ];
  const sharedDorm=[
    ['凌晨一点，室友还在打电话','室友家里人值夜班，刚到家，电话里还在说今天的事。你摸到手机看了一眼，离七点的实验课只剩六小时。',
      '请室友到楼道打完，白天再商量','先用耳塞，起床再和室友说',
      '室友拿着手机去了走廊。早饭后，你们约好以后过了十一点就在楼道打电话。','你戴上耳塞。早上出门前，你跟室友说昨晚听得清楚，对方才知道声音传了那么远。'],
    ['苹果箱里夹了张水费单','你帮室友从门卫室搬了一箱苹果回来。掀开上面那层，压着一张家里的水费单，室友拿起来看了半天。',
      '陪室友给家里打个电话','把箱子留下，让室友自己问',
      '原来爷爷拿了张旧单子垫苹果，水费早交过了。挂断电话后，室友切了个苹果分给你。','你把纸单递给室友。后来室友问过家里，是拿来垫苹果用的。'],
    ['空床周末要住人','四号床空了一个月，大家把冬天的被子都堆到了上面。宿管来贴新名牌，说转进来的同学周六就到。',
      '在群里约个时间，一起把床清空','先把自己的箱子搬下来',
      '你们腾了床位，又空出半层柜子。新室友拎着行李上来时，终于有地方先放包。','你把自己的箱子收回床下，给其他人留了条消息。周六前，空床慢慢清出来了。'],
    ['实验报告少一组数据','室友翻了半天实验报告，少了最后一组读数，明早就要交。你记得下课前顺手拍过仪器屏幕。',
      '把原图发过去，陪室友对一遍','发图，让室友自己补报告',
      '你们从手机照片里核对了时间和数值。室友发现表格还填错了一行，赶紧一起改了。','室友收到原图，照着补进表格。第二天交完报告，对方发来一句谢谢。'],
    ['洗完衣服，裤兜里只剩粉','你们凑了一筒衣服。刚从机器里拎出黑裤子，就掉出来一截泡软的粉笔，里面那几件也都沾白了。',
      '一起擦掉滚筒里的粉，再冲一遍衣服','先把自己的衣服拿去漂干净',
      '你擦滚筒，室友把衣服一件件浸进水盆。两个人在洗衣房忙了半小时，总算没糟蹋那几件衣服。','你拿着自己的衣服去漂。后来再遇到要合洗的衣服，室友会先检查口袋。'],
    ['两个人都忘了带门卡','早上跑完步回来，你顺手摸了摸口袋，两个人都没带门卡。屋里的人还在睡，发的消息也没回。',
      '一起去宿管室借卡','给屋里的人留消息，先去买早饭',
      '宿管核了你们的名字，把备用卡借了出来。进屋以后，你们把门卡挂到了各自的钥匙上。','你们到食堂坐了一会儿。等室友醒来回消息，两个人才拎着早饭上楼。']
  ];
  const earlierDorm=[
    ['饭票洗掉了半张','室友在水盆底下捞出一把湿纸。饭票上的蓝印还在，面额只剩半个数字。月底还有一星期。',
      '凑几张饭票，陪室友去伙房认票','先把湿票摊在窗台上晾干',
      '伙房师傅把票拼起来，认出是昨天发的那一批。室友把借你的票还回来，晚饭又多打了一个菜。','干透了，数字反倒清楚了。室友翻出个铁盒，从此饭票再也不放裤兜里。'],
    ['下铺的家信寄错了','两个人同名同姓，收发室把信送到了你们寝室。室友拆开读了半页，才发现写信的人连村名都不对。',
      '陪室友去隔壁系找人','帮室友把信重新封好，送回收发室',
      '找到人时，对方已经在等回信了。室友把信交还，提醒对方以后在名字后头多写个系名。','你贴了张小纸条，写明拆错了信。隔了两天，门缝底下塞进来一张致谢的字条。'],
    ['谁的脸盆扛得住热水','寝室里只剩一个暖水瓶，偏偏塞子掉进去了。水房快关门了，大伙儿翻箱倒柜找能装热水的东西。',
      '端上搪瓷盆，跟室友去打水','留下来想办法取瓶塞',
      '回来的路上，热水在盆里来回晃。走过三间寝室，沿途的人都替你们开了门。','你把一截细绳拴在筷子上，试了好几回，把塞子套了出来。'],
    ['灯绳还在晃','熄灯铃一响，寝室里就黑了。上铺还差两页笔记没抄完，摸黑问你这层楼哪边的灯亮得久。',
      '带上笔记，陪室友去楼梯口','把本子借出去，明早再一起对',
      '你们挨着墙坐下。抄到最后一行，身边已经坐了一排人，连楼梯转角都没空了。','早晨枕头边放着你的本子。室友抄完了，顺手把你漏记的公式补在旁边。'],
    ['有人要借半床棉被','同学从南边来，带的薄被盖到半夜就醒。清早起来，借了你的针线，想把两件旧棉袄缝在一块儿。',
      '陪同学去找多余的棉被','拿根粗针，教同学缝牢一点',
      '宿舍值班室压箱底还有一床被子。你们趁中午晒了晒，那晚同学一觉睡到早饭后。','同学照着你示范的针脚缝了两道边。第二天，把针线盒送回来，里面还多了两枚纽扣。']
  ];
  const oldClassmates={
    F:['女排比赛要开始了','楼下传来一阵欢呼，值班室把收音机放在了窗台上。室友说能听清解说的地方都站满了，想去找楼上的同学借一台。',
      '陪她去借，两个人一起听','留下来，明天再看报纸',
      '收音机借来了，声音时大时小。打到最后一个球，隔壁寝室的姑娘也都凑到你们床边。','第二天你刚翻开报纸，室友已经把整场球讲完了。'],
    M:['剃头推子卡住了','同寝的男生图省钱，合伙买了把推子。轮到第三个人，推子夹住一撮头发不肯松，理发的人也慌了。',
      '接过推子，陪他们想想办法','把镜子递过去，先劝他坐稳',
      '你请楼下的老师傅帮忙，才把推子取下来。室友的后脑勺缺了一小块，过了半个月就长齐了。','理发的人慢慢松了手，头发也跟着退了出来。后来谁再借推子，室友都先递一面镜子。']
  };
  const sexDorm={
    F:[
      ['家长把视频打到了你手机上','室友决定退一门课，家里不同意。她把手机调了静音，过了一会儿，你的屏幕上亮起她妈妈的名字。',
        '先问室友，要不要帮她回一句','说现在不方便，请家长晚点再打',
        '你发了条消息给室友。她说只要告诉妈妈自己安全，晚点会回电话。你照她说的回复了。','你没替人解释选课的事，只请她妈妈等一会儿。室友后来自己回了电话。'],
      ['室友回宿舍的车没赶上','室友下班跑到站牌前，末班车刚开走。她发来定位，问还剩多久锁门，打车能不能赶上。',
        '去宿舍门口等她，先跟宿管说一声','问她能不能拼车，确认到哪儿碰头',
        '宿管听清了情况，说留门等一会儿。过了十几分钟，她跑到门口，一边喘气一边向你道谢。','她在兼职群里约到同路的人。坐上车以后，她把预计到校的时间发给了你。']
    ],
    M:[
      ['球赛前，鞋穿到了别人脚上','宿舍群里贴了张球鞋的图，底下问谁拿错了。你这才想起，刚才去热身的室友穿的就是这双。',
        '打电话喊人回来换鞋','提醒拿错鞋的人自己回群里说',
        '他跑回来，把自己的鞋从另一只袋子里翻出来。两个人换回鞋，正好赶上热身。','室友在群里道了歉，跟鞋主人约在球场门口换回来。你没替人找借口。'],
      ['室友带同学来借宿','室友领人进门，还带着一个登机箱。他说高中同学只在这儿待一晚，想在宿舍借个地方睡。走廊里已经有人喊查寝。',
        '陪两个人去校门口问旅馆','和室友说宿舍住不了外人',
        '你陪着问了两家旅馆。找到一间有空房的，来借宿的人把行李直接拿了过去。','室友听完，带同学去找住处了。当天晚上，他回房后说下次会提前问大家。']
    ]
  };
  function charge(l,cost,key){
    l.savings-=cost;
    const f=l.finances;if(f?.year!==l.year)return;
    f[key]=(f[key]||0)+cost;f.expense+=cost;f.balance-=cost;
  }
  function holidayOption(l,opt){
    if(!inSchool(l)||l.edu.trip)return null;
    const {gap,available}=G.CNStudy.studentBudget(l);
    const places=trips.filter(([,city])=>city!==l.city&&city!==l.birthCity&&
      (l.year>=2012||!['长沙','大理','三亚','苏州','西安'].includes(city)));
    const [pref,city,activity,cost,detail]=places[Math.floor(draw(l,0x54524950)*places.length)];
    const personal=l.savings>=cost+gap;
    const sponsor=!personal&&gap===0&&available>=85000*(G.CNEras?.rates(l)?.wage??1)&&l.fam.estate.cash>=cost;
    if(!personal&&!sponsor)return null;
    return opt(activity,(sponsor?'家里出':'自付')+' '+money(cost)+'，学校和学籍照旧',()=>{
      if(sponsor)l.fam.estate.cash-=cost;
      else charge(l,cost,'vacationCost');
      const scene=Math.floor(draw(l,0x54524951)*12);
      l.edu.trip={pref,city,detail,age:l.age,scene:l.year<1990&&scene>=4&&scene<8?scene+4:scene};
      l.stats.happy+=4;
      return '你订好去'+city+'的票，打算开学前回来。';
    });
  }
  function vacation(l,{dec,opt}){
    const trip=l.edu.trip;
    if(!trip||l.done.campusTrip)return null;
    const {city,pref,scene,detail}=trip;
    const title=city+'假期',major=(G.CNEras?.majors(l)||G.CN_DATA.majors).find(m=>m.id===l.flags.major);
    if(scene<4&&!l.partner&&!l.spouse&&!l.romance?.candidate){
      const r=G.LifeEngine.R(l.seed^0x54524952),sex=G.CNQueer.partnerSex(l),D=G.CN_DATA;
      const name=r.pick(D.surnames)+r.pick(D.given[sex]);
      const place={pref,city,rural:false};
      const meeting=[
        ['开学后还能见吗？',name+'和你坐的是同一班晚点的车。那天等了半下午，后来你们又约着出去两次。返程当天，对方问：“开学以后隔得远了。咱俩还要不要继续约会？”'],
        ['走之前还有一句话',name+'是你到'+city+'那天拼桌认识的。吃过那顿，又单独约过两次。对方来车站送你，临进站问：“我挺喜欢你的。你回学校以后，我们还能试着交往吗？”'],
        ['楼下有人等着送你',name+'和你住同一家民宿。这几天，你们白天各忙各的，晚上总能在楼下聊上一会儿。今早对方下楼帮你提行李，问：“我还想见你。回学校以后，我们能不能再约一次？”'],
        ['下个月见，还是今天道别？',name+'拿着你落在店里的伞赶到车站。两个人之前聊过想再见面，还没定日子。对方把伞递给你：“我下月有空去你学校那边。你愿意跟我约会吗？”']
      ][scene];
      return [dec(l,'campusTrip',meeting[0],l.year<2012?meeting[1].replace('民宿','招待所'):meeting[1],[
        opt('试着异地交往','你回学校，对方留在'+city,()=>{
          G.CNSociety.beginRelationship(l,{name,sex,hometown:place,ageDiff:0,distance:{pref,city}});
          return '你们在车站道别。检票的时候，'+name+(l.year<2012?'隔着栏杆喊：“到了记得写信！”':'发来消息：“到了给我说一声。”');
        }),
        opt('留个联系方式，先做朋友','增加一位旅行认识的联系人',()=>{
          G.CNSociety.addContact(l,'vacation-friend','旅行认识的朋友',{name,sex});
          l.stats.social+=4;return '你说想先做朋友。你们互留了联系方式，约好到学校后报个平安。';
        },2),
        opt('就在这里道别','保持原来的生活安排',()=> '你陪对方走到路口。再往前，两个人就得坐相反方向的车。')
      ])];
    }
    if(scene>=4&&scene<8){
      const internship=major?.internship||'门店经营实习';
      const stipend=2200+Math.floor(draw(l,0x54524953)*5)*100;
      const opportunity=[
        ['招聘海报上的日期还没过','下雨回民宿，前台桌上压着一张招暑期实习生的纸。你按上面的号码问了一下，对方说还有名额，可以约明天聊。'],
        ['师兄的同事还没下班','你跟在'+city+'工作的师兄吃饭。结账前手机响了，他问了两句才挂：“我们组少了个实习生。你要是还能留几周，我把联系方式给你。”'],
        ['参观结束，有人问你读什么','参观结束，一起看作品的人顺手翻了你带的作业。对方问那个部分是不是你做的，接着说，他们组正缺个暑假肯来几周的人。'],
        ['吃饭拼到同一个专业的人','拼桌的时候，对面的人听说你在学这门课，拿手机翻出他们单位下周要做的活：“有一块正好用得上，你有空的话，可以来做几周。”']
      ][scene-4];
      const description=l.year<2012?opportunity[1].replace('民宿','招待所').replace('结账前手机响了，他问了两句才挂','结账前，他忽然想起一件事')
        .replace('拿手机翻出','从包里掏出'):opportunity[1];
      return [dec(l,'campusTrip',opportunity[0],description,[
        opt('改签，在当地做'+internship,'报酬 '+money(stipend)+'，毕业后可用实习证明',()=>{
          if(!l.flags.internship?.strong)l.flags.internship={age:l.age,pref,city,title:internship,field:major?.id||'general',travel:true};
          l.savings+=stipend;
          if(l.finances?.year===l.year){l.finances.internshipPay=(l.finances.internshipPay||0)+stipend;l.finances.balance+=stipend;}
          l.stats.know+=6;
          return '你改了返程，把'+internship+'做完。最后一天，带教在实习证明上留了电话。';
        },2),
        opt('按原计划返校，婉拒实习','保留返校行程',()=> '你跟招聘方说开学前还有安排，赶不上这次实习。挂断电话后，你照原来的时间去了车站。')
      ])];
    }
    const alternate=[
      ['去旁边看看','路边摊上有人在收地方戏的磁带。你认出一盒词，帮摊主把歌名补全了。'],
      ['搭车去另一头','同行的人记得有条旧路。走到头，你们找着一家只开到下午的面馆。'],
      ['先把路走明白','你问清下一班车的时间，顺手也给滞留的一家人画了张路线。'],
      ['换一段行程','老板领你去了另一个路口。你在那里吃到了计划上没有的第一顿饭。']
    ][scene%4];
    return [dec(l,'campusTrip',title+'临时改了行程',detail+'。下一站去不成了。天还没黑，附近也有地方能去。',[
      opt(alternate[0],'知识 +4',()=>{l.stats.know+=4;return alternate[1];},2),
      opt('回住处，明早再出门','心情 +3',()=>{l.stats.happy+=3;return '你没再赶路。买点吃的回去，倒头睡到第二天。';})
    ])];
  }
  function roommate(l,{dec,opt}){
    if(!inSchool(l)||l.edu.campus?.lodging!=='dorm')return null;
    const start=l.edu.funding?.startAge??18;
    const dormYear=Math.min(start+(draw(l,0x444f5259)<.7?2:3),(l.flags.gradAge||22)-1);
    const key='campusDorm',c=l.choices.find(x=>x.id===key);
    const contact=l.friends.find(x=>x.id==='campus-roommate');
    if(!c&&!l.done[key]){
      if(l.age<Math.max(start+2,dormYear))return null;
      const pool=l.year<2012?[...earlierDorm,oldClassmates[l.sex]]:[...sharedDorm,...sexDorm[l.sex]];
      const x=pool[Math.floor(draw(l,0x444f524d)*pool.length)];
      return [dec(l,key,x[0],x[1],[
        opt(x[2],'和室友更熟，社交 +5',()=>{
          G.CNSociety.addContact(l,'campus-roommate','大学室友',{sex:l.sex});
          l.stats.social+=5;
          return x[4];
        },2),
        opt(x[3],'先照顾自己的安排',()=>{l.stats.happy+=2;return x[5];})
      ])];
    }
    if(l.year>=1990&&!l.done.campusDormLater&&contact?.alive&&c&&l.age>=c.age+1&&G.CNEngine.sameHome(l)===false&&draw(l,0x444f524e)<.65){
      return [dec(l,'campusDormLater','室友问你要不要看看单位的招聘',contact.name+'发来一张招聘截图：“我实习这组下个月招应届生。你要是还想留在这儿，我先帮你问问。”',[
        opt('约个时间去看看','这座城求职时可看室友推荐的岗位',()=>{
          l.flags.dormReferral={pref:l.pref,city:l.city,age:l.age};contact.lastContactAge=l.age;
          return '你和'+contact.name+'约了下周。岗位还空着，对方叫你带一份简历。';
        },2),
        opt('回条消息，先准备自己的毕业安排','保持现有求学计划',()=> '你说了声谢谢，继续准备手头的课。')
      ])];
    }
    return null;
  }
  function distance(l,{dec,opt}){
    const p=l.partner,d=p?.distance;
    if(!d||d.reviewAge===l.age||l.age<=p.sinceAge)return null;
    const fresh=d.reviewAge==null,same=l.pref===d.pref&&l.city===d.city;
    if(!fresh&&!same&&(inSchool(l)||l.age<d.reviewAge+2))return null;
    const id='distance_'+p.sinceAge+(fresh?'':'_'+l.age);
    if(l.done[id])return null;
    const fare=l.pref===d.pref?450:900;
    const options=[];
    if(same)options.push(opt('约在周末见面，结束异地','这段关系转为同城',()=>{
      delete p.distance;return '这回见面用不着看车次。你们约在下班后一起吃饭。';
    },3));
    else {
      if(l.savings>=fare)options.push(opt('买票去看对方','往返 '+money(fare)+'，继续异地',()=>{
        charge(l,fare,'vacationCost');d.reviewAge=l.age;d.visitAge=l.age;l.stats.happy+=4;
        return '车是周五晚上的。'+p.name+'问要不要留晚饭，你说留一碗就够。';
      },2));
      if(!fresh&&!inSchool(l)){
        const target={pref:d.pref,city:d.city,rural:false};
        const cost=G.CNEconomy.moveCost(l,target);
        if(l.savings>=cost)options.push(opt('搬去'+d.city+'和对方同城',
          '安置费 '+money(cost)+(l.job?'，要在当地重新找工作':''),()=>{
            G.CNCareer.relocate(l,d.pref,d.city,false);charge(l,cost,'vacationCost');
            delete p.distance;return '你约好搬家的那天到站。出站时，'+p.name+'来接你。';
          }));
      }
      if(!inSchool(l)&&!fresh)options.push(opt('问对方愿不愿意到你这座城','一起约定同城，保留现居地',()=>{
        delete p.distance;return p.name+'先把这边能投的工作问了一圈。春天来时，对方带了两个箱子。';
      }));
    }
    options.push(opt(l.year<1990?'记下地址，约好写信':'先约好哪天打电话','保持异地，各自完成现有安排',()=>{
      d.reviewAge=l.age;return l.year<1990?'你把寄信的地址抄了两遍。一张放在抽屉里，一张塞进随身的本子。':'你们把下次联系约在周日晚上。这一周谁也不用临时空等。';
    },2),opt('说清楚，结束这段交往','结束关系',()=>{
      G.CNSociety.rememberEx(l,p);l.partner=null;l.flags.familyCrisisAge=l.age;l.stats.happy-=4;
      return l.year<1990?'来回写了好几封，最后一封里，你把没用上的车票也放了进去。':'你们在电话里分开。第二天醒来，手机上还有一条没用上的车次提醒。';
    }));
    return [dec(l,id,'下一次见面什么时候',p.name+'在'+d.city+'。两个人翻着日历算下一次见面的日子：你有空的时候，对方得上课或上班。再往后看，就得等好几周。',options)];
  }
  function referral(l){
    const f=l.flags.dormReferral;
    if(f&&f.pref===l.pref&&f.city===(l.flags.campusJobCity||l.city)&&l.age-f.age<=6&&l.friends.some(x=>x.id==='campus-roommate'&&x.alive))return '大学室友推荐的本地岗位';
    return '';
  }
  G.CNCampusStories={holidayOption,decisions:(l,kit)=>vacation(l,kit)||distance(l,kit)||roommate(l,kit),referral};
})(typeof window==='undefined'?globalThis:window);
