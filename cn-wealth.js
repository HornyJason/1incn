/* Historical prices in yuan of the year. All curves are game estimates, see ECONOMY.md. */
(function(G){
  'use strict';
  const round=Math.round,cap=(x,a,b)=>Math.max(a,Math.min(x,b));
  const draw=(l,n)=>G.CNQueer.draw(l.seed,n);
  const money=n=>G.CNEngine.money(round(n));
  const table=[
    // year, earnings, daily costs, rent, ordinary housing, rural earnings ratio
    [1949,.0055,.009,.001,.018,.52],[1956,.008,.012,.0016,.02,.56],
    [1961,.007,.016,.002,.022,.48],[1965,.008,.013,.002,.024,.55],
    [1978,.009,.014,.0024,.027,.57],[1985,.016,.021,.004,.038,.70],
    [1989,.025,.035,.007,.055,.69],[1993,.046,.064,.022,.088,.72],
    [1995,.074,.106,.046,.118,.76],[1998,.099,.145,.085,.148,.79],
    [2003,.161,.217,.165,.208,.81],[2005,.21,.266,.234,.264,.84],
    [2008,.32,.385,.363,.39,.87],[2010,.41,.47,.46,.53,.89],
    [2013,.53,.59,.60,.66,.93],[2015,.63,.68,.72,.72,.95],
    [2018,.77,.82,.86,.95,.98],[2020,.855,.915,.92,1.07,1],
    [2021,.89,.94,.96,1.13,1],[2022,.914,.96,.94,1.105,1],
    [2023,.95,.977,.97,1.08,1],[2024,.978,.988,.99,1.045,1],
    [2025,1,1,1,1,1],[2026,1,1,1,.98,1]
  ];
  function interpolate(y,rows,k=1){
    const i=rows.findIndex(r=>r[0]>=y);
    if(i<0)return rows.at(-1)[k];
    if(!i)return rows[0][k];
    const a=rows[i-1],b=rows[i];
    return a[k]+(b[k]-a[k])*(y-a[0])/(b[0]-a[0]);
  }
  function index(year,rural){
    const y=year||2026,r=k=>interpolate(y,table,k);
    return {wage:r(1)*(rural?r(5):1),daily:r(2),rent:r(3),housing:r(4)};
  }
  const cost=(l,n)=>round(n*index(l.year,false).daily);
  // Price of a modest two-bedroom apartment, in ten thousands of yuan.
  const dates=[1998,2003,2008,2011,2014,2016,2018,2021,2023,2025,2026];
  const cities={
    北京:[30,39,86,161,238,342,367,409,401,354,345],
    上海:[26,38,79,137,202,299,327,424,408,366,360],
    深圳:[34,42,94,132,181,344,390,510,430,355,342],
    广州:[30,33,66,98,129,155,215,256,229,195,192],
    杭州:[19,30,70,109,116,143,184,231,220,197,194],
    成都:[12,18,37,57,63,69,97,123,131,122,121],
    长沙:[10,15,29,43,47,49,71,85,87,79,78],
    鹤岗:[5,7,11,14,13,11,9,8,7,6,6]
  };
  function home(l,year){
    const urban=!l.town&&!l.countySeat&&!l.rural;
    const points=urban&&cities[l.city];
    const code=Array.from(l.city||'').reduce((v,c)=>(v*31+c.charCodeAt(0))>>>0,1);
    const cycle=year<=2026?1:Math.exp((year-2026)*((code%15-5)/1000+(urban?.003:-.004))+.074*(Math.sin((year-2026)/3+code)-Math.sin(code)));
    const future=G.CNLiving?.district(l,year)?.price||1;
    if(points)return interpolate(year,dates.map((d,i)=>[d,points[i]]))*10000*cycle*future;
    const local=urban?1+((code%35)-17)/100:1;
    const wave=.035*(Math.sin(year*.6+code)-Math.sin(2025*.6+code));
    return index(year).housing*local*(1+wave)*cycle*future;
  }
  function housePrice(l,base){
    const value=home(l,l.year||2026);
    return round((value>100?value:base*value)/100)*100;
  }
  function loanTerms(l){
    const y=l.year,second=l.properties?.length>0;
    const rate=interpolate(y,[[1998,.075],[2003,.05],[2007,.078],[2009,.048],[2011,.071],[2015,.05],[2021,.055],[2023,.042],[2025,.032],[2026,.031]]);
    return {rate:Math.round((rate+(second?.006:0))*10000)/10000,down:second?(y<2024?.45:.25):y<2008?.25:y<2010?.2:y<2023?.3:y<2025?.2:.15};
  }
  const models=[
    ['used','二手代步车',1990,[78000,56000,38000,35000,40000,36000],.19],
    ['compact','经济型新车',1990,[168000,122000,68000,79000,90000,79800],.14],
    ['family','家庭用车',1990,[245000,226000,178000,158000,160000,149000],.14],
    ['ev','纯电家用车',2014,[0,0,0,236000,137000,108000],.2],
    ['import','进口轿车',1990,[390000,386000,350000,330000,328000,316000],.16],
    ['bike','自行车',1949,[165,220,320,580,780,830],.1],
    ['moto','摩托车',1980,[4600,8800,6200,7900,9900,10800],.13]
  ];
  const light=c=>['bike','moto'].includes(c?.id);
  const auto=l=>!!l.car&&!light(l.car)||!!l.spouse?.maritalCar;
  function cars(l){
    const y=l.year;
    return models.filter(row=>row[2]<=y).map(([id,name,start,series,loss])=>{
      const price=interpolate(y,[1990,1998,2005,2014,2021,2026].map((d,i)=>[d,series[i]]));
      const factor=y<1990?(.72+.28*cap((y-start)/(1990-start),0,1)):y>2026?1+.022*Math.sin((y-2026)/3):1;
      return {id,name,price:round(price*factor),loss};
    });
  }
  function running(l,c){
    const age=Math.max(0,l.year-(c.purchaseYear||l.year)),bike=c.id==='bike',moto=c.id==='moto';
    const city=['北京','上海','深圳','广州','杭州'].includes(l.city);
    const park=l.rural?0:l.town||l.countySeat?480:city?5400:1800;
    const factor=interpolate(l.year,[[1980,.04],[1990,.15],[2000,.34],[2008,.62],[2014,.86],[2020,.78],[2022,1.11],[2025,1],[2026,.97]]);
    const parts={energy:bike?0:round((moto?850:c.id==='ev'?1300:5600)*factor),parking:light(c)?0:cost(l,park),
      insurance:bike?0:moto?cost(l,240):round((c.price||c.purchasePrice)*.014+cost(l,950)),
      maintenance:cost(l,(bike?65:moto?370:1100)*(1+Math.min(age,15)*.09))};
    return {...parts,total:Object.values(parts).reduce((a,b)=>a+b,0)};
  }
  function installment(price){
    const down=round(price*.35),balance=price-down;
    return {down,balance,yearsLeft:3,annualPayment:Math.ceil(balance*1.09/3)};
  }
  function driveYear(l,log){
    const c=l.car;
    if(!c)return 0;
    const parts=running(l,c);
    c.expenses=parts;
    const q=c.credit;
    if(q?.balance){
      const principal=Math.ceil(q.balance/q.yearsLeft);
      parts.payment=q.annualPayment;q.balance-=principal;q.yearsLeft--;
      if(!q.balance)log?.(l,'money','车贷最后一笔扣完了。下个月起，工资卡里能多留 '+money(parts.payment/12)+'。','good');
    }
    const accident=!light(c)&&draw(l,87012+l.age)<.025;
    if(accident){
      parts.repair=cost(l,1800);log?.(l,'money','倒车时蹭到了柱子。保险赔过一部分，自己还得掏 '+money(parts.repair)+'。');
    }
    c.value=Math.max(round(c.purchasePrice*.04),round(c.value*(1-(c.loss||.15))));
    return parts.total+(parts.payment||0)+(parts.repair||0);
  }
  G.CNPrices={index,cost,home,housePrice,loanTerms,cars,light,auto,running,installment,driveYear};


  const modes={joint:'共同管理',split:'各管各的',fund:'家庭公共账户',managed:'伴侣管理'};
  const reserve=l=>(l.wallet?.other||0)+(l.wallet?.fund||0);
  function credit(l,amount,key){
    l.savings+=amount;
    const f=l.finances;
    if(f?.year===l.year){
      f[key]=(f[key]||0)+amount;
      f.balance+=amount;
    }
  }
  function join(l,log,fresh=false){
    if(!l.spouse||l.wallet)return;
    const p=l.spouse,roll=n=>draw(l,47110+l.age*47+n);
    const profile=G.CNEconomy.profile(l);
    const salary=Math.max(0,p.income??profile.wage);
    const experience=cap(l.age+(p.ageDiff||0)-21,0,15);
    const start=fresh?round(p.savings??(salary*experience*(.035+roll(1)*.14))):0;
    const debt=fresh?round(p.debt??(roll(2)<.18?salary*.23:0)):0;
    const before=Math.max(0,l.savings);
    const roles=l.rural?(l.year<1980?['生产队社员','记工员','乡村教师']:['种植户','乡村教师','农资店店员','养殖户']):
      l.year<1990?['供销社售货员','车间工人','小学教师','会计']:['商店售货员','车间工人','小学教师','会计','个体户'];
    const work=p.job?.title||roles[Math.floor(roll(3)*roles.length)];
    l.wallet={mode:'joint',since:l.age,other:0,fund:0,share:start,base:before+start,ownStart:before,otherStart:start,
      otherDebt:debt,work,education:p.education||(salary>profile.wage?'本科':l.year<1990?'初中':'高中'),
      habit:roll(4)<.3?'节省':roll(4)>.8?'爱花钱':'量入为出',monthly:Math.max(1,round(Math.min(salary,l.income||salary)/36)),
      properties:l.properties.map(v=>v.id),ownCar:l.car?.purchaseYear||0,transfers:[],help:0};
    if(fresh){
      credit(l,start,'joinedCash');
      log(l,'family',p.name+(l.year<1995?'把存折摊在桌上：“你那儿还有多少？我记一块儿。”':'把账算了两遍：“往后家里的钱就放一块儿吧。”')+
        (l.savings<0?'两人合起来还差 '+money(-l.savings):'你们手里一共有 '+money(l.savings))+'。'+
        (debt?'还有 '+money(debt)+' 借款，商量好每年还一点。':'')+'想分开记账，可以去「资金」里改。');
    }
  }
  function splitShare(l){
    const w=l.wallet,all=l.savings+reserve(l);
    return cap(w.share+round((all-w.base)/2),0,Math.max(0,all));
  }
  function record(l,label){
    const w=l.wallet;
    w.transfers.push({age:l.age,label,available:l.savings,other:w.other,fund:w.fund});
    if(w.transfers.length>16)w.transfers.shift();
  }
  function change(l,args,log){
    const w=l.wallet,id=args?.id;
    if(!w||!l.spouse||!Object.hasOwn(modes,id)||!l.alive)return {ok:false,message:'目前没有共同账本。'};
    const amount=args.monthly??w.monthly;
    if(!Number.isInteger(amount)||amount<1||amount>1e8)return {ok:false,message:'请重新选择每月的金额。'};
    if(w.mode===id&&amount===w.monthly)return {ok:false,message:'已经在按这个约定记账。'};
    const total=l.savings+reserve(l),other=['joint','managed'].includes(w.mode)?splitShare(l):w.other+Math.floor(w.fund/2);
    const before=l.savings;
    const fund=id==='managed'?Math.max(0,total-amount):id==='fund'&&w.mode==='fund'?w.fund:0;
    if(!['joint','managed'].includes(w.mode)||!['joint','managed'].includes(id)){
      w.share=other;w.base=total;
    }
    w.other=id==='joint'||id==='managed'?0:Math.max(0,other-Math.floor(fund/2));
    w.fund=fund;w.mode=id;w.monthly=amount;
    credit(l,total-reserve(l)-before,'internalTransfer');
    record(l,modes[id]);
    const text=id==='joint'?'你们把钱重新放到一起。':id==='split'?'各自的工资各自收着，家用按两个人的到手收入分摊。':
      id==='fund'?'说好每人每月往家里放 '+money(amount)+'，不够再按收入分摊。':
      '账交给'+l.spouse.name+'管。你每个月留 '+money(amount)+' 自己花。';
    log(l,'money',text+' 现在手上能用 '+money(l.savings)+'。');
    return {ok:true,message:text};
  }
  function leave(l,death,log){
    const w=l.wallet;if(!w)return;
    const total=l.savings+reserve(l);
    const share=['joint','managed'].includes(w.mode)?splitShare(l):w.other+Math.floor(w.fund/2);
    const equity=l.properties.filter(p=>!w.properties.includes(p.id)).reduce((n,p)=>n+Math.max(0,p.value-(p.loan?.balance||0)),0);
    const car=l.car&&l.car.purchaseYear!==(w.ownCar||0)&&l.car.purchaseYear>=l.born.y+w.since?Math.max(0,l.car.value-(l.car.credit?.balance||0)):0;
    const buyout=round((equity+car)/2);
    const pool=total+equity+car;
    const claim=death?0:cap(['joint','managed'].includes(w.mode)?w.share+round((pool-w.base)/2):share+buyout,0,Math.max(0,pool));
    const payout=Math.min(Math.max(0,total),claim);
    const due=claim-payout;
    if(due)l.divisionDue=(l.divisionDue||0)+due;
    credit(l,total-payout-l.savings,'internalTransfer');
    if(death&&w.otherDebt){
      const paid=Math.min(Math.max(0,total),share,w.otherDebt);
      if(paid){
        l.savings-=paid;
        const f=l.finances;
        if(f?.year===l.year){f.expense+=paid;f.balance-=paid;f.partnerDebt=(f.partnerDebt||0)+paid;}
        log(l,'money','从留下的钱里还了 '+money(paid)+' 借款。');
      }
    }
    l.lastWallet={age:l.age,death,payout,due,otherStart:w.otherStart,ownStart:w.ownStart};
    delete l.wallet;
    G.CNAssets.sync(l);
    if(!death)log(l,'money','两人对过账，'+l.spouse.name+'带走 '+money(payout)+'。'+(buyout?'共同购置的房车归你，扣掉贷款后，一半折价为 '+money(buyout)+'。':'')+(due?'还有 '+money(due)+' 没付清，往后分年付。':'')+'你手里还剩 '+money(l.savings)+'。');
    else if(total>0)log(l,'money','你把家里的账重新理了一遍，手头还有 '+money(l.savings)+'。');
  }
  const spouseNet=l=>!l.spouse||l.wallet?.offUntil>l.age?0:round((l.spouse.income||0)*((l.spouse.ageDiff||0)+l.age<62?.84:.5)*(G.CNRaising?.wage(l,'spouse')??1));
  function partnerYear(l,log){
    if(!l.spouse)return 0;
    join(l,log);
    const w=l.wallet,p=l.spouse;
    if(w.last===l.age)return spouseNet(l);
    w.last=l.age;
    p.income=G.CNFamily.spouseIncome(l);
    const age=l.age+(p.ageDiff||0),chance=draw(l,892413+l.age);
    if(w.offUntil&&w.offUntil<=l.age){
      log(l,'work',p.name+'回去上班了。早上两人又得抢着用洗手间。');
      delete w.offUntil;
    }else if(age<58&&l.age>w.since+1&&!w.offUntil&&l.age>=(w.next||0)){
      if(w.business&&chance<.23){
        const good=chance>.08;
        p.income=round(p.income*(good?1.26:.74));w.next=l.age+2;
        log(l,'work',p.name+(good?'接了几笔长期订单':'店里的客人少了不少')+'，今年分到 '+money(p.income)+'。');
      }else if(!w.business&&chance<.025&&l.year>=1995){
        w.offUntil=l.age+1;w.next=l.age+6;
        log(l,'work',p.name+'下班回来，手里提着杯子和拖鞋。单位裁了人，今年家里少了一份工资。','bad');
      }else if(chance<.055&&l.year>=1995&&age>=26&&!w.business){
        const role=l.rural?'农产品收购点':l.town?'早餐店':'小吃店';
        w.business=true;w.work=role+'老板';w.next=l.age+4;
        p.income=round(Math.max(p.income*1.24,G.CNEconomy.profile(l).wage*1.18));
        log(l,'work',p.name+'跟朋友合开了家'+role+'，年底分到 '+money(p.income)+'。');
      }else if(chance<.16){
        const move=chance<.09&&l.year>=1990&&!w.business;
        if(move)w.work=chance<.07?'门店店长':'采购员';
        p.income=round(p.income*(move?1.23:1.32));w.next=l.age+5;
        log(l,'work',p.name+(move?'换了份工作，去做'+w.work:'升了职')+'，现在一个月能挣 '+money(p.income/12)+'。','good');
      }
    }
    if(age>=42&&age<65&&l.year>=1998&&!w.legacy&&draw(l,124789+l.age)<.012){
      w.legacy=round(p.income*(.8+draw(l,871)*2));
      log(l,'family',p.name+'从老家回来，带回一张银行回单。家里的老屋卖了，分到 '+money(w.legacy)+'。');
      w.legacyAt=l.age;
    }
    return spouseNet(l);
  }
  function familyCosts(l,pay){
    const w=l.wallet;
    if(!w)return {personal:0,repay:0,legacy:0};
    const repay=Math.min(w.otherDebt,Math.max(0,round(pay*.12)));
    w.otherDebt-=repay;
    return {personal:round(pay*({节省:.025,爱花钱:.14,量入为出:.065}[w.habit]||0)),repay,legacy:w.legacyAt===l.age?w.legacy:0};
  }
  // Allocate actual household costs after mortgage and school payments, once per year.
  function settle(l,f){
    const w=l.wallet;
    if(!w)return;
    const before=reserve(l),them=f.spousePay+f.partnerLegacy-f.partnerSpending-f.partnerDebt;
    const ratio=f.spousePay/Math.max(1,f.pay+f.spousePay);
    const bills=Math.max(0,f.expense-f.partnerDebt-f.partnerSpending-f.studentPay-f.tuition);
    // Keep the opening shares across years. A house purchase can temporarily
    // reduce cash to zero without erasing either partner's initial contribution.
    if(w.mode==='managed'){
      w.fund=Math.max(0,w.fund+f.pay+them-bills-12*w.monthly);
      w.fund=Math.min(w.fund,Math.max(0,l.savings+before));
    }else if(w.mode!=='joint'){
      const mine=w.mode==='fund'?Math.min(f.pay,w.monthly*12):0;
      const theirs=w.mode==='fund'?Math.min(Math.max(0,them),w.monthly*12):0;
      const available=w.fund+mine+theirs;
      w.fund=Math.max(0,available-bills);
      w.other=Math.max(0,w.other+them-theirs-round(Math.max(0,bills-available)*ratio));
      f.publicIn=mine+theirs;
    }
    f.reserveChange=reserve(l)-before;
    l.savings-=f.reserveChange;f.balance-=f.reserveChange;
    f.familyBalance=f.balance+f.reserveChange;
  }
  function valid(l){
    const w=l.wallet,positive=n=>Number.isSafeInteger(n)&&n>=0&&n<=1e12;
    if(l.car?.credit){
      const q=l.car.credit;
      if(!positive(q.balance)||!positive(q.annualPayment)||!positive(q.yearsLeft)||q.yearsLeft>3||!!q.balance!==!!q.yearsLeft)return false;
    }
    if(l.car?.loss!=null&&!(typeof l.car.loss==='number'&&l.car.loss>=0&&l.car.loss<=1))return false;
    if(l.properties?.some(h=>h&&(
      h.due!=null&&(!positive(h.due)||h.use!=='vacant')||
      h.unlock!=null&&!positive(h.unlock)||h.occupiedSince!=null&&!positive(h.occupiedSince))))return false;
    if(!w)return true;
    return !!l.spouse&&positive(w.since)&&w.since<=l.age&&w.monthly>0&&Object.hasOwn(modes,w.mode)&&[w.other,w.fund,w.share,w.ownStart,w.otherStart,w.otherDebt,w.monthly,w.help].every(positive)&&
      Number.isSafeInteger(w.base)&&typeof w.work==='string'&&typeof w.education==='string'&&typeof w.habit==='string'&&
      ['offUntil','venture','next','legacyAt','legacy','last'].every(k=>w[k]==null||positive(w[k]))&&
      Array.isArray(w.properties)&&w.properties.every(id=>typeof id==='string')&&Array.isArray(w.transfers)&&w.transfers.length<=16&&w.transfers.every(t=>t&&typeof t.label==='string'&&Number.isInteger(t.age));
  }
  G.CNWealth={modes,join,change,leave,reserve,partnerYear,spouseNet,familyCosts,settle,valid};
})(typeof window!=='undefined'?window:globalThis);
