(function(G){
  'use strict';
  const P=G.CNPrices,W=G.CNWealth;
  const cash=n=>G.CNEngine.money(Math.round(n));
  const roll=(l,n)=>G.CNQueer.draw(l.seed,n);
  const spare=l=>G.CNHousehold.housing(l).capacity>G.CNHousehold.housing(l).rooms;
  function adjust(l,n,key='sideJobs'){
    l.savings+=n;
    const f=l.finances;
    if(f?.year===l.year){
      f.balance+=n;
      if(n<0){f.expense-=n;f.other=(f.other||0)-n;}
      else f[key]=(f[key]||0)+n;
    }
  }
  function addHouse(l,price,name,extra={}){
    l.properties.filter(p=>p.use==='self').forEach(p=>p.use='vacant');
    const h={id:'home-'+(++l.assetSerial),name,value:price,purchasePrice:price,purchaseYear:l.year,...G.CNEconomy.address(l),use:'self',loan:null,...extra};
    l.properties.push(h);
    delete l.flags.livingWithChild;l.flags.livesWithParents=false;
    G.CNAssets.sync(l);return h;
  }
  function actions(l,kind){
    const a=[],p=G.CNEconomy.profile(l);
    if(kind==='car'&&P.auto(l)&&l.car&&!P.light(l.car)&&!l.retired&&l.year>=1990&&l.flags.tripAge!==l.age){
      const ride=l.year>=2016&&!l.rural&&!l.town&&!l.job;
      const name=ride?'跑一阵网约车':l.rural||l.town?'替邻居捎货进城':'周末帮商户送货';
      const amount=P.cost(l,ride?10800:l.rural?4200:3600);
      a.push(['ride',name,'扣除油费后收入 '+cash(amount)+'，健康 −2。',()=>{adjust(l,amount);l.flags.tripAge=l.age;l.stats.health-=2;return '最后一趟跑完，你算了算，扣掉油钱还剩 '+cash(amount)+'。';}]);
    }
    if(kind!=='home')return a;
    const current=G.CNHousehold.housing(l);
    if(current.kind==='frugal'||current.kind==='rent'&&current.rooms===1&&!l.rural&&!l.retired&&!l.spouse&&l.year>=1990){
      const start=current.kind==='rent';
      const next=G.CNHousehold.housing({...l,flags:{...l.flags,frugalRent:start}});
      const difference=Math.abs(current.monthly-next.monthly)+Math.round(p.food*.39);
      a.push(['rent',start?'去远一点的地方合租，自己带饭':'搬回近处，自己租一间',
        '下次结算月租 '+cash(next.monthly)+'，吃住每月约'+(start?'省下 ':'多花 ')+cash(difference)+(start?'。通勤久，上班时每两年心情 −2。':'。不再扣通勤心情。'),()=>{
          l.flags.frugalRent=start;l.flags.rentByChoice=true;l.done.rentRelief=true;
          return start?'你把闹钟往前拨了四十分钟。冰箱里空出一层，放明天要带的饭。':'搬家后头一天，你照旧醒得很早。看了眼钟，还能再睡半个小时。';
        }]);
    }
    if(l.age>=22&&l.year>=1998&&!l.properties.length&&!l.done.homeHelp&&G.CNSociety.parentsAlive(l)){
      const q=G.CNAssets.quote(l),gap=q.down+q.fees-l.savings;
      const estate=l.fam.estate;
      const limit=Math.max(0,Math.floor(Math.min(estate.cash*.36,estate.cash-G.CNHousehold.currentIncome(l)*.5)));
      if(l.savings>=q.down*.4&&gap>0&&gap<=limit&&G.CNAssets.canFinance(l,q,'self')){
        const who=l.fam.mother.alive?'妈妈':'爸爸';
        a.push(['help','跟家里商量，凑首付买下两居',
          '家里出 '+cash(gap)+'，你出 '+cash(l.savings)+'。付完手头就没存款了，每月还 '+cash(q.annualPayment/12)+'。',()=>{
            l.savings+=gap;
            const result=G.CNAssets.transact(l,'buyHome',{size:'small',mode:'loan',use:'self'},()=>{});
            if(!result.ok){l.savings-=gap;return result.message;}
            estate.cash-=gap;l.done.homeHelp=true;
            if(l.finances?.year===l.year){l.finances.homeHelp=gap;l.finances.balance+=gap;}
            return who+'把 '+cash(gap)+' 给了你。交完首付，家里打电话来问：“新房那边还缺什么？被子先别买，家里有两床新的。”';
          }]);
      }
    }
    if(!l.house&&l.properties.length<5){
      if(l.rural&&G.CNEngine.sameHome(l)&&l.year>=1978&&!l.done.buildHome){
        const price=Math.round(p.wage*(l.year<1998?1.9:3.8));
        a.push(['build','和家里商量，在老家盖房','工料 '+cash(price)+'。自住三居，不能当商品房出售。',()=>{
          adjust(l,-price);l.done.buildHome=true;
          addHouse(l,price,'自建三居',{restricted:true});return '上梁那天，亲戚们轮着来帮忙。堂屋门框边，你给家里人一人留了一道量身高的刻痕。';
        },l.savings<price]);
      }
      if(!l.rural&&l.job?.unitHousing&&l.year>=1978&&l.year<1998&&!l.done.unitBuy){
        const price=Math.round(p.wage*(l.year<1990?.95:1.6));
        a.push(['unit',l.year<1990?'参加单位集资建房':'申请买下单位住房','需要 '+cash(price)+'，五年后才能出售。',()=>{
          adjust(l,-price);l.done.unitBuy=true;
          addHouse(l,price,'单位两居',{unlock:l.year+5});
          return '你把户型图带回去，拿铅笔在窗边画了张桌子。以前在宿舍里，吃饭写字都得坐床沿。';
        },l.savings<price]);
      }
      if(l.year>=2000&&!l.rural&&!l.done.presale){
        const price=Math.round(p.homePrice*.84);
        a.push(['presale','看一套还没交房的两居','全款 '+cash(price)+'，预计两年后交付，期间照付房租，可能延期。',()=>{
          adjust(l,-price);l.done.presale=true;
          const h=addHouse(l,price,'预售两居',{due:l.year+2});
          h.use='vacant';G.CNAssets.sync(l);
          return '工地还在打地基。你把交房的日子写在租约背面。';
        },l.savings<price||l.properties.some(p=>p.due)]);
      }
    }
    if(l.house&&spare(l)&&l.year>=1985&&!l.retired&&l.flags.studioAge!==l.age){
      const creative=l.hobbies.some(h=>/画|裁剪|摄影|设计/.test(h));
      const fee=P.cost(l,800);
      a.push(['studio',creative?'腾间屋子，接些手工活':'在空房里开个小修理铺','添置工具 '+cash(fee)+'。有熟人介绍更容易接到单。',()=>{
        l.flags.studioAge=l.age;adjust(l,-fee);
        const amount=roll(l,l.age+78014)<.25+l.stats.social/200+(creative?.18:0)?P.cost(l,creative?8200:5100):0;
        if(amount)adjust(l,amount);
        return amount?'头一单是邻居介绍的。后来客人自己找上门，一共收了 '+cash(amount)+'。':'小桌子支了半个月，来的都是串门的。工具倒是给自己家用上了。';
      },l.savings<fee]);
    }
    if(l.house&&l.flags.dinnerAge!==l.age){
      const fee=P.cost(l,240);
      a.push(['dinner','在家摆一桌，请邻居吃饭','买菜 '+cash(fee)+'，社交 +1。',()=>{
        l.flags.dinnerAge=l.age;adjust(l,-fee);l.stats.social++;
        return '剩下半碗红烧肉，你给邻居装上了。隔天碗送回来，里面是刚包好的饺子。';
      },l.savings<fee]);
    }
    return a;
  }
  W.options=(l,btn,kind)=>{
    const intro=kind==='home'&&l.house?'自住满两年，孩子入学时有机会就近上学。'+(spare(l)?'还有空房，能接家人同住。':'现在没有空房。'):
      kind==='car'&&l.car?(P.light(l.car)?'短途出门方便些，婚前谈的汽车仍要另买。':'可节省部分搬家费用。跑销售、送货也能用得上。'):'';
    return (intro?'<p class="cn-runway">'+intro+'</p>':'')+'<div class="mopts">'+actions(l,kind).map(([id,label,hint,,disabled])=>btn(label,'household',{kind,id},hint,disabled||!G.CNEngine.freeTime(l))).join('')+'</div>';
  };
  W.act=(l,args,log)=>{
    const action=actions(l,args?.kind).find(row=>row[0]===args?.id);
    if(!action||action[4]||l.age<18||!G.CNEngine.freeTime(l))return {ok:false,message:'今年还不能这样安排。'};
    const message=action[3]();G.CNEngine.useTime(l,action[1]);log(l,'money',message);return {ok:true,message};
  };
  W.year=(l,log)=>{
    if(l.age<18)return;
    for(const h of l.properties){
      if(h.due&&l.year>=h.due){
        if(!h.late&&roll(l,87049)<(l.year>=2021&&l.year<=2025?.4:.15)){
          h.late=true;h.due++;log(l,'money','交房通知没等到，先等来了延期一年的信。房子还不能住。','bad');
        }else{
          delete h.due;h.name='普通两居';h.value=G.CNEconomy.profile(G.CNEconomy.atLocation(l,h)).homePrice;
          if(!l.house&&G.CNEconomy.sameLocation(l,h)&&!l.flags.livesWithParents){h.use='self';h.occupiedSince=l.year;G.CNAssets.sync(l);}
          log(l,'money','终于领到新房钥匙了。'+(h.use==='self'?'你搬了进去。':'房子先空着，可以在资金里安排出租或自住。'),'good');
        }
      }
      if(!h.due&&l.year-h.purchaseYear>10&&roll(l,63021+l.age+h.purchaseYear)<.045){
        const repairs=P.cost(l,3600);adjust(l,-repairs);
        log(l,'money',h.city+'那套房的水管渗漏，拆开地砖才找到漏水的地方。连工带料花了 '+cash(repairs)+'。');
      }
    }
    const away=l.flags.awayJob;
    if(away){
      if(l.age<=away.until&&l.job&&l.spouse){
        adjust(l,away.net);l.stats.happy-=3;
        log(l,'work','在'+away.city+'来回跑了一年。扣去租房和来回路费，跟从前比，'+(away.net>=0?'多存了':'少存了')+cash(Math.abs(away.net))+'。');
      }else delete l.flags.awayJob;
    }
    const h=l.house;
    if(h){
      const high=h.loan?.annualPayment>.43*(G.CNEconomy.takeHome(l)+W.spouseNet(l));
      if(high){l.stats.happy-=2;if(!l.flags.highPayment)log(l,'money','月供占了到手收入的四成多。原本打算出门玩一趟，你又把日历上的圈擦了。');}
      else if(!l.job&&!l.retired&&l.employment?.search)l.stats.happy+=2;
      l.flags.highPayment=high;
      if(G.CNHousehold.housing(l).rooms>G.CNAssets.homeRooms(h))l.stats.happy-=2;
      if(h.remote&&!P.auto(l)&&l.job&&G.CNLiving?.district(l)?.id!=='rail')l.stats.health--;
    }else delete l.flags.highPayment;
    if(l.job&&P.auto(l)&&/销售|配送|采购|业务员|个体户/.test(l.job.title)&&roll(l,39103+l.age)<.36){
      const amount=Math.round(l.income*.035);
      adjust(l,amount);log(l,'work','有几笔急单，你开车送了过去。扣掉路费，多挣了 '+cash(amount)+'。');
    }
    if(l.car&&l.kids.some(k=>k.alive!==false&&l.age-k.birthAge<12)&&l.age%3===0)l.stats.happy+=2;
    if(l.flags.weekdayCare&&l.age<=l.flags.weekdayCare&&l.job)l.stats.happy+=2;
    if(l.wallet?.venture===l.age){
      const success=roll(l,123449)<.42+l.stats.social*.003;
      if(success){
        l.spouse.income=Math.round(l.spouse.income*1.34);l.wallet.work='小店店主';
        log(l,'family',l.spouse.name+'把这个月的账本递给你。扣完租金，店里第一次有了盈余，以后就靠这间店吃饭了。','good');
      }else{
        l.wallet.offUntil=l.age+2;log(l,'family','小店没能续租。最后一天，'+l.spouse.name+'把桌椅都卖了，打算歇一年再找活儿。','bad');
      }
      delete l.wallet.venture;
    }
  };
  W.scenes=(l,{dec,opt,log})=>{
    if(l.age<23||l.age>73||l.flags.familyMilestoneAge===l.age||l.flags.familyCrisisAge===l.age||
       l.choices.some(c=>c.id.startsWith('wealth_')&&c.age>=l.age-5)||G.CNCareerArcs?.active(l))return null;
    const w=l.wallet,p=l.spouse,home=l.house,estate=l.fam.estate;
    const story=(key,title,text,options)=>[dec(l,'wealth_'+key,title,text,options)];
    const chance=(salt,prob)=>roll(l,l.age*173+salt)<prob;
    const child=l.kids.find(k=>k.alive!==false&&l.age-k.birthAge>=4&&l.age-k.birthAge<=11);
    if(l.year>=1998&&l.year<=2023&&estate?.homeValue&&!estate.homeSettled&&G.CNSociety.parentsAlive(l)&&!l.done.wealth_oldHome&&chance(401,.014)){
      const amount=Math.round(G.CNEconomy.profile(G.CNEconomy.atLocation(l,G.CNEconomy.parentAddress(l))).homePrice*.85);
      const siblings=l.fam.siblings.filter(s=>s.alive!==false);
      const share=Math.floor(amount/(siblings.length+2));
      const pay=take=>{
        estate.homeSettled=true;estate.homeValue=0;estate.cash+=amount-take;
        adjust(l,take,'inheritance');
        if(l.flags.livesWithParents)l.flags.livesWithParents=false;
        return take?'搬家前你回去了一趟。家具都搬空了，门框上那几道铅笔印还在。你分到 '+cash(take)+'。':'家里人用补偿款另找了住处。新家吃第一顿饭，用的还是那张方桌。';
      };
      return story('oldHome','老房子要拆了','家里把补偿协议拿了回来，能拿 '+cash(amount)+'。'+(siblings.length?'一桌人坐下，谁也没先提这笔钱怎么分。':'家里问你，往后在哪儿安家，手头的钱够不够。'),[
        opt('先给家里留够安置的钱，剩下的分一分','分到 '+cash(share),()=>pay(share)),
        opt('这笔钱留在家里','增加父母积蓄，心情 +3',()=>{l.stats.happy+=3;return pay(0);})]);
    }
    if(home&&!home.restricted&&l.spouse&&l.job&&!l.retired&&l.age<50&&l.year>=1998&&!l.done.wealth_transfer&&chance(402,.048)){
      const dest=l.city==='杭州'?['江苏省','南京']:['浙江省','杭州'];
      const salary=Math.round(l.income*1.31),title=l.job.title,kind=l.job.kind;
      const place={pref:dest[0],city:dest[1],rural:false};
      const rent=G.CNHousehold.rentalPrice(G.CNEconomy.atLocation(l,place),2);
      const net=Math.round(home.value*.98)-(home.loan?.balance||0);
      const move=(sell)=>{
        if(sell){const result=G.CNAssets.transact(l,'sellHome',{id:home.id},log);if(!result.ok)return result.message;}
        else home.use='rent';
        G.CNCareer.relocate(l,...dest);G.CNCareer.hire(l,{title,kind,income:salary});G.CNAssets.sync(l);
        return '你们搬到'+dest[1]+'。'+(sell?'交钥匙那天，你又回头看了一眼阳台。':'老房子托人出租，往后每年都要算两边的账。');
      };
      return story('transfer',dest[1]+'那边等你回话','新工作月薪高 '+cash((salary-l.income)/12)+'。'+p.name+'问你：“咱们都走了，这房子怎么办？客厅那窗帘我上周才改好。”新单位附近的两居月租约 '+cash(rent)+'。',[
        ...(net+l.savings>=0&&(!home.unlock||home.unlock<=l.year)?[opt('卖掉这套，一起搬家','结清房贷后'+(net<0?'补款 ':'到账 ')+cash(Math.abs(net)),()=>move(true))]:[]),
        opt('原来的房子出租，一家人过去租房','年收入 '+cash(salary)+'，旧房贷款照还',()=>move(false)),
        opt('我先过去两年，每月回来一趟','两年里每年多挣 '+cash(salary-l.income)+'，租房和路费约 '+cash(rent*12+P.cost(l,4200))+'',()=>{
          l.flags.awayJob={until:l.age+2,city:dest[1],net:salary-l.income-rent*12-P.cost(l,4200)};
          return '行李只带了两季。'+p.name+'在箱盖里塞了本小挂历，回家的周末都圈好了。';
        }),
        opt('推掉这份工作','留在现在的城市，心情 +3',()=>{l.stats.happy+=3;return '周日早上，两人搭着凳子把窗帘挂好了。';})]);
    }
    if(w&&p&&l.age-w.since>1&&l.age<60&&!w.offUntil){
      if(child&&l.job&&l.year>=1995&&!l.done.wealth_pickup&&chance(403,.16)){
        const fee=P.cost(l,6500);
        const raise=()=>{p.income=Math.round(p.income*1.32);w.next=l.age+4;};
        return story('pickup','周三谁去接孩子','新岗位每个月要出几趟差。'+p.name+'拿着排班表，指给你看：“周三我肯定赶不回来。你能早点走，去接一下'+child.name+'吗？”',[
          opt('我去接，周三我跟组里换个班','伴侣涨薪 32%，你两年内少拿一成工资',()=>{raise();l.flags.weekdayCare=l.age+2;return '头一回去接，孩子在队伍里使劲踮脚。看见你，扭过头去跟同桌说：“我就说今天换人吧。”';}),
          ...(l.savings>=fee?[opt('找人接送，先把这学年的钱交了','花 '+cash(fee)+'，伴侣涨薪 32%',()=>{raise();adjust(l,-fee);return '你们跟着去认路。走到第二个路口，孩子拉住你：“这边近，跟我走。”';})]:[]),
          opt('这回先不换岗，等孩子大一点','工资照旧，心情 −2',()=>{l.stats.happy-=2;return p.name+'把排班表叠好：“下次要是还招人，咱俩早点商量。”';})]);
      }
      const fee=P.cost(l,18000);
      if(l.year>1985&&l.savings>=fee&&!l.done.wealth_shop&&chance(404,.035)){
        return story('shop','铺子只留到周五',p.name+'看了几个月的那间铺子终于空出来了。晚上吃完饭，桌上摆满了进货单。',[
          opt('拿钱试一回','投入 '+cash(fee)+'，明年可能增收，也可能停工一年',()=>{adjust(l,-fee);w.venture=l.age+1;return '第二天你们去签了租约。交过押金，手里多了一串钥匙。';}),
          opt('先别租，周末去摆摊','社交 +4',()=>{l.stats.social+=4;return '摊位旁边卖袜子的大姐帮忙找了块木板。收摊时，你们分给她两袋水果。';})]);
      }
      const aid=P.cost(l,12000);
      if(l.year>=1995&&l.age>=34&&l.savings>=aid&&!l.done.wealth_help&&chance(405,.06)){
        return story('help','饭吃到一半，电话响了',p.name+'回来坐下，筷子没拿起来。“我妈还得住几天院。家里凑了一圈，还差 '+cash(aid)+'。咱们能先垫上吗？”',[
          opt('我去取钱。明早咱俩一起去医院','拿出 '+cash(aid)+'，社交 +4',()=>{adjust(l,-aid);w.help+=aid;l.stats.social+=4;return '第二天一早，你去交费，'+p.name+'在病房里给妈妈梳头。你回来时，两人还在争刘海要不要剪。';}),
          opt('先出一半，再一起想办法','拿出 '+cash(aid/2)+'，心情 −2',()=>{const part=Math.round(aid/2);adjust(l,-part);w.help+=part;l.stats.happy-=2;return '两个人挨着坐在床沿，翻着通讯录，一个一个地问。';})]);
      }
    }
    if(l.age>=35&&l.flags.passedHouse&&!l.done.wealth_peer&&l.year>l.flags.passedHouse.year+4&&chance(406,.08)){
      const old=l.flags.passedHouse;
      return story('peer','这张户型图你见过','朋友请你去新家吃饭。'+old.year+' 年你也看过这里的两居，当时报价 '+cash(old.price)+'。朋友说首付还差一截，最后是家里凑的。',[
        opt('请他帮忙留意房源','社交 +4',()=>{l.stats.social+=4;return '临走他送你到楼下，指着西边那排楼，说那边下午晒得厉害。';}),
        opt('问问他搬来住得怎么样','心情 +3',()=>{l.stats.happy+=3;return '你们绕小区走了一圈。说得最多的是哪家早点铺子好吃。';})]);
    }
    return null;
  };
})(typeof window!=='undefined'?window:globalThis);
