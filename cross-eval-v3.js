(()=> {
const $=id=>document.getElementById(id);
const VERSION='v3';
const TARGETS=['C07','C11','C13','C14','C15','C18'];
const TESTS=window.CROSS_TESTS||[];
const results=Object.create(null);
let busy=false;

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const valid=t=>t&&/^C\d{2}$/.test(t.id)&&typeof t.q==='string'&&t.q.trim()&&typeof t.expect==='string'&&t.expect.trim()&&Array.isArray(t.rubric)&&Math.abs(t.rubric.reduce((a,x)=>a+Number(x.points||0),0)-2)<1e-9;
const ready=TESTS.length===20&&new Set(TESTS.map(t=>t.id)).size===20&&TESTS.every(valid);
const sections=[
 {key:'W1–W4',title:'W1–W4 · 工程心理学基础与研究方法',ids:['C01','C02','C03','C04','C05','C06']},
 {key:'W5–W8',title:'W5–W8 · 感知、注意与显示设计',ids:['C07','C08','C09','C10','C11','C12','C13','C14','C15','C16']},
 {key:'W9',title:'W9 · 工作记忆',ids:['C17','C18','C19','C20']}
];

$('ver').textContent=VERSION;
$('ready').textContent=!ready?'测试集校验失败：需要 20 道唯一题目，且每题评分标准合计为 2 分。':'测试集已冻结：20 道题、每题 2 分、总分 40 分。每题使用独立会话；可重点复测 6 题或全部运行 20 题；完成后立即导出 CSV。';

function rubricHtml(t){
 return '<ol class="rubric">'+t.rubric.map(x=>'<li><span>'+esc(x.criterion)+'</span><b>'+Number(x.points).toFixed(1)+'</b></li>').join('')+'</ol><div class="expect">'+esc(t.expect)+'</div>';
}
function renderSection(s){
 const ts=s.ids.map(id=>TESTS.find(t=>t.id===id)).filter(Boolean);
 const html='<tr><th>编号 / 操作</th><th>测试问题</th><th>参考答案与评分要点（2 分）</th><th>模型原始回答</th><th>响应时间 / 状态</th></tr>'+
 ts.map(t=>{
  const r=results[t.id]||{};
  const answer=r.reply?renderReply(r.reply):r.error?'<span class="error-text">'+esc(r.error)+'</span>':r.busy?'正在运行…':'尚未运行';
  const status=r.reply?'已完成':r.error?'请求失败':r.busy?'运行中':'待运行';
  return '<tr><td><strong>'+esc(t.id)+'</strong><small class="topic">'+esc(t.topic)+'</small><button class="run-one" data-run="'+esc(t.id)+'" '+(busy||!ready?'disabled':'')+'>运行本题</button></td>'+
   '<td>'+esc(t.q)+'</td><td>'+rubricHtml(t)+'</td><td class="answer-cell">'+answer+'</td><td class="status-cell">'+status+(Number.isFinite(r.ms)?'<small>'+Math.round(r.ms)+' ms</small>':'')+(r.log_id?'<small>日志 ID：'+esc(r.log_id)+'</small>':'')+'</td></tr>';
 }).join('');
 return '<section class="suite-section"><h2>'+s.title+'</h2><div class="tablewrap"><table>'+html+'</table></div></section>';
}
function draw(){
 const done=TESTS.filter(t=>results[t.id]?.reply||results[t.id]?.error).length;
 const failed=TESTS.filter(t=>results[t.id]?.error).length;
 const times=TESTS.map(t=>results[t.id]?.ms).filter(Number.isFinite);
 const avg=times.length?Math.round(times.reduce((a,b)=>a+b,0)/times.length):0;
 $('all').disabled=busy||!ready;
 $('targeted').disabled=busy||!ready;
 $('csv').disabled=busy||!Object.values(results).some(r=>r.reply||r.error);
 $('sum').innerHTML=[
  ['完成题数',done+'/20'],
  ['请求失败',String(failed)],
  ['平均响应时间',times.length?avg+' ms':'—'],
  ['已返回回答',TESTS.filter(t=>results[t.id]?.reply).length+'/20']
 ].map(([k,v])=>'<div>'+k+'<strong>'+v+'</strong></div>').join('');
 $('progress').textContent='当前进度：'+done+' / 20';
 $('sections').innerHTML=sections.map(renderSection).join('');
 document.querySelectorAll('[data-run]').forEach(b=>b.onclick=()=>single(TESTS.find(t=>t.id===b.dataset.run)));
}
async function run(t){
 results[t.id]={busy:true};
 draw();
 const start=performance.now();
 try{
  const r=await askAgent([{role:'user',content:t.q}],{
   session:'cross-'+VERSION+'-'+t.id+'-'+newSession(),
   version:CONFIG.VERSION
  });
  results[t.id]={reply:r.reply,log_id:r.log_id??'',ms:performance.now()-start,status:'ok'};
 }catch(e){
  results[t.id]={error:e.message,ms:performance.now()-start,status:'error'};
 }
 draw();
}
async function single(t){
 if(busy||!ready||!t)return;
 if((results[t.id]?.reply||results[t.id]?.error)&&!confirm('重新运行会替换本页该题结果；服务器可能仍保留此前请求日志。继续？'))return;
 busy=true;draw();
 await run(t);
 busy=false;draw();
}
$('all').onclick=async()=>{
 if(busy||!ready)return;
 if(Object.values(results).some(r=>r.reply||r.error)&&!confirm('重新运行会替换本页已有结果。建议先导出 CSV。继续？'))return;
 busy=true;draw();
 for(let i=0;i<TESTS.length;i++){
  $('status').textContent='正在运行 '+(i+1)+' / 20：'+TESTS[i].id;
  await run(TESTS[i]);
 }
 busy=false;
 $('status').textContent='20 道题运行结束。请先检查失败记录，再导出 CSV。';
 draw();
};
$('targeted').onclick=async()=>{
 if(busy||!ready)return;
 if(TARGETS.some(id=>results[id]?.reply||results[id]?.error)&&!confirm('重新运行会替换重点题目的已有结果，建议先导出 CSV。继续？'))return;
 busy=true;draw();
 for(let i=0;i<TARGETS.length;i++){
  const t=TESTS.find(x=>x.id===TARGETS[i]);
  $('status').textContent='重点复测 '+(i+1)+' / '+TARGETS.length+'：'+t.id;
  await run(t);
 }
 busy=false;
 $('status').textContent='重点复测结束。未运行题保留 not_run 状态，请导出 CSV。';
 draw();
};
$('csv').onclick=()=>{
 const q=x=>'"'+String(x??'').replace(/"/g,'""')+'"';
 const rows=[[
  'version','id','section','topic','question','reference_answer','rubric_2pt',
  'reply','log_id','latency_ms','status','error','manual_score_2pt','error_type','review_notes'
 ],...TESTS.map(t=>{
  const r=results[t.id]||{};
  return [
   VERSION,t.id,t.section,t.topic,t.q,t.expect,
   t.rubric.map(x=>x.criterion+' ('+x.points+'分)').join('；'),
   r.reply??'',r.log_id??'',r.ms??'',r.status??(r.busy?'running':'not_run'),
   r.error??'','','',''
  ];
 })];
 const blob=new Blob(['\ufeff'+rows.map(row=>row.map(q).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});
 const url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download='cross_chapter_'+VERSION+'.csv';a.click();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
};
draw();
})();