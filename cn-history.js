(function(G){
  'use strict';
  const startYear=1949;
  const lastYear=new Date().getFullYear();
  const calendar=G.CNChronicle.timeline;
  const active=life=>life.chronicle?.year===life.year?life.chronicle:null;
  const busy=life=>!!active(life)?.busy;
  const selected=(life,id,index)=>life.choices.some(row=>row.id==='history_'+id&&(index==null||row.option===index));
  const parentFactor=life=>active(life)?.family||1;
  function payFactor(life){
    const record=active(life);
    if(!record||!life.job||life.retired||record.job!==life.job.title||record.since!==life.job.sinceAge)return 1;
    return record.pay;
  }
  function preview(year){
    if(year===lastYear)return '可以选 1949 年至今的任意一年。';
    const marker=[1977,1983,1992,1997,2001,2008,2010,2020,2022,2025].find(date=>date-year>=6);
    const memory={1977:'恢复高考',1983:'第一届央视春晚播出',1992:'南方谈话',1997:'香港回归',2001:'中国加入世贸组织',2008:'北京奥运会开幕',2010:'上海世博会开幕',2020:'疫情改变了开学和复工的日子',2022:'北京冬奥会开幕',2025:'渐进式延迟退休开始实施'};
    return marker?marker+' 年，'+memory[marker]+'。那年你 '+(marker-year)+' 岁。':
      '你出生这一年，'+(calendar.get(year)?.title||'家里添了一双筷子')+'。';
  }
  // 新闻的日期和标题固定，同一件事在不同人家里留下的印象各有不同。
  const scenes={
    1977:['招生简章贴出来那天，有人骑了十几里路去借一套旧课本。','有人下班就趴在饭桌上复习，吃饭时才肯收起书。','卖废品的人从一捆旧书里挑出几本数理化，单搁在一边。'],
    1983:['邻居端着碗来看春晚，碗底那几个饺子一直没吃。','窗里传出相声，窗外也跟着笑。','到初二走亲戚，大人还在学晚会上的那几句。'],
    1997:['有人把七月一日那张报纸夹进了相册。','交接仪式播到半夜，隔壁还亮着灯。','街边的小摊上，多了一排印着紫荆花的小旗。','小卖部里那盘《东方之珠》翻来覆去地放。'],
    2001:['听说进口车要降价，几个人围着报纸算了半天，散了各骑各的自行车回家。','吃晚饭时，电视里说了好几遍“入世”。有人问，这下咱这儿卖的衣服能便宜多少？','一家服装厂在车站贴了招工启事，会踩缝纫机的，当天就能试工。'],
    2003:['春天，药店把体温计摆在了最显眼的位置。','那阵子去串门，隔着院门喊两句就走了。','神舟五号落地的照片登了整版，有人把它剪下来贴在墙上。'],
    2008:['五月，街边的募捐点排了长队。有人捐完钱没留名字。','八月的晚上，卖电视的店关门晚了，玻璃橱窗前站满了看比赛的人。','开幕式那晚，烟花在电视上炸开，楼上响了一阵掌声。'],
    2010:['小卖部的玻璃柜里摆着蓝色的海宝，挨着两盒电池。','有人从上海带回一本世博护照，饭桌上一人传着翻两页。'],
    2020:['菜摊把当天的菜价发在群里，凑齐十份才肯送一趟。','门口挂了个喇叭。家里人听了几天，都能跟着背了。','上网课的孩子答完题，屏幕里才传来老师的声音，话筒没开。'],
    2022:['冬奥会开幕那几天，街边有孩子拿橘子皮给自己做冰墩墩。','电视里刚比完滑雪，院子里的孩子就踩着两块硬纸板开始学。']
  };
  function glimpse(l,born){
    const pool=scenes[l.year];
    const pick=(n,k)=>Math.floor(G.CNQueer.draw(l.seed,l.year*379+k)*n);
    if(pool)return pool[pick(pool.length,61)];
    if(born){
      const tales=l.rural?['来道喜的人挎着一篮鸡蛋，篮底还垫了把稻草。','家里在院里扯了根新绳，专晾你那一排小衣裳。','午饭后，邻家小孩扒着门框，想看看你睁眼没有。']:
        l.town?['赶集回来，亲戚手上多了双给你的小布鞋。','家门口那家铺子的老板娘第一个来抱你。','有人从县城捎了包奶粉来，外头裹了两层纸。']:
        ['隔壁送来一袋穿小了的衣服，挑了半天，没有一件小到你能穿。','来串门的亲戚都说你像家里人。至于像谁，谁也没说服谁。','你睡得正熟，来道喜的人都挤在门口小声说话。'];
      return tales[pick(tales.length,71)];
    }
    return '';
  }
  function birth(life,log,explicit=false){
    if(life.year>=lastYear&&!explicit)return;
    const entry=calendar.get(life.year);
    if(!entry||active(life))return;
    log(life,'history','出生这一年，'+entry.title+'。'+glimpse(life,true));
    life.chronicle={year:life.year,index:life.log.length-1,busy:false,pay:1,family:1};
  }
  const provinceIn=(life,region)=>region.some(place=>life.pref.startsWith(place));
  const student=life=>['elem','jhs','hs','voc','univ','college','grad'].includes(life.edu.stage)&&!life.job;
  const passenger=life=>/车站|客运|地铁|铁路|乘务|公交|出租车/.test(life.job?.title||'');
  const counter=life=>/店|餐|厨|酒楼|理发|摊|营业员/.test(life.job?.title||'')&&!passenger(life);
  const trade=life=>!!life.job&&/外贸|制衣|服装|厂|织|采购|货运|物流|船|报关|质检|装配|加工|出口|港口|外语|翻译|跨境/.test(life.job.title);
  const customer=life=>passenger(life)||counter(life)||/宾馆|旅游|导游|前台|销售|影院|旅馆|舞台|演出/.test(life.job?.title||'');
  const frontline=life=>!!life.job&&/医|护士|护理|救护|防疫|药师/.test(life.job.title);
  const publicJob=life=>G.CNCareer.civil(life)||/教师|老师|学校|卫生院/.test(life.job?.title||'');
  const deltaText=amount=>(amount>0?' +':' −')+Math.abs(amount).toLocaleString('zh-CN');
  function adjust(life,record){
    const year=life.year,age=life.age;
    const enrolled=student(life),working=life.job&&!life.retired,atHome=age<18;
    const countryside=life.rural,low=life.wealth<-.4;
    const effects=[];
    const set=(key,label,delta)=>{
      const start=life.stats[key];
      const end=Math.max(0,Math.min(100,start+delta));
      life.stats[key]=end;
      const difference=Math.round(end)-Math.round(start);
      if(difference)effects.push(label+deltaText(difference));
    };
    const health=amount=>set('health','健康',amount);
    const mood=amount=>set('happy','心情',amount);
    const study=amount=>set('know','知识',amount);
    let detail='';
    const family=multiplier=>{
      if(!G.CNSociety.parentsAlive(life))return;
      record.family=multiplier;
      effects.push('父母当年收入'+deltaText(Math.round((multiplier-1)*100))+'%');
    };
    const pay=multiplier=>{
      if(!working||multiplier===1)return;
      record.pay=multiplier;
      record.job=life.job.title;
      record.since=life.job.sinceAge;
      effects.push('当年工作收入'+deltaText(Math.round((multiplier-1)*100))+'%');
    };
    if(year>=1959&&year<=1961){
      const harsh=year===1960;
      family(harsh?.68:.83);
      health(-(harsh?5:2)-(countryside||low?2:0));mood(harsh?-6:-3);
      detail=year===1959?'饭桌换了小碗，盛饭前先数人头。':year===1960?'锅里多了野菜。夜里饿醒，隔壁床也有人在翻身。':'院里种了菜，第一把长成的青菜，连根也下了锅。';
    }
    if(year===1962&&age>=3){health(2);detail='水缸旁那只空了好久的罐子里，终于又装上了米。';}
    if(year>=1966&&year<=1968&&enrolled){
      study(year===1966?-3:-1);mood(-3);
      detail=['老师把课本分给大家带回去。第二天，教室的门没开。','课隔几天才上一次。去年背熟的几页书，读起来又磕磕绊绊。','老师换了人。几个月前没讲完的那一课，课本上还夹着张纸。'][year-1966];
    }
    if(year===1976&&life.city==='唐山'){
      health(-6);mood(-12);if(atHome)family(.63);
      detail='震后，家里人在空地上支了个棚。大人一遍遍数人头，听见应声才敢坐下。';
    }
    if(year===1977&&life.edu.admission?.interrupted){mood(5);detail='你翻出当年没做完的那套题，问工友借了支笔。';}
    if(year>=1979&&year<=1984&&countryside){
      if(atHome)family(1.08+(year-1979)*.02);
      if(working&&/农|生产队|种植/.test(life.job.title))pay(1.09);
      if(year===1982)detail='田埂边钉了几根木桩。家里人用一截麻绳，来回量了两遍。';
    }
    const coast=provinceIn(life,['广东','广西','浙江','江苏','上海','福建','山东','辽宁','天津','河北']);
    if([1980,1984].includes(year)&&coast&&(year===1984||['深圳','珠海','厦门','汕头'].includes(life.city))){
      if(working&&!publicJob(life))pay(1.08);
      if(atHome)family(1.06);
    }
    if(year===1986&&enrolled&&countryside&&age<15){mood(4);detail='开学前，老师来家里坐了好一会儿。走的时候，约好星期一在校门口见。';}
    if(year===1988){mood(-2);if(atHome)family(.92);}
    if(year===1989&&life.city==='北京'){
      mood(-8);detail=enrolled?'夜里家里没关灯。有人来敲门，问班上的人都回来了没有。':'楼门口贴了几张寻人的纸条。有人站了很久，拿笔抄下一个名字。';
    }
    if((year===1991&&provinceIn(life,['安徽','江苏'])||year===1998&&provinceIn(life,['湖北','江西','湖南','黑龙江']))&&countryside){
      if(atHome)family(.78);
      if(working)pay(.9);
      mood(-5);detail='连下了几天雨。粮袋垫上了砖头，旧照片也包好，搁到了柜顶。';
    }
    if(year===1995&&working&&publicJob(life)){health(3);mood(3);detail='头一个双休日，你六点就醒了。摸到床边那双鞋，又躺了回去。';}
    if([1997,1998].includes(year)&&coast&&trade(life)){pay(year===1997?.95:.88);detail='老客户来信，先退了半张订单。仓库门口的木箱慢慢堆了起来。';}
    if(year===1999&&age===18&&enrolled)mood(3);
    if(year>=2002&&year<=2005&&trade(life)){
      const translator=selected(life,'english',0);
      pay(translator?1.12:1.08);
      if(translator){
        record.origin='english';
        if(year===2002)detail='一批货的装箱单要赶在下班前译完。你认得那几个词，去年就写在那箱样品上。厂里给你加了翻译的工钱。';
      }
    }
    if(year===2003){
      if(frontline(life)){health(-3);mood(-4);detail='科室换了值班表。你把换洗衣服塞进袋子，托同事捎了句话回家。';}
      else if(customer(life)){pay(.88);detail=passenger(life)?'原本满座的几趟车，发车时还空着一大半。排班减了，收入也少了。':'有几个星期几乎见不到客人。月底发工资时，少了往常那份提成。';}
      else if(enrolled){mood(-3);detail='每天进校前先量体温。早读时，同桌隔着口罩朝你做了个鬼脸。';}
    }
    if(year===2006&&countryside){
      if(atHome)family(1.06);else mood(3);
      detail='柜底那张交农业税的旧票据没再添新的。家里打算把钱留下，修修房顶。';
    }
    if(year===2008&&provinceIn(life,['四川','甘肃','陕西'])){
      const near=['阿坝藏族羌族自治州','阿坝','绵阳','德阳','广元','成都','陇南'].includes(life.city);
      mood(near?-11:-4);
      if(near){health(-3);if(atHome)family(.88);}
      detail=near?'地震那天，你跟着人群跑到空地上。夜里余震一来，刚睡着的人又都坐了起来。':'你抄了张寻亲的电话号码，放在最显眼的地方。';
    }else if(year===2008&&life.city==='北京'){mood(5);detail='放烟花时，有人把小板凳搬到天台。楼下的欢呼声比电视里早了一拍。';}
    if([2008,2009].includes(year)&&trade(life)){
      const protectedJob=selected(life,'orders',1);
      pay(protectedJob?1:year===2008?.91:.84);
      if(year===2009&&selected(life,'orders'))record.origin='orders';
      if(!detail)detail=protectedJob?'原先的货改了包装，在国内找到了买家。这个月终于又发足了工钱。':year===2008?'国外的订单缩了。排班表上，周末那一列先空了出来。':'车间今年还没开满。你把发下来的工钱摊开，先挑出交房租的那一份。';
    }

    if(year===2018&&working&&life.income>60000)pay(1.01);
    if(year===2020){
      if(frontline(life)){health(-5);mood(-6);detail='排班改到第三回。家里人把洗好的衣服挂在了门把手上。';}
      else if(enrolled){mood(-4);if(low)study(-2);detail=low?'家里能听课的手机只有一部。白天大人要带出门，你等到晚上才补课。':'老师讲了十分钟，才发现没开麦。几十个人同时在小窗里打字提醒他。';}
      else if(customer(life)){pay(.72);detail=passenger(life)?'几条线都停了，问退票的电话还在响。排班表上，你的名字一下少了好几行。':counter(life)?'门店停了几个月。重新开门那天，你先把橱窗里的过年贴纸撕了。':'原先排满的几个月，预订一笔笔退了。你把下个月的开销重新算了一遍。';}
      else if(working&&!publicJob(life)){pay(trade(life)?.88:.94);detail='上班的头一天，工位上落了层灰。午休时大家都在算，这个月还能拿到多少。';}
      else mood(-4);
      if(atHome)family(low?.8:.92);
    }
    if(year===2021){
      if(enrolled&&age<=15){mood(3);detail='放学后多了一节托管课。好几天，你到家时已经写完作业了。';}
      if(customer(life)&&!selected(life,'storefront',0))pay(.9);
    }
    if(year===2022){
      if(frontline(life))health(-4);
      else if(customer(life)&&!selected(life,'storefront',0))pay(.87);
      else if(enrolled)mood(-3);
    }
    if([2021,2022].includes(year)&&counter(life)&&selected(life,'storefront')){
      record.origin='storefront';
      if(selected(life,'storefront',0)){
        detail=year===2021?'去年那本预订单又派上了用场。熟客隔着门接过袋子，照旧结账。这个月的工资一分没少。':
          '老客又带了新客来。一瓶酱油、一袋米，凑够一车才送。店里轮流送货，工钱照发。';
      }
    }
    if(year===2023&&customer(life)){pay(1.06);detail=passenger(life)?'客流回来得比预计快。春运刚开始，班表已经补了两次。':counter(life)?'又得排号了。你把收在抽屉里的号码牌翻出来，一张张理好。':'客人又多起来了。你把空白的排班表摊开，这回满满当当写了两页。';}
    if(year===2026&&/会计|财务|税务/.test(life.job?.title||'')){mood(-2);detail='开年第一张发票，隔壁组的小姑娘拿过来找你核了两回。';}
    if(['文化','体育','科技'].includes(calendar.get(year).category)&&age>=6&&age<80){
      const hobby=life.hobbies.join('、');
      if(year===1981||year===1983||year===2004||year===2012&&/书|文学|小说/.test(hobby)||year===1970&&enrolled)mood(3);
    }
    return {detail,effects};
  }
  function year(life,log,restricted=false){
    const entry=calendar.get(life.year);
    if(!entry||life.year>lastYear){delete life.chronicle;return;}
    if(active(life))return;
    const record=life.chronicle={year:life.year,index:life.log.length,pay:1,family:1,busy:false};
    const {detail,effects}=restricted?{detail:'',effects:[]}:adjust(life,record);
    if([2008,2015].includes(life.year)&&life.investments?.some(row=>row.product==='equity'))life.flags.marketShockAge=life.age;
    record.busy=!!detail||[1957,1966,1968,1976,1977,1989,1998,2003,2008,2020].includes(life.year);
    const local=!restricted&&glimpse(life,false);
    const story=detail||local||(!restricted&&life.age>=5&&(effects.length||record.busy||G.CNQueer.draw(life.seed,life.year*173)<.27)?entry.detail:'');
    log(life,'history',entry.title+'。'+story);
    const row=life.log[record.index];
    const origin=record.origin&&chosen(life,record.origin);
    if(origin)row.fromYear=life.born.y+origin.age;
    if(effects.length)row.effect=effects.join(' · ');
    if(!restricted)echo(life,log);
  }
  function childSupport(life,children=life.kids){
    if(life.year<2025)return 0;
    return 3600*children.filter(child=>child.alive!==false&&life.age-child.birthAge<3&&child.birthAge<=life.age).length;
  }
  function welcome(life,from){
    const amount=childSupport(life,life.kids.slice(from));
    if(!amount)return '';
    life.savings+=amount;
    if(life.finances?.year===life.year){
      life.finances.childSupport=(life.finances.childSupport||0)+amount;
      life.finances.balance+=amount;
    }
    return ' 今年的育儿补贴 '+amount.toLocaleString('zh-CN')+' 元也到账了。';
  }
  function cashFlow(life,daily){
    if(!active(life))return {historyIn:0,historyOut:0};
    const year=life.year;
    let historyIn=0,historyOut=0;
    if(year===1988||year===1989)historyOut+=Math.round(daily*(year===1988?.14:.09));
    if(year===2006&&life.rural)historyIn+=Math.round(daily*.05);
    if(year===2020||year===2022)historyOut+=Math.round(daily*.034);
    if(year===2008&&['绵阳','德阳','广元','阿坝'].includes(life.city))historyOut+=Math.round(daily*.14);

    return {historyIn,historyOut};
  }
  function settle(life){
    const record=active(life);
    if(!record)return;
    const row=life.log[record.index];
    const flow=life.finances;
    if(!row||!flow||flow.year!==life.year)return;
    const effects=[row.effect];
    if(flow.historyIn)effects.push('省下的开销'+deltaText(flow.historyIn)+' 元');
    if(flow.childSupport)effects.push('育儿补贴'+deltaText(flow.childSupport)+' 元');
    if(flow.historyOut)effects.push('额外开销'+deltaText(-flow.historyOut)+' 元');
    if(effects.some(Boolean))row.effect=effects.filter(Boolean).join(' · ');
    if(flow.historyIn||flow.historyOut)record.busy=true;
  }
  const chosen= (life,id)=>life.choices.find(item=>item.id==='history_'+id);
  function remember(life,hobby){
    if(!life.hobbies.includes(hobby))life.hobbies.push(hobby);
  }
  function cash(life,amount){
    life.savings+=amount;
    const bill=life.finances;
    if(!bill||bill.year!==life.year)return;
    const key=amount>=0?'historyIn':'historyOut';
    bill[key]=(bill[key]||0)+Math.abs(amount);
    bill.balance+=amount;
    if(amount<0)bill.expense-=amount;
  }
  function work(life,title,rate,sector='private'){
    const income=G.CNEconomy.startingPay(life,'skilled',rate);
    G.CNCareer.hire(life,{title,kind:'skilled',income,sector});
    delete life.employment.parentCheck;
    return G.CNEngine.money(life.income);
  }
  const encounters=[
    [1956,'names',6,17,'名字少了几笔','老师把简化字表贴在墙上。你在表里找到了一个熟人的姓，趴在墙边比画了好几遍。',[
      ['写两张字条，一张新写法，一张老写法','know',6,'识字','你把两张字条递过去。人家挑了笔画多的那张，说：“这个我认得。”'],
      ['回家教大人写','social',5,'教人认字','桌面上蘸水写的字干得快。大人学得也快，第二遍就写对了。']]],
    [1966,'textbook',10,20,'放在课桌里的那本代数','课停了。你回去取东西，桌肚里还有同桌借给你的代数书，许多页边上都写着小字。',[
      ['借着再看一阵，把题抄下来','know',7,'代数','一共抄了四十道。你把不会的那几道空着，想着以后再来问。'],
      ['去同桌家还书','social',5,'和同学一起读书','你在门外站了好久。同桌从里头把书接过去，隔了一会儿又塞给你下册。']]],
    [1970,'radio',7,24,'谁听见了那首曲子','人都挤在收音机旁。广播里说，刚才放的那段曲子是天上的卫星传回来的。',[
      ['问能不能借来看看收音机','know',6,'无线电','你趴在桌子上看刻度盘。转到最右边，还能听到一阵远远的戏。'],
      ['照着哼，唱给外头没听见的人','social',5,'唱歌','你唱到第三遍，门口卖糖的也跟着哼了起来。']]],
    [1981,'volleyball',7,27,'明天早上，谁带球','女排赢了。同学们借到一只旧排球，球场还缺一张网。',[
      ['带根晒衣绳去，谁也不许扣球','health',5,'排球','球打到绳子上，绳子松了。大家争了半天这球算不算过网。'],
      ['拿两本旧挂历翻比分','social',6,'球赛记分','第二局打完，隔壁班来问，下午能不能也把你借过去。']]],
    [1987,'novel',9,36,'借来的书明早要还','电视里的《红楼梦》刚演到一半。你借到了原著，翻了十几页，还在认大观园里的人。',[
      ['熬一会儿，先看看结局','know',5,'小说写作','第二天，你憋了一整天，谁来问都没把结局说出去。'],
      ['照着插图画一个人','happy',5,'人物速写','铅笔头磨秃了。你画的头一张像邻居，第二张才有点像黛玉。']]],
    [1996,'rail',12,32,'火车不再绕那么远','京九线通了。车站贴出一本新时刻表。跟你一起来的人拿着一张皱巴巴的纸，想知道半路要不要换车。',[
      ['替人查一遍，记下两趟慢车','know',6,'货运和排班','你在纸背面写清了站名。离开车站时，那人还在小声背。'],
      ['帮忙排队问个准话','social',5,'带人认路','等轮到你，售票员指了指下一扇窗：“那边刚加开了一趟，快去。”']]],
    [2001,'english',13,30,'一箱印满英文的样品','入世的新闻刚播了几天，街上小店就贴出招人抄英文标签的纸条。老板从盒子底下抽出一本旧词典。',[
      ['借词典，把标签上那几行译出来','know',7,'外贸英语','交稿前你又查了一遍。差点把“每箱十二件”写成了“每件十二箱”。'],
      ['帮老板给样品拍照编号','social',4,'商品摄影','洗出来的照片有一半反光。老板替你扶着白纸板，又拍了一卷。']]],
    [2008,'games',8,34,'楼下的电视机搬到了门外','北京奥运会开幕。小卖部老板架起了电视，想坐下看得自己带凳子。',[
      ['叫上几个熟人，边看边学解说','social',6,'体育解说','有人从楼上探出头来，问能不能小点声。你正要闭嘴，他说：“我说电视。”'],
      ['早点睡，明早约人跑步','health',5,'长跑','约好六点见，一共来了两个人。跑到第二圈，才发现对方穿的是凉鞋。']]],
    [2012,'library',10,53,'前面还有二十七个人','莫言获奖以后，图书馆那几本书都借光了。管理员把预约单递给你，问愿不愿意等。',[
      ['先借两本文学杂志，自己也动笔','know',6,'小说写作','你在杂志末页找到了投稿地址，抄了一遍，又工工整整抄到信封上。'],
      ['跟排队的人换着看手头的书','social',5,'读书会','说好看完再还。书读完了，你们又约了下一回。']]],
    [2023,'ticket',16,84,'出站口左手边第三根柱子','过去这几年，你和一个老朋友改了三次见面的日子。这回对方真把车票买好了，问你想吃什么。',[
      ['去接站，先把行李放家里','social',5,'和朋友逛街','隔着一排柱子，你先认出了对方走路的姿势。'],
      ['在家做一桌拿手菜','happy',6,'做饭','饭凉了热，热了又凉。开门第一句话，还是跟从前一样：“鞋别脱了。”']]]
  ];
  function moments(life,{dec,opt}){
    if(!active(life)||life.choices.some(item=>item.age>=life.age-3&&item.id.startsWith('history_')))return null;
    const row=encounters.find(([year])=>year===life.year);
    if(!row)return null;
    const [,id,from,to,title,text,options]=row;
    if(life.age<from||life.age>to||life.done['history_'+id])return null;
    if(id==='rail'&&!provinceIn(life,['北京','河北','山东','河南','安徽','湖北','江西','广东']))return null;
    if(id==='games'&&provinceIn(life,['四川','陕西','甘肃']))return null;
    if(id==='volleyball'&&!student(life))return null;
    if(id==='english'&&life.rural||id==='ticket'&&!life.friends.some(person=>person.alive&&life.age>=G.CNSociety.firstSeen(person)))return null;
    if(G.CNThreads.random(life,'moment')()>.62)return null;
    const decision=dec(life,'history_'+id,title,text,options.map(([label,key,gain,hobby,result])=>
      opt(label,({health:'健康',happy:'心情',social:'社交',know:'知识'})[key]+' +'+gain+'，记下兴趣“'+hobby+'”',()=>{
        life.stats[key]+=gain;remember(life,hobby);return result;
      })));
    decision.ambient=true;
    return [decision];
  }
  function decisions(life,{dec,opt}){
    const {year,age,stats}=life;
    if(!active(life)||life.retired||life.employment?.pending||life.choices.filter(item=>item.age===age).length>=2)return null;
    const occupied=life.choices.some(item=>item.age===age);
    const roll=key=>G.CNThreads.random(life,'history/'+key)();
    const offer=(id,title,text,options)=>{
      if(life.done['history_'+id])return null;
      return [dec(life,'history_'+id,title,text,options)];
    };
    if(year>=1968&&year<=1976&&!life.rural&&!life.town&&age>=19&&age<=22&&life.job&&
       !life.spouse&&life.edu.admission?.interrupted&&!life.done.history_country&&
       (age===19||year===1968)&&roll('country')<.67){
      const move=(title,ratio)=>{
        G.CNCareer.relocate(life,life.pref,life.city,true);
        life.flags.livesWithParents=false;
        return work(life,title,ratio);
      };
      return offer('country','出发前一晚','街道通知你去郊县插队。行李已经打好，带队的来问，队里刚好缺个记工的人，还有个跟农机师傅学活的名额。',[
        opt('把算盘带上，去记工分','搬到乡下，做记工员，知识 +6',()=>{
          const pay=move('生产队记工员',.93);stats.know+=6;remember(life,'珠算');
          return '你把头一天的工分从头加了三遍，差的那半分，原来漏在了自己名下。年收入约'+pay+'。';
        }),
        opt('带上旧工作服，跟师傅跑田头','搬到乡下，学农机，健康 −2，社交 +5',()=>{
          const pay=move('农机修理员',1.08);stats.health-=2;stats.social+=5;remember(life,'机械维修');
          return '第一回下田，新裤脚沾满了泥。师傅喊你到车斗上坐，顺路把附近几个村跑了个遍。年收入约'+pay+'。';
        })]);
    }
    const sent=chosen(life,'country');
    if(sent&&year>=1978&&year<=1980&&!life.done.history_return&&life.rural&&!student(life)&&
       !life.edu.funding&&!life.edu.admission?.restart&&!life.employment?.gov&&!life.spouse){
      const city=life.trail.findLast(point=>point.age<sent.age&&!point.rural)||life.trail[0];
      const local=sent.option===0?'仓库保管员':'车间维修工';
      return offer('return','箱子还放在床底下','当年一起下乡的人寄信说，他办完手续回了'+city.city+'。你也接到了通知。那边有个'+local+'的空缺，村里还有人学着接你的班。',[
        opt('把账和东西交清，回'+city.city,'回城换工作，原来的手艺用得上',()=>{
          G.CNCareer.relocate(life,city.pref,city.city,false,city.countySeat,city.town);
          const pay=work(life,local,1.13);
          return '箱子里的车票还夹在旧书里。来的时候写的是一座城，回去时倒过来了。你进了新单位，做'+local+'，年收入约'+pay+'。';
        },3),
        opt('把回城名额退回去，留下来','继续在村里生活，社交 +6',()=>{
          stats.social+=6;
          return '你把床底下那口箱子腾了出来。晚上，有人把一包新收的花生送到你家，说留作明年的种。';
        })]);
    }
    if(occupied)return null;
    if(year===1983&&age>=7&&age<=29&&roll('show')<.68){
      return offer('show','除夕，电视机前还差一条板凳','有电视的那户人家搬空了半间屋。有人把你往前让了让，后头几个孩子踮着脚，还是看不见。',[
        opt('让出位子，在门口听相声','记住段子，学着上台说，社交 +5',()=>{
          stats.social+=5;remember(life,'相声');
          return '你没看清演员长什么样。大年初一，倒能把逗哏捧哏都学上一段。';
        }),
        opt('去搬板凳，挨着调电视的师傅坐','学调天线，知识 +5',()=>{
          stats.know+=5;remember(life,'无线电');
          return '半夜里图像起了雪花。你照着师傅教的转了点方向，屋里十几个人齐声喊：“别动！”';
        })]);
    }
    if(year>=1992&&year<=1996&&(life.rural||life.town)&&age>=18&&age<=34&&life.job&&!life.spouse&&!life.kids.length&&
       !publicJob(life)&&!life.done.history_south&&life.savings>=G.CNPrices.cost(life,3600)&&year===1992+(life.seed%5)&&roll('south')<.68){
      const destination=life.city==='深圳'?'东莞':'深圳';
      return offer('south','还差一张去南方的车票','过完年，老乡又要去'+destination+'。他说厂里还缺一个人，住上下铺，工资比家里高，头两个月不一定能按时领到。',[
        opt('跟他走，进电子厂','花 '+G.CNEngine.money(G.CNPrices.cost(life,3600))+' 安顿，换城市、换工作，住厂里',()=>{
          cash(life,-G.CNPrices.cost(life,3600));
          G.CNCareer.relocate(life,'广东省',destination,false);
          const pay=work(life,'电子厂装配工',1.25);
          life.job.unitHousing=true;remember(life,'电子装配');
          return '你在饭盒底下刻了自己的名字。宿舍八个人，六只饭盒长得一模一样。新工作年收入约'+pay+'。';
        }),
        opt('先留在家，去镇上帮人收发货','保留原工作，学会验货，社交 +5',()=>{
          stats.social+=5;remember(life,'货运和排班');
          return '第一批南边来的货，你签收时拆开数了一遍。老乡在夹层里塞了一张合照，最右边站着个你认识的人。';
        })]);
    }
    if(year===1992&&life.job&&age>=23&&age<=46&&!publicJob(life)&&life.savings>=4000&&roll('stall')<.54){
      return offer('stall','批发市场腾了一间铺面','老同事想拉你去卖小百货。他出货，你出四千块押金，还得天天有人在铺子里。单位只给你三天时间答复。',[
        opt('辞掉现在的工作，合伙开店','押金 4,000 元，改做个体户，第二年看生意',()=>{
          cash(life,-4000);const pay=work(life,'百货店合伙人',1.08,'self');
          return '第一天一共卖出两条皮带。收摊的时候，你们把硬纸板翻过来，写上“还卖鞋油”。眼下估的年收入是'+pay+'。';
        }),
        opt('保留工作，休息日去帮忙进货','跟着学进货，健康 −2，社交 +4',()=>{
          stats.health-=2;stats.social+=4;remember(life,'进货和算账');
          return '凌晨四点的批发市场已经没地方落脚。你挨个记下供货人的名字，连同他家摊位前头摆的东西。';
        })]);
    }
    if(year===1995&&age>=10&&age<=24&&student(life)&&roll('computer')<.46){
      return offer('computer','机房门口排着队','周末开放的机房一共八台电脑。轮到你时只剩半小时，管理员说可以跟旁边的人共用一台。',[
        opt('跟旁边的人合打一张小报','学排版，知识 +6',()=>{
          stats.know+=6;remember(life,'电脑排版');
          return '你打标题，旁边的人盯着表。下机前最后一分钟，总算把挤到第二页的落款收了回来。';
        }),
        opt('把时间让给同学，去操场打球','健康 +4，社交 +3',()=>{
          stats.health+=4;stats.social+=3;
          return '一场球打完，那位同学跑过来，手里还举着一张带着油墨味的纸。';
        })]);
    }
    if(year===1998&&life.job&&age>=28&&age<=52&&!publicJob(life)&&life.job.sector!=='self'&&
       (life.flags.lastPromotionAge==null||age-life.flags.lastPromotionAge>=3)&&
       /厂|车间|车工|技工|纺织|供销社|仓库|装配|机械|钳工|质检|印刷|营业员|售货员/.test(life.job.title)&&roll('reform')<.48){
      return offer('reform','红纸贴在传达室旁边','单位要缩编。你在待分流的名单上找到了自己的名字。老师傅说他要留在厂里，哪怕换个工种也行。',[
        opt('转到后勤，先保住这份工作','收入下降，留下原单位工龄',()=>{
          const old=life.income;
          G.CNCareer.changeRole(life,'后勤保管员',old*.82);
          return '原先喊你师傅的那拨人，来领手套要先找你签字。新岗位年收入约'+G.CNEngine.money(life.income)+'。';
        }),
        opt('去再就业培训班，重新找工作','结束原工作，学会记账，明年可找新岗位',()=>{
          G.CNCareer.leave(life,1,'restructuring');delete life.employment.parentCheck;
          stats.know+=6;remember(life,'店铺记账');
          return '你把工牌放进抽屉，翻出一本只用了一半的练习簿。新的一页，先画上借贷两栏。';
        })]);
    }
    if(year===2008&&trade(life)&&life.job?.sector!=='self'&&!life.employment?.search){
      return offer('orders','还有两仓库的货','国外客户取消了订单。老板问谁愿意去跑国内的销路。原来那班人只留下几个值班的，明年还不一定能开满工。',[
        opt('接下值班，把空出的时间拿来上课','明年仍可能少拿工资，学仓储，知识 +7',()=>{
          stats.know+=7;remember(life,'仓储管理');
          return '仓库里有几百种相似的零件。上完课，你给它们编了号，头一次没靠老师傅就把账盘平了。';
        }),
        opt('跟着销售跑几个月，自己贴点路费','路费 '+G.CNEngine.money(G.CNPrices.cost(life,1200))+'，健康 −3，争取明年恢复收入',()=>{
          stats.health-=3;cash(life,-G.CNPrices.cost(life,1200));
          return '你把样品塞进旅行袋，跑到第三座城，终于有人愿意留一件摆在店里试试。';
        })]);
    }
    if(year===2020&&counter(life)){
      return offer('storefront','店里的电话总算响了','常客问，能不能先订好，约个时间来门口取。店里没有专人记单。老板想让你先试两个月。',[
        opt('把老客的号码挨个抄下来，接预订','社交 +6，健康 −3，今后两年少受停业影响',()=>{
          stats.social+=6;stats.health-=3;remember(life,'门店接单');
          return '晚上快十二点，你还在补单子。最后一行有位老客的备注：“不用回电话，早点睡。”';
        }),
        opt('照原来的班上，空下来给自己做饭','健康 +5，明后年收入还可能受影响',()=>{
          stats.health+=5;remember(life,'做饭');
          return '你第一次按自己的口味炖了一锅汤。喝了一碗，剩下的分成小份放进冰箱。';
        })]);
    }
    if(year===2020&&student(life)&&age>=10){
      return offer('lessons','老师把你留在了线上教室','你这周交了两份空白作业。老师说要是白天听不成，可以把讲题的声音单独录下来。',[
        opt('请老师录一下，晚上跟着补','知识 +10，健康 −2',()=>{
          stats.know+=10;stats.health-=2;
          return '一道题没听懂，你把那段拖回去听了四次。第五次，没等老师开口，你把答案算了出来。';
        }),
        opt('和同学约好，每天轮流给对方讲一道题','知识 +5，社交 +5',()=>{
          stats.social+=5;stats.know+=5;
          return '你们互相出题。对方刚说“这道很简单”，你就知道今晚这通电话短不了。';
        })]);
    }
    return null;
  }
  function echo(life,append){
    const follow=(id,category,text,tone='neutral')=>{
      const original=chosen(life,id);
      if(!original)return;
      const index=life.log.length;
      append(life,category,text,tone);
      if(life.log[index])life.log[index].fromYear=life.born.y+original.age;
      life.chronicle.busy=true;
    };
    const migration=chosen(life,'south');
    if(migration&&life.age===migration.age+2){
      if(migration.option===0&&life.job?.title==='电子厂装配工'&&life.job.sinceAge===migration.age){
        if(life.stats.know>=45||life.hobbies.includes('机械维修')){
          G.CNCareer.promote(life,'电子厂质检组长');
          follow('south','work','上回有批货退回来，你查出六个零件的编号印反了。新线投产，厂里让你带质检组，年收入涨到'+G.CNEngine.money(life.income)+'。','good');
        }else follow('south','work','宿舍换了两拨人，当年带你进厂的老乡也回去了。最近，隔壁车间常来找你带新人。');
      }else if(migration.option===1&&G.CNEngine.sameHome(life))follow('south','story','一辆货车停在门前。司机下车就问，谁是当年替人清点货物的那位？镇上的货站正想招人。');
    }
    if(life.year===1977&&selected(life,'textbook',0))follow('textbook','story','听说又能考大学了，你找到了抄在旧本子里的那四十道题。空着的几道，今天动笔居然做出来了。');
    if(life.year===1977&&selected(life,'textbook',1))follow('textbook','story','当年借你代数书的同桌托人捎话，问你还考不考。随信来了一张手抄的卷子，题号旁边，还是那一行行小字。');
    if(life.year===1982&&selected(life,'radio',0)){
      remember(life,'家电维修');
      follow('radio','story','十几年前，你只敢拧两下收音机的旋钮。这回你帮邻居换了根松动的线。第二天起，陆续有人提着收音机来敲门。');
    }
    if(life.year===2007&&selected(life,'rail')){
      follow('rail','story',selected(life,'rail',0)?'铁路提速，你把旧时刻表从抽屉里翻出来。原先记下的两趟慢车，一趟改了点，一趟已经找不着了。':
        '新时刻表刚贴出来，旁边有人小声问，去广州还得换车吗？这回不用排队，你指给他看，从这一行直着往下找。');
    }
    if(life.year===2012&&selected(life,'novel')){
      const wrote=selected(life,'novel',0);
      remember(life,wrote?'读书会':'插画');
      follow('novel','story',wrote?'读书会上有人聊起《红楼梦》，问谁头一遍就看完了。你举了手。等人家追问，又老实交代，头一遍只看了结尾。':
        '书店要办一场小画展。你把二十五年前画的两张黛玉一起拿去。来看画的人偏偏最喜欢第一张，说长得像自己邻居。');
    }
    if(life.year===2022&&selected(life,'games')&&!frontline(life)){
      const health=selected(life,'games',1);
      const key=health?'health':'happy';
      const before=life.stats[key];
      life.stats[key]=Math.min(100,before+3);
      follow('games','story',health?'北京冬奥会开幕那天，你翻出一张旧照片。那双凉鞋还在，穿凉鞋的人已经陪你跑过了好几双球鞋。':
        '冬奥会的电视声调得很小。你在旁边试着说了两句解说，有人把遥控器递过来：“你接着说，电视我给你静音。”');
      const gain=Math.round(life.stats[key])-Math.round(before);
      if(gain&&life.log.at(-1)?.fromYear===2008)life.log.at(-1).effect=(health?'健康':'心情')+' +'+gain;
    }
    if(life.year===1985&&selected(life,'show')){
      follow('show','story',selected(life,'show',0)?'街坊们又把小板凳摆出来。这回是看你跟搭档说相声。':'隔壁电视机没了图像，来敲门的人直接喊了你的名字。');
    }
    if(life.year===1993&&selected(life,'stall',0)&&life.job?.title==='百货店合伙人'){
      const succeeds=life.stats.social+life.stats.know+Math.floor(G.CNThreads.random(life,'shop')()*45)>=95;
      if(succeeds){
        G.CNCareer.changeRole(life,'百货店店主',Math.round(life.income*1.35));
        follow('stall','work','进的第一批货卖空了。老同事拿了分红去外地，你接下铺子，自己做了店主。年收入涨到'+G.CNEngine.money(life.income)+'。','good');
      }else{
        G.CNCareer.leave(life);delete life.employment.parentCheck;
        follow('stall','work','最后两箱货只好赔本处理。押金抵了欠租，你把卷帘门拉下去，又去找工作了。','bad');
      }
    }
    if(life.year===2022&&selected(life,'lessons',1))follow('lessons','story','两年前和你隔着屏幕讲题的同学来问，上次没做完的最后一道大题，你后来算出来了吗？');
  }
  function referrals(life,market){
    if(market.rural&&!selected(life,'south',1))return [];
    const paths=[
      ['south',1,9,'货站理货员','替老乡收发过货物'],
      ['english',0,12,'外贸跟单助理','译过样品标签'],
      ['english',1,12,'商品摄影助理','给样品拍过照片'],
      ['rail',0,15,'货站调度助理','熟悉铁路时刻表'],
      ['novel',1,12,'美工学徒','留有一册人物速写'],
      ['library',0,8,'图书校对员','投稿时留下的稿样'],
      ['radio',0,18,'无线电维修学徒','学过无线电'],
      ['reform',1,7,'门店记账员','再就业班老师介绍'],
      ['computer',0,13,'电脑排版员','机房里做过小报'],
      ['orders',0,7,'仓储调度员','仓库盘点和培训经历'],
      ['stall',1,8,'百货采购员','批发市场的熟人'],
      ['storefront',0,6,'门店运营专员','老客户的推荐'],
      ['show',1,15,'家电维修学徒','街坊介绍']
    ];
    return paths.flatMap(([id,option,years,title,source])=>{
      const moment=chosen(life,id);
      if(moment?.option!==option||life.age>moment.age+years||market.rural&&id!=='south')return [];
      return [{title,kind:'skilled',coefficient:1.18,source,age:moment.age,scope:'portfolio',home:G.CNEconomy.address(life)}];
    });
  }
  function connect(life,id,entry){
    if(!active(life))return;
    const previous=id==='history_return'?'history_country':
      id==='winterExam'?'further':
      life.year===1978&&(id==='winterResult'||id==='admission'||id==='major'&&!life.edu.funding)?'winterExam':
      id==='campusFamily'&&life.year<=1982?'admission':'';
    if(!previous)return;
    const origin=life.choices.find(choice=>choice.id===previous);
    if(!origin||origin.age>=life.age)return;
    const year=life.born.y+origin.age;
    if(previous==='further'&&(year<1966||year>1976))return;
    if(calendar.has(year))entry.fromYear=year;
  }
  function valid(life){
    if(life.log.some(row=>row.fromYear!=null&&(!Number.isInteger(row.fromYear)||row.fromYear<life.born.y||
       row.fromYear>=row.year||!calendar.has(row.fromYear))))return false;
    const record=life.chronicle;
    if(record==null)return true;
    if(!Number.isInteger(record.year)||record.year>life.year||!calendar.has(record.year)||!Number.isInteger(record.index)||
       life.log[record.index]?.year!==record.year||life.log[record.index]?.c!=='history'||typeof record.busy!=='boolean')return false;
    if(record.origin!=null&&!['english','orders','storefront'].includes(record.origin))return false;
    if(record.job!=null&&(typeof record.job!=='string'||record.job.length>100||!Number.isInteger(record.since)||record.since<0||record.since>life.age))return false;
    return [record.family,record.pay].every(value=>Number.isFinite(value)&&value>=.4&&value<=1.8);
  }
  G.CNHistory={startYear,lastYear,busy,birth,year,preview,decisions,moments,connect,referrals,childSupport,welcome,cashFlow,settle,valid,familyFactor:parentFactor,payFactor};

})(typeof window!=='undefined'?window:globalThis);
