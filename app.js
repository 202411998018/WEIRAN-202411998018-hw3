(()=> {
const $=id=>document.getElementById(id),log=$('log'),q=$('q'),send=$('send'),stop=$('stop'),state=$('state');
let messages=[],session=newSession(),active=null;
const welcome=log.innerHTML;
function bubble(kind,text){const el=document.createElement('div');el.className='msg '+kind;el.innerHTML=renderReply(text);log.append(el);log.parentElement.scrollTop=log.parentElement.scrollHeight;return el}
function setBusy(on){send.disabled=on;stop.disabled=!on;$('reset').disabled=on;if(state)state.textContent=on?'正在生成回答…':'可开始提问'}
function sendQuestion(text){
 text=(text||'').trim();if(!text||active)return;
 const intro=log.querySelector('.welcome');if(intro)intro.remove();
 messages.push({role:'user',content:text});bubble('user',text);
 const pending=bubble('bot','正在思考……');const controller=new AbortController();active=controller;setBusy(true);
 askAgent(messages,{session,mode:'auto',signal:controller.signal}).then(r=>{
   messages.push({role:'assistant',content:r.reply});pending.innerHTML=renderReply(r.reply);
   const meta=document.createElement('div');meta.className='meta';
   const bits=[];if(Number.isFinite(r.latency_ms))bits.push('用时 '+(r.latency_ms/1000).toFixed(1)+' 秒');if(r.quota&&r.quota.calls_left!=null)bits.push('剩余提问 '+r.quota.calls_left+' 次');bits.push('请结合课程资料核对');
   meta.textContent=bits.join(' · ');pending.append(meta);
 }).catch(e=>{
   messages.pop();pending.className='msg err';pending.textContent=e.message+'。你的问题已保留在输入框中，可以修改后重试。';if(!q.value)q.value=text;
 }).finally(()=>{if(active===controller)active=null;setBusy(false);q.focus();log.parentElement.scrollTop=log.parentElement.scrollHeight});
}
$('form').addEventListener('submit',e=>{e.preventDefault();if(active||!q.value.trim())return;const text=q.value;q.value='';q.style.height='auto';sendQuestion(text)});
q.addEventListener('input',()=>{q.style.height='auto';q.style.height=Math.min(q.scrollHeight,180)+'px'});
q.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('form').requestSubmit()}});
document.querySelectorAll('.examples button').forEach(b=>b.addEventListener('click',()=>sendQuestion(b.dataset.question||b.textContent)));
stop.addEventListener('click',()=>active?.abort());
$('reset').addEventListener('click',()=>{if(active)return;if(messages.length&&!confirm('开始新对话？当前页面中的对话将清空，服务器已有记录不会删除。'))return;messages=[];session=newSession();log.innerHTML=welcome; q.value='';q.style.height='auto';q.focus();document.querySelectorAll('.examples button').forEach(b=>b.addEventListener('click',()=>sendQuestion(b.dataset.question||b.textContent)))});
})();
