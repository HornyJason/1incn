(function(G){
  const $=s=>document.querySelector(s),art=(...args)=>G.CNWorldArt.paint(...args);
  let life,seen=0,shown=0,lastPeriod=-5,clip,elapsed=0,prev=0,clock=0,cam='auto',shot,selected,ending,reduce=false,cache;
  const api=G.CNTheatre={setup,update,draw,end};
  function label(p){return p.f.year+' 年 · '+p.f.age+' 岁　'+p.title;}
  function hint(f){
    const home=G.CNBook.rooms[f.kind]||'家里';
    if(['inside','dorm','away'].includes(f.kind))return home;
    if(f.kind==='owned')return ({old:'老城步梯房',outer:'郊区三居',metro:'地铁口两居'}[f.area]||{villa:'花园别墅',yard:'自建小院',flat:'大平层',small:'两居室',family:'三居室'}[f.size]||'婚房')+(f.decor?' · 已翻新':'');
    if(f.kind==='family'&&f.place==='village')return f.decor?'翻新过的老屋':'老家小院';
    return home;
  }
  function choose(f,t,month){
    const work=f.shop||f.job||G.CNBook.student(f.stage),school=!f.job&&!f.shop&&work;
    $('#pxWork').hidden=!work;$('#pxWork').textContent=f.shop?'小店':school?'学校':'上班';
    if(cam==='work'&&!work)camera('auto');
    const mode=cam!=='auto'?cam:f.age<2?'home':(['home','street',work?'work':'home'][Math.floor(t/9)%3]);
    const title=mode==='home'?(G.CNWorldArt.play?.(f,t)||hint(f)):mode==='work'?f.shop||f.job||f.school||'学校':f.model||({village:'村口',town:'镇上',city:'街上'}[f.place]);
    return {f,month,t,mode,title};
  }
  function camera(next){
    cam=next;clip=null;
    for(const b of document.querySelectorAll('[data-camera]'))b.setAttribute('aria-pressed',String(b.dataset.camera===cam));
  }
  function update(l){
    if(l!==life){
      cache=null;clock=0;life=l;shown=G.CNPlayback.limit(l);lastPeriod=-5;shot=null;seen=0;camera('auto');
      for(const p of G.CNBook.visible(l))seen=Math.max(seen,p.id);
    }
    const limit=G.CNPlayback.limit(l);
    if(!clip&&cam==='auto'&&!reduce&&l.year<2006&&l.age>=4&&l.age-lastPeriod>=3){
      for(let i=shown;i<limit;i++){
        const era=G.CNAnimation?.periodEvent?.(l,l.log[i].t);
        if(!era)continue;
        const f=l.playback?.prior||l.album?.last;
        if(!f)break;
        clip={f:{...f,age:l.age,year:l.year},month:l.log[i].month||6,mode:['cinema','ice'].includes(era.bg)?'street':'home',title:era.label,tag:era.bg,index:i};
        lastPeriod=l.age;elapsed=0;break;
      }
    }
    shown=limit;
    const visible=G.CNBook.visible(l);
    const fresh=visible.filter(p=>p.id>seen&&p.tag!=='manual'&&p.tag!=='quiet');
    // 同一批有几件大事，只演最靠前的一件。其余的直接入册。
    if(fresh.length&&!reduce&&cam==='auto'){clip=fresh[0];elapsed=0;}
    seen=Math.max(seen,...visible.filter(p=>p.tag!=='manual').map(p=>p.id));
    $('#pxAlbum').disabled=!visible.length;$('#pxSnap').disabled=!l.alive;
  }
  function draw(S,now){
    const dt=Math.max(0,Math.min(220,now-prev))/1000;prev=now;
    const dialog=$('#pxRoom');
    if(document.querySelector('dialog[open]:not(#pxRoom)')||G.CNFeedback?.selecting)return;
    if(dialog.open&&selected){
      if(!reduce&&selected.tag!=='manual'){clock+=dt;art($('#pxLarge'),selected.f,selected.mode,clock,selected.month,selected.tag);}
      return;
    }
    if(S.view==='end'){play(dt);return;}
    if(S.view!=='life'||!S.life)return;
    const l=S.life;
    if(l!==life)update(l);
    if(!reduce)clock+=dt;
    const waiting=l.playback&&G.CNPlayback.limit(l)<l.playback.end;
    if(waiting&&!l.playback.prior&&!cache){$('#pxLabel').textContent='这一年';$('#pxStage').getContext('2d').clearRect(0,0,360,128);return;}
    const f=waiting?(l.playback.prior||cache):(l.album?.last||G.CNBook.frame(l));
    cache=f;
    const month=l.playback?Math.min(12,1+Math.floor(l.playback.progress*12)):1+((f.age*7+f.seed+Math.floor(clock/8))%12);
    if(clip&&((elapsed+=dt)>4||l.age-clip.f.age>1||clip.tag==='car'&&!l.car||clip.tag==='move'&&clip.f.address!==l.album?.last?.address))clip=null;
    const current=choose(f.focus===l.focus?f:{...f,focus:l.focus},clock,month);
    shot=clip?{...clip,t:elapsed}:current;
    const {f:scene,mode,t,month:m,title,tag}=shot;
    const caption=scene.year+' · '+(title.includes(scene.city)?'':scene.city+'　')+title;
    if($('#pxLabel').textContent!==caption){
      $('#pxLabel').textContent=caption;
      $('#pxStage').setAttribute('aria-label',caption+(mode==='home'&&scene.people.length?'。同住的有'+scene.people.map(p=>p[2]).join('、'):''));
    }
    $('#pxSkip').hidden=!clip;
    const old=$('#feed .pxnow'),next=clip&&$('#feed li[data-index="'+clip.index+'"]');
    if(old!==next){old?.classList.remove('pxnow');next?.classList.add('pxnow');}
    art($('#pxStage'),scene,mode,t,m,tag,elapsed/4);
    if(dialog.open){
      art($('#pxLarge'),scene,mode,t,m,tag,elapsed/4);
      $('#pxCaption').textContent=caption;
    }
  }
  function open(album){
    const d=$('#pxRoom'),tray=$('#pxPhotos'),list=G.CNBook.visible(life);
    tray.replaceChildren();selected=null;tray.hidden=!album;
    $('#pxTitle').textContent=album?'家庭相册':'这一刻';
    $('#pxToggle').textContent=album?'回到现在':'看相册';
    $('#pxToggle').hidden=!list.length||!life.alive;
    if(album){
      function select(p,b){
        selected=p;
        tray.querySelector('[aria-current]')?.removeAttribute('aria-current');b.setAttribute('aria-current','true');
        const m=p.f;
        const objects=p.mode==='home'?[m.stool&&'小板凳',m.appliance&&m.appliance+' 年添的冰箱',m.keys&&m.kind==='owned'&&'钥匙']:p.mode==='street'?[m.model,m.firstBike&&m.firstBike+' 年的第一辆自行车']:[];
        $('#pxCaption').textContent=[label(p),p.title.includes(m.city)?'':m.city,...objects].filter(Boolean).join(' · ');
        art($('#pxLarge'),m,p.mode,p.t||0,p.month,p.tag==='manual'?p.scene:p.tag,p.phase);
      }
      for(const p of list.slice().reverse()){
        const b=document.createElement('button'),c=document.createElement('canvas'),name=document.createElement('span');
        b.type='button';name.textContent=label(p);b.append(c,name);tray.append(b);
        art(c,p.f,p.mode,p.t||0,p.month,p.tag==='manual'?p.scene:p.tag,p.phase);
        b.onclick=()=>select(p,b);if(!selected)select(p,b);
      }
    }
    if(!d.open)d.showModal();tray.scrollTop=0;
  }
  function setup(save,toast){
    if(!$('#pxStage')?.getContext?.('2d')||!G.CN_PIXEL?.pixelChar)return;
    api.active=true;
    reduce=!!G.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    for(const b of document.querySelectorAll('[data-camera]'))b.onclick=()=>camera(b.dataset.camera);
    $('#pxOpen').onclick=()=>open(false);$('#pxSkip').onclick=()=>{clip=null;};
    $('#pxAlbum').onclick=()=>open(true);$('#pxToggle').onclick=()=>open(!selected);
    $('#pxClose').onclick=()=>$('#pxRoom').close();
    $('#pxSnap').onclick=()=>{
      if(!shot||!life?.alive)return;
      if(!G.CNBook.snap(life,shot.f,shot.mode,shot.month,shot.t,shot.tag,elapsed/4))return toast('这一生最多手动拍 24 张，重要时刻仍会自动收进相册。');
      save();$('#pxAlbum').disabled=false;toast('已收进家庭相册');
    };
  }
  function end(l){
    if(!api.active||!l.album?.photos.length)return;
    life=l;clip=null;shot=null;camera('auto');
    const area=document.createElement('section');
    area.className='scene-end';
    area.innerHTML='<canvas id="pxFilm" width="360" height="128" aria-label="这一生的片段"></canvas><div class="scene-tools"><span></span><button id="filmPlay">跳过</button><button id="filmAlbum">相册</button></div>';
    $('#endBody blockquote').before(area);
    const a=l.album.photos.slice().sort((x,y)=>x.f.age-y.f.age);
    const frames=a.length<=12?a:Array.from({length:12},(_,i)=>a[Math.round(i*(a.length-1)/11)]);
    ending={area,frames,pos:0,stopped:reduce};
    $('#filmPlay').onclick=()=>{ending.stopped=!ending.stopped;ending.pos=0;play(0);};
    $('#filmAlbum').onclick=()=>open(true);
    play(0);
  }
  function play(dt){
    if(!ending)return;
    const e=ending,unit=Math.max(2.6,20/e.frames.length),total=unit*e.frames.length;
    if(e.stopped&&e.final)return;
    if((e.pos+=dt)>=total)e.stopped=true;
    const p=e.stopped?e.frames.at(-1):e.frames[Math.floor(e.pos/unit)];
    art($('#pxFilm'),p.f,p.mode,reduce?0:e.pos,p.month,p.tag==='manual'?p.scene:p.tag,(e.pos%unit)/unit);
    e.area.querySelector('span').textContent=e.stopped?'十四亿分之一':label(p);
    $('#filmPlay').textContent=e.stopped?'再看一遍':'跳过';e.final=e.stopped;
  }
})(typeof window==='undefined'?globalThis:window);
