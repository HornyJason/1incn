/* 由实际经历带来的消息，占用当年的日常位置。回复由玩家在时间线里主动处理。 */
(function(G){
  'use strict';
  const limit=2,gap=8,replyYears=3;
  const deadline=row=>row.until??row.age+1;
  const inYears=(l,age,first,last)=>age!=null&&l.age-age>=first&&l.age-age<=last;
  const local=l=>G.CNEconomy.address(l);
  const same=(l,home)=>G.CNEconomy.sameLocation(l,home);
  const child=(l,id)=>l.kids.find(k=>k.id===id&&k.alive!==false);
  const livedThere=(l,age)=>{
    const home=l.trail.findLast(row=>row.age<=age);
    return !!home&&same(l,home);
  };
  const stories={
    hall:{
      title:'学校又要排礼堂的时间',
      category:'school',
      find(l){
        const rehearsal=l.choices.find(c=>c.id==='afterSchool_rehearsal'&&c.option===0);
        const home=l.flags.youthConnection?.home;
        if(l.retired||l.rural||!inYears(l,rehearsal?.age,7,14)||
          !(home?same(l,home):G.CNEngine.sameHome(l)))return null;
        return {home:local(l),from:'初中老师',body:'学校要办校庆，礼堂上午得留给彩排。我已经跟体育老师说好了，一拨人先去操场。你读书时也帮两组同学分过时间。这回来帮半天的话，学校能给 320 元。以后还想接这种活，我也可以帮你问。'};
      },
      ended:'后来，体育老师请了两位同事帮忙，把报到桌挪到了侧门。',
      replies:[
        {id:'help',label:'去帮半天',hint:'工钱 320 元，可凭这次经历应聘本地场地协助岗位。',local:true,
          result:'你把彩排和进场错开，带队老师都拿到了一份新时间表。学校付了 320 元。老师把本地场地协助岗位的联系方式也发给了你。',
          amount:320,ledger:'sideJobs',reference:'活动场地协助员',source:'初中老师推荐 · 本地活动场地'},
        {id:'send',label:'跟老师说说可以怎么错开',hint:'老师自己安排当天的人手。',
          result:'老师照着先划了两段时间。临开场时发来一张照片，报到表贴在侧门，早到的人能先进去。'}
      ]
    },
    accounts:{
      title:'批发店的老板想看一张练习表',
      category:'work',
      find(l){
        const course=l.skillCourses?.find(s=>s.id==='office');
        if(l.retired||l.rural||!inYears(l,course?.age,4,10)||!livedThere(l,course.age))return null;
        return {home:local(l),from:'记账课老师',body:'附近的批发店想找人记账。店主拿来的单子跟课上做过的很像。你那张进货表我还留着，愿意的话，我把表和你的联系方式一块给店主。'};
      },
      ended:'店主后来定了人。老师把那几张表留在了课上，给下一批学员看。',
      replies:[
        {id:'refer',label:'发作品，问问那份工作',hint:'本地求职时可收到这家批发店的推荐。',local:true,
          result:'老师把练习表发给店主。店主问你有没有空谈一谈，联系方式留在了本地招聘里。',
          reference:'批发门店记账员',source:'记账课老师推荐 · 本地批发门店'},
        {id:'share',label:'把空表留给后面的学员',hint:'老师可以在后面的课上用这张表。',
          result:'老师删掉了例子里的数字，把空表发给下一班学员，说拿自己家一周的进货单也能练。'}
      ]
    },
    firstTransfer:{
      title:'孩子发了奖金，想给家里添 800 元',
      category:'family',
      find(l){
        const k=l.kids.find(k=>k.alive!==false&&k.id&&inYears(l,k.birthAge,25,30)&&k.nextStep?.route==='study'&&
          k.nextStep.completed&&k.nextStep.paidMonthly>0&&!k.atParents&&l.flags.livingWithChild?.id!==k.id);
        if(!k)return null;
        return {childId:k.id,from:k.name,body:'我这次奖金到账了，想给你转 800 元，买点家里用得上的东西。念书那会儿你每个月给我打生活费，月初手机一响，我差不多就知道是你。'};
      },
      ended:'孩子后来把这笔钱留在手头，先付了下个月的房租。',
      replies:[
        {id:'accept',label:'收下，留作家用',hint:'家庭账本收入 800 元。',
          result:'孩子转来 800 元，备注只写了「家用」。你把这笔钱记进了当年的账本。',amount:800,ledger:'homeStoryIn'},
        {id:'keep',label:'让孩子把钱留在手头',hint:'这笔钱由孩子自己留用。',
          result:'孩子说那就留着交房租，顺便问起家里什么时候有空，下次休假想回去吃顿饭。'}
      ]
    },
    oldTools:{
      title:'有人来问一把旧扳手怎么用',
      category:'family',
      find(l){
        const retiredAge=G.CNRaising?.retireAge(l)??60;
        if(!l.retired||!inYears(l,retiredAge,3,9))return null;
        const sameTrade=l.jobHist.some(j=>/设备|维修|电工|钳工|机修|维保/.test(j.title)&&livedThere(l,j.age));
        if(!sameTrade)return null;
        return {home:local(l),from:'以前一起做活的人',body:(l.rural||l.town?'镇上的职校':'附近的职校')+
          '要办实操体验课，我答应给他们带工具。上回有人拿活动扳手拧螺母，拧一下滑一下。你哪天有空来讲半小时？有 300 元报酬。赶不过来，发条语音也行。'};
      },
      ended:'体验课办完了。对方用手机拍了两张工具照片，发给想回家再认一遍的人。',
      replies:[
        {id:'teach',label:'去现场讲半小时',hint:'带教报酬 300 元。',local:true,
          result:'你拿螺母和扳手让大家各试了一回。一节讲完，主办方付了 300 元。有人收拾东西时，还在比手里两把扳手的开口。',amount:300,ledger:'sideJobs'},
        {id:'voice',label:'录一段语音给对方',hint:'由对方带着大家实操。',
          result:'对方把语音放了一遍，讲到手指该避开哪儿的时候停下来，先叫大家把手里的工具放到桌上。'}
      ]
    },
    classPhoto:{
      title:'小学同学来找毕业照',
      category:'family',
      find(l){
        const old=l.friends.find(f=>f.id==='desk'&&f.alive);
        if(!old||l.age<29||l.age>42||!l.choices.some(c=>c.id==='schoolLetter'||c.id==='youthProject'||c.id.startsWith('afterSchool_')))return null;
        return {home:local(l),from:old.name+'（小学同学）',body:'我妈把以前那叠照片翻出来了。毕业照背面没写名字，有几个人我叫不出来。你有空看看吗？照片我发过去。'};
      },
      ended:'后来同学在班级群里问了一圈，照片背面终于添上了几个人的名字。',
      replies:[
        {id:'name',label:'一起认一认照片里的人',hint:'社交 +2',social:2,
          result:'你们先认出站最后一排的体育委员。说到老师那把总掉粉的黑板擦，刚才没想起来的名字也顺着聊了出来。'},
        {id:'keep',label:'存下照片，回一句谢谢',hint:'留下一张毕业照',
          result:'你把照片存进手机。同学回了句，哪天碰到班里其他人，也把这张发给他们。'}
      ]
    },
    oldRoster:{
      title:'旧同事来问那张交班表',
      category:'work',
      find(l){
        const previous=l.jobHist.find(j=>inYears(l,j.age,10,28)&&j.title!==l.job?.title);
        if(!previous||l.age<40||l.age>68)return null;
        return {home:local(l),from:'以前的同事',body:'我找着一张你以前用的交班表。新来的几个人各记各的，接手的时候常漏一两项。你还记得咱们把没做完的事写在哪一栏吗？'};
      },
      ended:'同事带着旧表去了班前会。后来他们单加了一栏，专记下一班还要做的事。',
      replies:[
        {id:'show',label:'把以前怎么交班的讲一遍',hint:'给同事一份能照着用的例子',
          result:'你找出一张填过的单子，遮住名字再拍给对方。同事先照样填了一张，留在桌上给接手的人看。'},
        {id:'confirm',label:'请同事先问问现在值夜班的人',hint:'由现在用表的人定怎么改',
          result:'同事后来问了接手的人。对方说，写清楚哪件事没做完、接下来该找谁，就够了。'}
      ]
    }
  };
  const list=l=>l.followups||[];
  const visible=(l,i)=>G.CNPlayback?.visible(l,i)??true;
  function deliver(l,log,yearStart){
    const recorded=list(l),last=recorded.at(-1);
    if(!l.alive||l.age<18||recorded.length>=limit||last&&l.age-last.age<gap||
      l.fam.funeral?.length||G.CNSociety.bereaved(l)||l.employment?.pending||G.CNCareerArcs?.active(l)||
      l.log.slice(yearStart).some(e=>e.c==='death'||e.c==='school'||e.c==='work'||e.tone==='bad'))return false;
    const draw=G.CNQueer.draw(l.seed,0x464f4c31+Math.imul(l.age,669));
    if(draw>=.36)return false;
    const eligible=Object.entries(stories).filter(([id])=>!recorded.some(r=>r.id===id))
      .map(([id,story])=>[id,story.find(l)]).filter(([,facts])=>facts);
    const narrower=eligible.filter(([id])=>id!=='classPhoto'&&id!=='oldRoster');
    const candidates=narrower.length?narrower:eligible;
    if(!candidates.length)return false;
    const odds=narrower.length?.36:.038;
    if(draw>=odds)return false;
    const [id,facts]=candidates[Math.floor(draw/odds*candidates.length)];
    const logIndex=l.log.length;
    log(l,stories[id].category,stories[id].title+'。');
    (l.followups??=[]).push({id,age:l.age,until:l.age+replyYears,logIndex,...facts});
    return true;
  }
  function detail(l,logIndex){
    const row=list(l).find(r=>r.logIndex===logIndex);
    if(!row||!visible(l,logIndex))return null;
    const story=stories[row.id];
    const senderAvailable=!row.childId||child(l,row.childId);
    const open=l.alive&&!G.CNCareerArcs?.confined(l)&&senderAvailable&&l.age<=deadline(row)&&
      !row.reply&&!G.CNMissingChild?.separated(l);
    const result=row.reply?l.log[row.replyIndex].t:
      l.age>deadline(row)&&senderAvailable?story.ended:open?'':'这条消息留在了那一年的记录里。';
    return {from:row.from,body:row.body,result,until:deadline(row),
      replies:open?story.replies.filter(o=>!o.local||same(l,row.home)):[]};
  }
  function reply(l,args,log){
    const entry=detail(l,args?.logIndex);
    const option=entry?.replies.find(o=>o.id===args.option);
    if(!option)return {ok:false,message:'这条消息现在不能回复。'};
    const row=list(l).find(r=>r.logIndex===args.logIndex);
    row.reply=option.id;
    row.replyIndex=l.log.length;
    if(option.social)l.stats.social+=option.social;
    if(option.amount){
      l.savings+=option.amount;
      const f=l.finances;
      if(f?.year===l.year){f[option.ledger]=(f[option.ledger]||0)+option.amount;f.balance+=option.amount;}
    }
    log(l,'action',option.result,'good');
    return {ok:true,message:option.result};
  }
  function referrals(l,market){
    if(l.retired)return [];
    return list(l).flatMap(row=>{
      if(!row.reply||!row.home||!same(market,row.home))return [];
      const option=stories[row.id].replies.find(o=>o.id===row.reply);
      const age=l.log[row.replyIndex].age;
      return !option.reference||l.age>age+4?[]:
        [{title:option.reference,kind:'skilled',coefficient:1.22,source:option.source,scope:'local',home:row.home,age}];
    });
  }
  function valid(l){
    if(l.followups==null)return true;
    if(!Array.isArray(l.followups)||l.followups.length>limit)return false;
    const text=(v,max)=>typeof v==='string'&&v.length>0&&v.length<=max;
    const country=G.CN_DATA.provinces;
    return new Set(l.followups.map(r=>r?.id)).size===l.followups.length&&l.followups.every((r,i)=>{
      if(!r||!Object.hasOwn(stories,r.id)||!Number.isInteger(r.age)||r.age<18||r.age>l.age||
        r.until!=null&&r.until!==r.age+replyYears||
        i>0&&r.age-l.followups[i-1].age<gap||!Number.isInteger(r.logIndex)||
        l.log[r.logIndex]?.age!==r.age||l.log[r.logIndex]?.c!==stories[r.id].category||
        !text(r.from,100)||!text(r.body,1000))return false;
      if(r.id==='firstTransfer'){
        if(r.home!=null||!text(r.childId,100)||!l.kids.some(k=>k.id===r.childId))return false;
      }else if(!r.home||r.childId!=null||typeof r.home.rural!=='boolean'||
        !country.some(p=>p.name===r.home.pref&&p.cities.includes(r.home.city))||
        !G.CNEconomy.validCountySeat(r.home)||r.home.town&&!G.CNEconomy.validTown(r.home))return false;
      if(r.reply==null)return r.replyIndex==null;
      return stories[r.id].replies.some(o=>o.id===r.reply)&&Number.isInteger(r.replyIndex)&&
        r.replyIndex>r.logIndex&&l.log[r.replyIndex]?.c==='action'&&
        l.log[r.replyIndex].age>=r.age&&l.log[r.replyIndex].age<=deadline(r);
    });
  }
  const recent=l=>list(l).findLast(r=>detail(l,r.logIndex)?.replies.length);
  G.CNFollowups={deliver,detail,recent,reply,referrals,valid};
})(typeof window!=='undefined'?window:globalThis);
