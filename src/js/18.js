/* ===== 12/26-V: 二重送信の防止・電話番号・手帳取込の確認 ===== */
const SBT=new WeakMap();
window.addEventListener('submit',e=>{const f=e.target;if(!f||!f.id)return;const no=t=>{e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();if(t)msg(t,4500)};
 if(f.closest('#app')&&ldg())return no('まだ読み込み中です。一覧が出てから、もう一度お試しください');
 if(e.defaultPrevented)return;
 /* 同じボタンの連打は、1回目だけを受け付ける */
 if(f.id!=='fxw'){if(Date.now()-(SBT.get(f)||0)<1500||Date.now()-(SBT.last&&SBT.last.id===f.id?SBT.last.t:0)<700)return no();SBT.set(f,Date.now());SBT.last={id:f.id,t:Date.now()};
  const b=f.querySelector('button.btn.p');if(b){b.disabled=true;setTimeout(()=>{b.disabled=false},1500)}}
 const t=f.querySelector('input[type=tel]');if(t&&t.value.trim()&&!telOk(t.value)){no();SBT.delete(f);SBT.last=null;const b=f.querySelector('button.btn.p');if(b)b.disabled=false;fErr(t,'電話番号は、0から始まる10〜11けたで入れてください(例: 090-1234-5678)')}
},true);
/* 入力の間違いで止めたときは、すぐ押し直せるようにする */
const FE0=fErr;fErr=function(el,t){if(!el){msg(t,5000);return}FE0(el,t);const f=el.closest('form');if(f){xwSay(f,t);el.addEventListener('input',()=>xwSay(f,''),{once:true});SBT.delete(f);SBT.last=null;const b=f.querySelector('button.btn.p');if(b)b.disabled=false}};
function impParse(txt,p){const nw=new Date(),z=x=>String(x).padStart(2,'0'),seen=new Set((p.tasks||[]).map(t=>[t.n,t.s,t.e].join('|')));
 const yr=m=>{const k=+m-(nw.getMonth()+1);return nw.getFullYear()+(k<-6?1:k>6?-1:0)},ok=(y,m,d)=>{const x=new Date(y,m-1,d);return x.getMonth()===m-1&&x.getDate()===d};
 return String(txt).split(/\r\n|\r|\n/).map(l=>l.trim()).filter(Boolean).map(l=>{const o={l:l},c=l.replace(/[０-９／－：　]/g,x=>x==='　'?' ':String.fromCharCode(x.charCodeAt(0)-0xFEE0)),m=c.match(/^(\d{1,2})[\/月](\d{1,2})日?(?:\s*[-~〜～ー]\s*(\d{1,2})[\/月](\d{1,2})日?)?[\s:]+(.+)$/),er=t=>Object.assign(o,{er:t});
  if(!m)return er('「12/24 基礎工事」の形にしてください');const n=m[5].trim();if(/\d{1,2}[\/月]\d{1,2}/.test(n))return er('1行に2つの日付が入っています。行を分けてください');
  const y=yr(m[1]);if(!ok(y,+m[1],+m[2]))return er(m[1]+'/'+m[2]+' という日はありません');const s=y+'-'+z(m[1])+'-'+z(m[2]);let e=s;
  if(m[3]){let y2=y;if(+m[1]>=10&&+m[3]<=3)y2++;if(!ok(y2,+m[3],+m[4]))return er(m[3]+'/'+m[4]+' という日はありません');e=y2+'-'+z(m[3])+'-'+z(m[4]);if(e<s)return er('終わりの日が、始まりの日より前です')}
  const t={n:n.slice(0,200),s:s,e:e,st:'',et:'',done:0,col:TCOL[0]},k=[t.n,s,e].join('|');if(seen.has(k))return er('同じ工程がすでにあります');seen.add(k);return Object.assign(o,{t:t})})}
function impInit(p){const f=document.getElementById('fim');if(!f)return;const ta=f.querySelector('textarea'),v=document.getElementById('imv'),b=f.querySelector('.btn.p');let R=null;const pid=p.id;
 const rs=()=>{R=null;st.imp=ta.value;v.innerHTML='';b.textContent='内容を確かめる';b.disabled=false};ta.oninput=rs;
 f.onsubmit=e=>{e.preventDefault();const q=S.find(x=>x.id===pid);if(!q)return;
  if(!R){R=impParse(ta.value,q);const g=R.filter(x=>x.t).length,ng=R.length-g,d=x=>sld(x).slice(2);v.innerHTML='<div class="imh">取り込める '+g+'件'+(ng?'・<b>直す所 '+ng+'件</b>':'')+'</div>'+R.map(x=>x.t?`<div class="imr"><b>${esc(x.t.n)}</b><small>${d(x.t.s)}${x.t.e!==x.t.s?' 〜 '+d(x.t.e):''}</small></div>`:`<div class="imr ng"><b>${esc(x.l)}</b><small>⚠ ${esc(x.er)}</small></div>`).join('');b.textContent=g?g+'件を工程に取り込む':'上の内容を直してください';setTimeout(()=>{b.disabled=!g;SBT.delete(f);SBT.last=null},g?500:0);v.scrollIntoView({block:'nearest'});return}
  const L=R.filter(x=>x.t).map(x=>x.t),ng=R.filter(x=>!x.t);if(!L.length)return;q.tasks.push(...L);st.imp=ng.map(x=>x.l).join('\n');save();if(!ng.length)st.tab='gantt';render();msgS(L.length+'件の工程を取り込みました'+(ng.length?'。残りの'+ng.length+'件は、直してからもう一度お試しください':''),ng.length?5000:0)}}
