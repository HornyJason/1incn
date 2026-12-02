/* 以实际岗位为准。专业相同的人换岗之后也会遇到不同的事。 */
(function(G){
  const roles={
    independent:{match:/$^/,growth:.010,ladder:[],specialty:'长期合作承包人',risk:'第一年忙的时候，人手还是不够。合作方发来下一年的合同，问要不要原样续签。',
      scenes:[
        ['老客户想把零散的活改成每月一结','以前一直是有事才打电话。这次对方想先定几个固定时段，你要是接下来，周末临时来的单就只能少接一些。','跟老客户按月排活'],
        ['一张订单抵得过以前好几单','对方愿意先付一部分钱，但时间卡得紧，接了就得把几单小活让给别人。你把两本记事本都翻了出来。','接大单并把固定工时列进合同']]},
    civil:{match:/基层公共服务|公务员/,growth:.004,ladder:['服务窗口业务骨干','综合服务组负责人'],specialty:'政务流程专员',risk:'窗口组收回了上回试用的表格，问该恢复哪个环节。',
      scenes:[
        ['办事大厅明天只开一半窗口','系统要维护到中午。主任让你今晚报第二天开哪几个窗口，常来办事的人还不知道要改时间。','理清窗口代办和分流'],
        ['一个材料，两处窗口都说该对面收','有人拿同一份表跑了三趟。上面要查是哪一环出了错，组里还缺人把业务从头走一遍。','把两处窗口的办理流程对上']]},
    hardware:{match:/维修|维保|电气|机电|数控|机械|装配|机器人|供热|风电|制冷|巡检|运维|设备|校准|技术工|工艺员|装备研发|智能制造|操作工|烘干设备|电器|加工员|木工|打样|样衣|洗车|试制/,growth:.012,ladder:['技术组长','设备与工艺主管'],specialty:'工艺改进专员',risk:'改过的工序这回又卡住了，同事请你留到交班复查一次。',
      scenes:[
        ['夜班一停，早班接不上','早班的人发现前一天留下的故障又回来了。主管只批了一天工时，月底还要交货，得决定哪道工序先停下来查。','把交班的故障记录和实际工序对上'],
        ['新设备到厂，原来的配件用不上','供应方发来一批零件，到现场才知道版本不一样。厂里准备留一组人试装，弄清楚再决定下一批怎么订。','接手试装和现场验收']]},
    software:{match:/软件|开发|测试工程|数据工程|计算与系统研究|行业数据分析|网络|游戏运营|应用运营|人工智能|数据标注|量化|用户调研|硬件测试/,growth:.020,ladder:['技术小组负责人','产品交付主管'],specialty:'系统交付专员',risk:'试用的部门已经找到两个问题，问上线日期要不要改。',
      scenes:[
        ['上线前，试用的人报了同一个问题','原来测试用的都是干净账号。客户拿旧账号一试，几年的记录只剩最近几笔。负责人问谁能带人把问题找出来。','把旧账号导入失败的问题查完'],
        ['客户把验收提到了下周','演示版能跑，换到客户的环境还有两处没弄通。经理给了一笔预算，想抽人做一次完整交付。','接下客户环境里的试跑']]},
    health:{match:/护理|康复|医务|医疗|卫生院|照护|健康管理|挂号|药房|宠物/,growth:.011,ladder:['服务班组组长','服务运营主管'],specialty:'服务流程与培训专员',risk:'几位家属说新的交接表看不明白，负责人问你愿不愿再改一轮。',
      scenes:[
        ['同一段时间排了两批人','一批人的预约已经发出去了，临时调班的人却还拿着昨天的表。值班负责人想请人把接待和交接一起理清。','接手预约和交接安排'],
        ['换班时，最容易漏掉哪几句','新人照着表填完，接班的人还是得回头问好几次。负责人打算先在一个班试新的交接和带教办法。','负责带教与交接试点']]},
    lab:{match:/药品|制剂|药物实验|药物研发|行业研究员|质管|质量|质检|检验|科研|品控|检测实验|食品研发|生产质|水处理|监测|生态|采样|环境|地理数据|出厂抽检/,growth:.014,ladder:['质量小组组长','质量与交付主管'],specialty:'试验与质量改进专员',risk:'复核发现有一批记录少了一行，需要拿原始资料重新核一次。',
      scenes:[
        ['留样和出库单差了一个号','同一批次有两个接近的编号。现场催着放行，质量负责人请你先找齐前两天的原始记录。','接手这一批的复核'],
        ['两处测出来的结果怎么也对不上','两组各按自己的表做，都以为条件一样。负责人想找人跟完一轮，看看是取样还是记录出了岔子。','负责重测和统一记录']]},
    education:{match:/教师|教学|教育研究|运动科学|运动表现|课程|教务|教材|助教|培训项目|教育内容|书店|图书|教务助理|体育教练|健身教练|体能/,growth:.009,ladder:['教学项目组长','教学与培训主管'],specialty:'课程研发专员',risk:'试用的老师反映材料太多，想只留下第一堂课真能用得上的那几页。',
      scenes:[
        ['进度表排到了第八节，有人刚跟上第五节','几个人缺了两次课，后来一碰到前面的内容就听不下去。教务想留一班试新的排法，问谁来跟完第一轮。','接手补课和新课程试排'],
        ['借来的教室下周收回','下期的人已经交了报名表。教室临时用不了，得有人先想清楚哪些课可以分组，哪些还得面对面做。','负责把下一期课程重新排起来']]},
    construction:{match:/施工|工程测量|工程技术研发|工程研究|测量员|土木|建筑|造价|绘图|市政|招投标|导视|工程项目/,growth:.013,ladder:['工程小组负责人','项目交付主管'],specialty:'工程现场协调员',risk:'对方又把施工时间提前了，问你手上那几处能不能按时交。',
      scenes:[
        ['旧图上还有一扇已经封了的门','现场量过的数和图差了一截。材料下午下单，有两处尺寸不改就得重做，工地和办公室都在等人回话。','把现场、图纸和下料单核对齐'],
        ['下周要验收，还有一项没签字','师傅说活做完了，资料夹里却少了一个签名。主管请人把现场和验收清单逐项过一遍。','接手验收前的协调']]},
    finance:{match:/财务|会计|出纳|结算|审计|记账|核账|精算|收款/,growth:.010,ladder:['财务小组主管','财务运营负责人'],specialty:'成本管理专员',risk:'有个门店没有按新办法留票，月底关账前得再和那边核一趟。',
      scenes:[
        ['关账前发现两笔一样的付款','供货方说只收过一次，账上却有两张差不多的单。月底要对账，经理问谁能跟到银行流水和收货单都对得上。','接手供应商付款核对'],
        ['新门店的账每周都迟一天','总部把几家店改用一套表。有家店每次都得重新补录，正好缺人把流程改得简单些。','负责门店成本和结算改版']]},
    law:{match:/法务|律师|合同|合规|风控/,growth:.012,ladder:['合规项目组长','合规业务负责人'],specialty:'合同审核专员',risk:'对方又发来一版合同，只在附件里改了几行，签之前还得再过一遍。',
      scenes:[
        ['送来签字的那份少了一个附件','业务说合同已谈妥，你打开交来的文件才发现，答应过的交付日期只写在没附上的那页。','盯住附件和交付条件核对'],
        ['旧客户的合同有两份有效版本','对方把重新盖过章的那份发来，公司用的还是旧版。负责人问谁能带人把手上几份正在履行的合同过一遍。','接手合同版本和存档清理']]},
    logistics:{match:/配送|调度|物流|供应链分析|仓|分拣|寄递|快递|港区|船务|单证|打单|装卸|配货|交付专员|客运|货运/,growth:.010,ladder:['调度组长','站点运营主管'],specialty:'运输计划专员',risk:'有个站点改了收货时间，新线路要再跑一趟才能定下来。',
      scenes:[
        ['早班的人到齐了，车没回来','上一个班的车临时要检修，几家等货的单位都在催。站点让你算一遍，剩下的人和车该先保哪一趟。','先把这两天的车次排开'],
        ['客户把卸货口换到了另一头','昨天照旧路跑的两辆车都被退了回来。主管正在招人盘点路线，顺便把司机和收货点的时间重新对一遍。','接手新线路和收货时段试跑']]},
    agriculture:{match:/农业|农技|种植|育种|种业|育苗|温室|果品|农资|农产品|园艺|苗圃|种子|瓜果|合作社|竹簧|扎染/,growth:.007,ladder:['生产小组组长','产销站负责人'],specialty:'农产品分选与产销员',risk:'收货的客人改了规格，手里这批货还得和种的人一起重排。',
      scenes:[
        ['收货的人突然提前了一天','仓库只空出一半，几户还没把货拉来。站里请你先问清哪批能采、哪批得留，今天就回收货的人。','接手收货、分选和装车'],
        ['去年能卖的那一档，今年被退了','买家带着样品过来，把边上几把挑了出来。几户人问到底按谁的标准种、按谁的标准收。','跟几户人一起试一轮新的规格']]},
    food:{match:/餐饮|厨师|烘焙|西点|食品|水产柜|奶茶|面包|后厨|中央厨房/,growth:.007,ladder:['值班组长','门店经营主管'],specialty:'备货与出餐管理专员',risk:'试做一周后有两天备多了，店里问要不要缩掉一项。',
      scenes:[
        ['午饭还没开卖，冰柜先坏了','开门时温度显示不对。店主请人清出受影响的货，同时和前台说清楚，今天还有哪些能照常供应。','分开盘点原料和当天菜单'],
        ['招牌菜的原料周末来不了','接下的几桌都点了同一道。采购问能换成什么，前台还要在客人到之前逐桌说清楚。','接下备货替换和前台交接']]},
    design:{match:/设计|建模|展陈|印务|制版|文印|平面|灯彩|制作|绘制|技术图解|印前/,growth:.012,ladder:['制作组长','设计交付主管'],specialty:'制样与交付专员',risk:'样品过了，可批量出来的一角又有色差。还得安排一次现场确认。',
      scenes:[
        ['样件过了，放大以后字看不清','屏幕上正常的一行，到现场隔两步就读不出来。交付日期已经定了，有人提议留半天再做一版样。','负责复样和现场对稿'],
        ['客户换了规格，材料已经送到','对方以为改尺寸就是拖一下鼠标，做出来的样件却都不合原来的架子。负责人找人决定哪些还能保留。','把尺寸、物料和工期重新算一遍']]},
    media:{match:/摄影|剪辑|传播研究|传播数据|编辑|采访|播音|出版|活动运营|展览|内容|曲馆|口述|展陈|记录/,growth:.011,ladder:['内容项目组长','内容制作主管'],specialty:'内容制片与交付专员',risk:'第一版交出去后，有人要求撤下自己那一段，得在发布前再剪一次。',
      scenes:[
        ['要交片的时候，有人不肯出镜了','成品里有一段用到了没确认过的画面。发布排期已经发出去，负责人问谁能不改事实又把那一段换掉。','接手授权核对和成品修改'],
        ['首场快开门了，节目单还印着旧时间','参与的人换了一拨，进场路线也变了。后台说稿子能重发，但导览和入口的人得一起换。','把现场发布和对外资料一起改完']]},
    hospitality:{match:/酒店|旅店|民宿|旅游|景区|会务|会展|前厅|客房|旅行|票务|导览|赛事|场馆/,growth:.007,ladder:['现场服务组长','现场运营主管'],specialty:'排班与接待专员',risk:'又有一批人改了到场时间，预约表刚对完就得重排。',
      scenes:[
        ['团提前到了，场地还在收拾','入口那边一下来了几十个人。原定接待的人还没到场，负责人问谁能先把签到和等候安排起来。','重新排接待和进场时间'],
        ['外地客人误收了过期的地址','有人发定位回来，说已经到了，可门里什么也没有。工作人员这才发现旧地址还留在确认短信里。','负责通知、换场和补发信息']]},
    commerce:{match:/门店|店员|经营分析|产业研究|商店|理货|柜员|采购|跟单|商户|客户|销售|运营|供应商|商贸|物业|客服|售后|行政|档案|社区|服务|停车|联络|小商品|配件|样品管理员/,growth:.009,ladder:['业务组长','运营主管'],specialty:'客户与流程运营专员',risk:'几位老客户还是按原来的办法下单，门店请你想想怎么平稳换过去。',
      scenes:[
        ['促销开始了，仓里只有到货单上的一半','客人手里拿的是原来的价目表。店长得在开门前决定先通知谁、先给谁留货，还少一个人把各处的数对齐。','把库存、承诺和到货时间对上'],
        ['前台接到三张一模一样的单','同一个人从三个地方问过，三边都作了安排。经理让你理清到底算谁接的，之后试一周共用登记。','接手客户登记与交接改版']]},
    general:{match:/.*/,growth:.006,ladder:[],specialty:'业务交接专员',risk:'试行表有两个项目还是空着。有人拿来问，你们当时怎么商量的？',
      scenes:[
        ['交接本少了最后一页','临时请假的同事把一项活交给了你，剩下的人却都等着这项做完才能继续。主管问你愿不愿从头跟一遍。','接下这项交接'],
        ['手边的工作明天换一种排法','临时的排班发得晚，几个人各以为有人接自己那部分。主管想让人先协调一个班，再决定要不要固定下来。','负责试排和现场交接']]}
  };
  const entries=Object.entries(roles);
  const draw=(l,s)=>G.CNQueer.draw(l.seed,s);
  const money=n=>G.CNEngine.money(n);
  const category=l=>l.flags.flexible?'independent':Object.hasOwn(roles,l.job.workField)?l.job.workField:
    G.CNCareer.civil(l)?'civil':entries.find(([,role])=>role.match.test(l.job.title))[0];
  const forJob=l=>l.job?roles[category(l)]:null;
  function advancement(l,{dec,opt}){
    const job=l.job;
    if(!job||l.retired||l.age<22||l.age>=65||l.employment?.search||
       l.flags.familyCrisisAge===l.age||l.choices.some(c=>c.age===l.age))return null;
    const field=category(l),role=roles[field],seniority=job.promotions||0;
    const base=job.baseTitle||job.title,independent=field==='independent';
    const trial=job.workTrial;
    if(trial&&l.age>=trial.age+1){
      return [dec(l,'workReview_'+job.sinceAge+'_'+trial.age,independent?'合作做满一年，续不续？':'新岗位做了一年：还要不要继续',
        role.risk+' 现在你做的是'+job.title+'。'+(independent?'合同可以续，也可以恢复按单接活。':'单位愿意让你留下，也保留了原岗位。'),[
          opt('留下，把这一轮做完','保留新岗位和薪资，知识 +5',()=>{
            delete job.workTrial;l.stats.know+=5;
            return '你留下了。第一年遇到的几处问题有了改法，再接到同类的活就照这套办法走。';
          },3),
          opt('回到原来的岗位','恢复 '+trial.before+' 和原工资，健康 +4',()=>{
            delete job.workTrial;l.stats.health+=4;job.track=trial.track;
            G.CNCareer.changeRole(l,trial.before,trial.pay);
            return independent?'你按合同交完最后一批活，又开始自己排零散的单。':'交接办完后，你回到'+trial.before+'。下周有谁值班，也重新按原来的表。';
          })])];
    }
    const blocked=G.CNQueer.blocked(l),civil=G.CNCareer.civil(l);
    if(blocked||seniority>=2&&(civil||job.seniorProjectDone||job.title===role.specialty))return null;
    const start=job.sinceAge,first=start+3+Math.floor(draw(l,0x574f524b+start*17)*3);
    const next=job.nextOpportunity??Math.max(first,22);
    if(l.age<next)return null;
    const id='career_'+start+'_'+l.age;
    if(l.done[id])return null;
    const phase=l.choices.filter(c=>c.id.startsWith('career_'+start+'_')).length;
    const [title,lead,task]=role.scenes[(Math.floor(draw(l,0x574f524c+start*17)*role.scenes.length)+phase)%role.scenes.length];
    const cooldown=()=>{
      job.workField=field;job.baseTitle=base;
      job.nextOpportunity=l.age+4+Math.floor(draw(l,0x574f524e+l.age*29)*3);
      if(seniority>=2)job.seniorProjectDone=true;
    };
    const target=role.ladder[seniority]||(role===roles.general?[base+'（带教）',base+'（组长）'][seniority]:null);
    const promotionReady=target&&(l.flags.lastPromotionAge==null||l.age-l.flags.lastPromotionAge>=3);
    const options=[];
    if(promotionReady){
      const trained=G.CNStudy.trainedFor(l,base);
      const chance=Math.min(.87,.43+G.CNStudy.rank(l)*.036+l.stats.know*.001+l.stats.social*.0017+
        (job.track==='specialist'?.09:0)+(trained?.08:0));
      options.push(opt('报名竞聘'+target,'约 '+Math.round(chance*100)+'% 通过，成功后月薪 '+money(Math.ceil(l.income*1.3)/12)+(trained?' · 相关课程作品计入评审':''),()=>{
        cooldown();
        if(!l.r.chance(chance)){l.stats.know+=2;return '岗位最后给了另一位同事。你拿回点评，知道下次竞聘时该把哪段经验再讲清楚。';}
        const previous=job.title;
        G.CNCareer.promote(l,target);job.track='lead';l.stats.social+=5;l.stats.happy+=4;
        return '竞聘通过。你从'+previous+'晋升为'+target+'，工资上涨了 30%。下周开始，组里的排班和交接都要一起过目。';
      },2));
    }
    if(!civil&&job.title!==role.specialty){
      const trialPay=Math.round(l.income*(job.track==='lead'?1.06:1.11));
      options.push(opt(independent?'签一年的定期合作':'转做'+role.specialty,'换岗位，月薪 '+money(trialPay/12)+'，试做一年可转回',()=>{
        cooldown();
        job.workTrial={age:l.age,before:job.title,pay:l.income,track:job.track};
        G.CNCareer.changeRole(l,role.specialty,trialPay);job.track='specialist';l.stats.health-=2;l.stats.know+=4;
        return independent?'你签了一年，把固定的工作日标进日历。还有人来问散单，你得先看哪些日子排得开。':
          '你开始'+task+'，调任'+role.specialty+'。双方说好，做满一年再谈去留。';
      },2));
    }
    if(!options.length)return null;
    options.push(opt('照旧做现在的工作','保留岗位和工资，健康 +2',()=>{
      cooldown();l.stats.health+=2;
      return independent?'你保留按单接活的办法，照原先约好的日子去做手里的几单。':'你把知道的情况交给接手的人，照原来的班表上下班。之后有新的空缺，仍可以再报名。';
    },2));
    const context='你现在做'+job.title+'。'+lead;
    return [dec(l,id,title,context,options)];
  }
  G.CNWorkStories={advancement,forJob,category:l=>l.job?category(l):''};
})(typeof window!=='undefined'?window:globalThis);
