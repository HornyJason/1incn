/* 1injp app.js 的书信、聊天、来电、邮件、答题卡及签字组件的中国模式适配。
 * DOM 类名、版式和动画沿用原作 style.css；只替换文案和人生状态接口。MIT，见 LICENSE。 */
(function (G) {
  'use strict';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const name = l => l.name.sei + l.name.mei;
  const opts = d => d.options.map(o => ({i:o.i,label:o.label,hint:o.hint || ''}));
  // 展示文案只读人生状态；不消耗模拟随机数，不改变下一年的结果。
  function describe(l, d) {
    const parent = l.fam.mother.alive ? '妈妈' : l.fam.father.alive ? '爸爸' : '亲友',pal=G.CNSociety.friend(l,'friend');
    const common = {id:d.id,title:d.title,text:d.text,age:l.age,year:l.year,name:name(l),surname:l.name.sei,options:opts(d)};
    if(l.year>=1966&&l.year<1977&&['zhongkao','further'].includes(d.id))return {...common,kind:'sheet',replies:[]};
    if(d.id==='winterExam')return {...common,kind:'exam',doc:'高考报名表',head:'1977 年冬季招生',sub:'要报名吗？',replies:[]};
    if(d.id==='winterResult')return {...common,kind:'sheet',replies:[]};
    if(d.id.startsWith('unitPlacement_'))return {...common,kind:'exam',doc:'毕业分配志愿表',head:l.edu.school||'毕业生登记',sub:'接收单位',replies:[]};
    if(l.year<2000&&d.id==='admission')return {...common,kind:'notice',doc:'院校志愿',from:'招生办公室',msgs:[d.text],replies:[]};
    const kinds = {
      interest:{kind:'notice',doc:d.title,from:'课桌上的活动单',msgs:[d.text]},
      schoolLife:{kind:'notice',doc:d.title,from:'班主任',msgs:[d.text]},
      zhongkao:{kind:'exam',doc:'中考志愿确认表',head:`${l.year} 年高中阶段学校招生`,sub:'升学意向'},
      further:{kind:'exam',doc:l.edu.stage==='hs'?'高考志愿确认表':'毕业去向意向表',head:`${l.year} 年毕业生去向登记`,sub:'下一步的选择'},
      majorAgain:{kind:'exam',doc:'专业志愿表',head:l.year+' 年高校招生志愿',sub:'复读后的专业意向'},
      major:{kind:'exam',doc:'专业志愿表',head:`${l.year} 年高校招生志愿`,sub:'专业意向'},
      postgrad:{kind:'exam',doc:'毕业去向登记表',head:`${l.year} 届毕业生`,sub:'继续深造 / 就业'},
      social:{kind:'line',from:pal.alive?G.CNSociety.personLabel(pal,l):'社区的朋友',msgs:[d.text]},
      festival:{kind:'call',from:parent,video:true,msgs:['喂，忙完了没有？我正好在买菜。','店里问我要几斤肉。还不知道你今年回不回，我先没定。','你什么时候放假？买到票了给我说一声。']},
      marriage:{kind:'sign',doc:'共同生活意愿书',terms:[`当事人：${name(l)}、${l.partner?.name || '伴侣'}`,'认真讨论居住安排、家庭开支与彼此的生活期待。','尊重双方意愿，共同承担生活责任。','认真照顾彼此，也为未来留出余地。']},
      commitment:{kind:'letter',from:(l.partner?.name||'伴侣')+' · 同性恋人',msgs:[`${l.name.mei}：`,'上次看房走得急，那几句没说完。','我想过了，明年租约到期以后，我们可以一起找房。','哪天早点见面，咱俩坐下来算算房租和每天的路。']},
      children:{kind:'line',from:l.spouse?.name || '伴侣',msgs:['上回聊到要不要孩子，还没说完就有人敲门。','下次咱俩拿张纸算算，白天谁有空，家里能出多少钱。','我也想听听你现在怎么想。今晚有空聊吗？']},
      career:{kind:'sign',doc:'职业发展意向确认书',terms:[`当前岗位：${l.job?.title || '工作岗位'}`,'你可以继续投入职业发展，也可以学习新的技能。','请结合自己的健康、家庭与生活期待作决定。','把想清楚的选择写下来。']},
      housing:{kind:'sign',doc:'居住安排确认单',terms:[`居住城市：${l.city}`,'可选择租住、购买住房或回到家庭住处过渡。','购房支出、借款与后续还款以选项和账本为准。','留出应急资金，再决定接下来的住处。']},
      retirement:{kind:'sign',doc:'退休生活安排意向书',terms:[`姓名：${name(l)}　年龄：${l.age} 岁`,'决定接下来几年的工作与休息安排。','可以选择渐渐放慢，也可以继续当前的工作。','认真安排往后的收入、住处和陪伴。']},
      sameConfession:{kind:'line',from:pal.alive?pal.name:'一位信任你的朋友',msgs:['有件事想认真和你说。','我对你的喜欢，好像已经超出了朋友的感情。','你不用勉强自己，也不用急着回答。我会尊重你的感受。']}
    };
    const dynamic=d.id.startsWith('grandcare_')?{kind:'call',from:l.kinship.care.name,msgs:[`我得回去上班了。${l.kinship.care.grandchild}白天还没人看。`,`你愿不愿来${l.kinship.care.city}住？就白天帮我看一下。`,'先商量住多久。你要是自己有事，跟我直说就行。']}:d.id.startsWith('gift_')?{kind:'notice',doc:d.title,from:l.kinship.pendingGifts.find(p=>'gift_'+p.id===d.id)?.name||'亲友',msgs:[d.text]}:d.id.startsWith('adoption_')?{kind:'notice',doc:'领养申请回信',from:'领养服务窗口',msgs:[d.text]}:d.id==='collegeChoices'||d.id==='examRetry'||d.id.startsWith('examAgain_')?{kind:'exam',doc:d.title,head:`${l.year} 年升学安排`,sub:'确认志愿'}:d.id==='admission'?{kind:'notice',doc:'录取查询',from:'招生信息查询',msgs:[d.text]}:d.id.startsWith('civilResult_')?{kind:'notice',doc:'招录结果通知',from:'招录单位',msgs:[d.text]}:d.id.startsWith('relationship_')?{kind:'line',from:l.romance.candidate.role?G.CNSociety.personLabel(l.romance.candidate,l):l.romance.candidate.name,msgs:l.romance.candidate.confession?['有件事一直想亲口告诉你。','我喜欢你有一阵了，想问你愿不愿意跟我约会。','今天答不出来也行，下回再聊。']:['刚才在路口还有句话没说。','下次咱俩单独见一次，算约会，可以吗？','你哪天有空，再给我回话。']}:d.id.startsWith('proposal_')?{kind:'letter',from:l.partner.name,msgs:['昨天房东问我要不要续租，我想先问问你。','咱们要不要找套房一起住？你上回说过嫌通勤远，我看了几套离两边都近点的。','你想的话，周末去看看。房租和家里要买什么，我们坐下来算。']}:null;
    const special = d.id.startsWith('severance_')?{kind:'notice',doc:'裁员通知',from:'原单位人事部',msgs:[`${name(l)}：`,d.text,'请确认接下来的结算安排。']}:d.id.startsWith('jobSearch_')?{kind:'sheet'}:d.id.startsWith('out_') ? {kind:'line',from:d.id==='out_family'?parent:d.id==='out_friends'?'信任的朋友':'信任的同事',msgs:['你刚才说有事找我。现在方便说吗？','没事，你有空再找我也行。']} : null;
    const replies={
      festival:[{say:'我回去，留着肚子吃家里的饭。',reply:'好，路上慢点，我们等你。'},{say:'今年想和朋友一起过，到时候给家里打视频。',reply:'也好，记得把饭吃热乎，别一个人凑合。'},{say:'这阵子先忙工作，过了年再回去多住几天。',reply:'行，什么时候回来都给你留着房间。'}],
      children:[{say:'我们一起做好准备，也一起分担照料。',reply:'嗯，不是一个人的事，我们一起慢慢来。'},{say:'先把现在的日子过好，过阵子再认真聊。',reply:'好，不急，我们都想清楚再说。'},{say:'我想把心力留给彼此和现在的生活。',reply:'谢谢你认真说出来，我们一起把日子过好。'}],
      sameConfession:[{say:'谢谢你愿意告诉我。但我没有同样的感情，不能勉强答应。',reply:'谢谢你认真回答。我明白了，也会照顾好自己的感受。'},{say:'我没有同样的心动。我们先留一点空间，好吗？',reply:'好，我尊重你的边界。'}]
    };
    const negotiation=d.terms?{kind:'sign',doc:'婚前商议单',terms:d.terms}:null;
    const letter=d.letter?{kind:'letter',from:d.letter.from,msgs:d.letter.msgs}:null;
    const format=d.presentation||letter||negotiation||dynamic||kinds[d.id]||special||{kind:'sheet'};
    if(l.year<2012&&['line','call','mail'].includes(format.kind)){
      if(!d.presentation||!format.msgs?.length)return {...common,kind:'sheet',replies:[]};
      return {...common,...format,kind:'letter',video:false,replies:[]};
    }
    return {...common,...format,replies:d.presentation||letter?[]:replies[d.id]||[]};
  }

  const $ = s => G.document.querySelector(s);
  const PH = {timers:[],clock:null,ring:null,done:false,generation:0};
  const reduced = () => G.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const sound = key => G.Sound?.sfx(key);
  const hhmm = () => new Date().toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false});
  function clear() { PH.timers.forEach(clearTimeout);PH.timers=[];clearInterval(PH.clock);clearInterval(PH.ring);PH.generation++; }
  function later(ms, fn) { const generation=PH.generation;PH.timers.push(setTimeout(()=>{if(generation===PH.generation)fn();},reduced()?0:ms)); }
  function avatar(from) {
    const colors=['#e8a87c','#85c1a8','#9bb7e0','#d9a3c7','#c9b46b'];
    const color=colors[[...from].reduce((a,c)=>a+c.charCodeAt(0),0)%colors.length];
    return `<span class="phav" style="background:${color}">${esc([...from][0])}</span>`;
  }
  const buttons = (p, cls='') => p.options.map(o=>`<button type="button" data-i="${o.i}" class="${cls}">${esc(o.label)}${o.hint?`<small>${esc(o.hint)}</small>`:''}</button>`).join('');
  const resultText=rows=>rows.map(e=>`<p>${esc(G.CNEngine.integerStats(e.t))}${e.effect?`<small class="cn-choice-effect">${esc(G.CNEngine.integerStats(e.effect))}</small>`:''}</p>`).join('');
  function archive(p){
    const types={call:'通话记录',line:'消息记录',letter:'来信',mail:'邮件',exam:'志愿表',sign:'签字记录',notice:'通知'};
    const paragraphs=p.msgs?.length?p.msgs:p.text?[p.text]:[];
    const reply=p.replies?.[p.options.findIndex(o=>o.i===p.chosen)];
    return `<article class="paper cn-archive"${Number.isInteger(p.logIndex)?` data-index="${p.logIndex}"`:''}>
      <p class="eyebrow">${esc(types[p.kind]||'文书')} · ${p.age} 岁 · ${p.year} 年</p>
      <h3>${esc(p.doc||p.title)}</h3>
      ${p.from?`<p class="small muted">${esc(p.from)}</p>`:p.head?`<p class="small muted">${esc(p.head)}</p>`:''}
      <div class="ptext">${paragraphs.map(t=>`<p>${esc(t)}</p>`).join('')}</div>
      ${p.terms?.length?`<ol class="pterms">${p.terms.map(t=>`<li>${esc(t)}</li>`).join('')}</ol>`:''}
      ${reply?.say?`<p class="small">${esc(p.name)}　${esc(reply.say)}</p>`:''}
      ${reply?.reply?`<p class="small">${esc(p.from)}　${esc(reply.reply)}</p>`:''}
      ${p.choiceLabel?`<div class="phres"><span class="lbl">当时的选择</span><p>${esc(p.choiceLabel)}</p></div>`:''}
      ${p.result?.length?`<div class="phres"><span class="lbl">后来的事</span>${resultText(p.result)}</div>`:''}
      <button type="button" class="phend">返回文书列表</button>
    </article>`;
  }
  function open(p, handlers={}) {
    p={...p,options:p.options.map(o=>({...o,hint:G.CNEngine.integerStats(o.hint||'')})),...(p.terms?{terms:p.terms.filter(t=>!/本页记录游戏中的决定|正式婚姻登记另行办理|认真照顾彼此，也为未来留出余地/.test(t))}:{})};
    clear();PH.done=false;
    const modal=$('#modal'),box=$('#mPhone'),sheet=$('#mOpts');
    modal.className='modal';box.innerHTML='';sheet.innerHTML='';
    modal.setAttribute('aria-label',p.title);
    $('#mAge').textContent=`${p.age} 岁 · ${p.year} 年`;
    $('#mTitle').textContent=p.title;$('#mText').textContent=p.text;$('#mNote').textContent='';
    const hold=$('#mHold'),laterButton=$('#choiceLater');hold.hidden=false;hold.onclick=()=>{close();handlers.hold?.();};
    laterButton.hidden=false;laterButton.textContent=p.readonly?'收好 · 关闭':'稍后决定';laterButton.onclick=()=>{close();handlers.hold?.();};
    modal.oncancel=e=>{e.preventDefault();close();handlers.hold?.();};
    if(p.acknowledge){
      hold.hidden=true;
      laterButton.hidden=true;
      sheet.innerHTML=buttons(p);
      const confirm=()=>{close();handlers.next?.();};
      sheet.querySelector('button').onclick=confirm;
      modal.oncancel=e=>{e.preventDefault();confirm();};
      if(!modal.open)modal.showModal();
      return;
    }
    if(p.readonly&&p.kind!=='payslip'){
      modal.classList.add('papermode');
      box.innerHTML=archive(p);
      laterButton.hidden=true;
      const back=box.querySelector('.phend');back.onclick=()=>{close();handlers.next?.();};
      if(!modal.open)modal.showModal();
      back.focus({preventScroll:true});
      return;
    }
    const pick=(i,el)=>{
      if(PH.done)return;if(p.readonly){close();handlers.next?.();return;}PH.done=true;clearInterval(PH.ring);clearInterval(PH.clock);
      box.querySelectorAll('button[data-i]').forEach(b=>b.disabled=true);
      sheet.querySelectorAll('button').forEach(b=>b.disabled=true);
      hold.hidden=true;laterButton.hidden=true;modal.oncancel=e=>e.preventDefault();sound('click');
      const finish=()=>{const logs=handlers.resolve?.(i,p) || [];showResult(p,i,logs,handlers.next);};
      const paper=box.querySelector('.paper');
      if(paper){paper.classList.add('picked');el?.classList.add('sel');}
      if(p.kind==='exam'){el?.querySelector('.ov')?.classList.add('on');later(650,finish);}
      else if(p.kind==='sign'){
        // 仅表达确认当前选择，拒绝/维持现状不会盖上“同意”的印章。
        const decline=/暂不|暂时|继续当前|继续工作|先不|不急|保持|租房|家庭住处|继续交往|分开|坦白办不到|坚持原方案|商量简办/.test(p.options.find(o=>o.i===i)?.label || '');
        if(decline){paper.classList.add('declined');later(700,finish);}
        else{paper.querySelector('.sig').classList.add('on');later(900,()=>{paper.querySelector('.hanko').classList.add('on');sound('land');});later(1500,finish);}
      }else finish();
    };
    const bind=wrap=>wrap.querySelectorAll('button[data-i]').forEach(b=>b.onclick=()=>pick(Number(b.dataset.i),b));
    const chips=root=>{const wrap=root.querySelector('.phopts');wrap.innerHTML=buttons(p);wrap.hidden=false;bind(wrap);};
    const talk=(root,line=false)=>{
      const list=root.querySelector('.phlist');list.hidden=false;let time=250;
      (p.msgs || [p.text]).forEach((m,k)=>{
        if(line)later(time,()=>{list.insertAdjacentHTML('beforeend','<div class="bub them typing" aria-label="对方正在输入"><i></i><i></i><i></i></div>');list.scrollTop=list.scrollHeight;});
        time+=p.kind==='letter'?650:Math.min(1300,350+m.length*20);
        later(time,()=>{
          list.querySelector('.typing')?.remove();
          list.insertAdjacentHTML('beforeend',`<div class="bub them">${line&&k===0?avatar(p.from):''}<span>${esc(m)}</span>${line?`<time>${hhmm()}</time>`:''}</div>`);
          list.scrollTop=list.scrollHeight;if(line)sound('msg');
          if(k===p.noticeLine)handlers.reveal?.();
        });
        time+=180;
      });
      later(time+120,()=>chips(root));
    };
    const top=`<div class="phtop"><span>${hhmm()}</span><span class="phage">${p.age} 岁 · ${p.year} 年</span><span aria-hidden="true">▮▮▮ 🔋</span></div>`;
    if(['letter','line','call','mail'].includes(p.kind)){
      modal.classList.add('phonemode');
      if(p.kind==='letter'){
        box.innerHTML=`<div class="ph line letterwrap"><div class="ltpaper"><div class="lthead">${esc(p.from)} · 来信</div><div class="phlist ltlist" aria-live="polite"></div></div><div class="phopts lnopts" hidden></div></div>`;
        sound('msg');talk(box.firstElementChild);
      }else if(p.kind==='line'){
        box.innerHTML=`<div class="ph line">${top}<button type="button" class="lnbanner" aria-label="打开${esc(p.from)}的消息"><b>微信</b><span><em>${esc(p.from)}</em>${esc(p.msgs[0])}</span></button><div class="lnhead"><span aria-hidden="true">‹</span><b>${esc(p.from)}</b><span aria-hidden="true">☰</span></div><div class="phlist" aria-live="polite"></div><div class="phopts lnopts" hidden></div></div>`;
        const root=box.firstElementChild;let opened=false;
        const start=()=>{if(opened)return;opened=true;root.classList.add('open');talk(root,true);};
        root.querySelector('.lnbanner').onclick=start;later(1000,start);sound('msg');
      }else if(p.kind==='call'){
        box.innerHTML=`<div class="ph call ringing${p.video?' video':''}">${top}<div class="phwho">${avatar(p.from)}<b>${esc(p.from)}</b><small>${p.video?'视频通话':'手机来电'}</small><span class="phst">来电中…</span></div><div class="phlist" hidden aria-live="polite"></div><div class="phopts" hidden></div><div class="phbtns"><button type="button" class="phyes" aria-label="接听">✆<small>接听</small></button></div></div>`;
        const root=box.firstElementChild;sound('ring');let rings=0;
        PH.ring=setInterval(()=>{if(++rings>8)return clearInterval(PH.ring);sound('ring');},1600);
        root.querySelector('.phyes').onclick=()=>{
          clearInterval(PH.ring);root.classList.remove('ringing');root.classList.add('talking');root.querySelector('.phbtns').remove();sound('click');
          let sec=0;const status=root.querySelector('.phst');status.textContent='00:00';
          PH.clock=setInterval(()=>{sec++;status.textContent=`${String(Math.floor(sec/60)).padStart(2,'0')}:${String(sec%60).padStart(2,'0')}`;},1000);talk(root);
        };
      }else{
        box.innerHTML=`<div class="ph mailapp">${top}<div class="mlhead"><b>收件箱</b><span>1 封新邮件</span></div><div class="mlscroll"><div class="phlist mllist"><div class="mlitem"><span class="mlfrom">${esc(p.from)}</span><b>${esc(p.title)}</b>${p.msgs.map(m=>`<p>${esc(m)}</p>`).join('')}</div></div><div class="phopts lnopts" hidden></div></div></div>`;
        chips(box.firstElementChild);sound('msg');
      }
    }else if(['exam','sign','notice','payslip'].includes(p.kind)){
      modal.classList.add('papermode');
      if(p.kind==='exam'){
        const no=String(p.year)+String(p.age).padStart(2,'0')+'01';
        box.innerHTML=`<div class="paper exam"><div class="exhead"><span>${esc(p.head)}</span><b>${esc(p.doc)}</b></div><div class="exid"><span>登记编号<b>${no}</b></span><span>姓名<b>${esc(p.name)}</b></span></div><p class="exq"><b>${esc(p.sub)}</b>　${esc(p.text)}</p><p class="exq2">请结合自己的意愿选择一项，并确认提交。</p><ol class="exopts">${p.options.map((o,k)=>`<li><button type="button" data-i="${o.i}"><span class="ov">${k+1}</span><span class="tx">${esc(o.label)}<small>${esc(o.hint)}</small></span></button></li>`).join('')}</ol></div>`;
      }else if(p.kind==='sign'){
        box.innerHTML=`<div class="paper sign"><h3>${esc(p.doc)}</h3><p class="pdate">${p.year} 年</p><p class="ptext">${esc(p.text)}</p><ol class="pterms">${p.terms.map(t=>`<li>${esc(t)}</li>`).join('')}</ol><div class="psign"><span>签名</span><span class="sig">${esc(p.name)}</span><span class="hanko">${esc(p.surname)}</span></div><div class="popts">${buttons(p,'dosign')}</div><span class="pstamp">另作安排</span></div>`;
      }else if(p.kind==='notice'){
        box.innerHTML=`<div class="paper tsuchi"><div class="tshead"><b>${esc(p.doc)}</b><span>${p.year} 年</span></div><div class="ptext">${p.msgs.map(m=>`<p>${esc(m)}</p>`).join('')}<p class="pdate">${esc(p.from)}</p></div><div class="popts">${buttons(p)}</div></div>`;
      }else{
        box.innerHTML=`<div class="paper payslip"><div class="pshead"><b>年度收入与到账单</b><span>${p.year} 年　${esc(p.name)}</span><span>${esc(p.job)}</span></div><div class="psgrid"><div><h4>收入</h4>${p.rows.map(([label,value])=>`<p><span>${esc(label)}</span><b>${esc(value)}</b></p>`).join('')}</div><div><h4>扣除</h4>${(p.deductions || []).map(([label,value])=>`<p><span>${esc(label)}</span><b>${esc(value)}</b></p>`).join('')}</div></div><div class="psnet"><span>本年个人到账</span><b>${esc(p.net)}</b></div><div class="popts">${buttons(p)}</div></div>`;
      }
      bind(box);if(!p.readonly)sound('open');
    }else{
      sheet.innerHTML=buttons(p);bind(sheet);sound('open');
    }
    if(!modal.open)modal.showModal();
    if(p.kind==='notice'&&p.noticeLine===0)handlers.reveal?.();
  }
  function showResult(p,i,logs,next){
    const modal=$('#modal'),box=$('#mPhone'),root=box.firstElementChild;root?.classList.add('letter-complete');
    const option=p.options.find(o=>o.i===i),label=option?.label || '';
    if(root?.classList.contains('ph')){
      root.querySelector('.phopts').hidden=true;
      const list=root.querySelector('.phlist');list.hidden=false;
      const words=p.replies?.[p.options.findIndex(o=>o.i===i)];
      list.insertAdjacentHTML('beforeend',`<div class="bub me"><span>${esc(words?.say || label)}</span>${p.kind==='line'?`<time>已发送 ${hhmm()}</time>`:''}</div>`);
      if(words?.reply)list.insertAdjacentHTML('beforeend',`<div class="bub them"><span>${esc(words.reply)}</span>${p.kind==='line'?`<time>${hhmm()}</time>`:''}</div>`);
      const status=root.querySelector('.phst');if(status)status.textContent='通话结束';
    }else root?.querySelector('.popts, .exopts')?.setAttribute('hidden','');
    const res=`<div class="phres"><span class="lbl">你选择了「${esc(label)}」</span>${resultText(logs)||'<p>这个决定已经记下。</p>'}</div>`;
    if(root){const list=root.querySelector('.phlist');(list || root).insertAdjacentHTML('beforeend',res);root.insertAdjacentHTML('beforeend','<button type="button" class="phend">继续 ▸</button>');if(list){const scroll=root.querySelector('.mlscroll')||list;scroll.scrollTop=scroll.scrollHeight;}}
    else $('#mOpts').innerHTML=`${res}<button type="button" class="mnext">继续 ▸</button>`;
    const proceed=()=>{close();next?.();};
    modal.querySelector('.phend, .mnext').onclick=proceed;
    // 结果已保存；关闭只结束展示，不会再次执行选择。
    $('#mHold').hidden=false;$('#mHold').onclick=proceed;modal.oncancel=e=>{e.preventDefault();proceed();};
    $('#choiceLater').hidden=false;$('#choiceLater').textContent='收好 · 继续';$('#choiceLater').onclick=proceed;
  }
  function close(){clear();const modal=$('#modal');if(modal.open)modal.close();}
  G.CNInteractions={describe,open,close,esc};
})(typeof window!=='undefined'?window:globalThis);
