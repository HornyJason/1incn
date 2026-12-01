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
    const old=D.parentNames[sex],recent=sex==='M'?['宇','浩','俊杰','晨','子航','佳明','嘉诚','文博','志远','泽','阳','凯']:['欣怡','佳宁','晓雨','悦','婷','文静','思敏','嘉怡','晓彤','颖','璐','慧'];
    return r.pick(born>=1985?recent:old);
  }
  function normalize(l){
    l.flags=l.flags||{};if(l.retired&&l.focus==='事业')l.focus='平衡';l.fam=l.fam||{};l.actions=l.actions||[];l.fam.siblings?.forEach(s=>{s.sex=s.sex||(D.given.M.includes(s.name)?'M':'F');});l.finances=l.finances||null;
    l.origin=l.origin||{settlement:l.rural?'乡镇':'城区',family:familyLabel(l)};
    l.studentDebt=Math.max(0,l.studentDebt||0);l.careerYears=l.careerYears||0;l.careerIncome=l.careerIncome||0;
    for(const [k,sex] of [['father','M'],['mother','F']]){
      const p=l.fam[k];if(!p)continue;
      p.sei=p.sei||(sex==='M'?l.name.sei:D.surnames[(l.seed+7)%D.surnames.length]);
      if(!p.alive&&p.deathAge==null){const e=l.log.find(e=>e.c==='family'&&e.t.includes(k==='father'?'父亲':'母亲')&&e.t.includes('去世'));p.deathAge=p.age0+(e?.age??l.age);}
    }
    if(l.spouse&&!Number.isFinite(l.spouse.income))l.spouse.income=Math.round(40000*(D.provinces.find(p=>p.name===l.pref)?.incomeFactor||1));
    if(l.debt>0&&!l.mortgage&&!l.properties){l.mortgage={balance:Math.max(0,l.debt-l.studentDebt),rate:0,yearsLeft:Math.max(1,Math.ceil(l.debt/18000)),annualPayment:18000,legacy:true};}
    G.CNAssets.normalize(l);G.CNQueer.normalize(l);G.CNCareer?.normalize(l);G.CNSociety?.normalize(l);G.CNFamily?.normalize(l);G.CNPension.normalize(l);G.CNStudy.normalize(l);G.CNFinance.normalize(l);if(l.job&&!l.retired)l.income=Math.max(G.CNCareer.floor(l),l.income);
    return l;
  }
  function init(l){
    normalize(l);const r=l.r;
    l.fam.father.name=parentName(r,'M',l.born.y-l.fam.father.age0);l.fam.mother.name=parentName(r,'F',l.born.y-l.fam.mother.age0);
    l.fam.mother.sei=r.pick(D.surnames);l.origin.settlement=l.birthTown?'镇区':l.rural?(r.chance(.5)?'乡村':'乡镇'):'城区';
    l.flags.livesWithParents=true;l.fam.siblings.forEach(s=>{s.sei=l.name.sei;});
    return l;
  }
  // 问询或重开选择时沿用同一次人生的邀请，不推进年份随机数。
  function childhoodPick(l,salt,items){
    return items[Math.floor(G.CNQueer.draw(l.seed,salt)*items.length)];
  }
  const toddlerScenes=[
    {at:1,title:'米汤碗旁边多了一把勺',text:'你已经能自己坐住一会儿。大人给你留了一把短勺，说今天可以慢慢试。',options:[
      ['自己握住勺子试一试','know','碗边粘上了不少米粒。最后那一口，你稳稳地送到了嘴里。'],
      ['把勺子递过去，一起舀','social','对方扶着碗，你拿着勺，一来一回吃完了一小碗。']]},
    {at:1,title:'这边也有一只袜子',text:'大人把两只干净袜子放到床沿。你揪住一只，发现另一只不知去了哪里。',options:[
      ['顺着床单摸过去','know','你摸到一块发软的凸起。扯出来，果然是另一只袜子。'],
      ['把手里的袜子举高一点','social','大人朝你的手看过去，拿起另一只，在你面前凑成一对。']]},
    {at:1,title:'门一开，那个人就不见了',text:'有人故意从门框后探一下头，等你抬眼，又把脸藏回去。你盯着原来的位置。',options:[
      ['等对方再出现','know','你没有跟着转头，还是望着刚才那个地方。对方果然又在那里出现了。'],
      ['用手把自己的脸也遮住','happy','你把手放下时，那个人正夸张地朝你笑，你跟着笑了起来。']]},
    {at:1,title:'你沿着沙发扶手挪了几步',text:'给你换衣服的人坐在旁边。你从沙发这头站起来，想够到放在另一头的小布球。',options:[
      ['扶住边沿，一步一步挪','health','你中间停了两次。挪到最后，手没有松，脚却自己往前跨了一小步。'],
      ['让大人过来陪你一起','social','大人没有把你抱过去。有人陪在旁边，你才放心伸手够那只球。']]},
    {at:1,title:'电话那一头的人在喊你',text:'平常照看你的人把手机放近了一点。外出工作的家人从电话里喊你的名字。',fits:l=>l.villageFamily?.away.some(k=>l.fam[k].alive),options:[
      ['拍拍屏幕，朝声音挥手','social','屏幕里的人隔了一会儿才看清，也把手举起来慢慢挥了挥。'],
      ['靠在照看你的人身边听','happy','对方把熟悉的话说了两遍。你听着听着，把手松开了。']]},
    {at:2,title:'楼下的声音一直在叮叮响',text:'窗边传来一串响声，中间总是隔一下。你抬头看了好几回，终于有人陪你去找声音。',options:[
      ['等声音再响一遍，指给大人看','know','近一点听，你分清了两声轻的和后面一声重的。回家后还会拍着桌面模仿。'],
      ['牵着大人的手听一会儿','happy','你们站在原地多等了一会儿。回家路上，耳边还像能听到刚才的响声。']]},
    {at:2,title:'明明是你的杯子，怎么放在另一边',text:'平时喝水的杯子换了位置。旁边还有一只颜色很像的。你踮着脚看了一阵。',options:[
      ['认一认哪个杯把上有贴纸','know','你凑近看见熟悉的图案，之后连杯子放到另一层也找得到。'],
      ['指给大人看，请对方帮你拿','social','大人跟着你手指的方向找到了杯子。下次够不到时，你又用了这次的办法。']]},
    {at:2,title:'小熊要坐哪儿？',text:'晚饭时，你想让布熊也坐在自己旁边。小熊一靠上椅背，就顺着椅子滑到了地上。',options:[
      ['把围兜卷起来，垫在小熊背后','know','围兜叠两层才够厚。这一次，你松开手，小熊也没倒。'],
      ['把小熊递给身边的大人，请他抱一会儿','social','大人抱着小熊坐下来。你给它放了把空勺子，大人也假装喂了它一口。']]},
    {at:2,title:'雨衣上有两排长得一样的扣子',text:'外面下着雨，你很想穿自己的小雨衣出去。第一颗扣子已经扣上，另一边却突然多出一截。',options:[
      ['解开来，从下面重新对齐','know','换个顺序以后，两排扣子终于一样长。你在门口得意地来回走了两步。'],
      ['伸出手，请家人和你扣','social','大人把衣襟拉平，先替你找好位置。最后一颗，你握着扣到它响了一声。']]},
    {at:2,title:'晒着的豆子滚到了竹匾角上',text:'院里晾着一小匾豆子。大人翻晒时滚出去几粒，你正蹲着看它们往哪儿走。',fits:l=>l.rural,options:[
      ['用宽勺把滚散的豆子铲回来','know','豆子老从浅勺里跑掉。后来你放低一点、慢慢走，一次总算带回了好几粒。'],
      ['把装豆子的小碗举给家人看','social','家人给你留出一小块位置，说好由你把落下的豆子送回去。']]},
    {at:2,title:'哥哥姐姐的那本书会自己发出声音',text:'大一点的孩子捧着本图画书，翻一页就换一种声音。你凑过去，手还压在刚才那一页上。',fits:l=>l.fam.siblings.some(p=>p.alive!==false),options:[
      ['指着图，跟着学一个声音','know','下一页还没翻开，你已经先学出了那只小动物的叫声。'],
      ['把位置挪一挪，两个人接着看','social','你从对方身边退了半步，让出翻页的地方。后面几页，你们一起看完了。']]}
  ];
  function kindergartenYear(l,log){
    const start=G.CNQueer.draw(l.seed,0x4b494e44)<(l.rural?.68:.87)?3:4;
    if(l.age!==start||l.edu.label==='幼儿园')return;
    l.edu.label='幼儿园';
    const entries=[
      '你第一次去幼儿园，在自己的水杯格上认了半天那只贴纸小兔。',
      '在幼儿园放下小被子的那天，你先问老师晚上还来不来接。老师陪你认清了每天等人的门。',
      '第一次进幼儿园，老师拿着单子一个个点名。轮到你时，你先举起手，过了一会儿才小声答到。',
      '幼儿园第一天，你绕着放玩具的架子走了一圈。快到午饭时，才跟着别人把凳子搬到桌边。',
      '开学头几天，你总把室内鞋带回家。后来隔壁小朋友指给你看，鞋柜上那格就是留给你的。'
    ];
    log(l,'school',childhoodPick(l,0x4b494e54,entries),'good');
  }
  const preschoolScenes=[
    {title:'大纸箱能装下什么？',text:'拆完快递，地上留下一个大纸箱。你蹲进去正好能坐下，还能给自己留扇门。',options:[
      ['开一家纸箱小卖部','social','你撕碎纸当零钱，请路过的人来买空气做的糖。收摊时，你还坚持要清点今天的收入。'],
      ['试试怎么剪才不容易倒','know','你换了两次开门的位置，又在底下补了一条纸板。最后，纸箱门终于能立住了。'],
      ['留个安静的小角落','happy','你抱了个垫子钻进去。从纸门往外看，原来熟悉的屋子也能变得不一样。']]},
    {title:'这滩雨水会流到哪儿？',text:'雨停了，一片小小的水洼还没干。你蹲在边上，手里捏着一片落叶。',options:[
      ['让叶子当一回船','happy','你用手指轻轻拨水，看着叶子绕过石子，停在另一片叶子旁边。'],
      ['和旁边的小朋友搭桥','social','石头摆得东倒西歪。你扶住一端，对方放好最后一块木片，两个人都舍不得走。'],
      ['画一张水洼地图','know','你把水洼描在纸上，又添上一串小点，给刚刚路过的蚂蚁留了一条路。']]},
    {title:'板凳后面有个小剧场',text:'两把板凳撑起一块旧床单，布帘前排着几只玩偶。今天演什么，全由你们定。',options:[
      ['给布偶编个故事','happy','你让布偶忘了回家的路，又派一只长袜子变的怪兽去给它带路。'],
      ['找人轮流当演员','social','轮到你上台时却忘了词。台下有人悄悄提了一句，你们都笑了起来。'],
      ['用积木试着稳住舞台','know','布帘总让板凳歪向一边。你试了几块积木，终于找出最稳的垫法。']]}
  ];
  preschoolScenes.push(
    {title:'窗台上，影子自己动了',text:'光从窗户照进来。你发现同一个积木，上午的影子和下午居然不在一边。',options:[
      ['在地上标出两个影子的位置','know','你画了两个小点，第二天又去找。积木一点没动，影子却回到了第一个点。'],
      ['找个人用手和你拼一只小鸟','social','你先当翅膀，旁边的人当嘴。两个人挪了半天，总算让小鸟朝同一个方向飞。'],
      ['蹲下来看看墙上的图案','happy','太阳慢慢往下落，影子却越来越长。你看到最后一个角也变暗了才起来。']]},
    {title:'三粒豆子有什么不一样',text:'帮忙挑豆子时，你在碗沿看到三粒颜色不同的。大人给你腾出一张小纸巾。',options:[
      ['用湿纸包起来，隔天看看','know','纸巾上的豆子有一粒裂出细缝。你每天摸摸纸，干了就添一点水。'],
      ['摆成小摊和小伙伴交换','social','别人觉得绿色好看，你更喜欢带斑点的。点完数量以后，你们给各自的小摊取了名字。'],
      ['给三粒豆子排成一张笑脸','happy','两粒当眼睛，一粒当嘴。家人端走碗前，特地来看你摆好的脸。']]},
    {title:'纸风车怎么才肯转？',text:'你拿着小风车站在门口，怎么等都不动。跨出门槛以后，它只转了半圈。',options:[
      ['试试把纸叶再弯一点','know','有一片折得太厚。你把它松开一点，那只风车终于连续转了好几圈。'],
      ['和旁边的小朋友轮流跑','social','你们各选了一条路线，还约好到同一块地砖停下来，看看谁那边的风更大。'],
      ['把风车扎在能看到风的地方','happy','你坐在旁边等。等风真的来了，风车响得像一小片薄薄的雨。']]},
    {title:'一盒纽扣还能拼什么？',text:'整理衣服时翻出一小盒备用纽扣。它们有两个孔、四个孔，还有一颗像小小的方糖。',options:[
      ['按孔数排出几列再数一遍','know','原来大纽扣的孔未必比小的多。你又按颜色排了一次，发现队伍完全变了。'],
      ['请家里人各挑一颗，猜是哪件衣服','social','有人认出了从旧外套上掉下的一颗。聊着聊着，你听到那件衣服陪人搬过两次家。'],
      ['在纸上拼出一张小图','happy','你把最大的一颗留给太阳，再用一串小扣子摆出弯弯的河。']]}
  );
  preschoolScenes.push(
    {title:'两张画都写着你的名字',text:'幼儿园放学前，老师给每张画贴上名字，好让家长带回家。墙上有两张画都贴了你的名签。一张画的是蓝色公交车，另一张是骑自行车的人。',fits:l=>l.edu.label==='幼儿园',options:[
      ['指给老师看公交车后面那个歪轮子','know','最后一个轮子是你画歪的，还用蓝蜡笔描过两次。老师翻过画纸，在背面找到了你画轮子时留下的蓝印。'],
      ['问旁边的小朋友，是不是有一张是他画的','social','他说骑车的人是他爷爷，头上戴着蓝帽子。你俩一起请老师把那张画换回他的名字。'],
      ['等家长来，自己把画说给他听','happy','你指着蓝公交，把每扇窗里坐着谁都说了一遍。老师听完笑了：“这一张肯定是你的。”']]},
    {title:'午睡的小被子怎么也叠不齐',text:'起床以后老师让你们试着收被子。一边刚折进去，另一边又滑到了床下。',fits:l=>l.edu.label==='幼儿园',options:[
      ['先找两个角，再从中间对折','know','摸到两个角以后，刚才皱起来的地方一下拉平了。你把最后那个角拍了拍。'],
      ['和旁边的小朋友各帮一头','social','你帮对方抬起一边，对方再来扶你的。两张床收好后，你们一起去喝水。'],
      ['先把自己的枕头摆回去','happy','被子请老师搭了把手。你把枕头拉回正中间，给自己留出一张齐整的小床。']]},
    {title:'剪头发时，镜子里一直有人在动',text:'这次大人带你去剪头发。你刚坐上加高的小凳子，就想看看背后的人手上拿了什么。',options:[
      ['问清先剪哪里，再坐一会儿','know','对方指了指耳朵旁边和后面。轮到后面时，你提前低下头，没被声音吓到。'],
      ['跟带你来的人约个停一下的手势','social','一举起手，大家果然停了一会儿。休息完，你自己把手放回了膝盖上。'],
      ['看镜子里自己慢慢变样','happy','有把小刷子扫过脖子，你痒得笑起来。剪完以后，还特地抬起下巴看了一遍。']]},
    {title:'第一次把自己的名字签在借书卡上',text:'有人让你挑一本能带回家的画册。借书卡给了你很大一格，要自己在里面留个记号。',options:[
      ['一笔一笔照着名字描','know','名字挤到格子外面一点。下次再写同一个字时，你还记得先从上头落笔。'],
      ['和一起借书的小朋友互看封面','social','对方说那本书最后一页藏着东西。你们约好读完以后互相说说找到了什么。'],
      ['挑一本光看图就喜欢的','happy','回家路上你把书抱在胸前。到睡前，还特地把最喜欢的那页翻出来看。']]},
    {title:'鞋上的两条魔术贴扣反了',text:'大人把两只鞋放在垫子边，等你自己穿。走了几步，鞋尖却像在往不同方向跑。',options:[
      ['把鞋摆回去，比一比哪边弯得多','know','你顺着鞋尖比出一对弯。再穿上时，才看见两个扣子终于都在外侧。'],
      ['请旁边的人扶你一下再换','social','对方站过来扶着你。换好以后，你没有马上松手，先走了两步试试。'],
      ['穿好在门口走一小圈','health','你迈过门垫，回头又跨了一次。鞋终于不用一直往脚跟下面滑。']]},
    {title:'买东西时只带来一枚硬币',text:'大人给你留了一枚硬币，在摊位前练习自己买样小东西。轮到你时，后面还有人等。',options:[
      ['听明白价钱再把硬币递出去','know','你数了数手上的钱，问清找回来的那一枚是多少。回家以后还记得这笔账。'],
      ['自己问好，说清要哪一样','social','摊主蹲低一点等你说完。拿东西以前，你把练了几次的“谢谢”也说了出来。'],
      ['挑最想尝的一口，分给一起出来的人','happy','你分成两小块，没分得一样大。两个人没走到路口就已经吃完了。']]},
    {title:'两个人都想坐院门口那把矮凳',text:'出门歇脚时，另一位小朋友比你早一步坐下。旁边只有一块没擦过的长石板。',options:[
      ['去找块布，把长石板擦出两个座位','know','石板有一边低，你们挑了中间平的那段。后来那把小凳子空着，也没人去抢。'],
      ['商量坐一会儿就换一次','social','你们各数完一遍手指，再换到对方的位置。没换几次，就开始聊刚才跑过去的人。'],
      ['坐在旁边看认识的人走过','happy','你找了块能晒到太阳的地方。过一会儿，有人从路边回来朝你打了个招呼。']]},
    {title:'菜地里有一排盖着叶子的地方',text:'大人叫你别踩上新翻的土。路过时，你留意到有一排叶子底下好像藏着东西。',fits:l=>l.rural,options:[
      ['蹲在埂上比较叶子底下长什么','know','有的叶柄很长，有的贴着土。大人让你挑一丛指给他看，你居然说中了两种。'],
      ['给一起走的小朋友指清哪里能踩','social','你们在田埂边互相等了等，最后都没踩进刚浇过水的地方。'],
      ['帮忙把空篮子捎回院里','health','你两只手提着篮子，走到门口才把它递出去。回头看，那段路也没有想象的那么长。']]},
    {title:'门口的人带来了一只很轻的行李包',text:'外出工作的家人这回提前回来了。你听到熟悉的声音，却在门里看了好一会儿。',fits:l=>l.villageFamily?.away.some(k=>l.fam[k].alive),options:[
      ['拿出自己画的画，一页页讲给人听','social','你讲到中间忘了一个名字，对方一直等着你想起来。最后一页，当天就夹进了行李包。'],
      ['让对方先陪你摆一遍最近常玩的东西','happy','你们没急着问很多话。摆到一半时，你已经敢把想放哪儿的意见小声说出来了。'],
      ['在日历上圈出下一次见面的日子','know','大人答应能回来就尽早告诉你。你学会把每过去一天划掉一格，再看看还有几格。']]}
  );
  const schoolScenes=[
    {title:'最后一页校刊还空着',text:'班里的小报只差一页。有人想画漫画，有人想登失物招领，你也能交一份自己的稿子。',options:[
      ['采访总是最早到校的人','social','你才知道，看门的人每天会把走廊里的伞排好。访问登出来，他特意来向你要了一份。'],
      ['画一格没有对白的漫画','happy','你只画了三个雨天等车的小人。同学读出了三种故事，最后大家决定一行字也别加。'],
      ['带一本喜欢的书来换着看','know','你把自己的书放到教室后面。过了几天，书里多了一张同学写的借阅卡。']]},
    {title:'墙角的花盆冒出了绿芽',text:'放在教室窗边的旧花盆里突然长出一棵小苗。有人猜是菜，有人坚信它会开花。',options:[
      ['给小苗做观察笔记','know','你隔几天描一次叶子的形状。画到第四张才发现，原来叶子一直朝窗户那边长。'],
      ['和同桌排一张浇水表','social','你们做了张轮班表。遇到下雨天，两个人还特地跑去商量今天要不要少浇一点。'],
      ['放学后约人去操场玩','health','你把照料花盆的机会留给了喜欢它的同学。操场上，你们用两件外套摆出了球门。']]},
    {title:'下雨天的课间可以怎么玩？',text:'操场上全是水，课间只能待在屋里。窗边挪出了两张桌子，谁都可以来定玩法。',options:[
      ['发明一种桌上球赛','social','一团纸、一把尺就开了赛。一开始总有人争规则，于是你们把规则也写成了游戏的一部分。'],
      ['给同学出一道谜题','know','谜面改了三遍才有人猜出来。听见答案那一刻，你比猜中的人还高兴。'],
      ['坐在窗边写雨声','happy','别人去准备下一轮游戏时，你在本子上记下了檐口、玻璃和水桶里三种不同的声音。']]}
  ];
  schoolScenes.push(
    {title:'值日表怎么总有人撞在同一天',text:'班主任让你们看看这周的值日表。正好有两位同学同一天赶不上。',options:[
      ['问清大家什么时候有空，再换一换','social','你替两个人找到了愿意换班的同学，把调整写在了原来那张纸上。'],
      ['把最复杂的几项拆开写','know','你发现倒垃圾和擦黑板其实可以分开排。改完以后，值日表比以前好读多了。'],
      ['挑一件自己能提前做完的事','health','你和愿意留下来的同学先把桌椅摆好。打扫结束以后，操场还亮着灯。']]},
    {title:'谁先听到广播里的谜语',text:'午间广播念了道谜语，谜底要到第二节下课才公布。同学们已经在草稿本上写出好几个答案。',options:[
      ['把不合条件的答案逐个划掉','know','你圈出了题目里最容易看漏的词。听到揭晓时，原来最后留下的答案确实猜对了。'],
      ['找同学交换彼此的猜法','social','你坚持先听完每个人的理由。最后，最安静的同学说出了最接近谜底的答案。'],
      ['只挑一个最好笑的答案记下来','happy','你没有猜对，却把全班笑得最响的那个猜法写到了那天的日记里。']]}
  );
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
      {name:'足球',start:'去踢一场球',first:'你用书包摆出球门。第一脚踢偏了，守门的同学跑去把球捡回来，请你再来一次。',invite:'几个球友想在周末约一场友谊赛，还缺一个人帮着组队。',project:'约朋友组一支球队',echo:'去年临时凑起来的球队又约了一场。有人还穿着你们第一次比赛时手写号码的那件衣服。'},
      {name:'跳绳',start:'跟着学花样跳绳',first:'你练了好久才在起跳时换过手，旁边数拍子的人比你还激动。',invite:'常和你练跳绳的朋友想把几组动作排成一段双人表演。',project:'一起编一段双人跳绳',echo:'你们又拿出了去年编的那段动作，这回在结尾添了个两人面对面的击掌。'},
      {name:'定向运动',start:'拿着手绘图找路',first:'你按图找到了最后一个标记。原来路过很多次的小路，从另一个方向走会这么陌生。',invite:'附近要办一次步行寻宝，大家想让你设计一条新路线。',project:'设计一条寻宝路线',echo:'你看到两个孩子拿着那张路线图在路口转圈。你把最容易看错的那个箭头重新画大了一点。'}
    ],
    [
      {name:'阅读',start:'参加图书交换',first:'你把读到一半的悬念写在推荐卡上，放在书里。没多久就有人跑来问你还能借到哪一本。',invite:'有人打算在周末办一场旧书交换会，请你挑几本真正舍不得放下的书。',project:'筹办一次旧书交换',echo:'你收到一张书签。去年从交换会上带走那本书的人，在背面写了他最喜欢的一段。'},
      {name:'自然观察',start:'认一认路边的鸟和草木',first:'你沿着回家路画下见过的叶子。一棵每天都路过的树，直到今天你才问清它的名字。',invite:'有人想做一份四季观察册。你去年留意过的那些树，正好能当第一批观察点。',project:'做一本四季观察册',echo:'你又去看观察册里的那棵树。对照去年标的日期，今年第一片新叶竟早了好几天。'},
      {name:'小制作',start:'搭一个能转动的小装置',first:'纸轮总蹭着边框。你一点点挪开纸轴，终于看见它一圈接一圈地转了起来。',invite:'家里攒下了些旧零件，你想试试看，能不能拼出一件真的用得上的东西。',project:'用旧零件做一个小夜灯',echo:'去年拼起的小夜灯接触不良。你翻出那时画的草图，只换了一个小零件，它又亮了。'}
    ],
    [
      {name:'画画',start:'试着画一页连环画',first:'你画的人物总歪着脑袋。朋友看完居然认出来了，那是你每天打招呼的邻居。',invite:'活动室的白墙旁空着一块展板，管理员让你自己决定要挂什么。',project:'给自己的连环画办个小展',echo:'有人带着去年的小展照片来找你，说仔细看第二格，才明白故事为什么要这样结尾。'},
      {name:'音乐',start:'试试给一段旋律打节拍',first:'一只铁盒和两支铅笔就能打出好几种声音。你把刚才哼的调子又从头来了一遍。',invite:'两位朋友写了段旋律，想请你一起把它排成一首完整的小曲。',project:'和朋友录一首小曲',echo:'去年的那段录音里混进了一声笑。重听时，你们一致同意，就把它留在那里。'},
      {name:'写作',start:'编一个有两种结局的故事',first:'你把最后一页折了起来，让读的人先猜猜接下来会怎样。有人出了你完全没想到的主意。',invite:'朋友想读你写的故事，还想帮你把它折成一本可以传着看的小册子。',project:'把自己的故事订成一本小书',echo:'那本手订的小书传了一圈又回到你手里，空白页上多了几个读者自己续写的结局。'}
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
      ['老师在黑板右下角留了一行字','放学前老师写下周末活动的地点。同桌看完正好问你，要不要一起去试一次。'],
      ['书包里多了一张活动报名纸','值日结束，老师把活动报名纸挨个发下来。你可以挑一项，也可以把周末留给自己。'],
      ['操场边贴出了周末活动','午休往回走时，你和同学在公告栏前站住了。上面还留着几张可以当场取走的报名条。'],
      ['放学铃响前，大家在传报名本','有人已经把名字写在两项活动后面。报名本传到你桌上时，老师说想一想再交也来得及。']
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
    return dec(l,'youthProject','这次想把时间花在哪儿？',text,options);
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
      return sceneDecision(l,'schoolLife',childhoodPick(l,3505,schoolScenes),helpers);
    }
    if(age>=9&&age<=11&&!done.interest&&age>=childhoodPick(l,3501,[9,10,11,Infinity]))return interestDecision(l,helpers);
    if([13,14,16].includes(age)&&!done.youthProject&&age>=childhoodPick(l,3503,[13,14,16,Infinity]))return youthDecision(l,helpers);
    return null;
  }
  function revisitOwnPlan(l,{dec,opt}){
    if(l.age!==23&&l.age!==26)return null;
    const plan=l.actions.filter(a=>a.id==='exploreInterest').at(-1);
    if(!plan)return null;
    const title='「'+plan.label+'」';
    if(l.age===23&&!l.done.adultPlan){
      const place=l.rural?'镇上的图书室':'社区图书馆';
      return dec(l,'adultPlan','旧本子里，你给自己留了一行字',
        '搬动书架时，一张折起来的纸掉下来。'+plan.age+' 岁那年，你写过想试试'+title+'。碰巧'+place+'正在征集“小时候喜欢做的事”。',[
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
    const first=l.age===26&&!l.done.adultPlanVisit&&l.choices.find(c=>c.id==='adultPlan');
    if(!first||first.option>1)return null;
    if(first.option===1)return dec(l,'adultPlanVisit','旧纸的背面又多了一行',
      '你又翻到写着'+title+'的那页。三年前添上的日期下方，还有一小块空白。',[
        opt('给今天的自己也写两行','知识 +3，心情 +3',()=>{l.stats.know+=3;l.stats.happy+=3;return '你记下这些年摸索出来的一点窍门，还特地留了一个问号，等下次再来答。';}),
        opt('再折好，什么时候想起来再说','心情 +2',()=>{l.stats.happy+=2;return '这回你没给自己定日子。纸页轻轻一折，又回到了熟悉的位置。';})]);
    if(l.rural)return dec(l,'adultPlanVisit','以前那张纸，还记得吗？',
      '镇上的孩子在画自己放学后的生活。上次听过你那段经历的人，问能不能让他们看一眼你小时候写着'+title+'的那一页。',[
        opt('挑能公开的一页，和孩子们聊一会儿','社交 +3，留下一次探望的记录',()=>{
          l.stats.social+=3;return '你只带去了自己愿意分享的那一页。有人看完，翻过本子背面，也写下了第一行。';
        }),
        opt('留在家里，做一份自己的纪念','心情 +3',()=>{
          l.stats.happy+=3;return '你把纸页放回原处，把那个还记得的午后留给自己。';
        })]);
    return dec(l,'adultPlanVisit','上回听你讲故事的人又来信了',
      '当年的馆员记得你讲过'+title+'。这回在整理一组童年口述，可以电话录音，无论住在哪里都能参加。',[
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
      const d=dec(l,'homeLetter','爸妈发来一条消息','手机屏幕亮了起来，家里人想问问你最近过得怎么样。',[
        opt('回消息，说说遇到的事','社交 +6，心情 +3',()=>{s.social+=6;s.happy+=3;return '你说起了最近遇到的难题。屏幕上显示了好几次“正在输入”，最后只发来一句：有难处就说。';},2),
        opt('有空，给家里打个电话','社交 +5',()=>{s.social+=5;return '你们从吃饭聊到近况。挂断电话时，才发现已经过去了半个小时。';}),
        opt('先报个平安，改天再聊','心情 +2',()=>{s.happy+=2;return '你回了条平安消息，把电话记在周末的安排里。';})]);
      d.presentation={kind:'line',from:l.fam.mother.alive?'妈妈':'爸爸',msgs:[l.flags.livesWithParents?'今晚回家吃饭吗？锅里给你留了一份。':'这几天上课忙不忙？宿舍住得还习惯吗？','最近顺利的、不顺利的，都能跟家里说。']};
      return [d];
    }
    return null;
  }
  function academicDecisions(l,{dec,opt}){
    const a=l.age,s=l.stats,r=l.r,done=l.done;
    if(a>=18&&a<=25&&['univ','college'].includes(l.edu.stage)&&!l.edu.admission&&!done.major)return [dec(l,'major','补填专业意向','你重新确认了接下来想学的方向。',D.majors.filter(m=>l.edu.stage==='univ'||m.id!=='education').map(m=>opt(m.name,`${m.skill} · 影响第一份工作`,l=>{l.flags.major=m.id;l.edu.major=m.name;s.know+=4;return `你确认了${m.name}方向。`;},1)))];
    if(G.CNAcademics)return G.CNAcademics.postgrad(l,{dec,opt});
    if(a===(l.flags.gradAge||22)&&l.edu.stage==='univ'&&!done.postgrad)return [dec(l,'postgrad','毕业以后，继续读还是先工作？','图书馆里的座位、招聘会上的队伍、朋友的消息，都在提醒你：又到了一个路口。',[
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
      const field=D.majors.find(m=>m.id===l.flags.major);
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
      return [dec(l,'campusHoliday','这次放假，怎么过？','期末收卷以后，宿管贴出了留校登记表。班群里，有人抢车票，也有人在问假期图书馆几点开门。'+costNote,options)];
    }
    if(l.rural&&a>=8&&a<=10&&a>=childhoodPick(l,3602,[8,9,10,Infinity])&&!done.ruralMarket)return [dec(l,'ruralMarket','赶集日，想去哪儿逛？','你跟着家人去了镇上。卖菜的人忙着过秤，另一头的旧书摊刚把书摆出来。',[
      opt('帮着看摊，学着招呼客人','社交 +4',l=>{s.social+=4;return '你帮家人递袋子、找零钱。熟客买完菜，还特意回头和你说了声谢谢。';}),
      opt('去旧书摊挑一本书','知识 +3，心情 +3',l=>{s.know+=3;s.happy+=3;return '你挑了一本翻旧的故事书。回家的车上有点颠，你还是忍不住先读了几页。';})])];
    if(l.rural&&a>=16&&a<=17&&a>=childhoodPick(l,3603,[16,17,Infinity])&&!done.ruralSummer)return [dec(l,'ruralSummer','放暑假了，给自己找点事做','村里的合作社打算试着在网上卖农产品，镇上的活动室也缺暑期志愿者。你可以挑一件事去做。',[
      opt('帮合作社拍照、打包','知识 +4，社交 +3',l=>{s.know+=4;s.social+=3;return '你拍好第一批照片，跟大家试了几种包装。第一单寄出去以后，群里有人发来一串笑脸。';}),
      opt('去活动室陪小孩阅读','社交 +5，心情 +3',l=>{s.social+=5;s.happy+=3;return '你带着小朋友轮流念一本书。后来每逢周末，总有人提前来帮你擦桌子。';}),
      opt('把这个暑假留给自己','心情 +4',l=>{s.happy+=4;return '你借了几本书，也约了同学到镇上打球。天气热起来时，你们就找个阴凉处聊天。';})])];
    if(l.rural&&G.CNEngine.sameHome(l)&&a>=26&&a<=57&&(a<42||done.housing)&&!done.ruralCoop)return [dec(l,'ruralCoop','合作社问你，要不要一起试试？','合作社想把周边几户人的农产品合在一起发货。有人缺运输，有人不会用手机接单，大家商量先做一期试试。',[
      opt('帮忙做台账和接单','知识 +3，社交 +5',l=>{s.know+=3;s.social+=5;return '你在闲暇时做了份订单表，又教会几位邻居查自己的发货记录。月底大家一起核账，第一次把成本算清楚了。';}),
      opt('报名帮忙送货','社交 +4，心情 +2',l=>{s.social+=4;s.happy+=2;return l.car||l.spouse?.maritalCar?'你把有车的日子排进行程表，顺路把货捎到镇上的取件点。':'你和有车的邻居搭上班，一起把分好的包裹送到镇上的取件点。';}),
      opt('只参加这次试卖','留出时间照顾自己的日常',l=>'你在周末的摊位帮了半天忙。收摊后，大家把剩下的菜分了，约好下回再来。')])];
    const ownPlan=revisitOwnPlan(l,{dec,opt});
    if(ownPlan)return [ownPlan];
    const growing=a<18&&growingUp(l,{dec,opt});
    if(growing)return [growing];
    if(a>=11&&a<=12&&a>=childhoodPick(l,3601,[11,12])&&!done.schoolLetter&&
       G.CNQueer.draw(l.seed,0x53434831)<.32&&G.CNSociety.friend(l).alive){
      const scenes=[
        ['还剩一把教室钥匙','最后一个放学日。门卫问班里谁还没还钥匙，你想起同桌前两天借过一次。','跟同桌一起交还','你们把门锁上，在门口等了一会儿才下楼。','让门卫先登记','你把名字和班级写上。锁门前又回去看了一眼。'],
        ['墙上还留着你们的身高','搬桌子时，同桌发现墙角两道铅笔线。最矮的那道还是三年级画的。','拿纸描下两道线','你把纸折了两折。隔了几年拿出来，才看出来两道线差多少。','给这面墙拍张照','你先拍了墙。同桌举手比了比，还差一点才够到最高那道。'],
        ['照片里少了值日的同学','老师准备拍完最后一张合照就锁门。你发现两个同学还在楼上收清洁工具。','跑上楼叫他们','拖把靠回墙角。拍照的人没等，人齐了又补拍了一次。','请拍照的人等两分钟','你们让出前排。下楼来的两个人刚好站在中间。'],
        ['下学期不坐同一辆车了','你俩本来一起坐公交。今天才知道，同桌的新学校往反方向走。','约好周末在哪站碰头','你们对着车站牌找了一个都到得了的地方。','一起走到车站再分开','你们在车站分开。隔着车窗还说了一遍，别坐过站。'],
        ['同桌还书时夹了一张纸','教室快清空了。同桌还来一本你借给他的书，书里夹着一张小纸条，写着他新学校的名字。','问他开学能不能一起骑车回来看老师','你们约好开学第一个周五碰面。临走前，他在纸条上补了一个能等人的路口。','把纸条当书签，先把剩下的书还完','你把纸条夹回书里。离校前你们一起把桌上剩下的书搬回了图书角。'],
        ['讲台下面有个忘拿的饭盒','值日结束，教室里只剩一个饭盒。你认得盖子上那道刮痕。','帮忙送到车站','你带着饭盒走了两条街。失主接过去，才想起里面还有一只筷子。','拿去门卫室等失主','第二天传达室只有空塑料袋，饭盒已经被拿走了。'],
        ['两盆花得有人带走','窗台上的米兰和吊兰都没人拿。保洁阿姨问，这两盆还要留吗？','和同桌各领一盆','你带那盆坐了半小时车。到家抖掉路上的碎叶，先找了只旧碟子。','问老师放暑假能不能代管','你们把花搬到传达室窗下。开学时可以回来看看。'],
        ['储物柜里一双小球鞋','毕业前清储物柜，老师找出你低年级穿的球鞋。鞋舌上还有家长用记号笔写的名字。','问老师能不能洗干净捐给低年级','你把鞋刷干净交给老师。过了两天，老师说已经有人试过，正合脚。','把旧球鞋带回家','家里人一眼就认出鞋舌上的字。以前怕你在体育课换错鞋，两只都写了名字。']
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
      return [dec(l,'campusSocial','下课后的时间，要留给什么？','室友转来一张社团招新表。班里还有同学在约人做课程以外的小项目。你也可以空出几个下午，先把第一年的课跟上。',[
        opt('参加社团，负责一次活动','社交 +12',()=>{s.social+=12;return '你从在群里发第一条消息开始，练着分工、借场地，也学会了听完反对意见再开口。';}),
        opt('和同学组一个小项目','社交 +8，知识 +2',()=>{s.social+=8;s.know+=5;return '你和几位同学约定每周碰头。一次进度没跟上，你们重新分了工，项目最后交了出去。';},2),
        opt('先把课内和自己的节奏找回来','心情 +4',()=>{s.happy+=4;return '你把课表和常去的地方记熟了，再慢慢认识身边的人。';},2)])];
    }
    if(a===35&&G.CNSociety.parentsAlive(l)&&!G.CNEngine.sameHome(l)&&!done.festival)return [dec(l,'festival','春节快到了，今年怎么过？',l.pref===l.birthPref?'家人开始张罗年夜饭。':'家里问你，回程车票买好了没有。',[
      opt('回家吃一顿团圆饭','花费 1,200 元，社交 +8',l=>{l.savings-=1200;s.social+=8;s.happy+=4;return '你把行李放在门口，熟悉的饭菜已经摆上桌。饭后，家人又往你的包里塞了很多东西。';},3),
      opt('留在现在的城市，和朋友一起过','花费 600 元，心情 +6',l=>{l.savings-=600;s.happy+=6;return '你和朋友一起包饺子、做年夜饭，也给家人打了一个长长的视频电话。';}),
      opt('安排工作，把团聚放在错峰假期','社交 +2',l=>{s.social+=2;return '你选择错峰回家。人少一点，陪家人说话的时间反而多了一点。';})])];
    return null;
  }
  function housing(l,{dec,opt}){
    const p=cityProfile(l),s=l.stats,price=p.homePrice,down=Math.round(price*.3),loan=price-down,rate=.035,years=25;
    const annual=Math.round(loan*rate/(1-Math.pow(1+rate,-years)));
    const money=G.CNEngine.money;
    return dec(l,'housing','想在哪里安一个家？',`你在${G.CNEconomy.locationName(l)}看了看住处，认真比较租金、房价和自己的积蓄。`,[
      opt('按预算购买一套普通住房',`总价约 ${money(price)}，首付 ${money(down)}，手续费 ${money(Math.round(price*.02))}；年还款约 ${money(annual)}`,l=>{
        if(l.savings<down+Math.round(price*.02))return '算过首付和应急金，你决定暂时不买房。把日子过稳，比赶一个时间表更重要。';
        const result=G.CNAssets.transact(l,'buyHome',{size:'small',mode:'loan',use:'self'},()=>{});if(!result.ok)return result.message;s.happy+=5;return `你在${G.CNEconomy.locationName(l)}安下一个家。收房那天，屋子还空着，你先认真量了窗帘的尺寸。`;
      },l.savings>=down+Math.round(price*.02)?2:0),
      opt('继续租住，把余地留给未来',`租金 ${money(p.rent)} / 月`,l=>{l.flags.livesWithParents=false;s.happy+=3;return '你继续租住，给自己留下一笔储备。添上一盏喜欢的灯，屋子就又像家了一点。';},2),
      opt('回到家乡，重新安排生活',l.countySeat?'回家乡住，仍可在本县通勤':'回到家乡后，重新寻找工作',l=>{
        const home=G.CNEconomy.birthAddress(l),local=G.CNEconomy.localCountyMove(l,home);
        G.CNCareer.relocate(l,home.pref,home.city,home.rural,null,home.town);s.social+=8;
        if(local)return '你搬回家乡，把去县城的班车时刻存在了手机里。';
        if(l.town)return '你回到'+l.town.name+'。路过镇街时，你顺手看了看加工厂和客运站贴出的招工单。';
        return l.rural?'你回到老家的村镇。镇上的店换了几家，等车的地方也和记忆里不一样了。你找人问起附近的工作。':`你回到${l.city}。熟悉的小店还在，你决定给自己一点时间，把新的生活慢慢安顿下来。`;})
    ]);
  }
  function year(l,{log}){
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
    if(a===35&&G.CNSociety.parentsAlive(l)&&G.CNEngine.sameHome(l)&&!l.done.festival){l.done.festival=true;log(l,'family',l.rural?'村里陆续响起招呼声。你和父母约好年夜饭的时间，回家前顺路给他们捎上镇上买的年货。':'春节前，你和父母约好了年夜饭的时间。就在同一座城里，不用赶车，带上他们爱吃的东西就能回家。');}
    G.CNStudy.year(l,log);
    G.CNRaising?.year(l);
    if(l.job&&!l.retired){l.income=Math.max(G.CNCareer.floor(l),l.income);G.CNPension.record(l);l.careerYears++;l.careerIncome+=G.CNEconomy.earned(l);}
    if(l.retired&&!l.pension.calculated)G.CNPension.retire(l);
    if(l.spouse)l.spouse.income=Math.round((l.spouse.income||40000)*1.015);
    let support=0,tuition=0,pay=G.CNEconomy.takeHome(l);
    const spousePay=l.spouse?Math.round(l.spouse.income*(a<62?.84:.5)*.65*(G.CNRaising?.wage(l,'spouse')??1)):0;
    // 年满一岁后结算刚读完的学年；录取在当年的账本之后，毕业年仍有最后一学年费用。
    const studying=a>=18&&['univ','college','grad'].includes(l.edu.stage)&&a<=(l.flags.gradAge||22)&&!l.job;
    const dependent=isDependent(l)||a===18&&!l.done.further;
    const independent=!dependent&&!l.flags.livesWithParents&&!l.flags.livingWithChild;
    const campus=studying?G.CNStudy.studentBudget(l):null;
    const cohab=G.CNRaising?.cohabitation(l,log)||{extra:0,food:0,pay:0};
    const rent=campus?campus.rent:l.house||G.CNFamily.spouseHome(l)||!independent?0:Math.round(p.rent*12*(l.spouse?1.16:1)*(G.CNHomeStories?.rentFactor(l)??1))+cohab.extra;
    const daily=campus?campus.daily:dependent?0:Math.round(p.food*12*(l.spouse?1.6:1)*(l.flags.livesWithParents?.65:l.flags.livingWithChild?.74:l.retired?.87:1))+cohab.food;
    const children=G.CNFamily.childExpenses(l,!G.CNRaising);
    const childcare=G.CNRaising?.careExpense(l)||0;
    const previousCare=(l.fam.father.alive||l.fam.mother.alive)?(l.flags.care==='service'?4800:l.flags.care==='time'?1800:0):0;
    const care=G.CNParentCare?.annualCost(l)??previousCare;
    const studyFunding=studying&&l.edu.funding;
    let tuitionSupport=0;
    if(campus)({tuition,support,tuitionSupport}=campus);
    const {campusPay,campusGrant}=G.CNStudy.settleCampus(l,studying,tuition+daily+rent,support+tuitionSupport,log);
    const workGap=Math.max(0,daily-support-campusPay-campusGrant-Math.max(0,l.savings));
    const studentWork=studyFunding&&a>studyFunding.startAge?Math.min(workGap,6000):0;
    if(studyFunding&&(studentWork>0||campusPay>0&&daily>support))studyFunding.yearsWorked++;
    if(studentWork>0){
      l.stats.happy-=2;
      log(l,'work','家里给的生活费还有缺口。你这学年课余打工挣了 '+G.CNEngine.money(studentWork)+'，把这笔钱用在日常开销上。');
    }
    const loanFunding=studying?Math.max(0,tuition+daily+rent-support-tuitionSupport-campusPay-campusGrant-studentWork):0;
    l.studentDebt+=loanFunding;
    const investmentChange=G.CNFinance.year(l,log),assets=G.CNAssets.year(l,log),{principal,interest,mortgagePay,rentalIncome,propertyCost,carCost,valueChange}=assets;
    let studentPay=0;if(!studying&&l.income>0&&l.studentDebt>0){studentPay=Math.min(l.studentDebt,Math.round(l.income*.08));l.studentDebt-=studentPay;}
    const worldCost=G.CNWorld.costs(l,daily,carCost);
    const costs=daily+rent+children+childcare+care+tuition+mortgagePay+studentPay+propertyCost+carCost+worldCost;
    const received=pay+spousePay+support+tuitionSupport+campusPay+campusGrant+studentWork+loanFunding+rentalIncome+cohab.pay;
    const childAllowance=G.CNRaising?.settle(l,l.savings+received-costs,log)||0;
    const expense=costs+childAllowance;
    const balance=dependent?0:received-expense;
    const savedRent=!campus&&independent&&(l.house||G.CNFamily.spouseHome(l))?Math.round(p.rent*12*(l.spouse?1.16:1)):0;
    l.savings+=balance;G.CNAssets.sync(l);
    l.finances={year:l.year,gross:G.CNEconomy.earned(l),pay,spousePay,support,tuitionSupport,campusPay,campusGrant,studentWork,daily,rent,children,childcare,childAllowance,cohabPay:cohab.pay,worldCost,savedRent,care,tuition,mortgagePay,principal,interest,studentPay,loanFunding,rentalIncome,propertyCost,carCost,valueChange,investmentChange,expense,balance,model:true};
    if(!dependent&&(a===18||a%5===0))log(l,'money',`${l.year} 年的家庭账本：到账约${G.CNEngine.money(received-loanFunding)}，生活和还款约${G.CNEngine.money(expense)}。${balance>=0?'本年存下':'本年超支'}约${G.CNEngine.money(Math.abs(balance))}。`,'neutral','薪酬扣除、伴侣共同生活投入、租金、学费、照护和借款均为游戏估算，不对应真实政策或金融合同。');
    if(studying){G.CNAcademics?.year(l,log);G.CNAcademics?.beforeFinish(l,log);}
    const scheduledFinish=studying&&a===(l.flags.gradAge||22);
    if(scheduledFinish&&studyFunding)G.CNEducation.finishDegree(l,log);
    if(studying&&loanFunding>0&&scheduledFinish)log(l,'school',support>0?'家里分担了一部分求学费用，剩下的记为教育借款。你打算工作后慢慢还。':'你把这一学年尚未补足的求学费用记为教育借款，准备工作后慢慢还。','neutral');
    if(a===1){
      const birthdays=[
        '周岁那天，大人在饭后拍了段小视频。镜头一直追着你跑，谁也没顾上摆姿势。',
        '家里在晚饭时煮了几碗面。你把一根面条攥在手里，平时吃得最快的人反倒等着你慢慢吃。',
        '有人在门框内侧划了条细线，写下今天的日期。后来每次路过，你都想用手摸摸那个记号。',
        '周岁那天家人没能凑齐。看顾你的人用手机拍下你挥手的样子，等大家有空再发过去。'
      ];
      log(l,'family',childhoodPick(l,0x42445259,birthdays),'good');
    }
    if(a===16&&l.edu.stage==='voc')log(l,'school','实训课上，你第一次独立完成了一道工序。老师说，认真做事也是一种本事。','good');
    if(a===19&&['univ','college','grad'].includes(l.edu.stage))log(l,'school',l.edu.campus?.lodging==='commute'?'课表夹在通学卡的卡套里。晚课散场时，你和同路的同学一起赶末班车。':'你住进宿舍，在食堂排队，在社团招新时犹豫，也开始和来自不同地方的人做朋友。','good');
    if(a>=18&&a%12===0){const c=culture[l.birthPref];log(l,'story',`一个想家的晚上，你忽然想吃${c[1]}。记忆里还有${c[2]}。`);}
    if(a>=20&&a%11===0&&l.pref!==l.birthPref&&G.CNSociety.parentsAlive(l))log(l,'family','你订好了回家的车票。车窗外的景色越来越熟悉，家人的消息也越来越密。','good');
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
    const options=candidates.filter(t=>!used.has(t));
    return options.length?l.r.pick(options):'';
  }
  function actionOptions(l){
    if(!l.alive)return [];
    return [
      {id:'exercise',label:l.age<18?'去操场动一动':'散步或锻炼',hint:'健康 +3，心情 +1',ok:l.age>=6,cost:0},
      {id:'read',label:'读书学点新东西',hint:'知识 +1，心情 +1',ok:l.age>=6,cost:0},
      {id:'family',label:'和家人聊一会儿',hint:'社交 +4，心情 +2',ok:l.age>=6&&!G.CNMissingChild?.separated(l),cost:0},
      {id:'travel',label:l.age<18?'和同学出去走走':'给自己一个短假',hint:'心情 +6，花费 '+(l.age<18?'100':'1,200')+' 元',ok:l.age>=12,cost:l.age<18?100:1200},
      {id:'skill',label:'上一门技能课',hint:'知识 +2，花费 2,000 元',ok:l.age>=18&&!l.retired,cost:2000},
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
      const classes={reading:{name:'读书与兴趣课程',cost:l.age<18?0:300,know:1},skill:{name:'职业技能课程',cost:4000,know:3},degree:{name:'继续教育深造',cost:20000,know:1}},course=classes[args.id];
      if(!course||l.age<18&&args.id!=='reading')return fail('这个阶段还不能报名该课程。');
      if(l.flags.studyYear===l.age)return fail('这一年的课程已经安排好了。');
      if(args.id==='degree'&&(!l.job||l.retired||l.flags.furtherStudy||['univ','college','grad'].includes(l.edu.stage)&&!l.job))return fail('目前已有学习安排，或暂不适合报名。');
      if(args.id==='degree'&&/博士/.test(l.eduDone||''))return fail('已经完成较高学历，可以继续选择读书或技能课程。');
      if(l.savings<course.cost)return fail('存款不足，先为生活留一些余地。');
      l.flags.studyYear=l.age;l.stats.know+=course.know;
      if(args.id==='degree'){const target=G.CNStudy.begin(l);record(`你花费 20,000 元报名半工半读的${target}升学准备。从现在起工作收入按七成领取，明年查询考试结果；通过后再完成后续课程。`,course.cost);return {ok:true,message:'已开始半工半读，明年查询考试结果。'};}
      record(l.age<18?(G.CNMissingChild?.separated(l)?'老师帮你在学校报了阅读课。你和同桌借了同一本书，约好看完再聊。':'你报名参加了阅读课，和几个同学借了同一本书。'):`你花费 ${G.CNEngine.money(course.cost)} 报名${course.name}${args.id==='degree'?'，接下来三年继续学习，学费已一次付清':'，开始认真学一点新东西'}。`,course.cost);
    }else if(action==='wellbeing'){
      const services={gym:{name:'健身房月卡',cost:180,age:16,health:1,happy:1},checkup:{name:'年度体检',cost:600,age:18,health:1,happy:0},parents:{name:'父母体检',cost:600*[l.fam.father,l.fam.mother].filter(p=>p.alive).length,age:18},match:{name:'相亲见面',cost:300,age:20}};
      const service=services[args.id];if(!service||l.age<service.age)return fail('现在还不能安排这项活动。');
      if(l.flags['service_'+args.id]===l.age)return fail('今年已经安排过这项活动。');
      if(args.id==='parents'&&!G.CNSociety.parentsAlive(l))return fail('父母已经离世，不能再安排体检。');
      if(args.id==='match'&&(l.partner||l.spouse||l.romance?.candidate))return fail('先认真处理眼前的感情，再考虑新的相识。');
      if(args.id==='match'&&(l.flags.familyCrisisAge===l.age||l.flags.familyMilestoneAge===l.age))return fail('今年先给自己一点时间，明年再安排新的相识。');
      if(l.savings<service.cost)return fail('积蓄不足，先留一些钱给日常生活。');
      l.flags['service_'+args.id]=l.age;l.stats.health+=service.health||0;l.stats.happy+=service.happy||0;
      if(args.id==='parents')for(const p of [l.fam.father,l.fam.mother])if(p.alive)p.health=Math.min(100,p.health+10);
      if(args.id==='match')G.CNSociety.meet(l,'相亲见面');
      record(`你花费 ${G.CNEngine.money(service.cost)} 安排了${service.name}。${args.id==='parents'?'你陪家人取回报告，提醒他们按时复查。':args.id==='match'?`你和${l.romance.candidate.name}见了面，接下来是否交往，由你决定。`:'你给自己的身体和心情留出了一点照顾。'}`,service.cost);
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
    const text={exercise:'你给自己留出时间活动身体，回来以后精神好了一点。',read:'你关掉手机，认真读了几页书，又学会了一点新东西。',family:'你和家人好好聊了一会儿。没有什么大事，但彼此都安心了一点。',travel:'你暂时离开熟悉的日常，出去走了走，带着一点新鲜感回来。',skill:'你报名上一门技能课，把学到的东西一点点用在生活和工作里。',rest:'你把能推迟的事暂时放下，认真休息了一天。'};
    l.actions.push({age:l.age,id,label:o.label});log(l,'action',text[id],'good');return true;}
  function achievements(l){const all=[
    ['first','一生的起点','完成出生，开始这一生',!!l.started],['graduate','书页翻到下一章','完成高等教育',/本科|大专|硕士/.test(l.eduDone||'')],
    ['away','去远方看看','曾经离开出生城市生活',l.trail.some(t=>t.pref!==l.birthPref||t.city!==l.birthCity)],['family','新的牵挂','迎来自己的孩子',l.kids.length>0],
    ['buffer','手里有一点余地','曾积攒 10 万元',l.peak.savings>=100000],['home','把灯留给自己','拥有一套住房',!!l.house],
    ['hobby','日子有自己的味道','发展了至少两种兴趣',l.hobbies.length>=2],['memoir','留一页给后来的人','整理了自己的回忆',!!l.flags.memoir],
    ['note','记住这一刻','为人生写下便签',l.notes.length>0],['long','和日子慢慢相处','活到 80 岁',l.age>=80]
    ];return all.map(([id,title,text,unlocked])=>({id,title,text,unlocked}));}
  G.CNLocal={isDependent,init,normalize,addDecisions,housing,year,contextualStory,schoolContact,academicDecisions,kindergartenYear,cityProfile,familyLabel,culture,actionOptions,act,spend,achievements};
})(typeof window!=='undefined'?window:globalThis);
