/* 每次发送一条标记，提交失败时保留当前内容。 */
(function(G){
  'use strict';
  const markable=[
    '#encounter b','#encounter p','#encounter [data-encounter]','#years summary','#years p','#yearPreview',
    '[data-index] .tw','.cn-followup p','.cn-followup button','#mTitle','#mText','.phlist .bub>span','.mlitem p',
    '.paper p','.paper h3','.paper .pterms li','.paper .tshead b','.lthead','.lnhead b',
    'button[data-i]','.phres p','#assetSummary','#assetBody button','#assetBody p','#assetBody summary',
    '#assetTabs button','#money>div','#stats .stat','#main h1','#main h2','#main h3','#main p',
    '.cn-budget>div','.cn-totals>strong','.cn-totals>small','.cn-asset-summary>div',
    '.cn-asset-card>b','.cn-asset-card>.cn-section-title','.cn-asset-status','.cn-curve-rows>div',
    '#assetTime','#assetResult','#assetBody h4','#assetBody li','#assetBody dd','#assetBody dt',
    '#main dd','#main dt','#main figcaption','#main .tabpane li','#today button',
    '#mAge','#mNote','.pshead','.psnet','.exhead','.exid>span','.phwho','.lnbanner',
    '#correspondenceBody button','#correspondenceDialog p','#correspondenceTitle'
  ].join(',');
  const trim=(text,max)=>String(text??'').replace(/\s+/g,' ').trim().slice(0,max);
  function newId(){
    if(G.crypto?.randomUUID)return G.crypto.randomUUID();
    // Older mobile browsers expose getRandomValues but not randomUUID.
    const b=G.crypto.getRandomValues(new Uint8Array(16));
    b[6]=(b[6]&15)|64;b[8]=(b[8]&63)|128;
    return Array.from(b,(v,i)=>([4,6,8,10].includes(i)?'-':'')+v.toString(16).padStart(2,'0')).join('');
  }
  const endpoint='https://mozekrzdwxqhoaceybld.supabase.co/functions/v1/game-feedback';
  async function saveFeedback(entry){
    const controller=new G.AbortController();
    const timer=setTimeout(()=>controller.abort(),12000);
    try{
      const response=await G.fetch(endpoint,{
        method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({entries:[entry]}),signal:controller.signal
      });
      if(response.status===429)throw new Error('发送太频繁，请稍后重试。');
      if(response.status>=500)throw new Error('反馈服务暂时不可用，请稍后重试。');
      if(!response.ok)throw new Error('没能发送，请重试。');
      const confirmation=await response.json();
      if(confirmation.count!==1)throw new Error('没收到确认，请重试。');
    }finally{clearTimeout(timer);}
  }
  let marking=false;
  function setup(context,notify){
    const doc=G.document,$=s=>doc.querySelector(s),dialog=$('#feedbackDialog');
    let draft=null,reading=null,busy=false,sentTimer;
    const panel=$('#feedbackForm'),message=$('#feedbackStatus'),send=$('#feedbackSave'),close=$('#feedbackClose');
    const note=$('#feedbackNote'),noteLabel=$('#feedbackNoteLabel'),quote=$('#feedbackQuote');
    function targetFor(node){
      const el=node?.nodeType===1?node:node?.parentElement;
      if(!el||el.closest('textarea,input,[contenteditable],#feedbackDialog,#noteDialog,[data-feedback-entry]'))return null;
      const match=el.closest(markable);
      if(match)return match;
      // New panels may use spans and divs rather than paragraphs. Only quote the clicked line.
      if(el.closest('#assetBody,.tabpane,#bFamily,#mPhone,#endBody,#years')&&
         el.matches('span,b,strong,small,em,label,h4,h5,div')&&el.childElementCount===0)return el;
      return null;
    }
    function lineText(el){
      if(!el)return '';
      if(el.dataset?.homeContext)return el.textContent+' · '+el.dataset.homeContext;
      if(el.matches('.cn-budget>div,.cn-asset-summary>div,.psnet,.psgrid p,#money>div,#stats .stat,#assetSummary'))
        return Array.from(el.childNodes,n=>n.textContent.trim()).filter(Boolean).join(' ');
      if(el.matches('dd')&&el.previousElementSibling?.matches('dt'))
        return el.previousElementSibling.textContent+' '+el.textContent;
      return el.textContent;
    }
    function capture(element,selected){
      const text=trim(selected||lineText(element),400);
      const card=element?.closest('[data-index]'),choice=element?.closest('button[data-i],button[data-encounter]');
      const asset=element?.closest('[data-asset]'),dialog=element?.closest('dialog');
      const logIndex=card&&/^\d+$/.test(card.dataset.index)?Number(card.dataset.index):null;
      const info={...context(logIndex)};
      if(info.eventTitle)info.eventTitle=trim(info.eventTitle,200);
      if(info.eventId)info.eventId=trim(info.eventId,100);
      return {
        id:newId(),text,...info,
        surface:dialog?.id||'page',
        ...(logIndex!=null?{logIndex}:{}),
        ...(choice?{option:Number(choice.dataset.i??choice.dataset.encounter)}:{}),
        ...(asset?{action:asset.dataset.asset}:element?.closest('#assetBody .cn-budget,#assetBody .cn-totals')?
          {action:'funds_'+($('#assetBody [data-funds][aria-current="page"]')?.dataset.funds||'overview')}:{})
      };
    }
    function fromSelection(){
      const selection=G.getSelection?.();
      const text=trim(selection,400),element=targetFor(selection?.anchorNode);
      return element&&text?capture(element,text):null;
    }
    function setMarking(on,label=on?'完成标记':'标记'){
      clearTimeout(sentTimer);
      marking=on;reading=null;
      doc.body.toggleAttribute('data-feedback-selecting',on);
      doc.querySelectorAll('[data-feedback-entry]').forEach(b=>{
        b.textContent=label;
        b.setAttribute('aria-pressed',String(on));
      });
    }
    function show(row){
      setMarking(false);
      draft=row;
      G.getSelection?.()?.removeAllRanges();
      quote.textContent=draft.text;
      quote.hidden=!draft.text;
      noteLabel.textContent=draft.text?'补充说明（选填）':'哪里不对？';
      note.value='';send.textContent='发送';
      message.textContent='';
      dialog.showModal();
      (draft.text?send:note).focus();
    }
    doc.addEventListener('selectionchange',()=>{
      if(marking)reading=fromSelection()||reading;
    });
    // Disabled offers don't emit click. A tap may quote one, never enable or buy it.
    let disabledTap=null;
    doc.addEventListener('pointerdown',e=>{
      const button=marking&&e.target.closest?.('button:disabled');
      disabledTap=button&&targetFor(button)===button?{button,id:e.pointerId,x:e.clientX,y:e.clientY}:null;
      const entry=e.target.closest?.('[data-feedback-entry]');
      if(entry)reading=fromSelection()||reading;
    });
    doc.addEventListener('pointerup',e=>{
      const tap=disabledTap;disabledTap=null;
      if(!tap||!marking||dialog.open||tap.id!==e.pointerId||!tap.button.disabled||
         !tap.button.contains(e.target)||Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>8||fromSelection())return;
      const row=capture(tap.button);
      if(row.text)show(row);
    },true);
    doc.addEventListener('pointercancel',()=>{disabledTap=null;},true);
    doc.addEventListener('click',e=>{
      const entry=e.target.closest?.('[data-feedback-entry]');
      if(entry){
        e.preventDefault();e.stopImmediatePropagation();
        if(busy||dialog.open)return;
        const row=fromSelection()||reading;
        if(row||marking)show(row||capture(null));
        else{
          setMarking(true);
          notify?.('点选要标记的内容，或划选后点「完成标记」。');
        }
        return;
      }
      if(!marking||dialog.open)return;
      const element=targetFor(e.target);
      if(!element){
        if(e.target.closest?.('button,a,summary'))setMarking(false);
        return;
      }
      e.preventDefault();e.stopImmediatePropagation();
      const active=fromSelection();
      if(active){reading=active;return;}
      const row=capture(element);
      if(row.text)show(row);
    },true);
    doc.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&marking){
        e.preventDefault();e.stopImmediatePropagation();
        setMarking(false);
      }
    },true);
    doc.addEventListener('close',e=>{
      if(marking&&e.target.matches?.('#modal,#yearDialog,#assetDialog,#correspondenceDialog'))setMarking(false);
    },true);
    close.onclick=()=>dialog.close();
    dialog.addEventListener('cancel',e=>{if(busy)e.preventDefault();});
    panel.onsubmit=async e=>{
      e.preventDefault();
      if(busy||!draft)return;
      const issue=note.value.trim().slice(0,600);
      if(!issue&&!draft.text){
        message.textContent='写一下哪里有问题。';
        note.focus();
        return;
      }
      busy=true;
      send.disabled=close.disabled=true;note.readOnly=true;
      message.textContent='正在发送…';
      try {
        await saveFeedback({...draft,issue,version:'0.27.0'});
        draft=null;
        dialog.close();
        setMarking(false,'已发送');
        sentTimer=setTimeout(()=>setMarking(false),1600);
        notify?.('标记已发送');
      }catch(error){
        message.textContent=error?.name==='AbortError'||error?.name==='TimeoutError'?
          '发送超时，请重试。':
          error?.name==='TypeError'?'暂时连不上反馈后台，请检查网络后重试。':error?.message||'没能发送，请重试。';
        send.textContent='重新发送';
      }finally{
        busy=false;
        send.disabled=close.disabled=false;note.readOnly=false;
        if(dialog.open)send.focus();
      }
    };
  }
  G.CNFeedback={setup,get selecting(){return marking;}};
})(typeof window!=='undefined'?window:globalThis);
