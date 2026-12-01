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
    if(!start&&l.age>=5&&l.age<=8&&l.origin.settlement!=='城区'&&draw(l,0x43484149)<.64){
      return dec(l,'homeChair','灶边有人给你放了把矮椅子',
        '大人在灶边盛饭，让你坐着等。那把椅子矮，脚没有着地的时候，挪起来倒是很轻。',[
          opt('拿笔在椅子底下画个记号','以后能认出它，知识 +3',()=>{l.stats.know+=3;return '你在椅面底下画了个斜斜的圆。家里人看过一眼，说以后就知道是哪一把了。';}),
          opt('把椅子让给旁边那个小孩','记住一起等饭的人，社交 +4',()=>{l.stats.social+=4;return '你们谁也没一直坐着。等饭端上来，椅子已经挪到了两个人中间。';})]);
    }
    if(start&&!saved&&l.age>=start.age+21+Math.floor(draw(l,0x4348414a)*7)){
      const motherAlive=l.fam.mother.alive;
      const mark=start.option===0?'你伸手摸到椅面底下那圈铅笔痕。':'你想起以前两个人轮流坐，谁都等着锅边揭盖。';
      const ending=motherAlive?'妈妈说早答应把它留给你，舅舅却摸了摸自己修过的椅腿。':'亲戚说你妈以前搬家特地回来拿过它，舅舅也还记着自己换过的那根椅腿。';
      return dec(l,'homeChairClaim','你小时候坐的那把椅子，谁也不肯扔',
        '老屋腾空以后，只剩灶边那把小椅子。'+mark+ending,[
          opt('先听他们以前是怎么用它的','让椅子跟舅舅走，之后可以请舅舅搭把手',()=>{
            G.CNSociety.addContact(l,'chair-uncle','家里亲戚',{sex:'M',name:'小舅',ageDiff:22});
            return '你才知道，舅舅以前坐在这把椅子上给家里孩子修过鞋。他把椅子放到门边，说以后回来就来这里吃饭。';
          },2),
          opt('带回现在住的地方','运输和修整花 180 元，椅子会留在身边',()=>{cash(l,-180,'homeStoryOut');return '你把它包好带回去。坐上去已经嫌矮，顺手放到门口，正好能坐着换鞋。';}),
          opt('把它放到大家现在还常聚的那一家','由亲戚照看，回来时还能见着',()=> '大家最后说好把椅子放到现在还常开饭的那一家。谁回来，就把它搬到自己那桌旁边。')]);
    }
    if(saved&&!l.done.homeChairAgain&&l.age>=saved.age+12){
      const where=['舅舅家的门边','你家玄关','大家过年还常聚的那间屋子'][saved.option];
      const detail=l.kids.some(k=>k.alive!==false)?'晚辈在'+where+'坐了一会儿，问它怎么比别的椅子矮一半。':'你在'+where+'又碰见那把矮椅子。有人在它旁边放了双大人的鞋。';
      return dec(l,'homeChairAgain','它现在正好合另一个人的脚',detail,[
        opt('把当时为什么留下它，讲给听的人','亲友把这段话记下来，社交 +4',()=>{l.stats.social+=4;return '这回轮到你讲谁帮忙修过椅腿、谁先坐到灶边。讲完才发现，在场的人各自还记得一小段。';}),
        opt('把椅子摆到别人也够得着的地方','心情 +4，椅子留给下一次来的人',()=>{l.stats.happy+=4;return '你把椅面擦了一遍，往前推一点。后来进门的人看见它，照常坐下来换鞋。';})]);
    }
    return null;
  }
  function keyStory(l,{dec,opt}){
    const first=chose(l,'homeKey'),last=chose(l,'homeKeyReturn'),aunt=friend(l,'zhou-402');
    if(!first&&l.age>=7&&l.age<=10&&!l.rural&&l.origin.settlement==='城区'&&draw(l,0x43495459)<.53){
      const end=()=>G.CNSociety.addContact(l,'zhou-402','老邻居',{sex:'F',name:'周姨',ageDiff:27});
      return dec(l,'homeKey','对门先把书桌灯开着','大人下班前还有一阵。402 的周姨敲了敲自家门，问你要不要去她那边把作业先写了。',[
        opt('抱上作业本，去对门写','认识一位老邻居，社交 +4',()=>{end();l.stats.social+=4;return '你后来常把练习册放在周姨那边。冬天你妈下班晚，等你写完，对门的灯也一直亮着。';},2),
        opt('今天想在自己家，但请她帮忙看一下作业','认识一位老邻居，知识 +4',()=>{end();l.stats.know+=4;return '你把最拿不准的一题拿到门口问她。周姨在你的练习册里夹了条窄纸，让你第二天别忘记交。';})]);
    }
    if(first&&!last&&l.age>=first.age+19){
      const alive=aunt?.alive;
      const text=alive?'周姨要搬去同女儿住，收东西时想起曾经托你家保管 402 的备用钥匙。她把门掩上，问以后还能不能回来坐坐。':
        '402 换了住户。你翻到了当年替周姨保管的那把钥匙，锁早就换过了。她女儿最近在清理旧物，问你想不想拿回以前留在对门的练习册。';
      return dec(l,'homeKeyReturn','402 的备用钥匙，还在你家',text,[
        opt(alive?'送她去新家，再约个日子吃饭':'和她女儿约见，取回练习册','保留这个联系人，预留 180 元出行',()=>{
          cash(l,-180,'homeStoryOut');if(aunt?.alive)aunt.lastContactAge=l.age;
          if(!alive)G.CNSociety.addContact(l,'zhou-daughter','老邻居的女儿',{sex:'F',name:'周宁',ageDiff:3});
          return alive?'你们一路说到新家门口。分开时你把下次见面的日子写进手机，她立刻问那天能不能早点来。':'你们认出几本并不属于同一个人的练习册，坐到门口慢慢分。周宁把烧水壶拎过来，和她妈妈当年一样。';
        },2),
        opt(alive?'把钥匙交还，认真道个别':'请她寄回一张照片就好','保留回忆，各自安顿',()=> '你把那串钥匙放下。楼道转过去之前，你已经很久没有听见自己小时候敲门用的那两下。')]);
    }
    if(last?.option===0&&!l.done.homeKeyAgain&&l.age>=last.age+5&&
      (friend(l,'zhou-402')?.alive||friend(l,'zhou-daughter')?.alive||l.kids.some(p=>p.alive!==false))){
      const from=friend(l,'zhou-402')?.alive?'周姨':'周姨的家人';
      const d=dec(l,'homeKeyAgain','练习册里夹着一张便条',
        from+'整理东西时又找到一本练习册，把夹在里面的纸一同寄给你。是你妈当年写的，说今天可能又要晚一点。',[
          opt('回一条消息，说说今天轮到谁等你','维持联系，社交 +4',()=>{l.stats.social+=4;return '你拍了张自己家开着灯的照片。过了一会儿，对方回了两个字，好着。';}),
          opt('把这几页夹进现在的相册','心情 +4',()=>{l.stats.happy+=4;return '你把那件事记在自己的相册里。后来别人问起这是谁的字，你一下就能说出是哪一年。';})]);
      d.presentation={kind:'letter',from,msgs:[d.text]};return d;
    }
    return null;
  }
  function breakfast(l,{dec,opt}){
    const first=chose(l,'homeBreakfast'),last=chose(l,'homeBreakfastReturn');
    if(!first&&l.age>=8&&l.age<=12&&!l.rural&&l.origin.settlement==='城区'&&draw(l,0x43495459)>=.53){
      return dec(l,'homeBreakfast','老板夹葱之前总看你一眼','上学路上，你家常在楼下吃早餐。老板家的孩子也在店里，坐在柜台底下写作业。',[
        opt('坐到柜台边，和他对一下题','这个人会记得你，知识 +4',()=>{
          G.CNSociety.addContact(l,'breakfast-kid','早餐铺的旧同学',{sex:'M',name:'阿诚',ageDiff:1});
          l.stats.know+=4;return '你们常问到同一道题，答案却次次不一样。后来大人喊你的时候，他已经知道今天那碗不用放葱。';
        },2),
        opt('自己跟老板说清不要放葱','记住店家，社交 +3',()=>{l.stats.social+=3;return '老板听完，把葱碟往里挪了一点。以后你刚进门，他就先把你的碗放到另一边。';})]);
    }
    if(first&&!last&&l.age>=first.age+15&&l.age<=first.age+24&&friend(l,'breakfast-kid')?.alive!==false){
      const d=dec(l,'homeBreakfastReturn','早餐铺换了老板，你那碗还是不放葱',
        '你路过小时候上学那条街。新老板开口就问还要不要葱。你认出来了，是当年在柜台下写作业的阿诚。他想留下两张桌子，又担心现在大家都在手机上下单。',[
          opt('陪他试一个周末，留两桌给进店的人','周末帮忙挣 480 元，店里保留堂食',()=>{
            cash(l,480,'homeStoryIn');G.CNSociety.addContact(l,'breakfast-kid','早餐铺老板',{sex:'M',name:'阿诚',ageDiff:1});
            return '你把门口的队分了两边。第一个坐下的人吃得很慢，临走说明天还带个人来。收工时阿诚给了你 480 元。';
          },2),
          opt('把常去的办公区介绍给他','他试着另找店面，之后可能在写字楼再见',()=> '你把几栋人多的楼指给阿诚。他第二天就去看了看，说有些价钱得当面问。'),
          opt('吃完这一碗，给他留句真话','各自继续生活，心情 +3',()=>{l.stats.happy+=3;return '你说自己平时也赶地铁，只是偶尔想回来坐着吃。阿诚记下这句话，把你原来的小桌擦了一遍。';})]);
      return d;
    }
    if(last&&last.option<2&&!l.done.homeBreakfastAgain&&l.age>=last.age+4&&(friend(l,'breakfast-kid')?.alive!==false)){
      const text=last.option===0?'店里只剩原先两张桌子。有新小孩趴在同一张柜台下面写东西。':'写字楼楼下的新店正在出餐。你听见后厨有人提前说，有一份记得不放葱。';
      return dec(l,'homeBreakfastAgain','这回你的碗摆在另一头',text,[
        opt('停下来吃完，再走剩下的路','重续旧联系，社交 +4',()=>{l.stats.social+=4;return '你是真的吃完了才走。临走两个人重新加了联系方式，约好不光在叫餐的时候说话。';}),
        opt('替今天一起上班的人多带一份','把旧地方介绍给现在的人，心情 +3',()=>{l.stats.happy+=3;return '另一个人拿到热乎的那份，问你怎么这么熟。你讲起早上赶着上学的那条路。';})]);
    }
    return null;
  }
  const canShare=l=>!l.rural&&!l.house&&!l.spouse&&!l.flags.livesWithParents&&!['univ','college','grad'].includes(l.edu.stage);
  function sharedRent(l){
    const start=chose(l,'homeRentStart');
    return start?.option===0&&!l.done.homeRentEnd?start:null;
  }
  function rentStory(l,{dec,opt}){
    const start=chose(l,'homeRentStart'),end=chose(l,'homeRentEnd');
    if(!start&&l.age>=22&&l.age<=31&&canShare(l)&&l.savings>=1800&&draw(l,0x52454e54)<.76){
      return dec(l,'homeRentStart','空的那一间，可以一起租',
        '同事杨澄在找室友。房间小一点，出门拐个弯就能到车站。你们各交 1,800 元押金，房租平摊。',[
          opt('付 1,800 元押金，住进来','同城合租期间租金七折，退房会结算押金',()=>{
            l.flags.sharedRentCity=l.pref+'/'+l.city;
            cash(l,-1800,'homeStoryOut');G.CNSociety.addContact(l,'yang-roommate','合租室友',{sex:'F',name:'杨澄',ageDiff:1});
            return '你们约好每月一号转房租，一起从二手店拎回来一只电饭锅。头一个晚上，厨房里连盛饭的碗都只有一只。';
          },2),
          opt('这次自己住，按自己的节奏来','住处照常，自己承担租金',()=> '你还是选了自己住。周末杨澄发了张搬进厨房的照片，你请对方有空来坐。')]);
    }
    if(start?.option===0&&!end&&(l.age>=start.age+3||!canShare(l)||l.flags.sharedRentCity!==l.pref+'/'+l.city)){
      const dead=friend(l,'yang-roommate')?.alive===false;
      const message=dead?'杨澄的家人来清点留下的东西，问起橱柜里的旧锅盖。':
        '杨澄来收最后一箱东西，从橱柜里翻出一个盖。「锅坏了那天我就扔了，怎么还有个盖？」';
      return dec(l,'homeRentEnd','退房那天，房东要扣七百',
        message+' 正说着，房东指给你看洗衣机底下的水印，说得花 700 元修，先从你这份押金里扣。',[
          opt(dead?'和杨澄的家人把维修费平摊':'问杨澄能不能各出一半','自己出 350 元，拿回 1,450 元',()=>{
            cash(l,1450,'homeStoryIn');delete l.flags.sharedRentCity;
            return dead?'杨澄的家人把另一半转给了你。你们核完账，把橱柜里最后几件东西也清走了。':'杨澄把 350 元转给你。两个人交完钥匙下楼，才想起来锅盖还放在窗台上。';
          },2),
          opt('认下这 700 元，今天交钥匙','拿回 1,100 元，免得再回来跑一趟',()=>{
            cash(l,1100,'homeStoryIn');delete l.flags.sharedRentCity;
            return '搬家的车已经在楼下等。你签了退租单，收下 1,100 元，拎着最后一袋垃圾下了楼。';
          }),
          opt('先找人看一眼洗衣机，再和房东谈','按实际修理金额结账，晚一点退房',()=>{
            cash(l,1320,'homeStoryIn');delete l.flags.sharedRentCity;
            if(!dead&&friend(l,'yang-roommate'))friend(l,'yang-roommate').lastContactAge=l.age;
            return dead?'师傅检查后报了 480 元，房东改了退租单。办完交接，杨澄的家人说锅盖扔了吧，别再占地方。':'你和杨澄等到师傅来，弄清是排水管接口坏了，最后按 480 元结账。楼下垃圾桶旁，杨澄举了举那个盖：「下次咱俩还是各买各的锅。」';
          })]);
    }
    if(end&&!l.done.homeRentAgain&&l.age>=end.age+7&&friend(l,'yang-roommate')?.alive){
      const text=end.option===2?'杨澄来这座城市面试，进站前问你能不能借住一晚。你看见了这条消息，也看见上面那张存了好多年的维修收据。':
        '杨澄问你认不认识便宜点的旅馆。这回轮到对方回到这座城找工作，话跟当年散伙时一样客气。';
      return dec(l,'homeRentAgain','室友这次只回来一个晚上',text,[
        opt('约见面，一起安排今晚住处','花 160 元，往后几年在本地求职多一个推荐机会',()=>{
          cash(l,-160,'homeStoryOut');friend(l,'yang-roommate').lastContactAge=l.age;
          l.flags.roommateReferral={pref:l.pref,city:l.city,age:l.age};
          return '你们先把今晚安顿好。临走时杨澄说，自己熟悉几家在本地招人的单位。下次你有需要，也可以问问。';
        }),
        opt('把住处信息发过去，自己照常安排','各自保留空间',()=> '你说明了哪一站下来离面试近。最后一句你斟酌了很久，发出去是“顺利”。')]);
    }
    return null;
  }
  function visit(l,{dec,opt}){
    const start=chose(l,'homeParentVisit');
    const alive=G.CNSociety.parentsAlive(l),wage=l.job&&!l.retired;
    if(!start&&l.age>=26&&l.age<=44&&!l.rural&&!G.CNEngine.sameHome(l)&&!l.flags.livesWithParents&&!sharedRent(l)&&alive){
      const both=l.fam.mother.alive&&l.fam.father.alive;
      const who=both?'爸妈':l.fam.mother.alive?'妈妈':'爸爸';
      const fare=wage?Math.max(160,Math.round(l.income/450)):160;
      return dec(l,'homeParentVisit',who+'来住两晚，带了半只冰箱的菜',
        who+'嘴上说可以自己逛。下午你收到一张小区门口的照片，问该从哪边走回家。冰箱上还有一张纸，嘱咐你先吃带来的饺子。',[
          opt(wage?'请半天假，先把人接回家':'去门口接人，把回来那条路走一遍','当年支出 '+money(fare)+'，家人记下这次接待',()=>{
            cash(l,-fare,'homeStoryOut');return '你接到人以后没有马上回去，陪着沿平时那条路又走了一次。回家时，家里人已经能先指给你看在哪儿转弯。';
          },2),
          opt('带着坐一趟自己天天坐的公交','家人学会独立出门，以后更愿意来同城住',()=>{
            return '你站在后门旁边，把哪一站下、过街后该往哪边走都写进手机。第二天，家里人果然自己坐回来一趟。';
          },3),
          opt('商量就住两晚，接下来改住附近旅店','保持现有居住安排，提前说好下次怎么住',()=>{
            return '你们决定这次先分开住，白天再见。晚饭时带来的菜照样摆了半桌，只是大家把以后怎么安排讲得明白了一点。';
          })]);
    }
    if(start&&!l.done.homeParentVisitAgain&&l.age>=start.age+8&&l.age<=start.age+15&&alive&&!l.rural&&!G.CNEngine.sameHome(l)){
      const text=start.option===1?'家人还记得那趟公交。听说要离医院近一些，问现在来这座城市，能不能先住一阵子熟悉熟悉。':
        start.option===0?'家人记得那次你专门请了假。说起以后来同城生活，又担心事事都得叫你从单位出来。':
        '家人还记得你们上次说过，来城里探亲得给彼此留点空间。这回想问问，以后能不能住近一些，平常各过各的。';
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
    return start&&l.age<=start.age+3&&canShare(l)&&l.flags.sharedRentCity===l.pref+'/'+l.city ? .7:1;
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
    if(!contact||!friend(l,'yang-roommate')?.alive)return '';
    return contact.pref===l.pref&&contact.city===l.city&&l.age-contact.age<=7?'合租过的朋友推荐的本地岗位':'';
  }
  function parentKnowsCity(l){
    const previous=l.flags.parentsTriedCity;
    return !l.rural&&previous?.pref===l.pref&&previous?.city===l.city;
  }
  G.CNHomeStories={decisions,rentFactor,careContact,referral,parentKnowsCity};
})(typeof window==='undefined'?globalThis:window);
