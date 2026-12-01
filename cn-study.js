/* 半工半读升学：工资口径与考试、在读、毕业分开。 */
(function(G){
  const ranks=['高中','大专','本科','硕士','博士'];
  function rank(l){return Math.max(0,ranks.indexOf(l.eduDone||l.flags.degree));}
  function target(l){return ranks[Math.min(4,rank(l)+1)];}
  function normalize(l){const s=l.flags.furtherStudy;if(s&&!s.phase)s.phase='enrolled';return s;}
  function active(l){return !!normalize(l)||l.flags.studyReducedAge===l.age;}
  function begin(l){const targetDegree=target(l);l.flags.furtherStudy={phase:'prep',startAge:l.age,examAge:l.age+1,finishAge:l.age+4,target:targetDegree};return targetDegree;}
  function year(l,log){
    const s=normalize(l);if(!s)return;
    l.flags.studyReducedAge=l.age;
    if(l.age>s.startAge)l.stats.know+=1;
    if(s.phase==='enrolled'&&l.age>=s.finishAge){
      l.eduDone=s.target;l.flags.degree=s.target;l.flags.lastStudyDegree=s.target;delete l.flags.furtherStudy;
      log(l,'school',`你完成了半工半读的课程和毕业要求，取得了${s.target}学历。那些下班后赶去上课的晚上，终于有了回响。`,'good');
    }
  }
  function studentBudget(l){
    const available=G.CNHousehold.currentIncome(l),modern=!!l.edu.funding;
    const food=G.CNLocal.cityProfile(l).food;
    const daily=modern?Math.round(food*(l.edu.campus?.lodging==='commute'?8:13)/100)*100:Math.round(food*12*(l.flags.livesWithParents?.65:1));
    const tuition=l.edu.stage==='grad'?10000:8000,rent=G.CNEducation.annualDormFee(l);
    const support=modern?Math.min(daily,Math.round(available*.18/100)*100):Math.min(tuition+daily+rent,Math.round(available*.2));
    const tuitionSupport=modern?Math.min(tuition+rent,Math.max(0,Math.round(available*.23)-support)):0;
    return {daily,tuition,rent,available,support,tuitionSupport,gap:Math.max(0,tuition+daily+rent-support-tuitionSupport)};
  }
  function campusDecision(l,{dec,opt}){
    if(!l.alive||l.job||l.retired||l.age<18||l.age>=(l.flags.gradAge||22)||
       !['univ','college','grad'].includes(l.edu.stage)||
       l.edu.admission&&l.edu.admission.phase!=='done')return null;
    if(l.edu.funding&&l.age<=l.edu.funding.startAge)return null;
    if(studentBudget(l).gap<=Math.max(0,l.savings))return null;
    const retry=l.done.campusPlan;
    if(retry&&(!l.done.campusRetryAvailable||l.done.campusRetry))return null;
    const id=retry?'campusRetry':'campusPlan';
    return [dec(l,id,retry?'再安排一次课余时间':'新学年，课余时间怎么用？',
      retry?'上一轮补助没有获批。学生服务中心又贴出一张值班表，这学年你还有一次重新安排的机会。'
        :'图书馆在找同学帮忙整理还书。学生服务中心也开始收本学年的困难补助申请，课程表里还剩几个空下午。',[
      opt('做校内勤工助学','完成本学年值班后到账 3,200 元，优先减少借款',l=>
        '你领了图书馆的排班表，和搭档约好上课时互相换班。报酬在这一个学年结束时结算。'),
      opt('申请校内困难补助','次年审核学习开支与可用资金，最高补助 3,000 元',l=>
        '你把学费、住宿和家里能分担的部分逐项填进去，留下联系方式，等候这学年的审核结果。'),
      opt('保留课余时间','心情 +3，把这些下午留给自己',l=>{
        l.stats.happy+=3;
        return '你把值班表递给了后面的人。这几个空下午，你想用来读书、见朋友，有时也就睡个午觉。';
      })
    ])];
  }
  function settleCampus(l,studying,cost,support,log){
    const result={campusPay:0,campusGrant:0};
    const id=l.done.campusRetry?'campusRetry':'campusPlan';
    if(!l.done[id]||l.done[id+'Settled'])return result;
    const choice=l.choices.find(c=>c.id===id);
    if(!choice||l.age<=choice.age)return result;
    l.done[id+'Settled']=true;
    // 只结算紧接着的在校学年，旧进度、毕业离校都不补发。
    if(!studying||l.age!==choice.age+1||choice.option===2)return result;
    if(choice.option===0){
      result.campusPay=3200;l.stats.social+=2;
      log(l,'money','图书馆把这一学年的 3,200 元勤工助学报酬打进账户。最初总放错位置的那排书，现在你闭着眼都能指给新同学。','good');
    }else if(choice.option===1){
      const gap=Math.max(0,cost-support-Math.max(0,l.savings));
      const review=G.CNQueer.draw(l.seed,0x4b812+choice.age);
      if(gap>0&&review<.35+.35*gap/Math.max(1,cost)){
        result.campusGrant=Math.min(3000,Math.round(gap));
        log(l,'money','这学年的困难补助获批，'+result.campusGrant.toLocaleString('zh-CN')+' 元已到账，计入求学开支。','good');
      }else{
        if(id==='campusPlan')l.done.campusRetryAvailable=true;
        log(l,'school',gap>0?'这一轮没排上困难补助名额。你重新算了一遍这个学年的生活费。':'核对家庭支持、手头结余和本学年开支后，这一轮没有核发困难补助。');
      }
    }
    return result;
  }
  function decisions(l,{dec,opt},includeCampus=true){
    const s=normalize(l);if(!s||s.phase!=='prep'||l.age<s.examAge)return includeCampus?campusDecision(l,{dec,opt}):null;
    return [dec(l,'studyExam_'+s.startAge,'升学考试的结果出来了','你打开成绩和录取查询页面，手指在姓名旁停了一会儿。',[
      opt('查看结果','',l=>{const pass=l.r.chance(Math.min(.85,.25+l.stats.know*.006+rank(l)*.035));l.flags.studyReducedAge=l.age;if(!pass){delete l.flags.furtherStudy;return '这次没能进入录取名单。你收好复习资料，先把工作和生活安顿下来；以后还可以再试。';}s.phase='enrolled';s.finishAge=l.age+3;return `你被${s.target}阶段的非全日制学习项目录取了。接下来三年继续半工半读，完成课程和毕业要求后才能取得新的学历。期间工作收入按原岗位的七成领取。`;})
    ])];
  }
  G.CNStudy={rank,target,normalize,active,begin,year,decisions,settleCampus,studentBudget};
})(typeof window!=='undefined'?window:globalThis);
