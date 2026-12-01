/* 圈选批注。草稿在内存，已提交记录由私有云端接收。 */
(function(G){
  'use strict';
  const markable=[
    '[data-index] .tw','#mTitle','#mText','.phlist .bub>span','.mlitem p','.paper .exq','.paper .signlist li',
    'button[data-i]','.phres p','#assetSummary','#assetBody button','#assetBody p','#assetBody summary',
    '#assetTabs button','#money>div','#stats .stat','#main h1','#main h2','#main h3','#main p'
  ].join(',');
  const trim=(text,max)=>String(text??'').replace(/\s+/g,' ').trim().slice(0,max);
  const issuePage='https://github.com/HornyJason/1incn-feedback/issues/new';
  function issueUrl(data){
    const fields={版本:data.version,年龄:data.age,年份:data.year,地区:data.city,人生种子:data.seed,
      页面:data.view,区域:data.surface,事件:data.eventId,事件标题:data.eventTitle,
      时间线序号:data.logIndex,选项序号:data.option,操作:data.action};
    const tick=String.fromCharCode(96),fence=tick.repeat(3);
    const block=value=>fence+'text\n'+String(value||'').replaceAll(fence,tick+'\u200b'+tick+tick)+'\n'+fence;
    const info=Object.entries(fields).filter(([,value])=>value!=null)
      .map(([key,value])=>'- '+key+'：'+trim(value,64)).join('\n');
    const url=new URL(issuePage);
    url.searchParams.set('title','游戏标记'+(data.age==null?'':' · '+data.age+' 岁'));
    url.searchParams.set('body','## 问题\n'+block(data.issue)+'\n\n## 原文\n'+block(data.text)+'\n\n## 位置\n'+info);
    return url.href;
  }
  let marking=false;
  function setup(context){
    const doc=G.document,$=s=>doc.querySelector(s),dialog=$('#feedbackDialog');
    let draft=null,reading=null;
    const panel=$('#feedbackForm'),pick=$('#feedbackPick'),message=$('#feedbackStatus');
    const note=$('#feedbackNote'),quote=$('#feedbackQuote');
    const remote=$('#feedbackRemote');
    const targetFor=node=>(node?.nodeType===1?node:node?.parentElement)?.closest(markable);
    function capture(element,selected){
      const text=trim(selected||element?.textContent||'',260);
      const card=element?.closest('[data-index]'),choice=element?.closest('button[data-i]');
      const asset=element?.closest('[data-asset]'),dialog=element?.closest('dialog');
      return {
        text,...context(),
        surface:dialog?.id||'page',
        ...(card?{logIndex:Number(card.dataset.index)}:{}),
        ...(choice?{option:Number(choice.dataset.i)}:{}),
        ...(asset?{action:asset.dataset.asset}:{})
      };
    }
    function fromSelection(){
      const selection=G.getSelection?.();
      const text=trim(selection,260),element=targetFor(selection?.anchorNode);
      return element&&text?capture(element,text):null;
    }
    function setMarking(on){
      marking=on;reading=null;
      doc.body.toggleAttribute('data-feedback-selecting',on);
      doc.querySelectorAll('[data-feedback-entry]').forEach(b=>{
        b.textContent=on?'完成标记':'标记';
        b.setAttribute('aria-pressed',String(on));
      });
    }
    function show(row){
      setMarking(false);draft=row??null;
      message.textContent='';remote.hidden=true;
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
        show(fromSelection()||reading);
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
    $('#feedbackClose').onclick=()=>{dialog.close();};
    $('#feedbackGeneral').onclick=()=>show(capture(null));
    pick.onclick=choose;
    panel.onsubmit=e=>{
      e.preventDefault();
      if(!draft)return;
      const issue=trim(note.value,400);
      if(!issue&&!draft.text){message.textContent='写一下哪里有问题。';return;}
      remote.href=issueUrl({...draft,issue,version:'0.13.0'});
      remote.hidden=false;
      remote.click();
      message.textContent='在 GitHub 点「Submit new issue」后，标记就存到私有库了。';
    };
  }
  G.CNFeedback={setup,issueUrl,get selecting(){return marking;}};
})(typeof window!=='undefined'?window:globalThis);
