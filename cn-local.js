/* 中国生活扩展：地域、成长、教育与家庭账本。全部概率、费用与城市分档均为游戏设定。 */
(function(G){
  'use strict';
  const D=G.CN_DATA,cap=(x,a,b)=>Math.max(a,Math.min(b,x));
  const culture={
    '北京市':['胡同口的早餐摊','一串糖葫芦','胡同里的树荫'], '天津市':['街边的煎饼摊','一套煎饼果子','海河边的晚风'],
    '河北省':['熟悉的面馆','一份驴肉火烧','老街上的烟火气'], '山西省':['巷口的面馆','一碗刀削面','晒着太阳的老院子'],
    '内蒙古自治区':['早起开门的早餐店','一碗热奶茶','夏日公园里的晚风'], '辽宁省':['热气腾腾的饺子馆','一盘家常饺子','暖和的屋子与窗外的雪'],
    '吉林省':['楼下的家常小馆','一碗热汤面','冬天踩雪的脚步声'], '黑龙江省':['熟悉的街角小店','一份红肠与热饭','冬夜窗上的冰花'],
    '上海市':['弄堂口的早餐店','一碗葱油拌面','梧桐树下的街道'], '江苏省':['巷口的小吃店','一碗热汤面','河边缓缓亮起的灯'],
    '浙江省':['早起开门的面馆','一碗热汤面','雨后街巷里的树影'], '安徽省':['街角的早餐铺','一碗牛肉汤','老街里慢慢醒来的清晨'],
    '福建省':['街边的家常小馆','一碗沙茶面','雨后散步时闻到的茶香'], '江西省':['热闹的早餐摊','一碗拌粉','晚饭后邻居的招呼声'],
    '山东省':['老街的早点铺','一份煎饼','集市里熟悉的乡音'], '河南省':['热气腾腾的面馆','一碗烩面','傍晚热闹起来的夜市'],
    '湖北省':['清晨的过早摊位','一碗热干面','早高峰里的早点香'], '湖南省':['巷口的粉店','一碗米粉','下过雨的街巷'],
    '广东省':['街口的粥粉面店','一顿慢慢吃的早茶','骑楼下躲过的一阵雨'], '广西壮族自治区':['街边的米粉店','一碗米粉','下过雨之后的清晨'],
    '海南省':['傍晚的小吃摊','一碗清补凉','旅行时吹过的海风'], '重庆市':['爬坡路上的小面馆','一碗重庆小面','两江边渐渐亮起的灯'],
    '四川省':['公园边的小吃店','一碗担担面','茶馆里坐着聊天的下午'], '贵州省':['雨后开门的小面馆','一碗肠旺面','山城街巷里拐过的弯'],
    '云南省':['清早开门的米线店','一碗米线','冬日里暖和的太阳'], '西藏自治区':['家人常去的小店','一杯热茶','晒着太阳的午后'],
    '陕西省':['熟悉的面馆','一碗臊子面','老街里来来往往的乡音'], '甘肃省':['早起营业的牛肉面馆','一碗牛肉面','清晨街头的热气'],
    '青海省':['家附近的早点铺','一碗酸奶','天气晴好时的散步'], '宁夏回族自治区':['家人熟悉的小吃店','一顿热腾腾的家常饭','老院子里说话的声音'],
    '新疆维吾尔自治区':['家门口的馕店','一块新出炉的馕','夜市里亮起来的灯']
  };
  const ruralStories={
    baby:['午后的太阳晒进院子，家人把你的小被子翻了个面。','家人推着你去村口接人。路还没走到头，熟悉的声音先传了过来。','赶集回来，家人把一只红色的布老虎塞进你怀里。','雨过以后，院子里都是湿泥土的气味。你醒了，听着屋檐慢慢滴水。'],
    child:['卖豆腐的人骑着车从巷口经过。你端着碗跑出去，回来时豆腐还冒热气。','村里的篮球场装了灯，你和同学打到天黑，才听见家人在路口喊你回家。','放学经过菜地，邻居摘了两根黄瓜，你带回家洗干净，和家人一人一根。','你陪家人赶圩，买了新鞋，还在摊位前挑了半天想看的书。'],
    teen:['镇上的公交收班早。你和同学一路小跑追车，上车以后忍不住笑起来。','要查资料，家里的网有些慢。村里的阅读室正好开着，你做完作业才回家。','学校组织了一场球赛，隔壁村来的球队打得很好。比赛后你们互留了联系方式。','暑假里，常年在外工作的邻居回来了。你们坐在门口乘凉，听他说厂里的见闻。'],
    young:['镇上的快递点新开了一家。下班后顺路取件，柜台边总碰到几个熟人。','集日下雨，卖油盐的摊主临时支了两层篷。你站在边下躲了一会儿雨，顺便替邻居捎了袋米。','村里的闲置校舍改成了活动室。周末有人打球，有人带孩子来翻书。','老同学回来接手奶奶的豆腐摊，你帮忙把出摊时间发给住得远的人。'],
    adult:['一场大雨冲坏了田边的小路。大家带着铁锹去清淤，忙了半天，回家时鞋底全是泥。','镇上卫生院开了夜间门诊，邻居在群里转发了时间，提醒大家别跑空。','村里商量给路口补几盏灯。你提出公交站也该有一盏，方便晚回来的人。','你在集市上碰见一位很久没见的熟人，买菜的工夫，两个人把近况都聊了一遍。'],
    old:['天刚亮，院子里已经暖了。你把昨晚泡好的豆子端出来，准备做全家都爱吃的那道菜。','快递员记得你家门牌，送来晚辈寄的包裹。你拆完先给对方发了条语音。','附近开了助餐点。你试着去吃了一回，回来路上认出两位多年未见的同学。','村里放露天电影。你搬了把椅子去看，散场时，新装的路灯一路亮着。']
  };
  const metros=new Set(['北京','上海','深圳','广州']);
  const hubs=new Set(['杭州','南京','苏州','厦门','宁波','成都','武汉','西安','天津','重庆','长沙','青岛','福州','合肥','济南','郑州']);
  function cityProfile(l){
    return G.CNEconomy.profile(l);
  }
  const isDependent=l=>(l.age<18&&!(l.age>=16&&l.flags.earlyWork&&l.job))||!l.job&&!l.retired&&['baby','elem','jhs','hs','voc','training'].includes(l.edu.stage);
  function familyLabel(l){return l.wealth>.65?'条件宽裕的家庭':l.wealth<-.6?'需要精打细算的家庭':(l.rural?'普通的农村家庭':'普通的工薪家庭');}
  function parentName(r,sex,born){
    const old=born<1960&&G.CNSociety?.givenNames?G.CNSociety.givenNames(born,sex):D.parentNames[sex],recent=sex==='M'?['宇','浩','俊杰','晨','子航','佳明','嘉诚','文博','志远','泽','阳','凯']:['欣怡','佳宁','晓雨','悦','婷','文静','思敏','嘉怡','晓彤','颖','璐','慧'];
    return r.pick(born>=1985?recent:old);
  }
  function normalize(l){
    l.flags=l.flags||{};if(l.retired&&l.focus==='事业')l.focus='平衡';l.fam=l.fam||{};l.actions=l.actions||[];l.fam.siblings?.forEach(s=>{s.sex=s.sex||(D.given.M.includes(s.name)?'M':'F');});l.finances=l.finances||null;
    l.origin=l.origin||{settlement:l.birthTown?'镇区':l.rural?'乡村':'城区',family:familyLabel(l)};
    l.studentDebt=Math.max(0,l.studentDebt||0);l.careerYears=l.careerYears||0;l.careerIncome=l.careerIncome||0;
    for(const [k,sex] of [['father','M'],['mother','F']]){
      const p=l.fam[k];if(!p)continue;
      p.sei=p.sei||(sex==='M'?l.name.sei:D.surnames[(l.seed+7)%D.surnames.length]);
      if(!p.alive&&p.deathAge==null){const e=l.log.find(e=>e.c==='family'&&e.t.includes(k==='father'?'父亲':'母亲')&&e.t.includes('去世'));p.deathAge=p.age0+(e?.age??l.age);}
    }
    if(l.spouse&&!Number.isFinite(l.spouse.income)){
      const years=Math.max(0,Math.min(15,l.age+(l.spouse.ageDiff||0)-22));
      const factor=.52+.48*G.CNQueer.draw(l.seed,51770+(l.spouse.marriedAge||0))+.011*years;
      l.spouse.income=Math.round(G.CNEconomy.profile(l).wage*factor);
      l.spouse.eraAdjusted=true;
    }
    if(l.debt>0&&!l.mortgage&&!l.properties){l.mortgage={balance:Math.max(0,l.debt-l.studentDebt),rate:0,yearsLeft:Math.max(1,Math.ceil(l.debt/18000)),annualPayment:18000,legacy:true};}
    G.CNAssets.normalize(l);G.CNQueer.normalize(l);G.CNCareer?.normalize(l);G.CNSociety?.normalize(l);G.CNFamily?.normalize(l);G.CNPension.normalize(l);G.CNStudy.normalize(l);G.CNFinance.normalize(l);if(l.job&&!l.retired&&l.job.sector!=='self')l.income=Math.max(G.CNCareer.floor(l),l.income);
    return l;
  }
  function init(l){
    normalize(l);const r=l.r;
    l.fam.father.name=parentName(r,'M',l.born.y-l.fam.father.age0);l.fam.mother.name=parentName(r,'F',l.born.y-l.fam.mother.age0);
    l.fam.mother.sei=r.pick(D.surnames);
    if(l.rural)r(); // 保持旧种子的后续抽样顺序。
    l.flags.livesWithParents=l.villageFamily?.away.length!==2;l.fam.siblings.forEach(s=>{s.sei=l.name.sei;});
    return l;
  }
  // 问询或重开选择时沿用同一次人生的邀请，不推进年份随机数。
  function childhoodPick(l,salt,items){
    return items[Math.floor(G.CNQueer.draw(l.seed,salt)*items.length)];
  }
  const toddlerScenes=[
    {at:1,title:'今天想自己吃',text:'平时都是大人喂你。今天碗边多放了一把短勺，你伸手就拿到了。',options:[
      ['舀一口试试','know','第一勺到了围兜上。第二勺你把手腕抬高一点，总算送进了嘴。'],
      ['把勺子递给大人','social','大人舀一口，你也要舀一口。轮到你的时候，大人就把碗朝你推近一点。']]},
    {at:1,title:'只找着一只袜子',text:'大人说该出门了。你手里抓着一只袜子，床边那只怎么也看不见。',options:[
      ['掀开被角摸一摸','know','你摸到个软软的小团。那只袜子刚才被你踢到被子里了。'],
      ['把这只举起来给大人看','social','大人顺着床沿找了一圈，在你腿后面摸出另一只。你把两只都递了过去。']]},
    {at:1,title:'门后有个人在躲',text:'大人探出半张脸，看见你抬头就躲了回去。你还能看见门底下那双拖鞋。',options:[
      ['盯着门后等','know','拖鞋动了一下。你刚要伸手指，大人就从原来的地方探了出来。'],
      ['把自己的眼睛也盖上','happy','你捂住脸。手指一张开，大人也用两只手挡着眼睛，和你一起笑。']]},
    {at:1,title:'球在沙发那一头',text:'你坐在沙发旁。大人把布球放到另一边，离你的手还差一点。',options:[
      ['扶着沙发慢慢挪过去','health','走到中间，你坐下歇了一次。再站起来挪了两步，手终于碰到布球。'],
      ['拉着大人的手过去','social','大人把手伸过来。你一手牵着，一手去够，球拿到了还不肯松手。']]},
    {at:1,title:'手机里有人喊你',text:'在外地工作的家人打来视频。身边的大人把手机拿低一点，屏幕那头叫了好几遍你的名字。',fits:l=>l.villageFamily?.away.some(k=>l.fam[k].alive),options:[
      ['朝手机挥手','social','你把手举到镜头前。对方看清以后也举起手，动作比你还大。'],
      ['挨着大人听一会儿','happy','你把头靠到大人的胳膊上。屏幕里的人又叫了你一声，这回你没有乱动。']]},
    {at:2,title:'窗外是谁在敲东西',text:'窗外响两声轻的，再响一声重的。你听了几遍，大人问要不要下去看看。',options:[
      ['下楼，等它再响一次','know','你在门口听清了轻重。回来你拿勺背敲桌子，也敲了两轻一重。'],
      ['牵着大人的手站一会儿','happy','你们等到那串声音停了才回屋。上楼时，你还特地回头听了一次。']]},
    {at:2,title:'两个杯子长得太像了',text:'你刚要喝水，才发现自己的杯子旁边还有个同色的。平常握的把手都朝着墙。',options:[
      ['转过来找贴纸','know','你认得杯把旁那只小兔。后来大人把杯子挪到上层，你还是挑得出来。'],
      ['指给大人，请他帮你找','social','大人把两个杯子都转过来。你指中带贴纸的那个，接过来喝了水。']]},
    {at:2,title:'别让布熊从椅子上滑下去',text:'吃饭前，你把布熊放到旁边的空椅子上。手一松，它就顺着椅背滑到地上。',options:[
      ['折起围兜，垫在它背后','know','垫一层还是会滑。你又把围兜折了一下，这回布熊坐住了。'],
      ['请身边的大人抱着布熊','social','大人把布熊架在膝上。你给它找了把空勺，轮到它的时候，大人真装作喂了一口。']]},
    {at:2,title:'雨衣扣到一半，发现扣错了',text:'外面在下雨。你自己扣了几颗雨衣的扣子，扣到下面，右边还多出一颗。',options:[
      ['解开，从最下面重新扣','know','这次你先对齐衣角。扣到领口时，两边总算没有多出来。'],
      ['让大人帮忙对齐第一颗','social','大人捏住两边的衣襟。第一颗扣响以后，剩下几颗你接着自己扣。']]},
    {at:2,title:'豆子滚出篮子了',text:'院里在晒豆子。大人一翻竹匾，有几颗滚到了地上。你蹲下去，豆子又从手边溜走了。',fits:l=>l.rural,options:[
      ['用大勺子把豆子舀回来','know','你把勺贴得低一点，一次就舀了好几颗。走回去时，这回没再掉。'],
      ['找个小碗，请大人留块地方','social','大人把簸箕推到你跟前。你一颗颗攒进碗里，最后一起倒回去。']]},
    {at:2,title:'这页轮到谁学小狗叫',text:'家里比你大的孩子在读图画书。一翻到小狗那页，就冲你汪了一声。',fits:l=>l.fam.siblings.some(p=>p.alive!==false),options:[
      ['指着小狗，也学一声','know','后来又翻到小狗，你不用等对方开口就认出来了。'],
      ['往边上坐一点，一起翻书','social','你挪出半个位置。对方翻页时，两个人都能看见纸上的图。']]}
  ];
  function kindergartenYear(l,log){
    const start=G.CNQueer.draw(l.seed,0x4b494e44)<(l.town?.72:.87)?3:4;
    if(l.rural||l.age<start||l.age>4||l.edu.label==='幼儿园')return;
    l.edu.label='幼儿园';
    const entries=[
      '幼儿园开饭前，老师问谁还要汤。有个小朋友把手举得老高，另一只手还拽着快掉下桌的勺子。',
      '送你来的人放下被子要走。老师指给你看放学开的是哪扇门。到了下午，你认出的第一样东西是家里那把伞。',
      '老师点名，你先举了手。隔壁的小朋友小声提醒：“要喊到。”下一回轮到他，他光顾着提醒你，自己忘了喊。',
      '午饭前要自己搬椅子。有人端来两把，叠在一起拔不开。最后老师把手伸到椅腿中间，帮他们分开了。',
      '入园头几天，家里天天从书包里拿出没换过的鞋。老师后来把室内鞋放到了门边，进门就能看见。',
      '老师教大家洗手，水开得猛了，最先排到的人湿了袖口。后面的人看着，一上前就先往后退半步。',
      '午睡刚结束，有个小朋友穿着一只园里的拖鞋和一只自己的鞋，沿着床尾问那只是谁的。',
      '家里接你晚了几分钟。老师让你在门卫室门口等，那儿有一本登记簿，每来一个家长就划掉一个名字。',
      '操场上吹肥皂泡，风转过来，全飘到靠墙站的那排。平常不爱追的人伸手一接，袖子上沾了好几个小水圈。',
      '老师发纸过生日用。一个小朋友说自己已经四岁了，旁边的人举着五根手指说：“我马上就五岁，差一点。”',
      '门口那辆红色玩具车只有一个座。头一回说好轮流坐，等轮到最后一个小朋友，收玩具的铃已经响了。',
      '放学下起雨。门口都是伞，老师叫了两遍名字，你才看见家里人蹲下来，从伞底下朝你招手。'
    ];
    log(l,'school',childhoodPick(l,0x4b494e54,entries),'good');
  }
  const preschoolScenes=[
    {title:'快递箱今天先别扔',text:'大人拆完快递，问地上的大箱子还要不要。你蹲进去试了试，正好能坐下。',options:[
      ['拿纸当钱，在箱子里开个摊','social','你请家里人来买假装做的糖。大人拿了一张大纸当钱，你找给他两张小的。'],
      ['请大人帮你开道门，试试箱子会不会倒','know','门开到边上时箱子会塌。你留下两侧的纸板，只从中间掀起一块。'],
      ['抱个垫子进去坐一会儿','happy','你把垫子挤进纸箱。家里人路过问人呢，你从纸板上面露出半张脸。']]},
    {title:'叶子船被石头拦住了',text:'雨刚停，路边还积着水。你把一片叶子放进水里，它刚漂一小段就撞上石头。',options:[
      ['轻轻拨水，接着看它怎么漂','happy','你把水朝边上一拨。叶子绕过石头，漂到有两片树叶的那头。'],
      ['请旁边的小朋友搭一座桥','social','你扶住扁木片，对方拿了两块石头垫在下面。松手的时候，桥没掉下去。'],
      ['看看水为什么流不走','know','你蹲下来挪了一块石头。一边的水能绕过去，另一边的叶子一直卡着。']]},
    {title:'床单后面要演一出戏',text:'两把板凳架起一块旧床单。小伙伴把布偶摆到帘前，问这回谁来演。',options:[
      ['自己给布偶编一段','happy','你的布偶找不到家。你把一只长袜套上手，让它带布偶走过那条假装有水的河。'],
      ['和小伙伴轮流演','social','你上台忘了下一句。台下的小伙伴小声补了一句，正好接住了戏。'],
      ['找积木垫稳板凳','know','布帘一扯，凳腿就翘起来。你换了一块薄积木垫在下面，再拉的时候凳子没动。']]},
    {title:'积木没动，影子换边了',text:'上午你把积木摆在窗台上。下午过来看，积木还在原处，影子却跑到了另一边。',options:[
      ['在地上画两笔记住位置','know','第二天上午，你顺着第一个记号找，影子又回到了原来那边。'],
      ['和旁边的人用手做个鸟影','social','你负责扇翅膀，对方把手指捏成嘴。挪过几次，两部分总算接上了。'],
      ['待在窗边看它能伸多长','happy','影子越伸越远，最后碰到了墙角。等那块墙也暗下来，你才起身。']]},
    {title:'饭碗边上有三粒豆子',text:'帮大人捡豆子时，你拣出三粒不一样的。一粒绿，一粒有斑点，还有一粒最小。',options:[
      ['用湿纸包住，过几天去看','know','你每天摸一下纸，干了就添水。其中一粒先裂开，露出一点白芽。'],
      ['跟小伙伴摆摊换豆子','social','对方挑了绿的。你俩数清各有几颗，用纸给两个摊位各写了个名字。'],
      ['拿来摆个小人脸','happy','最小那颗摆在下面当嘴。大人来收碗时，你请他先猜这是个什么表情。']]},
    {title:'跑了半天，风车只动一下',text:'你一手举着纸风车跑出门。跑到墙边，纸叶只晃一下就停了。',options:[
      ['看看是不是有一片纸折得太紧','know','你把贴着轴的那片纸掰开一点。走回有风的地方，它这才转起来。'],
      ['和小伙伴各试一条路','social','你们同时跑到台阶前，比哪只先转。再换个方向试，赢的就换了人。'],
      ['把风车插好，等一阵再看','happy','你把它插在门边的花盆里。后来风从巷口吹过来，纸叶转得沙沙响。']]},
    {title:'扣子从哪件衣服上掉的',text:'家里收衣服，翻出一盒旧扣子。一颗扣子方方的，你在谁的外套上见过它。',options:[
      ['按两个孔和四个孔分开','know','你原来以为大的就多两个孔。分到最后，一颗小扣子还排在四个孔那边。'],
      ['请家里人挑一颗，说说认不认得','social','有人一下认出那颗方扣子，说这是以前那件旧外套上的。那件衣服搬家时也没扔。'],
      ['拿扣子在纸上摆一幅图','happy','最大的当太阳，小的挨着排成河。拿起纸之前，你先叫人来看。']]},
    {title:'领画时，多出来一张写着你的名字',text:'家长来接人，老师把墙上的画一张张发下去。你分到两张，一张是公交车，一张是个骑车的人。',fits:l=>l.edu.label==='幼儿园',options:[
      ['把有歪轮子的那张指出来','know','你记得画错了后轮，又用蓝蜡笔描过。老师翻到背面，蓝印也在同一个位置。'],
      ['问旁边的同学认不认得另一张','social','他说那是骑车去买菜的爷爷。你们一起把那张画还给老师，请她把名字换回来。'],
      ['把自己的画留给家长看','happy','你从公交车前门讲到最后一扇窗，连谁坐在哪都记得。老师听到一半，就知道哪张归你了。']]},
    {title:'小被子折好一边，另一边又掉了',text:'午睡起床，老师请大家自己叠被子。你拽回床下的那一角，刚叠好的部分又散开了。',fits:l=>l.edu.label==='幼儿园',options:[
      ['先把两个角捏到一起','know','两个角对上以后，整条被边平了。你再折一回，终于能放进自己的格子。'],
      ['叫旁边的小朋友帮你拉一头','social','对方拉上面，你拉下面。你的叠好以后，你也过去帮他收了被角。'],
      ['把枕头放好，请老师搭把手','happy','你给枕头留出位置。老师扶住一头，你自己把另一头折了进去。']]},
    {title:'剪到耳朵旁边有点痒',text:'理发师给椅子加了一块坐垫，拿着剪刀站到你耳边。镜子里，你能看到大人一直在旁边等。',options:[
      ['指着推子问「这是什么？」','know','理发师把推子拿远一点，让你先听了听声音。剪到耳朵旁边时，还是能听见嗡的一声。'],
      ['说「痒，等一下」','social','理发师停下来，用刷子扫掉你脸边的碎头发，又问了一声「好了吗？」'],
      ['接着看镜子','happy','剪完后，理发师拿来一面小镜子。大镜子里面一下有了两个你的后脑勺。']]},
    {title:'借画册，要自己签名字',text:'你挑了本想带回家的画册。管借书的大人把卡递给你，说这格写借书人的名字。',options:[
      ['照着自己的名签慢慢写','know','最后一笔伸到格子外面去了。还书那天，你一看就认出这一栏是自己写的。'],
      ['和也来借书的人互相看看封面','social','对方那本书有一页能揭开。你们各自借回去，约好下回见面交换看。'],
      ['换一本光看封面就喜欢的','happy','你抱着新挑那本回去。睡觉前，大人念给你听，你还翻回那一页看了两遍。']]},
    {title:'两只鞋穿反了',text:'鞋是你自己穿的。刚走过门垫，就发现左右脚都在挤小脚趾。',options:[
      ['脱下来，看鞋尖分别往哪边弯','know','换过来以后，两边魔术贴都扣到了外面，挤脚的地方也松了。'],
      ['请旁边的大人扶着你换','social','你一手抓住大人的手腕，自己松开鞋带。换好才松手，走两步让他看。'],
      ['换好以后在门口走一圈','health','你踩过门垫，再原路走回来。鞋跟这回没掉下去。']]},
    {title:'今天轮到你自己付钱',text:'大人给你一枚硬币，让你自己跟摊主买吃的。前面的人一走，就轮到你了。',options:[
      ['先问多少钱，再把硬币递过去','know','摊主把找的钱放进你手心。你数了一遍，回去还能说清买的东西花了多少。'],
      ['告诉摊主自己想买哪一个','social','摊主没听清，蹲下来请你再说一遍。接过纸袋时，你也记得说了谢谢。'],
      ['挑想吃的，跟大人分一份','happy','两小块没分得一样大。你把大的递过去，走到半路又问能不能尝一口。']]},
    {title:'院门口只有一张小凳子',text:'你跑到门口想歇脚。小伙伴先坐下了，旁边倒有一条落了灰的石凳。',options:[
      ['找块布，把石凳擦出两个位置','know','你擦了石凳最平的那一段。小伙伴搬过来坐，原来那把凳子就空了。'],
      ['商量数到十就换一个人','social','轮到谁就从头数一遍。数了两回，你们已经能认真听完对方数到十。'],
      ['在台阶上坐下，等人过来','happy','你挑了块晒得到太阳的台阶。有个刚跑过的人回来坐下，也把脸朝向了太阳。']]},
    {title:'叶子底下的菜不一样',text:'大人说刚浇过水，别踩到地里。你沿田埂走，发现有一垄叶子贴得特别低。',fits:l=>l.rural,options:[
      ['蹲下来，看看两种叶子哪儿不一样','know','你发现挨着地的叶子更圆。大人指给你看，另一垄的叶子下面露着长长的茎。'],
      ['指给小伙伴看，从哪条田埂绕','social','你们专挑干的地方走，前面的人走到岔口就站住等另一个。'],
      ['先把空篮子带回家','health','你两手把篮子提离地面，走到院里，把它挂回了原先那个钉子。']]},
    {title:'提早回来的人在门口叫你',text:'平常在外工作的家人提早回来了。声音一听就认得，站到你面前，你一时又不知道从哪句讲起。',fits:l=>l.villageFamily?.away.some(k=>l.fam[k].alive),options:[
      ['把攒下来的几张画拿来','social','你一张张说画的是谁。听到最后一张，对方问能不能带上车，到了外地再看。'],
      ['请对方陪你玩一会儿积木','happy','对方坐下来帮你搭屋顶。搭到一半，你终于问出了晚上能不能多待一会儿。'],
      ['在日历上找下一次放假的格子','know','下次还不能确定哪天回来。你先把放假那一周圈出来，大人答应有消息就告诉你。']]}
  ];
  const schoolScenes=[
    {title:'班报还缺最后一栏',text:'班主任说下午要贴新班报。最后一栏还空着，同学们正找能放进去的东西。',options:[
      ['采访门卫，问他为什么总来得最早','social','你问了才知道，他早到是为了开门让值日生进来。班报贴出来那天，他过来要了一张。'],
      ['画一段等车的漫画','happy','你画了三个在雨里等车的人，只有一个带伞。同学能看出谁把伞让了出去，就没再加对白。'],
      ['写一条借书通知，放一本书给大家换着看','know','借阅表第一天就有人签字。你的书还来时，里面夹着同学推荐的另一本。']]},
    {title:'没人认得窗边这棵苗',text:'教室窗台上的旧花盆冒了芽。有人猜是之前班里种的豆子，有人说自己撒过花种。',options:[
      ['隔几天画一次叶子','know','画到第四张的时候，你才注意到，一边的叶子比另一边长得快，那一边正对着窗户。'],
      ['和同桌商量轮着浇水','social','你们各记一周。窗台漏进雨的那天，轮到浇水的人先来问要不要跳过。'],
      ['把花盆交给想照看的同学，去操场踢球','health','同学答应放学关窗前来看一眼。你到了操场，和人拿两件外套摆了个球门。']]},
    {title:'下雨，十分钟课间都在教室里',text:'课间跑不出去。有人把两张空桌并起来，问现在能玩点什么。',options:[
      ['拿纸团和尺子办一场桌上球赛','social','第一回纸团掉下桌，谁也不承认出界。你们拿尺量了边线，重新开球。'],
      ['写个谜语让同学猜','know','前两次大家都猜到了另一个东西。你补上一句话，第三次终于有人猜中。'],
      ['到窗边听不同地方的雨声','happy','你分出了雨落在玻璃和水桶里的声音。上课前，你各在本上写了一行。']]},
    {title:'周四两个人都不能值日',text:'值日表上周四排了两个人。一个得赶车，一个当天要去看牙，教室总得有人扫。',options:[
      ['分别问谁愿意跟他们换','social','有人能替周四，但周五得早走。你把两天的名字一块换了，几个人都知道了。'],
      ['分清哪些活可以早一点做','know','你把倒垃圾和擦黑板分开写。有一个人上完最后一节课就能擦黑板，不耽误赶车。'],
      ['自己先把桌椅摆完再走','health','你和另一个值日生把桌脚对回原来的位置。走的时候，那两个人也已经扫完地。']]},
    {title:'广播的谜底要等到第二节课后',text:'午间广播念了道谜语。老师把谜面写在黑板上，猜到的人可以先把答案折好。',options:[
      ['把每个答案跟谜面对一遍','know','有一个答案前两句都像，第三句怎么都对不上。你把它划掉，只留了后来公布的那个。'],
      ['听听同桌是怎么猜的','social','平时不大说话的同桌指给你看，一个字有两种读法。你们听到答案才知道他想对了。'],
      ['记下班里那个逗大家笑的答案','happy','公布答案时，同桌还在念你们班猜歪的那条。你抄了一份，夹进带回家的练习册。']]},
    {title:'书包里多了一双一模一样的手套',text:'放学收东西的时候，窗台上有两双黑手套。坐前面的同学翻了两回抽屉，说自己那双不见了。',options:[
      ['翻过来看看有没有记号','know','有一双右手的边缝是蓝线补的。前桌一看那道线，说他爷爷补的时候还问过他介不介意。'],
      ['拿着两双去问前桌','social','前桌戴上试了试，往下拉的时候露出一截红绳。他说这就是自己那双，家里怕又丢才拴上的。']]},
    {title:'接力赛少了一个人',text:'要跑第二棒的同学今天没来。体育老师问谁愿意先在操场试一趟，还得和后面的人对一下交棒的位置。',options:[
      ['我跑这一棒','health','第一次伸手太早，棒子掉了。你们在地上找了一道线，第二次都跑到那儿才交。'],
      ['帮他们站远一点看怎么交棒','know','你站到弯道外面，提醒大家接棒时别一起往里挤。下一趟，后面那个人也能放开跑了。'],
      ['去问上回跑过的人肯不肯补上','social','那位同学原来说腿酸。听说只跑一小段，放下水杯先跟你来试了一趟。']]},
    {title:'语文书里夹着一张去年春游的小票',text:'借来的书翻到一半，掉出一张小票。背面用铅笔写了「回车上记得叫我」。发书的老师问，是不是上届同学留下的。',options:[
      ['看票上的日期，问老师那天去哪了','know','老师看了一眼说，那趟车绕了一个小时才到。你再翻回那页，发现书角还折着。'],
      ['交给认识上届同学的人','social','隔壁班有人认得那句字。下午他来还书，说票上的人已经换到另一所学校了，想把那张票夹在信里寄过去。']]},
    {title:'等小巴时，书包落在小卖部',fits:l=>l.year>=1985&&(!!l.town||l.rural),text:'车在镇口等人。临上车，同行的同学才发现书包还在刚才买饼的小卖部，跑过去一趟不一定赶得回来。',options:[
      ['和司机商量等半分钟','social','司机把门先开着。你站在台阶边，看到同学从路口跑回来，书包的拉链还敞着。'],
      ['请店主先收好，明早上学再取','know','同学隔着车窗喊了声“蓝的”。第二天店主把包放在柜台里，还问里面有没有夹当天要交的作业。']]},
    {title:'教室外来了几盆别人不要的葱',text:'有人搬家，留了几盆东西在学校门口。老师捧来一盆，问值日的人这周愿不愿照顾一下。',options:[
      ['问食堂阿姨该放在哪儿','know','阿姨先掐掉了软的叶子，把盆挪到有光的地方。几天后你去看，盆边又冒出两根细的。'],
      ['请同桌一起管，轮到谁就画个勾','social','头一天两个人都浇了水。后来谁先浇过，就把盒子转到写了「已浇」的那一边。']]},
    {title:'午饭后赶不上修鞋的人收摊',fits:l=>!l.rural,text:'同学开胶的鞋底一路响到校门口。修鞋的人下午就收摊，你们要是去一趟，可能赶不上进教室前的铃。',options:[
      ['陪同学去，先问老师能不能晚两分钟','social','老师让你们走有红绿灯的路。鞋一粘好，你们在最后的铃声里进了楼。'],
      ['先借双备用鞋，放学一起去修','know','体育器材室还有一双旧运动鞋。大了一码，同学把两边鞋带都打了两个结。']]}
  ];
  const childhoodStats={know:'知识',happy:'心情',social:'社交',health:'健康'};
  function sceneDecision(l,id,scene,{dec,opt}){
    const options=scene.options.map(([label,stat,result])=>opt(label,childhoodStats[stat]+' +3',l=>{
      l.stats[stat]+=3;
      return result;
    }));
    return dec(l,id,scene.title,scene.text,options);
  }
  const clubGroups=[
    [
      {name:'足球',start:'去踢一场球',first:'你们拿两个书包当球门。你第一脚打在墙上，守门的同学把球踢回来，说这球不算，再来。',invite:'周六有个空场地，几个常来踢球的人说想约场比赛。两边都差人，名单还没凑齐。',project:'约朋友组一支球队',echo:'去年一起踢球的人又来了。你在人群里认出当时的九号，号码是你们用笔写在球衣上的。'},
      {name:'跳绳',start:'跟着学花样跳绳',first:'你第一次换手没绊到脚。同学还照老样子数着拍子，直到你又跳了一轮才发现成功了。',invite:'运动会有个双人节目的位置。常跟你练绳的同学想把你们都会的几组动作接起来。',project:'一起编一段双人跳绳',echo:'你们还记得去年最后一拍怎么踩。这次跳完绳，两个人转过来击了下掌。'},
      {name:'定向运动',start:'参加巷子里的寻宝赛',first:'最后一站在你天天经过的那条巷子。你从另一头进去，绕到熟悉的门牌前，才看见藏着的标记。',invite:'这次轮到你们组出寻宝题。伙伴问你还记不记得上回藏东西的地方。',project:'替下一组人藏好线索',echo:'你跟着试走的人走了一趟。两个人在同一个路口转错了，你把纸条从树背后挪到了树杈上。'}
    ],
    [
      {name:'阅读',start:'参加图书交换',first:'你在书签上写了一句开头，把结局藏着没说。下课就有人来借，还问有没有第二册。',invite:'借过你书的同学周末要办交换会，问你能不能一起登记，也带几本愿意换出去的书。',project:'筹办一次旧书交换',echo:'有人把一张书签夹进你那本书里。背面写着他最喜欢的一句，还标了页码。'},
      {name:'自然观察',start:'认一认路边的鸟和草木',first:'你把路边两种很像的叶子画下来，拿去问了种树的人。这才知道，天天经过的那两棵其实不是同一种。',invite:'同学想知道那排树什么时候长第一片叶子。你手头有去年画的图，可以约人再走几趟，记下日期。',project:'做一本四季观察册',echo:'还是那棵树，你在同一根枝条上找到了新芽。拿出本子对了日期，比去年早几天。'},
      {name:'小制作',start:'搭一个能转动的小装置',first:'你发现纸轮每转半圈就会蹭到边框。把轴往外挪一点后，用手轻拨就能转好几圈。',invite:'你从旧玩具里拆出一个还能用的开关。床边晚上太暗，正缺一盏伸手能开的灯。',project:'用旧零件做一个小夜灯',echo:'夜灯最近一碰就灭。你拿出原来的图对线，只换掉松的那一处，灯又能用了。'}
    ],
    [
      {name:'画画',start:'试着画一页连环画',first:'朋友指着你画的那个歪头的人，说这不就是每天在门口打招呼的邻居吗。',invite:'活动室在换展板。管理员记得你那几页连环画，问愿不愿挑几张贴上去。',project:'给自己的连环画办个小展',echo:'来看过那次小展的人还有照片。他拿给你看，问第二格里那个举手的人，是不是早就知道最后会发生什么。'},
      {name:'音乐',start:'试试给一段旋律打节拍',first:'铅笔敲铁盒边上是脆声，敲盖子中间就闷一点。你挑了自己喜欢的响声，配着哼了两遍。',invite:'朋友录了一段没写完的调子发给你，问能不能把你常打的那个拍子加进去。',project:'和朋友录一首小曲',echo:'你们重听录音，在最后听见有人没忍住笑。原先留着等重录，商量完还是用了这一版。'},
      {name:'写作',start:'编一个有两种结局的故事',first:'你没先给同学看最后一页。他猜主角会坐错车。你原来没这么写，回去又补了一个结局。',invite:'借过你故事的人想让另几位同学也看看。他问能不能把散页订起来，借出去就不怕丢页。',project:'把自己的故事订成一本小书',echo:'小书还回来时，最后几页已经写满了。有人让主角下车，有人干脆给车编了个新站名。'}
    ]
  ];
  const clubs=clubGroups.flat();
  const clubBenefits=[
    {hint:'健康 +4',apply:s=>{s.health+=4;}},
    {hint:'知识 +8',apply:s=>{s.know+=8;}},
    {hint:'心情 +4，知识 +3',apply:s=>{s.happy+=4;s.know+=3;}}
  ];
  const pauseProject='先把这件事放一放';
  function rememberHobby(l,name){
    l.hobbies=l.hobbies.filter(hobby=>hobby!==name);
    l.hobbies.push(name);
  }
  function interestDecision(l,{dec,opt}){
    const options=clubGroups.map((group,index)=>{
      const club=childhoodPick(l,3510+index,group);
      const benefit=clubBenefits[index];
      return opt(club.start,benefit.hint,l=>{
        rememberHobby(l,club.name);
        benefit.apply(l.stats);
        return club.first;
      });
    });
    options.push(opt('按自己的安排过周末','可以在「生活安排」里尝试自己的兴趣',l=>'你把体验活动单折起来。这个周末怎么过，你打算自己决定。'));
    const stories=[
      ['放学前，老师问周末谁有空','老师把周末去哪儿集合写在黑板角上。同桌收书包时碰了碰你，问要不要一起报名。'],
      ['报名纸还没带回家签字','值日做完，老师发下一张纸，说周末可以来学校试一项活动，带回去跟家里商量。'],
      ['午休时，公告板前围着人','同学招呼你去看公告栏。周末几个活动都还剩位置，喜欢哪一项，就撕那项下面的报名条。'],
      ['报名本传到你这一排','本子上已经有好几个熟人的名字。老师看你还没落笔，说合上带回去想也行。']
    ];
    const [title,text]=childhoodPick(l,3532,stories);
    return dec(l,'interest',title,text,options);
  }
  function youthDecision(l,{dec,opt}){
    const current=l.hobbies.at(-1);
    const club=clubs.find(item=>item.name===current);
    const options=[];
    if(current){
      options.push(opt(club?.project||`继续探索「${current}」`,'给喜欢的事定个小目标，知识 +6',l=>{
        l.stats.know+=6;
        return club?`你决定${club.project}，还在日历上圈出了第一次动手的日子。`:`你给「${current}」定了一个想亲自完成的小目标，试了一次，又把下一步记了下来。`;
      }));
    }
    const others=clubs.filter(item=>item.name!==current);
    const first=childhoodPick(l,3521,others);
    const second=childhoodPick(l,3522,others.filter(item=>item!==first));
    for(const [i,next] of [first,second].entries()){
      options.push(opt(next.project,'尝试'+next.name+(i===0?'，社交 +5':'，知识 +5'),l=>{
        if(current)l.hobbies=l.hobbies.filter(hobby=>hobby!==current);
        rememberHobby(l,next.name);
        if(i===0)l.stats.social+=5;else l.stats.know+=5;
        return `${current?'你把「'+current+'」暂时放在一边，腾出了时间。':''}你决定${next.project}。第一次做得还不熟练，但下个周末你还想再试一次。`;
      }));
    }
    options.push(opt(pauseProject,'把空闲留给自己，心情 +3',l=>{
      if(current)l.hobbies=l.hobbies.filter(hobby=>hobby!==current);
      l.stats.happy+=3;
      return current?`你把「${current}」先放了下来。这个假期你想睡个懒觉，等真有兴趣了再约人出门。`:'你把这个周末空了出来。中午慢慢吃过饭，下午想做什么，到时候再说。';
    }));
    const text=club?.invite||(current?`你前阵子花过一些时间做「${current}」。这个假期，你想继续做下去，还是换件事试试？`:'这个假期有几件事可以自己张罗。要不要找人搭个伴，一起做点什么？');
    return dec(l,'youthProject','这个假期，想做哪一件？',text,options);
  }
  function summerDecision(l,{dec,opt}){
    const home=G.CNHousehold.currentIncome(l);
    const typical=G.CNEras?.familyBenchmark?.(l)??G.CNHousehold.birthIncome({province:l.pref,rural:l.rural,town:!!l.town,wealth:0});
    const town=!!l.town,village=l.rural;
    const scenes=village?[
      ['暑假第一天，家里照样早起','天刚亮，家里就准备去赶集。班上有个同学问你下午去不去村口打球。'],
      ['小的那个也放暑假了','家里早上要出门干活，问你能不能陪家里小的那个写一上午作业。你和同学本来说好上午去借书。']
    ]:town?[
      ['镇上的球场下午才有空','放暑假了，同学把球拿到镇上，走到才发现上午已有一群人占着。有人提议先回家吃饭，晚一点再来。'],
      ['暑假作业发下来了，大家还约着碰面','班主任让人八月来领新书。有人提起暑假不想天天闷家里，问以后要不要约在镇上的书店。']
    ]:[
      l.year<2000?['放暑假了，操场还开门吗','门房大爷说，早上八点以后才开校门。有人想一早去打球，又怕那时候已经有人占了场。']:['放暑假了，和谁约个时间','放学前，几个同学说市里的场馆放假要先预约。有人抄下开放时间，打算回家问问那天有没有别的事。'],
      ['同学说放假第一周先别排满','暑假作业全发在一张纸上。有人打算先写掉一半，有人想把家附近的空球场约下来。']
    ];
    const possible=G.CNSociety.parentsAlive(l),others=l.fam.siblings.some(s=>s.alive!==false&&s.atHome&&s.age<0);
    const [title,text]=childhoodPick(l,0x53554d41,others||!village?scenes:[scenes[0]]);
    const options=[
      opt('叫同学出来打球，天凉一点再去','社交 +4，心情 +3',()=>{
        rememberHobby(l,'球类运动');l.stats.social+=4;l.stats.happy+=3;
        return '你把时间往后挪了一个多钟头。临散场，最晚赶来的同学还问明天能不能接着用这块地。';
      },2),
      opt('把暑假作业先写一阵，不会的留着问','知识 +7',()=>{
        l.stats.know+=7;
        return '你先把能做的写了，几道卡住的夹了纸条。后来遇到同学，摊开本子正好从那页讲起。';
      },2)
    ];
    if(village&&title===scenes[1][0])options.unshift(opt('先陪着写作业，下午再去找同学','上午留在家，社交 +3',()=>{
      l.stats.social+=3;
      return '有一页拖了半天，纸都快擦破了。你让家里小的那个把会做的先写完，下午出门前再给他看一次。';
    }));
    if(possible&&home<typical*1.12)options.push(opt(village?'早上帮家里装货，下午留给自己':town?'上午帮家里跑几趟，下午出去玩':'在家帮着买菜做饭，晚一点再出门',
      '要空出几天上午，社交 +3',()=>{
        l.stats.social+=3;
        if(village){rememberHobby(l,'生活记账');return '你帮着把要带的东西装进筐。过秤时算错了一笔，大人把单子给你，从第一样重加了一次。';}
        if(town)return '店还没全开，你照家里写的小单子跑了几家。下午碰见同学时，才想起来水还没喝。';
        return '慢慢摸清了家里哪天最忙。出门前你先把饭盛好，热一热就能吃。';
      },2));
    const trip=home>=typical*1.48&&possible&&l.fam.estate.cash>=1800;
    if(trip)options.push(opt('和家里去外地住两晚','家里出 1,800 元，心情 +5',()=>{
      l.fam.estate.cash-=1800;l.stats.happy+=5;
      return '家里定了两晚的房。第二天大家没赶早场，吃完早饭才出门。';
    },2));
    return dec(l,'youthProject',title,text,options);
  }
  function growingUp(l,helpers){
    const {age,done}=l;
    const toddlerAge=childhoodPick(l,0x544f4444,[1,2,2]);
    if(age>=toddlerAge&&age<=4&&!done.toddlerMoment){
      const scenes=toddlerScenes.filter(scene=>scene.at===Math.min(age,2)&&(!scene.fits||scene.fits(l)));
      return sceneDecision(l,'toddlerMoment',childhoodPick(l,0x544f4445,scenes),helpers);
    }
    if(age>=3&&age<=5&&!done.preschoolPlay&&age>=childhoodPick(l,3500,[3,4,4,5,Infinity])){
      const paper=G.CNQueer.draw(l.seed,0x50415045)<.11;
      const scenes=preschoolScenes.filter((scene,i)=>(i>0||paper)&&(!scene.fits||scene.fits(l)));
      return sceneDecision(l,'preschoolPlay',childhoodPick(l,3504,scenes),helpers);
    }
    if(age>=7&&age<=9&&!done.schoolLife&&age>=childhoodPick(l,3502,[7,8,9,Infinity])){
      return sceneDecision(l,'schoolLife',childhoodPick(l,3505,schoolScenes.filter(scene=>!scene.fits||scene.fits(l))),helpers);
    }
    if(age>=9&&age<=11&&!done.interest&&age>=childhoodPick(l,3501,[9,10,11,Infinity]))return interestDecision(l,helpers);
    if([13,14,16,17].includes(age)&&!done.youthProject&&age>=childhoodPick(l,3503,[13,14,16,Infinity])){
      return age>=16&&l.edu.stage==='hs'?summerDecision(l,helpers):youthDecision(l,helpers);
    }
    return null;
  }
  function revisitOwnPlan(l,{dec,opt}){
    const first=l.choices.find(c=>c.id==='adultPlan');
    const returnAge=Math.max(26,(first?.age??23)+3);
    if(!(l.age>=23&&l.age<=25)&&!(first&&l.age>=returnAge&&l.age<=returnAge+2))return null;
    const plan=l.actions.findLast(a=>a.id==='exploreInterest'&&(!first||a.age<=first.age));
    if(!plan)return null;
    const title='「'+plan.label+'」';
    if(l.age>=23&&l.age<=25&&!l.done.adultPlan){
      const place=l.rural?'镇上的图书室':'社区图书馆';
      return dec(l,'adultPlan','旧本子里，你给自己留了一行字',
        '你在书架后找到一张折过好几道的纸。上面写着'+plan.age+' 岁时想试的事：'+title+'。'+place+'最近在请人带一件童年旧物来讲讲。',[
          opt('带这张纸去，讲讲自己试过什么','社交 +4，三年后还可能收到邀请',()=>{
            l.stats.social+=4;rememberHobby(l,plan.label);
            return '你带着旧纸去了'+place+'。有人听到一半笑起来，说自己也试过。散场时，馆员问能不能留一个联系方式。';
          }),
          opt('留给自己，找一个下午再试试','心情 +4，重新拾起这个兴趣',()=>{
            l.stats.happy+=4;rememberHobby(l,plan.label);
            return '你给自己留了一个下午。做得和记忆里不太一样，但做了一半才发现，窗外已经亮起了路灯。你在旧纸背面写下今天的日期。';
          }),
          opt('把那一页收好，现在喜欢别的事了','心情 +2，这段往事到这里就好',()=>{
            l.stats.happy+=2;l.hobbies=l.hobbies.filter(h=>h!==plan.label);
            return '你把纸摊平，夹回本子。小时候真的喜欢过，后来也真的有了别的兴趣。';
          })]);
    }
    if(!first||first.option>1||l.done.adultPlanVisit||l.age<returnAge)return null;
    if(first.option===1)return dec(l,'adultPlanVisit','旧纸的背面又多了一行',
      '换本子时，你看见写着'+title+'的那一页。下面还留着上次重做这件事的日期，剩两行没写。',[
        opt('给今天的自己也写两行','知识 +3，心情 +3',()=>{l.stats.know+=3;l.stats.happy+=3;return '你记下这些年摸索出来的一点窍门，还特地留了一个问号，等下次再来答。';}),
        opt('再折好，什么时候想起来再说','心情 +2',()=>{l.stats.happy+=2;return '这回你没给自己定日子。纸页轻轻一折，又回到了熟悉的位置。';})]);
    if(l.rural)return dec(l,'adultPlanVisit','以前那张纸，还记得吗？',
      '镇上的孩子正做一张班报，缺一段大人小时候的事。馆员记得你拿来过写着'+title+'的纸，问这次可不可以给孩子看看。',[
        opt('挑能公开的一页，和孩子们聊一会儿','社交 +3，留下一次探望的记录',()=>{
          l.stats.social+=3;return '你只带去了自己愿意分享的那一页。有人看完，翻过本子背面，也写下了第一行。';
        }),
        opt('留在家里，做一份自己的纪念','心情 +3',()=>{
          l.stats.happy+=3;return '你把纸页放回原处，把那个还记得的午后留给自己。';
        })]);
    return dec(l,'adultPlanVisit','上回听你讲故事的人又来信了',
      '馆员发邮件问，还记不记得上回讲过的'+title+'。图书馆要做几段口述录音，不用特地跑一趟，电话里就能录。',[
        opt('约时间做口述，亲自核对文字稿','劳务报酬 180 元，社交 +3',()=>{
          l.savings+=180;
          if(l.finances?.year===l.year){l.finances.sideJobs=(l.finances.sideJobs||0)+180;l.finances.balance+=180;}
          l.stats.social+=3;return '你把一段记错的先后顺序改了过来，确认了可以公开的部分。稿子收录后，约定的 180 元劳务报酬也到账了。';
        }),
        opt('只回一封近况，不收录口述','心情 +3',()=>{l.stats.happy+=3;return '你在信尾写了写近况，说这段经历还是想留给自己。对方回了句“收到”，又附了一声问候。';})]);
  }
  function schoolContact(l,{dec,opt}){
    const a=l.age,s=l.stats,done=l.done;
    const parents=G.CNSociety.parentsAlive(l);
    const studying=['univ','college','grad'].includes(l.edu.stage)&&a<(l.flags.gradAge||22);
    const enrolled=l.edu.funding?.startAge??18;
    if(studying&&a>=enrolled+1&&a<=enrolled+2&&!done.homeLetter&&parents&&G.CNQueer.draw(l.seed,0x484f4d45)<.10){
      if(l.year<2005){
        const sender=l.fam.mother.alive?'妈妈':'爸爸';
        const note=dec(l,'homeLetter','宿舍值班室喊你去拿信','信纸的背面印着半张旧日历，最后一句写得很挤，拐了个弯才写完。',[
          opt('把最近的事写满两页信纸','社交 +6，心情 +3',()=>{s.social+=6;s.happy+=3;return '你写到食堂涨了价，又把那一行划掉了。第二封信里，家里问你手头够不够花。';}),
          opt('寄回一张学校的明信片','心情 +4',()=>{s.happy+=4;return '你在明信片上给自己的宿舍画了个圈。放假回去，它就插在镜框边。';})]);
        note.presentation={kind:'letter',from:sender,msgs:['家里没什么事，别惦记。你上回说的被子，夜里盖着还冷不冷？','有空回一封，没空就写几个字也好。']};
        return [note];
      }
      const d=dec(l,'homeLetter','家里问你这周怎么样','晚饭后，家里人发来消息，想知道你最近上课和住得怎么样。',[
        opt('回消息，说说遇到的事','社交 +6，心情 +3',()=>{s.social+=6;s.happy+=3;return '你说起了最近遇到的难题。屏幕上显示了好几次“正在输入”，最后只发来一句：有难处就说。';},2),
        opt('有空，给家里打个电话','社交 +5',()=>{s.social+=5;return '你们从吃饭聊到近况。挂断电话时，才发现已经过去了半个小时。';}),
        opt('先报个平安，改天再聊','心情 +2',()=>{s.happy+=2;return '你先报了平安，约好星期天晚上再细聊。';})]);
      d.presentation={kind:'line',from:l.fam.mother.alive?'妈妈':'爸爸',msgs:[l.flags.livesWithParents?'今晚回家吃饭吗？锅里给你留了一份。':'这几天上课忙不忙？宿舍住得还习惯吗？','有空回一句就行。碰上什么难处，记得告诉我。']};
      return [d];
    }
    return null;
  }
  function academicDecisions(l,{dec,opt}){
    const a=l.age,s=l.stats,r=l.r,done=l.done;
    if(a>=18&&a<=25&&['univ','college'].includes(l.edu.stage)&&!l.edu.admission&&!done.major)return [dec(l,'major','补填专业意向','你重新确认了接下来想学的方向。',D.majors.filter(m=>l.edu.stage==='univ'||m.id!=='education').map(m=>opt(m.name,`${m.skill} · 影响第一份工作`,l=>{l.flags.major=m.id;l.edu.major=m.name;s.know+=4;return `你确认了${m.name}方向。`;},1)))];
    if(G.CNAcademics)return G.CNAcademics.postgrad(l,{dec,opt});
    if(a===(l.flags.gradAge||22)&&l.edu.stage==='univ'&&!done.postgrad)return [dec(l,'postgrad','毕业以后，继续读还是先工作？','毕设刚交，系里发来毕业去向表。有同学报了研究生，也有人已经开始面试。表上还等你填自己的打算。',[
      opt('尝试考研','准备考试，通过后继续读三年',l=>{if(r.chance(cap(.2+s.know/150,.2,.8))){l.eduDone='本科';l.flags.degree='硕士';l.flags.gradAge=l.age+3;l.edu.stage='grad';l.edu.label='硕士在读';if(l.edu.funding)l.edu.funding={startAge:l.age,yearsWorked:0};s.know+=7;return '你收到了'+(l.edu.school||'原就读院校')+'的研究生录取通知。再见到熟悉的校园时，你换了一个新的身份。';}return '这次没有考上。你收好复习资料，决定先去工作，未来的路还很长。';}),
      opt('先去工作，攒下自己的第一笔钱','进入求职选择',l=>'你把毕业照发给家人，然后认真改好了第一版简历。',3)])];
    return null;
  }
  function addDecisions(l,{dec,opt,log,getJob}){
    const a=l.age,s=l.stats,done=l.done;
    const contact=schoolContact(l,{dec,opt});if(contact)return contact;
    if(l.edu.campus&&!done.campusHoliday&&!(l.flags.internship?.strong&&l.flags.internship.age===a)&&a>=19&&a<(l.flags.gradAge||22)&&!l.job&&['univ','college','grad'].includes(l.edu.stage)){
      const home=l.birthVillage?.village||l.birthTown?.name||l.birthCity,far=l.pref!==l.birthPref;
      const commute=l.edu.campus.lodging==='commute'&&G.CNEngine.sameHome(l);
      const fare=commute?0:far?480:l.city!==l.birthCity?160:40;
      const help=fare>0&&l.savings<fare&&G.CNSociety.parentsAlive(l)&&l.fam.estate?.cash>=fare;
      const options=[];
      if(!fare||l.savings>=fare||help)options.push(opt(commute?'留在家里，约亲友见面':'回'+home+'探望亲友',
        (commute?'照常住在家里':(help?'家里准备往返车费 ':'往返交通 ')+fare+' 元')+'，社交 +4',l=>{
          if(help)l.fam.estate.cash-=fare;else l.savings-=fare;
          s.social+=4;
          return commute?'平常要赶课，和熟人总是点点头就过去了。这个假期你认真约了时间，一顿饭从中午聊到了下午。':'你带着校园里拍的几张照片回到'+home+'，坐下来听了些熟人的近况。开学前，你又带着一包家乡的吃食回到学校。';
        },2));
      options.push(opt(commute?'照常通学，参加图书馆的短期项目':'申请留校，参加图书馆的短期项目','知识 +4，获得兴趣「地方资料整理」',l=>{
        s.know+=4;if(!l.hobbies.includes('地方资料整理'))l.hobbies.push('地方资料整理');
        return '你和几位留校的同学一起给旧报纸编目录，第一次顺着一条地名变迁记录找到了原刊。开学时，你们把整理好的索引交给了馆员。';
      }),opt(commute?'给自己放几天假，联系老同学':'留在学校休息，给熟人打个电话','心情 +3，社交 +2',l=>{
        s.happy+=3;s.social+=2;return '你把这个假期留给了自己。电话里聊的是天气和吃饭的小事，挂断以后，你绕着安静的操场走了两圈。';
      }));
      const field=(G.CNEras?.majors(l)||D.majors).find(m=>m.id===l.flags.major);
      const title=field?.internship||'行政助理实习';
      const internshipCity=l.edu.campus.city;
      const stipend=2400;
      options.push(opt('留在'+internshipCity+'，做'+title,'实习报酬 2,400 元，知识 +5，求职时可用这段经历',()=>{
        s.know+=5;s.social+=3;
        if(!l.flags.internship?.strong)l.flags.internship={age:l.age,title,field:field?.id||'general',city:internshipCity,pref:l.edu.campus.pref};
        l.savings+=stipend;
        if(l.finances?.year===l.year){
          l.finances.internshipPay=(l.finances.internshipPay||0)+stipend;
          l.finances.balance+=stipend;
        }
        return '你在'+internshipCity+'做了一个假期的'+title+'，拿到 2,400 元报酬。离开前，带教把你独立完成的工作写进了实习证明。';
      }));
      const vacation=G.CNCampusStories?.holidayOption(l,opt);
      if(vacation)options.push(vacation);
      const costNote=fare>0&&l.savings<fare&&!help?'往返要 '+fare+' 元，眼下还凑不够车费。':'';
      return [dec(l,'campusHoliday','这次放假，怎么过？','最后一科考完，宿管提醒留校的人得登记。回家的人已经在看车票，你还没定这次放假去哪儿。'+costNote,options)];
    }
    if(l.rural&&a>=8&&a<=10&&a>=childhoodPick(l,3602,[8,9,10,Infinity])&&!done.ruralMarket)return [dec(l,'ruralMarket','卖菜摊和旧书摊隔着一条街','你陪家里人赶集。菜摊这会儿最忙，对街摆书的人也才把纸箱打开。',[
      opt('帮着看摊，学着招呼客人','社交 +4',l=>{s.social+=4;return '你帮家人递袋子、找零钱。熟客买完菜，还特意回头和你说了声谢谢。';}),
      opt('去旧书摊挑一本书','知识 +3，心情 +3',l=>{s.know+=3;s.happy+=3;return '你挑了一本翻旧的故事书。回家的车上有点颠，你还是忍不住先读了几页。';})])];
    if(l.rural&&a>=16&&a<=17&&a>=childhoodPick(l,3603,[16,17,Infinity])&&!done.ruralSummer)return [dec(l,'ruralSummer','村里和镇上都有人问你暑假忙不忙',l.year<2010?'晒谷场上堆起了麻袋，队里缺个能写会算的人。镇上小学的老师也来问，你愿不愿意带几个孩子读书。':'村里的叔叔问你能不能帮忙拍商品照片。镇上活动室的老师也托人带了话，暑假想请人带小孩读书。',[
      l.year<2010?opt('去晒谷场帮忙过秤','知识 +4，社交 +3',()=>{s.know+=4;s.social+=3;return '你站在秤边报数。头一回没扣麻袋的分量，老师傅让你把空袋子又过了一遍秤。'}):opt('帮合作社拍照、打包','知识 +4，社交 +3',l=>{s.know+=4;s.social+=3;return '你拍好第一批照片，跟大家试了几种包装。第一单寄出去以后，群里有人发来一串笑脸。';}),
      opt(l.year<2010?'去学校带小孩读书':'去活动室陪小孩阅读','社交 +5，心情 +3',l=>{s.social+=5;s.happy+=3;return '你带着小朋友轮流念一本书。后来每逢周末，总有人提前来帮你擦桌子。';}),
      opt('把这个暑假留给自己','心情 +4',l=>{s.happy+=4;return '你借了几本书，也约了同学到镇上打球。天气热起来时，你们就找个阴凉处聊天。';})])];
    if(l.rural&&G.CNEngine.sameHome(l)&&a>=26&&a<=57&&!done.ruralCoop)return [dec(l,'ruralCoop','几户人家的货，想凑一车送',l.year<2007?'村里几家约好，赶集那天把菜放在一辆车上捎去卖。可大伙儿的菜长得差不多，得有人记清楚。':'一家只有几箱，送去镇里不划算。合作社把几户人叫来，想先试着共用一辆车，还缺人接单和送货。',[
      opt(l.year<2007?'过秤，把每家的斤两记清楚':'帮忙做台账和接单','知识 +3，社交 +5',l=>{s.know+=3;s.social+=5;return l.year<2007?'你给各家的筐系了不同颜色的布条。卖完菜一数，没错一斤。':'你在闲暇时做了份订单表，又教会几位邻居查自己的发货记录。月底大家一起核账，第一次把成本算清楚了。';}),
      opt('报名帮忙送货','社交 +4，心情 +2',l=>{s.social+=4;s.happy+=2;return G.CNPrices.auto(l)?'你把有车的日子排进行程表，顺路把货捎到镇上的取件点。':'你和有车的邻居搭上班，一起把分好的包裹送到镇上的取件点。';}),
      opt('只参加这次试卖','留出时间照顾自己的日常',l=>'你在周末的摊位帮了半天忙。收摊后，大家把剩下的菜分了，约好下回再来。')])];
    const ownPlan=revisitOwnPlan(l,{dec,opt});
    if(ownPlan)return [ownPlan];
    const growing=a<18&&growingUp(l,{dec,opt});
    if(growing)return [growing];
    if(a>=11&&a<=12&&a>=childhoodPick(l,3601,[11,12])&&!done.schoolLetter&&
       G.CNQueer.draw(l.seed,0x53434831)<.32&&G.CNSociety.friend(l).alive){
      const scenes=[
        ['还剩一把教室钥匙','毕业前最后一次放学，门卫把钥匙串拎起来数了数，少了你们班那把。你记得同桌把它塞进过书包外袋。','跟同桌一起交还','你们把门锁上，在门口等了一会儿才下楼。','让门卫先登记','你把名字和班级写上。锁门前又回去看了一眼。'],
        ['墙上还留着你们的身高','毕业前，你和同桌把楼梯口的展板抬下来，墙上露出两道铅笔印。三年级那会儿，你们轮流背贴着墙，替对方划过一道。','在纸上标下两道线','同桌按着纸，你把两道线描上去，分别写了名字。','给这面墙拍张照','同桌又背贴着墙站了一回。你往后退了两步，把人和那两道线一起拍了进去。'],
        ['照片里少了值日的同学','老师在操场上喊大家站近一点，要拍毕业照。你数了一遍，负责洗拖把的两个同学还没下来。','跑上楼叫他们','拖把靠回墙角。拍照的人没等，人齐了又补拍了一次。','请拍照的人等两分钟','你们让出前排。下楼来的两个人刚好站在中间。'],
        ['下学期不坐同一辆车了','同桌带来了新学校的报到单。你们拿去跟站牌一对，开学后得各自在马路的一边等车。','约好周末在哪站碰头','你们对着车站牌找了一个都到得了的地方。','一起走到车站再分开','你们在车站分开。隔着车窗还说了一遍，别坐过站。'],
        ['同桌还书时夹了一张纸','同桌临走才想起要还你的书。你一翻，书里掉出张纸，上面写着他新学校的名字，底下还有一半空着。','问他开学能不能一起骑车回来看老师','你们约好开学第一个周五碰面。临走前，他在纸条上补了一个能等人的路口。','把纸条当书签，先把剩下的书还完','你把纸条夹回书里。离校前你们一起把桌上剩下的书搬回了图书角。'],
        ['讲台下面有个忘拿的饭盒','你抬起讲台边的扫把，差点踢到个饭盒。盖子上那条刮痕你见过，主人刚出校门。','帮忙送到车站','你带着饭盒走了两条街。失主接过去，才想起里面还有一只筷子。','拿去门卫室等失主','第二天传达室只有空塑料袋，饭盒已经被拿走了。'],
        ['两盆花得有人带走','教室的东西搬得差不多了，窗台上还留着米兰和吊兰。保洁阿姨问谁认领，暑假到了总得有人浇水。','和同桌各领一盆','你带那盆坐了半小时车。到家抖掉路上的碎叶，先找了只旧碟子。','问老师放暑假能不能代管','你们把花搬到传达室窗下。开学时可以回来看看。'],
        ['储物柜里一双小球鞋','老师从储物柜最里面抽出双小球鞋。你看鞋舌才认出来是自己的，名字还是家里人在低年级时写上去的。','问老师能不能洗干净捐给低年级','你把鞋刷干净交给老师。过了两天，老师说已经有人试过，正合脚。','把旧球鞋带回家','家里人一眼就认出鞋舌上的字。以前怕你在体育课换错鞋，两只都写了名字。']
      ];
      const [title,text,first,aText,second,bText]=childhoodPick(l,0x53434832,scenes);
      return [dec(l,'schoolLetter',title,text,[
        opt(first,'社交 +4',()=>{s.social+=4;return aText;},2),
        opt(second,'心情 +3',()=>{s.happy+=3;return bText;})
      ])];
    }
    const studying=['univ','college','grad'].includes(l.edu.stage)&&a<(l.flags.gradAge||22);
    const enrolled=l.edu.funding?.startAge??18;
    if(studying&&a>=enrolled+1&&a<=enrolled+3&&!done.campusSocial){
      return [dec(l,'campusSocial','招新报名表传到你桌上','室友问要不要在报名表上写名字。班上的几个人在约每周碰头做项目。你翻了下课表，下午还能空出几天。',[
        opt('参加社团，负责一次活动','社交 +12',()=>{s.social+=12;return '你从在群里发第一条消息开始，练着分工、借场地，也学会了听完反对意见再开口。';}),
        opt('和同学组一个小项目','社交 +8，知识 +2',()=>{s.social+=8;s.know+=5;return '你和几位同学约定每周碰头。一次进度没跟上，你们重新分了工，项目最后交了出去。';},2),
        opt('先把课内和自己的节奏找回来','心情 +4',()=>{s.happy+=4;return '你把课表和常去的地方记熟了，再慢慢认识身边的人。';},2)])];
    }
    return festival(l,{dec,opt});
  }
  function timedDecisions(l,kit){
    const own=revisitOwnPlan(l,kit);
    return own?[own]:festival(l,kit);
  }
  function festival(l,{dec,opt}){
    const a=l.age,s=l.stats,done=l.done;
    if(a>=35&&a<=37&&G.CNHousehold.parentsAway(l)&&!done.festival)return [dec(l,'festival','春节快到了，今年怎么过？',l.pref===l.birthPref?'家里在订年夜饭的菜，问今年要不要多摆你一副碗筷。':'家里发来一张时刻表，说最后一班接驳车开得早，问你除夕能不能赶回来。',[
      opt('回家吃一顿团圆饭','花费 '+G.CNEngine.money(G.CNPrices.cost(l,1200))+'，社交 +8',l=>{l.savings-=G.CNPrices.cost(l,1200);s.social+=8;s.happy+=4;return '你把行李放在门口，熟悉的饭菜已经摆上桌。饭后，家人又往你的包里塞了很多东西。';},3),
      opt('留在现在的城市，和朋友一起过','花费 '+G.CNEngine.money(G.CNPrices.cost(l,600))+'，心情 +6',l=>{l.savings-=G.CNPrices.cost(l,600);s.happy+=6;return l.year<2000?'你和朋友一起包了两大盘饺子。第二天早上，锅里还剩一盘。':'你和朋友一起包饺子，吃完给家里打了个电话。';}),
      opt('安排工作，把团聚放在错峰假期','社交 +2',l=>{s.social+=2;return '你选择错峰回家。人少一点，陪家人说话的时间反而多了一点。';})])];
    return null;
  }
  function housing(l,{dec,opt}){
    const s=l.stats,q=G.CNAssets.quote(l);
    const money=G.CNEngine.money;
    const rent=G.CNHousehold.housing({...l,flags:{...l.flags,livesWithParents:false}}).monthly;
    const listings=G.CNLiving?.choices(l,opt)||[];
    return dec(l,'housing','想在哪里安一个家？',`你把在${G.CNEconomy.locationName(l)}看过的房子记在同一页。房东问要不要续租，中介那边也等你回话。`,[
      ...(listings.length?listings:[opt('买下本地两居室',`总价 ${money(q.price)}，首付及手续费 ${money(q.down+q.fees)}，月供约 ${money(Math.ceil(q.annualPayment/12))}`,l=>{
        const result=G.CNAssets.transact(l,'buyHome',{size:'small',mode:'loan',use:'self'},()=>{});if(!result.ok)return result.message;s.happy+=5;return `你在${G.CNEconomy.locationName(l)}安下一个家。收房那天，屋子还空着，你先认真量了窗帘的尺寸。`;
      },2)]),
      opt('继续租住',`每月租金约 ${G.CNHousehold.rentMoney(rent)}`,l=>{l.flags.passedHouse={year:l.year,price:q.price};l.flags.livesWithParents=false;l.flags.rentByChoice=true;s.happy+=3;return '你把续租合同签了，给自己留下一笔储备。';},2),
      opt('回到家乡，重新安排生活',l.countySeat?'回家乡住，仍可在本县通勤':'回到家乡后，重新寻找工作',l=>{
        const home=G.CNEconomy.birthAddress(l),local=G.CNEconomy.localCountyMove(l,home);
        G.CNCareer.relocate(l,home.pref,home.city,home.rural,null,home.town);s.social+=8;
        if(local)return '你搬回家乡，把去县城的班车时刻存在了手机里。';
        if(l.town)return '你回到'+l.town.name+'。路过镇街时，你顺手看了看加工厂和客运站贴出的招工单。';
        return l.rural?'你回到老家的村镇。镇上的店换了几家，等车的地方也和记忆里不一样了。你找人问起附近的工作。':`你回到${l.city}。熟悉的小店还在，你决定给自己一点时间，把新的生活慢慢安顿下来。`;})
    ]);
  }
  function year(l,{log,careerRevenue=0}){
    normalize(l);const p=cityProfile(l),a=l.age,r=l.r;
    if(a>=14&&a<=17&&!l.done.youthEcho){
      const project=l.choices.find(c=>c.id==='youthProject'&&c.age===a-1);
      if(project&&project.label!==pauseProject){
        const club=clubs.find(item=>item.project===project.label);
        const text=club?.echo||`翻看去年的手账，你在“${project.label}”旁边补上了第一回尝试的日期。原来这件事已经陪了你这么久。`;
        log(l,'story',text,'good');
        l.done.youthEcho=true;
      }
    }
    if(a===35&&G.CNSociety.parentsAlive(l)&&!G.CNHousehold.parentsAway(l)&&!l.done.festival){l.done.festival=true;log(l,'family',l.rural?'村里陆续响起招呼声。你和父母约好年夜饭的时间，回家前顺路给他们捎上镇上买的年货。':'春节前，你和父母约好了年夜饭的时间。就在同一座城里，不用赶车，带上他们爱吃的东西就能回家。');}
    G.CNStudy.year(l,log);
    G.CNRaising?.year(l);
    const confined=G.CNCareerArcs?.confined(l);
    if(l.job&&!l.retired){if(l.job.sector!=='self')l.income=Math.max(G.CNCareer.floor(l),l.income);G.CNPension.record(l);l.careerYears++;l.careerIncome+=G.CNEconomy.earned(l);}
    if(l.retired&&!l.pension.calculated&&!confined)G.CNPension.retire(l);
    if(l.retired&&!confined)G.CNPension.adjust(l);
    const spousePay=G.CNWealth.partnerYear(l,log),familyCash=G.CNWealth.familyCosts(l,spousePay);
    let support=0,tuition=0,pay=G.CNEconomy.takeHome(l);

    // 年满一岁后结算刚读完的学年；录取在当年的账本之后，毕业年仍有最后一学年费用。
    const studying=a>=18&&['univ','college','grad'].includes(l.edu.stage)&&a<=(l.flags.gradAge||22)&&!l.job;
    const dependent=isDependent(l)||a===18&&!l.done.further;
    const campus=studying?G.CNStudy.studentBudget(l):null;
    const cohab=G.CNRaising?.cohabitation(l,log)||{food:0,pay:0};
    let housing=G.CNHousehold.housing(l);
    if(!confined&&!dependent&&!campus){
      if(l.flags.frugalRent&&housing.kind!=='frugal')delete l.flags.frugalRent;
      if(!l.done.rentRelief&&housing.kind==='rent'&&housing.rooms===1&&!l.rural&&!l.spouse&&l.job&&!l.retired&&l.year>=1990&&
          l.savings< -housing.monthly*2&&pay>0&&pay<(housing.monthly+p.food)*12){
        l.flags.frugalRent=true;l.done.rentRelief=true;
        housing=G.CNHousehold.housing(l);
        log(l,'money','工资又没撑到月底。你换到远一点的合租房，月租 '+G.CNEngine.money(housing.monthly)+'，中午带饭。往后得早起赶车。想搬回来，可以在「资金 → 房产」里换。');
      }
      if(housing.kind==='frugal'&&l.job&&l.age%2===0)l.stats.happy-=2;
    }
    const familyStays=!!l.spouse||l.kids.some(k=>k.alive!==false&&l.age-k.birthAge<18);
    const rent=confined&&!familyStays?0:campus?campus.rent:dependent?0:housing.monthly*12;
    const daily=confined&&!familyStays?Math.round(p.food*3):campus?campus.daily:dependent?0:Math.round(p.food*12*(housing.kind==='frugal'?.61:1)*(l.spouse?1.6:1)*(l.flags.livesWithParents?.65:l.flags.livingWithChild?.74:l.retired?.87:1))+cohab.food;
    const children=G.CNFamily.childExpenses(l,!G.CNRaising);
    const childcare=G.CNRaising?.careExpense(l)||0;
    const previousCare=(l.fam.father.alive||l.fam.mother.alive)?(l.flags.care==='service'?4800:l.flags.care==='time'?1800:0):0;
    const care=G.CNParentCare?.annualCost(l)??previousCare;
    const {medical,elderCare}=dependent||confined&&!familyStays?{medical:0,elderCare:0}:G.CNFamily.laterExpenses(l,p);
    const studyFunding=studying&&l.edu.funding;
    let tuitionSupport=0;
    if(campus)({tuition,support,tuitionSupport}=campus);
    const {campusPay,campusGrant}=G.CNStudy.settleCampus(l,studying,tuition+daily+rent,support+tuitionSupport,log);
    const workGap=Math.max(0,daily-support-campusPay-campusGrant-Math.max(0,l.savings));
    const studentWork=studyFunding&&a>studyFunding.startAge?Math.min(workGap,G.CNPrices.cost(l,6000)):0;
    if(studyFunding&&(studentWork>0||campusPay>0&&daily>support))studyFunding.yearsWorked++;
    if(studentWork>0){
      l.stats.happy-=2;
      log(l,'work',G.CNEveryday?.studentJob(l,studentWork)||'你这学年课余打工挣了 '+G.CNEngine.money(studentWork)+'，用来补生活费。');
    }
    const loanFunding=studying?Math.max(0,tuition+daily+rent-support-tuitionSupport-campusPay-campusGrant-studentWork):0;
    l.studentDebt+=loanFunding;
    const investmentChange=G.CNFinance.year(l,log),{rentalIncome,propertyCost,carCost,valueChange}=G.CNAssets.year(l,log);
    let studentPay=0;if(!studying&&l.income>0&&l.studentDebt>0){studentPay=Math.min(l.studentDebt,Math.round(l.income*.08));l.studentDebt-=studentPay;}
    const worldCost=G.CNWorld.costs(l,daily,carCost);
    const careerPostingCost=G.CNCareerArcs?.postingExpense(l)||0,pensionCost=G.CNPension.cost(l);
    const {historyIn,historyOut}=dependent||confined?{historyIn:0,historyOut:0}:G.CNHistory?.cashFlow?.(l,daily)||{historyIn:0,historyOut:0};
    const familyCampus=campus&&familyStays?G.CNHousehold.studentCosts(l):null;
    const boardingCost=familyCampus?.amount||0;
    const essential=familyCash.personal+familyCash.repay+boardingCost+historyOut+daily+rent+children+childcare+care+tuition+studentPay+propertyCost+carCost+worldCost+careerPostingCost+pensionCost+medical+elderCare;
    const householdCost=G.CNEras?.householdCost?.(l,pay,essential,spousePay)||0;
    const childSupport=dependent?0:G.CNHistory?.childSupport?.(l)||0;
    const received=familyCash.legacy+childSupport+historyIn+pay+spousePay+support+tuitionSupport+campusPay+campusGrant+studentWork+loanFunding+rentalIncome+cohab.pay+careerRevenue;
    const {principal,interest,mortgagePay,assetIn,shortfallPay}=G.CNAssets.settleHousing(l,l.savings+(l.wallet?.fund||0)+received-essential-householdCost,pay,log);
    const costs=essential+householdCost+mortgagePay+shortfallPay;
    const childAllowance=G.CNRaising?.settle(l,l.savings+received+assetIn-costs,log)||0;
    const expense=costs+childAllowance;
    const balance=dependent?0:received+assetIn-expense;
    const savedRent=!campus&&!dependent&&housing.kind==='owned'?G.CNHousehold.rentalPrice(l,housing.rooms)*12:0;
    l.savings+=balance;G.CNAssets.sync(l);
    l.finances={year:l.year,...(housing.kind==='frugal'?{budgetRoom:'frugal'}:{}),partnerLegacy:familyCash.legacy,partnerSpending:familyCash.personal,partnerDebt:familyCash.repay,...(childSupport?{childSupport}:{}),...(householdCost?{householdCost}:{}),...(boardingCost?{campusRent:familyCampus.rent,campusFood:familyCampus.food,campusTravel:familyCampus.travel}:{}),...(historyIn?{historyIn}:{}),...(historyOut?{historyOut}:{}),gross:G.CNEconomy.earned(l),pay,spousePay,support,tuitionSupport,campusPay,campusGrant,studentWork,daily,rent,rentRooms:!campus&&rent?housing.rooms:0,children,childcare,childAllowance,cohabPay:cohab.pay,careerProjectPay:careerRevenue,careerPostingCost,pensionCost,worldCost,medical,elderCare,savedRent,care,tuition,mortgagePay,principal,interest,shortfallPay,assetIn,studentPay,loanFunding,rentalIncome,propertyCost,carCost,valueChange,investmentChange,expense,balance,model:true};
    G.CNWealth.settle(l,l.finances);
    if(!dependent&&(a===18||a%5===0))log(l,'money',`${l.year} 年的家庭账本：到账约${G.CNEngine.money(received-loanFunding)}，生活和还款约${G.CNEngine.money(expense)}。${balance>=0?'本年存下':'本年超支'}约${G.CNEngine.money(Math.abs(balance))}。`,'neutral','薪酬扣除、伴侣共同生活投入、租金、学费、照护和借款均为游戏估算，不对应真实政策或金融合同。');
    if(boardingCost&&l.flags.campusFamily?.since===a-1){
      const away=l.flags.campusFamily.mode==='apart';
      log(l,'family',(away?'放假回家，你才看到这一年的房租和菜钱。':'发了第一笔助学金，你和家里人坐下来对账。')+'读书这一年，家属的住处、吃饭和路费另花了 '+G.CNEngine.money(boardingCost)+'。');
    }
    if(studying){G.CNAcademics?.year(l,log);G.CNAcademics?.beforeFinish(l,log);}
    const scheduledFinish=studying&&a===(l.flags.gradAge||22);
    if(scheduledFinish&&studyFunding)G.CNEducation.finishDegree(l,log);
    if(studying&&loanFunding>0&&scheduledFinish)log(l,'school',support>0?'家里分担了一部分求学费用，剩下的记为教育借款。你打算工作后慢慢还。':'你把这一学年尚未补足的求学费用记为教育借款，准备工作后慢慢还。','neutral');
    G.CNEveryday?.birthday(l,log);
    if(a===16&&l.edu.stage==='voc')log(l,'school',childhoodPick(l,0x564f4316,[
      '实训课轮到你先做。老师看完第一遍，让你把拿工具的顺序换一下，省得中间再腾手。',
      '课上要两个人一起交一件成品。走在前面的同学挺快，回来才发现，你们忘了在登记表上写名字。',
      '下课前，老师留了一件刚拆下来的旧零件。旁边几个人围过来，等着看新件究竟和它差在哪儿。'
    ]),'good');
    l.fam.siblings.forEach(s=>{const sa=s.age+a;if(s.alive!==false&&sa===18)log(l,'family',`家里的${s.sei||l.name.sei}${s.name}也成年了。饭桌上，你们开始聊起各自的打算。`);});
  }
  function contextualStory(l,group,pool){
    const c=culture[l.pref]||culture[l.birthPref],a=l.age;
    const who=G.CNSociety.companion(l);
    const candidates=pool
      .filter(t=>a>=18||!['work'].includes(l.edu.stage)||!t.includes('晚自习'))
      .filter(t=>group!=='teen'||l.edu.stage==='hs'||!t.includes('晚自习'))
      .map(t=>t.replaceAll('家里人',who).replaceAll('家人',who).replaceAll('家庭群',G.CNSociety.hasFamily(l)?'家庭群':'朋友群').replaceAll('老朋友',l.friends.some(f=>f.alive)?'老朋友':'邻居'));
    if(l.rural)candidates.push(...ruralStories[group]);
    if(l.town&&G.CNYouthStories)candidates.push(...G.CNYouthStories.townLife[group]);
    if(a>=6)candidates.push('放假的早晨，你和'+who+'去了'+c[0]+'。'+c[1]+'端上来时，你觉得这就是熟悉的生活。');
    if(a>=22&&l.job)candidates.push(l.flags.flexible?'你接到一位老客户的新订单。忙完以后，你给自己留了半天休息。':'下班后的路上，你顺手买了点菜。到家开灯的那一刻，忙碌的一天慢慢落下来了。');
    if(a>=18&&!l.job&&!l.retired&&['univ','college','grad'].includes(l.edu.stage)&&a<(l.flags.gradAge||22))candidates.push('期末周，图书馆很早就坐满了人。你和'+(l.edu.campus?.lodging==='commute'?'同学':'室友')+'约好，交完最后一份作业后一起吃顿好的。');
    const used=new Set(l.log.map(e=>e.t));
    const options=candidates.filter(t=>!used.has(G.CNEras?.wording(l,t)??t)&&(l.year>=2012||!/快递|网有些慢|互留了联系方式|发给|转发|群里|语音|助餐点|扫码|手机/.test(t)));
    return options.length?l.r.pick(options):'';
  }
  function actionOptions(l){
    if(!l.alive)return [];
    return [
      {id:'exercise',label:l.age<18?'去操场动一动':'散步或锻炼',hint:'健康 +3，心情 +1',ok:l.age>=6,cost:0},
      {id:'read',label:'读书学点新东西',hint:'',ok:l.age>=6,cost:0},
      {id:'family',label:'和家人聊一会儿',hint:'社交 +4，心情 +2',ok:l.age>=6&&!G.CNMissingChild?.separated(l),cost:0},
      {id:'travel',label:l.age<18?'和同学出去走走':'给自己一个短假',hint:'心情 +6，花费 '+G.CNPrices.cost(l,l.age<18?100:1200)+' 元',ok:l.age>=12,cost:G.CNPrices.cost(l,l.age<18?100:1200)},
      {id:'skill',label:'上一门技能课',hint:'知识 +2，获得课程作品，花费 '+G.CNEngine.money(G.CNPrices.cost(l,2000))+'',ok:l.year>=1990&&l.age>=18&&!l.retired&&l.flags.studyYear!==l.age&&!G.CNStudy.completedSkill(l,G.CNStudy.recommendedSkill(l).id),cost:G.CNPrices.cost(l,2000)},
      {id:'rest',label:'认真休息一天',hint:'健康 +2，心情 +4',ok:l.age>=6,cost:0}
    ].filter(x=>x.ok).map(x=>({...x,disabled:l.actions.some(a=>a.age===l.age)||x.cost>Math.max(0,l.savings)+(l.age<18?200:0)}));
  }
  function spend(l,action,args={},log){
    const fail=message=>({ok:false,message});if(!l.alive||l.age<6)return fail('上小学以后，才会有自己的花钱安排。');
    if(action==='exploreInterest'){
      const name=typeof args.name==='string'?args.name.trim():'';
      if(l.age>=18)return fail('这项安排只在童年和少年时期开放。');
      if(!name||name.length>24)return fail('请写下想试的活动，最多 24 个字。');
      if(l.actions.some(a=>a.age===l.age))return fail('今年的课余计划已经定好了。');
      const repeat=l.hobbies.includes(name);
      rememberHobby(l,name);
      l.actions.push({age:l.age,id:'exploreInterest',label:name});
      l.stats.happy+=2;
      log(l,'action',repeat?`今年，你又给「${name}」留出了课余时间。这一回，你想试试自己的做法。`:`你在本子上写下「${name}」，决定用今年的课余时间亲自试一试。`,'good');
      return {ok:true,message:'今年的课余计划已记下。'};
    }
    const record=(text,cost)=>{l.savings-=cost;if(l.finances?.year===l.year){l.finances.other=(l.finances.other||0)+cost;l.finances.expense+=cost;l.finances.balance-=cost;}log(l,'money',text,'good','课程、迁居费用与学历变化均为游戏设定。');};
    if(action==='study'){
      const classes={reading:{name:'读书与兴趣课程',cost:l.age<18?0:300,know:1},skill:{name:'职业技能课程',cost:G.CNStudy.skillCost,know:3},degree:{name:'继续教育深造',cost:20000,know:1}},course=Object.hasOwn(classes,args.id)?classes[args.id]:null;
      if(course)course.cost=G.CNPrices.cost(l,course.cost);
      if(!course||l.age<18&&args.id!=='reading')return fail('这个阶段还不能报名该课程。');
      if(args.id==='skill'&&l.year<1990)return fail('这门职业课还没有开班。');
      if(args.id==='degree'&&l.year<1980)return fail('现在还不能报考在职升学。');
      if(l.flags.studyYear===l.age)return fail('这一年的课程已经安排好了。');
      if(args.id==='degree'&&(!l.job||l.retired||l.flags.furtherStudy||['univ','college','grad'].includes(l.edu.stage)&&!l.job))return fail('目前已有学习安排，或暂不适合报名。');
      if(args.id==='degree'&&!G.CNStudy.target(l))return fail('目前没有更高一级的在职课程可报。');
      const skill=args.id==='skill'?(args.field==null?G.CNStudy.recommendedSkill(l):G.CNStudy.skillById(args.field,l)):null;
      if(args.id==='skill'&&(!skill||l.retired))return fail('现在无法安排这门职业课程。');
      if(skill&&G.CNStudy.completedSkill(l,skill.id))return fail('这门课程已经学完了，已有的作品可以继续用。');
      if(l.savings<course.cost)return fail('存款不足，先为生活留一些余地。');
      l.flags.studyYear=l.age;l.stats.know+=course.know;
      if(skill){
        record(G.CNStudy.finishSkill(l,skill)+'课程花费 '+G.CNEngine.money(course.cost)+'。',course.cost);
        return {ok:true,message:'课程已完成，相关岗位会看到你的作品。'};
      }
      if(args.id==='degree'){const target=G.CNStudy.begin(l);record(`你花费 ${G.CNEngine.money(course.cost)}报名半工半读的${target}升学准备。从现在起工作收入按七成领取，明年查询考试结果；通过后再完成后续课程。`,course.cost);return {ok:true,message:'已开始半工半读，明年查询考试结果。'};}
      record(l.age<18?(G.CNMissingChild?.separated(l)?'老师帮你在学校报了阅读课。你和同桌借了同一本书，约好看完再聊。':'你报名参加了阅读课，和几个同学借了同一本书。'):`你花费 ${G.CNEngine.money(course.cost)}，上完了${course.name}。`,course.cost);
    }else if(action==='wellbeing'){
      const services={gym:{name:l.year<1995?'一双布鞋，跟着大伙儿晨练':'健身房月卡',cost:l.year<1995?60:180,age:16,health:1,happy:1},checkup:{name:'年度体检',cost:600,age:18,health:1,happy:0},parents:{name:'父母体检',cost:600*[l.fam.father,l.fam.mother].filter(p=>p.alive).length,age:18},match:{name:'相亲见面',cost:300,age:20}};
      const service=services[args.id];if(service)service.cost=G.CNPrices.cost(l,service.cost);if(!service||l.age<service.age)return fail('现在还不能安排这项活动。');
      if(l.flags['service_'+args.id]===l.age)return fail('今年已经安排过这项活动。');
      if(args.id==='parents'&&!G.CNSociety.parentsAlive(l))return fail('父母已经离世，不能再安排体检。');
      if(args.id==='match'&&(l.partner||l.spouse||l.romance?.candidate))return fail('先认真处理眼前的感情，再考虑新的相识。');
      if(args.id==='match'&&(l.flags.familyCrisisAge===l.age||l.flags.familyMilestoneAge===l.age))return fail('今年先给自己一点时间，明年再安排新的相识。');
      if(l.savings<service.cost)return fail('积蓄不足，先留一些钱给日常生活。');
      l.flags['service_'+args.id]=l.age;l.stats.health+=service.health||0;l.stats.happy+=service.happy||0;
      if(args.id==='parents')for(const p of [l.fam.father,l.fam.mother])if(p.alive)p.health=Math.min(100,p.health+10);
      if(args.id==='match')G.CNSociety.meet(l,'相亲见面');
      record(`你花了 ${G.CNEngine.money(service.cost)}，${args.id==='gym'?(l.year<1995?'买了双布鞋，跟着大伙儿晨练':'办了张健身房月卡'):'安排了'+service.name}。${args.id==='parents'?'你陪家人取回报告，提醒他们按时复查。':args.id==='match'?`你和${l.romance.candidate.name}见了面，接下来是否交往，由你决定。`:'你给自己的身体和心情留出了一点照顾。'}`,service.cost);
    }else if(action==='moveCity'){
      if(l.age<18)return fail('成年以后，可以自己决定迁居。');const province=D.provinces.find(p=>p.name===args.pref);if(!province||!province.cities.includes(args.city))return fail('请选择有效的城市。');
      const economy=G.CNEconomy,seat=economy.homeCounty(l);
      const returning=args.returnVillage===true||args.returnHome===true;
      const home=returning&&economy.returnHome(l);
      if(returning&&(!home||home.pref!==args.pref||home.city!==args.city||args.returnVillage&&!home.rural))return fail('请选择可返回的家乡住处。');
      const destination=returning?home:{pref:args.pref,city:args.city,rural:false};
      if(args.countySeat!=null){
        destination.countySeat=args.countySeat;
        if(!seat||!(l.rural||l.town)||!economy.sameLocation(seat,destination))return fail('只能从家乡村庄或镇区搬到本县县城。');
      }
      if(economy.sameLocation(l,destination))return fail('你已经住在这里。');
      if(l.flags.moveYear===l.age)return fail('先在新住处安顿下来，明年再考虑搬家。');
      const cost=economy.moveCost(l,destination),support=economy.moveSupport(l,destination,cost);
      if(l.savings+support<cost)return fail('存款不足以支付搬迁和安置费用。');
      const local=economy.localCountyMove(l,destination);
      G.CNCareer.relocate(l,destination.pref,destination.city,destination.rural,destination.countySeat,destination.town);
      if(!returning)l.flags.livesWithParents=false;
      l.flags.moveYear=l.age;
      const where=destination.rural?(l.birthVillage?.village||l.birthCity+'附近的乡村'):economy.locationName(destination);
      if(support){
        l.fam.estate.cash-=support;l.savings+=support;
        if(l.finances?.year===l.year){l.finances.moveSupport=(l.finances.moveSupport||0)+support;l.finances.balance+=support;}
      }
      record(`搬到${where}花费 ${G.CNEngine.money(cost)}。${support?'家人从存款里拿出 '+G.CNEngine.money(support)+' 帮你安顿。':''}${local?'这次搬家仍在家乡县域内，原有工作和学习安排可以继续。':l.retired?'原有自住房暂时空置。':'原有自住房暂时空置，工作需要在新城市重新寻找。'}`,cost);
    }else return fail('未知的生活安排。');
    return {ok:true,message:'已经记进生活与账本。'};
  }
  function act(l,id,log){const o=actionOptions(l).find(o=>o.id===id);if(!o||o.disabled)return false;const s=l.stats;
    if(o.cost&&l.age>=18){l.savings-=o.cost;if(l.finances){l.finances.other=(l.finances.other||0)+o.cost;l.finances.expense+=o.cost;l.finances.balance-=o.cost;}}
    const effects={exercise:{health:3,happy:1},read:{know:1,happy:1},family:{social:4,happy:2},travel:{happy:6},skill:{know:2},rest:{health:2,happy:4}};
    for(const[k,v]of Object.entries(effects[id]))s[k]=Math.min(100,s[k]+v);
    const text={exercise:'你给自己留出时间活动身体，回来以后精神好了一点。',read:'你翻到上次折角的地方。这回一口气读完了整章。',family:'你和家人好好聊了一会儿。没有什么大事，但彼此都安心了一点。',travel:'你暂时离开熟悉的日常，出去走了走，带着一点新鲜感回来。',rest:'你把能推迟的事暂时放下，认真休息了一天。'};
    l.actions.push({age:l.age,id,label:o.label});
    if(id==='skill'){
      l.flags.studyYear=l.age;
      log(l,'action',G.CNStudy.finishSkill(l,G.CNStudy.recommendedSkill(l)),'good');
    }else log(l,'action',text[id],'good');
    return true;
  }
  function achievements(l){const all=[
    ['first','一生的起点','完成出生，开始这一生',!!l.started],['graduate','书页翻到下一章','完成高等教育',/本科|大专|专科|高职|硕士|博士/.test(l.eduDone||'')],
    ['away','去远方看看','曾经离开出生城市生活',l.trail.some(t=>t.pref!==l.birthPref||t.city!==l.birthCity)],['family','新的牵挂','迎来自己的孩子',l.kids.length>0],
    ['buffer','手里有一点余地','曾积攒 10 万元',l.peak.savings>=100000],['home','把灯留给自己','拥有一套住房',l.properties.length>0],
    ['hobby','日子有自己的味道','发展了至少两种兴趣',l.hobbies.length>=2],['memoir','留一页给后来的人','整理了自己的回忆',!!l.flags.memoir],
    ['note','记住这一刻','为人生写下便签',l.notes.length>0],['long','和日子慢慢相处','活到 80 岁',l.age>=80]
    ];return all.map(([id,title,text,unlocked])=>({id,title,text,unlocked}));}
  G.CNLocal={isDependent,init,normalize,addDecisions,timedDecisions,housing,year,contextualStory,schoolContact,academicDecisions,kindergartenYear,cityProfile,familyLabel,culture,actionOptions,act,spend,achievements};
})(typeof window!=='undefined'?window:globalThis);
