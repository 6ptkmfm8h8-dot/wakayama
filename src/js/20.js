/* ===== 12/27-E: クイック入力(文字・音声・写真)と日報 =====
   新しい入れ物は作らない。報告は reports、写真は files、追加工事などは ex に、今までと同じ形で入る */
const QKC=['報告','追加工事','追加材料','追加作業'],QKD={};/* 閉じた時の書きかけ。画面を開いている間だけ覚える */
function quick(pid){
 const p=S.find(x=>x.id===pid);if(!p||roNow()||document.getElementById('fqk'))return;
 const M=QKD[pid]||{k:'報告',t:'',q:'',u:'',tg:[],cm:'',f:[]};let rec=null,urls=[],busy=0;const o=document.createElement('div');o.className='mdl xwd';
 o.innerHTML=`<form id='fqk' class='zc' novalidate><div class='fhd'><b style='font-size:16px'>記録を追加</b><button type='button' class='chip' data-qx='1'>✕ 閉じる</button></div><small style='overflow-wrap:anywhere'>🏠 ${esc(p.name)}</small>
<section class='xs'><h4>どこに入れますか</h4><div class='xwk'>${QKC.map(k=>`<button type='button' data-qk='${k}'>${k}</button>`).join('')}</div></section>
<section class='xs'><h4>内容</h4><textarea name='qt' rows='4' maxlength='2000' aria-label='内容'>${esc(M.t)}</textarea><button type='button' class='btn qmic' data-qm='1' style='text-align:center'>🎤 声で入力</button><small data-qh></small><div class='a2' data-qq><input name='qq' inputmode='decimal' maxlength='12' placeholder='数量(任意)' aria-label='数量' value='${esc(M.q)}'><select name='qu' aria-label='単位'><option value=''>単位</option>${XU.map(u=>`<option ${u===M.u?'selected':''}>${u}</option>`).join('')}</select></div></section>
<section class='xs'><h4>写真(任意)</h4><div class='a2'><label class='btn xwpb'>📷 撮影する<input type='file' accept='image/*' capture='environment' hidden></label><label class='btn xwpb'>🖼 写真を選ぶ<input type='file' accept='image/*' multiple hidden></label></div><div data-qp></div></section>
<section class='xs xsv'><div class='xwse' role='alert'></div><button class='btn p' style='width:100%;min-height:50px'>登録する</button></section></form>`;
 document.body.appendChild(o);const f=o.firstChild,q=s=>f.querySelector(s),T=q('[name=qt]');
 const vis=()=>{const m=M.k==='追加材料';f.querySelectorAll('[data-qk]').forEach(b=>{const y=b.dataset.qk===M.k;b.classList.toggle('on',y);b.setAttribute('aria-pressed',y)});q('[data-qq]').hidden=!m;q('[data-qq]').style.display=m?'':'none';
  T.placeholder=M.k==='報告'?'今日の作業内容・気づき':m?'例: VVFケーブル 2.0-3C':'例: コンセント増設\n2階の寝室に2か所';q('[data-qh]').textContent=M.k==='報告'?'':m?'1行目が材料名、2行目からが備考になります':'1行目が'+(M.k==='追加工事'?'工事名':'作業名')+'、2行目からが備考になります'};
 const ph=()=>{urls.forEach(u=>URL.revokeObjectURL(u));urls=M.f.map(z=>URL.createObjectURL(z));q('[data-qp]').innerHTML=M.f.length?`<div class='qph'>${urls.map((u,i)=>`<div><img src='${u}' alt=''><button type='button' data-qd='${i}' aria-label='写真を外す'>✕</button></div>`).join('')}</div><label>写真のタグ(任意)</label><div class='tgs'>${PTG.map(t=>`<button type='button' data-tgb='${t}' class='${M.tg.includes(t)?'on':''}' aria-pressed='${M.tg.includes(t)}'>${t}</button>`).join('')}</div><input name='qc' maxlength='200' placeholder='写真のコメント(任意)' aria-label='写真のコメント' value='${esc(M.cm)}'>`:''};
 vis();ph();
 const stop=()=>{const r=rec;rec=null;if(r)try{r.stop()}catch(e){}const b=q('[data-qm]');b.classList.remove('on');b.textContent='🎤 声で入力'},end=()=>{stop();urls.forEach(u=>URL.revokeObjectURL(u));o.remove()};
 const HV='ここでは声の入力が使えません。入力欄を押して、キーボードの 🎤 マークから話してください';
 const mic=()=>{if(rec){stop();return}const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R){xwSay(f,HV);T.focus();return}
  try{const r=rec=new R();r.lang='ja-JP';r.continuous=true;r.interimResults=false;r.onresult=e=>{let t='';for(let i=e.resultIndex;i<e.results.length;i++)if(e.results[i].isFinal)t+=e.results[i][0].transcript;if(t){T.value=(T.value+(T.value&&!/\n$/.test(T.value)?' ':'')+t.trim()).slice(0,2000);M.t=T.value}};r.onerror=e=>{if(e.error==='no-speech'||e.error==='aborted')return;xwSay(f,HV)};r.onend=()=>{if(rec===r)stop()};r.start();const b=q('[data-qm]');b.classList.add('on');b.textContent='■ 話し終わったら押す';xwSay(f,'')}catch(e){stop();xwSay(f,HV)}};
 o._x=()=>{const c=M.t.trim()||M.f.length;if(c)QKD[pid]=M;else delete QKD[pid];end();if(c)msg('書きかけを残しました。アプリを閉じるまでは、続きから入力できます',4000)};
 f.addEventListener('input',e=>{const n=e.target.name;if(n==='qt')M.t=T.value;else if(n==='qq')M.q=e.target.value;else if(n==='qu')M.u=e.target.value;else if(n==='qc')M.cm=e.target.value});
 f.querySelectorAll('[type=file]').forEach(i=>{i.onchange=()=>{const L=[...i.files];i.value='';if(L.length){M.f=M.f.concat(L);ph()}}});
 f.addEventListener('click',e=>{const t=s=>e.target.closest(s);let b;if(t('[data-qx]'))o._x();else if(t('[data-qm]'))mic();else if(b=t('[data-qd]')){M.f.splice(+b.dataset.qd,1);ph()}else if(b=t('[data-tgb]')){const i=M.tg.indexOf(b.dataset.tgb);if(i<0)M.tg.push(b.dataset.tgb);else M.tg.splice(i,1);b.classList.toggle('on',i<0);b.setAttribute('aria-pressed',i<0)}
  else if(b=t('[data-qk]')){M.k=b.dataset.qk;f.querySelectorAll('.ferr').forEach(z=>z.remove());f.querySelectorAll('.bad').forEach(z=>z.classList.remove('bad'));xwSay(f,'');vis();ph()}});
 f.onsubmit=async e=>{e.preventDefault();e.stopPropagation();if(busy)return;stop();
  const t=M.t.trim(),L=t.split(/\r?\n/),h=(L[0]||'').trim(),rest=L.slice(1).join('\n').trim(),now=new Date().toISOString(),rep=M.k==='報告',mt=M.k==='追加材料';let qt='';
  if(rep?!t&&!M.f.length:!h){fErr(T,rep?'内容か写真を入れてください':(mt?'材料名':M.k==='追加工事'?'工事名':'作業名')+'を1行目に入れてください');return}
  if(!rep&&h.length>(mt?100:120)){fErr(T,'1行目が長すぎます。'+(mt?100:120)+'文字までにしてください');return}
  if(mt){qt=xwNum(M.q).replace(/,/g,'');if(qt&&(!/^\d{1,8}(\.\d{1,3})?$/.test(qt)||!(+qt>0))){fErr(q('[name=qq]'),'数量は0より大きい数字で入れてください');return}if(qt&&!M.u){fErr(q('[name=qu]'),'単位を選んでください');return}if(!qt&&M.u){fErr(q('[name=qq]'),'数量を入れてください');return}}
  if(CLOUDX&&!me0()){QKD[pid]=M;noName();return}if(!meOK()){QKD[pid]=M;return}
  const g=S.find(x=>x.id===pid);if(!g){fErr(T,'この現場が見つかりません');return}busy=1;
  const files=M.f.slice();files.forEach((z,i)=>{try{z._xid=z._xid||Date.now()+'_'+Math.random().toString(36).slice(2,8);}catch(x){}});
  const n0=Date.now();let wt=[],id='';
  if(rep){if(t){g.reports=g.reports||[];g.reports.unshift({d:today(),t:t,at:now,by:MYN()});save();wt=SVP.filter(x=>x.t>=n0).map(x=>x.p)}}
  else{id=xwNew();const pc={};if(M.cm.trim())files.forEach(z=>{pc[z._xid]=M.cm.trim()});wt=[xwPut(pid,id,{v:2,k:M.k,n:mt?'':h,pl:'',d:today(),m:rest,mt:mt?[{n:h,md:'',q:qt,u:M.u}]:[],rv:xwNew(),ws:0,w:{},pc:pc,by:me0()||'自分',uid:window.MYUID||'',at:now,st:0,ph:files.length?1:0},'new')]}
  delete QKD[pid];end();render();if(wt.length)msgS(rep?'報告に入れました':M.k+'に入れました。確認待ちです');
  const ok=await Promise.race([Promise.all(wt).then(r=>r.every(x=>x!==false)),new Promise(r=>setTimeout(()=>r(true),navigator.onLine===false?0:16000))]);
  /* 保存できなかったら、入れた内容を残したまま開き直す */
  if(!ok){QKD[pid]=M;if(st.pid===pid){render();quick(pid);const k=document.getElementById('fqk');if(k)xwSay(k,'保存できませんでした。内容は残っています')}return}
  if(!files.length)return;const ids=files.map(z=>z._xid),v=pnC({c:rep?M.cm:'',t:M.tg});if(rep)await qkUp(pid,files);else await xwUp(pid,id,files);if(v)qkTag(pid,ids,v)};
}
async function qkUp(pid,files){msg('写真を送っています…('+files.length+'枚)',6e4);const left=await upFiles({id:pid},files,'photo','');
 if(left&&left.length){document.querySelectorAll('.msgt').forEach(b=>b.remove());askOK('写真を送れませんでした','写真 '+left.length+'枚が残っています。','もう一度送る',()=>qkUp(pid,left));return}
 msg(CLOUDX&&SLOW?'電波が弱いため、写真はつながると自動で送られます':'写真を入れました',CLOUDX&&SLOW?5000:0)}
/* タグとコメントは、写真が入った後に別に保存する。万一断られても、報告と写真は残る */
function qkTag(pid,ids,v){const p=S.find(x=>x.id===pid);if(!p)return;ids.forEach(i=>{if(!p['pn_'+i])p['pn_'+i]={c:v.c,t:v.t.slice()}});save();(window.paintLater||render)()}
document.addEventListener('click',e=>{const t=s=>e.target.closest(s);let b;
 if(t('[data-dropen]'))drOpen();
 });
/* ===== 12/27-G: 報告・チャット・作業内容の書きかけを残す。改行の文字もそろえる ===== */
let DRF={};try{DRF=JSON.parse(localStorage.getItem('wk-drf')||'{}')||{}}catch(e){}
const drK=f=>f&&/^(fr|fc|fwk)$/.test(f.id)&&st.pid?st.pid+'|'+f.id+(f.id==='fwk'?'|'+st.vw:''):'',drS=()=>{try{localStorage.setItem('wk-drf',JSON.stringify(DRF))}catch(e){}};
window.addEventListener('input',e=>{const t=e.target;if(!t||t.tagName!=='TEXTAREA')return;
 if(/[\u2028\u2029\u0085\v\f]/.test(t.value)){const p=t.selectionStart;t.value=t.value.replace(/[\u2028\u2029\u0085\v\f]/g,'\n');try{t.setSelectionRange(p,p)}catch(x){}}
 const k=drK(t.form);if(!k)return;if(t.value.trim())DRF[k]=t.value;else delete DRF[k];drS()},true);
window.addEventListener('submit',e=>{const k=!e.defaultPrevented&&drK(e.target);if(k&&k in DRF){delete DRF[k];drS()}},true);
/* defaultValue に入れるので、入力中とは見なされず、ほかの人の更新も止まらない */
const R6=render;render=function(){R6();['fr','fc','fwk'].forEach(i=>{const f=document.getElementById(i),v=DRF[drK(f)],t=f&&f.querySelector('textarea');if(v&&t&&!t.value)t.defaultValue=v})};
/* ===== 12/27-H: 管理者のまとめて削除とゴミ箱を空にする。どれも最後に件数と中身を見せて確認する ===== */
const TST=/^[\s【\[(（「]*(QA|見学)/i,isT=n=>TST.test(String(n||''));
const SV={source:'server'},CW=(p,ms)=>Promise.race([p,new Promise((_,j)=>setTimeout(()=>j({code:'timeout',message:'timeout'}),ms||20000))]);
const cGet=q=>CW(q.get(SV)).then(s=>s.docs);
/* 消す命令を、まとめてサーバーへ送り、届いたのを確かめてから次へ進む */
async function cDel(refs){for(let i=0;i<refs.length;i+=200){const b=fsx().batch();refs.slice(i,i+200).forEach(r=>b.delete(r));await CW(b.commit(),30000)}}
const fDocs=async pid=>CLOUDX?(await cGet(fsx().collection('files').where('pid','==',String(pid)))).map(d=>Object.assign({},d.data(),{id:d.id})):(await lreq('readonly',os=>os.getAll())).filter(f=>f.pid===String(pid));
async function fKill(L){
 if(!CLOUDX){for(const f of L)await lreq('readwrite',os=>os.delete(f.id));FL.pid=null;FL.un=null;return}
 const db=fsx();for(const f of L){const n=+f.n,R=n>0&&n<200?Array.from({length:n},(_,k)=>db.collection('fchunks').doc(f.id+'_'+k)):(await cGet(db.collection('fchunks').where('fid','==',f.id))).map(d=>d.ref);await cDel(R.concat(db.collection('files').doc(f.id)))}}
/* 案件1件: 写真・資料 → 入退場 → 案件の順。途中で止まっても、案件が残るのでやり直せる */
async function pKill(p){
 if(!ADM()||p.id==='etc0')throw{code:'permission-denied'};await fKill(await fDocs(p.id));
 if(CLOUDX){const db=fsx(),v=await cGet(db.collection('visits').where('pid','in',[p.id,String(p.id)]));await cDel(v.map(d=>d.ref));if((p.money||[]).length)await cDel([db.collection('finance').doc(String(p.id))]);await cDel([db.collection('projects').doc(String(p.id))])}
 else{S=S.filter(x=>x.id!==p.id);delete XW[p.id];try{localStorage.setItem('genba-xw',JSON.stringify(XW))}catch(e){}save()}
 Object.keys(DRF).forEach(k=>{if(k.startsWith(p.id+'|'))delete DRF[k]});drS()}
/* ゴミ箱の中身。k は 'ev'(予定)か案件の番号 */
async function tKill(k,ids){
 if(!ADM())throw{code:'permission-denied'};const I=new Set(ids);
 if(k==='ev'){const L=EVT.filter(e=>I.has('ev|'+e.id));if(CLOUDX)await cDel(L.map(e=>fsx().collection('events').doc(String(e.id))));evSet(EV.concat(EVT.filter(e=>!I.has('ev|'+e.id))));saveEv();return}
 const p=txP(k);if(!p)return;const T=(p.tr||[]).filter(t=>I.has(t.id)),X=xwA(p).filter(x=>x.del&&I.has('x|'+x.id)).map(x=>x.id),fi=new Set(T.filter(t=>t.k==='file').map(t=>t.v.id));
 if(fi.size||X.length)await fKill((await fDocs(k)).filter(f=>fi.has(f.id)||X.includes(String(f.cat||'').replace(/^x:/,''))&&/^x:/.test(f.cat||'')));
 for(const x of X)if(await xwPut(k,x,null)===false)throw{code:'unknown'};
 const q=txP(k),N=q?nxL(q,1).filter(n=>I.has('nt|'+n.k)):[];if(!q||!T.length&&!N.length)return;N.forEach(n=>nxP(q,n.k));q.tr=(q.tr||[]).filter(t=>!I.has(t.id));fi.forEach(i=>{delete q['pn_'+i];delete q['dv_'+i]});const n=Date.now();save();if((await Promise.all(SVP.filter(x=>x.t>=n).map(x=>x.p))).includes(false))throw{code:'unknown'}}
const trIds=p=>(p.tr||[]).map(t=>t.id).concat(nxL(p,1).map(n=>'nt|'+n.k),xwA(p).filter(x=>x.del).map(x=>'x|'+x.id));
/* 最後の確認。ボタンは赤にして、件数を入れる */
function askKill(ti,L,note,n,yes){const red=()=>[...document.querySelectorAll('.mdl .btn.p:not(#fcl .btn)')].pop().classList.add('redp');
 askOK(ti,(L.length?`<div class='cll'>${L.map(esc).join('<br>')}</div>`:'')+note+'<b style="color:var(--tc62828,#c62828)">消したあとは、元に戻せません。</b>','次へ',()=>{
  askOK('⚠ 最後の確認です',''+(L.length===1?esc(L[0])+' の ':'')+'<b>'+n+'件</b>を完全に消します。<br><b style="color:var(--tc62828,#c62828)">本当に消してよいですか?</b>',n+'件を完全に消す',yes);red()});red()}
/* 案件1件を消す。案件のトップと詳細情報から使う */
function delCase(id){const p=txP(id);if(!p||p.id==='etc0'||!netOK())return;const inn=(p.visits||[]).filter(v=>!v.out).length;
 askKill('この案件を消しますか?',[pnm(p)],'中の工程・報告・チャット・写真・資料・入退場・追加工事も一緒に消えます。<br>'+(inn?"<div style='color:var(--tb45309,#b45309)'>⚠ "+inn+'人が入場中です</div>':''),1,()=>{const q=txP(id);if(!q||!netOK())return;st.pid=null;st.t='list';render();msg('案件を消しています…',6e4);
  pKill(q).then(()=>{render();msg('案件を消しました')}).catch(e=>msg('消せませんでした。'+errWhy(e)[0],6000))})}
document.addEventListener('click',e=>{if(e.target.closest('[data-dpk]')&&ADM()&&st.pid)delCase(st.pid)});
const netOK=()=>{if(!ADM())return false;if(CLOUDX&&(navigator.onLine===false||!window.LOADED)){msg('電波のよい所で、一覧が出てからお試しください');return false}return meOK()};
document.addEventListener('change',e=>{const c=e.target;if(!c.dataset||c.dataset.trc===undefined)return;if(c.checked)TC.add(c.dataset.trc);else TC.delete(c.dataset.trc);c.blur();render()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-trs1],[data-tra1]');if(b){
  if(b.disabled||!netOK())return;const all=b.dataset.tra1!==undefined,ev=(b.dataset.tra1||b.dataset.trs1)==='ev',k=ev?'ev':st.pid,p=ev?null:txP(k);if(!ev&&!p)return;
  /* 確認の画面を出した時の中身だけを消す。その後に入ったものは消さない */
  const ids=(ev?EVT.map(e=>'ev|'+e.id):trIds(p)).filter(i=>all||TC.has(i));if(!ids.length)return;
  askKill(all?'ゴミ箱を空にしますか?':'選んだものを消しますか?',[],(ev?'予定のゴミ箱':'「'+esc(p.name)+'」のゴミ箱')+'の <b>'+ids.length+'件</b> を完全に消します。<br>',ids.length,async()=>{if(!netOK())return;msg('消しています…',6e4);
   try{await tKill(k,ids);ids.forEach(i=>TC.delete(i));render();msg(ids.length+'件を完全に消しました')}catch(x){render();msg('消せませんでした。'+errWhy(x)[0],6000)}});return}
 if(e.target.closest('[data-cln]'))cleanBox()});
const CLT=[['p','案件'],['v','入退場'],['e','予定'],['c','チャット'],['a','アカウント'],['t','ゴミ箱']];
function cleanBox(){
 if(!ADM()||document.getElementById('fcl'))return;const SEL={},DB0={staff:[],people:[]};let k='p',q='',busy=0,L=[],vm=0;
 const o=document.createElement('div');o.className='mdl xwd';o.innerHTML=`<div id='fcl' class='zc'><div class='fhd'><b style='font-size:16px'>🧹 まとめて削除</b><button type='button' class='chip' data-cx='1'>✕ 閉じる</button></div><div class='clt'>${CLT.map(t=>`<button type='button' class='chip' data-ck='${t[0]}'>${t[1]}</button>`).join('')}</div><small data-ch style='line-height:1.6'></small><input data-cq maxlength='50' placeholder='名前で探す' aria-label='名前で探す' style='font-size:16px'><div class='a2' style='grid-template-columns:1fr 1fr 1fr'><button type='button' class='btn' data-cs='2' style='text-align:center;padding:10px 4px'>全部選ぶ</button><button type='button' class='btn' data-cs='1' style='text-align:center;padding:10px 4px'>テスト用だけ</button><button type='button' class='btn' data-cs='0' style='text-align:center;padding:10px 4px'>全部外す</button></div><div data-cl></div><section class='xs xsv'><button type='button' class='btn p redp' data-cg='1' style='width:100%;min-height:50px;text-align:center'></button></section></div>`;
 document.body.appendChild(o);const f=o.firstChild,E=s=>f.querySelector(s);
 const HT={p:'案件を消すと、中の工程・報告・チャット・写真・資料・入退場・追加工事も一緒に消えます。',v:'入退場の記録です。消すと、勤怠の時間からも消えます。案件ごと消すときは、ここで消す必要はありません。今月と先月の分が出ます。',e:'カレンダーの予定です。ゴミ箱に入れずに、すぐ完全に消えます。',c:'全現場のチャットです。案件ごと消すときは、ここで消す必要はありません。',a:'消した人の端末は使えなくなり、もう一度使うには登録と承認が必要です。今までの入退場や報告は残ります。',t:'それぞれのゴミ箱を空にします。'};
 const rows=()=>{
  if(k==='p')return S.filter(p=>p.id!=='etc0').map(p=>{const inn=(p.visits||[]).filter(v=>!v.out).length;return{i:String(p.id),n:p.name||'(名前なし)',t:isT(p.name),s:[p.status,p.start?'着工 '+p.start.replace(/-/g,'/'):'','報告'+(p.reports||[]).length+(CLOUDX?'':'・入退場'+(p.visits||[]).length)].filter(Boolean).join('・'),w:inn?inn+'人が入場中':''}});
  if(k==='v'){const R=[];S.forEach(p=>(p.visits||[]).forEach(v=>R.push({i:String(v.id),n:v.n,t:isT(v.n),at:v.in,s:dt(v.in)+' '+hm(v.in)+'〜'+(v.out?hm(v.out):'')+'・'+(v.site||p.name),w:v.out?'':'入場中'})));return R.sort((a,b)=>a.at<b.at?1:-1)}
  if(k==='e')return EV.map(e=>({i:String(e.id),n:e.t||'予定',t:isT(e.t)||isT(e.by),at:e.d,s:[sld(e.d)+(e.e&&e.e!==e.d?'〜'+sld(e.e):''),[...new Set(Object.values(e.as||{}).flatMap(o=>Object.values(o)))].filter(Boolean).join('、'),e.by?e.by+'さんが入力':''].filter(Boolean).join('・'),w:''})).sort((a,b)=>a.at<b.at?1:-1);
  if(k==='c'){const R=[];S.forEach(p=>(p.chat||[]).forEach(c=>R.push({i:p.id+'|'+JSON.stringify([c.w,c.t,c.d,c.at||'']),n:c.w||'名前なし',t:isT(c.w),at:c.at||c.d,s:c.d.slice(5).replace('-','/')+'・'+p.name+'「'+c.t.replace(/\s+/g,' ').slice(0,50)+'」'})));return R.sort((a,b)=>a.at<b.at?1:-1)}
  if(k==='t'){const R=S.filter(p=>p.id!=='etc0').map(p=>({i:String(p.id),n:p.name||'(名前なし)',c:trIds(p).length,t:isT(p.name)})).filter(x=>x.c);if(EVT.length)R.unshift({i:'ev',n:'📅 予定のゴミ箱',c:EVT.length});R.forEach(x=>{x.s=x.c+'件入っています'});return R}
  const M=new Map(),g=n=>{const y=nmK(n);if(!M.has(y))M.set(y,{i:y,n:n,t:isT(n),staff:[],people:[],ev:0,mem:0,ok:0});return M.get(y)};
  DB0.staff.forEach(x=>{const r=g(x.n||'名前なし');r.staff.push(x.id);if(x.ok)r.ok++});DB0.people.forEach(x=>g(x.n||'名前なし').people.push(x.id));
  /* 端末の登録がなくても、予定の担当や案件のメンバーに名前だけ残っているテスト用の人も出す */
  EV.forEach(e=>Object.values(e.as||{}).forEach(d=>Object.values(d).forEach(n=>{if(n&&isT(n))g(n).ev++})));S.forEach(p=>(p.members||[]).forEach(m=>{if(isT(m.n))g(m.n).mem++}));
  const me=nmK(me0());return[...M.values()].filter(r=>r.i!==me&&!r.staff.concat(r.people).includes(window.MYUID)).map(r=>Object.assign(r,{s:[r.staff.length?'端末'+r.staff.length+'台('+(r.ok?'使用中':'承認待ち')+')':'端末なし',r.ev?'予定の担当'+r.ev+'件':'',r.mem?'案件のメンバー'+r.mem+'件':''].filter(Boolean).join('・'),w:S.some(p=>(p.visits||[]).some(v=>!v.out&&nmK(v.n)===r.i))?'入場中':''}))};
 const cur=()=>SEL[k]||(SEL[k]=new Set(L.filter(x=>x.t).map(x=>x.i)));
 const foot=()=>{const n=L.filter(x=>cur().has(x.i)).length,b=E('[data-cg]');b.textContent=n?'選んだ'+n+'件を消す':'消すものを選んでください';b.disabled=!n||!!busy||(k==='v'&&vm===1)};
 const draw=()=>{L=rows();const c=cur();f.querySelectorAll('[data-ck]').forEach(b=>b.classList.toggle('on',b.dataset.ck===k));E('[data-ch]').textContent=HT[k]+(k!=='t'?' 名前が「QA」「見学」で始まるものは、最初から選んであります。':'');
  L=L.map((x,j)=>[x,j]).sort((a,b)=>c.has(b[0].i)-c.has(a[0].i)||a[1]-b[1]).map(x=>x[0]);const z=nmK(q),V=L.filter(x=>!z||nmK(x.n+x.s).includes(z));
  E('[data-cl]').innerHTML=V.slice(0,400).map(x=>`<label class='clr'><input type='checkbox' data-ci='${esc(x.i)}' ${c.has(x.i)?'checked':''}><span><b>${esc(x.n)}</b><small>${esc(x.s)}${x.w?' <em>⚠ '+esc(x.w)+'</em>':''}</small></span></label>`).join('')+(V.length>400?'<small>ほか'+(V.length-400)+'件。名前で探してください</small>':'')||`<div class='pemp'>${k==='a'&&!CLOUDX?'アカウントは、社員用の本番でだけ出ます':'ありません'}</div>`;foot()};
 const load=async()=>{if(!CLOUDX)return;try{const [a,b]=await Promise.all(['staff','people'].map(c=>cGet(fsx().collection(c))));DB0.staff=a.map(d=>({id:d.id,n:sx(d.data().n,30),ok:d.data().ok===true}));DB0.people=b.map(d=>({id:d.id,n:sx(d.data().n,30)}))}catch(e){msg('アカウントの一覧を読めませんでした。'+errWhy(e)[0],5000)}};
 /* 入退場は、ここを開いたときに今月と先月の分を読む */const VM=[0,-1].map(i=>{const t=new Date();return ymd(new Date(t.getFullYear(),t.getMonth()+i,1)).slice(0,7)}),vLoad=async()=>{if(!CLOUDX||vm)return;vm=1;foot();E('[data-cl]').insertAdjacentHTML('afterbegin',"<div class='deln'>前の記録を読み込んでいます…</div>");try{for(const m of VM)await window.loadMonth(m);await new Promise(r=>setTimeout(r,250));vm=2}catch(e){vm=0;msg('前の記録を全部は読めませんでした。'+errWhy(e)[0],5000)}if(!o.isConnected)VM.forEach(window.dropMonth);else if(k==='v'&&!busy){SEL.v=null;L=rows();draw()}};
 const kill=async x=>{
  if(k==='p'){const p=S.find(p=>String(p.id)===x.i);if(p)await pKill(p);return}
  if(k==='t'){const p=S.find(p=>String(p.id)===x.i);await tKill(x.i==='ev'?'ev':p.id,x.ids);return}
  const db=fsx();if(x.staff.length)await cDel(x.staff.map(i=>db.collection('staff').doc(i)));if(x.people.length)await cDel(x.people.map(i=>db.collection('people').doc(i)));
  if(!x.t)return;const U=[];EV.forEach(e=>Object.keys(e.as||{}).forEach(d=>Object.keys(e.as[d]).forEach(n=>{if(nmK(e.as[d][n])===x.i){delete e.as[d][n];U.push([e.id,'as.'+d+'.'+n,null])}})));if(U.length){saveEv();EVU(U)}
  let m=0;S.forEach(p=>{const n=(p.members||[]).filter(z=>nmK(z.n)!==x.i);if(n.length!==(p.members||[]).length){p.members=n;m=1}});if(m)save()};
 const bulk=async A=>{const I=new Set(A.map(x=>x.i)),n0=Date.now();
  if(k==='e'){if(CLOUDX)await cDel(A.map(x=>fsx().collection('events').doc(x.i)));evSet(EV.filter(e=>!I.has(String(e.id))).concat(EVT));saveEv();return}
  if(k==='v'){if(CLOUDX)await cDel(A.map(x=>fsx().collection('visits').doc(x.i)));S.forEach(p=>{p.visits=(p.visits||[]).filter(v=>!I.has(String(v.id)))})}
  else S.forEach(p=>{const c=(p.chat||[]).filter(c=>!I.has(p.id+'|'+JSON.stringify([c.w,c.t,c.d,c.at||''])));if(c.length!==(p.chat||[]).length)p.chat=c});
  save();if((await Promise.all(SVP.filter(x=>x.t>=n0).map(x=>x.p))).includes(false))throw{code:'unknown'}};
 const run=async A=>{busy=1;foot();const bad=[];let why='',n=0;const b=E('[data-cg]');
  if(k==='v'||k==='c'||k==='e'){b.textContent='消しています…';try{await bulk(A);n=A.length}catch(e){why=errWhy(e)[0];bad.push(...A)}}
  else for(const x of A){b.textContent='消しています… '+(n+bad.length+1)+'/'+A.length;try{await kill(x);n++;cur().delete(x.i)}catch(e){why=errWhy(e)[0];bad.push(x);if(navigator.onLine===false)break}}
  if(k==='a')await load();await new Promise(r=>setTimeout(r,600));busy=0;if(k==='v'||k==='c'||k==='e')if(n)SEL[k]=new Set();render();if(o.isConnected)draw();
  if(A.length===n)msg(n+'件を完全に消しました',4000);else askOK('消せなかったものがあります',n+'件は消しました。残りの'+(A.length-n)+'件は消せませんでした。<br>'+esc(why),'閉じる',()=>{})};
 o._x=()=>{if(busy){msg('消している途中です。終わるまでお待ちください');return}o.remove();if(CLOUDX)VM.forEach(window.dropMonth)};
 f.addEventListener('input',e=>{if(e.target.dataset.cq!==undefined){q=e.target.value;draw()}});
 f.addEventListener('change',e=>{const i=e.target.dataset.ci;if(i===undefined)return;if(busy){e.target.checked=!e.target.checked;return}if(e.target.checked)cur().add(i);else cur().delete(i);foot()});
 f.addEventListener('click',e=>{const t=s=>e.target.closest(s);let b;if(t('[data-cx]'))return o._x();if(busy)return;
  if(b=t('[data-ck]')){k=b.dataset.ck;q='';E('[data-cq]').value='';L=rows();draw();f.scrollTop=0;if(k==='v')vLoad()}
  else if(b=t('[data-cs]')){const c=b.dataset.cs,z=nmK(q);/* 探している途中は、出ているものだけを足す */SEL[k]=new Set(c==='0'?[]:c==='1'?L.filter(x=>x.t).map(x=>x.i):[...(z?cur():[])].concat(L.filter(x=>!z||nmK(x.n+x.s).includes(z)).map(x=>x.i)));draw()}
  else if(t('[data-cg]')){if(!netOK()||(k==='v'&&vm===1))return;const A=L.filter(x=>cur().has(x.i));if(!A.length)return;if(k==='t')A.forEach(x=>{const p=S.find(p=>String(p.id)===x.i);x.ids=x.i==='ev'?EVT.map(e=>'ev|'+e.id):p?trIds(p):[]});
   const c=k==='t'?A.reduce((s,x)=>s+x.ids.length,0):A.length,nt=k==='t'?[]:A.filter(x=>!x.t),ww=A.filter(x=>x.w);
   askKill(CLT.find(t=>t[0]===k)[1]+' '+c+'件を完全に消しますか?',A.map(x=>x.n+(k==='v'||k==='c'||k==='t'||k==='e'?' … '+x.s:'')),(nt.length?`<div style='color:var(--tb45309,#b45309)'>⚠ テスト用の名前ではないものが <b>${nt.length}件</b> 入っています: ${nt.slice(0,5).map(x=>esc(x.n)).join('、')}${nt.length>5?' ほか':''}</div>`:'')+(ww.length?`<div style='color:var(--tb45309,#b45309)'>⚠ 入場中のものが ${ww.length}件 あります</div>`:'')+(k==='p'||k==='a'||k==='v'?esc(HT[k].split('。')[0])+'。<br>':''),c,()=>{if(netOK())run(A)})}});
 L=rows();draw();if(CLOUDX){SEL.a=null;load().then(()=>{if(o.isConnected&&k==='a'&&!busy){SEL.a=null;L=rows();draw()}})}}
/* ===== 12/27-M: 見本の案件2件を入れる(管理者だけ)。日付は入れた日に合わせる ===== */
function smpMake(){
 const n=Math.floor(Date.now()/2)*2,at=(d,h)=>D(d)+'T0'+h+':00:00.000Z',T=(n,a,b,done,c,st,et)=>({n:n,s:D(a),e:D(b),done:done?1:0,st:st||'',et:et||'',col:TCOL[c]}),R=(d,t)=>({d:D(d),t:t,at:at(d,8),by:'サンプル'}),dc=L=>L.map(f=>({f:f,c:0}));
 const P=(id,name,addr,status,a,b,cv,tasks,reports)=>({id:id,cv:cv,name:name,addr:addr,status:status,start:D(a),end:D(b),tasks:tasks,docs:dc(['01_決定図','02_電気図面','03_施工図','未分類']),reports:reports,hs:[hsE([{k:'new',a:'',b:''}])]});
 const A=P(n,'サンプルA邸 新築電気工事','大分県宇佐市','進行中',-30,30,'e:🏠',[T('着工前の打合せ',-30,-30,1,4,'10:00','11:00'),T('仮設電気工事',-28,-27,1,7),T('スリーブ・埋設配管',-24,-22,1,1),T('先行配線',-12,-8,1,0),T('ボックス取付',-7,-5,1,0),T('分電盤の取付・結線',-1,1,0,2),T('照明・スイッチ取付',8,11,0,1),T('絶縁測定・点灯確認',18,18,0,3,'09:00','12:00'),T('引渡し',28,28,0,6,'13:00','14:00')],[R(-1,'【サンプル】分電盤の取付を開始しました。\n回路の名前を図面と確認済みです。'),R(-5,'【サンプル】ボックスの取付が完了しました。\n2階洋室のコンセントの高さを、図面どおり250mmで確認しました。'),R(-8,'【サンプル】1階・2階の先行配線が完了しました。')]);
 const B=P(n+1,'サンプルB邸 改装照明工事','大分県中津市','着工前',7,35,'e:🏠',[T('現場調査',-3,-3,1,4,'13:00','15:00'),T('材料の手配',2,5,0,7),T('既設照明の撤去',7,8,0,2),T('配線の引き直し',9,13,0,0),T('LED照明の取付',14,18,0,1),T('点灯確認・片付け',19,19,0,3)],[R(-3,'【サンプル】現場調査をしました。\n天井裏の配線の経路と、分電盤の空き回路を確認しました。')]);
 const E=(i,t,d,e,c,pid,ts,te,m)=>({id:'smp'+n+i,d:D(d),e:D(e),t:t,c:c,cs:[c],ts:ts||'',te:te||'',n:m||'',pid:pid,by:'サンプル'});
 const ev=[E(1,'【サンプル】分電盤の結線',0,1,0,A.id,'08:00','17:00','サンプルA邸の現場'),E(2,'【サンプル】材料の搬入',3,3,5,B.id,'09:00','10:00','サンプルB邸の現場'),E(3,'【サンプル】照明の取付',8,11,1,A.id),E(4,'【サンプル】点灯確認',18,18,3,A.id,'09:00','12:00')];
 const X=(k,nm,pl,d,m,mt)=>({v:2,k:k,n:nm,pl:pl,d:D(d),m:m,mt:mt.map(l=>({n:l[0],md:l[1],q:l[2],u:l[3]})),w:{},pc:{},rv:xwNew(),ws:0,by:'サンプル',uid:window.MYUID||'',at:at(d,8),st:0,ph:0});
 return{P:[A,B],E:ev,X:[[A.id,X('追加工事','コンセント増設','2階 リビング',-1,'【サンプル】テレビ台の裏に2口を1か所追加',[['VVFケーブル','2.0-3C','12','m'],['コンセント','2口','1','個']])],[A.id,X('追加材料','','1階 廊下',-5,'【サンプル】配管が足りず追加',[['PF管','16mm','20','m']])]]}}
let SMB=0;
async function smpAdd(){
 if(SMB||!netOK())return;SMB=1;const M=smpMake(),n0=Date.now(),wait=()=>Promise.race([Promise.all(SVP.filter(x=>x.t>=n0).map(x=>x.p)).then(r=>{if(r.includes(false))throw{code:'unknown'}}),new Promise((_,j)=>setTimeout(()=>j({code:'timeout'}),20000))]);msg('サンプルを入れています…',6e4);
 try{M.P.slice().reverse().forEach(p=>S.unshift(p));save();await wait();for(const [pid,x] of M.X)xwPut(pid,xwNew(),x,'new');M.E.forEach(e=>{EV.push(e);EVW(e)});saveEv();await wait();SMB=0;st.pid=null;st.t='list';render();window.scrollTo(0,0);msg('サンプルの案件を2件入れました',4000)}
 catch(e){SMB=0;render();msg('全部は入れられませんでした。'+errWhy(e)[0],6000)}}
document.addEventListener('click',e=>{if(!e.target.closest('[data-smp]')||!netOK())return;const h=S.filter(p=>/^サンプル([12] |[AB]邸)/.test(p.name)).length;
 askOK('サンプルを入れますか?',(h?'<b style="color:var(--tb45309,#b45309)">⚠ サンプルの案件が、もう '+h+'件あります。さらに2件増えます。</b><br>':'')+'見本の案件2件に、工程表・報告・カレンダーの予定・追加工事を付けて入れます。<br>社員の画面にも出ます。いらなくなったら、案件は「選んで削除」、予定は「まとめて削除」で消せます。','入れる',smpAdd)});
/* お試し版には管理メニューがないので、一覧の下に入口を出す */
const R7=render;render=function(){R7();if(!CLOUDX&&st.t==='list'&&!st.pid){const d=document.createElement('button');d.type='button';d.className='btn who';d.dataset.cln='1';d.textContent='🧹 まとめて削除(本番では、管理者の⚙の中に出ます)';const m=d.cloneNode();delete m.dataset.cln;m.dataset.smp='1';m.textContent='🌱 サンプルの案件2件を入れる(本番では⚙の中)';document.getElementById('app').append(m,d)}};
/* 一覧の見出しに、自分の権限を出す */
const R8=render;render=function(){R8();const h=document.getElementById('hd');if(st.t==='list'&&!st.pid&&h&&!h.querySelector('.hrt')&&typeof bkDue==='function'){const w=document.createElement('div');w.className='hrt';const n=ntL().length;w.innerHTML=`<button type="button" class="hbl" data-hnt="1" aria-label="お知らせ ${n}件">${hIC("<path d='M6 16.5V11a6 6 0 0 1 12 0v5.5l1.2 1.5H4.8ZM10 20.5h4'/>")}${n?'<i>'+n+'</i>':''}</button><button type="button" class="hpr" data-hpm="1" aria-label="自分の設定(名前・ログアウト)">${hIC("<circle cx='12' cy='8.2' r='3.4'/><path d='M5.5 19.5v-.8a5 5 0 0 1 5-5h3a5 5 0 0 1 5 5v.8'/>")}</button>`;h.appendChild(w)}};
/* 同じ画面の描き直しでは、見ている場所を動かさない */
let VK='';const R9=render;render=function(){const y=window.scrollY,k0=VK,b0=document.documentElement.scrollHeight-innerHeight-y<80;R9();VK=[st.t,st.pid||'',st.pid?st.tab:''].join('|');if(VK===k0&&y>0&&Math.abs(window.scrollY-y)>1)window.scrollTo(0,y);/* チャットは、開いた時と一番下を見ている時に、新しいメッセージを見せる */if(st.pid&&st.tab==='chat'&&(VK!==k0||b0)){const f=()=>{if(st.pid&&st.tab==='chat')window.scrollTo(0,1e7)};f();VK!==k0&&setTimeout(f,30)}if(window.DRV)DRV()};
/* 案件の中: 画面の形を切り替え、ボタンに残る絵文字を線画にそろえる(書き込まれた文章には触らない) */
const EMI={'🗑':'trash','✏️':'pen','📷':'photos','📍':'gps','🚪':'login','🏁':'logout','✅':'check','⬜':'box','💾':'save','🖼':'pic','📄':'docs','📝':'rep','👤':'user','📞':'phone','🗺':'gps','⚙':'gear','🔑':'key','🧹':'trash','🌱':'home','🔔':'bell','🧰':'extra','🏠':'home','👥':'members','🕘':'clock','🔒':'lock','🔐':'lock','🛡':'lock','♻':'undo','📅':'cal','📁':'folder','📥':'save','📤':'save'},EMR=/^(\s*)(🗑|✏️|📷|📍|🚪|🏁|✅|⬜|💾|🖼|📄|📝|👤|📞|🗺|⚙|🔑|🧹|🌱|🔔|🧰|🏠|👥|🕘|🔒|🔐|🛡|♻|📅|📁|📥|📤)\uFE0F?\s*/u;
const emDo=L=>L.forEach(b=>{const n=[...b.childNodes].find(x=>x.nodeType===3&&x.data.trim());if(!n||(n.previousElementSibling))return;const m=EMR.exec(n.data);if(!m)return;const t=document.createElement('template');t.innerHTML=lic(EMI[m[2]],n.data.length>m[0].length?'mr':'');n.data=n.data.slice(m[0].length);b.insertBefore(t.content,n)}),emSw=()=>emDo(document.querySelectorAll('#app button,#app label,#app a.btn,#app h3,#app summary,#app .row>b,#app .dbtn>span'));window.emSh=o=>emDo(o.querySelectorAll('.btn,h3,summary'));
/* キーボードが出ている間は、登録ボタンと下から出る画面をその上に置く */
(function(){const v=window.visualViewport;if(!v)return;const h=document.documentElement;let k0=0;const up=()=>{const k=Math.round(innerHeight-v.height-v.offsetTop),on=k>120&&v.scale<1.05;h.style.setProperty('--kb',(on?k:0)+'px');h.classList.toggle('kb',on);if(on&&!k0){const a=document.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&a.closest('#fp,.mdl'))setTimeout(()=>a.scrollIntoView({block:'center',behavior:'smooth'}),60)}k0=on};v.addEventListener('resize',up);v.addEventListener('scroll',up)})();
const R10=render;render=function(){document.body.classList.toggle('pd',!!st.pid&&S.some(x=>x.id===st.pid));{const c=st.t==='cal'&&!st.pid;document.body.classList.toggle('cv',c)}R10();const on=!!st.pid,cv=st.t==='cal'&&!on;document.body.classList.toggle('pd',on);document.body.classList.toggle('cv',cv);if(window.EVDV)EVDV();if(window.XWDV)XWDV();if(window.CFV)CFV();emSw();if(!on)return;const g=document.querySelector('#gear i'),m=document.querySelector('.pmn');if(g&&m&&!m.querySelector('u'))m.insertAdjacentHTML('beforeend','<u></u>')};
render();
/* ===== 起動を速くする仕組み(sw.js)と、新しい版への切り替え =====
   アプリの部品だけを端末に置く。案件・写真などのデータは置かない(Firebaseが管理する)。
   新しい版が届いたら、開いた直後なら自動で切り替え、使っている途中なら知らせるだけにする */
(function(){if(!('serviceWorker' in navigator)||!CLOUD||!window.isSecureContext)return;
 let t0=Date.now(),tc=0,had=!!navigator.serviceWorker.controller,done=0,chk=Date.now();['pointerdown','keydown'].forEach(n=>addEventListener(n,()=>{tc=1},{capture:true,once:true}));
 const go=()=>{if(done)return;done=1;location.reload()},safe=()=>!document.getElementById('gate')&&!uiBusy()&&!topMdl();
 const bar=()=>{if(document.getElementById('upb'))return;const b=document.createElement('div');b.id='upb';b.setAttribute('role','status');b.innerHTML='<span>新しい版があります</span><button type="button">更新する</button>';b.lastChild.onclick=()=>{if(uiBusy()||topMdl()){msg('入力中の内容を保存してから、もう一度押してください',4000);return}go()};document.body.appendChild(b)};
 const sw=navigator.serviceWorker,nw=()=>{if(!tc&&Date.now()-t0<15000&&safe())go();else bar()};
 /* 合図を受け取り損ねても、画面の版と部品の版を見比べて気づけるようにする */
 const MV=(document.querySelector('meta[name=tane-ver]')||{}).content||'',ask=()=>{if(sw.controller&&MV)sw.controller.postMessage('ver')};
 sw.addEventListener('message',e=>{if(e.data&&e.data.tane&&e.data.tane!==MV){/* 読み直しても変わらないときに、くり返さない */let k='';try{k=sessionStorage.getItem('wk-rl')||'';sessionStorage.setItem('wk-rl',e.data.tane)}catch(x){}if(k===e.data.tane)bar();else nw()}});
 sw.addEventListener('controllerchange',()=>{if(!had){had=true;return}ask()});sw.startMessages&&sw.startMessages();setTimeout(ask,2500);
 const reg=()=>navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>{document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-chk>18e5){chk=Date.now();r.update().catch(()=>{})}if(!document.hidden)ask()})}).catch(()=>{});
 if(document.readyState==='complete')setTimeout(reg,1500);else addEventListener('load',()=>setTimeout(reg,1500))})();
