/* 現場のカメラ(cm)・写真の日付別(pg)・資料の版(dv)・出勤と退勤(at)・工程変更(sc)・処理忘れ(nx→nd) */
/* ---- 時刻 ---- */
/* 写真の日付は、端末の時差に関係なく日本時間で決める */
function jT(s){return new Date(Date.parse(s)+324e5).toISOString()}
function pT(f){return ix(f.tt)||f.t}
function pD(f){return jT(pT(f)).slice(0,10)}
function etcP(){let p=S.find(x=>x.id==='etc0');if(!p){p={id:'etc0',cv:'e:🧰',name:'登録外の現場(応援など)',addr:'',status:'施工中',start:today(),end:today(),tasks:[],docs:[],reports:[],photos:[],visits:[],members:[]};S.push(p)}return p}
function lsG(k,v){try{const x=JSON.parse(localStorage.getItem(k)||'null');return x===null?v:x}catch(e){return v}}
function lsS(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}

/* ---- 写真の中に残っている撮影日時を読む。無いときは空(推測しない) ---- */
async function exT(f){
 try{if(!/jpe?g/i.test(f.type||f.name||''))return '';const v=new DataView(await f.slice(0,262144).arrayBuffer()),L=v.byteLength;if(L<20||v.getUint16(0)!==0xFFD8)return '';
  let o=2;while(o+10<L){const m=v.getUint16(o),n=v.getUint16(o+2);if((m>>8)!==0xFF||m===0xFFDA||n<2)return '';if(m===0xFFE1&&v.getUint32(o+4)===0x45786966)break;o+=2+n}
  const T=o+10;if(T+8>L)return '';const le=v.getUint16(T)===0x4949,u2=p=>v.getUint16(p,le),u4=p=>v.getUint32(p,le),
   dir=p=>{const r={};if(p+2>L)return r;const c=u2(p);for(let i=0;i<c&&p+14+i*12<=L;i++){const e=p+2+i*12;r[u2(e)]=e}return r},
   str=e=>{if(!e)return '';const n=u4(e+4),p=n>4?T+u4(e+8):e+8;let s='';for(let i=0;i<n&&p+i<L;i++){const c=v.getUint8(p+i);if(!c)break;s+=String.fromCharCode(c)}return s};
  const a=dir(T+u4(T+4));if(!a[0x8769])return '';const x=dir(T+u4(a[0x8769]+8)),d=/^(\d{4}):(\d\d):(\d\d) (\d\d:\d\d:\d\d)/.exec(str(x[0x9003]));if(!d)return '';
  const z=/^[+-]\d\d:\d\d$/.test(str(x[0x9011]))?str(x[0x9011]):'+09:00',t=new Date(d[1]+'-'+d[2]+'-'+d[3]+'T'+d[4]+z);
  return isNaN(t)||t.getFullYear()<2000||t-Date.now()>864e5?'':t.toISOString()}catch(e){return ''}}

/* ---- 入場中の現場のカメラ ---- */
function cmGo(pid){
 const p=S.find(x=>String(x.id)===String(pid)),v=p&&(p.visits||[]).find(u=>!u.out&&vMe(u));if(!meOK())return;if(!v){msg('入場中の現場で使えます');render();return}
 /* 押した時の現場と入退場の番号を持っておき、撮っている間に画面が変わっても別の現場へ入れない */
 const id=String(p.id),vid=String(v.id),old=document.getElementById('cmi');if(old)old.remove();
 const i=document.createElement('input');i.id='cmi';i.type='file';i.accept='image/*';i.setAttribute('capture','environment');i.style.display='none';
 i.onchange=()=>{const l=[...i.files];i.remove();if(l.length)cmSave(id,vid,l)};i.oncancel=()=>i.remove();document.body.appendChild(i);i.click()}
async function cmSave(pid,vid,l){
 const p=S.find(x=>String(x.id)===pid);if(!p){msg('この現場が見つかりません。写真は保存していません',5000);return}
 l.forEach(f=>{if(!f._xid){f._xid=peId();f._vid=vid}});msg('写真を保存しています…',6e4);const left=await upFiles(p,l,'photo','');document.querySelectorAll('.msgt').forEach(x=>x.remove());
 if(left&&left.length){askOK('写真を保存できませんでした',esc(p.name)+'の写真 '+left.length+'枚です。電波のよい所で、もう一度送ってください。<br>「やめる」を押すと、この写真は残りません。','もう一度送る',()=>cmSave(pid,vid,left));return}
 const b=document.createElement('div');document.querySelectorAll('.msgu').forEach(x=>x.remove());b.className='msgb msgu cmd1';b.innerHTML="<span></span><button type='button'>続けて撮る</button><button type='button'>見る</button>";
 b.firstChild.textContent=SLOW?'電波が弱いため、つながると自動で送ります('+cut(p.name,12)+')':'「'+cut(p.name,14)+'」に保存しました';
 const B=b.querySelectorAll('button');B[0].onclick=()=>{b.remove();cmGo(pid)};B[1].onclick=()=>{b.remove();const q=S.find(x=>String(x.id)===pid);if(!q)return;st.pid=q.id;st.tab='photos';st.phd=today();render();window.scrollTo(0,0)};
 document.body.appendChild(b);setTimeout(()=>b.remove(),9000)}

/* ---- 写真を日付ごとに見せる。保存のしかたは変えず、見せ方だけ ---- */
function pgDays(L){const m=new Map();L.slice().sort((a,b)=>pT(a)<pT(b)?1:-1).forEach(f=>{const d=pD(f);m.has(d)?m.get(d).push(f):m.set(d,[f])});return[...m.entries()].sort((a,b)=>a[0]<b[0]?1:-1)}
function pgHTML(card){return([d,L])=>{const on=st.phd===d,m=on?Math.max(60,st.phm||0):3,A=L.slice(0,m),r=L.length-A.length;
 return `<section class='pgd${on?' on':''}'><button type='button' class='pgh' data-phd='${d}' aria-expanded='${on}'>${lic('cal','sm')}<b>${drD(d)}</b><small>${L.length}枚</small>${lic('down','sm')}</button><div class='pgg'>${on?A.map(card).join(''):A.map((f,i)=>`<button type='button' class='pgt' ${r&&i===2?`data-phd='${d}' aria-label='残り${r}枚も見る'`:`data-fv='${esc(f.id)}' aria-label='写真を開く'`}><img decoding='async' loading='lazy' alt='' src='${esc(f.th)}'>${r&&i===2?`<em>+${r}</em>`:''}</button>`).join('')}</div>${on&&r?`<button type='button' class='btn pgm' data-phm='${A.length+60}'>残り${r}枚を見る</button>`:''}</section>`}}
function pgWhen(f){const g=t=>{const j=jT(t);return j.slice(0,10).replace(/-/g,'/')+' '+j.slice(11,16)};return ix(f.tt)?'撮影 '+g(f.tt)+'・登録 '+g(f.t):'登録 '+g(f.t)}

/* ---- 資料の版。dv_資料の番号 = {r:最初の資料の番号}。名前が同じでも、指定して更新したものだけをまとめる ---- */
function dvC(v){return v&&okId(v.r)?{r:String(v.r),by:sx(v.by,60),at:ix(v.at)||''}:null}
function dvR(p,id){const v=p&&dvC(p['dv_'+id]);return v?v.r:String(id)}
function dvG(p,L){const m=new Map();L.forEach(f=>{const r=dvR(p,f.id);m.has(r)?m.get(r).push(f):m.set(r,[f])});return[...m].map(([r,a])=>({r,L:a.sort((x,y)=>x.t<y.t?1:-1)})).sort((a,b)=>a.L[0].t<b.L[0].t?1:-1)}
function dvDocs(p){const h=TRF(p);return FL.items.filter(f=>f.kind==='doc'&&!h.has(f.id))}
function dvNew(p,f){const r=dvR(p,f.id),a=dvDocs(p).filter(x=>dvR(p,x.id)===r).sort((x,y)=>x.t<y.t?1:-1);return a[0]&&a[0].id!==f.id?a[0]:null}
function dvRow(p,g){const ro=roNow(),t=x=>{const j=jT(x.t);return j.slice(0,10).replace(/-/g,'.')+' '+j.slice(11,16)},
 row=(f,o)=>{const k=FTY(f);return `<div class='dfile${o?' old':''}' data-fv='${esc(f.id)}'><i class='dty' style='background:${k[1]}'>${esc(k[0])}</i><div class='dfn'><b>${esc(f.name)}</b><small>${!o&&g.L.length>1?"<em class='dvn'>最新版</em>":''}${t(f)}${!o&&g.L.length>1?' 更新':''}・${esc(f.by||'名前なし')}・${FSZ(f.size||0)}</small></div>${o||ro?'':`<label class='x dvu'>${lic('sync','sm')}<span>更新</span><input type='file' data-dvf='${esc(g.r)}' hidden></label>`}<button type='button' class='x' data-tx='file|${esc(f.id)}' aria-label='消す'>🗑</button></div>`},n=g.L.length-1,on=st.vgo===g.r;
 return `<div class='vgw'>${row(g.L[0])}${n?`<button type='button' class='vgo' data-dvp='${esc(g.r)}' aria-expanded='${on}'>過去のバージョン(${n}件)${lic('down','sm')}</button>${on?g.L.slice(1).map(f=>row(f,1)).join(''):''}`:''}</div>`}
function dvAsk(pid,r,file){const p=S.find(x=>x.id===pid),g=p&&dvG(p,dvDocs(p)).find(x=>x.r===r);if(!g){msg('この資料は、もう消されています');return}
 askOK('新しい版にしますか?',`<b class='dtxt'>${esc(g.L[0].name)}</b>の新しい版として、<b class='dtxt'>${esc(file.name)}</b>を登録します。<br>今の版は「過去のバージョン」に残ります。`,'登録する',()=>dvPut(pid,r,file))}
/* 送り終わるまで、今の最新版はそのまま。送れてから版の印を付ける */
async function dvPut(pid,r,file){const p=S.find(x=>x.id===pid),g=p&&dvG(p,dvDocs(p)).find(x=>x.r===r);if(!g||!meOK())return;if(!file._xid)file._xid=peId();const id=file._xid;msg('新しい版を送っています…',6e4);
 if(file.size>10485760&&!/^image\//.test(file.type||'')){msg('10MBを超えるため入れられませんでした。今の版はそのままです',5000);return}
 const left=await upFiles(p,[file],'doc',g.L[0].cat||'');if(left&&left.length){document.querySelectorAll('.msgt').forEach(x=>x.remove());askOK('新しい版を送れませんでした','今の版はそのままです。電波のよい所で、もう一度送ってください。','もう一度送る',()=>dvPut(pid,r,file));return}
 const q=S.find(x=>x.id===pid);if(!q)return;q['dv_'+id]={r:r,by:me0(),at:new Date().toISOString()};save();render();msgS('新しい版にしました。前の版は「過去のバージョン」にあります',4000)}

/* ---- 出勤と退勤 ----
   入退場と同じ入れ物(visits)に、k:'d' の印を付けて1人1日1件で持つ。
   in=本人が選んだ出勤時刻 / ci=出勤を押した時刻 / out=退勤時刻 / co=退勤を押した時刻 / si,so=サーバーの受付時刻 / hs=直した履歴 */
var ATR=new Map();
function atTs(v){return v&&typeof v.toDate==='function'?v.toDate().toISOString():ix(v)||''}
function cleanA(q){if(!q||typeof q!=='object'||q.k!=='d'||!okId(q.id)||!dx(q.d)||!ix(q.in)||!q.n)return null;
 return{id:String(q.id),d:q.d,n:sx(q.n,60),uid:sx(q.uid,128),in:q.in,out:ix(q.out),ci:atTs(q.ci),co:atTs(q.co),si:atTs(q.si),so:atTs(q.so),del:q.del?1:0,hs:ax(q.hs,h=>({at:ix(h.at)||'',by:sx(h.by,60),w:sx(h.w,10),a:sx(h.a,40),b:sx(h.b,40)})).slice(-50)}}
function atLd(){if(!CLOUD)lsG('wk-at',[]).forEach(q=>{const a=cleanA(q);if(a)ATR.set(a.id,a)})}
function atChg(){if(window.DRV)DRV();if(!st.pid&&(st.t==='att'||st.t==='list'))(window.paintLater||render)()}
function atDay(d){const m=new Map();ATR.forEach(r=>{if(r.d!==d||r.del)return;const k=nmK(r.n),o=m.get(k);if(!o||(o.out&&!r.out)||(!!o.out===!!r.out&&r.ci<o.ci))m.set(k,r)});return[...m.values()]}
function atOf(d,n){const k=nmK(n);return atDay(d).find(r=>nmK(r.n)===k)||null}
/* 日をまたぐ勤務: 出勤から16時間までは、前の日の出勤を「出勤中」として扱う */
function atCur(){const k=nmK(drMe()),t=atOf(today(),drMe());if(t)return t;let b=null;ATR.forEach(r=>{if(!r.del&&!r.out&&nmK(r.n)===k&&Date.now()-new Date(r.in)<576e5&&(!b||r.in>b.in))b=r});return b}
function atOld(){const k=nmK(drMe()),c=atCur();return[...ATR.values()].filter(r=>!r.del&&!r.out&&r!==c&&nmK(r.n)===k&&r.d<today()).sort((a,b)=>a.d<b.d?-1:1)}
function atMy(r){return !CLOUD||!!window.ISADM||(!!r.uid&&r.uid===window.MYUID)}
/* 業務集計の表示: 30分ごとに切り下げる(17:29→17:00、17:30→17:30) */
function at30(s){const d=new Date(s);d.setMinutes(d.getMinutes()<30?0:30,0,0);return d.toISOString()}
function atHM(m){return Math.floor(m/60)+'時間'+(m%60?m%60+'分':'')}
function atMin(a,b){return Math.max(0,Math.floor((new Date(b)-new Date(a))/6e4))}
function atT(s,d){return(ld(s)!==d?dt(s)+' ':'')+hm(s)}
function atPut(r,u){const id=r.id;
 if(!CLOUD){const n=cleanA(Object.assign({k:'d'},ATR.get(id)||r,u||{}));ATR.set(id,n);lsS('wk-at',[...ATR.values()].map(x=>Object.assign({k:'d'},x)));return}
 const f=firebase.firestore(),ref=f.collection('visits').doc(id),ts=firebase.firestore.FieldValue.serverTimestamp;ATR.set(id,cleanA(Object.assign({k:'d'},r,u||{})));
 const w=u?ref.update(Object.assign({},u,'out' in u?{so:ts()}:{})):ref.set({id:id,k:'d',pid:'etc0',site:'出勤',g:'',memo:'',d:r.d,n:r.n,uid:r.uid,in:r.in,out:null,ci:r.ci,co:'',del:0,hs:[],si:ts()});
 pend(w.then(()=>true).catch(e=>{window.syncErr&&syncErr(e);window.atRe&&window.atRe();atChg();return false}))}
function atH(w,a,b){return{at:new Date().toISOString(),by:me0()||'管理者',w,a,b}}
function atReady(){if(CLOUD&&!MYN()){noName();return false}if(ldg()){msg('まだ読み込み中です');return false}return meOK()}
/* 出勤時間を選ぶ。ed があるときは、選び直し */
function atPick(ed){
 if(!atReady()||document.getElementById('atp'))return;const n=new Date(),d0=ed?ed.d:today(),near=Math.round((n.getHours()*60+n.getMinutes())/30)*30%1440,T=m=>pad(Math.floor(m/60))+':'+pad(m%60);let sel=ed?hm(ed.in):T(near),all=!!ed&&!/:(00|30)$/.test(sel),fr=(ed?new Date(ed.in).getHours()*60:near);
 fr=fr>=360&&fr<840?360:Math.max(0,Math.min(960,Math.floor(fr/60)*60-120));const h=n.getHours(),old=ed?[]:atOld(),
 o=sheet('atp',ed?'出勤時間を選び直す':h<4||h>=17?'お疲れさまです':h<11?'おはようございます':'こんにちは',`<div class='atb'></div>`,()=>{});if(!o)return;const B=o.querySelector('.atb');
 const draw=()=>{const L=Array.from({length:all?48:16},(_,i)=>T((all?0:fr)+i*30));B.innerHTML=`<p>${ed?drD(ed.d):drD(d0)+'の出勤時間を選んでください'}</p>${old.length?`<div class='atw'>${lic('alert','sm')}<span>${old.map(r=>dt(r.in)).join('、')}の退勤がまだです。退勤した時刻を管理者に伝えてください</span></div>`:''}<div class='atg'>${L.map(t=>`<button type='button' data-tmh='${t}' class='${t===sel?'on':''}' aria-pressed='${t===sel}'>${t}</button>`).join('')}</div>${all?'':"<button type='button' class='atl' data-tmm='1'>ほかの時間を見る</button>"}<button type='button' class='btn p atk' data-tmk='1'>${ed?sel+' に直す':sel+' で出勤する'}</button>${ed?`<button type='button' class='atl ng' data-tmc='1'>この出勤を取り消す</button>`:"<button type='button' class='atl' data-tmn='1'>出勤せずにTANEを見る</button>"}`};draw();
 const bye=o.onclick;let done=0;const skip=()=>{if(!ed)try{localStorage.setItem('wk-ats',today())}catch(e){}};o._x=()=>{skip();o.remove()};
 o.onclick=e=>{const t=e.target.closest('[data-tmh]');if(t){sel=t.dataset.tmh;const y=B.querySelector('.atg').scrollTop;draw();B.querySelector('.atg').scrollTop=y;return}if(e.target.closest('[data-tmm]')){all=true;draw();const z=B.querySelector('.atg .on');z&&z.scrollIntoView({block:'center'});return}if(e.target===o||e.target.closest('[data-tmn],[data-shx]')){o._x();return}
  if(e.target.closest('[data-tmc]')){o.remove();atDel(ed);return}if(!e.target.closest('[data-tmk]')||done||!atReady())return;
  const at=new Date(d0+'T'+sel+':00').toISOString();if(new Date(at)-Date.now()>108e5){msg('いまより3時間以上あとの時刻です。もう一度確かめてください',4000);return}
  if(ed){const r=ATR.get(ed.id);if(!r||r.del){o.remove();msg('この出勤は、もう取り消されています');return}if(r.out&&at>r.out){msg('退勤より後の時刻です');return}done=1;o.remove();if(at===r.in){msg('変わった所はありません');return}atPut(r,{in:at,hs:r.hs.concat(atH('出勤',r.in,at))});render();msgS('出勤時間を '+sel+' に直しました');return}
  if(d0!==today()){o.remove();msg('日付が変わりました。もう一度選んでください');return}const x=atOf(d0,drMe());if(x){o.remove();render();msg('本日はもう出勤しています('+hm(x.in)+')');return}
  done=1;o.remove();const id='d'+d0.replace(/-/g,'')+'_'+(window.MYUID||'me').replace(/[^\w-]/g,'').slice(0,50),c=ATR.get(id),ci=new Date().toISOString();
  if(c&&c.del)atPut(c,{del:0,in:at,out:null,ci:ci,co:'',hs:c.hs.concat(atH('出勤',c.in,at))});else atPut({id,d:d0,n:drMe(),uid:window.MYUID||'',in:at,out:null,ci});render();msgS(sel+' で出勤しました')}}
function atDel(r){askOK('出勤を取り消しますか?',drD(r.d)+'の出勤 '+hm(r.in)+' を取り消します。押しまちがえた時に使ってください。記録は履歴に残ります。','取り消す',()=>{const x=ATR.get(r.id);if(!x||x.del||!atReady())return;atPut(x,{del:1,hs:x.hs.concat(atH('取消',x.in,x.out||''))});try{localStorage.setItem('wk-ats',today())}catch(e){}const m=document.getElementById('fat');if(m)m.parentNode.remove();render();msgS('出勤を取り消しました')})}
/* 退勤。押した時の時刻を持っておき、確認に時間がかかっても変えない */
function atOut(){if(!atReady()||document.querySelector('.mdl'))return;const r=atCur(),t=new Date().toISOString();if(!r||r.out)return;if(!atMy(r)){askOK('この端末では退勤できません','出勤したときと違う端末です。出勤した端末で押すか、退勤した時刻('+hm(t)+')を管理者に伝えてください。','閉じる',()=>{});return}const m=myIn();
 askOK('退勤しますか?',`<div class='atq'><small>退勤時間</small><b>${hm(t)}</b></div>${m?`<div class='atw'>${lic('alert','sm')}<span><b>${esc(m.v.site||m.p.name)}</b>の退場がまだです。退勤を記録したあと、退場の画面を開きます</span></div>`:''}`,'退勤する',()=>{const x=ATR.get(r.id);if(!x||x.out||x.del){msg('もう退勤しています');render();return}if(!atReady())return;atPut(x,{out:t,co:t});render();const o=m&&ioV(m.v.id);if(o&&!o.v.out){if(o.p.id==='etc0'){st.pid=null;st.t='att';st.day=today();render();window.scrollTo(0,0);msgS('退勤を '+hm(t)+' で記録しました。登録外の現場の退場も押してください',5000)}else{msgS('退勤を '+hm(t)+' で記録しました。続けて退場を入れてください',4500);ioOut(o.v.id)}}else msgS('退勤しました '+hm(t)+'。日報にも入りました',4000)})}
/* 正しい時刻に直す(管理者と事務員)。前の時刻は履歴に残す */
function atFix(id){const r=ATR.get(id);if(!r||!canCk()||document.getElementById('fat'))return;const v0=[r.in,r.out||''].join(),o=document.createElement('div');o.className='mdl xwd';o._x=()=>o.remove();const L=(k,v)=>v?`<div><span>${k}</span><b>${esc(dt(v)+' '+hm(v))}</b></div>`:'';
 o.innerHTML=`<form id='fat' class='zc' novalidate><div class='fhd'><b style='font-size:16px'>出勤・退勤を直す</b><button type='button' class='chip' data-x='1'>✕ 閉じる</button></div><div class='dre'>${esc(r.n)}さん・${drD(r.d)}</div><label>出勤</label><input type='datetime-local' name='i' value='${lv(r.in)}'><label>退勤(空にすると出勤中に戻ります)</label><input type='datetime-local' name='o' value='${r.out?lv(r.out):''}'><div class='atx'>${L('出勤を押した時刻',r.ci)}${L('退勤を押した時刻',r.co)}${r.so&&r.co&&Math.abs(new Date(r.so)-new Date(r.co))>3e5?L('退勤がサーバーに届いた時刻',r.so):''}</div>${r.hs.length?`<details class='gdet'><summary>直した履歴(${r.hs.length}件)</summary>${r.hs.slice().reverse().map(h=>`<div class='row' style='display:block'>${esc(h.w)}: ${h.w==='取消'?'取り消し':(ix(h.a)?dt(h.a)+' '+hm(h.a):'なし')+' → '+(ix(h.b)?dt(h.b)+' '+hm(h.b):'なし')}<small>${esc(h.by)}・${dt(h.at)} ${hm(h.at)}</small></div>`).join('')}</details>`:''}<button class='btn p' style='width:100%;margin-top:16px'>保存</button><button type='button' class='atl ng' data-c='1'>この出勤を取り消す</button><div style='height:12px'></div></form>`;
 document.body.appendChild(o);const f=o.firstChild;f.querySelector('[data-x]').onclick=o._x;f.querySelector('[data-c]').onclick=()=>atDel(r);
 f.onsubmit=e=>{e.preventDefault();e.stopPropagation();const x=ATR.get(id),a=f.elements.i.value,b=f.elements.o.value;if(!meOK())return;if(!x||x.del||[x.in,x.out||''].join()!==v0){msg('開いている間に、この記録がほかで直されました。閉じて、もう一度開いてください',5000);return}if(!a){fErr(f.elements.i,'出勤の時刻を入れてください');return}
  const ni=a===lv(x.in)?x.in:new Date(a).toISOString(),no=b?(x.out&&b===lv(x.out)?x.out:new Date(b).toISOString()):null;if(no&&no<ni){fErr(f.elements.o,'退勤が出勤より前です');return}if(no&&new Date(no)-new Date(ni)>1296e5){fErr(f.elements.o,'36時間を超えています。日付を確かめてください');return}
  const u={},H=[];if(ni!==x.in){u.in=ni;u.d=ld(ni);H.push(atH('出勤',x.in,ni))}if((no||null)!==(x.out||null)){u.out=no;H.push(atH('退勤',x.out||'',no||''))}if(!H.length){o.remove();msg('変わった所はありません');return}u.hs=x.hs.concat(H);o.remove();atPut(x,u);render();if(window.DRV)DRV();msgS('出勤・退勤を直しました')}}
/* 1人分の1行(勤怠の一覧と日報) */
function atTx(r){return `出勤 ${atT(r.in,r.d)}<i>—</i>${r.out?'退勤 '+atT(r.out,r.d):r.d<today()&&Date.now()-new Date(r.in)>576e5?"<em class='ng'>退勤未処理</em>":"<em class='ok'>出勤中</em>"}`}
function atLn(d,n){const r=atOf(d,n);if(!r)return '';return `<div class='atr'>${lic('clock','sm')}<span>${atTx(r)}${r.out?`<small>集計表示 ${atT(at30(r.out),r.d)}${r.hs.length?'・修正あり':''}</small>`:r.hs.length?'<small>修正あり</small>':''}</span>${canCk()?`<button type='button' data-at='fix|${esc(r.id)}' aria-label='${esc(r.n)}さんの出勤・退勤を直す'>直す</button>`:''}</div>`}
function atHome(){const r=atCur();return r?(roleN()?'・':'')+(r.out?'退勤済み '+hm(r.out):'出勤中 '+hm(r.in)+'〜'):''}
/* 勤怠の画面の上に出す、自分の出勤・退勤 */
function atCard(){const r=atCur(),old=atOld(),w=old.map(x=>`<div class='atw'>${lic('alert','sm')}<span>${dt(x.in)}の退勤がまだです。${canCk()?'':'退勤した時刻を管理者に伝えてください'}</span>${canCk()?`<button type='button' data-at='fix|${esc(x.id)}'>直す</button>`:''}</div>`).join('');
 if(CLOUD&&!MYN())return '';if(!r)return `<div class='atc'>${w}<div class='ath'><span>本日の出勤はまだです</span></div><button type='button' class='btn p' data-at='pick'>出勤時間を選ぶ</button></div>`;
 const L=(k,v,s)=>`<div><span>${k}</span><b class='${s||''}'>${v}</b></div>`,g=drGet(r.d,r.n);
 return `<div class='atc'>${w}<div class='ath'><em class='${r.out?'dn':'ok'}'>${r.out?'退勤済み':'出勤中'}</em>${!r.out&&atMy(r)?`<button type='button' data-at='re|${esc(r.id)}'>出勤時間を直す</button>`:''}</div><div class='atx'>${L('出勤時間',atT(r.in,r.d))}${r.out?L('退勤時間(実際)',atT(r.out,r.d))+L('業務集計表示(30分単位)',atT(at30(r.out),r.d),'hl')+L('集計の時間(30分単位)',atHM(atMin(r.in,at30(r.out)))):''}</div>${r.out?`<small class='atn'>休憩は引いていません。給与の計算には、実際の時刻を使ってください。</small><button type='button' class='btn${g?'':' p'}' data-at='rep|${r.d}'>${g?'日報は確定済みです':'日報を確認して確定する'}</button>`:"<button type='button' class='btn p' data-at='out'>退勤する</button>"}</div>`}
/* その日に働いた人(出勤か入退場の記録がある人) */
function atWho(d){const m=new Map();atDay(d).forEach(r=>m.set(nmK(r.n),r.n));S.forEach(p=>(p.visits||[]).forEach(v=>{if(v.in&&v.n&&ld(v.in)===d){const k=nmK(v.n);m.has(k)||m.set(k,v.n)}}));return[...m.values()]}
function atLate(d){return d<today()||hm(new Date().toISOString())>=ntCfg().s}
function atSt(d){const A=atDay(d),W=atWho(d),dr=n=>!!drGet(d,n),k=new Set(A.map(r=>nmK(r.n)));return{in:A.map(r=>r.n),out:A.filter(r=>r.out).map(r=>r.n),op:A.filter(r=>!r.out).map(r=>r.n),dy:W.filter(dr),dn:W.filter(n=>!dr(n)),no:people().filter(n=>!k.has(nmK(n)))}}
const ATL={in:'出勤済み',out:'退勤済み',op:'退勤未処理',dy:'日報確定',dn:'日報未確定',no:'出勤の記録がない人'};
function atTiles(d){if(!canCk()||d>today())return '';const s=atSt(d);return `<div class='ats'>${['in','out','op','dy','dn'].map(k=>`<button type='button' data-at='li|${k}|${d}' class='${/^(op|dn)$/.test(k)&&s[k].length&&atLate(d)?'ng':''}'><span>${k==='op'&&!atLate(d)?'出勤中':ATL[k]}</span><b>${s[k].length}<i>人</i></b></button>`).join('')}</div>${s.no.length?`<button type='button' class='atl' data-at='li|no|${d}'>出勤の記録がない人 ${s.no.length}人</button>`:''}`}
function atList(k,d){const s=atSt(d)[k];sheet('atm',drD(d)+' '+(k==='op'&&!atLate(d)?'出勤中':ATL[k]),(k==='no'?"<small class='atn'>休みの人も入ります。休みの予定は登録していないため、未処理には数えていません。</small>":'')+(s.map(n=>{const r=atOf(d,n),g=drGet(d,n);return shB(n,esc(n)+'さん',(r?'出勤 '+hm(r.in)+(r.out?'・退勤 '+hm(r.out):''):'出勤の記録なし')+'・日報 '+(g?'確定済み':'未確定'))}).join('')||"<div class='pemp'>いません</div>"),(n,o)=>{o.remove();drOpen(d,n)})}
function atGo(a){const[k,x,y]=a.split('|');if(k==='pick')atPick();else if(k==='out')atOut();else if(k==='re'){const r=ATR.get(x);if(r&&!r.out)atPick(r)}else if(k==='fix')atFix(x);else if(k==='rep')drOpen(x,drMe());else if(k==='li')atList(x,y)}
function atAsk(){if(document.hidden||ldg()||st.t!=='list'||st.pid||(CLOUD&&(!MYN()||!window.VCUT))||document.querySelector('.mdl,#gate,#lad,#lcd,#lcg,#flk,#meng,#fvm,#zpm,#cmi')||uiBusy())return;let s='';try{s=localStorage.getItem('wk-ats')}catch(e){}if(s===today()||atCur())return;atPick()}
async function atRange(a,b){const q=await fsx().collection('visits').where('in','>=',iso0(a)).where('in','<',iso0(b,1)).get();return q.docs.map(x=>cleanA(x.data())).filter(x=>x&&!x.del).sort((x,y)=>x.in<y.in?-1:1)}
function atSheet(L){return{n:'出勤・退勤',w:[12,6,16,14,14,16,16,14,10],hd:2,r:[['「業務集計」は30分単位の表示です。給与の計算には、出勤と退勤(実際)を使ってください。休憩は引いていません。'],['日付','曜日','名前','出勤','退勤(実際)','出勤を押した時刻','退勤を押した時刻','業務集計','修正']].concat(L.map(r=>[sld(r.d),WD7[new Date(r.d+'T00:00:00').getDay()],r.n,atT(r.in,r.d),r.out?atT(r.out,r.d):'退勤なし',r.ci?atT(r.ci,r.d):'',r.co?atT(r.co,r.d):'',r.out?atT(at30(r.out),r.d):'',r.hs.length?'あり':'']))}}

/* ---- 工程変更のお知らせ。sc_番号 = {t,n,a:前,b:後(中止は無し),by,uid,at,to:[届ける人]} ----
   変更した内容と同じ保存の中に入れるので、変更が保存できなかったときは、お知らせも出ない */
function scC(v){if(!v||typeof v!=='object'||!ix(v.at))return null;const g=x=>x&&typeof x==='object'?{s:dx(x.s),e:dx(x.e),st:tx(x.st),et:tx(x.et)}:null;return{t:sx(v.t,10),n:sx(v.n,200),a:g(v.a),b:g(v.b),by:sx(v.by,60),uid:sx(v.uid,128),at:v.at,to:(Array.isArray(v.to)?v.to:[]).slice(0,60).map(x=>sx(x,60)).filter(Boolean)}}
function scQ(x){return{s:x.s||x.d||'',e:x.e||x.d||'',st:x.st||x.ts||'',et:x.et||x.te||''}}
function scF(x,t){const f=d=>d?+d.slice(0,4)+'年'+ +d.slice(5,7)+'月'+ +d.slice(8)+'日':'未設定';if(t==='case')return f(x.s)+' 〜 '+f(x.e);return f(x.s)+(x.st?' '+x.st:'')+(x.e!==x.s?' 〜 '+f(x.e)+(x.et?' '+x.et:''):x.et?'〜'+x.et:'')}
function scTo(p,ev){const m=new Map(),a=n=>{const k=nmK(n);k&&!m.has(k)&&m.set(k,n)};if(p){a(p.pic);(p.members||[]).forEach(x=>a(x.n));(p.visits||[]).forEach(v=>v.out||a(v.n));if(!ev)EV.forEach(e=>{if(String(e.pid)===String(p.id)&&(e.e||e.d)>=today())Object.values(e.as||{}).forEach(o=>Object.values(o).forEach(a))})}const k=nmK(me0());return[...m.values()].filter(n=>nmK(n)!==k)}
function scMk(t,n,a,b,to){return{t,n,a:a&&scQ(a),b:b&&scQ(b),by:me0()||'管理者',uid:window.MYUID||'',at:new Date().toISOString(),to}}
function scAdd(p,t,n,a,b){if(a&&b&&JSON.stringify(scQ(a))===JSON.stringify(scQ(b)))return;const K=Object.keys(p).filter(k=>k.startsWith('sc_')).sort((x,y)=>(p[x].at||'')<(p[y].at||'')?1:-1),old=new Date(Date.now()-6048e5*4).toISOString();K.forEach((k,i)=>{if(i>30||(p[k].at||'')<old)delete p[k]});p['sc_'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)]=scMk(t,n,a,b,scTo(p))}
/* 予定(カレンダー)は、担当に入っている人へ */
function scEv(e,b,as){const m=new Map();[e.as,as].forEach(o=>Object.values(o||{}).forEach(d=>Object.values(d).forEach(n=>{if(n)m.set(nmK(n),n)})));m.delete(nmK(me0()));let to=[...m.values()];if(!to.length&&e.pid)to=scTo(S.find(p=>String(p.id)===String(e.pid)),1);return scMk('ev',e.t,e,b,to)}
/* 戻したら、出したばかりの「中止」のお知らせは取り下げる。時間がたっていれば「戻した」と知らせる */
function scBack(p,v){let h='';for(const k in p)if(k.startsWith('sc_')){const c=scC(p[k]);if(c&&!c.b&&c.t==='task'&&c.n===v.n&&c.a&&c.a.s===v.s&&(!h||c.at>p[h].at))h=k}if(h&&Date.now()-new Date(p[h].at)<6e5)delete p[h];else if(!v.done)scAdd(p,'task',v.n,null,v)}
function scMe(c){if(!c||Date.now()-new Date(c.at)>12096e5)return false;if(CLOUD?!!c.uid&&c.uid===window.MYUID:c.by===(me0()||'管理者'))return false;const k=nmK(me0());return c.to.length?c.to.some(n=>nmK(n)===k):canCk()}
var SCM={t:0,L:[]};
function scL(){if(Date.now()-SCM.t<800)return SCM.L;const R=lsG('wk-scr',{}),L=[],a=(id,c,p,ev)=>{if(!R[id]&&scMe(c))L.push({id,c,p,ev})};S.forEach(p=>{for(const k in p)if(k.startsWith('sc_'))a(k,scC(p[k]),p)});EV.concat(EVT).forEach(e=>{if(e.sc){const c=scC(e.sc);c&&a('e'+e.id+'_'+c.at,c,S.find(p=>String(p.id)===String(e.pid))||null,e)}});SCM={t:Date.now(),L:L.sort((x,y)=>x.c.at<y.c.at?1:-1)};return SCM.L}
function scK(c){return!c.b?'中止':!c.a?'中止の取り消し':c.b.s>c.a.s?'延期':'変更'}
function scOpen(id){const x=scL().find(z=>z.id===id);if(!x)return;const c=x.c,R=lsG('wk-scr',{}),lim=Date.now()-2592e6;Object.keys(R).forEach(k=>{if(R[k]<lim)delete R[k]});R[id]=Date.now();lsS('wk-scr',R);SCM.t=0;
 sheet('scm','工程の'+scK(c),`<div class='atx sc1'>${x.p?`<div><span>案件名</span><b>${esc(x.p.name)}</b></div>`:''}<div><span>作業名</span><b>${esc(c.n)}</b></div>${c.a?`<div><span>変更前</span><b>${scF(c.a,c.t)}</b></div>`:''}<div class='hl'><span>変更後</span><b>${c.b?scF(c.b,c.t):'中止'}</b></div><div><span>変更者</span><b>${esc(c.by)}</b></div><div><span>変更日時</span><b>${scF({s:ld(c.at),e:ld(c.at)},'')} ${hm(c.at)}</b></div></div>`+(x.p||x.ev?shB('go',c.t==='ev'?'カレンダーを開く':c.t==='case'?'案件詳細を開く':'工程表を開く'):''),(k,o)=>{o.remove();if(c.t==='ev'){st.pid=null;st.t='cal';st.cd=c.b?c.b.s:c.a.s;st.cm=st.cd.slice(0,7)}else{st.pid=x.p.id;st.tab=c.t==='case'?'home':'gantt'}render();window.scrollTo(0,0);if(c.t==='ev'&&c.b&&EV.some(e=>e.id===x.ev.id))evSheet(x.ev.id)});if(st.t==='list'&&!st.pid)render()}

/* ---- 処理忘れのお知らせ。会社ごとの時刻は、登録外の現場の入れ物に cfg として1つだけ持つ ---- */
function ntCfg(){const p=S.find(x=>x.id==='etc0'),c=p&&p.cfg||{};return{s:tx(c.s)||'17:30',e:tx(c.e)||'21:00'}}
function ntX(){const L=[],m=drMe(),t=today(),y=dAdd(t,-1),late=atLate(t);if(CLOUD&&!MYN()&&!canCk())return L;
 S.forEach(p=>(p.visits||[]).forEach(v=>{if(!v.out&&vMe(v)&&(late||ld(v.in)!==t))L.push(['iv|'+v.id,'退場処理の未完了','「'+esc(v.site||p.name)+'」の退場処理が完了していません。作業内容をご確認ください。'])}));
 const c=atCur();if(c&&!c.out&&(late||c.d!==t))L.push(['ao|'+c.id,'退勤処理の未完了','本日の退勤処理が完了していません。勤怠をご確認ください。']);
 atOld().forEach(r=>L.push(['ax|'+r.id,'退勤処理の未完了',dt(r.in)+'の退勤処理が完了していません。勤怠をご確認ください。']));
 [t,y].forEach(d=>{const r=atOf(d,m),w=r||S.some(p=>(p.visits||[]).some(v=>vMe(v)&&ld(v.in)===d));if(w&&!drGet(d,m)&&(d===y||late||(r&&r.out)))L.push(['dr|'+d,'日報の未確定',(d===t?'本日':dt(d+'T00:00:00'))+'の日報が未確定です。内容を確認して確定してください。'])});
 scL().slice(0,30).forEach(x=>L.push(['sc|'+x.id,'工程の'+scK(x.c),'「'+esc(x.p?x.p.name:x.c.n)+'」'+(x.p?esc(x.c.n)+' ':'')+(x.c.a?'<br>'+scF(x.c.a,x.c.t):'')+' → '+(x.c.b?scF(x.c.b,x.c.t):'中止')]));
 if(canCk())[t,y].forEach(d=>{if(!atLate(d))return;const s=atSt(d),k=nmK(m),o=a=>a.filter(n=>nmK(n)!==k),a=o(s.op),b=o(s.dn);if(a.length+b.length)L.push(['ck|'+d,(d===t?'本日':dt(d+'T00:00:00'))+'の未処理があります',[a.length?'退勤 '+a.length+'人':'',b.length?'日報 '+b.length+'人':''].filter(Boolean).join('・')])});return L}
function ntGo(k){const[a,...r]=k.split('|'),b=r.join('|');if(a==='sc'){scOpen(b);return}if(a==='dr'){drOpen(b,drMe());return}if(a==='iv'){const g=ioV(b);if(g&&g.p.id!=='etc0'){ioOut(b);return}}st.pid=null;st.t='att';st.pf='';st.day=a==='ck'?b:today();render();window.scrollTo(0,0)}
/* 画面を開いている間の案内。同じ内容は1日1回まで、決めた時間の中だけ */
function ntPop(){if(!document.hidden&&st.t==='list'&&!st.pid){const h=document.querySelector('.hbl i'),q=ntL().length;if((h?+h.textContent:0)!==q)(window.paintLater||render)()}if(document.hidden||ldg()||document.querySelector('.mdl,#gate,#flk,#meng,#ped,#fvm,#zpm,#cmi,.ntp,.msgb')||uiBusy())return;const c=ntCfg(),n=hm(new Date().toISOString()),t=today(),D=lsG('wk-ntd',{}),x=ntX().find(q=>D[q[0]]!==t&&(/^sc/.test(q[0])?!D[q[0]]:n>=c.s&&n<=c.e));if(!x)return;
 Object.keys(D).forEach(k=>{if(D[k]<dAdd(t,-20))delete D[k]});D[x[0]]=t;lsS('wk-ntd',D);const b=document.createElement('div');b.className='ntp';b.setAttribute('role','status');b.innerHTML=`<button type='button'>${lic(/^sc/.test(x[0])?'cal':'alert')}<span><b>${x[1]}</b><small>${x[2]}</small></span></button><button type='button' aria-label='閉じる'>${lic('x','sm')}</button>`;b.firstChild.onclick=()=>{b.remove();ntGo(x[0])};b.lastChild.onclick=()=>b.remove();document.body.appendChild(b);setTimeout(()=>b.remove(),15000)}
function ntSet(){const c=ntCfg(),O=(v,a,b)=>Array.from({length:(b-a)*2+1},(_,i)=>pad(a+(i>>1))+':'+(i%2?'30':'00')).map(t=>`<option ${t===v?'selected':''}>${t}</option>`).join('');return `<h3>🔔 処理忘れのお知らせ</h3><div class='row' style='display:block'><div class='a2'><div><label>始める時刻</label><select data-nc='s'>${O(c.s,12,23)}</select></div><div><label>終わる時刻</label><select data-nc='e'>${O(c.e,12,23)}</select></div></div><small class='arg'>退場・退勤・日報の確定がまだの人の画面に、この時間の間だけ案内を出します。全員に効きます。</small></div>`}

document.addEventListener('click',e=>{const t=q=>e.target.closest(q);let b;
 if(b=t('[data-cam]')){e.stopPropagation();e.preventDefault();cmGo(b.dataset.cam);return}
 if(t('.dvu')){e.stopPropagation();return}
 if(b=t('[data-at]')){e.stopPropagation();atGo(b.dataset.at);return}
 if(b=t('[data-phd]')){e.stopPropagation();const d=b.dataset.phd;st.phd=st.phd===d?'':d;st.phm=0;render();const h=document.querySelector(`.pgh[data-phd='${d}']`);if(h&&h.getBoundingClientRect().top<60)h.scrollIntoView({block:'start'});return}
 if(b=t('[data-phm]')){st.phm=+b.dataset.phm;render();return}
 if(b=t('[data-dvp]')){st.vgo=st.vgo===b.dataset.dvp?'':b.dataset.dvp;render()}},true);
document.addEventListener('change',e=>{const f=e.target;if(!f.dataset)return;
 if(f.dataset.dvf!==undefined){const l=f.files&&f.files[0];f.value='';if(l&&st.pid&&!roNow())dvAsk(st.pid,f.dataset.dvf,l)}
 else if(f.dataset.nc){const c=ntCfg(),k=f.dataset.nc,v=f.value;f.blur();if(!ADM())return;c[k]=v;if(c.e<=c.s){msg('終わる時刻は、始める時刻より後にしてください');render();return}etcP().cfg=c;save();render();msgS('お知らせの時刻を変えました')}});
// 全部の読み込みが終わってから始める(途中で始まると、出勤とお知らせの案内が動かない)
addEventListener('DOMContentLoaded',()=>{atLd();setInterval(atAsk,2000);setInterval(ntPop,20000);setTimeout(ntPop,7000)});
function dvOF(f){const p=S.find(x=>String(x.id)===String(f.pid));return p&&f.kind==='doc'?dvNew(p,f):null}
document.addEventListener('toggle',e=>{const t=e.target;if(t&&t.classList&&t.classList.contains('etc'))st.eo=t.open},true);
