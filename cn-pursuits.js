(function (G) {
  'use strict';
  const plans = {
    photo: {
      title:'拍一组人像', age:12, hobby:'人像摄影', match:/摄影|照相|拍照|摄像|剪辑/, focus:['兴趣','事业'],
      opening:'照相馆在橱窗里征集照片。老板说，愿意学就来，先借你一台旧相机。',
      starts:[['拍每天开门最早的人','第一张相片上，卖早点的师傅没看镜头。他正腾出一只手接豆浆。'],
        ['给邻居拍张全家福','只要你一喊“三、二、一”，最小的孩子就闭眼。后来趁大家都笑了，你按下快门。']],
      practice:'换三个时辰拍同一扇窗', ready:'最后一卷拍完，橱窗里那张征稿启事也换了。老板还认得你，把空相框拿了出来。',
      together:'给对方拍照。拿到照片，两个人都嫌自己笑得太傻。',lesson:'老师让你把镜头往左挪了半寸。这回人脸上没了窗框的影子。',
      keeps:['送给早点摊的师傅','师傅把照片挂在价目表边上。第二天他多煎了一只蛋，悄悄压在你碗底。'],
      second:['把全家福送上门','照片上还有一张空椅子。等在外头上班的人回来，你又去拍了一回。'],
      offer:['给婚礼跟拍','新娘挑了半天，最喜欢散席后她爸妈靠在椅背上打盹的那张。',1600,'婚礼摄影师','照相馆摄影师'],
      echo:'翻相册的时候，有人问你，拍了那么多人，怎么就找不着一张你自己的。'
    },
    novel: {
      title:'写完第一篇小说', age:9, hobby:'写故事', match:/阅读|写作|故事|小说|读书|剧本|语文/, focus:['兴趣','学习'],
      opening:'有句话在脑子里转了好几天。你把它写在本子上，空了两格，想看看接下来会发生什么。',
      starts:[['写一个半夜回家的人','门口多了一双小雨鞋。你还没想好是谁的，先把人留在门口。'],
        ['让一只猫当侦探','你给猫安了个差事，去查院里谁偷吃了鱼。写到第三页，猫也成了嫌疑犯。']],
      practice:'把最啰嗦的那一段重写', ready:'你第一次从头读到了尾。最后一页，原先空着的几行也写满了。',
      together:'分角色念稿。卡壳的地方，你就拿铅笔画个圈。',lesson:'老师把写得最满的那页折起来。跳过去一读，前后的话正好接上。',
      keeps:['自己钉成一本，留着','你画了一双小雨鞋当封面。封底的定价想了很久，写了“一根冰棍”。'],
      second:['把结尾读给孩子们听','猫刚说自己没偷，底下好几个声音抢着嚷：“那你胡子上粘的是什么？”'],
      offer:['改成一篇有声故事','录音棚的人试着念了一遍。听到自己写的笑话，你比他们先笑出了声。',800,'有声书编剧助理',null],
      echo:'收拾旧书时翻出第一稿，页边还有当年给主角起的七八个名字。'
    },
    music: {
      title:'跟人合奏一首曲子', age:8, hobby:'音乐合奏', match:/琴|乐队|音乐|唱歌|曲|节拍/, focus:['兴趣','家人'],
      opening:'隔壁传来一截熟悉的调子。弹到该转弯的地方，屋里停了，你顺嘴哼了下去。',
      starts:[['给老歌编个和声','你们一人唱高一人唱低，唱着唱着又拐到一个调上去了。'],
        ['敲着铁皮盒试试鼓点','铁皮盒里搁两粒黄豆，一晃一响。邻居问你能不能每周都来。']],
      practice:'把总抢拍的八小节单独练', ready:'从头到尾合了一遍。最后一个音收住，谁也没急着说话。',
      together:'练了几遍。你忘词的时候，有人替你哼下去。',lesson:'老师拿铅笔打拍子，你们总算一起踩准了开头那一下。',
      keeps:['把这首歌唱给邻居听','第二段刚起了个头，楼下就有人接了下去。连你忘了的那句都唱对了。'],
      second:['去露天小场子演一回','有人把卖瓜的车停在边上，拿着两块瓜皮给你们打拍子。'],
      offer:['接下三场暖场演出','第三场刚撤完椅子，后台又来人问，明年还凑得齐这几个人吗？',1200,'演出乐手','婚庆乐手'],
      echo:'那支曲子从街边传出来。你走到拐角，才发现脚下还在踩着拍子。'
    },
    bread: {
      title:'摆一次自己的早饭摊', age:18, hobby:'面点发酵', match:/厨|餐饮|早点|烘焙|食品|包子|摆摊/, focus:['事业','兴趣'],
      opening:'早市散场前，卖面点的两口子又在扯皮。一个说卖咸的好，一个说甜的出得快。他俩让你试着做一锅。',
      starts:[['摊一锅葱花饼','头一张擀得太薄，翻面只剩半张。你把剩下那半张卷起来，边吃边试第二锅。'],
        ['蒸一屉豆沙包','包子上锅时个个圆鼓鼓，蒸好揭盖，豆沙全从一个方向漏了出来。']],
      practice:'赶在早市开张前出两锅', ready:'收摊时有人来问，明天这个点还卖吗？',
      together:'摆摊。一个看火，一个收钱，赶在早高峰前出了头一锅。',lesson:'师傅拆开一团面，叫你看看里头的小气泡。',
      keeps:['给赶早班的人留几张饼','你拿没卖完的饼换了热粥。邻摊又给你舀了一勺咸菜。'],
      second:['把豆沙包的做法教给邻摊','隔了几天再去，邻摊的大姐拿包子给你看，豆沙这回装了双份。'],
      offer:['给附近食堂赶一批早点','一连早起了十天。最后一天送货时，门卫把你爱喝的那碗胡辣汤留了下来。',1950,'面点师','食堂面点师'],
      echo:'路过一个排着长队的摊子，你看了一眼人家揭盖的工夫，就猜到了下一锅几点出。'
    },
    run: {
      title:'跑完自己的第一个五公里', age:12, hobby:'跑步', match:/运动|跑步|田径|球赛|体育|训练|裁判/, focus:['健康','兴趣'],
      opening:'刚跑出一小段就想折回去。今天先走回家，明天打算从哪里起跑？',
      starts:[['在家门口来回跑','你用路边的树数自己跑了多远。这回比上次多过了两棵。'],
        ['跟着晨练的队伍跑','第一圈就掉了队。领头的绕回来，陪你走完了剩下那段。']],
      practice:'早起练一段上坡路', ready:'最后五百米，你认出第一天停下来的地方。这次一口气跑过了终点。',
      together:'出门跑步。你俩约好，谁先到拐角就停下来等一等。',lesson:'教练把你拦在起点，叫你看别人头一圈跑得有多慢。',
      keeps:['把头一次跑完的用时记下来','你在日历上圈住今天，底下写着“头一回跑到这儿”。'],
      second:['回头陪最后一个人走完','对方一直摆手叫你先走。走到最后一段，你们倒是聊得忘了看表。'],
      offer:['接下周末几场比赛的带队活','最后一个孩子跑回来，伸手冲你讨号牌，说要把有自己名字的那张带回家。',960,'赛事执行员','体育活动带队员'],
      echo:'最近经过从前跑步的地方，有人在慢慢走。你也放慢了脚步。'
    },
    garden: {
      title:'种一茬菜，留点种子', age:6, hobby:'种植与留种', match:/种植|自然|植物|种子|果树|农|园艺|图鉴|观察/, focus:['健康','学习','兴趣'],
      opening:'邻居在门口剥干豆荚。你蹲下帮了一会儿，起身时，兜里多了一小把豆种。',
      starts:[['拿个旧盆留在窗边','豆苗往窗户缝里钻，你给它绕了根棉线。过两天它自己打了个弯。'],
        ['跟邻居分几颗种子','明明是同一把豆子，隔壁的先冒了头。你端着水跑去看人家怎么浇。']],
      practice:'挑几串饱满的豆荚留种', ready:'豆荚晒得干透。捏一捏，手心里滚出来十几颗硬邦邦的豆子。',
      together:'给豆苗搭架子。你俩把最高的一根竹竿换了两次地方。',lesson:'老师拨开叶子，底下有串豆荚，比你以为的头一串还早。',
      keeps:['把种子装进火柴盒','盒子上写着“明年三月”。晃一下，跟小时候玩过的沙锤差不多。'],
      second:['跟邻居换一种菜来种','邻居拿来两颗丝瓜种，问你到时候能不能让藤往他家爬一半。'],
      offer:['去苗圃帮一个月忙','一场雨过后，你把歪倒的苗一棵棵扶起来。老板结账时又给了你两盘辣椒苗。',1450,'苗圃育苗员','蔬菜育苗员'],
      echo:'搬动旧花盆，一颗不知道哪年落下的豆子又发了芽。'
    },
    sewing: {
      title:'亲手做一件像样的衣裳', age:10, hobby:'服装设计', match:/画画|设计|手工|缝|衣|裁|布料|手艺/, focus:['学习','家人','兴趣'],
      opening:'旧衬衫的领口磨白了，后背还有一整块好布。拆线的时候，你想给这块布换个用处。',
      starts:[['给自己裁一件背心','背心刚套到头顶，你才想起来，忘了把脑袋的宽度也算进去。'],
        ['照着戏里的行头做件小褂','你拿碎布给小褂镶边，最后剩下一小截，刚够缝一只袖口。']],
      practice:'把左右两边的针脚拆开重缝', ready:'把衣裳翻过来，里头也找不出几根线头。最后只差钉扣子。',
      together:'量了几遍尺寸。你拿粉笔在布上画线，旁边那双手帮你把布抻平。',lesson:'师傅拿台灯照着，教你把最后一针藏进折边里。',
      keeps:['多缝一只藏在里面的口袋','你往里放了一串钥匙，跳了好几下。再摸一把，还好好地揣着。'],
      second:['把小褂借给排戏的孩子','散场后孩子舍不得脱。你用铅笔在里面画了条线，说明年还能放出一寸。'],
      offer:['给剧团赶一批演出服','演出那晚，你坐在第三排。整场戏，你光顾着看袖口有没有开线。',1750,'服装样衣师','制衣厂打样员'],
      echo:'抽屉里还剩一枚旧扣子。你翻过来看背面，想起当年替它缝的那件衣裳。'
    },
    album: {
      title:'把家的样子画下来', age:6, hobby:'家庭插画', match:/图|画|地理|建筑|路|家乡|速写/, focus:['家人','学习'],
      opening:'你想画张全家福，先从家里最熟悉的东西画起。',
      starts:[['从吃饭的地方画起','画到桌子，才发现椅子一直画少了一把。门后还有把小折凳。'],
        ['先画门口的树','你先在路口画了棵歪脖子树，又往回添了几家卖吃的铺子。']],
      practice:'把记得最清楚的那一角涂上颜色', ready:'最后添上了门牌。纸摊在桌上，边角已经磨得起了毛。',
      together:'画了两张。纸一摊开，两个人都把门前那一小块地方画得特别大。',lesson:'老师让你拿着画站远一点。退到门口才发现，房子歪了。',
      keeps:['折好夹进相册','别人看照片，你看那张画。整张桌上连当年的豁口都画在里面了。'],
      second:['请家里人看看还少了什么','家里人一眼就看出来了。少了条晾衣绳，上头总晾着几双袜子。'],
      offer:['替一家小店画招牌','店主不肯把老门头拆了。你照着旧模样又画了一张，他把两张并排挂了半天。',680,'招牌设计师','广告店绘图员'],
      echo:'随手翻到那张旧画，看见挨得很近的几笔，才想起小时候觉得家门口好远。'
    },
    reserve: {
      title:'攒一笔应急钱',age:18,focus:[],
      opening:'要是突然停发工资，手里的钱够撑多久？定个数，按年末的实际存款算。',
      echo:'翻开旧账本，原先写的那笔应急钱底下，有道拿尺子划的红线。'
    },
    cinema: {
      title:'跟着放一场露天电影',age:11,until:1998,hobby:'电影放映',match:/电影|拍照|摄影|光学|放映|机械/,focus:['学习','兴趣'],
      opening:'天还亮着，放映员已经在找竹竿了。你搬个板凳来占座，他问你愿不愿意打个下手。',
      starts:[['爬上板凳帮着挂银幕','放映员让你往右拉。你俩站在白布两边，扯了半天，才弄清他说的是谁的右边。'],
        ['跟着放映员认片盒','片盒上写的都是数字。你问片名呢，师傅翻过盒盖，里头贴着一张手写的片单。']],
      practice:'跟师傅学换片',ready:'银幕上的人开门进了屋，屋外的雨声还连着。头一回换片，底下居然没人催。',
      together:'把银幕底下的绳子拴紧。风一吹，银幕上的房子总算不晃了。',lesson:'师傅借你一截废片。对着亮处，能看见小人抬腿走了半步。',
      keeps:['坐到银幕后头看完','到了片尾，银幕背面认不出几个字。隔着白布，前排有人给你一个个念。'],
      second:['把片单工工整整地誊一份','从这天起，小孩们一看你往墙上贴纸，就跑回家搬板凳。'],
      offer:['跟放映队再跑几个地方','最后一场散得晚。回去的车上，你枕着棉大衣睡了一路。',950,'影院放映员','流动电影放映员'],
      echo:'再去那片空地，两棵树长得快挨到一起了。当年那块银幕可撑不开了。'
    },
    tape: {
      title:'录一盘自己的磁带',age:10,since:1984,until:2005,hobby:'录音和剪辑',match:/音乐|录音|唱歌|播音|广播/,focus:['兴趣','家人'],
      opening:'借到一台双卡录音机。按下红键，齿轮咔哒一响。磁带还空着一面，录点什么好？',
      starts:[['录街上叫卖的声音','卖冰棍的人一看你举着话筒，嗓门忽然小了一半。你走远了，他才又扯开嗓子。'],
        ['请邻居唱最拿手的歌','前奏刚响起来，邻居先咳嗽了两声。你从头录了三遍，三遍咳嗽的地方都一样。']],
      practice:'挑几段喜欢的，串在一面',ready:'最后一句话说完，按键正好弹起来。你拿铅笔倒回开头，又听了一遍。',
      together:'补录了一段报幕。你们开口第一句就把彼此的名字念反了。',lesson:'师傅教你先听一遍屋里的动静。关上门才发现，最吵的那台电扇就在背后。',
      keeps:['给每一声吆喝配个画儿','借带子的人说，听到那声“赤豆的”，他连冰棍箱外头裹的棉被都想起来了。'],
      second:['给邻居翻录一盘','你想把开头的咳嗽剪掉。邻居摆摆手，说留着，家里人一听就知道是谁。'],
      offer:['帮广播站录一期节目','播完了有人打电话来，想听听中间有人跑了调的那一段。',720,'电台录音助理','广播站播音员'],
      echo:'你翻出一盘没写名字的磁带。摸到外壳上掰掉的两个小方片，才想起当年有多怕别人把它抹掉。'
    }
  };
  const earlier={
    photo:{until:1995,
      opening:'照相馆门口挂了几张黑白照。你停下来看，师傅正在擦镜头，叫你进来帮忙举块白板。',
      starts:[['帮早点铺的师傅拍张照','卖早点的师傅刚摆好架势，有人要两根油条。他扭头应了一声，你正好按下快门。'],plans.photo.starts[1]],
      ready:'在暗房里等了又等。相纸上先浮起一双眼睛，接着你看清了整张脸。',
      offer:['跟着师傅给毕业班拍合影','照到第三个班，校长已经知道你要说什么了。你刚举起手，他就带头往中间挤了挤。',920,'照相馆摄影员','照相馆学徒']},
    novel:{until:2010,
      offer:['给报纸副刊投一篇故事','送报纸的人还没走远，你已经翻到了自己的名字。吃饭时怕弄脏，特意把那页抽了出来。',520,'报社校对员','通讯员']},
    music:{until:1995,
      offer:['去礼堂给小戏伴奏','台上的人忘了一句词。你们多奏了一遍过门，他终于想起来了。',760,'剧团伴奏员','文艺队乐手']},
    bread:{until:1983,title:'学着做一回食堂的早饭',
      opening:'食堂后门一推开，热气直扑脸。师傅在案板上拍了拍，叫你洗把手，分一团面试试。',
      practice:'赶在早班开饭前出两锅',ready:'窗口外递进来一个饭盒。盖子一揭，还是刚才那个人，说好吃，再来一份。',
      together:'赶早班。一个看火，一个揉面，开饭的铃一响，你俩才想起来自己还没吃。',
      keeps:['给晚下工的人留几张饼','最后进来的人一摸盘子底，还是热的。你把锅里那点粥也给他盛上了。'],
      second:['把捏包子的手法教给新来的','过了几天，你看一笼包子有一半捏了十六个褶，就知道是谁包的。'],
      offer:['替食堂顶几天早班','天没亮就得起床。干到最后一天，路过锅炉房，烧水的师傅隔着窗就认出了你的脚步声。',1100,'食堂面点工','食堂面点工'],
      echo:'闻见刚出锅的面香，你还记得那间食堂，一笼正好装得下三十六个包子。'},
    run:{until:2005,
      offer:['去运动会上帮忙计时','最后一组跑完，秒表已经收好了。还有个孩子来问，能不能替他再掐一回。',580,'体校助教','体育场管理员']},
    sewing:{until:1995,
      offer:['帮裁缝铺赶一批蓝布褂子','来取衣服的人在袖口摸了一圈，夸你针脚细，回家又拿来一条裤子请你改。',1250,'服装厂缝纫工','裁缝']},
    album:{until:1985,
      offer:['给放映队画一张海报','你画了两匹马。电影放完，小孩们追出来问你，骑黑马的那个后来去哪儿了。',580,'电影院美工','放映队美工']}
  };
  const ids=Object.keys(plans);
  const inPeriod=(plan,year)=>year>=(plan.since??0)&&year<(plan.until??Infinity);
  function planFor(life,id,start=life.age){
    const plan=plans[id],past=earlier[id];
    // 选定那年决定故事的背景，中途跨过年代分界也能接着做。
    return past&&life.year-life.age+start<past.until?{...plan,...past}:plan;
  }
  const escape=value=>String(value).replace(/[&<>"']/g,letter=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[letter]));
  const known=id=>typeof id==='string'&&Object.hasOwn(plans,id);
  const involved=(life,plan)=>plan.focus.includes(life.focus);
  const interested=(life,plan)=>plan.match&&life.hobbies.findLast(item=>plan.match.test(item));
  const skilled=(life,plan)=>interested(life,plan)||plan.match?.test(life.job?.title||'');
  const available=life=>life.alive&&life.age>=6&&!G.CNMissingChild?.separated(life)&&!G.CNCareerArcs?.confined(life);
  function ensure(life){
    return life.pursuits??={history:[],invited:[],focus:'平衡',years:0};
  }
  function candidates(life){
    const state=ensure(life);
    const eligible=ids.filter(id=>life.age>=plans[id].age&&inPeriod(plans[id],life.year)&&!state.history.some(entry=>entry.id===id));
    const score=id=>{
      const plan=plans[id];
      const local=life.rural||life.town;
      const preferred=local?['garden','bread','sewing']:['music','novel','run'];
      return Number(involved(life,plan))*5+Number(!!skilled(life,plan))*3+Number(!!plan.until)+
        Number(preferred.includes(id))*.4+G.CNQueer.draw(life.seed,0x636e1230+ids.indexOf(id));
    };
    return eligible.sort((left,right)=>score(right)-score(left));
  }
  function record(life,current,action,text){
    ensure(life).history.push({id:current.id,age:life.age,start:current.start,action,text});
    delete life.pursuits.current;
  }
  function memories(life){
    return (life.pursuits?.history||[]).filter(row=>row.action!=='stop').map(row=>({age:row.age,text:row.text}));
  }
  function year(life,log){
    if(!available(life))return;
    const state=ensure(life);
    if(state.lastYear===life.age)return;
    const focus=typeof life.focus==='string'&&Object.hasOwn(G.CN_DATA.focus,life.focus)?life.focus:'平衡';
    state.years=state.focus===focus&&state.lastYear===life.age-1?state.years+1:1;
    state.lastYear=life.age;
    state.focus=focus;
    const current=state.current;
    if(current?.id==='reserve'&&life.savings>=current.target){
      const text='扣掉开销，存款够了你当初写下的 '+money(current.target)+'。那一页账，你终于可以画条线了。';
      life.stats.happy+=5;
      record(life,current,'saved',text);
      log(life,'money',text,'good');
      return;
    }
    if(current&&current.start<life.age&&current.progress<3&&involved(life,plans[current.id])){
      current.progress++;
      if(current.progress===3)log(life,'story',planFor(life,current.id,current.start).ready,'good');
      return;
    }
    const old=state.history.find(row=>row.action!=='stop'&&life.age===row.age+7);
    if(old&&!G.CNSociety.bereaved(life)&&life.flags.familyCrisisAge!==life.age)log(life,'story',planFor(life,old.id,old.start).echo);
  }
  function summary(life){
    const current=life.pursuits?.current;
    if(!current||!available(life))return '';
    if(current.id==='reserve')return '存到 '+money(current.target)+' · '+(life.savings>=current.target?'年末再看余额':'还差 '+money(current.target-life.savings));
    return planFor(life,current.id,current.start).title+' · '+(current.progress===3?'想好怎么收尾了吗？':current.progress+' / 3');
  }
  const money=amount=>Math.round(amount).toLocaleString('zh-CN')+' 元';
  function targets(life){
    const local=G.CNEconomy.profile(life);
    const base=Math.max(0,life.savings);
    const halfYear=Math.round(6*(local.food+local.rent));
    return [
      life.year<2000?['再攒三个月的饭钱',base+3*local.food]:[base?'再攒两万元':'存够两万元',base+20000],
      ['再留半年的饭钱和房租',base+halfYear]
    ];
  }
  function savingsOptions(life,current){
    if(life.savings>=current.target)return [];
    const income=Math.round(1800*(G.CNEras?.rates(life)?.wage??1));
    const early=life.year<1995;
    const options=[{action:'shift',label:early?'趁歇班去仓库搬几趟货':life.rural?'到镇上帮着赶几次集':'去早市帮人看几个周末的摊',hint:'工钱 '+money(income)+'，健康 −2',apply:()=>{
      pay(life,income);
      life.stats.health-=2;
      if(early)return '天刚亮你就去搬货。收工时两只胳膊抬不起来，领了 '+money(income)+' 工钱。';
      return '你赶在天亮前起床，帮摊主把一筐筐货码好。几个周末下来，工钱一共 '+money(income)+'。';
    }}];
    const ledger=life.finances;
    const cut=ledger?.year===life.year?Math.min(2400,Math.round(ledger.daily*.08)):0;
    if(cut>0)options.push({action:'cook',label:early?'早起做饭，出门带饭盒':'周末备菜，少在外面吃',hint:'省下 '+money(cut)+'，心情 −3',apply:()=>{
      ledger.daily-=cut;
      ledger.expense-=cut;
      ledger.balance+=cut;
      life.savings+=cut;
      life.stats.happy-=3;
      return '这一年你常带着饭盒出门。少花了 '+money(cut)+'，有几次朋友约饭，你也没去。';
    }});
    return options;
  }
  function pay(life,amount){
    life.savings+=amount;
    const ledger=life.finances;
    if(ledger?.year!==life.year)return;
    if(amount>0)ledger.sideJobs=(ledger.sideJobs||0)+amount;
    else {
      ledger.other=(ledger.other||0)-amount;
      ledger.expense-=amount;
    }
    ledger.balance+=amount;
  }
  function referrals(life,market=life){
    if(life.retired||life.age<18)return [];
    return (life.pursuits?.history||[]).filter(row=>row.action==='share'&&life.age-row.age<=8).reverse().flatMap(row=>{
      const plan=planFor(life,row.id,row.start);
      const local=market.rural||market.town;
      const title=plan.offer[local?4:3];
      if(!title)return [];
      return [{age:row.age,title,kind:'skilled',source:(life.year<1995?'师傅引荐 · ':'凭作品应聘 · ')+plan.hobby,coefficient:local?1.19:1.34,
        home:G.CNEconomy.address(market),scope:'portfolio'}];
    });
  }
  function advance(life,progress,extra){
    const current=life.pursuits.current;
    current.progress=Math.min(3,current.progress+progress);
    return extra+(current.progress===3?planFor(life,current.id,current.start).ready:'');
  }
  function offers(life,current){
    if(current.id==='reserve')return savingsOptions(life,current);
    const plan=planFor(life,current.id,current.start);
    if(current.progress<3){
      const actions=[{action:'practice',label:plan.practice,hint:'进度 +1',apply:()=>{
        life.stats.happy+=2;
        return advance(life,1,current.progress===1?'你决定'+plan.practice+'。':'你又抽出几天，补上了前阵子没做完的部分。');
      }}];
      if(current.progress===1){
        const helper=G.CNPeople?.roster(life).filter(person=>person.bond>=3&&person.age>=10&&person.near&&person.role!=='前任')
          .sort((left,right)=>right.bond-left.bond)[0];
        if(helper){
          const name=helper.kind==='parent'?helper.role:helper.name;
          actions.push({action:'help',label:'约'+name+'一起试',hint:'进度 +2，和'+name+'有了共同的回忆',apply:()=>{
            G.CNPeople.favor(life,helper.id,'一起'+plan.together);
            return advance(life,2,'你和'+name+'一起'+plan.together);
          }});
        }
        if(life.age>=18){
          const fee=Math.round(350*(G.CNEras?.rates(life)?.daily??1));
          const early=life.year<1995;
          actions.push({action:'lesson',label:early?'备好材料，跟师傅学两回':'上两次小课',hint:'花费 '+fee+' 元，进度 +2',cost:fee,apply:()=>{
            pay(life,-fee);
            return advance(life,2,'你花了 '+fee+(early?' 元备齐材料。':' 元上课。')+plan.lesson);
          }});
        }
      }
      return actions;
    }
    const [label,text]=current.route===0?plan.keeps:plan.second;
    const healthy=current.id==='run'||current.id==='garden';
    const finish=[{action:'keep',label,hint:healthy?'心情 +6，健康 +2':'心情 +6',apply:()=>{
      life.stats.happy+=6;
      if(healthy)life.stats.health+=2;
      record(life,current,'keep',text);
      return text;
    }}];
    if(life.age<18){
      finish.push({action:'club',label:'跟同龄人讲讲怎么做的',hint:'社交 +1，有机会认识同好',apply:()=>{
        const friend=G.CNSociety.addContact(life,'project-'+current.id,plan.hobby+'伙伴');
        const text=friend?friend.name+'也喜欢'+plan.hobby+'。你俩越聊越起劲，回家的路都多绕了一圈。':'大家围着你问了好一阵，天快黑了才各自回家。';
        life.stats.social+=1;
        record(life,current,'club',text);
        return text;
      }});
      return finish;
    }
    const [job,result,price,cityRole,localRole]=plan.offer;
    const role=life.rural||life.town?localRole:cityRole;
    const amount=Math.round(price*(G.CNEras?.rates(life)?.wage??1));
    const hiring=!life.retired&&role?(life.year<1995?'，师傅可帮忙介绍一份差事，做':'，可凭作品应聘')+role:'';
    finish.push({action:'share',label:job,hint:'工钱 '+amount+' 元，健康 −1'+hiring,apply:()=>{
      pay(life,amount);
      life.stats.health-=1;
      const words=result+'领了 '+amount+' 元工钱'+hiring+'。';
      record(life,current,'share',words);
      return words;
    }});
    return finish;
  }
  function begin(life,id,route){
    const state=ensure(life),plan=planFor(life,id);
    if(id==='reserve'){
      const [,target]=targets(life)[route];
      state.current={id,start:life.age,target};
      return '你在账本上写下了一个数，存到 '+money(target)+'，留着应急。';
    }
    state.current={id,route,start:life.age,progress:skilled(life,plan)?2:1};
    if(!life.hobbies.includes(plan.hobby))life.hobbies.push(plan.hobby);
    state.used=life.age;
    life.stats.happy+=2;
    return plan.starts[route][1];
  }
  function act(life,args,log){
    const fail=message=>({ok:false,message});
    if(!available(life)||!known(args?.id))return fail('眼下还不能安排这件事。');
    const {id,action,route}=args;
    const state=ensure(life),current=state.current,plan=planFor(life,id,current?.start);
    let text;
    if(action==='stop'&&current?.id===id){
      text='你放下了「'+plan.title+'」，接下来的空闲时间可以留给别的事了。';
      record(life,current,'stop',text);
    }else if(action==='start'&&id==='reserve'){
      if(current||![0,1].includes(route)||!candidates(life).includes(id))return fail('现在还不能定下这笔存款。');
      text=begin(life,id,route);
    }else{
      if(state.used===life.age)return fail('今年已经为这件事留过时间了，明年再来吧。');
      if(action==='start'){
        if(current||![0,1].includes(route)||!candidates(life).includes(id))return fail('这个打算已经变了。');
        if(!G.CNEngine.useTime(life,plan.title))return fail('今年还得忙别的事，明年再来吧。');
        text=begin(life,id,route);
      }else{
        if(current?.id!==id)return fail('这件事暂时没在计划里。');
        const option=offers(life,current).find(item=>item.action===action);
        if(!option)return fail('现在没法这样安排了。');
        if(option.cost&&life.savings<option.cost)return fail('现有存款不够交这笔学费。');
        if(!G.CNEngine.useTime(life,plan.title))return fail('今年没有空档了。');
        state.used=life.age;
        text=option.apply();
      }
    }
    log(life,'action',text);
    return {ok:true,message:text};
  }
  function decisions(life,{dec,opt}){
    if(!available(life)||!G.CNEngine.freeTime(life)||life.flags.familyMilestoneAge===life.age)return null;
    const state=ensure(life),current=state.current;
    if(state.used===life.age)return null;
    if(current){
      if(current.progress!==3||current.reminded)return null;
      const plan=planFor(life,current.id,current.start);
      const options=offers(life,current).map(item=>opt(item.label,'占 1 个空档，'+item.hint,()=>{
        if(!G.CNEngine.useTime(life,plan.title))return '今年排满了，你把这件事留到以后再说。';
        state.used=life.age;
        return item.apply();
      }));
      options.push(opt('再想想','保留进度，随时可以在生活安排里继续',()=>{
        current.reminded=true;
        return '你想多留些时间。等打定主意，再回来接着做。';
      }));
      return [dec(life,'pursuitEnd_'+current.id,plan.title,plan.ready,options)];
    }
    if(life.age<12||life.age>85||state.focus!==life.focus||life.focus==='平衡'||state.years<3||
      state.invited.length>=3||life.age-(state.lastOffer??0)<8||life.age-(state.history.at(-1)?.age??0)<5)return null;
    const id=candidates(life).find(key=>!state.invited.includes(key)&&involved(life,plans[key])&&
      (key!=='photo'||skilled(life,plans.photo)&&G.CNQueer.draw(life.seed,0x721bf)<.15));
    if(!id)return null;
    const plan=planFor(life,id);
    const accept=route=>{
      state.invited.push(id);
      state.lastOffer=life.age;
      if(route==null)return '你想把这段时间留给别的事。';
      if(!G.CNEngine.useTime(life,plan.title))return '今年排满了。';
      return begin(life,id,route);
    };
    const options=plan.starts.map(([label],route)=>opt(label,'占 1 个空档，开始「'+plan.title+'」',()=>accept(route)));
    options.push(opt('这回就算了','空档留给别的事',()=>accept(null)));
    return [dec(life,'pursuitStart_'+id,plan.title,plan.opening,options)];
  }
  function button(label,args,hint,disabled,detail=''){
    return '<button type="button" class="ghost small" data-asset="pursuit" data-args="'+escape(JSON.stringify(args))+
      '" data-confirm="'+escape(hint)+'"'+(disabled?' disabled':'')+'>'+escape(label)+(detail?'<small>'+escape(detail)+'</small>':'')+'</button>';
  }
  // Eight-pixel stamps for the activity list. Keep the name and the cost in text.
  const stamps={
    garden:['....gggg','gg..ggg.','.gg.g...','..gg....','...g....','.rrrrrr.','..rrrr..','..rorr..'],
    music:['..ggggg.','..g...g.','..g...g.','..g...g.','ggg.ooo.','ggg.ooo.','.g...o..'],
    photo:['..rrr...','gggggggg','g..ooo.g','ggogggog','ggogggog','gg.ooo.g','gggggggg'],
    novel:['........','ggg.rrr.','g..g..r.','g.og.or.','g..g..r.','gggggrr.','...g....'],
    bread:['..o..o..','.o..o...','..oooo..','.o.oroo.','oooroooo','rrrrrrrr','.rrrrrr.'],
    run:['.rr.....','.rrgo...','.rrrgo..','.rrrroo.','grrrrrrg','gggggggg'],
    sewing:['.gg..gg.','gggooggg','gggggggg','.gggggg.','.gggo.g.','.gggggg.','.gggggg.'],
    album:['rrrrrrrr','r....oor','r..g..or','r.ggg..r','rggggg.r','rggggggr','rrrrrrrr'],
    reserve:['...oo...','...oo...', '.g....g.','.rrrrrr.','rrr.rr.r','rrrrrrro','.rrrrrr.','.r...r..'],
    tape:['gggggggg','goooooog','g.rr.rrg','gggggggg','gg.oo.gg','g.oooo.g','gggggggg'],
    cinema:['.gg.rr..','g.gg.rr.','.gg.rr..','.......g','gggggggg','gggggggg','.......g']
  };
  function stamp(id){
    const colors={r:'#bf5140',g:'#266354',o:'#df982e'};
    const pixels=stamps[id].map((line,y)=>[...line].map((c,x)=>colors[c]?'<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="'+colors[c]+'"/>':'').join('')).join('');
    return '<svg aria-hidden="true" viewBox="-2 -2 12 12" shape-rendering="crispEdges">'+pixels+'</svg>';
  }
  function cover(id,title,subtitle){
    return '<details class="cn-move cn-project" data-open-key="pursuit-'+id+'"><summary>'+stamp(id)+'<span><b>'+escape(title)+'</b><small>'+subtitle+'</small></span></summary>';
  }
  function render(life){
    if(!available(life))return '<p>等安顿下来，再做打算。</p>';
    const state=ensure(life),current=state.current;
    const blocked=state.used===life.age||!G.CNEngine.freeTime(life);
    const reason=state.used===life.age?'今年已经留过时间了，明年再来。':blocked?'今年的空档用完了。':'每年可动手一次，占 1 个空档。';
    let body='<header class="cn-project-head"><h4>'+(current?'最近在忙':'想做点什么？')+'</h4><p>'+reason+'</p></header>';
    if(current){
      const plan=planFor(life,current.id,current.start);
      const saving=current.id==='reserve';
      const text=saving?plan.opening:current.progress===3?plan.ready:plan.starts[current.route][1];
      const choices=offers(life,current).map(item=>button(item.label,{action:item.action,id:current.id},
        '占 1 个空档，'+item.hint+'。',blocked||item.cost>life.savings,item.hint)).join('');
      body+='<article class="cn-asset-card cn-active-project"><div>'+stamp(current.id)+'<b>'+escape(summary(life))+'</b></div>'+
        (saving?'':'<div class="cn-progress">'+[1,2,3].map(n=>'<i class="'+(current.progress>=n?'filled':'')+'"></i>').join('')+'</div>')+
        '<p>'+escape(text)+'</p>'+
        (saving||current.progress===3?'':'<p class="small muted">生活重心选「'+plan.focus.join('」或「')+'」，每年自动练一次，进度 +1。</p>')+
        '<div class="mopts">'+choices+'</div><div class="cn-asset-actions">'+button('放下这件事',{id:current.id,action:'stop'},'这次结束后不能重来。')+'</div></article>';
    }else{
      const choices=candidates(life);
      if(!choices.length)body+='<p>手头想做的事都试过了。</p>';
      for(const id of choices){
        const plan=planFor(life,id),interest=interested(life,plan);
        if(id==='reserve'){
          const starts=targets(life).map(([label,amount],route)=>button(label,{action:'start',id,route},'目标存款 '+money(amount)+'。定下目标不占空档。',false,'存到 '+money(amount))).join('');
          body+=cover(id,plan.title,'随时能开始 · 不占空档')+'<p>'+plan.opening+'</p><div class="mopts">'+starts+'</div></details>';
          continue;
        }
        const extra=skilled(life,plan)?' · '+escape(interest||life.job.title)+'，起步进度 +1':'';
        const starts=plan.starts.map(([label],route)=>button(label,{action:'start',id,route},'占 1 个空档，开始「'+plan.title+'」。',blocked)).join('');
        body+=cover(id,plan.title,plan.focus.join(' / ')+extra)+'<p>'+plan.opening+
          '</p><p class="small muted">重心选「'+plan.focus.join('」或「')+'」时，每年自动练一次。</p><div class="mopts">'+starts+'</div></details>';
      }
    }
    const records=state.history.map(row=>'<li>'+row.age+' 岁 · '+planFor(life,row.id,row.start).title+'<small>'+escape(row.text)+'</small></li>').join('');
    return body+(records?'<h4>这些年做过的事</h4><ol class="cn-career-trace">'+records+'</ol>':'');
  }
  function valid(life){
    const state=life.pursuits;
    if(state===undefined)return true;
    const age=value=>Number.isInteger(value)&&value>=6&&value<=life.age;
    const validStart=row=>row&&known(row.id)&&age(row.start)&&row.start>=plans[row.id].age&&inPeriod(plans[row.id],life.year-life.age+row.start);
    if(!state||!Array.isArray(state.history)||state.history.length>ids.length||!Array.isArray(state.invited)||
      state.invited.length>3||!state.invited.every(known)||new Set(state.invited).size!==state.invited.length||
      !Number.isInteger(state.years)||state.years<0||state.years>life.age||typeof state.focus!=='string'||!Object.hasOwn(G.CN_DATA.focus,state.focus)||
      [state.lastOffer,state.lastYear,state.used].some(value=>value!==undefined&&!age(value)))return false;
    const completed=new Set();
    for(const row of state.history){
      if(!validStart(row)||completed.has(row.id)||!age(row.age)||row.age<row.start||
        !(row.id==='reserve'?['saved','stop']:['keep','share','club','stop']).includes(row.action)||
        row.action==='share'&&row.age<18||typeof row.text!=='string'||row.text.length>500)return false;
      completed.add(row.id);
    }
    const current=state.current;
    if(current===undefined)return true;
    if(!validStart(current)||completed.has(current.id))return false;
    if(current.id==='reserve')return Number.isInteger(current.target)&&current.target>0&&current.target<=1e12&&current.progress===undefined;
    return [0,1].includes(current.route)&&[1,2,3].includes(current.progress)&&(current.reminded===undefined||current.reminded===true);
  }
  G.CNPursuits={ensure,valid,year,decisions,summary,render,act,memories,referrals};
})(typeof window !== 'undefined' ? window : globalThis);
