/* 房产与车辆：游戏经济，不对应真实报价。现金、借款和资产市值分别记账。 */
(function(G){
  const cap=(v,a,b)=>Math.max(a,Math.min(b,v)), money=n=>G.CNEngine.money(n);
  const homes={small:{name:'普通两居',factor:1,rooms:2},family:{name:'改善型三居',factor:1.55,rooms:3},flat:{name:'大平层',factor:2.6,rooms:4},villa:{name:'别墅',factor:4.5,rooms:5}};
  const homeRooms=p=>homes[p.size]?.rooms||Object.values(homes).find(h=>h.name===p.name)?.rooms||(/三居/.test(p.name)?3:2);
  const cars=l=>G.CNPrices.cars(l);
  function sync(l){
    // 旧记录里同市城乡搬家可能留下一套仍标作自住的原住房。
    for(const p of l.properties){
      if(p.use==='self'&&!G.CNEconomy.sameLocation(l,p))p.use='vacant';
    }
    const home=l.properties.find(p=>p.use==='self');
    l.house=home||null;l.mortgage=home?.loan||l.legacyMortgage||null;
    l.debt=Math.round((l.divisionDue||0)+(l.car?.credit?.balance||0)+(l.wallet?.otherDebt||0)+(l.studentDebt||0)+l.properties.reduce((s,p)=>s+(p.loan?.balance||0),0)+(l.legacyMortgage?.balance||0)+(l.housingShortfall||0));
  }
  function normalize(l){
    if(!Array.isArray(l.properties)){
      l.properties=[];
      if(l.house)l.properties.push({...l.house,id:'home-legacy',...G.CNEconomy.address(l),purchasePrice:l.house.value,purchaseYear:l.year,use:'self',loan:l.mortgage||null});
      else if(l.mortgage?.balance>0)l.legacyMortgage=l.mortgage;
    }
    l.assetSerial=l.assetSerial||l.properties.length;l.assetHistory=l.assetHistory||[];l.car=l.car||null;
    sync(l);return l;
  }
  const exact=n=>Math.round(n).toLocaleString('zh-CN')+' 元';
  const annuity=(rate,years)=>rate/(1-Math.pow(1+rate,-years));
  function quote(l,size='small',mode='loan',area=''){
    const price=Math.round(G.CNLocal.cityProfile(l).homePrice*(G.CNLiving?.areas[area]?.factor||homes[size]?.factor||1));
    const terms=G.CNPrices.loanTerms(l),rate=terms.rate;
    const years=Math.min(25,80-l.age),down=mode==='cash'?price:Math.round(price*terms.down),balance=price-down;
    const annualPayment=balance&&years>0?Math.round(balance*annuity(rate,years)):0;
    return {price,down,fees:Math.round(price*.02),balance,rate,years,annualPayment,rooms:homes[size]?.rooms||2};
  }
  function monthlyMortgageRoom(l,use='self',rooms=Infinity){
    const shared=l.wallet?.mode==='joint',partner=shared?G.CNWealth.spouseNet(l):0;
    const pay=G.CNEconomy.takeHome(l)+partner;
    const p=G.CNEconomy.profile(l),f=l.finances?.year===l.year?l.finances:{};
    const housing=G.CNHousehold.housing(l);
    const monthlyRent=use==='rent'?housing.monthly:housing.guests&&rooms<housing.rooms?G.CNHousehold.rentalPrice(l,housing.rooms):0;
    const needs=(p.food*(l.spouse?1.6:1)+monthlyRent)*12+(shared?(f.partnerSpending??partner*.065)+(f.partnerDebt||0):0)+
      G.CNFamily.childExpenses(l)+(G.CNRaising?.careExpense(l)??f.childcare??0)+
      (G.CNParentCare?.annualCost(l)??f.care??0)+(l.car?G.CNPrices.running(l,l.car).total+(l.car.credit?.balance?l.car.credit.annualPayment:0):0);
    const otherLoans=l.properties.reduce((sum,property)=>sum+(property.loan?.balance?property.loan.annualPayment:0),0)+
      (l.legacyMortgage?.balance?l.legacyMortgage.annualPayment:0)+Math.min(l.housingShortfall||0,Math.round(pay*.12));
    return Math.max(0,Math.floor((pay-needs-otherLoans)/12));
  }
  const canFinance=(l,q,use)=>q.years>=5&&Math.ceil(q.annualPayment/12)<=monthlyMortgageRoom(l,use,q.rooms);
  // 买房页和成交复用同一份报价。自动剧情仍按 canFinance 筛选。
  function purchasePlan(l,{size,area,mode,use,fitBudget=false}){
    const q=quote(l,size,mode,area),loan=mode==='loan';
    const room=loan?monthlyMortgageRoom(l,use,q.rooms):0;
    let reason='';
    if(!l.alive||l.age<18)reason='成年后可以购买';
    else if(l.properties.length>=5)reason='已持有 5 套，先卖出一套';
    else if(loan&&q.years<5)reason='贷款年限不足 5 年，只能全款买房';
    else if(fitBudget){
      const factor=annuity(q.rate,q.years);
      const principal=Math.floor(room*12/factor);
      if(!loan||principal<1||principal>=q.balance)reason='这份首付方案已失效，请重新选房';
      else{
        q.balance=principal;q.down=q.price-principal;
        q.annualPayment=Math.round(principal*factor);
      }
    }
    const cost=q.down+q.fees,monthly=Math.ceil(q.annualPayment/12);
    const missing=Math.ceil(cost-l.savings);
    if(!reason&&missing>0)reason='可用存款还差 '+exact(missing);
    const gap=Math.max(0,monthly-room);
    const warning=gap?'月供比每月可用预算多 '+exact(gap)+'，要用存款补。还不上时，系统会卖房还贷。':'';
    return {q,cost,monthly,room,gap,reason,warning};
  }
  function canOfferHousing(l){
    if(G.CNEras?.access(l).housing===false)return false;
    if(l.age<(G.CNLiving?(l.spouse||l.kids.length?25:29+l.seed%10):42)||l.age>=65||l.retired||l.income<=0||l.house||G.CNFamily.spouseHome(l)||l.properties.length>=5)return false;
    const q=quote(l);
    return l.savings>=q.down+q.fees&&canFinance(l,q,'self');
  }
  function options(l){
    normalize(l);
    const access=G.CNEras?.access(l);
    const houses=access?.housing===false?[]:Object.keys(homes).map(size=>({size,name:homes[size].name,cash:quote(l,size,'cash'),loan:quote(l,size,'loan')}));
    return {houses,cars:cars(l)};
  }
  function record(l,kind,text,delta,log){
    l.assetHistory.push({age:l.age,year:l.year,kind,text,delta});l.savings=Math.round(l.savings+delta);
    if(l.finances?.year===l.year){const f=l.finances;if(delta<0){f.assetOut=(f.assetOut||0)-delta;f.expense-=delta;}else f.assetIn=(f.assetIn||0)+delta;f.balance+=delta;}
    log(l,'money',text,'neutral','房价涨跌、租金、折旧、手续费和借款均为游戏参数。');sync(l);
  }
  function transact(l,action,args={},log){
    normalize(l);if(!l.alive||l.age<18)return {ok:false,message:'成年后可以管理自己的资产。'};
    const fail=message=>({ok:false,message});
    if(action==='buyHome'){
      if(G.CNEras?.access(l).housing===false)return fail('当地还没有面向个人的商品房可选。');
      if(!Object.hasOwn(homes,args.size)||!['cash','loan'].includes(args.mode)||!['self','rent'].includes(args.use))return fail('请选择有效的购房方案。');
      if(args.area&&(!G.CNLiving?.offers(l).includes(args.area)||G.CNLiving.areas[args.area].size!==args.size||args.use!=='self'))return fail('这个地段没有这样的房源。');
      const {q,reason,gap,warning}=purchasePlan(l,args);
      if(reason)return fail(reason+'。');
      if(gap&&args.acceptRisk!==true)return fail(warning+'请在购房页确认后再买。');
      if(args.use==='self')l.properties.filter(p=>p.use==='self').forEach(p=>p.use='vacant');
      const p={size:args.size,area:args.area||'',remote:args.area?args.area==='outer':!l.rural&&!l.town&&args.size==='small'&&G.CNQueer.draw(l.seed,l.year+55217)<.26,id:'home-'+(++l.assetSerial),name:args.area?G.CNLiving.areas[args.area].name:homes[args.size].name,value:q.price,purchasePrice:q.price,purchaseYear:l.year,...G.CNEconomy.address(l),use:args.use,loan:q.balance?{balance:q.balance,rate:q.rate,yearsLeft:q.years,annualPayment:q.annualPayment,...(args.installments===true?{installments:true}:{})}:null};
      l.properties.push(p);l.done.housing=true;if(args.use==='self'){l.flags.livesWithParents=false;delete l.flags.livingWithChild;}
      record(l,'buyHome',`你在${G.CNEconomy.locationName(l)}买下一套${p.name}，用作${args.use==='self'?'自住':'出租'}。支付${money(q.down)}房款和${money(q.fees)}手续费${q.balance?'，剩余房款分期偿还':''}。`,-q.down-q.fees,log);
    }else if(action==='payMortgage'){
      const p=l.properties.find(p=>p.id===args.id),amount=p?.loan?.balance;
      if(!amount)return fail('这套房没有待还的贷款。');
      if(l.savings<amount)return fail('还清这笔房贷还差 '+exact(amount-l.savings)+'。');
      repay(l,[p.loan],0,0,log,'你提前还清了'+p.name+'的房贷，共付 '+exact(amount)+'。');
    }else if(action==='sellHome'){
      const p=l.properties.find(p=>p.id===args.id);if(!p)return fail('这套房产已经不在名下。');
      if(p.due||p.restricted||p.unlock>l.year)return fail('尚未交房或不符合转售条件。');
      const fee=Math.round(p.value*.02),net=Math.round(p.value-fee-(p.loan?.balance||0));
      if(net+l.savings<0)return fail('卖房款不足以结清借款，当前存款也无法补足差额。');
      l.properties=l.properties.filter(x=>x!==p);if(p.use==='self')l.flags.livesWithParents=false;
      record(l,'sellHome',`你卖出了${G.CNEconomy.locationName(p)}的${p.name}，成交${money(p.value)}；扣除手续费与剩余借款后${net>=0?'到账':'补付'}${money(Math.abs(net))}。`,net,log);
    }else if(action==='useHome'){
      const p=l.properties.find(p=>p.id===args.id);if(!p||!['self','rent','vacant'].includes(args.use))return fail('无法更改这套房产的用途。');
      if(p.due||p.restricted&&args.use==='rent')return fail('目前不能这样使用这套房。');
      if(p.use===args.use)return fail('这套房产已经是该用途。');
      if(args.use==='self'){
        delete l.flags.livingWithChild;
        l.properties.filter(x=>x.use==='self').forEach(x=>x.use='vacant');
        if(!G.CNEconomy.sameLocation(l,p)){
          if(p.countySeat||l.countySeat||p.town||l.town)G.CNCareer.relocate(l,p.pref,p.city,!!p.rural,p.countySeat,p.town);
          else {l.pref=p.pref;l.city=p.city;l.rural=!!p.rural;l.trail.push({age:l.age,pref:p.pref,city:p.city,rural:!!p.rural});}
        }
        l.flags.livesWithParents=false;
      }else if(p.use==='self')l.flags.livesWithParents=false;
      if(args.use==='self')p.occupiedSince=l.year;
      p.use=args.use;record(l,'useHome',`你将${G.CNEconomy.locationName(p)}的${p.name}改为${{self:'自住',rent:'出租',vacant:'空置'}[args.use]}${args.use==='rent'?'，租金将从下一年开始结算':''}。`,0,log);
    }else if(action==='buyCar'){

      if(l.car)return fail('已有一辆车，请先卖掉再更换。');const c=G.CNPrices.cars(l).find(c=>c.id===args.id);if(!c)return fail('请选择一辆车。');
      const q=args.mode==='loan'?G.CNPrices.installment(c.price):null;
      if(q&&(G.CNPrices.light(c)||l.year<1998||q.annualPayment+G.CNPrices.running(l,c).total>monthlyMortgageRoom(l,'rent')*12))return fail('眼下的收入负担不起这笔车贷。');
      const payment=q?.down??c.price;
      if(l.savings<payment)return fail('存款不足以支付车款。');
      l.car={...c,paint:['red','blue','silver','black','green'].includes(args.paint)?args.paint:'ivory',value:c.price,purchasePrice:c.price,purchaseYear:l.year,...(q?{credit:q}:{})};
      record(l,'buyCar',`你买了一辆${c.name}，${q?'先付':'花了'}${money(payment)}。${q?'余款分三年还。':''}`,-payment,log);
    }else if(action==='sellCar'){
      if(!l.car)return fail('目前没有可出售的车辆。');const c=l.car,net=c.value-(c.credit?.balance||0);
      if(net<0&&l.savings+net<0)return fail('卖车后还得补钱还贷。');
      l.car=null;record(l,'sellCar',`你卖掉了${c.name}，结清车款后${net>=0?'收到':'补了'}${money(Math.abs(net))}。`,net,log);
    }else return fail('未知的资产操作。');
    l.peak.savings=Math.max(l.peak.savings,l.savings);return {ok:true,message:'已经记入资产与人生记录。'};
  }
  function yearlyDue(loan){
    const interest=Math.round(loan.balance*loan.rate);
    const principal=loan.yearsLeft<=1?loan.balance:Math.min(loan.balance,Math.max(0,loan.annualPayment-interest));
    return {principal,interest,total:principal+interest};
  }
  const monthlyRent=(p,l)=>G.CNHousehold.rentalPrice(l?G.CNEconomy.atLocation(l,p):p,homeRooms(p));
  function year(l,log){
    normalize(l);let rentalIncome=0,propertyCost=0,valueChange=0;
    for(const p of l.properties){
      if(p.due)continue;
      const old=p.value;
      const local=G.CNEras?.homeChange(l,p)??1;
      p.value=Math.round(cap(old*cap(l.r.norm(1,.018),.94,1.06)*local,p.purchasePrice*.1,p.purchasePrice*80));
      valueChange+=p.value-old;
      propertyCost+=Math.round(p.value*.003);
      if(p.use==='rent'){
        rentalIncome+=Math.round(monthlyRent(p,l)*12*(l.r.chance(.12)?.5:.92));
      }
    }
    const carCost=G.CNPrices.driveYear(l,log);
    return {rentalIncome,propertyCost,carCost,valueChange};
  }
  function settleHousing(l,available,pay,log){
    let cash=Math.max(0,Math.floor(available)),principal=0,interest=0,assetIn=0;
    const previousShortfall=l.housingShortfall||0;
    const homes=[...l.properties].sort((a,b)=>Number(b.use==='self')-Number(a.use==='self'));
    for(const p of homes){
      const loan=p.loan;
      if(!loan?.balance)continue;
      const due=yearlyDue(loan);
      // 以年度现金流结算当年的月供。月供无法付齐时，卖房款先结手续费和房贷。
      if(cash<due.total){
        const installments=due.total?Math.floor(cash*12/due.total):12;
        const paidInterest=Math.floor(due.interest*installments/12),paidPrincipal=Math.floor(due.principal*installments/12);
        cash-=paidInterest+paidPrincipal;
        principal+=paidPrincipal;interest+=paidInterest;
        const net=Math.round(p.value*.98)-(loan.balance-paidPrincipal)-(due.interest-paidInterest);
        const payout=Math.max(0,net);
        if(net<0)l.housingShortfall=(l.housingShortfall||0)-net;
        cash+=payout;assetIn+=payout;
        l.properties=l.properties.filter(row=>row!==p);
        if(p.use==='self')l.flags.livesWithParents=false;
        const text=G.CNEconomy.locationName(p)+'的'+p.name+'没能付齐月供，按 '+money(p.value)+' 卖出。'+
          (net<0?'卖房款抵过房贷后，还差 '+money(-net)+' 的差额，之后用每年的结余归还。':
            '还清房贷、扣完手续费后到账 '+money(payout)+'。')+(p.use==='self'?'接下来先租房住。':'');
        l.assetHistory.push({age:l.age,year:l.year,kind:'forcedSale',text,delta:payout});
        log(l,'money',text,'bad');
        continue;
      }
      cash-=due.total;principal+=due.principal;interest+=due.interest;
      loan.balance-=due.principal;loan.yearsLeft=Math.max(0,loan.yearsLeft-1);
      if(!loan.balance)log(l,'money',G.CNEconomy.locationName(p)+'的'+p.name+'还清了最后一笔住房借款。','good');
    }
    const legacy=l.legacyMortgage;
    if(legacy?.balance){
      const due=yearlyDue(legacy),legacyInterest=Math.min(due.interest,cash);
      const legacyPrincipal=Math.min(due.principal,cash-legacyInterest);
      legacy.balance-=legacyPrincipal;
      if(cash>=due.total)legacy.yearsLeft=Math.max(0,legacy.yearsLeft-1);
      cash-=legacyPrincipal+legacyInterest;principal+=legacyPrincipal;interest+=legacyInterest;
    }
    const shortfallPay=Math.min(previousShortfall,cash,Math.max(0,Math.round(pay*.12)));
    if(shortfallPay)l.housingShortfall-=shortfallPay;
    sync(l);
    return {principal,interest,mortgagePay:principal+interest,assetIn,shortfallPay};
  }
  function totals(l){normalize(l);const propertyValue=l.properties.reduce((s,p)=>s+p.value,0),carValue=l.car?.value||0;return {propertyValue,carValue,debt:l.debt,investmentValue:G.CNFinance.value(l),netWorth:Math.round(l.savings+G.CNWealth.reserve(l)+propertyValue+carValue+G.CNFinance.value(l)-l.debt)};}
  function hasSpareRoom(l){
    const h=G.CNHousehold.housing(l);
    return h.capacity>h.rooms;
  }
  function mobilityDecision(l,{dec,opt}){
    if(!l.car||G.CNPrices.light(l.car)||!l.alive||l.retired||l.age<22||l.done.carDelivery)return null;
    const fee=G.CNPrices.cost(l,3600);
    const purchase=l.assetHistory.findLast(r=>r.kind==='buyCar');
    if(!purchase||l.age<purchase.age+2||G.CNQueer.draw(l.seed,0x43415244)>.72)return null;
    return [dec(l,'carDelivery',l.rural?'镇上有几筐货要送':'熟人缺个能开车送货的人',
      l.rural?'镇上的熟人周末要把三批货送出去，问能不能借你和车跑几趟。装卸有人帮，油钱得从工钱里扣。':'朋友手上有几箱门店物料，原先约的司机周末没空。对方把地址和工钱发过来，问你的后备箱能不能装下。',
      [opt('接下这几趟配送','扣掉油费，净到账 '+money(fee),()=>{
        l.savings+=fee;l.stats.health-=2;
        if(l.finances?.year===l.year){l.finances.sideJobs=(l.finances.sideJobs||0)+fee;l.finances.balance+=fee;}
        return '最后一趟送完，你在车里对了下收款。扣掉油费和停车费，剩下 '+money(fee)+'。';
      },2),opt('这周末不跑','保留休息时间',()=> '你说这几天已经排满了。车停到周一，周末按原计划过。')])];
  }
  function clearAffordableDebt(l,log){
    normalize(l);
    // 在看房页明确选择按揭的房子按期供款，旧存档和剧情贷款沿用原还款方式。
    const loans=[...l.properties.map(p=>p.loan),l.legacyMortgage].filter(q=>q?.balance&&!q.installments);
    return repay(l,loans,l.studentDebt||0,l.housingShortfall||0,log);
  }
  function repay(l,loans,student,shortfall,log,message){
    const housing=loans.reduce((n,q)=>n+q.balance,0),amount=student+shortfall+housing;
    if(!l.alive||l.age<18||amount<=0||l.savings<amount)return false;
    l.savings-=amount;
    if(student)l.studentDebt=0;
    if(shortfall)delete l.housingShortfall;
    for(const loan of loans){loan.balance=0;loan.annualPayment=0;loan.yearsLeft=0;}
    if(l.finances?.year===l.year){const f=l.finances;f.principal=(f.principal||0)+housing;f.mortgagePay=(f.mortgagePay||0)+housing;f.studentPay=(f.studentPay||0)+student;f.shortfallPay=(f.shortfallPay||0)+shortfall;f.earlyRepayment=(f.earlyRepayment||0)+amount;f.expense+=amount;f.balance-=amount;}
    const text=message||`你一次还清了 ${money(amount)}${student&&(housing||shortfall)?' 的教育与住房借款':student?' 的教育借款':' 的住房借款'}。`;
    l.assetHistory.push({age:l.age,year:l.year,kind:'repayDebt',text,delta:-amount});log(l,'money',text,'good');sync(l);return true;
  }
  G.CNAssets={normalize,sync,quote,purchasePlan,options,transact,year,settleHousing,canFinance,canOfferHousing,monthlyMortgageRoom,monthlyRent,totals,cars,hasSpareRoom,homeRooms,mobilityDecision,clearAffordableDebt};
})(typeof window!=='undefined'?window:globalThis);
