/* ===== 2027-01-03: 見ていた位置・探す条件・書きかけを残す ===== */
/* 一覧から案件を開いて戻ったとき、同じカードが同じ高さに来るようにする */
const SCR={};let SCK='',SCP=null;
const scrK=()=>st.pid?'p|'+st.pid+'|'+st.tab:st.t;
document.addEventListener('click',e=>{const c=!st.pid&&e.target.closest('#app [data-p],#app [data-xo1]');SCP=c?{a:c.dataset.p?'data-p':'data-xo1',v:c.dataset.p||c.dataset.xo1,y:c.getBoundingClientRect().top}:SCP},true);
const R24=render;render=function(){
 const o=SCK,k=scrK(),fromP=/^p\|/.test(o)&&!st.pid;if(o&&o!==k)SCR[o]=scrollY;
 R24();SCK=k;rpkS();fdPut();
 {const t=document.querySelector('#app .ptab'),b=t&&t.querySelector('.on');if(b)t.scrollLeft=b.offsetLeft-(t.clientWidth-b.offsetWidth)/2}
 if(fromP&&o!==k&&SCR[k]!==undefined&&st.t!=='add'){const y=SCR[k],p=SCP;queueMicrotask(()=>{if(scrK()!==k)return;window.scrollTo(0,y);const c=p&&document.querySelector(`#app [${p.a}="${CSS.escape(p.v)}"]`);if(c){const d=c.getBoundingClientRect().top-p.y;if(Math.abs(d)>1&&Math.abs(d)<400)window.scrollBy(0,d)}})}
 flS()};
/* 探す条件は、その日のうちはアプリを開き直しても残す。次の日は全部の現場から始める */
let FLK='';const flS=()=>{const v=JSON.stringify({d:today(),f:st.f,g:st.g||'',q:st.q||''});if(v===FLK)return;FLK=v;try{localStorage.setItem('wk-flt',v)}catch(e){}};
document.addEventListener('input',e=>{if(e.target.id==='sqi')setTimeout(flS,0)});
try{const v=JSON.parse(localStorage.getItem('wk-flt')||'null');if(v&&v.d===today()){if(fOK(v.f))st.f=v.f;st.g=String(v.g||'').slice(0,60);st.q=String(v.q||'').slice(0,50)}}catch(e){}
/* メンバー・グループ・工程の入力の途中を残す。登録できたら消す(日報・チャット・追加工事・案件追加は前からある) */
const FDI=['ft','fmb','fg'];let FDS={};try{FDS=JSON.parse(localStorage.getItem('wk-fds')||'{}')||{};Object.keys(FDS).forEach(k=>{if(!(Date.now()-FDS[k]._t<864e5))delete FDS[k]})}catch(e){}
const fdSv=()=>{try{localStorage.setItem('wk-fds',JSON.stringify(FDS))}catch(e){}},fdK=f=>f&&FDI.includes(f.id)&&st.pid?st.pid+'|'+f.id:'';
document.addEventListener('input',e=>{const k=fdK(e.target.form);if(!k)return;const o=Object.fromEntries(new FormData(e.target.form)),n=['n','r','t','name','leader','work'].some(x=>String(o[x]||'').trim());o._t=Date.now();if(n)FDS[k]=o;else delete FDS[k];fdSv()});
window.addEventListener('submit',e=>{const k=fdK(e.target);if(k&&!e.defaultPrevented&&k in FDS){const v=FDS[k];delete FDS[k];fdSv();/* 確認で止まったときは戻す */setTimeout(()=>{if(document.contains(e.target)){FDS[k]=v;fdSv()}},0)}},true);
function fdPut(){FDI.forEach(i=>{const f=document.getElementById(i),v=FDS[fdK(f)];if(!v)return;for(const n in v){const x=f.elements[n];if(x&&x.type!=='hidden'&&!(x.value&&/^(n|r|t|name|leader|work)$/.test(n)))x.value=v[n]}})}
render();
