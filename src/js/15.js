/* ===== 12/26-S: 社員も直せる・消せる(確認つき)。消した物はゴミ箱に入り、元に戻せる ===== */
const TXA={chat:p=>p.chat=p.chat||[],task:p=>p.tasks,rep:p=>p.reports,mem:p=>p.members=p.members||[],grp:p=>p.groups=p.groups||[]};
/* ほかの人の更新で並びが変わっても、同じ物を探し直すための目印 */
const TXI={chat:v=>[v.w,v.t,v.d,v.at||''],task:v=>[v.n,v.s,v.e,v.st||'',v.et||'',!!v.done],rep:v=>[v.d,v.t,v.at||''],mem:v=>[v.n,v.r||'',v.t||''],grp:v=>[v.name,v.leader,v.work||'']};
const txK=(k,v)=>JSON.stringify(TXI[k](v)),txF=(p,k,key)=>TXA[k](p).findIndex(v=>txK(k,v)===key);
const txN=(k,v)=>k==='chat'?(v.w||'名前なし')+'「'+cut(String(v.t||'').replace(/\s+/g,' '),40)+'」':k==='rep'?String(v.t||'').replace(/\s+/g,' ').slice(0,40):k==='grp'?v.name:k==='dir'?v.f:k==='file'?(v.kind==='photo'?'写真':'資料「'+v.name+'」'):v.n||v.t;
const txP=id=>S.find(x=>x.id===id),txW=()=>({by:me0(),at:new Date().toISOString()});
const cut=(t,n)=>{const a=[...String(t||'')];return a.length>n?a.slice(0,n).join('')+'…':a.join('')};
const askDelT=(what,yes,note)=>askOK('ゴミ箱に入れますか?','<b class="dtxt">'+esc(what)+'</b>'+(note?note+'<br>':'')+'あとから「ゴミ箱」で元に戻せます。','ゴミ箱へ',yes);
const sfx=t=>(t.at?dt(t.at)+' '+hm(t.at)+' ':'')+(t.by?t.by+'さんが':'')+'消しました';
function txDel(a){
 const [k,...r]=a.split('|'),key0=r.join('|');
 if(k==='ev'){const e=EV.find(v=>String(v.id)===key0);if(!e)return;askDelT((e.t||'予定')+'('+e.d.slice(5).replace('-','/')+(e.e&&e.e!==e.d?'〜'+e.e.slice(5).replace('-','/'):'')+')'+(e.by&&e.by!==me0()?' ※'+e.by+'さんが入れた予定です':''),()=>{const x=EV.find(v=>String(v.id)===key0);if(!x){msg('この予定は、もう消されています');return}const w=txW(),u={del:1,delBy:w.by,delAt:w.at};if((x.e||x.d)>=today())u.sc=scEv(x,null);Object.assign(x,u);evSet(EV.concat(EVT));saveEv();EVS(x.id,u);render();msgSU('予定をゴミ箱に入れました',()=>evBack(key0))});return}
 const p=txP(st.pid);if(!p)return;const pid=p.id;
 if(k==='dir'){askDelT('フォルダ「'+key0+'」',()=>{const q=txP(pid);if(!q)return;if(!q.docs.some(d=>d.f===key0)){msg('このフォルダは、もう消されています');render();return}q.docs=q.docs.filter(d=>d.f!==key0);q.tr=q.tr||[];const id=Date.now().toString(36)+Math.random().toString(36).slice(2,6);q.tr.push(cleanT(Object.assign({id:id,k:'dir',v:{f:key0}},txW())));save();render();msgSU('フォルダをゴミ箱に入れました',()=>txBack(pid,id))},'中は空です。');return}
 let v,key;if(k==='file'){const f=FL.items.find(x=>x.id===key0);if(!f)return;v={id:f.id,name:f.name||'',kind:f.kind,cat:f.cat||'未分類'}}else{v=TXA[k](p)[+key0];if(!v)return;key=txK(k,v)}
 const gn=k==='grp'&&p.groups.filter(g=>g.name===v.name).length<2?(p.members||[]).filter(m=>m.g===v.name).length:0;
 askDelT(k==='file'?txN(k,v):k==='rep'?'報告\n'+cut(v.t,300):k==='chat'?'メッセージ\n'+cut(v.t,300):TRK[k]+'「'+txN(k,v)+'」',()=>{const q=txP(pid);if(!q)return;q.tr=q.tr||[];let it=v;
  if(k!=='file'){const i=txF(q,k,key);if(i<0){msg('ほかの人が直したか消しました。もう一度確かめてください');render();return}it=TXA[k](q).splice(i,1)[0];if(k==='grp'&&!gHas(q,it.name)){const ms=(q.members||[]).filter(m=>m.g===it.name);ms.forEach(m=>{delete m.g});if(ms.length)it=Object.assign({},it,{ms:ms.map(m=>m.n)})}}else if(TRF(q).has(v.id))return;if(k==='task'&&!it.done&&it.e>=today())scAdd(q,'task',it.n,it,null);
  if(k==='file')setTimeout(()=>xwPh(pid,v.cat),0);const id=Date.now().toString(36)+Math.random().toString(36).slice(2,6);q.tr.push(cleanT(Object.assign({id:id,k:k,v:it},txW())));save();render();msgSU(TRK[k]+'をゴミ箱に入れました',()=>txBack(pid,id))},gn?'割り当て中の '+gn+'人は、グループなしになります。':k==='chat'?'全員の画面から消えます。':'')}
function txBack(pid,id){const p=txP(pid),i=p?(p.tr||[]).findIndex(t=>t.id===id):-1;if(i<0){msg('もう戻されているか、消されています');return}
 const t=p.tr.splice(i,1)[0];if(t.k==='chat'){p.chat=p.chat||[];p.chat.push(t.v);p.chat.sort(chS)}else if(t.k==='rep'){p.reports.push(t.v);p.reports.sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:(a.at||'')<(b.at||'')?1:-1)}else if(t.k==='file'){if(t.v.kind==='doc'&&t.v.cat!=='未分類'&&!p.docs.some(d=>d.f===t.v.cat)){p.docs.push({f:t.v.cat,c:0});/* フォルダも一緒に戻ったので、ゴミ箱のフォルダは片付ける */p.tr=p.tr.filter(x=>!(x.k==='dir'&&x.v.f===t.v.cat))}}else if(t.k==='dir'){if(p.docs.some(d=>nmK(d.f)===nmK(t.v.f))){save();render();msg('同じ名前のフォルダがもうあるので、そのまま使えます',4000);return}p.docs.push({f:t.v.f,c:0})}else if(t.k==='grp'){const g=Object.assign({},t.v),ms=(g.ms||[]).map(nmK);delete g.ms;(p.members||[]).forEach(m=>{if(ms.includes(nmK(m.n))&&!mG(p,m))m.g=g.name});p.groups=p.groups||[];p.groups.push(g)}else{TXA[t.k](p).push(t.v);if(t.k==='task')scBack(p,t.v)}
 save();if(t.k==='file')xwPh(pid,t.v.cat);render();msgS(TRK[t.k]+'を元に戻しました')}
/* 予定を戻す。消している間に別の予定に入った人は、二重にならないように外す */
function evBack(id){const e=EVT.find(v=>String(v.id)===String(id));if(!e){msg('もう戻されているか、消されています');return}
 const as={},off=new Set();Object.keys(e.as||{}).forEach(d=>Object.keys(e.as[d]).forEach(k=>{const n=e.as[d][k];if(evBy(n,d,e,e).length)off.add(n);else(as[d]=as[d]||{})[k]=n}));
 const u={del:0,delBy:'',delAt:''};if(e.sc&&!e.sc.b)u.sc=Date.now()-new Date(e.sc.at)<6e5?null:Object.assign(scEv(e,e),{a:null});if(off.size)u.as=as;Object.assign(e,u);evSet(EV.concat(EVT));saveEv();EVS(e.id,u);render();msgS('予定を元に戻しました'+(off.size?'。'+[...off].join('さん、')+'さんは時間が重なる別の予定に入っているため、担当から外しました':''),off.size?6000:0)}
const TC=new Set(),trBar=(ids,k)=>{if(!ADM()||!ids.length)return '';const n=ids.filter(i=>TC.has(i)).length;return `<div class='a2' style='margin-bottom:10px'><button type='button' class='btn' data-trs1='${k}' ${n?'':'disabled'} style='text-align:center'>選んだ${n}件を消す</button><button type='button' class='btn tce' data-tra1='${k}' style='text-align:center'>🗑 ゴミ箱を空にする(${ids.length}件)</button></div>`};
const trRow=(b,n,w,a,i)=>`<div class='row'>${ADM()?`<label class='trc'><input type='checkbox' data-trc='${esc(a)}' ${TC.has(a)?'checked':''} aria-label='選ぶ'></label>`:''}${i||''}<div style='flex:1;min-width:0;overflow-wrap:anywhere'><span class='trk'>${b}</span>${esc(n)}<small>${esc(w)}</small></div><div class='trb'><button type='button' class='btn' data-rs='${esc(a)}'>元に戻す</button>${ADM()?`<button type='button' class='x' data-pg='${esc(a)}'>完全に消す</button>`:''}</div></div>`;
function trashUI(p){const L=trV(p).concat(nxL(p,1).map(n=>({k:'nt',id:'nt|'+n.k,by:n.del.by,at:n.del.at,v:{n:n.t}})),xwA(p).filter(x=>x.del).map(x=>({k:'x',id:'x|'+x.id,by:x.delBy,at:x.delAt,v:{n:xwT(x)}}))).sort((a,b)=>a.at<b.at?1:-1);
 return `<div class='sec'><h3>🗑 この現場のゴミ箱</h3>${trBar(L.map(t=>t.id),'p')}${L.map(t=>{const f=t.k==='file'&&FL.items.find(x=>x.id===t.v.id);return trRow(t.k==='nt'?'連絡事項':t.k==='x'?'追加工事・材料':t.k==='file'?(t.v.kind==='photo'?'写真':'資料'):TRK[t.k],t.k==='file'?(t.v.kind==='photo'?'':t.v.name):txN(t.k,t.v),sfx(t),t.id,f&&f.th?`<img src='${esc(f.th)}' alt='' style='width:56px;height:56px;object-fit:cover;border-radius:4px;flex:none'>`:'')}).join('')||"<div class='pemp'>ゴミ箱は空です</div>"}<small style='display:block;color:var(--sub);line-height:1.6;margin:8px 2px'>「元に戻す」は全員ができます。完全に消せるのは管理者だけです。カレンダーの予定のゴミ箱は、カレンダーの一番下にあります。</small></div>`}
function evTrash(){if(!EVT.length)return '';const L=EVT.slice().sort((a,b)=>a.delAt<b.delAt?1:-1);
 return `<button type='button' class='btn' data-evt='1' style='width:100%;text-align:center;margin-top:16px'>🗑 予定のゴミ箱(${L.length}件) ${st.evt?'▲':'▼'}</button>${st.evt?`<div style='margin-top:8px'>${trBar(L.map(e=>'ev|'+e.id),'ev')}${L.slice(0,ADM()?500:50).map(e=>trRow('予定',e.t+'('+e.d.slice(5).replace('-','/')+')',sfx({at:e.delAt,by:e.delBy}),'ev|'+e.id)).join('')}</div>`:''}`}
function purge(a){
 askOK('完全に消しますか?','<b style="color:var(--tdd3333,#d33)">もう元に戻せません。</b>','完全に消す',async()=>{if(!ADM())return;
  if(a.startsWith('ev|')){const id=a.slice(3);evSet(EV.concat(EVT.filter(e=>String(e.id)!==id)));saveEv();EVD(id);render();msgS('完全に消しました');return}
  if(a.startsWith('nt|')){const p=txP(st.pid);if(p){nxP(p,a.slice(3));save();render();msgS('完全に消しました')}return}
  if(a.startsWith('x|')){await xwPurge(st.pid,a.slice(2));return}
  const pid=st.pid,t=(txP(pid).tr||[]).find(x=>x.id===a);if(!t)return;if(t.k==='file'&&!await delFile(t.v.id))return;
  const p=txP(pid);if(!p)return;p.tr=(p.tr||[]).filter(x=>x.id!==a);if(t.k==='file'){delete p['pn_'+t.v.id];delete p['dv_'+t.v.id]}save();render();msgS('完全に消しました')})}
/* 報告・メンバーを直す */
function openEX(a){
 const [k,i]=a.split('|'),p=txP(st.pid),v=p&&TXA[k](p)[+i];if(!v||document.getElementById('fex')||(k==='chat'&&!chMe(v)))return;const pid=p.id,key=txK(k,v),o=document.createElement('div');o.className='mdl';o._x=()=>o.remove();
 o.innerHTML=`<form id='fex' class='zc'><b style='font-size:16px'>✏️ ${TRK[k]}を直す</b>${k==='chat'?`<label>メッセージ</label><textarea name='t' rows='5' required maxlength='3000'>${esc(v.t)}</textarea>`:k==='rep'?`<label>日付</label><div class='dtr'><input type='date' name='d' required value='${esc(v.d)}'></div><label>内容</label><textarea name='t' rows='6' required maxlength='5000'>${esc(v.t)}</textarea>`:k==='grp'?`<label>グループ名</label><input name='name' required maxlength='60' value='${esc(v.name)}'><label>担当者(リーダー)</label><input name='leader' required maxlength='60' value='${esc(v.leader)}'><label>担当業務</label><input name='work' maxlength='200' value='${esc(v.work)}'>`:`<label>名前</label><input name='n' required maxlength='60' value='${esc(v.n)}'><label>役割</label><input name='r' maxlength='60' value='${esc(v.r)}'><label>電話番号</label><input name='t' type='tel' maxlength='30' value='${esc(v.t)}'>`}<div class='a2' style='margin-top:8px'><button type='button' class='btn' data-x='1'>やめる</button><button class='btn p'>保存</button></div></form>`;
 document.body.appendChild(o);const f=o.firstChild;f.querySelector('[data-x]').onclick=o._x;
 f.onsubmit=e=>{e.preventDefault();e.stopPropagation();const u={};new FormData(f).forEach((x,n)=>{u[n]=String(x).trim()});if(k==='chat'?!u.t:k==='rep'?!u.d||!u.t:k==='grp'?!u.name||!u.leader:!u.n){msg('空の所を入れてください');return}
  if(k==='chat'){if(u.t===String(v.t).trim()){o.remove();msg('変わった所はありません');return}u.ed=1}
  const q=txP(pid),j=q?txF(q,k,key):-1;if(j<0){msg('ほかの人が直したか消しました。閉じて、もう一度開いてください');return}
  if(k==='grp'&&u.name!==v.name){if(q.groups.some((g,i)=>i!==j&&nmK(g.name)===nmK(u.name))){msg('同じ名前のグループがあります');return}/* 名前を変えたら、割り当て済みの人も付いてくる */if(!q.groups.some((g,i)=>i!==j&&g.name===v.name))(q.members||[]).forEach(m=>{if(m.g===v.name)m.g=u.name})}
  o.remove();Object.assign(TXA[k](q)[j],u);if(k==='rep')q.reports.sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:(a.at||'')<(b.at||'')?1:-1);save();const n0=Date.now(),wt=SVP.filter(x=>n0-x.t<300).map(x=>x.p);render();msgS(TRK[k]+'を直しました');
  /* 保存できなかったら、直した内容を入れたまま開き直す */
  Promise.all(wt).then(r=>{if(r.every(x=>x!==false))return;setTimeout(()=>{const z=txP(pid),n=z?txF(z,k,key):-1;if(n<0||st.pid!==pid)return;render();openEX(k+'|'+n);const g=document.getElementById('fex');if(g)for(const x in u)if(g.elements[x])g.elements[x].value=u[x]},400)})}}
/* グループから人を外す(メンバーには残る) */
function grpOff(n){const p=txP(st.pid),m=p&&p.members.find(x=>x.n===n),g=mG(p||{},m);if(!g)return;const pid=p.id;
 askOK('グループから外しますか?','<b style="overflow-wrap:anywhere">'+esc(n)+'</b> さんを「'+esc(g)+'」から外します。<br>メンバーの一覧には残ります。','外す',()=>{const q=txP(pid),x=q&&q.members.find(z=>z.n===n&&z.g===g);if(!x){msg('もう外されています');render();return}delete x.g;save();render();msgS(n+'さんを「'+g+'」から外しました')})}
window.addEventListener('click',e=>{const t=q=>e.target.closest&&e.target.closest(q),b=t('[data-tx],[data-ex],[data-rs],[data-pg],[data-evt],[data-gu]');if(!b)return;
 e.stopPropagation();e.preventDefault();if(roNow())return;const d=b.dataset;
 if(d.gu)grpOff(d.gu);else if(d.tx)txDel(d.tx);else if(d.ex)openEX(d.ex);else if(d.rs){if(d.rs.startsWith('ev|'))evBack(d.rs.slice(3));else if(d.rs.startsWith('nt|'))nxB(st.pid,d.rs.slice(3));else if(d.rs.startsWith('x|'))xwBack(st.pid,d.rs.slice(2));else txBack(st.pid,d.rs)}else if(d.pg){if(ADM())purge(d.pg)}else{st.evt=st.evt?0:1;render()}
},true);
