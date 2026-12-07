// 与课程模板使用相同 API 与日志字段，增加取消、超时和错误处理。
function newSession(){return 's'+Date.now().toString(36)+Math.random().toString(36).slice(2,8)}
async function askAgent(messages,{session,version,mode='auto',signal}={}){
 const C=window.CONFIG, ctrl=new AbortController();
 const abort=()=>ctrl.abort();
 if(signal?.aborted) abort(); else signal?.addEventListener('abort',abort,{once:true});
 const timer=setTimeout(abort,90000);
 try{
  const contextQuery=messages.filter(m=>m.role==='user').slice(-3).map(m=>m.content||'').join('\n');
  const system=window.buildSystem(mode,contextQuery);
  const res=await fetch(C.LAB+'/api/hw3/chat',{method:'POST',headers:{'Content-Type':'application/json'},signal:ctrl.signal,body:JSON.stringify({project:C.PROJECT,system,messages:messages.slice(-(C.KEEP_TURNS*2+1)),session:session||'',version:version||C.VERSION,temperature:C.TEMPERATURE,max_tokens:C.MAX_TOKENS})});
  let r; try{r=await res.json()}catch{throw Error('服务器返回格式错误（HTTP '+res.status+'）')}
  if(!res.ok||!r.ok)throw Error(r.msg||'请求失败（HTTP '+res.status+'）');
  if(typeof r.reply!=='string')throw Error('未收到有效回答');
  return r;
 }catch(e){if(e.name==='AbortError')throw Error(signal?.aborted?'已停止等待（服务器可能仍记录请求）':'等待超时，请重试');throw e}
 finally{clearTimeout(timer);signal?.removeEventListener('abort',abort)}
}
async function labelLog(logId,label,note=''){
 const res=await fetch(CONFIG.LAB+'/api/hw3/label',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({project:CONFIG.PROJECT,log_id:logId,label,note})});
 const r=await res.json();if(!res.ok||!r.ok)throw Error(r.msg||'标签保存失败');return r;
}
function renderReply(s){return String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br>')}
Object.assign(window,{askAgent,labelLog,renderReply,newSession});
