// 等方差正态 yes/no SDT。Phi 的近似误差约 7.5e-8，z 用二分法反求。
(function(){
function phi(x){const a=Math.abs(x),t=1/(1+0.2316419*a),p=1-Math.exp(-a*a/2)/Math.sqrt(2*Math.PI)*(0.31938153*t-0.356563782*t*t+1.781477937*t**3-1.821255978*t**4+1.330274429*t**5);return x>=0?p:1-p}
function z(p){if(!(p>0&&p<1))throw Error('概率须在 0 与 1 之间');let a=-9,b=9;for(let i=0;i<60;i++){let m=(a+b)/2;if(phi(m)<p)a=m;else b=m}return(a+b)/2}
function calc(h,m,f,cr){if(![h,m,f,cr].every(n=>Number.isInteger(n)&&n>=0&&n<=1000000)||h+m===0||f+cr===0)throw Error('请输入 0–1,000,000 的整数，且信号与噪声试次均大于零。');let H=h/(h+m),F=f/(f+cr);const corrected=[H,F].some(p=>p===0||p===1);if(corrected){H=(h+.5)/(h+m+1);F=(f+.5)/(f+cr+1)}const d=z(H)-z(F),c=-(z(H)+z(F))/2;return{H,F,d,c,beta:Math.exp(d*c),corrected}}
window.SDT={phi,z,calc};const $=id=>document.getElementById(id);if(!$('dp'))return;
const pct=x=>(100*x).toFixed(1)+'%';const sx=x=>28+(x+4.5)*34,sy=(x,m)=>170-125*Math.exp(-.5*(x-m)**2);
function render(){const d=+$('dp').value,c=+$('crit').value,H=phi(d/2-c),F=phi(-d/2-c);$('dv').textContent=d.toFixed(1);$('cv').textContent=c.toFixed(1);
const curve=(m,color)=>'<path d="M'+sx(-4.5)+' 170 '+Array.from({length:181},(_,i)=>{const x=-4.5+i/20;return 'L'+sx(x)+' '+sy(x,m)}).join(' ')+' L'+sx(4.5)+' 170 Z" fill="'+color+'" fill-opacity=".12" stroke="'+color+'" stroke-width="2"/>';
$('dist').innerHTML='<path d="M28 170 H334" stroke="#52666b"/>'+curve(-d/2,'#285d96')+curve(d/2,'#a16a25')+'<path d="M'+sx(c)+' 24 V170" stroke="#182d3a" stroke-dasharray="5 4" stroke-width="2"/><text x="'+sx(c)+'" y="16" text-anchor="middle" font-size="11">c</text>'+[-4,-2,0,2,4].map(x=>'<text x="'+sx(x)+'" y="185" font-size="10" text-anchor="middle">'+x+'</text>').join('')+'<text x="180" y="204" text-anchor="middle" font-size="11">内部证据强度</text>';
const X=p=>42+p*186,Y=p=>168-p*144;const path=Array.from({length:101},(_,i)=>{const f=i/100,h=i===0?0:i===100?1:phi(z(f)+d);return(i?'L':'M')+X(f)+' '+Y(h)}).join(' ');
$('roc').innerHTML='<path d="M42 24 V168 H228" fill="none" stroke="#52666b"/><path d="M42 168 L228 24" stroke="#869699" stroke-dasharray="4 4"/><path d="'+path+'" stroke="#11665d" stroke-width="2.5" fill="none"/><circle cx="'+X(F)+'" cy="'+Y(H)+'" r="5" fill="#98601d" stroke="white" stroke-width="1.5"/><g font-size="10" fill="#182d3a"><text x="38" y="183">0</text><text x="225" y="183">1</text><text x="29" y="28">1</text><text x="134" y="201" text-anchor="middle">虚报率 F</text><text x="13" y="98" transform="rotate(-90 13 98)" text-anchor="middle">击中率 H</text></g>';
$('rates').innerHTML=[['击中率',H],['虚报率',F],['漏报率',1-H],['正确拒斥率',1-F]].map(([k,v])=>'<div>'+k+'<strong>'+pct(v)+'</strong></div>').join('');
$('explain').textContent='当前标准：'+(c>0?'偏保守':c<0?'偏宽松':'中性')+'；β = '+Math.exp(d*c).toFixed(3)+'。固定 d′，调低 c 会使击中率和虚报率同时升高；提高 d′ 则使 ROC 向左上移动。';
}
['dp','crit'].forEach(id=>$(id).addEventListener('input',render));$('sdt-reset').onclick=()=>{$('dp').value=1.5;$('crit').value=0;render()};$('sdt-ask').onclick=()=>{const d=+$('dp').value,c=+$('crit').value;window.setQuestion('在等方差 yes/no 模型中，d′='+d+'，c='+c+'，H≈'+pct(phi(d/2-c))+'，F≈'+pct(phi(-d/2-c))+'。请解释这组结果并给出工程应用例子。')};
$('calc').onsubmit=e=>{e.preventDefault();try{const r=calc(...['h','m','f','cr'].map(id=>+$(id).value));$('calc-result').textContent=(r.corrected?'已对两率做 log-linear 修正。':'未修正。')+' H='+pct(r.H)+'，F='+pct(r.F)+'，d′='+r.d.toFixed(3)+'，c='+r.c.toFixed(3)+'，β='+r.beta.toFixed(3)}catch(e){$('calc-result').textContent=e.message}};render();
})();
