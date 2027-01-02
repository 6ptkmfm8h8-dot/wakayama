if(typeof CLOUD!=='undefined'&&CLOUD){(function(){
firebase.initializeApp(window.FBCONFIG);
document.head.insertAdjacentHTML('beforeend','<style>body.na [data-del],body.na [data-rd],body.na [data-bd],body.na [data-gd],body.na [data-md],body.na [data-pd],body.na [data-vd],body.na #dp{display:none!important}</style>');document.body.classList.add('na');
document.addEventListener('click',e=>{if(!window.ISADM&&e.target.closest('[data-del],[data-rd],[data-bd],[data-gd],[data-md],[data-pd],[data-vd],#dp')){e.stopPropagation();e.preventDefault()}},true);
const fs=firebase.firestore(),au=firebase.auth();
try{fs.enablePersistence({synchronizeTabs:true}).catch(()=>{})}catch(e){}
let AU1=0;const ready=new Promise(r=>{au.onAuthStateChanged(x=>{if(x){r(x);if(AU1)setTimeout(meOK,300);AU1=1}else if(!AU1)au.signInAnonymously().catch(()=>r(null));else setTimeout(meOK,300)})});
window.claude={use:async n=>{await ready;if(n==='db')return fs;if(n==='user')return{id:async()=>au.currentUser.uid};return null}};
/* 項目の順番をそろえた文字にする(保存する前の比べに使う。全件に使うので速さ優先) */
const cj=o=>{if(o===null||typeof o!=='object')return JSON.stringify(o);if(typeof o.toJSON==='function')return JSON.stringify(o);if(Array.isArray(o)){let r='[';for(let i=0;i<o.length;i++){const x=cj(o[i]);r+=(i?',':'')+(x===undefined?'null':x)}return r+']'}
 const k=Object.keys(o).sort();let r='';for(let i=0;i<k.length;i++){const x=cj(o[k[i]]);if(x!==undefined)r+=(r?',':'')+JSON.stringify(k[i])+':'+x}return '{'+r+'}'};
const K={p:{},v:{},f:{}},RDY={p:0,v1:0,v2:0,f:0},DEL=firebase.firestore.FieldValue.delete;
let RP={},RJ={},RV=[],RF={},RV1=[],RV2=[],RVX={},PEND=0,FIRST=1;
/* 出勤・退勤(k:'d')は入退場とは別に、.a に分けて持つ */
const vClean=s=>{const R=[],A=[];s.docs.forEach(d=>{const q=d.data();if(q&&q.k==='d'){const a=cleanA(q);if(a)A.push(a)}else{const v=cleanV(q);if(v)R.push(v)}});R.a=A;return R};let ATJ='';
window.atRe=()=>{const m=new Map(),f=V=>(V.a||[]).forEach(a=>m.set(a.id,a));Object.keys(RVX).forEach(k=>f(RVX[k]));LVX.forEach(o=>f(o.V));[RV2,RV1].forEach(f);ATR=m;const j=cj([...m.values()]);if(j!==ATJ){ATJ=j;setTimeout(atChg,120)}};
function rebuildV(){const m={};Object.keys(RVX).forEach(k=>RVX[k].forEach(v=>{m[v.id]=v}));LVX.forEach(o=>o.V.forEach(v=>{m[v.id]=v}));[RV1,RV2].forEach(a=>a.forEach(v=>{m[v.id]=v}));RV=Object.keys(m).map(k=>m[k]);window.atRe();merge()}
/* 後から読み込んだ古い記録にも、直した内容・消した内容を反映する */
const rvx=(id,o)=>Object.keys(RVX).forEach(k=>{if(RVX[k].some(v=>String(v.id)===id)){const a=RVX[k].a;RVX[k]=o?RVX[k].map(v=>String(v.id)===id?o:v):RVX[k].filter(v=>String(v.id)!==id);RVX[k].a=a}});
const TL=p=>Promise.race([p,new Promise((_,j)=>setTimeout(()=>j({code:'timeout'}),15000))]);
window.loadMonth=async mk=>{const ym=mk.split('-').map(Number),a=new Date(ym[0],ym[1]-1,1).toISOString(),b=new Date(ym[0],ym[1],1).toISOString();RVX[mk]=vClean(await TL(fs.collection('visits').where('in','>=',a).where('in','<',b).get()));rebuildV()};
window.dropMonth=mk=>{if(RVX[mk]){delete RVX[mk];rebuildV()}};
/* 起動時に読む入退場は「昨日・今日・入場中」だけ(無料枠の節約)。それより前は、開いた日・開いた現場の分だけ読み、開いている間は人が直した内容も受け取り続ける。
   サーバーの返事が来るまでは確定した内容として見せない(端末に残っていた分だけでは、足りないことがあるため) */
const LVX=new Map();
const liveV=(k,q,on)=>{const h=LVX.get(k);if(h){LVX.delete(k);h.un();}
 const o={V:[],un:()=>{},on:on};LVX.set(k,o);let c=null,ok=0;const say=n=>{if(LVX.get(k)===o)on(n)};
 const T=setTimeout(()=>{if(!ok){if(c){o.V=c;rebuildV()}say(3)}},15000);
 o.un=q.onSnapshot({includeMetadataChanges:true},s=>{if(LVX.get(k)!==o)return;if(s.metadata.fromCache&&!ok){c=vClean(s);if(navigator.onLine===false){o.V=c;rebuildV();say(3)}return}
  const f=!ok;ok=1;clearTimeout(T);if(f||s.docChanges().length){o.V=vClean(s);rebuildV()}if(f)say(2)},e=>{clearTimeout(T);o.er=e;say(3)});
 while(LVX.size>6){const x=LVX.keys().next().value,z=LVX.get(x);LVX.delete(x);z.un();z.on(0);rebuildV()}};
window.loadDay=(d,on)=>{const a=new Date(d+'T00:00:00'),b=new Date(a.getFullYear(),a.getMonth(),a.getDate()+1);liveV('d'+d,fs.collection('visits').where('in','>=',a.toISOString()).where('in','<',b.toISOString()),on)};
window.loadPid=(id,on)=>liveV('p'+id,fs.collection('visits').where('pid','in',[id,String(id)]),on);
window.loadErr=k=>{const o=LVX.get(k);return o&&o.er||{code:'timeout'}};
/* その期間に入退場が1件でもあるか(1件だけ読む) */
window.anyV=async(a,b)=>!(await TL(fs.collection('visits').where('in','>=',a).where('in','<',b).limit(1).get({source:'server'}))).empty;
let MT=0;function merge(){clearTimeout(MT);MT=setTimeout(merge0,100)}
function merge0(){
 if(!RDY.p||!RDY.v1||!RDY.v2)return;window.LOADED=1;
 const old={},ov={},NV={},by={};let chg=FIRST,all=FIRST||PEND;FIRST=0;const CP=new Set(),hit=()=>{chg=1;all=1};
 S.forEach(p=>{old[p.id]=p;(p.visits||[]).forEach(v=>{ov[v.id]=v})});
 RV.forEach(v=>{const j=NV[v.id]=cj(v);if(K.v[v.id]!==j||!ov[v.id]){chg=1;CP.add(String(v.pid));if(ov[v.id])all=1;if(v.uid===window.MYUID)all=1}let o=ov[v.id];if(!o)o=JSON.parse(j);else if(K.v[v.id]!==j){const n=JSON.parse(j);for(const k in o)if(!(k in n))delete o[k];Object.assign(o,n)}(by[v.pid]=by[v.pid]||[]).push(o)});
 if(Object.keys(K.v).length!==RV.length&&Object.keys(K.v).some(i=>!(i in NV)))hit();
 const ids=Object.keys(RP);if(ids.length!==S.length)hit();
 /* 画面が持っている現場の入れ物は使い回す(入力中の報告が迷子にならないように) */
 const NS2=ids.map(id=>{const pid=RP[id].id;let o=old[pid];const m=(RF[id]&&Array.isArray(RF[id].money))?RF[id].money:[];
  if(!o||(K.p[id]!==RJ[id]&&!PTX[id])){chg=1;const n=JSON.parse(RJ[id]);if(!o||!lstSame(o,n))all=1;else CP.add('c'+id);if(o){for(const k in o)if(!(k in n)&&k!=='photos')delete o[k];Object.assign(o,n)}else o=n;K.p[id]=RJ[id]}
  o.photos=o.photos||OLDPH[pid]||[];o.money=m;o.visits=by[pid]||[];return o});
 Object.keys(K.p).forEach(id=>{if(!RP[id]){delete K.p[id];hit()}});
 K.v=NV;Object.keys(RF).forEach(id=>{K.f[id]=cj({id:RP[id]&&RP[id].id,money:RF[id].money||[]})});
 if(XWC){XWC=0;hit()}
 if(!chg)return;S=NS2;stNote();
 if(window.ISADM){const a=S.filter(p=>isArc(p)&&!p.arc);if(a.length){a.forEach(p=>{p.arc=1});save()}}
 /* 今の画面に出ていない現場の、チャット・報告などだけの変化なら描き直さない(データは入れ替え済み) */
 if(!all&&(st.pid?!CP.has('c'+st.pid)&&!CP.has(String(st.pid)):st.t==='list'||st.t==='add'?![...CP].some(x=>x[0]!=='c'):st.t==='xw'&&!CP.size))return;
 paint();
}
/* 一覧・カレンダーなどに出る項目が同じか(チャット・報告・資料・ゴミ箱は一覧に出ない) */
const lstSame=(a,b)=>['name','addr','status','start','end','doneAt','pic','cg','arc','cv','tasks','members','groups','loc'].every(k=>cj(a[k])===cj(b[k]));
/* 入力の途中では画面を描き直さない */
let PDN=0,PUP=0,PTM=0;addEventListener('pointerdown',()=>{PDN=Date.now()},true);['pointerup','pointercancel'].forEach(n=>addEventListener(n,()=>{PDN=0;PUP=Date.now()},true));
function paint(){if(uiBusy()){PEND=1;return}if((PDN&&Date.now()-PDN<3000)||Date.now()-PUP<350){PEND=1;clearTimeout(PTM);PTM=setTimeout(()=>{if(PEND)paint()},250);return}PEND=0;render()}
window.paintLater=paint;
document.addEventListener('focusout',()=>{if(PEND)setTimeout(()=>{if(PEND)paint()},400)});
let DEN=0;const den=e=>{window.LDSLOW=1;window.LDERR=e&&e.code==='permission-denied'?'この端末の登録を確かめています':'読み込みが途中で止まりました('+(e&&e.code||'不明')+')';if(!window.LOADED)setTimeout(paint,0);if(e&&e.code==='permission-denied'&&!DEN){DEN=1;if(window.onDenied)window.onDenied()}};
/* all=1 は利用を止められた端末。書きかけの案件(住所など)や写真の下書きも残さない */
window.wipeLocal=async all=>{if(all){['wk-unsent','wk-xwd','wk-apply','wk-oldph','wk-name','genba-me','genba-xw','wk-bklog','wk-bk','wk-awx','wk-ats','wk-fav','wk-fa','wk-fi'].forEach(k=>{try{localStorage.removeItem(k)}catch(e){}});try{indexedDB.deleteDatabase('wk-files')}catch(e){}}S=[];XW={};RP={};RJ={};RV=RV1=RV2=[];RVX={};LVX.forEach(o=>o.un());LVX.clear();K.p={};K.v={};K.f={};RDY.p=0;EV=[];['genba-v1','genba-ev','wk-ok','wk-drf','wk-fds','wk-flt','wk-addd','wk-io'].forEach(k=>{try{localStorage.removeItem(k)}catch(e){}});try{await fs.terminate();await fs.clearPersistence()}catch(e){}};
/* iPhoneのホーム画面アプリは、Googleの画面から結果が戻らない。Safariで本人がログインして作った1時間だけ有効なコードで引き継ぐ */
const GP=firebase.auth.GoogleAuthProvider,IOSA=navigator.standalone===true;
function lpop(id,h){const q=document.getElementById(id);if(q)q.remove();const o=document.createElement('div');o.id=id;o.className='msgb';o.style.cssText='position:fixed;inset:0;z-index:350;background:rgba(10,40,30,.88);display:flex;align-items:center;justify-content:center;padding:20px;overflow:auto';o.innerHTML='<div style="background:var(--bffffff,#fff);color:var(--t222222,#222);border-radius:16px;padding:20px;width:100%;max-width:350px;font-size:14px;line-height:1.7;max-height:88vh;overflow:auto">'+h+'</div>';document.body.appendChild(o);return o}
const LB='display:block;width:100%;border:0;border-radius:10px;padding:13px;margin-top:8px;font-size:15px;font-weight:700;text-align:center;text-decoration:none;box-sizing:border-box;',LG=LB+'background:var(--p-main,#2f8f6b);color:#fff',LW=LB+'background:var(--beceff0,#eceff0);color:var(--t17231e,#17231e)';
/* アプリ側: コードを貼り付ける。use(credential)でログインまたは本人確認 */
function askCode(title,use){
 const url=location.origin+location.pathname+'#code',o=lpop('lcd','<b style="font-size:17px">'+title+'</b><div style="margin-top:8px">iPhoneの決まりで、ホーム画面のアプリからは直接Googleログインができません。最初にSafariでコードを作ってください。<b>Safariのプライベートブラウズは切っておいてください。</b></div><div style="margin-top:12px"><b>1. Safariでコードを作る</b></div><a id="lcs" href="x-safari-'+url+'" style="'+LG+'">Safariを開く</a><button type="button" id="lcu" style="'+LW+'">開かないとき: URLをコピー</button><div style="margin-top:16px"><b>2. ここに戻って貼り付ける</b></div><div style="font-size:13px">下のボタンを押し、「ペースト」と出たら、それも押してください</div><input id="lci" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="ここを長押しして貼り付けてもOK" style="width:100%;box-sizing:border-box;font-size:16px;margin-top:6px;-webkit-text-security:disc"><button type="button" id="lcp" style="'+LG+'">貼り付けて進む</button><div id="lce" role="status" style="color:var(--tb45309,#b45309);font-size:13px;min-height:20px;margin-top:6px"></div><button type="button" id="lcx" style="'+LW+'">閉じる</button>'),E=i=>o.querySelector(i),say=t=>{E('#lce').textContent=t};
 E('#lcx').onclick=()=>o.remove();
 E('#lcu').onclick=async()=>{try{await navigator.clipboard.writeText(url);say('コピーしました。Safariの上の欄に貼り付けて開いてください')}catch(e){say(url)}};
 const RX=/^TANE-([ia])\.([\w.\-]{20,6000})$/,cl=v=>String(v||'').replace(/\s+/g,'');
 let bz=0;const go=async v=>{const m=RX.exec(v);if(!m||bz)return;bz=1;say('確認しています…');
  try{await use(m[1]==='i'?GP.credential(m[2]):GP.credential(null,m[2]));try{await navigator.clipboard.writeText('')}catch(e){}o.remove()}
  catch(e){bz=0;E('#lci').value='';const c=e&&e.code||'';say(c==='not-admin'?'「'+(e.mail||'このアカウント')+'」は管理者ではありません。Safariで管理者のアカウントを選んで、コードを作り直してください':/network/.test(c)?'通信できませんでした。もう一度お試しください':/mismatch/.test(c)?'管理者と違うGoogleアカウントです':'このコードは使えません。1時間で切れるので、Safariで作り直してください('+c+')')}};
 /* 貼り付けただけでも進む */
 E('#lci').oninput=()=>go(cl(E('#lci').value));
 E('#lcp').onclick=async()=>{if(bz)return;let v=cl(E('#lci').value);
  if(!v){try{v=cl(await navigator.clipboard.readText())}catch(e){say('自動で貼り付けできませんでした。上の欄を長押しして「ペースト」を押してください');E('#lci').focus();return}
   if(!v){say('コピーされたものがありません。先にSafariで「コードをコピー」を押してください');return}}
  if(!RX.test(v)){E('#lci').value='';say('コピーされているのはTANEのコードではありません。Safariで「コードをコピー」を押してから、もう一度お試しください');return}
  E('#lci').value=v;go(v)};
}
window.askCode=askCode;window.admMail=()=>myMail();window.IOSA=IOSA;
/* Safari側: #code で開いた時だけ、コードを作る画面を出す */
function codePage(){
 const o=lpop('lcg','<b style="font-size:17px">📱 アプリ用のコードを作る</b><div style="margin-top:8px">管理者のGoogleアカウントでログインすると、ホーム画面のTANEに入るためのコードが出ます。</div><button type="button" id="lgb" style="'+LG+'">Googleでログイン</button><div id="lge" role="status" style="color:var(--tb45309,#b45309);font-size:14px;line-height:1.7;min-height:20px;margin-top:8px"></div><button type="button" id="lgu" style="'+LW+';display:none">URLをコピー</button><button type="button" id="lgx" style="'+LW+'">閉じる</button>'),E=i=>o.querySelector(i),say=t=>{E('#lge').textContent=t};
 E('#lgx').onclick=()=>{location.replace(location.pathname)};
 const url=location.origin+location.pathname+'#code';let stop=()=>{},N=0;
 E('#lgu').onclick=async()=>{try{await navigator.clipboard.writeText(url);E('#lgu').textContent='✓ コピーしました'}catch(e){say(url)}};
 /* ログインの返事は、部品が端末に保存し終わる前でも、届いた時点でコードにする(iPhoneでは、Googleの画面から戻った後に保存が止まることがある)。
    sg は、どこまで進んだか。届かない時の案内に番号で出す */
 let sg=0,hp=null;const show=(k,m)=>{N++;stop();if(hp)hp.remove();E('#lgu').style.display='none';
  const b=E('#lgb'),h=hp=document.createElement('div');b.textContent='コードをコピー';say((m?'「'+m+'」で':'')+'ログインできました。上の手順で進めてください。');
  h.innerHTML='1.「コードをコピー」を押す<br>2. ホーム画面のTANEに戻る(最初の画面なら「管理者はこちら」を押す)<br>3.「貼り付けて進む」を押す<div style="color:var(--tdd3333,#d33);font-weight:700;margin-top:8px">このコードは、ほかの人に絶対に送らないでください。管理者として入れてしまいます(1時間で切れます)。</div>';o.firstChild.insertBefore(h,b);
  b.onclick=async()=>{try{await navigator.clipboard.writeText(k);b.textContent='✓ コピーしました';say('ホーム画面のTANEに戻って「貼り付けて進む」を押してください')}catch(e){say('コピーできませんでした。もう一度押してください')}}};
 const F=window.fetch;window.fetch=function(u,x){const p=F.call(window,u,x);if(/^https:\/\/identitytoolkit\.googleapis\.com\/v1\/accounts:signInWithIdp/.test(String(u&&u.url||u))){sg=2;p.then(r=>r.clone().json()).then(j=>{sg=3;if(j&&j.oauthIdToken)show('TANE-i.'+j.oauthIdToken,j.email);else if(j&&j.oauthAccessToken)show('TANE-a.'+j.oauthAccessToken,j.email)}).catch(()=>{sg=4})}return p};
 const login=()=>{const my=++N;stop();sg=1;say('Googleの画面でアカウントを選んでください…');E('#lgu').style.display='none';
  stop=gWatch(()=>say('ログインの結果を待っています…'),()=>{E('#lge').innerHTML=PVH+'<div style="font-size:12px;margin-top:6px">(状態 '+sg+')</div>';E('#lgu').style.display='block';E('#lgb').textContent='もう一度ログイン'});
  gPop().then(r=>{const c=r&&r.credential||{},k=c.idToken?'TANE-i.'+c.idToken:c.accessToken?'TANE-a.'+c.accessToken:'';
   if(!hp){if(!k){stop();say('コードを作れませんでした。もう一度お試しください');return}show(k,myMail())}
   /* 管理者かどうかは裏で確かめ、違ったら引っこめる */
   isAdmNow().then(v=>{if(v!==false)return;if(hp)hp.remove();hp=null;const b=E('#lgb');b.textContent='別のアカウントでログイン';b.onclick=login;say('「'+(myMail()||'このアカウント')+'」は管理者ではありません。管理者のGoogleアカウントを選び直してください')})})
  .catch(e=>{if(my!==N)return;stop();const c=e&&e.code||'';say(/popup-closed|cancelled/.test(c)?'Googleの画面が閉じました。もう一度押してください':/popup-blocked/.test(c)?'1回目はGoogleの画面が止められました。もう一度押すと開きます':/not-supported|web-storage/.test(c)?'この開き方ではログインできません。Safariのプライベートブラウズを切って、開き直してください':/network/.test(c)?'通信できませんでした。もう一度押してください':'ログインできませんでした('+c+')')})};
 E('#lgb').onclick=login;
}
if(location.hash==='#code'&&!IOSA)codePage();window.addEventListener('hashchange',()=>{if(location.hash==='#code'&&!IOSA)codePage()});
/* 管理者ログインの画面。うまくいかない時は、理由と次の手順を消えずに見せる */
const gProv=()=>{const p=new GP();try{p.setCustomParameters({prompt:'select_account'})}catch(e){}return p};
/* iPhoneでは、アカウントを選んでいる途中でもGoogleの画面が「閉じた」と見えることがある。部品はそこから8秒であきらめ、後から届いた結果を捨てる。
   そこで「閉じた」とは伝えず、結果が届くまで待つ。本当に閉じた時は gWatch が案内を出し、押し直せる */
const gPop=()=>{const W=window.open,rs=()=>{if(window.open===X)window.open=W},X=(...a)=>{rs();const w=W.apply(window,a);return w?{closed:false,close(){try{w.close()}catch(e){}},focus(){try{w.focus()}catch(e){}}}:w};window.open=X;return au.signInWithPopup(gProv()).finally(rs)};
/* 入ったアカウントが管理者かどうか、開き直す前に確かめる。通信できない時は null */
const isAdmNow=async()=>{try{await Promise.race([fs.collection('projects').limit(1).get({source:'server'}),new Promise((_,j)=>setTimeout(()=>j({code:'timeout'}),10000))]);return true}catch(e){return e&&e.code==='permission-denied'?false:null}};
/* Googleの画面から戻ったのに結果が来ないとき、待たせっぱなしにしない。戻ってから数えて案内を出す */
function gWatch(wait,lost){let on=1,t1=0,t2=0;const back=()=>{if(!on||document.visibilityState!=='visible')return;clearTimeout(t1);clearTimeout(t2);t1=setTimeout(()=>on&&wait(),1500);t2=setTimeout(()=>on&&lost(),12000)};document.addEventListener('visibilitychange',back);addEventListener('focus',back);const t3=setTimeout(()=>on&&document.visibilityState==='visible'&&lost(),45000);
 return()=>{on=0;[t1,t2,t3].forEach(clearTimeout);document.removeEventListener('visibilitychange',back);removeEventListener('focus',back)}}
const PVH='ログインの結果が、まだ届いていません。<b>「もう一度ログイン」を押してください。</b><br>何度も同じになるときは、プライベートブラウズをやめてください。<b>Safariがプライベートブラウズ(アドレス欄が黒い)のときに起きやすいです。</b><br>1. 右下の□が重なったボタンを押す<br>2.「プライベート」から普通のタブに切り替える<br>3. 下のURLをコピーして、普通のタブで開く';
const myMail=()=>(au.currentUser&&au.currentUser.email)||'';
window.admLogin=()=>{
 const UA=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(UA),SF=ios?'Safari':'Chrome',url=location.origin+location.pathname;
 if(IOSA){askCode('管理者ログイン',async c=>{await au.signInWithCredential(c);if(await isAdmNow()===false){const m=myMail();await au.signOut();await au.signInAnonymously().catch(()=>{});throw{code:'not-admin',mail:m}}location.reload()});return}
 const inapp=/ Line\/|FBAN|FBAV|Instagram|; wv\)/i.test(UA);
 const o=lpop('lad','<b style="font-size:17px">管理者ログイン</b><div style="margin-top:8px">'+(inapp?'ほかのアプリの中で開いているため、ここではGoogleログインができません。<b>'+SF+'で開き直してください。</b>':'管理者のGoogleアカウントを選んでください。')+'</div>'+(inapp?'':'<button type="button" id="lab" style="'+LG+'">Googleでログイン</button>')+'<div id="las" role="status" style="font-size:14px;line-height:1.7;margin-top:10px"></div><details id="lah" style="margin-top:8px"'+(inapp?' open':'')+'><summary style="font-size:13px;color:var(--t1d6b53,#1d6b53);padding:8px 0">うまくいかないとき</summary><div style="font-size:13px;line-height:1.8">1. もう一度「Googleでログイン」を押す<br>2. '+SF+'のプライベートブラウズは切る<br>3. ほかのアプリの中で開いているときは、下のURLをコピーして'+SF+'で開く</div><button type="button" id="lau" style="'+LW+'">URLをコピー</button></details><button type="button" id="lax" style="'+LW+'">閉じる</button>'),E=i=>o.querySelector(i),B=E('#lab');
 const say=(t,bad)=>{const e=E('#las');e.style.color=bad?'#b45309':'#17231e';e.textContent=t},help=()=>{E('#lah').open=true};
 let bz=0,tm=0,sw=0;E('#lax').onclick=async()=>{clearTimeout(tm);if(sw){try{await au.signOut()}catch(e){}location.reload();return}o.remove()};
 E('#lau').onclick=async()=>{try{await navigator.clipboard.writeText(url);say('コピーしました。'+SF+'の上の欄に貼り付けて開いてください')}catch(e){say(url)}};
 if(!B)return;
 let N=0;B.onclick=()=>{if(bz)return;const my=++N;bz=1;B.style.opacity=.6;say('Googleの画面でアカウントを選んでください…');clearTimeout(tm);
  const end=gWatch(()=>say('ログインの結果を待っています…'),()=>{bz=0;B.style.opacity=1;B.textContent='もう一度ログイン';E('#las').style.color='#b45309';E('#las').innerHTML=PVH;help()});
  const fin=()=>{end();bz=0;B.style.opacity=1};
  gPop().then(async()=>{end();say('ログインできました。管理者か確かめています…');const k=await isAdmNow();
   if(k===false){fin();sw=1;B.textContent='別のアカウントでログイン';say('「'+(myMail()||'このアカウント')+'」は管理者ではありません。管理者のGoogleアカウントを選び直してください。',1);return}
   say('開いています…');location.reload()}).catch(e=>{if(my!==N)return;fin();const c=e&&e.code||'';
   if(/popup-blocked/.test(c)){B.textContent='もう一度押して開く';say('1回目はGoogleの画面が止められました。もう一度押すと開きます。',1);return}
   say(/popup-closed|cancelled/.test(c)?'アカウントを選ぶ前に、Googleの画面が閉じました。もう一度押してください。':/network|timeout/.test(c)?'通信できませんでした。電波のよい所で、もう一度押してください。':/not-supported|web-storage/.test(c)?'この開き方ではログインできません。プライベートブラウズを切って、開き直してください。':'ログインできませんでした。この画面のスクショを送ってください('+(c||'不明')+')',1);if(!/popup-closed|cancelled/.test(c))help()})}};
window.admLogout=async()=>{window.LEAVE=1;try{await Promise.race([fs.waitForPendingWrites(),new Promise(r=>setTimeout(r,4000))])}catch(e){}try{await fs.terminate();await fs.clearPersistence()}catch(e){}await au.signOut();location.reload()};
ready.then(x=>{
 const adm=!!x&&!x.isAnonymous;window.ISADM=adm;window.MYUID=x&&x.uid;if(adm)document.body.classList.remove('na');
 fs.collection('projects').onSnapshot(s=>{s.docChanges().forEach(c=>{const id=c.doc.id;if(c.type==='removed'){delete RP[id];delete RJ[id];xwSet(id,null);return}const raw=c.doc.data(),q=okId(id)&&cleanP(raw,id);if(q){xwSet(id,raw.ex);RP[id]=q;RJ[id]=cj(q)}});RDY.p=1;merge()},den);
 const cd=new Date(),cy=new Date(cd.getFullYear(),cd.getMonth(),cd.getDate()-1),cutV=cy.toISOString();window.VCUT=ld(cy);
 fs.collection('visits').where('in','>=',cutV).onSnapshot(s=>{RV1=vClean(s);RDY.v1=1;rebuildV()},den);
 fs.collection('visits').where('out','==',null).onSnapshot(s=>{RV2=vClean(s);RDY.v2=1;rebuildV()},den);
 if(adm){
  fs.collection('finance').onSnapshot(s=>{RF={};s.docs.forEach(d=>RF[d.id]=d.data());RDY.f=1;merge()},()=>{});
  fs.collection('staff').onSnapshot(s=>{window.STF=s.docs.map(d=>{const v=d.data();return{id:d.id,n:sx(v.n,30),t:sx(v.t,30),ok:v.ok===true,of:v.of===true}}).sort((a,b)=>a.ok-b.ok||(a.t<b.t?1:-1));window.STFERR=0;if((st.t==='list'||st.t==='adm'||st.t==='cal')&&!st.pid)paint()},()=>{window.STFERR=1;if((st.t==='list'||st.t==='adm')&&!st.pid)paint()});
  mapInit();
  /* 退場し忘れで残った古い位置データを消す */
  setTimeout(()=>fs.collection('locs').get().then(q=>q.docs.forEach(d=>{if(!(Date.now()-new Date(d.data().t)<864e5))d.ref.delete().catch(()=>{})})).catch(()=>{}),8000);
 }
 if((st.t==='list'||st.t==='adm')&&!st.pid)paint();
});
/* 報告・チャットを足しただけなら、足した分だけ送る(ほかの人が同時に書いた分を消さない) */
const LISTK=['hs','chat','reports','tr','tasks','members','groups','docs'];
/* 直す・消すときは、サーバーの最新を読んで、その1件だけを差し替える。相手が先に変えていたら保存しない */
const oneByOne=(sv,b,n)=>{const J=sv.map(x=>cj(x)),bj=b.map(x=>cj(x)),nj=n.map(x=>cj(x)),rem=bj.slice(),add=[];nj.forEach((j,i)=>{const h=rem.indexOf(j);if(h>=0)rem.splice(h,1);else add.push(n[i])});const out=sv.slice();
 rem.forEach(j=>{const i=J.indexOf(j);if(i<0)throw{code:'conflict'};if(add.length){const x=add.shift();out[i]=x;J[i]=cj(x)}else{out.splice(i,1);J.splice(i,1)}});return out.concat(add)};
const PTX={},PQ={};
function sendP(id,c,o,r){
 const n=cleanP(JSON.parse(c),id)||JSON.parse(c),b=cleanP(JSON.parse(o),id)||JSON.parse(o),ch=[...new Set(Object.keys(n).concat(Object.keys(b)))].filter(k=>cj(n[k])!==cj(b[k]));if(!ch.length)return Promise.resolve(true);
 const plain=()=>{const u={};ch.forEach(k=>{u[k]=k in n?addOnly(k,n[k],b[k]||[])||n[k]:DEL()});return r.update(u).then(()=>true)},er=e=>{window.syncErr&&syncErr(e);setTimeout(merge,300);return false};
 const CK=['name','addr','status','start','end','pic','cg'],hard=ch.some(k=>CK.includes(k)||LISTK.includes(k)&&Array.isArray(n[k])&&!addOnly(k,n[k],b[k]||[]));
 if(!hard||navigator.onLine===false)return plain().catch(er);
 PTX[id]=(PTX[id]||0)+1;const fin=()=>{if(!--PTX[id])delete PTX[id]};
 return PQ[id]=(PQ[id]||Promise.resolve()).then(async()=>{const rj=RJ[id];let out=null;
  try{await Promise.race([fs.runTransaction(async t=>{const d=await t.get(r);if(!d.exists)throw{code:'conflict'};const v=cleanP(d.data(),id)||{},u={};ch.forEach(k=>{if(CK.includes(k)&&(v[k]||'')!==(b[k]||'')&&(v[k]||'')!==(n[k]||''))throw{code:'conflict'}});out=Object.assign({},v);ch.forEach(k=>{if(!(k in n)){u[k]=DEL();delete out[k]}else out[k]=u[k]=LISTK.includes(k)&&Array.isArray(n[k])?oneByOne(v[k]||[],b[k]||[],n[k]):n[k]});t.update(r,u)}),new Promise((_,j)=>setTimeout(()=>j({code:'unavailable'}),12000))]);
   if(RJ[id]===rj&&RP[id]){const q=cleanP(out,id);if(q){RP[id]=q;RJ[id]=cj(q)}}fin();merge();return true}
  catch(e){fin();const k=e&&e.code||'';if(/unavailable|deadline|network|offline/.test(k+(e&&e.message||''))){return plain().catch(er)}
   if(k==='conflict'){msg('ほかの人が先に変更していたため、保存していません。最新の内容を出しました。もう一度お試しください',6000)}else er(e);merge();return false}})}
const addOnly=(k,A,B)=>{if(!LISTK.includes(k)||!Array.isArray(A)||!Array.isArray(B)||A.length<=B.length)return null;const a=A.map(x=>cj(x)),b=B.map(x=>cj(x));if(!b.every(j=>a.includes(j)))return null;const add=A.filter((x,i)=>!b.includes(a[i]));return add.length===A.length-B.length?firebase.firestore.FieldValue.arrayUnion(...add):null};
window.sync=function(){
 if(!meOK()){pend(Promise.resolve(false));return}
 if(!RDY.p||!RDY.v1||!RDY.v2){/* サーバーの内容を受け取る前は、古い内容で上書きしない。「できました」も出さない */pend(Promise.resolve(false));msg('まだ読み込み中のため、保存できていません。一覧が出てから、もう一度お試しください',6000);return}
 const er=e=>{window.syncErr&&syncErr(e)};S.forEach(p=>{if(!p.visits)p.visits=[]});const wp={},wv={},wf={};
 S.forEach(p=>{const q=Object.assign({},p);delete q.photos;delete q.visits;delete q.money;wp[p.id]=q;(p.visits||[]).forEach(v=>{wv[v.id]=Object.assign({},v,{pid:p.id})});if((p.money||[]).length||K.f[p.id])wf[p.id]={id:p.id,money:p.money||[]}});
 const run=(col,want,k)=>{
  for(const id in want){const c=cj(want[id]),o=K[k][id];if(o===c)continue;K[k][id]=c;const n=JSON.parse(c),r=fs.collection(col).doc(String(id));
   if(k==='v')rvx(id,n);
   if(k==='p'&&o)pend(sendP(id,c,o,r));/* 変えた項目だけ送る */
   else pend(r.set(n).then(()=>true).catch(e=>{er(e);/* 送れなかった入場・退場などは、画面も元に戻す */setTimeout(merge,300);return false}))}
  if(!window.ISADM)return;
  for(const id in K[k])if(!(id in want)){delete K[k][id];if(k==='v')rvx(id,null);fs.collection(col).doc(String(id)).delete().catch(er)}};
 run('projects',wp,'p');run('visits',wv,'v');if(window.ISADM&&RDY.f)run('finance',wf,'f');
};
})()}
