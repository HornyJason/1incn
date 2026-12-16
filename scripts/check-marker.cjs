const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {parseHTML}=require('linkedom');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const html=read('index.html'),{document}=parseHTML(html);
const $=s=>document.querySelector(s);
const entry='[data-feedback-entry]';
const box=$('#feedbackDialog'),form=$('#feedbackForm'),note=$('#feedbackNote'),send=$('#feedbackSave');
const requests=[];
let selection=null,success=false;
const win={document,AbortController,crypto:{getRandomValues:array=>crypto.getRandomValues(array)},
  getSelection:()=>selection,fetch:async(url,opt)=>{
    assert.equal(opt.method,'POST');
    const {entries}=JSON.parse(opt.body);assert.equal(entries.length,1);
    requests.push(entries[0]);
    return {ok:success,status:success?200:503,json:async()=>({count:1})};
  }};
vm.runInNewContext(read('cn-feedback.js'),{window:win,setTimeout,clearTimeout});
box.showModal=()=>{box.open=true;};
box.close=()=>{box.open=false;};
win.CNFeedback.setup(index=>({view:'life',age:33,year:2026,seed:29,logIndex:index}));
const trigger=(where='header.top')=>$(where+' '+entry).click();
const submit=()=>form.onsubmit({preventDefault(){}});
async function check(){
  $('#assetBody').innerHTML='<button data-funds="overview" aria-current="page">总览</button><div class="cn-budget"><div><span>全部存款</span><b>123元</b></div></div><article class="cn-asset-card"><b>二手代步车</b></article>';
  trigger('#assetDialog');$('.cn-budget b').click();
  assert.ok(box.open);assert.equal($('#feedbackQuote').textContent,'全部存款 123元');
  note.value='账目不对';await submit();
  assert.ok(box.open);assert.equal(note.value,'账目不对');assert.equal(send.textContent,'重新发送');
  success=true;await submit();
  assert.equal(requests.length,2);assert.ok(!box.open);
  assert.deepEqual(requests[0],requests[1]);const row=requests[0];
  assert.match(row.id,/^[a-f\d]{8}-[a-f\d]{4}-4[a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/);
  assert.equal(row.action,'funds_overview');assert.equal(row.surface,'assetDialog');
  assert.ok(html.includes('cn-feedback.js?v='+row.version));
  selection={anchorNode:$('.cn-asset-card b').firstChild,toString:()=> '代步车',removeAllRanges(){selection=null;}};
  trigger('#assetDialog');assert.equal($('#feedbackQuote').textContent,'代步车');assert.equal(send.textContent,'发送');box.close();
  $('#bFamily').innerHTML='<dt>家庭收入</dt><dd>3200元</dd>';
  trigger();$('#bFamily dd').click();assert.equal($('#feedbackQuote').textContent,'家庭收入 3200元');box.close();
  $('#feed').innerHTML='<li data-index="17"><span class="tw">有一封信</span></li>';
  trigger();$('.tw').click();await submit();
  assert.equal(requests.at(-1).logIndex,17);assert.notEqual(requests.at(-1).id,row.id);
  $('#mOpts').innerHTML='<button data-i="2">回家</button>';
  trigger('#modal');$('#mOpts button').click();await submit();
  assert.equal(requests.at(-1).option,2);assert.equal(requests.at(-1).text,'回家');
  const button=document.createElement('button');
  button.textContent='首付自住';button.disabled=true;button.dataset.asset='buyHome';
  $('#assetBody').append(button);trigger('#assetDialog');
  for(const type of ['pointerdown','pointerup']){
    const event=new document.defaultView.Event(type,{bubbles:true});
    Object.assign(event,{pointerId:2,clientX:50,clientY:40});
    button.dispatchEvent(event);
  }
  assert.ok(box.open&&button.disabled);assert.equal($('#feedbackQuote').textContent,'首付自住');
  box.close();
  button.dataset.homeContext='普通两居 · 可用存款 120,000 元 · 可用存款还差 1 元';
  trigger('#assetDialog');
  for(const type of ['pointerdown','pointerup']){
    const event=new document.defaultView.Event(type,{bubbles:true});
    Object.assign(event,{pointerId:3,clientX:50,clientY:40});
    button.dispatchEvent(event);
  }
  assert.match($('#feedbackQuote').textContent,/首付自住.*普通两居.*还差 1 元/);box.close();
  trigger('#correspondenceDialog');$('#correspondenceTitle').click();
  assert.equal($('#feedbackQuote').textContent,'书信与文书');
  console.log('标记覆盖账目、家庭资料、划选、时间线、文书、事件和失败重试。');
}
check().catch(e=>{console.error(e);process.exitCode=1;});
