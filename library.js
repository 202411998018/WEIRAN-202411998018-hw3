(()=>{
const $=id=>document.getElementById(id);
const chunks=window.COURSE_CHUNKS||[];
const weeks=[...new Set(chunks.map(c=>c.week))];
const labels={W1:"学科起源与设计",W2:"研究方法",W3:"信号检测论",W4:"SDT 工程应用",W5:"选择性注意",W6:"视觉搜索",W7:"显示设计",W8:"空间认知",W9:"工作记忆",W10:"工作负荷与多资源"};
let week=weeks[0]||"",selection=null,quote=null,messages=[],session=newSession(),active=null;
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function normalized(s){return String(s||"").toLowerCase().replace(/\s+/g,"")}
function found(c,q){return !q||normalized([c.week,c.title,c.content,c.file,...(c.keywords||[])].join(" ")).includes(q)}
function paragraphs(text){const parts=String(text).match(/[^。]+(?:。|$)/g)||[text];const result=[];let p="";for(const part of parts){p+=part;if(p.length>=125){result.push(p);p=""}}if(p)result.push(p);return result}
function render(){
 const q=normalized($("search").value);
 const matching=chunks.map((c,i)=>({c,i})).filter(x=>found(x.c,q));
 const shown=q?matching:matching.filter(x=>x.c.week===week);
 $("week-nav").innerHTML=weeks.map(w=>'<button type="button" data-week="'+esc(w)+'" aria-current="'+(!q&&week===w)+'"><span class="week-label">'+esc(w)+'</span><span class="week-topic">'+esc(labels[w]||w)+'</span></button>').join("");
 $("reader-title").textContent=q?"搜索结果":week+" · "+(labels[week]||"");
 $("reader-description").textContent=q?matching.length+" 个相关知识片段": "课程课件整理摘要，非完整课件原文。";
 $("articles").innerHTML=shown.length?shown.map(({c,i})=>'<article class="note-card" data-chunk="'+i+'"><h2>'+esc(c.title)+'</h2><p class="note-source">'+esc(c.file+" · "+c.pages)+'</p><div class="note-text" data-content="'+i+'">'+paragraphs(c.content).map(p=>'<p>'+esc(p)+'</p>').join("")+'</div><footer><button type="button" data-quote="'+i+'">引用本节提问</button></footer></article>').join(""):'<p>没有匹配的课程内容，请尝试其他关键词。</p>';
 selection=null;$("selection-bar").hidden=true;
}
$("week-nav").addEventListener("click",e=>{const b=e.target.closest("[data-week]");if(!b)return;week=b.dataset.week;$("search").value="";render();document.querySelector(".reader").scrollTop=0});
$("search").addEventListener("input",render);
function captureSelection(){
 const s=window.getSelection();if(!s||s.isCollapsed||!s.anchorNode||!s.focusNode)return;
 const a=s.anchorNode.nodeType===1?s.anchorNode:s.anchorNode.parentElement;
 const b=s.focusNode.nodeType===1?s.focusNode:s.focusNode.parentElement;
 const box=a?.closest("[data-content]");
 if(!box||box!==b?.closest("[data-content]"))return;
 const content=s.toString().trim();if(!content)return;
 selection={i:Number(box.dataset.content),text:content};$("selection-preview").textContent=content;$("selection-bar").hidden=false;
}
document.addEventListener("selectionchange",captureSelection);
function attach(i,text){
 const c=chunks[i];if(!c)return;quote={i,text:text||c.content};
 $("quote-title").textContent=c.week+" · "+c.title;$("quote-preview").textContent=quote.text;$("quote-box").hidden=false;
 $("selection-bar").hidden=true;selection=null;$("study-q").focus();
 if(window.innerWidth<=800)$("study-chat").scrollIntoView({block:"start",behavior:"smooth"});
}
$("articles").addEventListener("click",e=>{const b=e.target.closest("[data-quote]");if(b)attach(Number(b.dataset.quote))});
$("quote-selection").addEventListener("click",()=>{if(selection)attach(selection.i,selection.text)});
function clearQuote(){quote=null;$("quote-box").hidden=true;$("quote-title").textContent="";$("quote-preview").textContent=""}
$("clear-quote").addEventListener("click",clearQuote);
function show(kind,text,quoted){
 const el=document.createElement("div");el.className="study-message "+kind;
 if(quoted){const label=document.createElement("span");label.className="quoted";label.textContent=quoted;el.append(label)}
 const body=document.createElement("div");body.innerHTML=renderReply(text);el.append(body);
 $("study-log").querySelector(".study-empty")?.remove();$("study-log").append(el);$("study-log").scrollTop=$("study-log").scrollHeight;return {el,body};
}
function busy(on){$("study-send").disabled=on;$("study-stop").disabled=!on;$("reset-study").disabled=on}
$("study-form").addEventListener("submit",async e=>{
 e.preventDefault();const q=$("study-q").value.trim();if(!q||active)return;
 const attached=quote?{...quote}:null;
 const c=attached?chunks[attached.i]:null;
 const prompt=c?"【课程知识库引用（整理摘要，非原文）】\n"+c.week+"｜"+c.title+"\n来源："+c.file+"，"+c.pages+"\n"+attached.text+"\n\n【我的问题】"+q:q;
 $("study-q").value="";clearQuote();show("user",q,c?c.week+" · "+c.title+"："+attached.text:null);
 const pending=show("bot","正在思考…");messages.push({role:"user",content:prompt});
 const controller=new AbortController();active=controller;busy(true);
 try{const r=await askAgent(messages,{session,mode:"auto",signal:controller.signal});messages.push({role:"assistant",content:r.reply});pending.body.innerHTML=renderReply(r.reply);if(Number.isFinite(r.latency_ms)){const m=document.createElement("div");m.className="response-meta";m.textContent="用时 "+(r.latency_ms/1000).toFixed(1)+" 秒";pending.el.append(m)}}
 catch(e){messages.pop();pending.el.className="study-message err";pending.body.textContent=e.message+"。可以修改后重试。";if(!$("study-q").value)$("study-q").value=q;if(attached&&!quote){quote=attached;$("quote-title").textContent=c.week+" · "+c.title;$("quote-preview").textContent=attached.text;$("quote-box").hidden=false}}
 finally{active=null;busy(false);$("study-log").scrollTop=$("study-log").scrollHeight;$("study-q").focus()}
});
$("study-q").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();$("study-form").requestSubmit()}});
$("study-stop").addEventListener("click",()=>active?.abort());
$("reset-study").addEventListener("click",()=>{if(active)return;if(messages.length&&!confirm("开始新对话？当前对话将清空。"))return;messages=[];session=newSession();clearQuote();$("study-q").value="";$("study-log").innerHTML='<div class="study-empty">阅读课程内容时，可引用一段文字并提出问题。</div>'});
render();
})();