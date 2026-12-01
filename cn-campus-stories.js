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
    ['凌晨一点还在响','室友开着麦和家里说话。你七点要做实验，另一个室友已经把枕头翻了三回。','约好十一点以后去走廊打电话','先戴耳塞，等天亮再说'],
    ['床底下一袋送错的苹果','你签了一个大箱子。寄件人是室友的爷爷，箱子里除了苹果，还有一张欠费的水单。','陪室友打电话问问家里','把箱子放在床边，让室友自己拆'],
    ['空床要住新人','四号床的室友转专业了。宿管说周末有人搬来，剩下三个人还拿空床堆着箱子。','清出床位，给新室友留一份宿舍钥匙','先把自己的东西收走'],
    ['少了一页实验报告','电脑坏了。室友要交的几页实验记录，只有你手机上拍过最后一组数据。','把原图发过去，一起核对','把原图发过去，让对方自己补'],
    ['洗衣机旁的半盒粉笔','室友把班里借的粉笔落在裤兜。洗完打开机器，你们几件衣服都沾了粉。','一起把机器擦干净，约好分开洗','先拿自己的衣服去漂'],
    ['门卡挂在校外的车上','两个人都忘了带门卡。寝室里还有人在睡，隔壁同学说可以先去她们屋坐。','借个插座等室友醒','去宿管室登记补卡']
  ];
  const sexDorm={
    F:[
      ['晾衣杆上多了一块床帘','室友的家人常查岗打视频，她拉上帘子才肯接。今天对方打到你手机上，问她在不在。','先发消息问她要不要接','说自己在外头，让家里稍后再打'],
      ['晚班公交过站了','室友在校外做兼职，回来的末班车没等到。她说要步行回来，宿舍十点半锁门。','到门口等她，一起跟阿姨说','帮她问清还有哪趟车']
    ],
    M:[
      ['被借走的篮球鞋','室友脚上那双鞋是另一个人的。球赛还有半小时，对方在群里问是不是谁拿错了。','喊人下来，当面换回来','让借鞋的人自己解释'],
      ['上铺拎回一床被子','室友把临时回校的高中同学领到楼下，说能不能在宿舍借住一晚。宿管刚挨个门通知晚上查寝。','和室友去问校门口的旅馆','说清宿舍规矩，让他自己安排']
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
      return '你订了去'+city+'的票。下车以后，才打开朋友发来的路线。';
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
        ['回程前，'+name+'问了句',detail+'。'+name+'帮你问到了下一班车。后来你们在'+city+'见了几次，最后一顿饭，对方问：“开学了，还会联系吗？”'],
        ['合照多洗了一张',name+'住在'+city+'，带你去了两家本地人常去的馆子。走之前，对方把合照塞进你手里：“你那边周末忙吗？”'],
        ['坐早班车的人没走',name+'也来过这家店几次。你的票是第二天一早，对方说想来送你。两个人都在手机上查了去对方学校的车。'],
        ['你还有三个小时才检票',name+'把借给你的伞送到车站。你们坐下来吃面。快吃完时，对方问：“我下个月去你那儿，你能来接我吗？”']
      ][scene];
      return [dec(l,'campusTrip',meeting[0],meeting[1],[
        opt('试着异地交往','你回学校，对方留在'+city,()=>{
          G.CNSociety.beginRelationship(l,{name,sex,hometown:place,ageDiff:0,distance:{pref,city}});
          return '你们在车站道别。检票的时候，'+name+'发来消息：“到了给我说一声。”';
        }),
        opt('留个联系方式，先做朋友','增加一位旅行认识的联系人',()=>{
          G.CNSociety.addContact(l,'vacation-friend','旅行认识的朋友',{name,sex});
          l.stats.social+=4;return '你们加了联系方式。你在车上收到了对方发来的合照。';
        },2),
        opt('吃完这顿饭就道别','保持原来的生活安排',()=> '你陪对方走到路口。再往前，两个人就得坐相反方向的车。')
      ])];
    }
    if(scene>=4&&scene<8){
      const internship=major?.internship||'门店经营实习';
      const stipend=2200+Math.floor(draw(l,0x54524953)*5)*100;
      const opportunity=[
        ['民宿桌上有张招聘单','你问民宿老板海报上那个号码还能不能打。老板说是隔壁单位的，这周正好缺个实习生。'],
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
        opt('留个电话，照原计划返校','暂不接受这次实习',()=> '你记下联系人，照常坐车回学校。下次来这座城，手机里已经有一个能问路的人。')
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
    if(!inSchool(l)||!l.edu.campus||l.edu.campus.lodging!=='dorm')return null;
    const key='campusDorm',c=l.choices.find(x=>x.id===key);
    let contact=l.friends.find(x=>x.id==='campus-roommate');
    if(!c&&!l.done[key]){
      const pool=[...sharedDorm,...sexDorm[l.sex]],x=pool[Math.floor(draw(l,0x444f524d)*pool.length)];
      return [dec(l,key,x[0],x[1],[
        opt(x[2],'认识一个室友，以后还有交集',()=>{
          contact=G.CNSociety.addContact(l,'campus-roommate','大学室友',{sex:l.sex});
          l.stats.social+=5;
          return contact?'你跟'+contact.name+'把事情办完。回宿舍路上，对方问你明天要不要一起吃早饭。':'你们把事情办完，顺路去食堂买了两个包子。';
        },2),
        opt(x[3],'先照顾自己的安排',()=>{l.stats.happy+=2;return '你照自己的办法处理了。第二天见面，你们照常打招呼。';})
      ])];
    }
    if(!l.done.campusDormLater&&contact?.alive&&c&&l.age>=c.age+2&&G.CNEngine.sameHome(l)===false&&draw(l,0x444f524e)<.65){
      return [dec(l,'campusDormLater','室友在宿舍群里发招工单',contact.name+'在校外实习。同组有人毕业要走，问你愿不愿意到单位看看。',[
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
