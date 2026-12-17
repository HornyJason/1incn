/* 婚前协商、领养、红包与隔代照护。 */
(function(G){
  const money=n=>G.CNEngine.money(n),draw=(l,n)=>G.CNQueer.draw(l.seed,n);
  function normalize(l){
    l.kinship=l.kinship||{gifts:[],pendingGifts:[],adoption:null,care:null};
    const partner=l.spouse;
    if(l.year<2025&&partner?.marriedAge===l.age&&!partner.eraAdjusted&&Number.isFinite(partner.income)){
      const rates=G.CNEras?.rates(l);
      if(rates){
        partner.income=Math.round(partner.income*rates.wage);
        partner.eraAdjusted=true;
      }
    }
    l.kids.forEach((k,i)=>{
      k.id=k.id||`child-${k.birthAge}-${i}`;
      if(k.nextStep&&l.born.y+k.birthAge+18<2018)k.nextStep.intake=l.born.y+k.birthAge+18;
    });
    return l.kinship;
  }
  // 换到孩子的视角时，家长是谁要以成为一家人那年为准，不能用上局结束时的伴侣代替。
  function otherParent(l,partner=l.spouse){
    const p=partner;
    if(!p||p.alive===false)return null;
    return {name:p.name,sex:p.sex,ageDiff:p.ageDiff??0,income:Math.round(p.income||0)};
  }
  function validParent(p){
    return p==null||typeof p.name==='string'&&p.name.length>0&&p.name.length<=30&&
      ['M','F'].includes(p.sex)&&Number.isInteger(p.ageDiff)&&Math.abs(p.ageDiff)<=65&&
      Number.isInteger(p.income)&&p.income>=0&&p.income<=1e11;
  }
  const validParents=l=>l.kids.every(k=>validParent(k.otherParent));
  function newName(l,year,sex){
    const relatives=new Set([l.name.sei+l.name.mei,l.spouse?.name,...l.kids.map(k=>k.name)]);
    const names=G.CNSociety.givenNames(year,sex).map(n=>l.name.sei+n);
    const options=names.filter(n=>!relatives.has(n));
    return l.r.pick(options.length?options:names);
  }
  function amounts(l){const p=G.CNEconomy.profile(l);return (p.tier==='大城市'?[600,3000,10000]:p.tier==='区域中心城市'?[400,2000,8000]:p.tier==='县镇'?[200,600,4000]:[200,1000,6000]).map(n=>{
      const v=G.CNPrices.cost(l,n),unit=v<50?5:v<200?10:v<1000?100:v<5000?200:500;
      return Math.max(unit,Math.round(v/unit)*unit);
    });}
  function recipients(l){
    normalize(l);
    const person=(id,name,relation)=>({id,name,label:name+'（'+relation+'）'});
    return [
      ...l.kids.filter(k=>k.alive!==false).map(k=>person(k.id,k.name,k.sex==='F'?'女儿':'儿子')),
      ...l.fam.siblings.flatMap((s,i)=>{
        if(s.alive===false||l.age+s.age<0)return [];
        const relation=s.age>0?(s.sex==='M'?'哥哥':'姐姐'):(s.sex==='M'?'弟弟':'妹妹');
        return [person('sibling-'+i,(s.sei||l.name.sei)+s.name,relation)];
      }),
      ...l.friends.filter(f=>f.alive&&l.age>=G.CNSociety.firstSeen(f)&&!G.CNSociety.isPartnerContact(l,f))
        .map(f=>({id:'friend-'+f.id,name:f.name,label:G.CNSociety.personLabel(f,l)})),
      ...['father','mother'].filter(k=>l.fam[k].alive)
        .map(k=>person(k,(l.fam[k].sei||'')+l.fam[k].name,G.CNSociety.parentTitle(k,l)))
    ];
  }
  function gift(l,to,amount,occasion='日常心意'){
    const s=normalize(l);if(!Number.isInteger(amount)||!amounts(l).includes(amount)||l.savings<amount)return false;
    l.savings-=amount;l.stats.social+=.5;s.gifts.push({age:l.age,to:to.id,name:to.name,amount,occasion});
    if(l.finances?.year===l.year){l.finances.gifts=(l.finances.gifts||0)+amount;l.finances.other=(l.finances.other||0)+amount;l.finances.expense+=amount;l.finances.balance-=amount;}return true;
  }
  function adoptionPlan(l){
    const fee=G.CNPrices.cost(l,2000),min=l.age>=60?Math.max(6,l.age-65):1,max=l.age>=60?15:5;
    const reason=l.kinship?.adoption?'已交申请，明年出结果。':
      l.age<30||l.age>75?'游戏中 30 至 75 岁可以申请领养。':
      l.flags.adoptionYear===l.age?'今年已经申请过了。':
      l.kids.filter(k=>k.alive!==false).length>=3?'家里已有三个孩子，暂时不能再申请。':
      l.savings<fee?'材料和路费还差 '+money(fee-l.savings)+'。':'';
    return {fee,min,max,reason};
  }
  function request(l,action,args,log){
    const s=normalize(l),fail=message=>({ok:false,message});if(!l.alive||l.age<18)return fail('成年后再安排这些家庭心意。');
    if(action==='tryChild')return tryChild(l,log);
    if(action==='hostParents')return G.CNHousehold.host(l,args.id,log);
    if(action==='gift'){
      const to=recipients(l).find(p=>p.id===args.id);if(!to)return fail('暂时没有这个收红包的人。');
      if(s.gifts.some(g=>g.age===l.age&&g.to===to.id&&g.occasion==='日常心意'))return fail('今年已经给对方包过这份红包了。');
      if(!gift(l,to,args.amount))return fail('请按当前预算选择红包金额。');
      const id=to.id.startsWith('friend-')?to.id.slice(7):to.id;
      const childIndex=l.kids.findIndex(child=>child.id===id);
      G.CNPeople?.favor(l,childIndex>=0?'child-'+childIndex:id,'说起那份 '+money(args.amount)+' 的红包。');
      log(l,'family',`你给${to.name}包了 ${money(args.amount)} 红包，送上一份日常的心意。`,'good');return {ok:true,message:'红包已经送出。'};
    }
    if(action==='adopt'){
      const {fee,min,max,reason}=adoptionPlan(l);
      if(reason)return fail(reason);
      const sex=l.r.chance(.5)?'M':'F',childAge=l.r.int(min,max);
      s.adoption={age:l.age,resultAge:l.age+1,childAge,sex,name:newName(l,l.year-childAge,sex)};
      l.flags.adoptionYear=l.age;l.savings-=fee;
      if(l.finances?.year===l.year){l.finances.other=(l.finances.other||0)+fee;l.finances.expense+=fee;l.finances.balance-=fee;}
      log(l,'family','你开始办理领养申请，安排材料、出行和家庭探访，预留了 '+money(fee)+'。审核的消息要等到明年。');return {ok:true,message:'领养申请已记下，明年等候消息。'};
    }
    return fail('未知的家庭安排。');
  }
  function enqueue(l,id,name,kind,text){const s=normalize(l);if(l.done['gift_'+id]||s.pendingGifts.some(p=>p.id===id))return;s.pendingGifts.push({id,name,kind,text});}
  const activities=[
    {interest:'动手制作',first:'用纸板做一架会转的风车',early:'试了三个大小的叶片，终于让风车在窗边转起来了',earlyEcho:'拿出去年剩下的纸板，这回自己给风车加了一个底座',
      project:'想做个能夹在床头的阅读灯，试了两次竹夹都往下掉',help:'给孩子找些废料，陪着试不同的夹法',later:'拿旧衣夹和软垫试了一遍，终于把灯夹稳了，合上书不用再摸黑下床',laterEcho:'把第一版歪掉的夹子也留着，后来做小书架时正好拿来固定木片'},
    {interest:'画画',first:'画一只晒太阳的猫',early:'把面馆门口那只猫画成了一个毛团，只露出半截尾巴',earlyEcho:'又去面馆蹲了半天，这回画到了猫打哈欠的样子',
      project:'想给校刊画一组插图，第一稿画完了，还没想好要不要投稿',help:'帮孩子找一位愿意看初稿的读者',later:'听过读者的意见，挑了自己最喜欢的一幅寄给校刊',laterEcho:'给你看新画的封面，纸上那扇窗户和家里的一模一样'},
    {interest:'自然观察',first:'去找屋檐下燕子衔来的泥',early:'在路对面看了一会儿鸟窝，回家凭记忆画出了它的位置',earlyEcho:'记住了去年见到燕子的日子，今年又在同一处张望了好几回',
      project:'想把附近的树认全，还拉了一位同学一起记它们什么时候开花',help:'陪孩子走一遍准备记录的路线',later:'选了三棵常见的树，给每一棵拍了第一张观察照',laterEcho:'把同一棵树四季的照片拼到一起，寄给了当初一起认树的同学'},
    {interest:'运动',first:'拿粉笔画条线，和邻居接力跑',early:'把起点画在树影下，跑了两轮又发明了一套传棒的暗号',earlyEcho:'发现新来的小朋友还不熟悉规则，跑前主动做了一遍示范',
      project:'想自己约一场周末球赛，又担心第一次来的同学坐冷板凳',help:'把找场地的办法告诉孩子',later:'问好了场地，和同学一起商量出每个人都能上场的轮换表',laterEcho:'如今开赛前总记得多带一件背心，留给第一次来的队友'},
    {interest:'讲故事',first:'给两只袜子做的手偶编一出戏',early:'一人换了三种嗓音，讲到一半自己先笑出了声',earlyEcho:'把去年的手偶找了出来，这回新添了一只总爱问路的小狐狸',
      project:'想把街坊的故事录成一段声音，写好了问题，还缺一位愿意开口的人',help:'让孩子先拿你试一次采访',later:'自己剪掉了长长的停顿，却特意保留了你们同时笑出来的那一段',laterEcho:'放给你听新录的一段采访，开头那句问候听着已经很自然了'}
  ];
  const childInterests=activities.map(a=>a.interest);
  const olderActivities=[
    {interest:'动手制作',first:'用空线轴做一辆小车',
      early:'给线轴绕上皮筋。小车一松手就朝后跑，一头撞进了鞋里',earlyEcho:'又做了一辆线轴车。这次车头车尾各画一双眼睛，往哪儿跑都对',
      project:'要给邻居家的小孩装一辆木头滑板车。轮子有了，还少两根一样粗的轴',
      help:'翻翻家里的旧铁件',later:'把两根旧车轴磨到一样长。轮子装上去一转，院里好几个孩子都来排队',
      laterEcho:'推回一辆缺了轱辘的手推车。人家听说上回那辆滑板车好用，特意来请教'},
    {interest:'画画',first:'照着挂历画一头小鹿',
      early:'照着挂历画到一半，才发现小鹿的角伸到纸外头了。你把一张旧信封拆开，粘在上面',earlyEcho:'在床头又贴了一头自己画的小鹿。这回两只角都画下了',
      project:'想给班里画张运动会的海报。比赛还没开始，跑步的人怎么画呢',
      help:'到院子里摆个起跑的样子',later:'画了三遍你蹲下起跑的样子。海报一贴出去，你一眼就认出了自己的布鞋',
      laterEcho:'把旧海报折好给你，说有张新画要挂在走廊里了'},
    {interest:'自然观察',first:'找几片叶子夹进书里',
      early:'捡到一片有七个小洞的树叶，说什么都要留着',earlyEcho:'翻出那片有七个小洞的叶子。夹过它的两页纸上，各多了一棵浅黄色的小树',
      project:'要给学校院子里的树挂名牌。最后一棵，班里谁也叫不上名',
      help:'陪孩子带片叶子去问种树的人',later:'记下那棵榆树的名字，把叶子描在木牌背面，连叶边的小锯齿也没漏',
      laterEcho:'说树干长粗了，周日还得给几棵树的名牌换根长绳'},
    {interest:'运动',first:'找根长绳练跳大绳',
      early:'跳进绳圈就忘了往外跑。你在旁边数到二十，甩绳的人先喊累了',earlyEcho:'开始替个子小的孩子甩绳，一边喊“一二”，一边把手往低处放',
      project:'想在放学后教低年级的孩子打乒乓球。学校那张球台早有人占了',
      help:'找块平整的木板试试',later:'拿两条长凳架了张球台，中间竖一排旧书当网。第一天就打丢了三个球',
      laterEcho:'带人来借球台，说新来的一年级学生连球拍都做好了'},
    {interest:'讲故事',first:'翻小人书讲故事',
      early:'把小人书上最后两页捂住，说想让坏人再跑一会儿',earlyEcho:'借回来一本掉了封底的小人书，自己编了三个结尾',
      project:'要给学校广播站写一段故事。第一次试读，自己笑得没法往下念',
      help:'你来念一遍，让孩子掐时间',later:'在稿纸上画了几个圈。你读到有圈的地方就停一停，给人留出笑的工夫',
      laterEcho:'念起新写的故事。念到画圈的地方，你还没笑，隔壁先传来一阵笑声'}
  ];
  const interestsFor=year=>year<1998?olderActivities:activities;
  const futures={
    '动手制作':['智能制造','设备维修','设备技术员'],
    '画画':['视觉设计','印刷制版','印务制作员'],
    '自然观察':['园艺','苗圃养护','苗木养护员'],
    '运动':['社会体育','运动场地维护','场馆运营员'],
    '讲故事':['编辑出版','音频剪辑','音频制作助理']
  };
  // 智能制造工程于 2017 年获批。用入学年份固定专业，跨年、读档时仍然对得上。
  // https://www.moe.gov.cn/jyb_xxgk/xxgk_jyta/jyta_zcs/201901/t20190118_367361.html
  function childPath(step){
    if(step.intake<2018&&step.focus==='动手制作')return ['机械制造','机修','机械技术员'];
    if(step.intake<2005){
      if(step.focus==='画画')return ['工艺美术','印刷制版','印刷厂制版工'];
      if(step.focus==='讲故事')return ['汉语言文学','排字','印刷厂校对员'];
      if(step.focus==='运动')return ['体育教育','场地维护','体育场管理员'];
    }
    return futures[step.focus];
  }
  function childStatus(k){
    const p=k.nextStep;
    if(!p)return k.education==='大学在读'?'曾获大学录取':k.education||'';
    const [subject,trade,job]=childPath(p);
    if(p.route==='study')return p.completed?(p.school?p.school+' · ':'')+subject+'毕业 · '+job:(p.school?p.school+' · ':'')+subject+'在读'+(p.monthlyAllowance!=null?' · 每月生活费 '+money(p.monthlyAllowance):'');
    if(p.route==='apprentice')return p.completed?trade+'已出师 · '+job:trade+'学徒';
    return job+' · 已就业';
  }
  function validChildStep(l,k){
    const p=k.nextStep,age=l.age-k.birthAge;
    if(!validParent(k.otherParent))return false;
    return p==null||age>=18&&Object.hasOwn(futures,p.focus)&&['study','apprentice','work'].includes(p.route)
      &&(p.intake==null||p.intake===l.born.y+k.birthAge+18)
      &&(p.support==null||['funds','time','own'].includes(p.support))
      &&(p.monthlyAllowance==null||Number.isInteger(p.monthlyAllowance)&&p.monthlyAllowance>=0&&p.monthlyAllowance<=6000&&p.route==='study')
      &&(p.completed==null||p.completed===true&&p.route!=='work'&&age>=(p.route==='study'?22:20));
  }
  // 地区分组参照《人口研究》2017 年第 41 卷，表 2。出生地只用作故事背景，游戏没有完整户籍记录。
  // https://rkyj.ruc.edu.cn/EN/article/downloadArticleFile.do?attachType=PDF&id=3495#page=8
  const ruralFamily=pref=>/^(北京|天津|上海|江苏|四川|重庆)/.test(pref)?'one':
    /^(青海|海南|云南|西藏|宁夏|新疆)/.test(pref)?'two':'interval';
  function siblingChance(l){
    const year=l.born.y;
    if(year>=2016)return .33;
    if(year<1970)return l.rural?.69:.57;
    if(year<1980)return l.rural?.58:.4;
    if(!l.rural)return year>=2014?.19:.1;
    return {one:.19,interval:.35,two:.48}[ruralFamily(l.pref)];
  }
  function spouseOnlyChild(l){
    const partner=l.spouse||l.partner;
    if(!partner)return false;
    const born=l.born.y-(partner.ageDiff||0);
    const salt=Array.from(partner.name||'').reduce((hash,letter)=>Math.imul(hash,31)+letter.codePointAt(0),0x35ce46);
    return draw(l,salt)<(born<1970?.12:born<1980?.25:partner.hometown?.rural?.41:.74);
  }
  // 以年为步长重现几次转折。各地执行月份、特殊审批和再婚家庭没有逐案模拟。
  // https://www.stats.gov.cn/zs/tjwh/tjkw/tjzl/202304/P020230419425666818737.pdf#page=4
  // https://www.nhc.gov.cn/xcs/wzbd/201612/dd148dc2873a4015ba0c015c3846310e.shtml
  // https://www.nhc.gov.cn/fzs/c100048/202303/fbbf58febae1445f820648195eab70be.shtml
  function familyWindow(l,count){
    if(!count||l.year<1980||l.year>2021)return null;
    const rural=!!l.birthVillage&&(l.spouse||l.partner).hometown?.rural;
    if(count===2){
      // https://so.china-embassy.gov.cn/zfgx/202106/t20210615_9099465.htm
      if(rural&&l.birthPref==='新疆维吾尔自治区')return {year:2017,reason:'你们回乡问过了，家里可以再添一个孩子。'};
      return {year:2021,reason:'三孩政策落地了。'};
    }
    if(l.year>=2016)return {year:2016,reason:'现在可以生两个孩子了。'};
    const policy=rural?ruralFamily(l.birthPref):'one';
    if(policy==='two'||policy==='interval'&&l.kids.find(child=>child.alive!==false)?.sex==='F'){
      return {year:1984,reason:'你们回'+l.birthCity+'老家问过了。'+(policy==='two'?
        '两家都在农村，按当地的办法，可以申请再要一个孩子。':'老大是个姑娘，也到了间隔的年头。乡里说，家里可以申请再要一个孩子。')};
    }
    const selfOnly=!l.fam.siblings.length&&l.thread?.kind!=='sibling';
    const partnerOnly=spouseOnlyChild(l);
    if(selfOnly&&partnerOnly)return {year:2011,reason:'你俩都是独生子女，问过了，可以申请生第二个孩子。'};
    if(selfOnly||partnerOnly)return {year:2014,reason:(selfOnly?'你':(l.spouse||l.partner).name)+'是家里的独生子女。“单独两孩”办起来了，你们也能申请。'};
    return {year:2016,reason:'现在可以生两个孩子了。'};
  }
  const jacket=l=>/^(广东|广西|海南|福建)/.test(l.birthPref)?'小褂子':'小棉袄';
  function familyWait(l,{dec,opt},slot,eligibleYear){
    const spouse=l.spouse;
    const child=l.kids.findLast(item=>item.alive!==false);
    const third=l.kids.filter(item=>item.alive!==false).length===2;
    const id=(third?'familyBunk_':'familyJacket_')+spouse.marriedAge+'_'+slot;
    if(l.done[id])return null;
    const close=waiting=>{
      normalize(l).familyPlanning={marriedAge:spouse.marriedAge,slot,attempts:0,
        nextAge:waiting?l.age+eligibleYear-l.year:null,...(waiting?{held:true,third}:{})};
      l.flags.familyMilestoneAge=l.age;
    };
    const options=[
      opt(third?'先空着，以后再商量':'收起来，往后有新消息再说','先不添孩子，往后再谈可能已经晚了',()=>{
        close(true);
        if(third)return '孩子们爬上了新买的上下铺。墙角空出来的那块地，你们没急着添家具。';
        return '你把两只袖子交叠起来，叠好放进柜子。'+spouse.name+'按住柜门：“先别关，扣子还少一颗。”';
      },2),
      opt(third?'留给两个孩子玩':'送给亲戚家的小孩','家里不再添孩子，心情 +2',()=>{
        close(false);
        l.stats.happy+=2;
        if(third)return '你们说定，两个就够了。孩子把床单往上铺一系，底下那块地方成了新家，大人进去得先敲门。';
        return '你俩商量好，家里就这么些人，挺好。临送走前，'+child.name+'伸手进口袋，摸出两颗早就找不着的玻璃珠。';
      },2)
    ];
    const index=l.kids.indexOf(child);
    if(G.CNEngine.freeTime?.(l)&&l.age-child.birthAge<16){
      options.push(opt(third?'和'+child.name+'一起钉个小书架':'拆了做个挎包，让'+child.name+'帮忙',
        '不再添孩子。占 1 个空档，'+child.name+'的知识值 +4',()=>{
        close(false);
        G.CNEngine.useTime(l,third?'钉小书架':'改'+jacket(l));
        child.know=Math.min(100,(child.know??30)+4);
        if(!child.interest)child.interest='动手制作';
        if(third){
          G.CNPeople?.favor(l,'child-'+index,'一起钉了个小书架。');
          return child.name+'负责量尺寸，你把架子钉牢。头一回摆上去的书没几本，一人一层，空得能放下半个玩具箱。';
        }
        G.CNPeople?.favor(l,'child-'+index,'一起把'+jacket(l)+'改成了挎包。');
        return child.name+'用线量好包带的长短，站在凳子上试背。“再长一点吧，明年我还要长个儿。”';
      }));
    }
    const place=l.rural?'乡里':'街道';
    const rule='你俩刚到'+place+'问过，按眼下的条件，还办不了再生育的手续。';
    return [dec(l,id,third?'墙角多出半张床的地方':'这件'+jacket(l)+'还留吗？',
      third?'给两个孩子换了上下铺，墙角多出半张床的地方。'+rule+spouse.name+'问：“这儿还给小床留着吗？”':
      spouse.name+'从柜子里找出一件'+jacket(l)+'，'+child.name+'已经穿不下了。'+rule+'“这件要给亲戚家送去吗？”',options)];
  }
  function afterFamilyWait(l,log){
    const plan=l.kinship?.familyPlanning;
    if(!plan?.held||plan.nextAge>l.age||l.spouse?.marriedAge!==plan.marriedAge||l.kids.length+1!==plan.slot)return;
    const motherAge=l.age+(l.sex==='M'?l.spouse.ageDiff||0:0);
    if(motherAge<=44||G.CNSociety.bereaved(l))return;
    plan.nextAge=null;
    delete plan.held;
    const name=l.kids.findLast(item=>item.alive!==false)?.name;
    if(name)log(l,'family','再听到放宽生育政策的消息，你和'+l.spouse.name+'都没再打算添人。'+
      (plan.third?'当年打算放小床的地方，早塞满了孩子们的书。':
        '倒是'+name+'找出当年那件'+jacket(l)+'，指着袖口问：“我小时候真就这么点大？”'));
  }
  function planning(l){
    const p=l.spouse||l.partner;
    if(!p||p.sex===l.sex||p.alive===false)return null;
    const age=l.sex==='F'?l.age:l.age+(p.ageDiff||0),count=l.kids.filter(k=>k.alive!==false).length;
    const last=l.kinship?.lastTry;
    const plan=l.kinship?.familyPlanning;
    const policy=familyWindow(l,count);
    const reason=p.distance?'两人还在异地，先商量好住哪儿。':
      age>44?'这一局的生育年龄上限为女方 44 岁。':age<22||l.age<22?'双方满 22 岁后再商量。':
      count>=3?'家里已经有三个孩子了。':l.kinship?.adoption?'等领养申请有了结果再安排。':
      l.flags.familyMilestoneAge===l.age||l.flags.familyCrisisAge===l.age?'今年家里有大事，明年再商量。':
      l.kids.some(k=>l.age-(k.joinedAge??k.birthAge)<3)?'先把家里的小孩带到三岁。':
      last!=null&&l.age-last<2?'上次刚试过，隔两年再说。':
      plan?.marriedAge===p.marriedAge&&plan?.nextAge>l.age?'两人约好 '+(l.born.y+plan.nextAge)+' 年再谈。':
      policy?.year>l.year?policy.reason:'';
    return {reason,label:count?'商量再要一个孩子':'和'+p.name+'商量要孩子',age};
  }
  function tryChild(l,log){
    const q=planning(l),p=l.spouse||l.partner;
    if(!q||q.reason)return {ok:false,message:q?.reason||'目前无法这样安排。'};
    const s=normalize(l);s.lastTry=l.age;l.flags.familyMilestoneAge=l.age;
    const chance=q.age<=36?.85:q.age<=40?.68:.48;
    let message;
    if(!l.spouse&&l.age-(p.sinceAge??l.age)<2)message=p.name+'说：“我想再等等，咱们先把往后住哪儿商量好。”';
    else if(draw(l,302143+l.age*61+l.kids.length)>chance)message='你们试了一阵子，还没怀上。两个人商量好，先歇一歇。';
    else{
      const sex=draw(l,302144+l.age*61)<.5?'M':'F';
      const k={name:newName(l,l.year,sex),sex,birthAge:l.age,otherParent:otherParent(l,p)};
      G.CNRaising?.develop(l,k,l.kids.length,0);
      l.kids.push(k);normalize(l);l.stats.happy+=9;
      message=k.name+'出生了。回家的头一晚，刚把孩子哄睡，床边那包尿布又得拆开了。';
      if(G.CNHistory)message+=G.CNHistory.welcome(l,l.kids.length-1);
    }
    log(l,'family',message);return {ok:true,message};
  }
  function birthDecision(l,{dec,opt}){
    if(G.CNThreads?.knownFamily?.(l))return null;
    if(l.kinship?.lastTry!=null&&l.age-l.kinship.lastTry<2)return null;
    const spouse=l.spouse,age=l.age,count=l.kids.filter(k=>k.alive!==false).length;
    if(!spouse||spouse.alive===false||spouse.sex===l.sex||age<24||l.retired||count>=3||
      age-spouse.marriedAge<2||l.flags.familyMilestoneAge===age||l.flags.familyCrisisAge===age)return null;
    const motherAge=l.sex==='F'?age:age+(spouse.ageDiff||0);
    if(motherAge<22||motherAge>44)return null;
    const slot=l.kids.length+1,base=slot===1?'children':'children_'+slot;
    const youngest=l.kids.reduce((latest,k)=>Math.max(latest,k.joinedAge??k.birthAge),0);
    if(slot>1&&age-youngest<3+Math.floor(draw(l,0x46414d32+(slot-1)*71)*3))return null;
    const saved=l.kinship?.familyPlanning;
    let plan=saved?.marriedAge===spouse.marriedAge&&saved.slot===slot?saved:null;
    if(!plan&&l.done[base]){
      const previous=l.choices.findLast(c=>c.id===base);
      if(!previous||previous.age>=spouse.marriedAge&&previous.option!==0)return null;
      if(previous.age>=spouse.marriedAge)plan={attempts:1,nextAge:previous.age+2};
    }
    if(plan&&(plan.nextAge==null||plan.nextAge>age))return null;
    const policy=familyWindow(l,count);
    if((policy||plan?.held)&&(l.choices.some(c=>c.age===age)||G.CNSociety.bereaved(l)))return null;
    if(policy?.year>l.year)return familyWait(l,{dec,opt},slot,policy.year);
    const id=plan||l.done[base]?'children_retry_'+slot+'_'+age:base;
    if(l.done[id])return null;
    const attempts=plan?.attempts||0,maxAttempts=3;
    const record=(nextAge,tries)=>{
      normalize(l).familyPlanning={marriedAge:spouse.marriedAge,slot,attempts:tries,nextAge};
      l.flags.familyMilestoneAge=age;
    };
    const canRetry=delay=>attempts+1<maxAttempts&&motherAge+delay<=44;
    const intro=plan?.held?(policy?.reason||(count===1?'现在可以生两个孩子了。':'三孩政策落地了。'))+
      spouse.name+'说：“'+(plan.third?'以前说放小床的地方，还空着呢。':'那件'+jacket(l)+'我还留着。')+'咱俩还想不想再要个孩子？”':
      attempts?spouse.name+'问起上次说好的事。你们把这两年的工作和家里能搭手的人重新想了一遍。':
      plan?spouse.name+'翻到两年前一起算的那页账，问你现在还怎么想。':
      policy&&l.year<2016?policy.reason+spouse.name+'低头算了一会儿，说：“家里还能挤出个床位。白天谁能来搭把手呢？”':
      policy?.year===l.year?policy.reason+spouse.name+'把凳子拉过来：“这回咱俩怎么想？”':
      count?'孩子在找自己小时候穿过的衣服。等孩子出门，'+spouse.name+'问你还想不想再要一个。':
      l.year<1995?spouse.name+'把两个人的活儿都捋了一遍，问：“要是有了孩子，白天谁能来帮咱们带一带？”':
      spouse.name+'在算每月家用，问你有没有想过要孩子。你们聊起白天谁能带，谁方便请假。';
    const options=[
      opt(count?'试着再要一个孩子':'试着要一个孩子','出生后需要安排照护，也会增加家用',()=>{
        const difficulty=attempts===0&&l.r.chance(.03);
        if(difficulty||!l.r.chance(motherAge<=36?.85:motherAge<=40?.68:.48)){
          const delay=difficulty?3:2,again=canRetry(delay);
          record(again?age+delay:null,attempts+1);
          if(difficulty){
            l.flags.fertilityDifficulty=true;l.flags.familyCrisisAge=age;
            return '等了几个月，还是没有消息。你们去了趟医院，先约了检查。'+(again?'你们说好过几年再谈。':'');
          }
          return '这次没怀上。'+(again?'你们约好过两年再聊这件事。':'眼下的日子先照旧过。');
        }
        record(null,attempts+1);
        const sex=l.r.chance(.5)?'M':'F';
        const child={name:newName(l,l.year,sex),sex,birthAge:age,otherParent:otherParent(l)};
        G.CNRaising?.develop(l,child,l.kids.length,0);
        l.kids.push(child);l.stats.happy+=9;
        if(plan?.held)return child.name+'出生了。'+(plan.third?'小床终于靠墙摆好了。两个大孩子挤在床边，争着说自己小时候也睡过这张床。':
          spouse.name+'翻出那件'+jacket(l)+'，袖子卷两折，还是盖住了手。');
        if(l.year<1995)return child.name+'出生了。'+spouse.name+'在门边拴了一根绳子。洗好的小衣裳刚挂上去，绳子就弯成了弓。';
        return child.name+'出生了。出院前，'+spouse.name+'打了几个电话，想问问恢复上班以后谁能帮着带。';
      },count?1:4),
      opt(count?'现在这样就挺好':'决定不要孩子','和这位伴侣维持现有安排',()=>{
        record(null,attempts);l.stats.happy+=4;
        return count?'你们把小衣服收回去，其中几件留给了有需要的亲戚。':'你们说好了，还是喜欢现在两个人的日子。';
      },count?2:1)
    ];
    if(!plan&&motherAge<=42)options.push(opt('过两年再商量','保留打算，两年后再问一次',()=>{
      record(age+2,0);
      return '你们还想等手头的事安定一些，约好两年后再把这件事说开。';
    },count?1:1.4));
    const title=plan?.held?(plan.third?'墙角那张小床':'柜子里的'+jacket(l)+'还在'):plan?'再谈一次孩子的事':count?'家里要不要再添一个孩子？':'现在想不想要孩子？';
    return [dec(l,id,title,intro,options)];
  }
  function validFamilyPlan(l){
    const plan=l.kinship?.familyPlanning;
    return plan==null||
      Number.isInteger(plan.marriedAge)&&plan.marriedAge>=18&&plan.marriedAge<=l.age&&
      Number.isInteger(plan.slot)&&plan.slot>=1&&plan.slot<=l.kids.length+1&&
      Number.isInteger(plan.attempts)&&plan.attempts>=0&&plan.attempts<=3&&
      (plan.held==null||plan.held===true&&plan.slot>=2&&plan.attempts===0&&plan.nextAge!=null)&&
      (plan.third==null||typeof plan.third==='boolean')&&
      (plan.nextAge===null||Number.isInteger(plan.nextAge)&&plan.nextAge>plan.marriedAge&&plan.nextAge<=117);
  }
  const allowance=p=>p.route==='study'?2400:p.route==='apprentice'?1200:0;
  function childExpenses(l,includeMonthly=true){
    let basic=0,adult=0;
    const daily=G.CNEras?.rates(l)?.daily??1;
    const cost=Math.max(.75*daily,Math.min(1.32*daily,G.CNEconomy.profile(l).food/1450));
    for(const k of l.kids){
      if(k.alive===false)continue;
      const age=l.age-k.birthAge,p=k.nextStep;
      if(age<18)basic+=Math.round((age<6?11500:age<13?10000:12500)*cost);
      else if(!p){if(age<22&&(age>18||k.collegeChecked))basic+=Math.round(16000*daily);}
      else if(!p.completed&&age>18&&age<=(p.delayed?23:p.route==='study'?22:20)){
        if(p.monthlyAllowance!=null){if(includeMonthly)adult+=p.monthlyAllowance*12;}
        else if(p.support==='funds')adult+=allowance(p);
      }
    }
    return basic+Math.min(adult,Math.max(0,Math.floor(l.savings)));
  }
  function spouseIncome(l){
    const partner=l.spouse,age=l.age+(partner.ageDiff||0);
    const rate=age<36?.039:age<47?.028:age<58?.016:0;
    const growth=l.year<=2025&&age<60&&l.eraState?
      G.CNEras.salaryChange({...l,job:{sinceAge:partner.marriedAge}},1+rate):1+rate;
    const retired=age>=60?G.CNPension.adjustment(l.year):1;
    return Math.round((partner.income??G.CNEconomy.profile(l).wage)*growth*retired);
  }
  function laterExpenses(l,profile){
    const daily=G.CNPrices.index(l.year).daily,place=Math.max(.75*daily,Math.min(1.3*daily,profile.food/1450));
    function costs(age,health,careShare=1){
      if(age<45)return {medical:0,elderCare:0};
      const medical=Math.round(place*(780+(age-45)*118+Math.max(0,72-health)*88));
      const needCare=age>=76||age>=65&&health<48;
      const elderCare=needCare?Math.round(place*careShare*(2400+Math.max(0,age-75)*440+Math.max(0,60-health)*340)):0;
      return {medical,elderCare};
    }
    const livingWithChild=l.flags.livingWithChild;
    const sharesCare=livingWithChild&&l.kids.some(k=>k.id===livingWithChild.id&&k.alive!==false);
    const own=costs(l.age,l.stats.health,sharesCare ? .7 : 1);
    const partner=l.spouse;
    if(!partner||partner.alive===false)return own;
    const age=l.age+(partner.ageDiff||0);
    const shared=costs(age,Math.max(35,78-Math.max(0,age-55)*.7),.65);
    return {medical:own.medical+Math.round(shared.medical*.65),elderCare:own.elderCare+shared.elderCare};
  }
  function childPlan(l,child,index){
    const salt=0x43c210+child.birthAge*151;
    const base=Math.floor(draw(l,salt)*activities.length)+index;
    const exploreAge=7+Math.floor(draw(l,salt+index*17+1)*4);
    const projectAge=13+Math.floor(draw(l,salt+index*17+2)*3);
    return {base,exploreAge,projectAge,salt:salt+index*17};
  }
  function childDecisions(l,{dec,opt}){
    for(const [i,child] of l.kids.entries()){
      const age=l.age-child.birthAge;
      if(child.alive===false||age<7||age>15||l.age<=child.joinedAge)continue;
      const plan=childPlan(l,child,i),project=age===plan.projectAge;
      if(!project&&age!==plan.exploreAge)continue;
      const id=(project?'childProject_':'childExplore_')+child.id;
      if(l.done[id])continue;
      const pool=interestsFor(l.year);
      const remembered=pool.find(a=>a.interest===child.interest);
      const first=project&&remembered?remembered:pool[(plan.base+(project?2:0))%pool.length];
      const offset=1+Math.floor(draw(l,plan.salt+(project?4:3))*(pool.length-1));
      const second=pool[(pool.indexOf(first)+offset)%pool.length];
      const name=child.name;
      const day=l.year<1995?'礼拜天':'周末';
      const develop=(activity,points)=>{
        child.interest=activity.interest;
        const social=['讲故事','运动'].includes(activity.interest);
        const key=social?'social':'know';
        const before=child[key]??30;
        child[key]=Math.min(100,before+points);
        const change=child[key]-before;
        return change>0?' '+name+'的'+(social?'社交':'知识')+' +'+change+'。':'';
      };
      if(!project){
        return [dec(l,id,`${name}问你${day}有没有空`,`${age} 岁的${name}想${first.first}，也想${second.first}。只有一个下午，先做哪个？`,[
          ...[first,second].map(activity=>opt('一起'+activity.first,'给这个主意留一个下午',()=>{
            l.stats.happy+=2;
            return `${name}${activity.early}。`+develop(activity,2);
          })),
          opt('让孩子自己决定','暂时不选固定爱好',()=>{delete child.interest;return `你把下午交给${name}。吃晚饭的时候，孩子兜里装满了捡来的小玩意儿。`;})
        ])];
      }
      return [dec(l,id,`${name}问你${day}能不能帮个忙`,`${name}${first.project}。`,[
        opt(first.help,'和孩子一起试试',()=>{l.stats.social+=2;return `${name}${first.later}。`+develop(first,3);}),
        opt('问问孩子还想做什么','试试'+second.interest,()=>`${name}还有个主意，${second.project}。`+develop(second,2)),
        opt('支持孩子歇一阵','由孩子决定什么时候重新开始',()=>{delete child.interest;return `${name}松了口气，把这学期的安排划掉了一项。空出来的时间，有时用来见朋友，有时什么也不安排。`;})
      ])];
    }
    return null;
  }
  const childMilestones={
    3:['第一天去幼儿园，把午睡的小被子抱了一路','进幼儿园那天站在门口看了很久，最后主动牵住了老师的手','从幼儿园回来，一遍遍教你唱刚学会的半句儿歌'],
    6:['领了小学的第一套课本，认真地在封面写下姓名','刚上小学，就同前桌约好明天交换橡皮章','上小学后的第一件大事，是记住放学时你们碰面的那棵树'],
    12:['升入初中，第一次拿着课程表自己收拾第二天的书包','刚进初中，放学回来先讲班上新认识的朋友','初中开学后，花了几天才找出从教室到操场最近的那条路']
  };
  function childYear(l,child,i,age,log){
    if(l.age<=child.joinedAge||age<3||age>22)return;
    const plan=childPlan(l,child,i),name=child.name;
    const stories=age===12&&G.CNRaising?null:age===3&&l.rural?[
      '自己端着小凳到门边坐，等院里晒的衣服收回来',
      '跟家里人去邻居家，回来的时候两只手都攥着吃剩的半块馒头',
      '学着把晾衣夹夹到自己的衣服上。跑进屋的时候，家里人一眼看见领口那个黄色的夹子'
    ]:childMilestones[age];
    if(stories){
      const story=stories[(plan.base+Math.floor(draw(l,plan.salt+age)*stories.length))%stories.length];
      log(l,'family',name+story+'。','good');
    }
    const early=age===plan.exploreAge+1,teen=age===plan.projectAge+1;
    if(early||teen){
      const id=(early?'childExplore_':'childProject_')+child.id;
      const choice=l.choices.find(item=>item.id===id);
      if(!choice)return;
      const activity=interestsFor(l.year-1).find(a=>a.interest===child.interest);
      if(activity){
        const oldRepair=teen&&l.choices.some(c=>c.id==='childProject_'+child.id&&c.label==='陪孩子去修车铺问问师傅');
        const follow=oldRepair?'把前一年用过的工具收进同一个盒子，借给同学时也没漏掉那把小扳手':teen?activity.laterEcho:activity.earlyEcho;
        log(l,'family',name+follow+'。','good');
      }else{
        const follow=early?'把一只装满小东西的铁盒递给你看：一张车票、半截彩绳，还有一片很薄的叶子。':'在散步时告诉你，最近原本排满的周末终于能和朋友见一面了。';
        log(l,'family',name+follow,'good');
      }
    }
    if(age===22&&!child.nextStep){
      const greetings=child.education==='大学在读'
        ?['正为毕业答辩作准备，约你当第一遍试讲的听众','发来毕业照，说终于轮到自己站到校门口拍这张照片了']
        :['自己张罗了一顿晚饭，请你来尝尝新学的菜','跟你聊起眼下的打算，有了几项想自己慢慢做成的事'];
      log(l,'family',name+greetings[Math.floor(draw(l,plan.salt+22)*greetings.length)]+'。','good');
    }
  }
  function year(l,log){
    const s=normalize(l),r=l.r;
    afterFamilyWait(l,log);
    weddingAnniversary(l,log);
    for(const [i,k] of l.kids.entries()){
      if(k.alive===false)continue;const age=l.age-k.birthAge;
      if(l.age>(k.joinedAge??k.birthAge)){
        G.CNRaising?.develop(l,k,i,age);
        G.CNRaising?.school(l,k,i,age,log);
      }
      if(age===18&&!k.collegeChecked){
        k.collegeChecked=true;
        const salt=0x61425+k.birthAge*13+i;
        const focus=k.interest||childInterests[Math.floor(draw(l,salt+1)*childInterests.length)];
        const chance=(k.schoolTrack==='高中'?.74:k.schoolTrack==='中职'?.35:.65)+((k.know??40)-40)*.006;
        const apprentice=(focus==='动手制作'?.75:.45)+((k.social??40)-40)*.004;
        const interrupted=l.year>=1966&&l.year<=1976;
        const route=!interrupted&&r.chance(Math.max(.12,Math.min(.94,chance)))?'study':draw(l,salt)<apprentice?'apprentice':'work';
        k.nextStep={route,focus,...(l.year<2018?{intake:l.year}:{})};
        const [subject,trade,job]=childPath(k.nextStep);
        const text=k.name+(k.interest?'提起小时候喜欢的'+k.interest+'，说':'说')+'：“'+
          (route==='study'?(G.CNRaising?.admission(l,k,i,subject)||'录取通知书到了，我想去读'+subject+'。'):
            (interrupted?'今年没有普通高考。':G.CNRaising?(k.schoolTrack==='中职'?'我打算先就业。':'这次大学没考上。'):'')+
            (route==='apprentice'?'我去看过师傅做活，想先当两年'+trade+'学徒。':(l.year<1990?'我打算从':'我面试过了，先从')+job+'做起。'))+'”';
        if(route==='study')k.education='大学在读';
        else{k.pref=l.pref;k.city=l.city;}
        enqueue(l,'college_'+k.id,k.name,route==='study'?'孩子升学':route==='apprentice'?'孩子学艺':'孩子就业',text);
        log(l,'family',text,'good');
      }
      const future=k.nextStep;
      if(future&&!future.completed&&future.route!=='work'&&age>=(future.route==='study'?(future.delayed?23:22):20)&&!G.CNRaising?.finishStudy(l,k,log)){
        future.completed=true;
        if(future.route==='study')k.education='大学毕业';
        const [subject,trade,job]=childPath(future);
        const echo=G.CNRaising?.finished(k)||(future.support==='time'?'你们还记得当年一起准备报到的那一天。':future.support==='funds'?'孩子还留着你当初资助买的那份用具。':'');
        log(l,'family',k.name+(future.route==='study'?'完成了'+subject+'学业':'结束了两年的'+trade+'学徒期')+'，开始做'+job+'。'+echo,'good');
      }
      childYear(l,k,i,age,log);
      if(age>=22&&!k.city){const p=r.chance(.6)?G.CN_DATA.provinces.find(p=>p.name===l.birthPref):r.pick(G.CN_DATA.provinces);k.pref=p.name;k.city=r.pick(p.cities);}
      if(age>=24&&age<=45&&!k.grandchild&&r.chance(.06)){
        const sex=r.chance(.5)?'M':'F';
        k.grandchild={name:l.name.sei+r.pick(G.CNSociety.givenNames(l.year,sex)),sex,birthAge:l.age};
        log(l,'family',k.name+'家的孩子出生了，取名叫'+k.grandchild.name+'。','good');
      }
      if(l.retired&&l.age>=(G.CNRaising?.retireAge(l)??0)+1&&k.grandchild&&l.age-k.grandchild.birthAge<=6&&!k.careChecked){k.careChecked=true;if(draw(l,0x51a6bf+k.birthAge*97+i*31)<.5&&!s.care&&!l.flags.livingWithChild)s.care={childId:k.id,name:k.name,pref:k.pref||l.pref,city:k.city||l.city,grandchild:k.grandchild.name,dueAge:l.age};}
    }
    if(G.CNSociety.bereaved(l))return;
    for(const [i,b] of l.fam.siblings.entries()){const age=l.age+b.age;if(b.alive!==false&&!b.married&&age>=22&&age<=45&&r.chance(.08)){b.married=true;const name=(b.sei||l.name.sei)+b.name;enqueue(l,'sibling_'+i,name,'兄弟姐妹婚礼',`${name}要结婚了，邀请你去喝喜酒。`);}}
    if(l.age>=23&&l.age<=45&&!l.flags.friendWeddingGift&&r.chance(.08)){
      const friend=l.friends.find(person=>person.alive&&!person.married&&person.role!=='前任'&&l.romance?.candidate?.contactId!==person.id&&
        l.age+person.ageDiff>=20&&!G.CNSociety.isPartnerContact(l,person));
      if(friend){
        l.flags.friendWeddingGift=true;
        friend.married=true;
        enqueue(l,'friend_once',friend.name,'朋友婚礼',G.CNSociety.personLabel(friend,l)+'定了婚期，问你那天有没有空去喝喜酒。');
      }
    }
  }
  function decisions(l,{dec,opt,log}){
    const s=normalize(l),a=s.adoption;
    const childcare=G.CNRaising?.careDecision(l,{dec,opt});if(childcare)return childcare;
    const allowanceAsk=G.CNRaising?.allowanceRequest(l,{dec,opt});if(allowanceAsk)return allowanceAsk;
    if(a&&l.age>=a.resultAge)return [dec(l,'adoption_'+a.age,'领养申请有了消息','上次家访以后又等了一阵。负责申请的人发来通知，请你按申请编号查结果。',[
      opt('查看结果','',l=>{
        s.adoption=null;
        if(!l.r.chance(l.stats.health>=50?.8:.45))return '这次申请没有通过。你把探访时提到的问题记在了材料背面。';
        const age=a.childAge+1;
        const child={id:'adopted-'+a.age,name:a.name,sex:a.sex,birthAge:l.age-age,alive:true,adopted:true,joinedAge:l.age,otherParent:otherParent(l)};
        G.CNRaising?.develop(l,child,l.kids.length,age);
        l.kids.push(child);
        l.stats.happy+=5;
        if(age>=7){
          child.education=age<12?'小学在读':age<15?'初中在读':'高中在读';
          if(age>=15)child.schoolTrack='高中';
          return `你带${age}岁的${a.name}办完转学，沿着放学的路走了一遍。到楼下，孩子先认出了自家的窗帘。`;
        }
        return `你把 ${age} 岁的${a.name}接回了家。到了门口，你把钥匙递过去。“试试，往左拧两圈。”`;
      })])];
    const c=s.care;
    if(c&&(c.dueAge==null||!l.choices.some(row=>row.age===l.age)))return [dec(l,'grandcare_'+c.childId+'_'+l.age,`${c.name}想请你帮忙带孩子`,`${c.name}打来电话：“我得回去上班了。${c.grandchild}白天没人看。你愿不愿来${c.city}住？先商量住多久，别把你的事也耽误了。”`,[
      opt(l.spouse?'和伴侣商量好，一起搬过去':'答应，搬过去帮忙照顾','搬到儿女家同住',l=>{const together=!!l.spouse;G.CNCareer.relocate(l,c.pref,c.city);l.properties.filter(p=>p.use==='self').forEach(p=>p.use='vacant');G.CNAssets.sync(l);l.flags.livesWithParents=false;l.flags.livingWithChild={id:c.childId,name:c.name,pref:c.pref,city:c.city};if(l.spouse){l.spouse.pref=c.pref;l.spouse.city=c.city;}s.care=null;return `你${together?'和伴侣一起':''}搬到了${c.city}的${c.name}家，开始帮忙照顾${c.grandchild}。原来的住处先保留下来，新的日常慢慢展开。`;}),
      opt('暂时不搬，按自己的节奏探望','保留目前的住处',l=>{s.care=null;return '你说明了自己的身体和生活安排，决定暂时不搬家。你们约好，有空时再去探望。';},2)])];
    const giftAt=s.pendingGifts.findIndex(p=>p.id.startsWith('college_')||!G.CNSociety.bereaved(l));
    const p=s.pendingGifts[giftAt];
    const removeGift=()=>s.pendingGifts.splice(giftAt,1);
    const child=p&&l.kids.find(k=>k.nextStep&&p.id==='college_'+k.id);
    if(child){
      const f=child.nextStep;
      if(f.route==='study'){
        const finish=monthly=>{f.monthlyAllowance=monthly;f.support=monthly?'funds':'own';removeGift();};
        const options=G.CNRaising?.allowanceOptions(l,child,opt,finish)||[1200,800,400,0].map(monthly=>opt(monthly?'每月给 '+money(monthly)+' 生活费':'由孩子自行安排生活费',
          monthly?'每学年最多 '+money(monthly*12)+'，按实际积蓄结算':'可以申请补助或利用课余时间打工',()=>{
            f.monthlyAllowance=monthly;f.support=monthly?'funds':'own';removeGift();
            return monthly?'你和'+child.name+'一起算了伙食和交通，约定每月给 '+money(monthly)+' 生活费。':'你和'+child.name+'把账算了一遍。孩子打算先问学校的勤工助学岗位，有变化再一起商量。';
          },monthly===800?2:1));
        return [dec(l,'gift_'+p.id,'选一份给'+child.name+'的大学生活费',p.text,options)];
      }
      const fee=amounts(l)[0],yearly=allowance(f);
      const options=[];
      const finish=how=>{f.support=how;removeGift();};
      if(l.savings>=fee)options.push(opt('按预算资助第一份用具',`现在送 ${money(fee)}`+(yearly?`，此后每年最多 ${money(yearly)}，至${f.route==='study'?'毕业':'出师'}，按可用积蓄量力给付`:'，以后的生活费由孩子自己安排'),l=>{
        if(!gift(l,{id:child.id,name:child.name},fee,p.kind)){finish('own');return '临出门重新核对预算，你们决定先各自安排，不勉强出钱。';}
        finish('funds');return '你把预算说清楚，让'+child.name+'自己挑最先用得上的东西。';
      }));
      options.push(opt('留出半天，陪孩子准备报到','社交 +3，往后的开支由孩子自行安排',l=>{
        finish('time');l.stats.social+=3;return '你和'+child.name+'把报到时间、要带的东西和过去怎么坐车都核对了一遍。第二天是孩子自己出的门。';
      }),opt('听完打算，尊重孩子独立安排','心情 +2，由孩子自行安排开支',l=>{
        finish('own');l.stats.happy+=2;return '你把自己的疑问问完，发现'+child.name+'早就想过好几遍了。你说好，有需要再来找你。';
      },2));
      return [dec(l,'gift_'+p.id,p.kind+' · 自己选的路',p.text,options)];
    }
    if(p){const options=amounts(l).filter(n=>n<=l.savings).map((n,i)=>opt(`包 ${money(n)} 红包`,'量力而行，送上祝福',l=>{removeGift();const ok=gift(l,{id:p.id,name:p.name},n,p.kind);return ok?`你给${p.name}包了 ${money(n)} 红包。`:'你重新看了看预算，决定先送上祝福。';},i===0?3:1));options.push(opt('先送上祝福，暂时不包红包','保留日常生活的预算',l=>{removeGift();return `你向${p.name}送上祝福，说明这次先不包红包。心意也留在了认真说出口的话里。`;}));return [dec(l,'gift_'+p.id,p.kind+' · 婚礼前要不要包红包',p.text,options)];}
    return childDecisions(l,{dec,opt});
  }
  const weddingDraw=(l,n)=>draw(l,0x287cb31+(l.partner.sinceAge||0)*59+n);
  const simpleWedding={bridePrice:0,dowry:0,home:false,car:false,flexible:true};
  function legacyWeddingTerms(l){
    if(!['M','F'].includes(l.partner.sex))return simpleWedding;
    const custom=weddingDraw(l,0),pressure=weddingDraw(l,1);
    if(custom<(l.origin.settlement==='城区'?.44:.37))return simpleWedding;
    return {
      bridePrice:[0,38000,68000,88000,128000][Math.floor(weddingDraw(l,2)*5)],
      dowry:[0,18000,38000,58000][Math.floor(weddingDraw(l,3)*4)],
      home:pressure>=.35,car:pressure>=.75||pressure<.15,
      flexible:weddingDraw(l,4)<.65
    };
  }
  // 2024 家乡问卷只用于金额档位和相对方向，权重是叙事参数。两家各自的意愿始终有更大影响。
  const customHigher=new Set(['江西省','福建省','浙江省']);
  const customLower=new Set(['四川省','云南省','贵州省','广东省','广西壮族自治区','西藏自治区','新疆维吾尔自治区']);
  function regionalTendency(home){
    if(customHigher.has(home.pref))return .18;
    if(home.pref==='山西省')return .08;
    return customLower.has(home.pref)?-.18:0;
  }
  // 2018 年发表的县域田野材料（数据页列有表 1）。借某位亲戚的旧婚事展开剧情。
  const countyWeddings={
    赣州:{county:'宁都县',amount:170000,detail:'有人把金饰和酒席另算，长辈拿出旧礼单，才发现当年说的数目各有口径。'},
    阜阳:{county:'临泉县',amount:110000,detail:'亲戚问起金饰和婚房，两个人却先把首付和月供写在了纸上。'},
    商丘:{county:'民权县',amount:100000,detail:'长辈还记得，那次两家光是商量先买车还是先安置住处，就跑了好几趟。'},
    庆阳:{county:'宁县',amount:150000,detail:'当年亲戚凑过钱才办成喜事。家里人翻起这笔旧账，也想知道你们能存下多少。'},
    固原:{county:'西吉县',amount:150000,detail:'那回礼金攒了好些年。说到你们这一回，桌上的人各自报出了能承担的数。'},
    中卫:{county:'海原县',amount:200000,detail:'亲戚记得当年也有人家办得很重。两家各自盘算，最后还是要看自己的日子怎么过。'}
  };
  function giftAmount(l,bride,groom,example,variation=weddingDraw(l,2)){
    if(variation<.09)return 0;
    if(example)return Math.round(example.amount*(.55+.9*(variation-.09)/.91)/1000)*1000;
    // 广东千村调查记录的是给付地的支出，只在两家同属相应广东农村片区时使用。
    if(bride.pref==='广东省'&&groom.pref===bride.pref&&bride.rural&&groom.rural){
      const west=groom.city==='湛江';
      if(west===(bride.city==='湛江')){
        const median=west?10000:30000;
        return Math.round(median*(.4+1.2*(variation-.09)/.91)/1000)*1000;
      }
    }
    const rank=(variation-.09)/.91+.75*regionalTendency(bride)+.25*regionalTendency(groom);
    const amounts=[10000,28000,50000,68000,88000,108000,128000,158000,188000,218000];
    const index=Math.max(0,Math.min(amounts.length-1,Math.floor(rank*amounts.length)));
    return amounts[index];
  }
  function childBridePrice(l,k){
    const place=k.pref&&k.city?{pref:k.pref,city:k.city,rural:false}:l;
    const variation=draw(l,3779+k.birthAge);
    if(variation<.3)return 0;
    const gift=giftAmount(l,place,l,null,(variation-.3)/.7);
    return Math.round(gift*G.CNPrices.index(l.year).wage/1000)*1000;
  }
  function familyDowry(l,price){
    const self=l.sex==='F',p=l.partner;
    const wage=G.CNEconomy.profile(l).wage;
    if(self&&(l.fam.estate?.cashSettled||!l.fam.father.alive&&!l.fam.mother.alive))return 0;
    const cash=self?l.fam.estate?.cash||0:p.familyCash??Math.round((p.income||wage)*(.45+weddingDraw(l,27)*2.75));
    const assets=self?cash+(l.fam.estate?.homeValue||0)*.08:cash+(p.familyHome?2*wage:0);
    const chance=assets<wage?.09:assets<3*wage?.24:.42;
    if(cash<=0||weddingDraw(l,3)>=chance)return 0;
    const cap=Math.min(cash*.28,assets*.12,Math.max(price,wage*.45));
    return Math.floor(cap*(.4+.6*weddingDraw(l,28))/1000)*1000;
  }
  function weddingTerms(l,bride,groom){
    if(l.year<2012){
      const pressure=weddingDraw(l,1);
      if(weddingDraw(l,0)<.4)return simpleWedding;
      const rate=G.CNPrices.index(l.year).wage;
      const price=Math.round(giftAmount(l,bride,groom,null)*rate/1000)*1000;
      return {bridePrice:price,dowry:familyDowry(l,price),familyFunded:l.sex==='F',
        home:pressure>=(l.year<2005?.8:.55),car:l.year>=2005&&pressure>.9,flexible:weddingDraw(l,4)<.7};
    }
    if(!l.partner.weddingRules)l.partner.weddingRules=l.partner.marriageReview!=null?1:2;
    if(l.partner.weddingRules===1)return legacyWeddingTerms(l);
    if(l.age>=60){
      if(weddingDraw(l,12)<.7)return simpleWedding;
      return {bridePrice:Math.max(10000,Math.round(giftAmount(l,bride,groom,null)*G.CNPrices.index(l.year).wage/4000)*1000),
        dowry:0,home:weddingDraw(l,13)<.4,car:false,flexible:weddingDraw(l,4)<.65};
    }
    if(!['M','F'].includes(l.partner.sex)||weddingDraw(l,0)<(bride.rural?.26:.3))return simpleWedding;
    const localStory=Object.hasOwn(countyWeddings,bride.city)?countyWeddings[bride.city]:null;
    const matchesCounty=!bride.county||bride.county===localStory?.county;
    const example=bride.rural&&matchesCounty&&weddingDraw(l,9)<.4?localStory:null;
    const pressure=weddingDraw(l,1),price=Math.round(giftAmount(l,bride,groom,example)*G.CNPrices.index(l.year).wage/1000)*1000;
    // 陪嫁也可以为零，金额是本局女方家庭另行商量的预算。

    return {
      bridePrice:price,dowry:familyDowry(l,price),familyFunded:l.sex==='F',
      home:pressure>=.35,car:pressure>=.75||pressure<.15,flexible:weddingDraw(l,4)<.65,example
    };
  }
  const here=(l,p)=>p&&G.CNEconomy.sameLocation(l,p);
  function shareableFamilyHome(l){
    const estate=l.fam.estate;
    return l.rural&&G.CNEngine.sameHome(l)&&!l.house&&estate?.homeValue>0&&!estate.homeSettled
      &&/自建房|与家人合住的老屋/.test(l.fam.home)
      &&(G.CNSociety.parentsAlive(l)||estate.keptVillageHome);
  }
  const weddingMoney=n=>n.toLocaleString('zh-CN')+' 元';
  // 同一段关系里，重新打开婚事或改天再谈都沿用同一份住房情况。
  function partnerHome(l){
    const p=l.partner;
    if(!p||l.sex!=='F'||p.sex!=='M'||l.year<1998)return null;
    const h=G.CNSociety.hometown(l,p);
    const local=h.pref===l.pref&&h.city===l.city&&h.rural===!!(l.rural||l.town||l.countySeat);
    const roll=weddingDraw(l,6);
    const kind=p.weddingRules===1?(roll<.28?'own':'rent'):
      roll<(local?.46:.18)?'own':roll<(local?.76:.21)?'family':'rent';
    const where=G.CNEconomy.locationName(l);
    const text=kind==='own'?'他在'+where+'有套自己的房子，婚后可以直接住。':
      kind==='family'?'他父母在'+where+'有套空房，答应让你们一直住。产权还在父母名下。':
      '他在'+where+'没有现成的婚房。';
    return {kind,local,text};
  }
  function weddingPlan(l,terms){
    const pay=l.sex==='M'?terms.bridePrice:terms.familyFunded?0:terms.dowry;
    const mode=l.age<=75?'loan':'cash';
    let home=null,car=null,available=true,canPayMortgage=true,otherShortfall=0;
    if(l.sex==='M'){
      if(terms.home&&!l.properties.some(p=>p.use==='self'&&here(l,p))){
        const vacant=l.properties.find(p=>p.use==='vacant'&&!p.due&&here(l,p));
        const cash=G.CNAssets.quote(l,'small','cash');
        const loan=G.CNAssets.quote(l,'small','loan');
        const canBorrow=G.CNAssets.canFinance(l,loan,'self');
        const homeMode=mode==='cash'||!canBorrow&&l.savings>=cash.down+cash.fees?'cash':'loan';
        const q=homeMode==='cash'?cash:loan;
        home=vacant?{action:'useHome',args:{id:vacant.id,use:'self'},cost:0,label:'把空置住房改为自住'}:{action:'buyHome',args:{size:'small',mode:homeMode,use:'self'},cost:q.down+q.fees,label:homeMode==='loan'?'购房首付及手续费':'全款购房及手续费'};
        available=!!vacant||l.properties.length<5;
        canPayMortgage=!!vacant||homeMode==='cash'||canBorrow;
      }
      if(terms.car&&l.car&&G.CNPrices.light(l.car))available=false;
      if(terms.car&&!G.CNPrices.auto(l)){const c=G.CNPrices.cars(l).find(c=>c.id==="used");car={action:'buyCar',args:{id:c.id},cost:c.price,label:'全款买二手代步车'};}
    }else{
      const market=G.CNEconomy.profile(l),q=G.CNAssets.quote(l,'small',mode);
      const years=Math.max(0,l.age-l.partner.sinceAge);
      const otherBudget=Math.round(market.wage*(.5+weddingDraw(l,5)*2.2+years*.18));
      const existing=partnerHome(l);
      const homeCost=terms.home&&(!existing||existing.kind==='rent')?q.down+q.fees:0;
      const carCost=terms.car&&weddingDraw(l,7)>=.32?G.CNPrices.cars(l).find(c=>c.id==="used").price:0;
      otherShortfall=Math.max(0,terms.bridePrice+homeCost+carCost-otherBudget);
    }
    const shortfall=Math.max(0,pay+(home?.cost||0)+(car?.cost||0)-Math.max(0,l.savings));
    return {home,car,pay,shortfall,otherShortfall,available,canPayMortgage,ready:available&&canPayMortgage&&shortfall===0&&otherShortfall===0};
  }
  function weddingBudget(l,plan){
    const details=[plan.home,plan.car].filter(Boolean).map(p=>p.label+(p.cost?' '+weddingMoney(p.cost):''));
    if(plan.pay)details.push(`你需准备${l.sex==='M'?'彩礼':'陪嫁'} ${weddingMoney(plan.pay)}`);
    if(!plan.available)details.push(G.CNPrices.light(l.car)?'先在资金里卖掉现在的车，才能换汽车':'名下房产已满，暂时无法购置婚房');
    if(!plan.canPayMortgage)details.push('这份月供超过目前收入能承担的金额');
    if(plan.shortfall)details.push(`你的积蓄还差 ${weddingMoney(plan.shortfall)}`);
    if(plan.otherShortfall)details.push(`男方的预算还差 ${weddingMoney(plan.otherShortfall)}`);
    return details.join('，')||'双方可以按这份方案安排';
  }
  const receptionCap=l=>G.CNPrices.cost(l,l.year<2005?10000:l.year<2012?15000:20000);
  function recordWedding(l,terms){
    const familyGift=l.sex==='F'&&terms.familyFunded?terms.dowry:0;
    if(familyGift)l.fam.estate.cash-=familyGift;
    const out=l.sex==='M'?terms.bridePrice:terms.dowry-familyGift,income=l.sex==='M'?terms.dowry:terms.bridePrice;
    const ceremony=Math.min(terms.ceiling??receptionCap(l),Math.max(0,l.savings-out));
    l.savings+=income-out-ceremony;
    if(l.finances?.year!==l.year)return;
    const f=l.finances;
    for(const [field,amount] of Object.entries(l.sex==='M'?{bridePriceOut:out,dowryIn:income,weddingCost:ceremony}:{dowryOut:out,bridePriceIn:income,weddingCost:ceremony})){
      if(amount)f[field]=(f[field]||0)+amount;
    }
    f.expense+=out+ceremony;f.balance+=income-out-ceremony;
  }
  function breakUp(l,name,text){
    G.CNSociety.rememberEx(l,l.partner);l.partner=null;if(l.romance)l.romance.proposal=false;
    l.flags.familyCrisisAge=l.age;l.stats.happy-=7;
    return `${text}你和${name}最终选择了分手。`;
  }
  function delayWedding(l){
    l.partner.marriageReview=l.age+2;if(l.romance)l.romance.proposal=false;
  }
  function marry(l,terms,log){
    const plan=weddingPlan(l,terms),name=l.partner.name;
    if(!plan.ready||terms.familyHome&&!shareableFamilyHome(l)){delayWedding(l);return '眼下的预算或资产变了，这份方案没有办成。你们约好两年后再谈。';}
    for(const purchase of [plan.home,plan.car].filter(Boolean))G.CNAssets.transact(l,purchase.action,purchase.args,log);
    const partner={...l.partner};delete partner.marriageReview;
    recordWedding(l,terms);
    l.spouse={...partner,marriedAge:l.age};
    const existing=partnerHome(l);
    const moveIn=existing&&existing.kind!=='rent'&&!l.house&&!terms.familyHome;
    if(terms.familyHome||l.sex==='F'&&terms.home||moveIn){
      l.spouse.maritalHome=G.CNEconomy.address(l);
      if(terms.familyHome)l.spouse.maritalHome.familyShared=true;
      else if(existing)l.spouse.maritalHome.source=existing.kind==='rent'?'purchase':existing.kind;
      l.flags.livesWithParents=!!terms.familyHome&&G.CNSociety.parentsAlive(l);delete l.flags.livingWithChild;
      l.properties.filter(p=>p.use==='self').forEach(p=>p.use='vacant');
      G.CNAssets.sync(l);l.done.housing=true;
    }
    if(l.sex==='F'&&terms.car)l.spouse.maritalCar=true;
    l.flags.familyMilestoneAge=l.age;l.partner=null;if(l.romance)l.romance.proposal=false;
    l.stats.happy+=10;l.stats.social+=6;
    const gifts=[terms.bridePrice&&`男方付了 ${money(terms.bridePrice)} 彩礼`,terms.dowry&&`女方带来 ${money(terms.dowry)} 现金陪嫁`].filter(Boolean);
    const housing=terms.familyHome?'家人腾出了村里老屋的一间房。你们住了进去，房子仍由家人共同保留。':moveIn?(existing.kind==='family'?'他爸妈把钥匙交给你们，嘱咐搬家那天叫他们来搭把手。':'你把衣服挂进了他的衣柜。他早就腾出了一半。'):terms.home?'你们商量好，婚后住进婚房。':'你们开始一起安排住处和生活开支。';
    return `你和${name}领了结婚证。${gifts.length?gifts.join('，')+'。':''}${housing}`;
  }
  // https://www.stats.gov.cn/zt_18555/ztfx/ggkf40n/202302/t20230209_1902584.html
  // https://zjw.sh.gov.cn/wjhb/20180912/0011-30557.html
  const householdGoods=[
    {before:1973,name:'花被面',unit:'床',share:.06,skill:'缝被子',
      want:'“邻居答应来帮咱俩做床被子。花样咱们自己挑，去看看？”',
      buy:'邻居量好布，咬断线头，教你留个口，天气转凉了还能往里续棉花。',
      later:'你和家里人把那床被子拆开晒。被角上有一小块红布，是当年布不够了，邻居赶回去找来的。'},
    {before:1983,name:'自行车',unit:'辆',share:.18,skill:'骑车',
      want:'“要是能凑出一辆自行车，每回回家就省下一半的路。”',
      buy:'你俩骑着新车去送喜糖。到了门口，坐在后座的人还得先跳下来，扶着车把让你下车。',
      later:'结婚时买的自行车换了第三副脚蹬。你去接人，铃铛一响，门里就有人答应。'},
    {before:1989,name:'缝纫机',unit:'台',share:.2,skill:'裁剪',
      want:'“添一台缝纫机，往后改个裤脚就不用找人了。你愿意跟我学吗？”',
      buy:'新缝纫机上头铺着块红布。你第一次踩踏板，针脚歪了一路，正好缝了个椭圆。',
      later:'邻居拿着条开了线的裤子上门。你擦去缝纫机上的灰，脚一踩，那阵哒哒声又回来了。'},
    {before:1994,name:'彩电',unit:'台',share:.26,skill:'唱老歌',
      want:'“百货大楼那台彩电我看了三回。真要买回家，咱们屋里放得下几张凳子？”',
      buy:'你俩调了半天的天线，画面终于清楚了。坐在最后一排的邻居先跟着唱了起来。',
      later:'当年挤在一块儿看电视的几户人家又凑齐了。有人哼了句片头曲，你抢着把后半段唱完。'},
    {before:1998,name:'照相机',unit:'台',share:.15,skill:'人像摄影',
      want:'“影楼那套照片要花不少钱。添一台照相机，往后想照多少照多少。你说呢？”',
      buy:'两个人学着用自拍。你刚从相机后头绕过来，快门就响了。第一张相片只照进去半张脸。',
      later:'洗照片的铺子要搬走了。老板翻出一袋底片，上面是你的名字，第一张只照进去半张脸。'}
  ];
  function weddingAnniversary(l,log){
    const age=l.spouse?.marriedAge;
    if(age==null||l.age-age!==6||l.born.y+age>=1998||G.CNSociety.bereaved(l)||l.flags.familyCrisisAge===l.age)return;
    const gift=householdGoods.find(item=>l.born.y+age<item.before);
    if(!l.choices.some(choice=>choice.age===age&&/^marriage(?:_|$)/.test(choice.id)&&choice.label.includes(gift.name)))return;
    l.stats.happy+=2;
    log(l,'family',gift.later,'good');
  }
  function earlierWedding(l,{dec,opt,log},id){
    const partner=l.partner;
    const gift=householdGoods.find(item=>l.year<item.before);
    const wage=G.CNEconomy.profile(l).wage;
    const reception=Math.max(1,Math.round(wage*.03));
    const total=reception+Math.max(1,Math.round(wage*gift.share));
    const choices=[];
    if(l.savings>=total)choices.push(opt('办婚事，添'+gift.unit+gift.name,
      '喜糖和新东西共花 '+money(total)+'，学会'+gift.skill,()=>{
        if(l.savings<total){delayWedding(l);return '你们在柜台边重新数了一遍钱，还不够。两个人约好再攒两年。';}
        marry(l,{...simpleWedding,ceiling:total},log);
        if(!l.hobbies.includes(gift.skill))l.hobbies.push(gift.skill);
        const person=G.CNPeople?.roster(l).find(entry=>entry.kind==='partner');
        if(person)G.CNPeople.favor(l,person.id,'一起挑了结婚用的'+gift.name+'。');
        return '你和'+partner.name+'领了证。'+gift.buy;
      },3));
    choices.push(opt('领证，给亲友送点喜糖','最多花 '+money(reception)+'，先不买大件，对方可能不同意',()=>{
      const risk=G.CNPeople?.relationshipFactor(l)??1;
      if(l.r.chance(Math.min(.5,.18*risk))){
        if(partner.marriageReview!=null)return breakUp(l,partner.name,'婚事拖了两年，还是没谈拢。');
        delayWedding(l);
        return partner.name+'摇了摇头：“还是等手头宽裕些吧。”你们说好再攒两年。';
      }
      marry(l,{...simpleWedding,ceiling:reception},log);
      return '你和'+partner.name+'领了结婚证。喜糖分到最后，还剩两块。你们一人一块，边走边吃。';
    },3));
    if(partner.marriageReview==null)choices.push(opt('先攒两年，回头再商量','两年后再谈婚事',()=>{
      delayWedding(l);
      return '你俩在存折最后一页夹了张纸，写着想添的东西和还差的钱。';
    }));
    choices.push(opt('不结了，分开过','结束交往',()=>breakUp(l,partner.name,'你们对婚后的打算差得太远。')));
    const d=dec(l,id,partner.marriageReview!=null?'再谈婚事':'结婚要添点什么？',
      partner.name+'在'+G.CNSociety.hometownLabel(partner.hometown)+'长大。两家人坐在一起吃饭，说起办酒和过日子。'+gift.want,choices);
    d.presentation={kind:'sheet'};
    d.terms=['添'+gift.name+'和买喜糖，合计 '+money(total)+'。','只买喜糖，最多 '+money(reception)+'。'];
    if(l.savings<total)d.text+='你们手头还差 '+money(total-l.savings)+'。';
    return [d];
  }
  function marriage(l,{dec,opt,log},proposal=false){
    const p=l.partner;
    if(!p||p.distance||p.alive===false||p.sex===l.sex||l.spouse||l.age-p.sinceAge<2||l.flags.familyCrisisAge===l.age||l.flags.familyMilestoneAge===l.age)return null;
    const review=p.marriageReview;
    const discussed=l.choices.some(c=>c.age>=p.sinceAge&&/^marriage(?:_|$)/.test(c.id));
    if(review>l.age||review==null&&!proposal&&(l.age<26||discussed))return null;
    const used=l.done.marriage||l.choices.some(c=>c.id==='marriage');
    const id=used?`marriage_${p.sinceAge}_${l.age}`:'marriage';
    if(l.done[id])return null;
    const home=G.CNSociety.hometown(l,p),own={pref:l.birthPref,city:l.birthCity,rural:l.origin.settlement!=='城区',county:l.birthVillage?.county};
    if(l.year<1998)return earlierWedding(l,{dec,opt,log},id);
    const terms=l.sex==='M'?weddingTerms(l,home,own):weddingTerms(l,own,home);
    const plan=weddingPlan(l,terms),budget=weddingBudget(l,plan);
    const customary=!!(terms.bridePrice||terms.dowry||terms.home||terms.car);
    const options=[];
    if(plan.ready)options.push(opt(customary?'同意原方案，办理结婚':'决定结婚',customary?budget:'按现有积蓄量力安排婚礼',l=>marry(l,terms,log),2));
    else options.push(opt(l.sex==='M'?'坦白办不到，维持各自条件':'坚持原方案，听听对方的答复',budget+(terms.flexible?'，有机会商量延期':'，家里坚持原条件，可能分手'),l=>{
      if(terms.flexible){
        if(review==null){delayWedding(l);return `双方摊开预算，发现原方案还办不到。${p.name}愿意再等等，你们两年后再商量。`;}
        delete l.partner.marriageReview;if(l.romance)l.romance.proposal=false;
        return '预算依然有缺口。你们选择继续交往，先不约结婚的日子。';
      }
      return breakUp(l,p.name,'房车或礼金的条件谈不下来，双方也无法接受继续等。');
    }));
    const propose=(proposal,base)=>{
      const trust=1-(G.CNPeople?.relationshipFactor(l)??1);
      const chance=Math.min(.9,base+(l.house?.use==="self"?.09:0)+l.stats.social*.0025+(terms.flexible?.12:0)+trust*.12);
      if(l.r.chance(chance))return marry(l,proposal,log);
      if(l.r.chance(.35))return breakUp(l,p.name,'两家没有接受新的方案。你们都认真想过，还是决定各自生活。');
      if(review==null){delayWedding(l);return '对方没有同意修改条件。你们暂时不办婚事，约好两年后再谈。';}
      delete p.marriageReview;if(l.romance)l.romance.proposal=false;
      return '这次提议仍然没有谈成。你们保留交往，各自再考虑一阵。';
    };
    const giftOnly={...terms,home:false,car:false};
    if(terms.home&&terms.flexible&&shareableFamilyHome(l)){
      const shared={...terms,home:false,familyHome:true};
      if(weddingPlan(l,shared).ready)options.push(opt('提议婚后住进自家村里的老屋','现有房间可长期使用，对方可能拒绝',()=>propose(shared,.55)));
    }
    if(terms.flexible&&(terms.home||terms.car)&&(terms.bridePrice||terms.dowry)&&weddingPlan(l,giftOnly).ready){
      options.push(opt('商量暂缓买房买车，礼金照约定','先安排住处，房车等有需要再添置',l=>marry(l,giftOnly,log),2));
    }
    if(terms.flexible&&terms.bridePrice>0){
      const compromise={...terms,bridePrice:Math.round(terms.bridePrice/2),dowry:Math.round(terms.dowry/2)};
      const revised=weddingPlan(l,compromise);
      if(revised.ready)options.push(opt('提议礼金各减半，留下周转的钱',
        `彩礼 ${weddingMoney(compromise.bridePrice)}，现金陪嫁 ${weddingMoney(compromise.dowry)}，对方可能拒绝`,
        ()=>propose(compromise,.42)));
    }
    if(customary)options.push(opt('商量简办，房车和礼金先放下','对方可能同意、暂缓婚事或分手',()=>propose(simpleWedding,.30),terms.flexible?2:1));
    if(review==null)options.push(opt('先继续交往，两年后再谈','保留关系，到时按新的积蓄和房车状况重算',l=>{
      delayWedding(l);return `${p.name}答应先把结婚的事放一放。你们约好两年后再谈。`;
    }));
    options.push(opt('暂时不考虑结婚，继续交往','以后有新的求婚再谈',l=>{
      delete l.partner.marriageReview;if(l.romance)l.romance.proposal=false;return '你们把结婚的计划暂时收起来，继续过自己的日子。';
    }));
    options.push(opt('分开，各自生活','结束这段交往',l=>breakUp(l,p.name,'你们承认彼此对婚后的生活有不同的期待。')));
    const place=G.CNSociety.hometownLabel(home);
    const memory=terms.example?`女方家说起${terms.example.county}亲戚早年办的喜事。${terms.example.detail}`:'两家吃过一顿饭，回去又各自算了一遍。今天把礼金、房子和车的条件放到了同一张纸上。';
    const text=customary?`${p.name}的家乡在${place}。${memory}`:`${p.name}在${place}长大。聊到结婚，对方提议把钱先留给日常开支，婚礼也可以办得简单些。`;
    const d=dec(l,id,review!=null?'两年后，再谈结婚':'谈婚论嫁',text,options);
    d.terms=customary?[
      terms.bridePrice?`男方准备彩礼 ${weddingMoney(terms.bridePrice)}。`:'两边都同意不收彩礼。',
      terms.dowry?`女方准备现金陪嫁 ${weddingMoney(terms.dowry)}。`:'女方家没有安排现金陪嫁。',
      ...(terms.home?[`女方希望男方在${G.CNEconomy.locationName(l)}有一套可以自住的婚房。`]:[]),
      ...(terms.car?['女方希望男方婚前备一辆日常代步车。']:[]),
      budget+'。'
    ]:['两边都同意不办彩礼和陪嫁，婚前也没有买房买车的要求。'];
    const existing=partnerHome(l);
    if(existing)d.terms.unshift(existing.text);
    d.terms.push('婚礼开支从付清约定款项后的积蓄中安排，最多 '+weddingMoney(receptionCap(l))+'。');
    return [d];
  }
  const spouseHome=l=>here(l,l.spouse?.maritalHome);
  function residence(l){
    const child=l.flags.livingWithChild;
    const location=G.CNEconomy.locationName(l)+' · ';
    const housing=G.CNHousehold.housing(l);
    if(housing.kind==='frugal')return location+'通勤较远的合租小间';
    if(housing.kind==='upsize')return location+'全家换租 '+housing.rooms+' 居';
    if(child)return location+'和'+child.name+'一家同住';
    if(l.house)return location+l.house.name;
    if(spouseHome(l))return location+(l.spouse.maritalHome.familyShared?'婚后与家人约定使用的老屋':l.spouse.maritalHome.source==='family'?'住在伴侣父母的房子里':'与伴侣同住婚房');
    if(l.age>=18&&!l.job&&['univ','college','grad'].includes(l.edu.stage)&&l.age<(l.flags.gradAge||22))return location+(l.edu.campus?.lodging==='commute'&&G.CNEngine.sameHome(l)?'从家里通学':'在校住宿');
    if(l.villageFamily?.route==='moved'&&l.age<18)return location+'与务工家人在当地生活';
    if(housing.kind==='family'){
      return location+(G.CNEconomy.sameLocation(l,G.CNEconomy.parentAddress(l))?l.fam.home+(housing.monthly?'（分摊房租）':''):'与家人在当地生活');
    }
    return location+(housing.kind==='shared'?'合租':'租住 '+housing.rooms+' 居');
  }
  G.CNFamily={childPath,partnerHome,adoptionPlan,childBridePrice,planning,normalize,amounts,recipients,request,year,decisions,siblingChance,spouseOnlyChild,birthDecision,marriage,spouseHome,residence,childInterests,childStatus,validChildStep,validParents,validFamilyPlan,childExpenses,spouseIncome,laterExpenses};
})(typeof window!=='undefined'?window:globalThis);
