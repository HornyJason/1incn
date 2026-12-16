/* 相片只留拍下时能看见的东西。画面、回放和相册都不使用人生的随机数。 */
(function(G){
  const rooms={family:'家里',owned:'自己家',childHome:'孩子家',dorm:'宿舍',commute:'家里',frugal:'单间',shared:'合租房',rent:'出租屋',upsize:'租来的大房子',away:'外地',inside:'服刑中'};
  const student=s=>['elem','jhs','hs','high','voc','univ','grad','college'].includes(s);
  function frame(l){
    const separated=!!G.CNMissingChild?.separated(l),inside=!!G.CNCareerArcs?.confined(l);
    const housing=G.CNHousehold.housing(l),kind=inside?'inside':separated?'away':housing.kind;
    const house=kind==='owned'?l.house:null,car=l.car||(l.spouse?.maritalCar?{id:'compact',name:'家里的车'}:null);
    const residents=[],kids=[],parents=[],a=l.age,f=l.villageFamily,adult=a>=18;
    const visitor=(age,sex,name,role)=>residents.push([Math.max(0,age),sex||'F',name,role]);
    const mate=l.spouse||l.partner;
    if(l.spouse&&l.spouse.alive!==false)visitor(Math.max(18,a+(mate.ageDiff||0)),mate.sex||(l.sex==='M'?'F':'M'),mate.name,'mate');
    for(const k of l.kids)if(k.alive!==false){
      kids.push(k.name);
      const shared=k.atParents||k.id&&l.flags.livingWithChild?.id===k.id;
      if(a-k.birthAge>=18&&!shared)continue;
      visitor(a-k.birthAge,k.sex,k.name,'kid');
      if(shared){
        const other=G.CNRaising?.childPartner(l,k);
        if(other)visitor(other.age,other.sex,other.name,'inlaw');
        if(k.grandchild)visitor(a-k.grandchild.birthAge,k.grandchild.sex,k.grandchild.name,'kid');
      }
    }
    for(const key of ['father','mother']){
      const p=l.fam[key];
      if(!p.alive){if(G.CNHousehold.pendingDeath(l,key))parents.push(key);continue;}
      parents.push(key);
      if(adult?!housing.residentParents?.includes(key):
        l.fam.separation&&l.fam.separation.primary!==key||f&&(f.route==='moved'?!f.away.includes(key):f.away.includes(key)))continue;
      visitor(a+p.age0,key==='father'?'M':'F',p.sei+p.name,'parent');
    }
    if(!adult&&f?.away?.length&&f.route!=='moved'&&!residents.some(v=>v[3]==='parent'))visitor(a+62,/奶奶|外婆/.test(f.guardian)?'F':'M',f.guardian||'家人','parent');
    if(!adult||l.flags.livesWithParents)for(const k of l.fam.siblings)if(k.alive!==false&&k.atHome!==false&&(k.atHome||k.age+a<22))
      visitor(a+k.age,k.sex,(k.sei||l.name.sei)+k.name,'sibling');
    const state=l.living||{},place=l.rural?'village':l.town?'town':'city';
    const home=house?.id||(kind==='owned'?'spouse':kind);
    const address=[l.city,place,home].join('/');
    return {age:a,year:l.year,seed:l.seed,city:l.city,region:G.CNEngine.province(l.pref)?.name||'',place,sex:l.sex,
      people:inside||separated||kind==='dorm'?[]:residents.slice(0,12),kids,parents,mate:mate?.name||'',mateSex:mate?.sex,married:!!l.spouse,
      kind,home,address,area:house?.area||'',size:house?.restricted?'yard':house?.size||'',since:house?.purchaseYear,rooms:housing.capacity||housing.rooms||1,
      car:car?.id||'',paint:car?.paint||'ivory',model:car?.name||'',bought:car?.purchaseYear,
      income:l.income,job:l.job?.title||'',field:l.job?.workField,retired:!!l.retired,stage:l.edu.stage,school:typeof l.edu.school==='string'?l.edu.school:'',
      focus:l.focus,know:Math.round(l.stats.know),health:Math.round(l.stats.health),happy:Math.round(l.stats.happy),
      decor:!!house?.fitted||!!(state.rebuilt&&kind==='family'&&l.rural),appliance:state.appliance,
      trip:state.trip===l.age?state.travel||'holiday':'',shop:state.shop&&G.CNEconomy.sameLocation(l,state.shop.place)?state.shop.name:'',future:G.CNLiving?.district(l)?.id||'',leave:!!state.leave,
      stool:!!state.stool&&(!l.done.homeChairClaim||l.flags.homeMealBox||l.choices.some(c=>c.id==='homeChairClaim'&&c.option===1)),firstBike:state.firstBike,keys:state.keys,guestSex:state.visit?.sex,guestAge:state.visit?.age,visit:state.visit?.year===l.year?state.visit.name:''};
  }
  function changes(a,b){
    if(!a)return [[b.age?'这一年':'出生那年','home','start']];
    const events=[],add=(...args)=>events.push(args);
    if(a.parents.length>b.parents.length){
      const gone=a.parents.filter(k=>!b.parents.includes(k)).map(k=>k==='father'?'爸爸':'妈妈').join('和');
      add(gone+'走了','home','loss');
    }
    if(!a.married&&b.married)add('和'+b.mate+'结婚','home','wedding');
    else if(!a.mate&&b.mate)add('和'+b.mate+'在一起','street','love');
    if(b.kids.length>a.kids.length)add('家里多了'+b.kids.filter(n=>!a.kids.includes(n)).join('、'),'home','baby');
    const left=a.people.find(p=>p[3]==='kid'&&b.kids.includes(p[2])&&!b.people.some(q=>q[2]===p[2]));
    if(left&&b.kind!=='inside'&&b.kind!=='dorm'){b.departing=left;add(left[2]+'搬出去了','home','depart');}
    if(b.retired&&!a.retired)add('退休这一天','home','retire');
    if(b.kind==='inside'&&a.kind!=='inside')return [['离开家','home','quiet']];
    if(b.kind==='inside'||b.kind==='away')return events;
    if(b.stage!==a.stage&&student(b.stage))add(b.school||({elem:'上小学',jhs:'升初中',hs:'上高中',grad:'读研'}[b.stage]||'入学'),b.city!==a.city?'street':'work',b.city!==a.city?'train':'school');
    if(b.job&&!a.job)add('上班了 · '+b.job,'work','work');
    if(b.job&&a.job&&b.income>=a.income*1.3&&b.job!==a.job)add('换了岗位 · '+b.job,'work','raise');
    if(!b.job&&a.job&&!b.retired&&!b.leave&&!student(b.stage))add('离开了原来的岗位','street','out');
    if(a.address!==b.address&&b.kind!=='dorm'&&b.kind!=='inside'&&!events.some(e=>e[2]==='train'))add(b.kind==='owned'?'搬进自己的家':'搬到'+b.city+'的'+(rooms[b.kind]||'新住处'),'home','move');
    if(b.car&&b.bought===b.year&&(b.car!==a.car||b.bought!==a.bought))add('买了'+b.model,'street','car');
    if(b.leave&&!a.leave)add('开始靠积蓄生活','home','retire');
    if(b.shop&&!a.shop)add(b.shop+'开张了','work','open');
    if(b.decor&&!a.decor&&a.address===b.address)add('家里收拾好了','home','fit');
    if(b.trip&&(!a.trip||b.age!==a.age))add(b.trip==='drive'?'开车去郊外':b.trip==='abroad'?'坐飞机出国旅行':'放了几天假','street','trip');
    if(b.visit&&a.visit!==b.visit)add(b.visit+'来家里了','home','visit');
    return events;
  }
  function record(l,p){
    const arr=l.album.photos;
    if(arr.length>=56){
      let i=arr.findIndex(x=>x.tag==='quiet');
      if(i===-1)i=arr.findIndex((x,j)=>j&&x.tag!=='manual'&&arr.slice(j+1).some(y=>x.tag===y.tag));
      if(i===-1)i=arr.findIndex((x,j)=>j&&x.tag!=='manual');
      arr.splice(i<0?1:i,1);
    }
    arr.push({...p,index:l.log.length-1,id:++l.album.serial});
  }
  function capture(l){
    if(!l.alive)return;
    const album=l.album??={serial:0,photos:[]};
    const before=album.last;
    if(l.age===3&&!l.living?.stool&&!G.CNMissingChild?.separated(l))(l.living??={}).stool=l.year;
    if(l.house&&!l.living?.keys&&l.house.purchaseYear===l.year)(l.living??={}).keys=l.year;
    if(l.car?.id==='bike'&&l.car.purchaseYear===l.year&&!l.living?.firstBike)(l.living??={}).firstBike=l.year;
    const f=frame(l);
    let events=changes(before,f);
    if(!events.length&&l.age-(album.photos.at(-1)?.f.age??0)>=7)events=[['在'+f.city,f.job?'work':'street','quiet']];
    for(const [title,mode,tag] of events){
      if(['school','work','love','out','raise'].includes(tag)&&album.photos.some(p=>p.tag===tag&&f.age-p.f.age<4))continue;
      record(l,{title,mode,tag,f,month:l.born.m&&f.age===0?l.born.m:1+(f.seed+f.age*7)%12});
    }
    album.last=f;
  }
  function visible(l){return (l.album?.photos||[]).filter(p=>G.CNPlayback.visible(l,p.index));}
  function snap(l,f,mode,month,t,scene='',phase=1){
    const a=l.album;
    if(!a||a.photos.filter(p=>p.tag==='manual').length>=24)return false;
    record(l,{title:'随手拍 · '+f.city,mode,month,tag:'manual',t,scene,phase,f});
    a.photos.at(-1).index=G.CNPlayback.limit(l)-1;
    return true;
  }
  function valid(l){
    const a=l.album;if(!a)return true;
    const ok=f=>f&&typeof f.sex==='string'&&Number.isInteger(f.seed)&&Number.isInteger(f.age)&&f.age>=0&&f.age<=l.age&&Number.isInteger(f.year)&&typeof f.city==='string'&&typeof f.region==='string'&&
      typeof f.job==='string'&&Array.isArray(f.parents)&&f.parents.length<=2&&Array.isArray(f.kids)&&f.kids.length<=20&&Array.isArray(f.people)&&f.people.length<=12&&f.people.every(p=>Array.isArray(p)&&Number.isFinite(p[0]));
    return Number.isSafeInteger(a.serial)&&ok(a.last)&&(!l.playback?.prior||ok(l.playback.prior))&&Array.isArray(a.photos)&&a.photos.length<=56&&
      a.photos.every(p=>p&&ok(p.f)&&typeof p.title==='string'&&p.title.length<250&&Number.isInteger(p.id)&&p.id>0&&p.id<=a.serial&&Number.isInteger(p.index)&&p.index>=-1&&Number.isInteger(p.month)&&p.month>=1&&p.month<=12&&['home','work','street'].includes(p.mode));
  }
  G.CNBook={frame,rooms,student,capture,visible,snap,valid};
})(typeof window==='undefined'?globalThis:window);
