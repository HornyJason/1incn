/* 圈选批注。草稿在内存，已提交记录由私有云端接收。 */
(function(G){
  'use strict';
  const markable=[
    '[data-index] .tw','#mTitle','#mText','.phlist .bub>span','.mlitem p','.paper .exq','.paper .signlist li',
    'button[data-i]','.phres p','#assetSummary','#assetBody button','#assetBody p','#assetBody summary',
    '#assetTabs button','#money>div','#stats .stat','#main h1','#main h2','#main h3','#main p'
  ].join(',');
  const trim=(text,max)=>String(text??'').replace(/\s+/g,' ').trim().slice(0,max);
  const endpoint='https://mozekrzdwxqhoaceybld.supabase.co/functions/v1/game-feedback';
  const maxPending=40;
  async function saveFeedback(entries){
    const response=await G.fetch(endpoint,{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({entries}),signal:G.AbortSignal.timeout(12000)
    });
    if(response.status===429)throw new Error('短时间提交较多。稍等一会儿后，可以提交当前这些标记。');
    if(!response.ok)throw new Error('后台暂时收不到。标记还在当前页面，可以重试。');
    const confirmation=await response.json();
    if(confirmation.count!==entries.length)throw new Error('后台没有确认全部标记，可以重试。');
  }
  let marking=false;
  function setup(context){
    const doc=G.document,$=s=>doc.querySelector(s),dialog=$('#feedbackDialog');
    let draft=null,reading=null,busy=false;
    const pending=[];
    const panel=$('#feedbackForm'),pick=$('#feedbackPick'),message=$('#feedbackStatus');
    const note=$('#feedbackNote'),quote=$('#feedbackQuote');
    const queueList=$('#feedbackQueue'),queueBox=$('#feedbackPending'),saveAll=$('#feedbackSaveAll');
    const add=$('#feedbackAdd'),next=$('#feedbackNext'),formSave=$('#feedbackSave'),savedLabel=$('#feedbackSavedCount');
    const targetFor=node=>(node?.nodeType===1?node:node?.parentElement)?.closest(markable);
    function capture(element,selected){
      const text=trim(selected||element?.textContent||'',400);
      const card=element?.closest('[data-index]'),choice=element?.closest('button[data-i]');
      const asset=element?.closest('[data-asset]'),dialog=element?.closest('dialog');
      const logIndex=card?Number(card.dataset.index):null;
      return {
        id:G.crypto.randomUUID(),text,...context(logIndex),
        surface:dialog?.id||'page',
        ...(logIndex!=null?{logIndex}:{}),
        ...(choice?{option:Number(choice.dataset.i)}:{}),
        ...(asset?{action:asset.dataset.asset}:{})
      };
    }
    function fromSelection(){
      const selection=G.getSelection?.();
      const text=trim(selection,400),element=targetFor(selection?.anchorNode);
      return element&&text?capture(element,text):null;
    }
    function setMarking(on){
      marking=on;reading=null;
      doc.body.toggleAttribute('data-feedback-selecting',on);
      doc.querySelectorAll('[data-feedback-entry]').forEach(b=>{
        b.textContent=on?'完成标记':pending.length?'标记 · '+pending.length:'标记';
        b.setAttribute('aria-pressed',String(on));
      });
    }
    function renderQueue(){
      queueBox.hidden=!pending.length||!!draft;
      savedLabel.textContent=pending.length+' 条待提交';
      queueList.replaceChildren();
      for(const row of pending){
        const item=doc.createElement('li'),text=doc.createElement('span'),remove=doc.createElement('button');
        text.textContent=trim(row.text||row.issue,56);
        remove.type='button';remove.className='cn-link';remove.textContent='移除';remove.disabled=busy;
        remove.setAttribute('aria-label','移除标记 '+text.textContent);
        remove.onclick=()=>{
          pending.splice(pending.indexOf(row),1);renderQueue();setMarking(false);
        };
        item.append(text,remove);queueList.append(item);
      }
      saveAll.disabled=busy||!pending.length;
    }
    function show(row,status=''){
      setMarking(false);draft=row??null;
      message.textContent=status;renderQueue();
      quote.textContent=draft?.text||'';quote.hidden=!draft?.text;
      pick.hidden=!!draft;
      panel.hidden=!draft;
      $('#feedbackGeneral').hidden=!!draft;
      $('#feedbackIntro').hidden=!!draft;
      note.value='';
      if(!dialog.open)dialog.showModal();
      if(draft)note.focus();else pick.focus();
    }
    function choose(){
      if(dialog.open)dialog.close();
      setMarking(true);
      G.getSelection?.()?.removeAllRanges();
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
        if(!busy)show(fromSelection()||reading);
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
    function dataForCurrent(){
      if(!draft)return null;
      const issue=note.value.trim().slice(0,600);
      if(!issue&&!draft.text){message.textContent='写一下哪里有问题。';return null;}
      return {...draft,issue,version:'0.15.0'};
    }
    function setBusy(on){
      busy=on;formSave.disabled=on;add.disabled=on;next.disabled=on;
      $('#feedbackClose').disabled=on;renderQueue();
    }
    async function submit(entries){
      if(busy||!entries.length)return;
      setBusy(true);
      message.textContent='正在提交 '+entries.length+' 条…';
      try {
        await saveFeedback(entries);
        const ids=new Set(entries.map(row=>row.id));
        for(let i=pending.length-1;i>=0;i--)if(ids.has(pending[i].id))pending.splice(i,1);
        show(null,'已保存 '+entries.length+' 条到后台。');
      }catch(error){
        message.textContent=error?.name==='AbortError'||error?.name==='TimeoutError'?
          '提交超时。标记还在当前页面，可以重试。':
          error?.message==='Failed to fetch'?'暂时连不上后台。标记还在当前页面，可以重试。':
          error?.message||'暂时提交不了，可以重试。';
      }finally{
        setBusy(false);
      }
    }
    function enqueue(andContinue){
      if(busy)return;
      const row=dataForCurrent();
      if(!row)return;
      if(pending.length>=maxPending){message.textContent='待提交已满，请先提交这 40 条。';return;}
      pending.push(row);
      show(null,'已加入待提交。');
      if(andContinue)choose();
    }
    $('#feedbackClose').onclick=()=>dialog.close();
    $('#feedbackGeneral').onclick=()=>show(capture(null));
    pick.onclick=choose;
    add.onclick=()=>enqueue(false);
    next.onclick=()=>enqueue(true);
    saveAll.onclick=()=>submit([...pending]);
    dialog.addEventListener('cancel',e=>{if(busy)e.preventDefault();});
    panel.onsubmit=e=>{
      e.preventDefault();
      const row=dataForCurrent();
      if(row)submit([row]);
    };
  }
  G.CNFeedback={setup,get selecting(){return marking;}};
})(typeof window!=='undefined'?window:globalThis);
