/* 中国模式界面：沿用上游的 HTML/CSS 结构、插图及像素资源。 */
(function () {
  'use strict';
  const E=window.CNEngine,D=window.CN_DATA,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const S={life:null,view:'home',paused:true,auto:false,speed:1,progress:0,tab:'fam',feedFilter:'all',feedStarred:false,feedExpanded:false,historySort:'recent',choice:null,map:null,storageWarned:false};
  const followupClock=new WeakMap();
  const KEY='1incn-v1:';
  // 自定义选择器：同一套纸色菜单，支持键盘与触控。
  const selectWidgets=new Map();
  function closeMenus(){for(const w of selectWidgets.values()){w.menu.hidden=true;w.button.setAttribute('aria-expanded','false');}}
  function selectWidget(id,items,change){
    const button=$('#'+id),menu=document.createElement('div');menu.className='cn-select-menu';menu.id=id+'List';menu.role='listbox';menu.setAttribute('aria-label',button.getAttribute('aria-label'));menu.hidden=true;button.setAttribute('aria-controls',menu.id);button.parentElement.append(menu);
    menu.innerHTML=items.map(([value,label])=>`<button type="button" role="option" data-value="${esc(value)}" aria-selected="false">${esc(label)}<span aria-hidden="true">✓</span></button>`).join('');
    const choices=[...menu.querySelectorAll('button')];
    const update=value=>{
      button.value=value;
      const [,label,selectedLabel]=items.find(item=>item[0]===value)||items[0];
      button.innerHTML=esc(selectedLabel||label)+'<span aria-hidden="true">⌄</span>';
      choices.forEach(b=>b.setAttribute('aria-selected',String(b.dataset.value===value)));
    };
    const open=()=>{closeMenus();menu.hidden=false;button.setAttribute('aria-expanded','true');};
    button.onclick=()=>{if(menu.hidden)open();else closeMenus();};
    button.onkeydown=e=>{if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();open();(choices.find(b=>b.dataset.value===button.value)||choices[0]).focus();}};
    choices.forEach((b,i)=>{b.onclick=()=>{update(b.dataset.value);closeMenus();button.focus();change(b.dataset.value);};b.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();closeMenus();button.focus();}else if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){e.preventDefault();choices[e.key==='Home'?0:e.key==='End'?choices.length-1:(i+(e.key==='ArrowDown'?1:-1)+choices.length)%choices.length].focus();}};});
    selectWidgets.set(id,{button,menu,update});update(items[0][0]);
  }
  document.addEventListener('click',e=>{if(!e.target.closest('.cn-select'))closeMenus();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenus();});
  document.addEventListener('focusin',e=>{if(!e.target.closest('.cn-select'))closeMenus();});
  document.addEventListener('click',e=>{$$('.cn-more[open]').forEach(m=>{if(!m.contains(e.target))m.open=false;});});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')$$('.cn-more[open]').forEach(m=>m.open=false);});
  if(window.ResizeObserver)new ResizeObserver(entries=>document.documentElement.style.setProperty('--hdr-h',entries[0].target.getBoundingClientRect().height+'px')).observe($('header.top'));

  function toast(t){$('#toast').textContent=t;$('#toast').hidden=false;clearTimeout(S.toastTimer);S.toastTimer=setTimeout(()=>$('#toast').hidden=true,3200);}
  const store={get(k,d){try{return JSON.parse(localStorage.getItem(KEY+k))??d;}catch{return d;}},set(k,v){try{localStorage.setItem(KEY+k,JSON.stringify(v));return true;}catch{if(!S.storageWarned){S.storageWarned=true;toast('浏览器无法保存记录，请导出这一生，或检查存储空间。');}return false;}}};
  function save(){if(S.life&&(S.life.alive||S.life.playback))store.set('current',E.serialize(S.life));}
  function saveAnnotations(){if(S.life?.alive||S.life?.playback)return save();if(!S.life)return;const past=store.get('past',[]);if(Array.isArray(past)){const i=past.findIndex(l=>l.seed===S.life.seed&&l.born.y===S.life.born.y);if(i>=0){past[i]=E.serialize(S.life);store.set('past',past);}}}
  function backupCurrent(){const current=store.get('current',null);if(!current?.alive&&!current?.playback)return;const previous=store.get('backups',[]);const backups=(Array.isArray(previous)?previous:[]).filter(l=>l.seed!==current.seed);backups.unshift(current);store.set('backups',backups.slice(0,3));}
  function openLife(raw){assetSection=null;S.life=E.hydrate(JSON.parse(JSON.stringify(raw)));if(!S.life.album&&S.life.alive&&!S.life.playback)window.CNBook?.capture(S.life);const restored=S.life.thread?.kind==='child'&&!S.life.thread.legacy&&E.restoreLegacy(S.life,store.get('past',[]));
    if(S.life.alive&&(E.settleDebts(S.life)||restored))save();S.progress=S.life.playback?.progress||0;S.paused=true;S.feedExpanded=false;if(!S.life.started&&S.life.alive){renderBirth();go('birth');}else if(S.life.alive||S.life.playback){go('life');toast('已恢复记录，点击“继续”开始。');}else{renderEnd(S.life);go('end');}}

  function showResume(){const l=store.get('current',null);const valid=E.supportedVersions.includes(l?.version)&&(l.alive||l.playback);$('#btnResume').hidden=!valid;$('#resumeInfo').hidden=!valid;$('#resumeInfo').textContent=valid?`${l.name.sei}${l.name.mei} · ${l.age} 岁 · 出生于${l.birthPref}`:'';$('#btnBorn').classList.toggle('secondary',!!valid);}
  function go(id){if(!['home','birth','life','end','data','past'].includes(id))return;if(id!=='life'){S.paused=true;CNInteractions.close();save();}closeMenus();$('#globalMenu').open=false;$('#lifeMenu').open=false;S.view=id;document.body.dataset.view=id;$('#topPlayback').hidden=id!=='life';$$('.view').forEach(v=>v.classList.toggle('active',v.id===id));if(id==='past')renderPast();if(id==='data')renderData();if(id==='home')showResume();if(S.life&&id==='life')renderLife();window.scrollTo({top:0,behavior:'instant'});}
  document.addEventListener('click',e=>{const a=e.target.closest('[data-go]');if(!a)return;e.preventDefault();go(a.dataset.go);});
  const theme=store.get('theme','light');document.documentElement.dataset.theme=theme==='dark'?'dark':'light';
  $('#themeBtn').onclick=()=>{const t=document.documentElement.dataset.theme==='light'?'dark':'light';document.documentElement.dataset.theme=t;store.set('theme',t);};
  const sound=window.Sound;
  $('#soundBtn').onclick=()=>{if(!sound)return;const enabled=!sound.enabled;sound.setEnabled(enabled);if(enabled){sound.init();sound.bgm(S.view==='home'?'home':'child');}$('#soundBtn').textContent=enabled?'♪':'♪̸';$('#soundBtn').setAttribute('aria-label',enabled?'关闭声音':'打开声音');$('#soundBtn').setAttribute('aria-pressed',String(enabled));};
  function sfx(){if(sound?.enabled)sound.sfx('click');}
  document.addEventListener('click',e=>{if(e.target.closest('button'))sfx();});
  const opened=Date.now();
  setInterval(()=>{const seconds=(Date.now()-opened)/1000;$('#cBirth').textContent=Math.floor(seconds*D.national.births/31557600).toLocaleString('zh-CN');$('#cDeath').textContent=Math.floor(seconds*D.national.deaths/31557600).toLocaleString('zh-CN');},1000);
  const project=xy=>[(xy[0]-73)*8.8,(54-xy[1])*8.8];
  function mapSVG(selected){
    if(!S.map)return `<p class="cn-empty">${S.mapFailed?'地图暂时不可用，仍可开始人生。':'正在展开地图…'}</p>`;
    let label='';
    const paths=S.map.features.map(f=>{
      const p=E.province(f.properties.name),active=f.properties.name===selected;
      const polys=f.geometry.type==='MultiPolygon'?f.geometry.coordinates:[f.geometry.coordinates];
      const d=polys.map(poly=>poly.map(ring=>ring.map((xy,i)=>`${i?'L':'M'}${project(xy).map(n=>n.toFixed(1)).join(',')}`).join('')+'Z').join('')).join('');
      if(active){const xy=project(f.properties.centroid||f.properties.center);label=`<g><circle cx="${xy[0]}" cy="${xy[1]}" r="6" fill="var(--accent)" stroke="var(--paper)" stroke-width="2"/><text class="cn-map-label" x="${xy[0]+10}" y="${xy[1]-8}">${esc(selected)}</text></g>`;}
      const alpha=p?(.12+.65*Math.sqrt(p.population/126012510)):.08;
      return `<path class="cn-province${active?' selected':''}" fill-rule="evenodd" style="fill:color-mix(in srgb,var(--accent) ${Math.round(alpha*100)}%,var(--tile))" d="${d}"><title>${esc(f.properties.name)}${p?' · 七普人口 '+(p.population/10000).toFixed(1)+' 万人':''}</title></path>`;
    }).join('');
    return `<svg viewBox="0 0 560 460" role="img" aria-label="中国省级地图${selected?'，出生于'+esc(selected):''}">${paths}${label}</svg>`;
  }
  fetch('china-map.json').then(r=>{if(!r.ok)throw Error('地图读取失败');return r.json();}).then(j=>{S.map=j;$('#homeMap').innerHTML=mapSVG();if(S.life)$('#jmap').innerHTML=mapSVG(S.life.birthPref);}).catch(()=>{S.mapFailed=true;$('#homeMap').innerHTML=mapSVG();});
  $('#homeMap').innerHTML=mapSVG();
  function seed(){return crypto.getRandomValues(new Uint32Array(1))[0];}
  function startFresh(life){
    save();backupCurrent();S.life=life;assetSection=null;
    S.progress=0;S.speed=1;S.choice=null;S.feedExpanded=false;
    if(S.tab!=='fam')$('[data-tab="fam"]').click();
    $$('[data-speed]').forEach(button=>{
      const on=button.dataset.speed==='1';
      button.classList.toggle('on',on);button.setAttribute('aria-pressed',String(on));
    });
    S.paused=!life.started||life.thread?.handoff===life.age;save();
    if(life.started){go('life');if(!S.paused)processChoices();return;}
    renderBirth();go('birth');
  }
  function newLife(options={}){
    const life=E.createLife({seed:seed(),pref:options.pref,opening:options.opening,eraYear:options.eraYear});
    life.started=false;
    startFresh(life);
  }
  function birthIntro(life){
    const lines=[];
    if(life.thread)lines.push('你是'+life.thread.source+'的'+life.thread.role+'。等到 '+(life.born.y+life.thread.sharedAge)+' 年，你们会有一段共同的经历。');
    if(life.flags.lamp)lines.push('你家住四楼。斜对门是 402，周姨经常在窗边踩缝纫机。');
    const event=CNChronicle.timeline.get(life.born.y);
    if(event&&life.born.y<CNHistory.lastYear)lines.push('那一年，'+event.title+'。收支按当年价格估算。');
    const story=$('#bStory');
    story.hidden=!lines.length;story.textContent=lines.join(' ');
    $('#nameHelp').textContent=life.thread?'沿用人生簿里这个人的姓名。':'可以保留随机姓名，也可以写下一个喜欢的名字。';
    $('#inSei').readOnly=!!life.thread;$('#inMei').readOnly=!!life.thread;
  }
  function renderBirth(){const l=S.life;$('#jmap').innerHTML=mapSVG(l.birthPref);$('#bPlace').textContent=E.birthplace(l);$('#bTime').textContent=`${l.born.y} 年 ${l.born.m} 月 ${l.born.d} 日，${l.sex==='M'?'男孩':'女孩'}，${Math.round(l.born.weight*1000).toLocaleString('zh-CN')} 克，接生地点 ${l.born.place}`;$('#birthTags').innerHTML=[...(l.birthTown?[]:[l.origin.settlement]),l.origin.family,...(isAdopted(l)?['收养家庭']:[]),'初始知识 '+Math.round(l.snaps[0]?.know??l.stats.know)+' / 100','初始社交 '+Math.round(l.snaps[0]?.social??l.stats.social)+' / 100'].map(t=>`<span>${esc(t)}</span>`).join('');$('#inSei').value=l.name.sei;$('#inMei').value=l.name.mei;$('#bFamily').innerHTML=familyRows(l,true);$('#familyMood').textContent=l.villageFamily?CNVillageFamily.summary(l):isAdopted(l)?'家里为你腾出了一个抽屉，慢慢装满属于你的东西。':['家人亲近 · 一起吃饭，慢慢长大','热热闹闹 · 屋子里有说有笑','安安静静 · 普通日子里的陪伴'][l.seed%3];birthIntro(l);CNAnimation.birth(l);}

  const yearSelect=$('#openingYear');
  yearSelect.firstElementChild.value=String(CNHistory.lastYear);
  yearSelect.firstElementChild.textContent=CNHistory.lastYear+' 年 · 今年';
  for(let year=CNHistory.lastYear-1;year>=CNHistory.startYear;year--){
    const option=document.createElement('option');
    option.value=String(year);option.textContent=year+' 年';yearSelect.append(option);
  }
  function changeYear(){
    const year=Number(yearSelect.value)||CNHistory.lastYear;
    const story=$('#openingStory');
    for(const option of story.children){
      option.disabled=option.value==='adopted'&&year<2021||option.value==='familyMemory'&&(year<2010||year>2041);
      if(option.disabled&&story.value===option.value)story.selectedIndex=0;
    }
    $('#btnBorn').textContent=year===CNHistory.lastYear?'随机出生':year+' 年出生';
    $('#yearPreview').textContent=CNHistory.preview?.(year)||'可以选 1949 年至今的任意一年。';
  }
  yearSelect.onchange=changeYear;
  changeYear();
  $('#btnBorn').onclick=()=>newLife({eraYear:Number(yearSelect.value)});
  for(const p of D.provinces){const o=document.createElement('option');o.value=p.name;o.textContent=p.name;$('#openingProvince').append(o);}
  $('#openingForm').onsubmit=e=>{e.preventDefault();newLife({eraYear:Number(yearSelect.value),pref:$('#openingProvince').value,opening:$('#openingStory').value});};
  $('#btnResume').onclick=()=>{try{openLife(store.get('current',null));}catch(e){toast(e.message||'存档无法读取，可以重新出生。');}};
  $('#btnStart').onclick=()=>{
    const l=S.life,sei=$('#inSei').value.trim(),mei=$('#inMei').value.trim();
    if(!sei||!mei){toast('请填写姓氏和名字。');return;}
    if(!isAdopted(l)&&!l.thread){
      const familySurname=l.fam.father.sei||l.name.sei;
      l.fam.father.sei=sei;
      for(const p of l.fam.siblings)if(!p.sei||p.sei===familySurname)p.sei=sei;
    }
    l.name.sei=sei;l.name.mei=mei;l.started=true;S.paused=false;S.progress=0;save();go('life');
  };
  selectWidget('selFocus',Object.keys(D.focus).map(n=>[n,n==='学习'?'学习（每年知识 +1）':n,n]),value=>{
    const life=S.life;
    if(!life?.alive||life.age<6)return;
    if(value==='事业'&&life.job&&!E.commitment(life)&&!E.freeTime(life)){
      selectWidgets.get('selFocus').update(life.focus);
      toast('今年已经排满了，明年再把重心放到事业上吧。');return;
    }
    life.focus=value;save();renderLife();
  });
  $('#chkAuto').onchange=e=>{S.auto=e.target.checked;store.set('auto',S.auto);if(!$('#modal').open&&S.life?.alive){if(S.auto)processChoices();save();renderLife();}};
  S.auto=!!store.get('auto',false);$('#chkAuto').checked=S.auto;
  $$('[data-speed]').forEach(b=>b.onclick=()=>{S.speed=Number(b.dataset.speed);$$('[data-speed]').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',String(x===b));});});
  $('#btnPlay').onclick=()=>{if(!S.life||!S.life.alive&&!S.life.playback)return;S.paused=!S.paused;if(!S.paused&&!S.life.playback)processChoices();renderLife();};
  $('#mobileDetails').onclick=()=>{S.paused=true;$('#lifeMenu').open=false;renderControls();document.querySelector('.cn-side').scrollIntoView({behavior:'auto',block:'start'});};
  $('#mobileDetailsCompact').onclick=$('#mobileDetails').onclick;
  $('#backToLife').onclick=()=>document.querySelector('.lifehead').scrollIntoView({behavior:'auto',block:'start'});
  function renderControls(){const l=S.life;$('#btnPlay').disabled=!l||!l.alive&&!l.playback;$('#btnPlay').textContent=S.paused?'继续':'暂停';$('#btnNote').disabled=!l?.alive;$('#btnAssets').hidden=!l||l.age<6;$('#btnAssets').disabled=!l?.alive;$('#selFocus').disabled=!l?.alive;$('#selFocusList [data-value="事业"]').hidden=!!l?.retired;if(l?.retired&&l.focus==='事业'){l.focus='平衡';selectWidgets.get('selFocus').update(l.focus);}$('#focusControl').hidden=!l||l.age<6;$('#chkAuto').disabled=!l?.alive;$('#yearFill').style.width=Math.min(100,S.progress*100)+'%';$('#yearMonth').textContent=Math.min(12,Math.floor(S.progress*12)+1)+' 月';}
  function resolveDecision(d,i,p=CNInteractions.describe(S.life,d)){
    const l=S.life,start=l.log.length;
    E.resolve(l,d,i);
    const result=l.log.slice(start),record=l.choices[l.choices.length-1];
    if(record?.id===d.id)record.presentation={...p,result:result.map(e=>({t:e.effect?e.t+'（'+e.effect+'）':e.t}))};
    S.choice=null;save();renderLife();return result;
  }
  function processChoices(){const l=S.life;if(!l?.alive||l.playback)return false;for(let n=0;n<32;n++){const d=E.pendingDecisions(l)[0];if(!d)return true;if(S.auto&&!d.acknowledge&&!/^(sharedMeeting$|lamp|homeKey|together_|pursuitEnd_|history_|out_|relationship_|sameConfession$|proposal_|marriage(?:_|$)|children(?:_|$)|postgrad$|graduateResult_|graduationParent_|jobParent_)/.test(d.id)){resolveDecision(d,E.autoChoice(l,d));continue;}showChoice(d);return false;}throw Error('选择循环超出范围');}
  function renderEncounter(life){
    const box=$('#encounter');
    const decision=life.alive&&life.playback&&!S.auto?E.pendingDecisions(life)[0]:null;
    box.hidden=!CNThreads.optional(decision);
    if(box.hidden){delete box.dataset.decision;box.replaceChildren();return;}
    box.dataset.decision=decision.id;
    box.innerHTML=`<div class="cn-encounter-heading"><b>${esc(decision.title)}</b><button class="cn-link" type="button" data-pass>略过</button></div>
      <p>${esc(decision.text)}</p>
      <div class="cn-options">${decision.options.map(option=>`<button type="button" class="ghost small" data-encounter="${option.i}">${esc(option.label)}<small>${esc(option.hint)}</small></button>`).join('')}</div>
      <small class="muted">可以暂停想一想。到年底还没选，这件小事就过去了。</small>`;
  }
  function finishEncounter(life){
    const box=$('#encounter');
    if(box.hidden||!life.alive||S.auto)return;
    const decision=E.pendingDecisions(life)[0];
    if(decision?.id===box.dataset.decision)CNThreads.pass(life,decision);
  }
  $('#encounter').onclick=event=>{
    const button=event.target.closest('button');
    const life=S.life;
    if(!button||!life?.playback)return;
    const decision=E.pendingDecisions(life)[0];
    if(!CNThreads.optional(decision)||decision.id!==$('#encounter').dataset.decision){renderEncounter(life);return;}
    if(button.hasAttribute('data-pass')){CNThreads.pass(life,decision);save();renderLife();return;}
    if(button.hasAttribute('data-encounter'))resolveDecision(decision,Number(button.dataset.encounter));
  };
  function advance(manual=false){
    const l=S.life;if(!l||S.view!=='life'||document.querySelector('dialog[open]'))return;
    if(l.playback){finishEncounter(l);CNPlayback.update(l,1);CNPlayback.finish(l);renderLife();if(!l.alive){complete(l);return;}}
    if(!l.alive)return;
    if(!processChoices()){save();renderLife();return;}
    const start=l.log.length,prior=l.album?.last;if(!E.step(l))return;CNPlayback.start(l,start);if(prior)l.playback.prior=prior;S.progress=0;save();renderLife();
  }
  function showChoice(d){
    S.choice=d;
    if(d.acknowledge){
      CNInteractions.open(CNInteractions.describe(S.life,d),{next:()=>{resolveDecision(d,0);processChoices();}});
      return;
    }
    CNInteractions.open(CNInteractions.describe(S.life,d),{
      resolve:(i,p)=>resolveDecision(d,i,p),
      next:()=>{processChoices();save();},
      hold:holdChoice,
      reveal:()=>{if(d.reveal?.()){save();renderLife();}}
    });
  }
  function holdChoice(){S.paused=true;S.choice=null;renderControls();save();toast('选择已保留，点击顶部“继续”再决定。');}
  const stats=[['health','健康','#5c8a5a'],['happy','心情','#c77b54'],['know','知识','#497aaa'],['social','社交','#8d70a2']];
  function renderLife(){const l=S.life;if(!l)return;
    $('#lName').textContent=E.nameOf(l);$('#lWhere').textContent=`${l.sex==='M'?'男':'女'}，出生于${E.birthplace(l)}${E.sameHome(l)?'':'，现居'+E.trailPlace(l,{age:l.age,...CNEconomy.address(l)})}`;$('#lStatus').textContent=E.statusLabel(l);
    $('#lAge').textContent=l.age;$('#lYear').textContent=l.year+'年';$('#sbAge').textContent=l.age;$('#sbYear').textContent=l.year+'年';$('#sbChar').innerHTML=CN_PIXEL.pixelChar(l);
    selectWidgets.get('selFocus').update(l.focus);
    $('#stats').innerHTML=stats.map(([k,n,c])=>`<div class="stat"><span class="lbl">${n}</span><b>${Math.round(l.stats[k])}</b><div class="bar"><i style="width:${l.stats[k]}%;background:${c}"></i></div></div>`).join('');
    const pooled=l.wallet?.mode==='joint',combined=CNEconomy.takeHome(l)+(pooled?CNWealth.spouseNet(l):0);
    $('#money').innerHTML=CNLocal.isDependent(l)?'<div>日常开支由家庭承担</div>':`<div>${pooled?'家庭年到手':l.retired?'年养老金':'年收入'}<b>${esc(E.money(pooled?combined:CNEconomy.earned(l)))}</b></div><div>${pooled?'家庭月到手':l.retired?'每月养老金':'折合每月'}<b>${esc(E.money((pooled?combined:CNEconomy.earned(l))/12))}</b></div><div>${l.savings>=0?(l.wallet?.mode==='joint'?'家庭存款':'存款'):'现金缺口'}<b>${esc(E.money(Math.abs(l.savings)))}</b></div>${l.debt?`<div>借款<b>${esc(E.money(l.debt))}</b></div>`:''}`;
    $('#btnChronicle').hidden=!l.log.some(row=>row.c==='history');
    const showActions=l.alive&&l.age>=6&&!CNCareerArcs.confined(l);
    $('#today').hidden=!showActions;
    if(showActions)$('#btnGoal').textContent=CNPursuits.summary(l)||'我想做点什么';
    renderEncounter(l);renderFeed();(window.CNTheatre?.active?CNTheatre:CNAnimation).update(l);renderSide();renderPrivate();renderControls();
  }
  const iconFor={birth:'baby',family:'family',school:'school',work:'work',choice:'turn',money:'coin',health:'hospital',death:'candle',story:'leaf',note:'book',action:'leaf'};
  function icon(c){const il=window.ILLUST||{};return il[iconFor[c]]||il.book||il.family||'';}
  function renderFollowup(row,l,index){
    let message=row.querySelector('.cn-followup');
    const info=window.CNFollowups?.detail(l,index);
    if(!info){message?.remove();return;}
    if(!message){
      message=document.createElement('details');
      message.className='cn-followup';
      message.innerHTML='<summary>读消息</summary><div class="cn-followup-body"></div>';
      row.append(message);
    }
    const key=JSON.stringify(info);
    if(message.dataset.content===key)return;
    message.dataset.content=key;
    message.querySelector('.cn-followup-body').innerHTML=
      `<p><strong>${esc(info.from)}</strong></p><p>${esc(info.body)}</p>`+
      (info.result?`<p class="cn-followup-result">${esc(info.result)}</p>`:'')+
      (info.replies.length?`<p class="small muted">可在 ${info.until} 岁这一年结束前回复。</p><div class="cn-followup-replies">`+info.replies.map(o=>
        `<button type="button" class="ghost small" data-followup-reply="${esc(o.id)}">${esc(o.label)}<small>${esc(o.hint)}</small></button>`).join('')+'</div>':'');
  }
  function renderFeed(){const l=S.life;if(!l)return;
    const list=l.log.map((e,i)=>({...e,index:i})).filter(e=>CNPlayback.visible(l,e.index));
    const ages=[...new Set(list.map(e=>e.age))].sort((a,b)=>b-a),shown=S.feedExpanded?ages:ages.slice(0,8);
    const root=$('#feed'),key=[l.seed,l.born.y,l.name.sei,l.name.mei].join(':');
    if(root.dataset.lifeKey!==key){root.replaceChildren();root.dataset.lifeKey=key;}
    const years=new Map([...root.children].map(n=>[Number(n.dataset.age),n]));let cursor=root.firstElementChild;
    for(const a of shown){
      let year=years.get(a);if(!year){year=document.createElement('li');year.className='yearmark';year.dataset.age=a;year.append(document.createTextNode(`${l.born.y+a} 年 · ${a} 岁`));const sub=document.createElement('ol');sub.className='feed sub';year.append(sub);}
      if(year!==cursor)root.insertBefore(year,cursor);cursor=year.nextElementSibling;years.delete(a);
      const sub=year.querySelector('ol'),rows=new Map([...sub.children].map(n=>[Number(n.dataset.index),n]));let rowCursor=sub.firstElementChild;
      for(const e of list.filter(e=>e.age===a).reverse()){
        let row=rows.get(e.index);if(!row){row=document.createElement('li');row.dataset.index=e.index;row.innerHTML=`<button class="star" data-star="${e.index}"></button><span class="a">${a} 岁</span><span class="ic" aria-hidden="true">${icon(e.c)}</span><span class="tw"></span>`;}
        row.className=`${e.tone} ${e.c}${e.star?' starred':''}${row.classList.contains('pxnow')?' pxnow':''}`;const star=row.querySelector('.star');star.textContent=e.star?'★':'☆';star.setAttribute('aria-label',(e.star?'取消收藏':'收藏')+'这一刻');star.setAttribute('aria-pressed',String(!!e.star));
        const words=row.querySelector('.tw');if(words.dataset.story!==e.t || words.dataset.effect!==(e.effect||'')){
          words.textContent=e.t;
          if(e.c==='history'&&CNChronicle.timeline.has(e.year)){
            const marker=document.createElement('button');
            marker.type='button';marker.className='cn-year-link';marker.dataset.year=e.year;
            marker.textContent=CNChronicle.timeline.get(e.year).category+' ›';
            marker.setAttribute('aria-label','打开 '+e.year+' 年的年代记录');
            words.insertBefore(marker,words.firstChild);
          }
          words.dataset.story=e.t; words.dataset.effect=e.effect||'';
          if(e.effect){const small=document.createElement('small');small.className='cn-choice-effect';small.textContent=E.integerStats(e.effect);words.append(small);}
        }
        renderFollowup(row,l,e.index);
        if(row!==rowCursor)sub.insertBefore(row,rowCursor);rowCursor=row.nextElementSibling;rows.delete(e.index);
      }
      rows.forEach(n=>n.remove());
    }
    years.forEach(n=>n.remove());
    if(!shown.length&&!root.children.length){const empty=document.createElement('li');empty.textContent='这里还没有记录。想记住的瞬间，可以点旁边的星星收藏。';root.append(empty);}
    $('#feedMore').hidden=S.feedExpanded||ages.length<=8;
    $('#feedMore button').textContent=`翻看更早的 ${Math.max(0,ages.length-8)} 个年份`;
    const message=window.CNFollowups?.recent(l);
    $('#followupReminder').hidden=!message;
    if(message&&l.playback&&message.age===l.age&&followupClock.get(l)?.index!==message.logIndex){
      followupClock.set(l,{index:message.logIndex,until:performance.now()+12000});
    }
  }
  $('#btnFollowup').onclick=()=>{
    const message=window.CNFollowups?.recent(S.life);
    if(!message)return;
    let detail=$(`#feed li[data-index="${message.logIndex}"] .cn-followup`);
    if(!detail){
      S.feedExpanded=true;renderFeed();
      detail=$(`#feed li[data-index="${message.logIndex}"] .cn-followup`);
    }
    if(detail){detail.open=true;detail.querySelector('summary')?.focus();detail.scrollIntoView?.({block:'nearest'});}
  };
  function readyToAdvance(now){
    if(S.speed<6)return true;
    const hold=followupClock.get(S.life);
    return !hold||now>=hold.until||window.CNFollowups?.recent(S.life)?.logIndex!==hold.index;
  }
  $('#feedMore').onclick=()=>{S.feedExpanded=true;renderFeed();};
  function openChronicle(year){
    const dialog=$('#yearDialog');
    $('#lifeMenu').open=false;
    $('#impactOnly').checked=false;
    $('#years').innerHTML=CNViews.chronicle(S.life);
    dialog.showModal();
    const row=year&&$('#years [data-entry="'+year+'"]');
    if(row){
      row.open=true;
      dialog.scrollTop=row.offsetTop-dialog.querySelector('header').offsetHeight-24;
    }else dialog.scrollTop=0;
  }
  $('#btnChronicle').onclick=()=>openChronicle();
  $('#closeChronicle').onclick=()=>$('#yearDialog').close();
  $('#impactOnly').onchange=event=>{
    $('#years').innerHTML=CNViews.chronicle(S.life,event.target.checked);
    $('#yearDialog').scrollTop=0;
  };
  $('#feed').onclick=e=>{
    const marker=e.target.closest('[data-year]');
    if(marker){openChronicle(Number(marker.dataset.year));return;}
    const reply=e.target.closest('[data-followup-reply]');
    if(reply){
      const row=reply.closest('[data-index]');
      const result=E.transact(S.life,'replyFollowup',{logIndex:Number(row.dataset.index),option:reply.dataset.followupReply});
      if(result.ok){save();renderLife();row.querySelector('.cn-followup summary')?.focus({preventScroll:true});}
      else {renderFeed();toast(result.message);}
      return;
    }
    const star=e.target.closest('[data-star]');
    if(star){
      const row=S.life?.log[Number(star.dataset.star)];
      if(row){row.star=!row.star;saveAnnotations();renderFeed();renderSide();}
    }
    if(e.target.closest('[data-more]')){S.feedExpanded=true;renderFeed();}
  };

  const isAdopted=l=>l.thread?.adopted||['adopted','historical'].includes(l.careStory?.kind);
  function incomeContext(l) {
    const data=CNHousehold.provinces[l.birthPref];
    if(l.fam.incomeModel==='historical')return '<p class="small muted">早年的家庭收入按当地工种和年景估算，金额按当年价格估算。</p>';
    if(l.fam.incomeModel!=='province2025' || !data) return '';
    if(l.born.y<2025)return ' · 按出生年份、家乡和父母的生计估算';
    if(l.birthTown)return ' · 镇区收入按本省城乡家庭收入估算';
    const rural=l.origin.settlement!=='城区', mean=rural?data.rural:data.urban;
    return `<details class="cn-income-context"><summary>这个数怎么算的？</summary><p>2025 年${esc(l.birthPref)}${rural?'农村':'城镇'}居民人均年可支配收入为 ${mean.toLocaleString('zh-CN')} 元。游戏按城镇三份、农村两份半人均收入折算，再考虑家里的生计和收入差异。这家人的收入折合全家每月约 ${Math.round(l.fam.parentHH/12).toLocaleString('zh-CN')} 元。</p><a href="${esc(data.url)}" target="_blank" rel="noopener">查看本省数据来源</a></details>`;
  }
  function parentLabel(life,key){
    const parent=life.fam[key];
    if(parent.unrecorded)return '另一位家长';
    if(parent.parentSex?parent.parentSex==='F':key==='mother')return isAdopted(life)?'养母':'母亲';
    return isAdopted(life)?'养父':'父亲';
  }
  function familyRows(l,birth=false){const f=l.fam,parentCare=window.CNParentCare?.summary(l);
    if(!birth&&window.CNMissingChild?.separated(l))return '<dt>家里人</dt><dd>工作人员还在找</dd><dt>目前住处</dt><dd>'+esc(l.city)+'的临时安置点</dd>';
    const parent=key=>{
      const p=f[key];
      if(!p||p.unrecorded)return '暂无记录';
      const seenAlive=p.alive||CNHousehold.pendingDeath(l,key);
      const info=seenAlive?(p.age0+l.age)+' 岁 · '+esc(p.job.title)+(birth?'':' · 健康 '+Math.round(p.health??75)):'享年 '+(p.deathAge??p.age0+l.age)+' 岁';
      return `${esc((p.sei||'')+p.name)} · ${info}`;
    };
    const home=birth?f.home:CNFamily.residence(l);
    const studying=['grad','univ','college'].includes(l.edu.stage);
    const academic=window.CNAcademics?.report(l);
    return `${l.birthVillage||l.birthTown?`<dt>老家</dt><dd>${esc(E.birthplace(l))}</dd>`:''}${l.villageFamily?`<dt>家庭生计</dt><dd>${esc(CNVillageFamily.summary(l))}</dd>`:''}<dt>家庭住处</dt><dd>${esc(home)}${f.estate?.keptVillageHome?' · 家人共同保留老屋':''}</dd><dt>${parentLabel(l,'father')}</dt><dd>${parent('father')}</dd><dt>${parentLabel(l,'mother')}</dt><dd>${parent('mother')}</dd>${birth?`<dt>家庭年可支配收入</dt><dd>约 ${esc(E.money(f.father.unrecorded||f.mother.unrecorded?CNHousehold.currentIncome(l):f.parentHH))}${incomeContext(l)}</dd><dt>兄弟姐妹</dt><dd>${f.siblings.length?f.siblings.map(s=>esc((s.sei||l.name.sei)+s.name)+'（'+s.age+'岁）').join('、'):'暂时是家里唯一的孩子'}</dd>`:`<dt>学历 / 学习</dt><dd>${esc(studying?l.edu.label:l.eduDone?CNEconomy.completedDegree(l):l.edu.label)}${studying&&l.edu.school?' · '+esc(l.edu.school):''}${l.edu.major?' · '+esc(l.edu.major):''}${academic?' · '+esc(academic):''}</dd><dt>伴侣</dt><dd>${esc(l.spouse?.name||l.partner?.name||'暂无')}${l.spouse?(l.spouse.union==='partnership'?' · 同性伴侣':' · 已婚'):l.partner?.distance?' · 异地 '+esc(l.partner.distance.city):l.partner?l.partner.sex===l.sex?' · 同性恋人':' · 交往中':''}${l.partner&&CNFamily.partnerHome(l)?'<br>'+esc(CNFamily.partnerHome(l).text):''}</dd><dt>孩子</dt><dd>${l.kids.length?l.kids.map(k=>esc(k.name)+(k.wedding?' · 已婚':'')+(k.provided?.house?' · 已置房':'')+(k.provided?.car?' · 有车':'')+(k.adopted?' · 领养':'')+(k.alive===false?'（已故）':'（'+(l.age-k.birthAge)+'岁）')+(k.interest?' · '+esc(k.interest):'')+(k.nextStep?' · '+esc(CNFamily.childStatus(k)):'')+(k.alive!==false&&l.age-k.birthAge<18&&k.know!=null?' · 知识 '+k.know+' · 社交 '+k.social:'')).join('、'):'暂无'}</dd>${l.kids.some(k=>k.grandchild)?`<dt>孙辈</dt><dd>${l.kids.filter(k=>k.grandchild).map(k=>esc(k.grandchild.name)+'（'+(l.age-k.grandchild.birthAge)+'岁）').join('、')}</dd>`:''}<dt>兄弟姐妹</dt><dd>${f.siblings.length?f.siblings.map(s=>esc((s.sei||l.name.sei)+s.name)+(s.alive===false?'（已故）':'（'+(s.age+l.age)+'岁）')).join('、'):'暂无'}</dd>${parentCare?`<dt>父母照护</dt><dd>${esc(parentCare)}</dd>`:''}<dt>联系人</dt><dd>${l.friends.filter(p=>l.age>=CNSociety.firstSeen(p)&&!CNSociety.isPartnerContact(l,p)).map(p=>esc(CNSociety.personLabel(p,l))+(p.alive?'':'（已故）')).join('、')||'还在慢慢认识世界'}</dd><dt>兴趣</dt><dd>${esc(l.hobbies.join('、')||'慢慢探索中')}</dd>${l.age>=6?`<dt>生活重心</dt><dd>${esc(l.focus)}</dd>`:''}`}`;
  }

  function personIntro(life){
    const trait=CNPeople.trait(life);
    const lines=[CNEras.summary(life),life.thread&&'你是'+life.thread.source+'的'+life.thread.role];
    return `<div class="cn-intro"><b>${esc(trait.name)}</b>　${esc(trait.detail)}
      <small>${esc(lines.filter(Boolean).join(' · '))}</small></div>`;
  }
  function renderSide(){
    const l=S.life;
    const panes={
      fam:()=>`<h3>身边的人，日常的事</h3>${personIntro(l)}<dl class="famlist">${familyRows(l)}</dl>`,
      map:()=>`<h3>这一生，走过哪里</h3><div class="cn-trail">${l.trail.map(t=>`<p><small class="muted">${t.age} 岁 · ${l.born.y+t.age} 年</small><br>${esc(E.trailPlace(l,t))}${t.age===0?' · 出生':''}</p>`).join('')}</div>`,
      curve:()=>lifeCurves(l),
      budget:()=>CNViews.budget(l),
      badges:()=>CNViews.badges(l),
      peers:()=>CNViews.peers(l)
    };
    $('#tab-'+S.tab).innerHTML=panes[S.tab]();
  }
  function lifeCurves(l){
    const snaps=l.snaps.filter(Boolean),assetColor='#725037';
    const asset=snaps.filter(s=>Number.isFinite(s.netWorth));
    if(asset.at(-1)?.age!==l.age)asset.push({age:l.age,netWorth:E.assetTotals(l).netWorth});
    const ranges=asset.map(s=>s.netWorth);
    const min=Math.min(0,...ranges),max=Math.max(0,...ranges);
    function graph(rows,series,ticks,low,high,label,format){
      const x=age=>72+age/Math.max(1,l.age)*250;
      const y=value=>140-(value-low)/Math.max(1,high-low)*120;
      const grid=ticks.map(v=>`<line x1="72" y1="${y(v)}" x2="322" y2="${y(v)}" stroke="var(--line)"/><text x="66" y="${y(v)+4}" text-anchor="end">${esc(format(v))}</text>`).join('');
      const curves=series.map(([key,,color])=>{
        const points=rows.filter(s=>Number.isFinite(s[key]));
        if(!points.length)return '';
        const last=points.at(-1);
        return `<polyline points="${points.map(s=>`${x(s.age)},${y(s[key])}`).join(' ')}" fill="none" stroke="${color}" stroke-width="2"/><circle cx="${x(last.age)}" cy="${y(last[key])}" r="2.5" fill="${color}"/>`;
      }).join('');
      return `<svg class="cn-chart" viewBox="0 0 350 166" role="img" aria-label="${label}">${grid}${curves}<text x="72" y="160">0 岁</text>${l.age?`<text x="322" y="160" text-anchor="end">${l.age} 岁</text>`:''}</svg>`;
    }
    const legend=stats.map(([,label,color])=>`<span><i aria-hidden="true" style="background:${color}"></i>${label}</span>`).join('');
    const assets=graph(asset,[['netWorth','资产净值',assetColor]],min===max?[0]:[min,Math.round((min+max)/2),max],min,max,'各年龄的资产净值',E.money);
    return `<h3>成长曲线</h3>${graph(snaps,stats,[0,50,100],0,100,'各年龄的健康、心情、知识和社交',String)}<p class="cn-curve-legend small">${legend}</p>
      <h4>资产净值 <span class="muted">${esc(E.money(asset.at(-1).netWorth))}</span></h4>${assets}${asset.length<snaps.length?'<p class="small muted">早期存档从恢复游玩时开始记录资产净值。</p>':''}`;
  }

  $$('[data-tab]').forEach((b,i,all)=>{b.onclick=()=>{S.tab=b.dataset.tab;renderSide();all.forEach(x=>{const active=x===b;x.classList.toggle('active',active);x.setAttribute('aria-selected',String(active));x.tabIndex=active?0:-1;});$$('.tabpane').forEach(x=>x.classList.toggle('active',x.id==='tab-'+S.tab));};b.tabIndex=i===0?0:-1;b.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const next=e.key==='Home'?0:e.key==='End'?all.length-1:(i+(e.key==='ArrowRight'?1:-1)+all.length)%all.length;all[next].click();all[next].focus();};});

  function renderPrivate(){const l=S.life,o=E.privateOptions(l);$('#privateMatters').hidden=!o.length;if(!o.length)return;const q=l.queer;$('#privateMatters').innerHTML=`<p class="eyebrow">心里的事，按自己的节奏</p><h3>真实的自己</h3><p class="small muted">喜欢谁、向谁说，都是你自己的事。保留隐私也是一种选择。</p><div class="cn-private-actions">${o.map(x=>`<button class="ghost small" data-private="${x.id}" ${x.disabled?'disabled':''}>${esc(x.disabled?x.id==='friends'?'朋友已知情':x.id==='family'?'家人已知情':'已公开身份':x.label)}</button>`).join('')}</div>${q.out.family==='strained'?'<p class="small muted">和家人的关系还在磨合中，给彼此一点空间。</p>':''}`;}
  $('#privateMatters').onclick=e=>{const b=e.target.closest('[data-private]');if(!b)return;S.paused=true;if(E.requestPrivate(S.life,b.dataset.private)){save();const d=E.pendingDecisions(S.life)[0];if(d)showChoice(d);renderControls();}};
  let assetIntent=null,assetSection=null;
  function clearAssetIntent(){if(assetIntent?.button){assetIntent.button.innerHTML=assetIntent.html;assetIntent.button.removeAttribute('data-confirming');assetIntent.button.removeAttribute('aria-describedby');}$('#assetInlineHint')?.remove();assetIntent=null;}
  let moneyPage='overview';
  function renderAssets(section=assetSection,reset=false){
    clearAssetIntent();
    const dialog=$('#assetDialog'),body=$('#assetBody'),tabs=$('#assetTabs'),life=S.life;
    const scroll=reset?0:dialog.scrollTop;
    const detailKey=d=>d.dataset.openKey||d.querySelector('summary')?.textContent.trim();
    const open=new Set(reset?[]:[...body.querySelectorAll('details[open]')].map(detailKey));
    const sections=CNViews.assetSections(life);
    const selected=sections.find(s=>s.id===section)||sections[0];
    assetSection=selected.id;
    const balance=CNLocal.isDependent(life)?'<span>日常开支由家庭承担</span>':
      `<span>${life.wallet?.mode==='joint'?'家庭存款':life.wallet?'可用存款':'存款'}</span><b>${esc(E.money(life.savings))}</b>`;
    $('#assetSummary').innerHTML=balance;
    $('#assetResult').hidden=true;
    const booked=[E.commitment(life),...(life.calendar?.used||[])].filter(Boolean);
    $('#assetTime').hidden=sections.length===1;
    const travel=(window.CNLiving?.time(life)||0)-Number(life.living?.helper===life.age);
    const bonus=(travel?' · 通勤 '+(travel>0?'+1':'−1'):'')+(life.living?.helper===life.age?' · 钟点工 +1':'');
    $('#assetTime').textContent='今年还剩 '+E.freeTime(life)+' 个空档'+bonus+(booked.length?' · 已安排 '+booked.join('、'):' · 每年基础 2 个');
    if(reset||!tabs.children.length){
      tabs.hidden=sections.length===1;
      tabs.innerHTML=sections.map(s=>`<button type="button" data-section="${s.id}" aria-controls="assetBody">${s.label}</button>`).join('');
    }
    tabs.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.section===selected.id)));
    body.setAttribute('aria-label',selected.label);
    body.innerHTML=selected.render(selected.id==='money'?moneyPage:undefined);
    for(const button of body.querySelectorAll('[data-asset]')){
      const args=JSON.parse(button.dataset.args||'{}');
      const degree=button.dataset.asset==='study'&&args.id==='degree';
      if(!E.timeCost(button.dataset.asset,args)&&!degree)continue;
      button.append(document.createTextNode(degree?' · 进修期间每年占 1 个空档':' · 1 个空档'));
      if(!E.freeTime(life)&&!(degree&&E.commitment(life)))button.disabled=true;
    }
    body.querySelectorAll('details').forEach(d=>{if(open.has(detailKey(d)))d.open=true;});
    dialog.scrollTop=scroll;
  }
  $('#assetTabs').onclick=e=>{
    const tab=e.target.closest('[data-section]');
    if(!tab||tab.dataset.section===assetSection)return;
    moneyPage='overview';renderAssets(tab.dataset.section,true);
    $('#assetTabs').querySelector('[aria-pressed="true"]')?.focus();
  };
  $('#btnGoal').onclick=()=>{assetSection='pursuit';$('#btnAssets').click();};
  $('#btnContacts').onclick=()=>{assetSection='people';$('#btnAssets').click();};
  $('#btnAssets').onclick=()=>{
    if(!S.life?.alive||S.life.age<6)return;
    closeMenus();$('#lifeMenu').open=false;moneyPage="overview";
    renderAssets(assetSection,true);$('#assetDialog').showModal();$('#assetClose').focus();
  };
  $('#assetClose').onclick=()=>$('#assetDialog').close();$('#assetDialog').onclose=clearAssetIntent;
  $('#assetBody').onsubmit=e=>{
    if(e.target.id!=='interestPlan')return;
    e.preventDefault();
    const result=E.transact(S.life,'exploreInterest',{name:$('#interestName').value});
    if(result.ok){save();renderLife();renderAssets();}
    toast(result.message);
  };
  $('#assetBody').addEventListener('change',e=>{if(e.target.id==='carPaint')clearAssetIntent();});
  $('#assetBody').onclick=e=>{
    const page=e.target.closest('[data-funds]');
    if(page){moneyPage=page.dataset.funds;renderAssets('money',true);$('#assetBody [aria-current="page"]')?.focus({preventScroll:true});return;}
    const b=e.target.closest('[data-asset]');if(!b||b.disabled)return;
    if(assetIntent?.button===b){const {action,args}=assetIntent;clearAssetIntent();b.disabled=true;const result=E.transact(S.life,action,args);if(result.ok){save();renderLife();}renderAssets();
      $('#assetResult').hidden=false;$('#assetResult').textContent=result.message;
      return;
    }
    clearAssetIntent();assetIntent={button:b,html:b.innerHTML,action:b.dataset.asset,args:JSON.parse(b.dataset.args||'{}')};if(b.dataset.asset==='buyCar')assetIntent.args.paint=$('#carPaint')?.value;const label=b.textContent;b.textContent=(assetIntent.args.acceptRisk?'确认继续 · ':'确认 ')+label;b.dataset.confirming='true';
    const hint=document.createElement('p');hint.id='assetInlineHint';hint.className='cn-inline-confirm';hint.setAttribute('role','status');hint.textContent=(b.dataset.confirm||'确认这项安排。')+' 再次点击当前按钮确认。';b.setAttribute('aria-describedby',hint.id);b.parentElement.insertBefore(hint,b.nextSibling);
  };
  function openDocuments(){
    if(!S.life)return;S.paused=true;$('#lifeMenu').open=false;renderControls();const l=S.life;
    const records=l.choices.filter(c=>c.presentation&&c.presentation.kind!=='sheet').slice().reverse();
    $('#correspondenceBody').innerHTML=(l.finances?'<button type="button" id="readPayslip">年度收入与到账单<small>查看当前账本生成的文书</small></button>':'')+(records.map((c,i)=>`<button type="button" data-record="${i}">${esc(c.presentation.title)}<small>${c.age} 岁 · ${esc(c.presentation.from || c.presentation.doc || '人生中的决定')}</small></button>`).join('')||'<p class="small muted">这段人生的来信、消息和文书会留在这里。</p>');
    $('#correspondenceDialog').showModal();
    $$('[data-record]').forEach(b=>b.onclick=()=>{
      const c=records[Number(b.dataset.record)],p=c.presentation;$('#correspondenceDialog').close();
      const record=l.log[c.logIndex];
      CNInteractions.open({...p,readonly:true,chosen:c.option,choiceLabel:c.label,logIndex:c.logIndex,
        result:p.result?.length?p.result:record?[record]:[]},{next:openDocuments,hold:openDocuments});
    });
    if($('#readPayslip'))$('#readPayslip').onclick=()=>{
      const f=l.finances,p={kind:'payslip',title:'年度收入与到账单',age:l.age,year:l.year,name:E.nameOf(l),job:l.job?.title || (l.retired?'退休收入':'本年收入'),rows:[['账本个人税前收入',E.money(f.gross || 0)],['伴侣共同投入',E.money(f.spousePay || 0)]],deductions:[['薪酬扣除',E.money(Math.max(0,(f.gross || 0)-(f.pay || 0)))]],net:E.money(f.pay || 0),readonly:true,options:[{i:0,label:'收好这页账单'}]};
      $('#correspondenceDialog').close();CNInteractions.open(p,{next:openDocuments,hold:openDocuments});
    };
  }
  $('#btnLetters').onclick=openDocuments;$('#correspondenceClose').onclick=()=>$('#correspondenceDialog').close();
  let noteWasPaused=true;
  $('#btnNote').onclick=()=>{if(!S.life?.alive)return;noteWasPaused=S.paused;S.paused=true;$('#noteTitle').textContent=`${S.life.age} 岁，记下这一刻`;$('#noteText').value='';$('#noteDialog').showModal();renderControls();};
  $('#noteCancel').onclick=()=>$('#noteDialog').close();
  $('#noteDialog').onclose=()=>{S.paused=noteWasPaused;renderControls();};
  $('#noteSave').onclick=()=>{const t=$('#noteText').value.trim();if(!t){toast('先写下一点想法吧。');return;}const l=S.life;l.notes.push({age:l.age,t});l.log.push({age:l.age,year:l.year,c:'note',t:'「'+t+'」',tone:'note',note:''});save();renderFeed();$('#noteDialog').close();toast('已记在这一生里。');};
  function complete(l){S.paused=true;if(!l.archived){const raw=store.get('past',[]);const past=(Array.isArray(raw)?raw:[]).filter(x=>x.seed!==l.seed);const copy=E.serialize(l);copy.archived=true;past.unshift(copy);if(store.set('past',past.slice(0,30))){l.archived=true;store.set('current',null);}else store.set('current',E.serialize(l));}renderEnd(l);go('end');}

  function replayLinks(life){
    const cast=CNThreads.cast(life);
    if(!cast.length)return '';
    const current=cast.filter(p=>!p.rewind).sort((a,b)=>Number(b.kind==='child')-Number(a.kind==='child'));
    const earlier=cast.filter(p=>p.rewind);
    const card=p=>`<button type="button" class="cn-perspective" data-person="${esc(p.id)}">
      <b>${esc(p.name)}</b> <span>${esc(p.role)} · ${p.age} 岁</span><small>${p.rewind?'回到':'接着玩 · '}${p.at} 年</small></button>`;
    return `<section class="cn-replay"><h3>换个人，接着过</h3><p class="small muted">保留这一生的记录。之前没记下的经历由游戏模拟。${current.some(p=>p.kind==='child')?'选儿女接着玩，等父母都走了，再分家里的房子和存款。':''}</p>
      <div class="cn-cast">${current.map(card).join('')}</div>
      ${earlier.length?`<details ${current.length?'':'open'}><summary>回到相识的那一年</summary><div class="cn-cast">${earlier.map(card).join('')}</div></details>`:''}</section>`;
  }
  function renderEnd(l){const surname=E.nameOf(l),choiceCount=l.choices.length,stars=l.log.filter(e=>e.star).length;
    $('#endBody').innerHTML=`<p class="eyebrow">我的人生簿</p>${CN_PIXEL.pixelChar(l)}<h2>${esc(surname)}</h2><div class="end-age">${l.deathAge}<span style="font-size:20px"> 岁</span></div><p class="muted">${l.born.y}—${l.year} · 出生于${esc(E.birthplace(l))}</p><blockquote>${esc(CNViews.highlight(l))}</blockquote><p class="cn-biography">${esc(CNViews.biography(l))}</p>${CNViews.recollections(l)}${replayLinks(l)}<div class="cn-end-stats"><div><b>${choiceCount}</b><small>做过的决定</small></div><div><b>${l.trail.length}</b><small>人生停靠的地方</small></div><div><b>${stars}</b><small>收藏的瞬间</small></div></div><div class="starts"><button class="cta" id="endNew">再活一生</button><button class="ghost" id="endReview">回看记录</button>${l.log.some(row=>row.c==='history')?'<button class="ghost" id="endChronicle">我经历的年代</button>':''}<button class="ghost" id="endCard">保存人生卡片</button><button class="ghost" id="endAlbum">下载人生册</button><button class="ghost" id="endExport">导出存档 JSON</button></div><p class="small muted">人生册可离线阅读和打印。导出的 JSON 可以在另一台设备上打开。</p>`;
    window.CNTheatre?.end(l);
    for(const button of $$('#endBody [data-person]')){
      button.onclick=()=>{
        try{startFresh(CNThreads.continueAt(l,button.dataset.person));}
        catch(error){toast(error.message||'暂时打不开这段人生。');}
      };
    }
    if($('#endChronicle'))$('#endChronicle').onclick=()=>openChronicle();
    $('#endNew').onclick=()=>newLife({eraYear:Number(yearSelect.value)});$('#endReview').onclick=()=>{go('life');S.paused=true;renderControls();};$('#endCard').onclick=()=>exportCard(l);$('#endAlbum').onclick=()=>download(CNViews.album(l),'text/html;charset=utf-8',surname+'的人生册.html');$('#endExport').onclick=()=>download(JSON.stringify(E.serialize(l),null,2),'application/json',surname+'的人生.json');
  }

  function download(text,type,name){const url=URL.createObjectURL(new Blob([text],{type})),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  function exportCard(l){const c=document.createElement('canvas');c.width=900;c.height=1200;const g=c.getContext('2d');g.fillStyle='#f6f2ea';g.fillRect(0,0,900,1200);g.strokeStyle='#d9d0bf';g.lineWidth=2;g.strokeRect(44,44,812,1112);g.textAlign='center';g.fillStyle='#c0392b';g.font='24px sans-serif';g.fillText('十四亿分之一 · 人生记录',450,128);g.fillStyle='#1f1b16';g.font='bold 60px serif';g.fillText(E.nameOf(l),450,260,700);g.fillStyle='#c0392b';g.font='bold 160px serif';g.fillText(String(l.deathAge),450,485);g.font='30px serif';g.fillText('岁',450,545);g.fillStyle='#6d655a';g.font='26px sans-serif';g.fillText(`${l.born.y}—${l.year}`,450,625);g.fillText(`出生于 ${E.birthplace(l)}`,450,690,720);g.font='28px serif';const quote=Array.from(CNViews.highlight(l));for(let line=0;line<3;line++)g.fillText(quote.slice(line*24,line*24+24).join('')+(line===2&&quote.length>72?'…':''),450,766+line*40,740);g.font='22px sans-serif';g.fillText(`${l.choices.length} 个决定 · ${l.trail.length} 处人生足迹`,450,910);g.font='18px sans-serif';g.fillText('基于 1injp 的中国模式 · 虚构人生模拟',450,1090);c.toBlob(b=>{if(!b){toast('卡片生成失败，请导出文字记录。');return;}const a=document.createElement('a'),u=URL.createObjectURL(b);a.href=u;a.download=E.nameOf(l)+'的人生.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);});}
  function renderPast(){const raw=store.get('past',[]),oldBackups=store.get('backups',[]),past=[];for(const x of Array.isArray(raw)?raw:[]){try{past.push(E.hydrate(JSON.parse(JSON.stringify(x))));}catch{}}const backups=[];for(const x of Array.isArray(oldBackups)?oldBackups:[]){try{const l=E.hydrate(JSON.parse(JSON.stringify(x)));if(l.alive||l.playback)backups.push(l);}catch{}}
    if(S.historySort==='age')past.sort((a,b)=>b.age-a.age);if(S.historySort==='stars')past.sort((a,b)=>b.log.filter(e=>e.star).length-a.log.filter(e=>e.star).length);
    $('#pastBody').innerHTML=`<p class="eyebrow">每一次出生，都有自己的故事</p><h1>我的人生簿</h1><p class="small muted">最近 30 段完整人生与最多 3 份未完记录留在此浏览器。把喜欢的一生导出，也可以带到别处。</p><div class="cn-history-tools"><div class="cn-segments" aria-label="人生排序">${[['recent','最近记录'],['age','按年岁'],['stars','收藏最多']].map(([id,n])=>`<button class="ghost small ${S.historySort===id?'on':''}" data-sort="${id}" aria-pressed="${S.historySort===id}">${n}</button>`).join('')}</div><button class="ghost small" id="pastImport">导入记录</button></div>${backups.length?`<h2>留在半途的故事</h2>${backups.map((l,i)=>`<article class="cn-past-card">${CN_PIXEL.pixelChar(l)}<div><h3>${esc(E.nameOf(l))}</h3><p class="small muted">${l.age} 岁 · ${esc(l.birthPref)} · 未完记录</p></div><button class="ghost small" data-backup="${i}">继续这一生</button></article>`).join('')}<h2>已经走过的一生</h2>`:''}${past.length?past.map((l,i)=>`<article class="cn-past-card">${CN_PIXEL.pixelChar(l)}<div><h3>${esc(E.nameOf(l))}</h3><p class="small muted" style="margin:4px 0">${l.deathAge} 岁 · ${esc(l.birthPref)} · ${l.born.y}—${l.year}<br>${l.choices.length} 个选择 · ${l.log.filter(e=>e.star).length} 个收藏</p></div><button class="ghost small" data-past="${i}">回看这一生</button></article>`).join(''):'<div class="cn-empty">你的第一段完整人生，还在前面。<p><button class="cta" id="pastNew">出生</button></p></div>'}`;
    $$('[data-past]').forEach(b=>b.onclick=()=>openLife(past[Number(b.dataset.past)]));$$('[data-backup]').forEach(b=>b.onclick=()=>{save();backupCurrent();const raw=backups[Number(b.dataset.backup)];store.set('current',E.serialize(raw));openLife(raw);});$$('[data-sort]').forEach(b=>b.onclick=()=>{S.historySort=b.dataset.sort;renderPast();});$('#pastImport').onclick=()=>$('#importFile').click();if($('#pastNew'))$('#pastNew').onclick=newLife;
  }
  $('#btnImport').onclick=()=>$('#importFile').click();
  $('#importFile').onchange=async e=>{const file=e.target.files?.[0];if(!file)return;try{if(file.size>2*1024*1024)throw Error('记录文件超过 2 MB，请选择本游戏导出的 JSON。');const raw=JSON.parse(await file.text());const imported=E.hydrate(raw);if(imported.alive||imported.playback){save();backupCurrent();if(!store.set('current',E.serialize(imported)))return;openLife(imported);}else{const rows=store.get('past',[]);const past=(Array.isArray(rows)?rows:[]).filter(l=>l.seed!==imported.seed||l.born.y!==imported.born.y);past.unshift(E.serialize(imported));if(!store.set('past',past.slice(0,30)))return;openLife(imported);}toast('人生记录已导入。');}catch(error){toast(error instanceof SyntaxError?'文件不是有效的 JSON 人生记录。':error.message||'记录无法读取，原存档已保留。');}finally{e.target.value='';}};

  function renderData(){$('#dataBody').innerHTML=`<p class="eyebrow">先把模型说清楚</p><h1>数据与游戏设定</h1><p>这是基于开源项目 <a href="https://github.com/satorunet/1injp" target="_blank" rel="noopener">1injp</a> 改编的中国人生游戏。人物、校园事件、工作、家庭和地方故事为虚构。部分高校和校址取现实原型。</p><h2>房价、车价和家庭账本</h2><p>账上记的是当年花的钱。各地房价、贷款利率和车价采用游戏估值。没有单独数据的城市按同一类地区估算，2026 年以后的涨跌是模拟结果。购房前可以看首付、手续费、月供和能否负担。房产增值要到卖房时才会变成存款。</p><p>结婚后，两个人的存款和到手收入默认放在一起。想分开记账，打开生活安排里的资金，展开家庭资金管理。换一种管钱方式不会改变全家的净资产。</p><h2>来自公开统计的部分</h2><ul>${[...D.sources,...CNChronicle.sources,CNEconomy.rentSource,...(window.CNVillages?.sources||[]),...(window.CNCityStories?.sources||[]),...(window.CNHousehold?.sources||[]),...(window.CNVillageFamily?[CNVillageFamily.source]:[])].map(s=>`<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a><p>${esc(s.use)}</p></li>`).join('')}</ul><h2>村庄、家庭和婚俗</h2><p>农村开局使用 2023 年统计资料中的村庄地名，人物、家庭和故事均为虚构。地图标出所属省份，出生卡写到村庄。县城、镇区、地级市城区和村庄分别计算住房与生活开支。镇名沿用区划样本，镇区抽中概率和家庭收入是游戏估算。指定省份或故事起点后，出生住处仍随机抽取。</p><p>彩礼和陪嫁参考有年份、地域和样本范围的调查。家乡、双方家庭意愿和经济条件共同影响本局方案。历史女婴遗弃情节参考 <a href="https://www.academia.edu/545472/Infant_abandonment_and_adoption_in_China" target="_blank" rel="noopener">Johnson、Huang 与 Wang 的家庭访谈研究</a>，当代收养线也包括寄养与正式登记。剧情抽取概率是游戏设定。</p><h2>中国生活的模型</h2><p>出生省份依年鉴中的人口与出生率近似抽样，省内城乡参考常住人口构成，代表城市随机选取。家庭组成、姓名、同一地区内家庭收入的离散程度、专业与职业的对应关系、录取结果、婚育、照护和退休安排均为游戏参数。食物与地方场景是叙事素材，不代表每位当地居民的生活。</p><p>住房、租金按超大城市、区域中心、普通城市和县镇分档，是游戏价格。年还款使用固定参数计算；教育借款、伴侣共同投入、薪酬扣除和养老收入都经过简化，不对应真实金融产品、税制、社保待遇或招录政策。寿命仍用简化年龄风险模型，尚未按中国生命表校准。</p><h2>0.3 版补充了什么</h2><ul><li>专业选择、考研、职业节奏、公考尝试、灵活就业、春节团聚、父母照护与地方记忆。</li><li>家庭年度账本、按城市分档的住房、教育借款、住房本金与利息，以及伴侣共同投入。</li><li>年内逐条展示、花钱安排与收藏、同日出生的 5 段对照人生、点滴收集、离线人生册、JSON 导入和未完记录备份。</li></ul><h2>0.6 的生活与关系</h2><p>高考后分开查询成绩、填院校与专业志愿、查看录取结果；招聘给出多个岗位并需面试，考公全职备考后次年公布结果。老朋友有固定姓名、偶尔联系及离世通知。单身成年人每年有 2% 邀请机会，主动社交的旧相识有 5% 条件概率出柜告白；交往由玩家决定。父母均离世后分配遗产，老宅有人住时保留。</p><p>薪资以地区平均工资统计作锚点，最低工资采用省内第一档与深圳单列。补偿按高薪封顶结构计算，地区均薪仍有代理值；详细来源与限制见源码 <a href="https://github.com/HornyJason/1incn/blob/main/ECONOMY.md" target="_blank" rel="noopener">ECONOMY.md</a>。</p><h2>资产与低频支线</h2><p>房产可以买卖、转作自住或出租；每年更新价格、租金、维护费、借款与车辆折旧。价格波动不代表真实市场。酷儿相关支线按整局 3% 概率开启，部分是主角的同性心动，部分是直人收到同性告白；不是现实人口比例。向朋友、家人或工作场合公开分别选择，不会自动替玩家出柜。职场晋升受阻是本局虚构单位的歧视情节，不是现实政策或对身份的评价。</p><h2>记录与版本</h2><p>出生范围为内地 31 个省、自治区和直辖市，可选 1949 年至今的出生年份。历史大事按年份记入，个人经历、事件持续时间和数值均为游戏设定。历史地名和院校沿用部分当代称呼，收入和支出按当年价格估算。换到亲友的视角时保留相识的时间和部分共同经历，后来的路由你重新走。游戏包含部分真实高校名称，招生条件为模拟设定。“同日人生”是游戏内新生成的小样本，不是现实统计。人生簿只整理本浏览器的记录。</p><p>可读取 0.1 / 0.2 版存档，保留姓名、年龄、便签与已做的选择；升级后的下一年采用新规则。新旧版本后续随机结果不保证相同。导入只在本地解析，不上传；开始新人生前，最多保留 3 份未完备份。完整人生最多保存 30 份。</p><h2>开源与署名</h2><p>原作者为 satoru.net，代码采用 <a href="LICENSE" target="_blank" rel="noopener">MIT 许可证</a>。中国模式沿用 MIT 并保留版权声明。村庄样本的上游镜像采用 GPL-3.0，许可全文随 cn-villages.js 一并提供。</p><p><button class="ghost" data-go="home">返回首页</button></p>`;}

  function drawScene(now){if(window.CNTheatre?.active)return CNTheatre.draw(S,now);if(S.life&&S.view==='life')CNAnimation.draw(S.life,now);}
  let last=performance.now(),drawAt=0;
  function tick(now){const dt=Math.min(500,now-last);last=now;if(S.view==='life'&&S.life&&(S.life.alive||S.life.playback)&&!S.paused&&!window.CNFeedback?.selecting&&!document.hidden&&!document.querySelector('dialog[open]')){S.progress=Math.min(1,S.progress+dt/(10000/S.speed));const changed=CNPlayback.update(S.life,S.progress);renderControls();if(changed){renderFeed();(window.CNTheatre?.active?CNTheatre:CNAnimation).update(S.life);save();}if(S.progress>=1&&readyToAdvance(now))advance();}if(now-drawAt>100&&document.visibilityState==='visible'){drawAt=now;drawScene(now);}requestAnimationFrame(tick);}
  document.addEventListener('visibilitychange',()=>{if(document.hidden)save();});
  window.addEventListener('pagehide',save);
  window.addEventListener('keydown',e=>{if(e.code==='Space'&&S.view==='life'&&!/INPUT|SELECT|TEXTAREA|BUTTON|A/.test(e.target.tagName)&&!document.querySelector('dialog[open]')){e.preventDefault();$('#btnPlay').click();}});
  // 便于本地验证，与上游保留的调试入口一致；不参与随机抽样或存档。
  window.__life=()=>S.life;window.__advance=()=>advance(true);
  window.CNFeedback?.setup(logIndex=>{
    const inline=$('#encounter').dataset.decision;
    const l=S.life,d=S.choice||(inline&&{id:inline,title:$('#encounter b')?.textContent}),event=logIndex==null?null:l?.log[logIndex];
    const pastChoice=event&&l.choices.find(c=>c.logIndex===logIndex);
    return {view:S.view,age:event?.age??l?.age??null,year:event?.year??l?.year??null,seed:l?.seed??null,
      city:event&&event.age!==l.age?null:l?.city??null,
      eventId:event?pastChoice?.id??null:d?.id??null,eventTitle:event?null:d?.title??null};
  },toast);
  window.CNTheatre?.setup(save,toast);
  showResume();requestAnimationFrame(tick);
})();
