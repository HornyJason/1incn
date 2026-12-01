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
    ['凌晨一点，室友还在打电话','室友在给刚下夜班的家人打电话。你今早七点有实验课，对床的人也醒了两次。',
      '请室友到楼道打完，白天再商量','先用耳塞，起床再和室友说',
      '室友拿着手机去了走廊。早饭后，你们约好以后过了十一点就在楼道打电话。','你戴上耳塞。早上出门前，你跟室友说昨晚听得清楚，对方才知道声音传了那么远。'],
    ['苹果箱里夹了张水费单','宿管说有个大箱子，让你替室友带上去。室友拆开箱子，苹果上夹着一张外地的水费单，家里也没留下话。',
      '陪室友给家里打个电话','把箱子留下，让室友自己问',
      '原来爷爷拿了张旧单子垫苹果，水费早交过了。挂断电话后，室友切了个苹果分给你。','你把纸单递给室友。后来室友问过家里，是拿来垫苹果用的。'],
    ['空床周末要住人','四号床的室友转专业搬走了。宿管说周六有人搬来，另外三个人的收纳箱还堆在那张空床上。',
      '在群里约个时间，一起把床清空','先把自己的箱子搬下来',
      '你们腾了床位，又空出半层柜子。新室友拎着行李上来时，终于有地方先放包。','你把自己的箱子收回床下，给其他人留了条消息。周六前，空床慢慢清出来了。'],
    ['实验报告少一组数据','室友电脑坏了，明早要交的报告丢了最后一组记录。实验结束时，只有你拍过仪器上的数。',
      '把原图发过去，陪室友对一遍','发图，让室友自己补报告',
      '你们从手机照片里核对了时间和数值。室友发现表格还填错了一行，赶紧一起改了。','室友收到原图，照着补进表格。第二天交完报告，对方发来一句谢谢。'],
    ['洗完衣服，裤兜里只剩粉','室友下课顺手把一截粉笔揣进裤兜。洗衣机一开，你们的深色衣服全粘上了白粉。',
      '一起擦掉滚筒里的粉，再冲一遍衣服','先把自己的衣服拿去漂干净',
      '你擦滚筒，室友把衣服一件件浸进水盆。两个人在洗衣房忙了半小时，总算没糟蹋那几件衣服。','你拿着自己的衣服去漂。后来再遇到要合洗的衣服，室友会先检查口袋。'],
    ['两个人都忘了带门卡','你和室友跑完步回宿舍，谁都没带门卡。屋里的人开着免打扰，你们又不想拍门。',
      '一起去宿管室借卡','给屋里的人留消息，先去买早饭',
      '宿管核了你们的名字，把备用卡借了出来。进屋以后，你们把门卡挂到了各自的钥匙上。','你们到食堂坐了一会儿。等室友醒来回消息，两个人才拎着早饭上楼。']
  ];
  const sexDorm={
    F:[
      ['家长把视频打到了你手机上','室友和家里为选课吵了一架，今天没接视频。她妈妈把电话打到了你那里，问她在不在。',
        '先问室友，要不要帮她回一句','说现在不方便，请家长晚点再打',
        '你发了条消息给室友。她说只要告诉妈妈自己安全，晚点会回电话。你照她说的回复了。','你没替人解释选课的事，只请她妈妈等一会儿。室友后来自己回了电话。'],
      ['室友回宿舍的车没赶上','室友在校外做兼职，收工的时候已经没公交了。她还在站牌旁，离宿舍锁门只剩半小时。',
        '去宿舍门口等她，先跟宿管说一声','问她能不能拼车，确认到哪儿碰头',
        '宿管听清了情况，说留门等一会儿。过了十几分钟，她跑到门口，一边喘气一边向你道谢。','她在兼职群里约到同路的人。坐上车以后，她把预计到校的时间发给了你。']
    ],
    M:[
      ['球赛前，鞋穿到了别人脚上','室友穿了一双放在门口的篮球鞋去球场。半小时后就是比赛，鞋的主人在宿舍群问有没有人拿错。',
        '打电话喊人回来换鞋','提醒拿错鞋的人自己回群里说',
        '他跑回来，把自己的鞋从另一只袋子里翻出来。两个人换回鞋，正好赶上热身。','室友在群里道了歉，跟鞋主人约在球场门口换回来。你没替人找借口。'],
      ['室友带同学来借宿','室友领着来这座城玩两天的高中同学回来，说能不能借住今晚。再过一会儿，宿管要清点宿舍人数。',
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
    const places=trips.filter(([,city])=>city!==l.city&&city!==l.birthCity);
    const [pref,city,activity,cost,detail]=places[Math.floor(draw(l,0x54524950)*places.length)];
    const personal=l.savings>=cost+gap;
    const sponsor=!personal&&gap===0&&available>=85000&&l.fam.estate.cash>=cost;
    if(!personal&&!sponsor)return null;
    return opt(activity,(sponsor?'家里出':'自付')+' '+money(cost)+'，学校和学籍照旧',()=>{
      if(sponsor)l.fam.estate.cash-=cost;
      else charge(l,cost,'vacationCost');
      l.edu.trip={pref,city,detail,age:l.age,scene:Math.floor(draw(l,0x54524951)*12)};
      l.stats.happy+=4;
      return '你订好去'+city+'的票，打算开学前回来。';
    });
  }
  function vacation(l,{dec,opt}){
    const trip=l.edu.trip;
    if(!trip||l.done.campusTrip)return null;
    const {city,pref,scene,detail}=trip;
    const title=city+'假期',major=G.CN_DATA.majors.find(m=>m.id===l.flags.major);
    if(scene<4&&!l.partner&&!l.spouse&&!l.romance?.candidate){
      const r=G.LifeEngine.R(l.seed^0x54524952),sex=G.CNQueer.partnerSex(l),D=G.CN_DATA;
      const name=r.pick(D.surnames)+r.pick(D.given[sex]);
      const place={pref,city,rural:false};
      const meeting=[
        ['开学后还能见吗？',name+'也在旅行。你们上次在车站一起等了半天，后来又约着逛了两回。临走前，'+name+'说：“我有点舍不得你。开学以后见面不容易，你还愿意跟我约会吗？”'],
        ['走之前还有一句话',name+'是你到'+city+'那天拼桌认识的。后来几天，对方又约你吃过饭。你们在车站碰面，把合照发给对方。送你进站前，'+name+'问：“我挺喜欢你的。你回学校以后，我们还能试着交往吗？”'],
        ['楼下有人等着送你',name+'和你住同一家民宿。前几天你们一起逛了一段，后来每天回来都会在楼下聊会儿。今早你要赶车，'+name+'特地下来送你，说：“我想再见你。隔着两个城市，你愿意试试吗？”'],
        ['下个月见，还是今天道别？',name+'把你落在店里的伞送到车站。前两天你们还在聊下次见面要去哪里。离检票还有一会儿，'+name+'问：“我下个月能去你学校那边。你想不想把那次算作约会？”']
      ][scene];
      return [dec(l,'campusTrip',meeting[0],meeting[1],[
        opt('试着异地交往','你回学校，对方留在'+city,()=>{
          G.CNSociety.beginRelationship(l,{name,sex,hometown:place,ageDiff:0,distance:{pref,city}});
          return '你们在车站道别。检票的时候，'+name+'发来消息：“到了给我说一声。”';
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
        ['招聘海报上的日期还没过','回民宿等雨停时，你看见桌上有一张暑期实习海报。你打过去问了，负责招聘的人说可以先聊聊工作内容。'],
        ['师兄的同事还没下班','你在'+city+'见了同专业的师兄。要走时，他接到单位电话，说暑期生临时少了一个。'],
        ['参观结束，有人问你读什么','前面的人都去领纪念品了。讲解员看过你带的作品，问你愿不愿留几周跟着他们做。'],
        ['吃饭拼到同一个专业的人','对面的人问你学的什么。一聊才知道，你手上这门课，和他们单位下周要做的事有关。']
      ][scene-4];
      return [dec(l,'campusTrip',opportunity[0],opportunity[1],[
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
    return [dec(l,'campusTrip',title+'临时改了行程',detail+'。离回住处还早，你是继续赶原来的行程，还是绕去看看？',[
      opt(alternate[0],'知识 +4',()=>{l.stats.know+=4;return alternate[1];},2),
      opt('回住处，明早再出门','心情 +3',()=>{l.stats.happy+=3;return '你没再赶路。买点吃的回去，倒头睡到第二天。';})
    ])];
  }
  function roommate(l,{dec,opt}){
    if(!inSchool(l)||!l.edu.campus||l.edu.campus.lodging!=='dorm'||l.age<=(l.edu.funding?.startAge??18))return null;
    const key='campusDorm',c=l.choices.find(x=>x.id===key);
    let contact=l.friends.find(x=>x.id==='campus-roommate');
    if(!c&&!l.done[key]){
      const pool=[...sharedDorm,...sexDorm[l.sex]],x=pool[Math.floor(draw(l,0x444f524d)*pool.length)];
      return [dec(l,key,x[0],x[1],[
        opt(x[2],'认识一个室友，以后还有交集',()=>{
          contact=G.CNSociety.addContact(l,'campus-roommate','大学室友',{sex:l.sex});
          l.stats.social+=5;
          return x[4]+(contact?' 你也记住了这位室友的名字，'+contact.name+'。':'');
        },2),
        opt(x[3],'先照顾自己的安排',()=>{l.stats.happy+=2;return x[5];})
      ])];
    }
    if(!l.done.campusDormLater&&contact?.alive&&c&&l.age>=c.age+2&&G.CNEngine.sameHome(l)===false&&draw(l,0x444f524e)<.65){
      return [dec(l,'campusDormLater','室友问你要不要看看单位的招聘',contact.name+'在校外实习。带教说组里准备招新人，欢迎应届生。'+contact.name+'知道你在看本地的工作，问能不能把招聘要求发给你。',[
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
    options.push(opt('先约好哪天打电话','保持异地，各自完成现有安排',()=>{
      d.reviewAge=l.age;return '你们把下次联系约在周日晚上。这一周谁也不用临时空等。';
    },2),opt('说清楚，结束这段交往','结束关系',()=>{
      G.CNSociety.rememberEx(l,p);l.partner=null;l.flags.familyCrisisAge=l.age;l.stats.happy-=4;
      return '你们在电话里分开。第二天醒来，手机上还有一条没用上的车次提醒。';
    }));
    return [dec(l,id,'下一次见面什么时候',p.name+'还在'+d.city+'。上一回通话，快到挂断了你们才开始算各自的空闲。',options)];
  }
  function referral(l){
    const f=l.flags.dormReferral;
    if(f&&f.pref===l.pref&&f.city===(l.flags.campusJobCity||l.city)&&l.age-f.age<=6&&l.friends.some(x=>x.id==='campus-roommate'&&x.alive))return '大学室友推荐的本地岗位';
    return '';
  }
  G.CNCampusStories={holidayOption,decisions:(l,kit)=>vacation(l,kit)||distance(l,kit)||roommate(l,kit),referral};
})(typeof window==='undefined'?globalThis:window);
