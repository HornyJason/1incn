/* 每次发送一条标记，提交失败时保留当前内容。 */
(function(G){
  'use strict';
  const markable=[
    '#encounter b','#encounter p','#encounter [data-encounter]','#years summary','#years p','#yearPreview',
    '[data-index] .tw','.cn-followup p','.cn-followup button','#mTitle','#mText','.phlist .bub>span','.mlitem p',
    '.paper p','.paper h3','.paper .pterms li','.paper .tshead b','.lthead','.lnhead b',
    'button[data-i]','.phres p','#assetSummary','#assetBody button','#assetBody p','#assetBody summary',
    '#assetTabs button','#money>div','#stats .stat','#main h1','#main h2','#main h3','#main p'
  ].join(',');
  const trim=(text,max)=>String(text??'').replace(/\s+/g,' ').trim().slice(0,max);
  const endpoint='https://mozekrzdwxqhoaceybld.supabase.co/functions/v1/game-feedback';
  async function saveFeedback(entry){
    const response=await G.fetch(endpoint,{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({entries:[entry]}),signal:G.AbortSignal.timeout(12000)
    });
    if(response.status===429)throw new Error('发送太频繁，请稍后重试。');
    if(!response.ok)throw new Error('没能发送，请重试。');
    const confirmation=await response.json();
    if(confirmation.count!==1)throw new Error('没收到确认，请重试。');
  }
  let marking=false;
  function setup(context,notify){
    const doc=G.document,$=s=>doc.querySelector(s),dialog=$('#feedbackDialog');
    let draft=null,reading=null,busy=false,sentTimer;
    const panel=$('#feedbackForm'),message=$('#feedbackStatus'),send=$('#feedbackSave'),close=$('#feedbackClose');
    const note=$('#feedbackNote'),noteLabel=$('#feedbackNoteLabel'),quote=$('#feedbackQuote');
    const targetFor=node=>(node?.nodeType===1?node:node?.parentElement)?.closest(markable);
    function capture(element,selected){
      const text=trim(selected||element?.textContent||'',400);
      const card=element?.closest('[data-index]'),choice=element?.closest('button[data-i],button[data-encounter]');
      const asset=element?.closest('[data-asset]'),dialog=element?.closest('dialog');
      const logIndex=card?Number(card.dataset.index):null;
      return {
        id:G.crypto.randomUUID(),text,...context(logIndex),
        surface:dialog?.id||'page',
        ...(logIndex!=null?{logIndex}:{}),
        ...(choice?{option:Number(choice.dataset.i??choice.dataset.encounter)}:{}),
        ...(asset?{action:asset.dataset.asset}:{})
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
      note.value='';
      message.textContent='';
      dialog.showModal();
      (draft.text?send:note).focus();
    }
    doc.addEventListener('selectionchange',()=>{
      if(marking)reading=fromSelection()||reading;
    });
    doc.addEventListener('pointerdown',e=>{
      const entry=e.target.closest?.('[data-feedback-entry]');
      if(entry)reading=fromSelection()||reading;
    });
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
      if(!element)return;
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
      send.disabled=close.disabled=true;
      message.textContent='正在发送…';
      try {
        await saveFeedback({...draft,issue,version:'0.24.0'});
        draft=null;
        dialog.close();
        setMarking(false,'已发送');
        sentTimer=setTimeout(()=>setMarking(false),1600);
        notify?.('标记已发送');
      }catch(error){
        message.textContent=error?.name==='AbortError'||error?.name==='TimeoutError'?
          '发送超时，请重试。':
          error?.message==='Failed to fetch'?'暂时连不上后台，请重试。':error?.message||'没能发送，请重试。';
      }finally{
        busy=false;
        send.disabled=close.disabled=false;
        if(dialog.open)send.focus();
      }
    };
  }
  G.CNFeedback={setup,get selecting(){return marking;}};
})(typeof window!=='undefined'?window:globalThis);
