/* 予定は番号で保存しているため、番号は変えない。並び順は CATO。休み(8番)は選べないが、前に入れた予定の表示には残す */
const CATS=[['電気チェック','#2f8f6b'],['器具取付','#3b82c4'],['配線・配管','#f08a24'],['検査・確認','#d9534f'],['打合せ','#8e5bc4'],['資材搬入','#8b6b4a'],['点検・修理','#1fb5c8'],['引渡し','#e0609a'],['休み','#6b7280'],['その他','#c9a400'],['応援','#0f766e'],['開口','#b45309'],['仕上げ','#a21caf'],['エアコン取付','#0284c7'],['エアコン清掃','#65a30d'],['据え付け','#be123c'],['申請','#4f5bd5'],['見積もり','#7d8f1a'],['会議','#6d4fd0'],['手直し','#d9480f'],['LED化','#3f9b3f'],['現調','#c2399b']];
const CATO=[0,1,2,11,12,15,13,14,20,6,19,3,5,7,21,17,16,4,18,10,9],catB=(cs,f)=>CATO.concat((cs||[]).filter(i=>CATS[i]&&!CATO.includes(i))).map(i=>f(CATS[i],i)).join("");
let EV=[],EVT=[];const evSet=L=>{EV=L.filter(e=>!e.del);EVT=L.filter(e=>e.del)};if(!CLOUD)try{evSet((JSON.parse(localStorage.getItem('genba-ev'))||[]).map(cleanE).filter(Boolean))}catch(e){}
const saveEv=()=>{if(CLOUD)return;try{localStorage.setItem('genba-ev',JSON.stringify(EV.concat(EVT)))}catch(e){}};
let EVW=()=>{},EVD=()=>{},EVS=()=>{};
const WK=['日','月','火','水','木','金','土'];
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
/* その日にかかる時間。開始時刻は初日だけ、終了時刻は最終日だけのもの。時間なしは1日ずっと */
const evR=(e,d)=>e.ts?[e.d===d?e.ts:'00:00',(e.e||e.d)===d&&e.te?e.te:'24:00']:['00:00','24:00'];
const evHit=(a,b,d)=>{const x=evR(a,d),y=evR(b,d);return x[0]<y[1]&&y[0]<x[1]};
const evOn=d=>EV.filter(e=>e.d<=d&&(e.e||e.d)>=d).sort((a,b)=>{const x=a.ts?evR(a,d)[0]:'',y=b.ts?evR(b,d)[0]:'';return x<y?-1:x>y?1:0});
const tm=(e,d)=>{if(!e.ts)return'';const l=e.e||e.d,md=l.slice(5).replace('-','/').replace(/^0/,'').replace('/0','/');if(l===e.d)return esc(e.ts+'〜'+(e.te||''));const en=md+(e.te?' '+e.te:'');return esc(d===e.d?e.ts+'〜('+en+'まで)':d===l?(e.te?'〜'+e.te+'(最終日)':'最終日'):'続き('+en+'まで)')};
const evL=(e,d)=>(e.ts?tm(e,d):'時間未設定')+' '+esc(e.t),evBy=(n,d,x,t)=>evOn(d).filter(o=>o!==x&&String(o.id)!==String(x&&x.id)&&(!t||evHit(o,t,d))&&Object.values(asOf(o,d)).includes(n));
const NS=8;let PEOPLE=[],EVU=()=>{};
const asOf=(e,d)=>(e.as&&e.as[d])||{};
const me0=()=>(typeof MYN==='function'?MYN():'');
/* 候補に出すのは「使っている端末」で使用中の人と自分だけ。過去の予定にだけ残る名前は出さない(予定の記録はそのまま) */
const stfOK=()=>CLOUD&&window.ISADM&&window.STF&&!window.STFERR?new Set(window.STF.filter(x=>x.ok).map(x=>x.id).concat(window.MYUID)):null;
const pplOld=()=>{const k=stfOK();return k?PEOPLE.filter(x=>!k.has(x.id)):[]};
const people=()=>{const k=stfOK(),t=new Set(PEOPLE.filter(x=>!k||k.has(x.id)).map(x=>x.n));if(k)window.STF.forEach(x=>{if(x.ok&&x.n)t.add(x.n)});const m=me0()||(CLOUD?'':myNm()||'自分');if(m)t.add(m);if(!CLOUD)EV.forEach(e=>Object.keys(e.as||{}).forEach(d=>Object.values(e.as[d]).forEach(n=>n&&t.add(n))));return Array.from(t).sort()};
function setSlot(id,d,k,name){
 const e=EV.find(v=>String(v.id)===String(id));if(!e)return;const ups=[];let cur=asOf(e,d)[k]||'';if(cur===name)return;const was=cur;let sw=0;
 /* 時間が重なる予定に入っていたら、今の人と場所を入れ替える(今の枠が空なら移すだけ)。午前と午後のように重ならなければ、両方に入れる */
 let mv='';if(name){EV.forEach(o=>{const m=o.as&&o.as[d];if(!m||(o!==e&&!evHit(o,e,d)))return;Object.keys(m).forEach(i=>{if(m[i]===name&&!(o===e&&String(i)===String(k))){if(cur&&(o===e||!evBy(cur,d,o,o).some(z=>z!==e))){m[i]=cur;ups.push([o.id,'as.'+d+'.'+i,cur]);cur='';sw=1}else{delete m[i];ups.push([o.id,'as.'+d+'.'+i,null]);if(o!==e)mv=o.t}}})})}
 e.as=e.as||{};e.as[d]=e.as[d]||{};
 if(name){e.as[d][k]=name;ups.push([e.id,'as.'+d+'.'+k,name])}else{delete e.as[d][k];ups.push([e.id,'as.'+d+'.'+k,null])}
 saveEv();EVU(ups);render();msgS(sw?was+'さんと'+name+'さんを入れ替えました':name?name+'さんを入れました'+(mv?'(時間が重なる「'+mv+'」から移しました)':''):was+'さんを外しました');
}
function msg(t,ms){document.querySelectorAll('.msgt,.msgu').forEach(x=>x.remove());const b=document.createElement('div');b.className='msgb msgt';b.textContent=t;b.style.cssText='position:fixed;left:16px;right:16px;bottom:90px;z-index:400;background:var(--b333333,#333);color:#fff;border-radius:10px;padding:12px;text-align:center;font-size:14px';document.body.appendChild(b);setTimeout(()=>b.remove(),ms||2800);return b}
function openPick(id,k){
 const o=document.createElement('div');o.id='pkm';o.dataset.pkx='1';o.style.cssText='position:fixed;left:0;top:0;right:0;bottom:0;z-index:90;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center';
 const bt='margin:4px;padding:10px 14px;border-radius:18px;border:1px solid var(--ln);background:var(--bg);color:var(--tx);font-size:15px';
 const e0=EV.find(v=>String(v.id)===String(id)),cur=e0&&asOf(e0,st.cd)[k]||'',me=me0(),at={};evOn(st.cd).forEach(e=>Object.values(asOf(e,st.cd)).forEach(n=>{if(n)(at[n]=at[n]||[]).push(e)}));
 const L=people().filter(n=>n!==cur).sort((a,b)=>(b===me)-(a===me)),pi=esc(id+'|'+k);
 o.innerHTML=`<div style="background:var(--card);color:var(--tx);width:100%;max-width:520px;border-radius:16px 16px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom,0px));max-height:70vh;overflow:auto"><b>${cur?esc(cur)+'さんを誰と入れ替えますか?':'誰を入れますか?'}</b><div style="margin:10px 0">${L.map(n=>`<button type="button" data-pk="${esc(n)}" data-pi="${pi}" style="${bt}">${esc(n)}${n===me?'(自分)':''}${at[n]?at[n].map(x=>`<small style="display:block;color:var(--sub)">今: ${evL(x,st.cd)}${x===e0?'':evHit(x,e0,st.cd)?'<b style="color:var(--tb45309,#b45309)"> 時間が重なります</b>':' (両方に入れます)'}</small>`).join(''):''}</button>`).join('')||'<small>ほかに登録された人がいません</small>'}</div>${cur?`<button type="button" data-pk="" data-pi="${pi}" style="${bt};width:100%;color:var(--tdd3333,#d33)">${esc(cur)}さんを外す</button>`:''}<button type="button" data-pkx="1" style="${bt};width:100%">閉じる</button></div>`;
 document.body.appendChild(o);
}
/* 予定の編集(全員)。直した項目だけ送り、日付をずらしたら担当も一緒に動かす */
const dAdd=(d,n)=>{const a=d.split('-').map(Number);return ymd(new Date(a[0],a[1]-1,a[2]+n))};
const dGap=(a,b)=>Math.round((gParse(b)-gParse(a))/864e5);
const TPS="<div class='tps'><button type='button' class='chip' data-tp=''>時間未設定</button><button type='button' class='chip' data-tp='08:00|12:00'>午前</button><button type='button' class='chip' data-tp='13:00|17:00'>午後</button><button type='button' class='chip' data-tp='08:00|17:00'>8〜17時</button><button type='button' class='chip' data-tp='17:00|20:00'>夜</button></div>";
/* 日をまたぐ予定に時間を入れたとき、どういう予定になるかをその場で見せる */
const evHint=f=>{const h=f&&f.querySelector('.evh');if(!h)return;const g=k=>f.elements[k]?f.elements[k].value:'',a=g('d'),b=g('e'),s=d=>(+d.slice(5,7))+'/'+(+d.slice(8));h.textContent=a&&b&&b>a&&g('ts')?s(a)+' '+g('ts')+' から '+s(b)+(g('te')?' '+g('te'):'')+' まで続く予定になります。毎日同じ時間だけのときは、1日ずつ入れてください。':''};
['input','change','click'].forEach(k=>document.addEventListener(k,e=>{const f=e.target.closest&&e.target.closest('#fev,#fee');if(f)setTimeout(()=>evHint(f),0)}));
function openEdit(id){
 const e=EV.find(v=>String(v.id)===String(id));if(!e||document.getElementById('eem'))return;
 let cs=ecs(e).slice(),d0=e.d;const en0=e.e||e.d,o=document.createElement('div');o.id='eem';o.style.cssText='position:fixed;left:0;top:0;right:0;bottom:0;z-index:90;background:rgba(0,0,0,.5);display:flex;align-items:flex-end;justify-content:center';
 const ps=S.filter(p=>p.id!=='etc0'&&(!isArc(p)||String(p.id)===String(e.pid))),lost=e.pid&&!ps.some(p=>String(p.id)===String(e.pid));
 o.innerHTML=`<form id='fee' style='background:var(--card);color:var(--tx);width:100%;max-width:520px;margin:0;border-radius:16px 16px 0 0!important;padding:16px 16px calc(16px + env(safe-area-inset-bottom,0px))!important;max-height:88vh;overflow:auto'><b style='font-size:16px'>予定を直す</b><label>種類(複数OK)</label><div id='eec'></div><label>タイトル</label><input name='t' maxlength='200' value='${esc(e.t)}'><label>日付</label><div class='dtr'><span>${lic('cal')}</span><i>開始</i><input type='date' name='d' required value='${esc(e.d)}'></div><div class='dtr'><span>${lic('cal')}</span><i>終了</i><input type='date' name='e' required value='${esc(en0)}'></div><label>時間(決まっていなければ空のまま)</label><div class='dtr'><span>${lic('clock')}</span><input type='time' name='ts' value='${esc(e.ts)}'><i>〜</i><input type='time' name='te' value='${esc(e.te)}'></div>${TPS}<div class='evh' role='status'></div><label>現場</label><select name='pid'><option value=''>指定しない</option>${lost?`<option value='${esc(e.pid)}' selected>(今の現場のまま)</option>`:''}${ps.map(p=>`<option value='${esc(p.id)}' ${String(p.id)===String(e.pid)?'selected':''}>${esc(pnm(p))}</option>`).join('')}</select><label>メモ</label><textarea name='n' rows='2' maxlength='1000'>${esc(e.n)}</textarea><div style='display:flex;gap:8px;margin-top:6px'><button type='button' class='btn' id='eex' style='flex:1;text-align:center'>やめる</button><button class='btn p' style='flex:1'>保存</button></div></form>`;
 document.body.appendChild(o);const f=o.querySelector('form'),box=o.querySelector('#eec');
 const draw=()=>{box.innerHTML=catB(cs,(c,i)=>`<button type='button' data-eec='${i}' class='kc ${cs.includes(i)?'on':''}' style='${kv(i)}' aria-pressed='${cs.includes(i)}'>${c[0]}</button>`);box.className='kcs'};draw();
 box.onclick=v=>{const b=v.target.closest('[data-eec]');if(!b)return;const k=+b.dataset.eec,i=cs.indexOf(k);if(i<0)cs.push(k);else cs.splice(i,1);o.querySelectorAll('.ferr').forEach(z=>z.remove());draw()};
 const D=f.querySelector('[name=d]'),E=f.querySelector('[name=e]');
 D.onchange=()=>{if(!dx(D.value))return;if(dx(E.value))E.value=dAdd(E.value,dGap(d0,D.value));d0=D.value};
 o.querySelector('#eex').onclick=()=>o.remove();
 f.onsubmit=v=>{v.preventDefault();const g=k=>String(new FormData(f).get(k)||'').trim(),x=EV.find(w=>String(w.id)===String(id));
  if(!x){o.remove();msg('この予定は、ほかの人が削除しました');render();return}
  if(!cs.length){fErr(box,'種類を1つ以上選んでください');msg('種類が選ばれていないため、まだ保存していません。種類を1つ以上選んでください',4500);return}
  const d=dx(g('d'));let en=dx(g('e'))||d;if(!d){msg('日付を入れてください');return}if(en<d)en=d;cs.sort((a,b)=>a-b);
  const w={t:g('t')||CATS[cs[0]][0],d:d,e:en,ts:g('ts'),te:g('ts')?g('te'):'',pid:g('pid'),n:g('n'),c:cs[0],cs:cs},u={};
  /* 開いた時の内容と比べて、自分が直した所だけを送る */
  const b0={t:e0.t,d:e0.d,e:e0.e||e0.d,ts:e0.ts||'',te:e0.te||'',pid:String(e0.pid||''),n:e0.n||'',c:ecs(e0)[0],cs:ecs(e0).slice().sort((a,b)=>a-b)};
  for(const k in w)if(JSON.stringify(w[k])!==JSON.stringify(b0[k]))u[k]=w[k];
  if(!Object.keys(u).length){o.remove();return}
  if(u.d||u.e){u.d=d;u.e=en;const n=dGap(x.d,d),as={};Object.keys(x.as||{}).forEach(k=>{const q=dAdd(k,n);if(q>=d&&q<=en)as[q]=x.as[k]});u.as=as}
  if(u.cs){u.c=cs[0]}
  const fin=()=>{if('d' in u||'e' in u||'ts' in u||'te' in u){const y=Object.assign({},x,u),a=scQ(x),b=scQ(y);if(JSON.stringify(a)!==JSON.stringify(b))u.sc=scEv(x,y,u.as)}Object.assign(x,u);saveEv();EVS(x.id,u);if(st.cd<x.d||st.cd>x.e){st.cd=x.d;st.cm=x.d.slice(0,7)}o.remove();render();msgS('予定を直しました')};
  if(u.d||u.e||'ts' in u||'te' in u){const y=Object.assign({},x,u),hit=[],as={};Object.keys(y.as||{}).forEach(q=>Object.keys(y.as[q]).forEach(k=>{const n=y.as[q][k],z=evBy(n,q,x,y)[0];if(z)hit.push([n,q,z]);else(as[q]=as[q]||{})[k]=n}));
   if(hit.length){askOK('担当の時間が重なります',hit.slice(0,5).map(h=>esc(h[0])+'さん: '+(+h[1].slice(5,7))+'/'+(+h[1].slice(8))+' '+evL(h[2],h[1])).join('<br>')+(hit.length>5?'<br>ほか'+(hit.length-5)+'件':'')+'<br>重なる日の担当から外して保存しますか?','外して保存',()=>{u.as=as;fin()});return}}
  fin()};
 const e0=JSON.parse(JSON.stringify(e));
}
const ecs=e=>(e.cs&&e.cs.length)?e.cs:[e.c];
const enm=e=>ecs(e).map(i=>CATS[i]?CATS[i][0]:'').join('・');
const fev=d=>evOn(d).filter(e=>!(st.cf&&st.cf.length)||ecs(e).some(i=>st.cf.includes(i)));
/* ===== カレンダー(月・週・日) ===== */
/* 種類の色。元の色あいは残して、鮮やかさだけ抑える。暗い画面と明るい画面で別の濃さを持つ */
(function(){const hsl=h=>{const v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),M=Math.max(...v),m=Math.min(...v),l=(M+m)/2,c=M-m;let q=0;if(c)q=M===v[0]?((v[1]-v[2])/c+6)%6:M===v[1]?(v[2]-v[0])/c+2:(v[0]-v[1])/c+4;return[Math.round(q*60),c?c/(1-Math.abs(2*l-1)):0]};
 const D=[],L=[];CATS.concat([['','#6b7280']]).forEach((c,i)=>{const [h,s0]=hsl(c[1]),t=Math.min(1,s0/.5),f=(x,l)=>`hsl(${h} ${Math.round(x*t)}% ${l}%)`;D.push(`--k${i}l:${f(34,62)};--k${i}b:${f(22,27)};--k${i}t:${f(38,84)}`);L.push(`--k${i}l:${f(38,48)};--k${i}b:${f(42,90)};--k${i}t:${f(48,26)}`)});
 document.head.insertAdjacentHTML('beforeend','<style>html{'+L.join(';')+'}html.dk{'+D.join(';')+'}</style>')})();
const kI=i=>CATS[i]?i:CATS.length,kv=i=>`--kl:var(--k${kI(i)}l);--kb:var(--k${kI(i)}b);--kt:var(--k${kI(i)}t)`;
/* 種類が2つ以上の予定は、左の線を色ごとに分ける */
const kE=e=>{const l=ecs(e),n=l.length;return kv(l[0])+(n>1?`;--kg:linear-gradient(180deg,${l.map((c,i)=>`var(--k${kI(c)}l) ${i/n*100}% ${(i+1)/n*100}%`).join(',')})`:'')};
const evP=e=>e.pid?S.find(p=>String(p.id)===String(e.pid)):null,md0=d=>(+d.slice(5,7))+'/'+(+d.slice(8)),evAs=(e,d)=>Object.keys(asOf(e,d)).sort((a,b)=>a-b).map(k=>asOf(e,d)[k]).filter(Boolean);
/* 時間順。時間の決まっていない予定は、最後にまとめる */
const evD=d=>{const k=e=>e.ts?'0'+evR(e,d).join():'1';return fev(d).slice().sort((a,b)=>{const x=k(a),y=k(b);return x<y?-1:x>y?1:String(a.id)<String(b.id)?-1:1})};
/* その日の時間の見せ方 [大きい字, 小さい字]。登録のない時間は作らない */
const evT=(e,d)=>{const l=e.e||e.d;if(!e.ts)return['時間未設定',''];if(l===e.d)return[e.ts,e.te?'〜'+e.te:''];return d===e.d?[e.ts,'〜'+md0(l)+(e.te?' '+e.te:'')]:d===l?[e.te?'〜'+e.te:'最終日',e.te?'最終日':'']:['継続中','〜'+md0(l)]};
const evN=e=>{const p=evP(e),k=enm(e);return{a:p?pnm(p):e.t,b:p?e.t:'',k:k&&k!==e.t?k:''}},evDr=e=>{const l=e.e||e.d;return l===e.d?'':md0(e.d)+'〜'+md0(l)};
const mon0=d=>{const x=new Date(d+'T00:00:00');return dAdd(d,-((x.getDay()+6)%7))};
const cvS=v=>{st.cv=v;try{localStorage.setItem('wk-cv',v)}catch(e){}};
function calView(h,a){
 h.innerHTML=`<div class="pht"><b class="cvt">カレンダー</b></div><button type="button" class="cvf ${(st.cf||[]).length?'on':''}" data-cff="1" aria-label="予定を絞り込む">${lic('slid')}${(st.cf||[]).length?'<u></u>':''}</button>`;
 const td=ymd(new Date());if(!st.cv){st.cv='m';try{const v=localStorage.getItem('wk-cv');if(/^[mwd]$/.test(v||''))st.cv=v}catch(e){}}
 st.cm=st.cm||td.slice(0,7);st.cd=st.cd||td;if(!st.ccs)st.ccs=[0];const cv=st.cv;if(cv!=='m')st.cm=st.cd.slice(0,7);
 const [Y,M]=st.cm.split('-').map(Number),D=new Date(st.cd+'T00:00:00'),W0=mon0(st.cd),W=Array.from({length:7},(_,i)=>dAdd(W0,i)),ev=evD(st.cd),flt=!!(st.cf&&st.cf.length);
 const wc=w=>w===0?'su':w===6?'sa':'',dl=(D.getMonth()+1)+'月'+D.getDate()+'日('+WK[D.getDay()]+')';
 const wl=d=>(+d.slice(5,7))+'月'+(+d.slice(8))+'日',ti=cv==='m'?Y+'年'+M+'月':cv==='w'?wl(W[0])+'〜'+(W[0].slice(5,7)===W[6].slice(5,7)?(+W[6].slice(8))+'日':wl(W[6])):D.getFullYear()+'年'+(D.getMonth()+1)+'月';
 const now=cv==='m'?st.cm===td.slice(0,7)&&st.cd===td:cv==='w'?W.includes(td)&&st.cd===td:st.cd===td;
 let g='';
 if(cv==='m'){
  const n=new Date(Y,M,0).getDate(),off=new Date(Y,M-1,1).getDay();let c='';for(let i=0;i<off;i++)c+='<i></i>';
  for(let d=1;d<=n;d++){const ds=st.cm+'-'+pad(d),L=evD(ds),w=(off+d-1)%7,m=L.length;
   c+=`<div class='cmd ${ds===st.cd?'sel':''} ${ds===td?'td':''}' data-cd='${ds}' role='button' tabindex='0' aria-label='${M}月${d}日 ${m?m+'件の予定':'予定なし'}'><div><b class='${wc(w)}'>${d}</b>${m?`<small>${m}件</small>`:''}</div>${L.slice(0,2).map(e=>`<span style='${kE(e)}'>${esc(e.t)}</span>`).join('')}${m>2?`<em data-cmo='1'>＋${m-2}件</em>`:''}</div>`}
  g=`<div class='cmh'>${WK.map((w,i)=>`<span class='${wc(i)}'>${w}</span>`).join('')}</div><div class='cmg'>${c}</div>`;
 }
 let wk='';
 if(cv==='w'){
  const LL=W.map(evD),mx=Math.max(1,...LL.map(l=>l.length));
  g=`<div class='cws'>${W.map((d,i)=>{const n=LL[i].length;return `<button type='button' data-cd='${d}' class='${d===st.cd?'sel':''} ${d===td?'td':''}' aria-label='${wl(d)} ${n?n+'件':'予定なし'}'><small class='${wc((i+1)%7)}'>${WK[(i+1)%7]}</small><b>${+d.slice(8)}</b><i><s style='height:${n?Math.max(12,Math.round(n/mx*100)):0}%'></s></i><em class='${n?'':'no'}'>${n?n+'件':'なし'}</em></button>`}).join('')}</div>`;
  wk=`<div class='cwx' id='cwx'>${W.map((d,i)=>`<section data-wd0='${d}' class='${d===st.cd?'sel':''}'><h4 class='${wc((i+1)%7)}'>${WK[(i+1)%7]} ${+d.slice(8)}<small>${LL[i].length?LL[i].length+'件':''}</small></h4>${LL[i].map(e=>{const N=evN(e),T=evT(e,d),A=evAs(e,d);return `<button type='button' class='cwc' data-evo='${esc(e.id)}|${d}' style='${kE(e)}'><small>${esc(T[0]+(T[1]&&T[0]!=='最終日'?(T[1][0]==='〜'?'':' ')+T[1]:''))}</small><b>${esc(N.a)}</b><span>${esc(N.b||N.k)}</span>${A.length?`<small>${lic('members','x2')}${A.length}名</small>`:''}</button>`}).join('')||"<div class='cwn'>予定なし</div>"}</section>`).join('')}</div>`;
 }
 const fold=cv==='m'&&ev.length>5&&st.cfo===st.cd,row=e=>{const N=evN(e),T=evT(e,st.cd),A=evAs(e,st.cd),R=evDr(e),sub=[N.b,N.k].filter(Boolean).join(' ｜ ');
  return `<button type='button' class='cdr' data-evo='${esc(e.id)}|${st.cd}' style='${kE(e)}'><span class='t ${e.ts?'':'no'}'>${e.ts?esc(T[0]):'時間<br>未設定'}${T[1]?`<small>${esc(T[1])}</small>`:''}</span><i></i><span class='n'><b>${esc(N.a)}</b>${sub?`<small>${esc(sub)}</small>`:''}${R?`<small>${esc(R)}(${dGap(e.d,st.cd)+1}日目)</small>`:''}${cv==='d'?(A.length?`<small class='w'>${lic('members','x2')}<span>${A.map(esc).join('、')}</span></small>`:'')+(e.n?`<small class='m'>${esc(e.n)}</small>`:''):''}</span>${cv==='m'&&A.length?`<span class='c'>${lic('members','x2')}${A.length}名</span>`:''}${lic('go','sm')}</button>`};
 const who={},busy={};evOn(st.cd).forEach(e=>evAs(e,st.cd).forEach(n=>{(busy[n]=busy[n]||[]).push(e.ts?tm(e,st.cd):'時間未設定')}));ev.forEach(e=>evAs(e,st.cd).forEach(n=>{(who[n]=who[n]||[]).push(e)}));
 const wn=Object.keys(who).sort(),idle=flt?[]:people().filter(n=>!busy[n]);
 const mem=wn.length||idle.length?`<details class='cvm' ${st.cmo===undefined?cv==='d'?'open':'':st.cmo?'open':''}><summary>${lic('members')}<span>メンバーの行き先</span><small>${wn.length?wn.length+'人':''}</small>${lic('down','sm')}</summary>${wn.map(n=>`<div><b>${esc(n)}</b>${who[n].map(e=>{const N=evN(e);return `<small>${e.ts?tm(e,st.cd):'時間未設定'} ${esc(N.a)}${N.b?'('+esc(N.b)+')':''}</small>`}).join('')}</div>`).join('')}${idle.length?`<div><b>予定なし</b><small>${idle.map(esc).join('、')}</small></div>`:''}</details>`:'';
 const sw=catB([],(c,i)=>`<button type='button' data-cc='${i}' class='kc ${st.ccs.includes(i)?'on':''}' style='${kv(i)}'>${c[0]}</button>`);
 const fm=!st.fo?'':`<form id='fev'><div class='fhd'><b>予定を追加</b><button type='button' class='chip' data-fo='0'>閉じる</button></div><div style='margin:6px 0;font-size:13px;color:var(--sub)'>種類を選んでください(複数OK・もう一度押すと外れます):<b id='ccn' class='${st.ccs.length?'':'ccno'}' style='color:var(--tx)'> ${st.ccs.map(i=>CATS[i][0]).join('・')||'未選択'}</b></div><div class='kcs'>${sw}</div><label>タイトル(空なら種類の名前になります)</label><input name='t' maxlength='200' placeholder='例: ○○邸 配線' style='font-size:16px'><label>日時</label><div class='dtc'>${TPS.replace("class='chip'","class='chip on'")}<div class='dtr'><span>${lic('clock')}</span><input type='time' name='ts'><i>〜</i><input type='time' name='te'></div><div class='dtr'><span>${lic('cal')}</span><i>開始</i><input type='date' name='d' value='${st.cd}'></div><div class='dtr'><span>${lic('cal')}</span><i>終了</i><input type='date' name='e' value='${st.cd}'></div><div class='evh' role='status'></div></div><label>担当(押して選ぶ・8人まで・あとからでも入れられます)</label><div class='fas'>${people().map(n=>`<button type='button' data-fas='${esc(n)}' class='${(st.fas||[]).includes(n)?'on':''}'>${esc(n)}${busy[n]?`<small>予定あり ${busy[n].join('・')}</small>`:''}</button>`).join('')||'<small>まだ登録された人がいません</small>'}</div><label>現場(なくてもOK)</label><select name='pid' style='font-size:16px'><option value=''>指定しない</option>${S.filter(p=>p.id!=='etc0'&&!isArc(p)).map(p=>`<option value='${esc(p.id)}'>${esc(pnm(p))}</option>`).join('')}</select><label>メモ</label><textarea name='n' rows='2' maxlength='1000' style='font-size:16px'></textarea><button class='btn p' style='margin-top:12px;width:100%'>予定を追加</button></form>`;
 a.innerHTML=(CLOUD&&!window.EVOK?`<div class='ldb' role='status'>予定を読み込んでいます…</div>`:'')+`<div class='cvw0'>
 <div class='cvb'><h2>${ti}</h2><button type='button' data-cm='-1' aria-label='前へ'>${lic('back')}</button><button type='button' data-cm='1' aria-label='次へ'>${lic('go')}</button><button type='button' class='now' data-cm='0' ${now?'disabled':''}>今日</button></div>
 <div class='cvs' role='tablist'>${[['m','月'],['w','週'],['d','日']].map(x=>`<button type='button' role='tab' data-cvv='${x[0]}' class='${cv===x[0]?'on':''}' aria-selected='${cv===x[0]}'>${x[1]}</button>`).join('')}</div>
 ${flt?`<div class='cvl'><span>${st.cf.map(i=>CATS[i]?CATS[i][0]:'').filter(Boolean).join('・')} だけを表示中</span><button type='button' data-cf='all'>解除</button></div>`:''}${g}
 <div class='cvh' id='cvh'><div><h3>${dl}</h3><small>${ev.length?ev.length+'件の予定':'予定なし'}</small></div>${st.fo?'':`<button type='button' data-fo='1'>${lic('plus','sm')}予定追加</button>`}</div>${fm}
 ${cv==='w'?wk:ev.length?`<div class='cdl'>${(fold?ev.slice(0,3):ev).map(row).join('')}</div>${cv==='m'&&ev.length>5?`<button type='button' class='cvo' data-cfo='1'>${fold?'すべての予定を見る('+ev.length+'件)':'予定を折りたたむ'}</button>`:''}`:`<div class='cvn'>${flt?'この種類の予定はありません':'この日の予定はありません'}</div>`}
 ${mem}${evTrash()}</div>`;
 const dt=a.querySelector('.cvm');if(dt)dt.querySelector('summary').onclick=()=>{st.cmo=dt.open?0:1};
 const x=document.getElementById('cwx');if(x){const c=x.querySelector('[data-wd0="'+st.cd+'"]');if(st.wgo!==st.cd){st.wgo=st.cd;st.wx=Math.max(0,c.offsetLeft-x.offsetLeft)}x.scrollLeft=st.wx||0;x.onscroll=()=>{st.wx=x.scrollLeft}}else st.wgo='';
}
/* 選んだ日の一覧が画面の下に隠れているときだけ、見える所まで動かす */
function cvGo(top){const e=document.getElementById('cvh');if(!e)return;const y=e.getBoundingClientRect().top,H=innerHeight;if(top||y>H*.62)window.scrollTo({top:Math.max(0,scrollY+y-(top?72:H*.5)),behavior:'smooth'})}
/* 予定の詳細。担当の変更・編集・削除もここから。開いている間は、ほかの人の変更も反映する */
function evSheet(id){
 const o=sheet('evd','予定の詳細',"<div class='evb'></div>",()=>{});if(!o)return;const B=o.querySelector('.evb');
 const draw=()=>{if(!o.isConnected){window.EVDV=null;return}const e=EV.find(v=>String(v.id)===String(id));if(!e){o.remove();window.EVDV=null;return}const d=st.cd,p=evP(e),T=evT(e,d),m=asOf(e,d),ks=Object.keys(m).filter(k=>m[k]).sort((a,b)=>a-b),fr=Array.from({length:NS},(_,k)=>k).find(k=>!m[k]),l=e.e||e.d;
  const li=(i,t,h)=>`<div class='evl'>${lic(i)}<div><small>${t}</small>${h}</div></div>`;
  B.innerHTML=`<div class='evt' style='${kE(e)}'><i></i><div><b>${esc(e.t)}</b><small>${esc(enm(e))}</small></div></div>
 ${li('cal','日付',`<b>${e.d.replace(/-/g,'/')}${l!==e.d?' 〜 '+l.replace(/-/g,'/'):''}</b>`)}${li('clock','時間',`<b>${e.ts?esc(l===e.d?e.ts+(e.te?' 〜 '+e.te:' 〜'):e.ts+' 〜 '+md0(l)+(e.te?' '+e.te:'')):'時間未設定'}</b>`)}
 ${li('home','現場',p?`<b>${esc(pnm(p))}</b>${p.addr?`<small>${esc(p.addr)}</small>`:''}<button type='button' class='evg' data-evp='${esc(p.id)}'>案件を開く${lic('go','sm')}</button>`:'<b class="no">指定なし</b>')}
 ${li('members','担当('+md0(d)+' の分)',`<div class='evs'>${ks.map(k=>`<button type='button' data-sl='${esc(e.id)}|${k}'>${esc(m[k])}${lic('down','x2')}</button>`).join('')}${fr===undefined?'':`<button type='button' class='ad' data-sl='${esc(e.id)}|${fr}'>${lic('plus','x2')}担当を追加</button>`}</div>${ks.length?'<small>名前を押すと、入れ替える・外すができます</small>':''}`)}
 ${e.n?li('memo','メモ',`<b class='nl'>${esc(e.n)}</b>`):''}${e.by?`<div class='evy'>登録した人: ${esc(e.by)}</div>`:''}
 <div class='evf'><button type='button' class='btn' data-tx='ev|${esc(e.id)}'>${lic('trash')}削除</button><button type='button' class='btn p' data-eed='${esc(e.id)}'>${lic('pen')}編集する</button></div>`};
 window.EVDV=draw;draw();
}
/* 種類の絞り込み */
function cfSheet(){const o=sheet('cfs','予定の絞り込み',"<div class='cfb'></div>",()=>{});if(!o)return;const B=o.querySelector('.cfb');
 const draw=()=>{if(!o.isConnected){window.CFV=null;return}const a=st.cm+'-01',z=st.cm+'-31',C=CATS.map((_,i)=>EV.filter(e=>e.d<=z&&(e.e||e.d)>=a&&ecs(e).includes(i)).length),F=st.cf||[];B.innerHTML=`<p>見たい種類を選んでください(複数OK)。右の数は${+st.cm.slice(5)}月の件数です。</p><div class='cfg'>${catB([],(c,i)=>`<button type='button' data-cf='${i}' class='${F.includes(i)?'on':''}' style='${kv(i)}' aria-pressed='${F.includes(i)}'><i></i><span>${c[0]}</span><small>${C[i]||''}</small></button>`)}</div><div class='evf'><button type='button' class='btn' data-cf='all' ${F.length?'':'disabled'}>すべて表示</button><button type='button' class='btn p' data-shx='1'>この内容で見る</button></div>`};window.CFV=draw;draw()}
document.addEventListener('click',e=>{const t=q=>e.target.closest(q);let b;
 if(b=t('[data-evp]')){const p=S.find(x=>String(x.id)===b.dataset.evp),o=b.closest('.mdl');if(!p)return;if(o)o.remove();st.pid=p.id;st.tab='home';render();window.scrollTo(0,0);return}
 if(st.t!=='cal'||st.pid)return;
 if(b=t('[data-cvv]')){cvS(b.dataset.cvv);st.fo=0;render();window.scrollTo(0,0);return}
 if(t('[data-cff]')){cfSheet();return}
 if(t('[data-cfo]')){st.cfo=st.cfo===st.cd?'':st.cd;render();if(st.cfo)cvGo();return}
 if(b=t('[data-evo]')){const x=b.dataset.evo.split('|');if(st.cd!==x[1]){st.cd=x[1];st.cm=x[1].slice(0,7);st.wgo=x[1];render()}evSheet(x[0])}});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('.cmd')){e.preventDefault();e.target.click()}});
document.addEventListener('click',e=>{
 const pk=e.target.closest('[data-pk]'),px=e.target.closest('[data-pkx]'),sl=e.target.closest('[data-sl]');
 if(pk){const pi=pk.dataset.pi.split('|');setSlot(pi[0],st.cd,pi[1],pk.dataset.pk);const m=document.getElementById('pkm');if(m)m.remove();return}
 if(px){if(px.id==='pkm'&&e.target!==px)return;const m=document.getElementById('pkm');if(m)m.remove();return}
 const fo=e.target.closest('[data-fo]');const fa=e.target.closest('[data-fas]');if(fa){const n=fa.dataset.fas,A=st.fas=st.fas||[],i=A.indexOf(n);if(i>=0)A.splice(i,1);else if(A.length>=NS){msg('担当は'+NS+'人までです');return}else A.push(n);fa.classList.toggle('on',i<0);return}
 if(fo){st.fo=+fo.dataset.fo;st.fas=[];render();if(st.fo){const f=document.getElementById('fev');if(f)f.scrollIntoView({block:'start'})}return}
 const ed=e.target.closest('[data-eed]');if(ed){openEdit(ed.dataset.eed);return}
 if(sl){const pa=sl.dataset.sl.split('|'),ev=EV.find(v=>String(v.id)===pa[0]);if(!ev)return;openPick(pa[0],pa[1]);return}
 const cf=e.target.closest('[data-cf]');if(cf){const k=cf.dataset.cf;if(k==='all')st.cf=[];else{const v=k==='t'?'t':+k;st.cf=st.cf||[];const i=st.cf.indexOf(v);if(i>=0)st.cf.splice(i,1);else st.cf.push(v)}render();return}
 const m=e.target.closest('[data-cm]'),d=e.target.closest('[data-cd]'),c=e.target.closest('[data-cc]'),x=e.target.closest('[data-evd]');
 if(m){const v=+m.dataset.cm;const td=ymd(new Date());st.fo=0;if(v==0){st.cd=td;st.cm=td.slice(0,7);st.wgo=''}else if(st.cv==='m'){const [Y,M]=st.cm.split('-').map(Number),n=new Date(Y,M-1+v,1);st.cm=n.getFullYear()+'-'+pad(n.getMonth()+1);st.cd=st.cm===td.slice(0,7)?td:st.cm+'-01'}else{st.cd=dAdd(st.cd,st.cv==='w'?7*v:v);st.cm=st.cd.slice(0,7)}render();return}
 if(d){const mo=!!e.target.closest('[data-cmo]');if(st.cd!==d.dataset.cd)st.fo=0;st.cd=d.dataset.cd;if(mo)st.cfo='';render();if(st.cv==='m'&&(mo||fev(st.cd).length))cvGo(mo);return}
 if(c){const k=+c.dataset.cc,a=st.ccs||[0],j=a.indexOf(k);if(j>=0)a.splice(j,1);else a.push(k);st.ccs=a;document.querySelectorAll('[data-cc]').forEach(b=>{b.classList.toggle('on',a.includes(+b.dataset.cc))});const n=document.getElementById('ccn');if(n){n.textContent=' '+(a.map(i=>CATS[i][0]).join('・')||'未選択');n.classList.toggle('ccno',!a.length)}document.querySelectorAll('#fev .ferr').forEach(z=>z.remove());return}
 if(x){if(!ADM())return;if(!x.dataset.s){x.dataset.s=1;x.textContent='もう一度押すと削除';return}const id=x.dataset.evd;EV=EV.filter(v=>String(v.id)!==id);saveEv();EVD(id);render()}
});
document.addEventListener('submit',e=>{
 if(e.target.id!=='fev')return;e.preventDefault();
 if(st.ccs&&!st.ccs.length){fErr(document.getElementById('ccn').parentNode,'種類を1つ以上選んでください');msg('種類が選ばれていないため、まだ追加していません。種類を1つ以上選んでください',4500);return}
 const f=new FormData(e.target),d=f.get('d')||st.cd;let en=f.get('e')||d;if(en<d)en=d;
 const ev={id:nid(),d:d,e:en,t:(f.get('t')||'').trim()||CATS[(st.ccs||[0])[0]][0],c:(st.ccs||[0])[0],cs:(st.ccs||[0]).slice().sort((x,y)=>x-y),ts:f.get('ts')||'',te:f.get('ts')?(f.get('te')||''):'',n:(f.get('n')||'').trim(),pid:f.get('pid')||'',by:(typeof MYN==='function'?MYN():'')};
 /* 時間が重なる別の予定がある日は入れずに知らせる(午前と午後のように重ならなければ入れる) */
 const skip={},as={};let put=0;(st.fas||[]).forEach((n,k)=>{for(let q=d,c=0;q<=en&&c<370;q=dAdd(q,1),c++){if(evBy(n,q,ev,ev).length){(skip[n]=skip[n]||[]).push(q);continue}(as[q]=as[q]||{})[k]=n;put++}});
 if(put)ev.as=as;const sk=Object.keys(skip);
 EV.push(ev);saveEv();EVW(ev);st.fo=0;st.fas=[];st.cd=d;st.cm=d.slice(0,7);render();
 msgS('予定を追加しました'+(sk.length?'。'+sk.map(n=>n+'さん('+skip[n].slice(0,3).map(q=>+q.slice(5,7)+'/'+ +q.slice(8)).join('・')+(skip[n].length>3?'ほか':'')+')').join('、')+'は時間が重なる別の予定に入っているため、担当に入れていません':''),sk.length?6000:0);
});
if(typeof CLOUD!=='undefined'&&CLOUD){
 document.head.insertAdjacentHTML('beforeend','<style>body.na [data-evd]{display:none!important}</style>');
 claude.use('db').then(fs=>{
  /* 予定の変更も、名前が入れ替わった画面からは送らない */const gd=f=>(...a)=>{if(!meOK()){pend(Promise.resolve(false));return}return f(...a)};setTimeout(()=>{EVW=gd(EVW);EVS=gd(EVS);EVD=gd(EVD);EVU=gd(EVU)},0);
  const pe=q=>pend(q.then(()=>true).catch(e=>{syncErr(e);return false}));EVW=ev=>pe(fs.collection('events').doc(String(ev.id)).set(ev));
  EVS=(id,u)=>{const r=fs.collection('events').doc(String(id));/* お知らせの印が断られても、予定の変更そのものは送る */pe(r.update(u).catch(e=>{if(!e||e.code!=='permission-denied'||!('sc' in u))throw e;const w=Object.assign({},u);delete w.sc;return r.update(w)}))};
  EVD=id=>pe(fs.collection('events').doc(String(id)).delete());
  EVU=ups=>{const g={},b=fs.batch();ups.forEach(u=>{(g[u[0]]=g[u[0]]||{})[u[1]]=u[2]===null?firebase.firestore.FieldValue.delete():u[2]});Object.keys(g).forEach(i=>b.update(fs.collection('events').doc(i),g[i]));pe(b.commit())};
  window.regPerson=()=>{const n=me0();if(!n||!window.MYUID)return;fs.collection('people').doc(window.MYUID).set({n:n,t:new Date().toISOString()}).catch(()=>{})};
  /* 名簿への登録は、自分の名前が無いか違うときだけ書く(開くたびには書かない) */const rpT=Date.now(),rpC=()=>{if(Date.now()-rpT>20000||!window.MYUID)return;const n=me0(),m=PEOPLE.find(x=>x.id===window.MYUID);if(n&&(!m||m.n!==n.slice(0,30)))window.regPerson()};
  fs.collection('people').onSnapshot(q=>{PEOPLE=q.docs.map(x=>({id:x.id,n:String(x.data().n||'').slice(0,30)})).filter(x=>x.n);rpC();if((st.t==='cal'||st.t==='adm')&&!st.pid&&!document.getElementById('pkm'))paintLater()},()=>{});
  fs.collection('events').onSnapshot(s=>{window.EVOK=1;evSet(s.docs.map(x=>cleanE(x.data())).filter(Boolean));if(st.t==='cal'&&!st.pid)paintLater()},()=>{});
 });
}
