try{document.documentElement.classList.toggle('dk',localStorage.getItem('wk-dk')==='1')}catch(e){}
try{const c=localStorage.getItem('wk-cl');if(/^[abcd]$/.test(c||''))document.documentElement.dataset.cl=c}catch(e){}
const KEY="genba-v1";
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const D=n=>new Date(Date.now()+n*864e5-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const seed=()=>[
{id:1,name:"サンプルA邸新築工事",addr:"大分県〇〇市1-2-3",status:"進行中",start:D(-100),end:D(1),
tasks:[{n:"基礎工事",s:D(-95),e:D(-80),done:1},{n:"上棟",s:D(-70),e:D(-65),done:1},{n:"電気設備器具取付工事",s:D(-12),e:D(-3),done:1},{n:"美装工事",s:D(-4),e:D(-1),done:0},{n:"完工確認",s:D(1),e:D(1),done:0},{n:"引渡し",s:D(6),e:D(6),done:0}],
docs:[{f:"01_決定図",c:1},{f:"02_確認申請図面",c:1},{f:"03_施工図",c:16},{f:"04_承認図・プランボード",c:6},{f:"05_その他",c:1},{f:"未分類",c:11}],
reports:[{d:D(-1),t:"美装工事 開始。養生確認済み。"}]},
{id:2,name:"サンプルB邸新築工事",addr:"大分県〇〇郡2-5",status:"着工前",start:D(10),end:D(150),tasks:[{n:"地鎮祭",s:D(10),e:D(10),done:0},{n:"基礎工事",s:D(14),e:D(30),done:0}],docs:[{f:"01_決定図",c:0}],reports:[]},
{id:3,name:"サンプルC会 総会会場",addr:"大分市△△9-20",status:"契約前",start:D(30),end:D(60),tasks:[],docs:[],reports:[]}];
let S;try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
const CLOUD=!!(window.FBCONFIG&&window.FBCONFIG.apiKey&&window.firebase);
const LOADNG=!CLOUD&&(!!(window.FBCONFIG&&window.FBCONFIG.apiKey)||/\.github\.io$/.test(location.hostname));
if(LOADNG){const w=document.createElement('div');w.id='gate';w.style.cssText='position:fixed;inset:0;z-index:300;background:#F3F6F4;color:#222;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:24px;text-align:center;font-size:16px';w.innerHTML='<div>通信できず、アプリを読み込めませんでした。<br>電波のよい所で、もう一度お試しください。</div><button type="button" style="border:0;border-radius:10px;padding:14px 28px;font-size:16px;background:#2f8f6b;color:#fff">もう一度読み込む</button>';w.querySelector('button').onclick=()=>location.reload();document.body.appendChild(w)}
if((CLOUD||LOADNG)&&window.top!==window.self){document.documentElement.innerHTML='<body style="font:16px sans-serif;padding:24px">安全のため、ほかのページの中では開けません。<br><a target="_blank" rel="noopener noreferrer" href="'+location.origin+location.pathname+'">TANEを開く</a></body>';throw new Error('framed')}
if(CLOUD||LOADNG){let k='';try{k=localStorage.getItem('wk-ok')||''}catch(e){}if(k!=='1'||LOADNG)document.documentElement.classList.add('pre')}
/* 公開版では、現場や勤怠の写しを端末に二重に残さない(昔この端末だけに入れた写真は別に取っておく) */
let OLDPH={};
if(CLOUD){try{OLDPH=JSON.parse(localStorage.getItem('wk-oldph')||'{}')||{}}catch(e){}
 if(Array.isArray(S)){let n=0;S.forEach(p=>{if(p&&p.photos&&p.photos.length&&!OLDPH[p.id]){OLDPH[p.id]=p.photos;n++}});try{if(n){localStorage.removeItem(KEY);try{localStorage.setItem('wk-oldph',JSON.stringify(OLDPH))}catch(e){localStorage.setItem(KEY,JSON.stringify(S));throw e}}localStorage.removeItem(KEY)}catch(e){}}
 try{localStorage.removeItem('genba-ev')}catch(e){}S=[]}
if(!Array.isArray(S)||!S.length)S=CLOUD||LOADNG?[]:seed();
const save=()=>{stDone();if(CLOUD){oldPh();if(window.sync)window.sync();return}try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const oldPh=()=>{let c=0;S.forEach(p=>{const n=(p.photos||[]).length,o=(OLDPH[p.id]||[]).length;if(n||o){if(n)OLDPH[p.id]=p.photos;else delete OLDPH[p.id];c=1}});if(c)try{localStorage.setItem('wk-oldph',JSON.stringify(OLDPH))}catch(e){}};
const $=s=>document.querySelector(s);
/* 送信中のもの。サーバーの返事が来てから「できました」を出す */
let SVP=[];const pend=p=>{SVP.push({t:Date.now(),p:p});return p};
function afterSave(show){const now=Date.now(),L=SVP.filter(x=>now-x.t<1500).map(x=>x.p);SVP=[];if(!L.length){show();return}
 if(navigator.onLine===false){msg('電波がないため、この端末に残しました。つながると自動で送ります',4500);return}
 let w=null,end=0;const rm=()=>{end=1;clearTimeout(a);clearTimeout(z);if(w)w.remove()},a=setTimeout(()=>{w=msg('保存しています…',2e4)},500),z=setTimeout(()=>{if(end)return;rm();msg('電波が弱く、まだ送れていません。つながると自動で送ります',5000)},15000);
 Promise.all(L).then(r=>{if(end)return;rm();if(r.every(x=>x!==false))show()})}
const msgS=(t,ms)=>afterSave(()=>msg(t,ms));
const esc=s=>String(s==null?'':s).replace(/[&<>"'`]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;","`":"&#96;"}[c]));
/* ---- 受け取ったデータの検査(おかしな値は画面に出す前に落とす) ---- */
const sx=(v,n)=>v==null||typeof v==='object'?'':String(v).slice(0,n);
const dx=v=>/^\d{4}-\d{2}-\d{2}$/.test(v||'')?String(v):'';
const tx=v=>/^\d{2}:\d{2}$/.test(v||'')?String(v):'';
const ix=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/.test(v)&&!isNaN(new Date(v))?v:null;
const lx=v=>v&&typeof v==='object'&&isFinite(v.la)&&isFinite(v.lo)&&v.la!==null&&v.lo!==null?{la:+v.la,lo:+v.lo}:null;
const ax=(v,f)=>Array.isArray(v)?v.filter(x=>x&&typeof x==='object'&&!Array.isArray(x)).map(x=>Object.assign({},x,f(x))):[];
/* ---- 追加工事・材料 ----
   1件 = {k:区分,n:名前,pl:施工場所,d:発生日,m:備考,w:{番号:{d:作業日,n:担当,t:分}},mt:[材料],pc:{写真:コメント},ws:前の作業状況(画面では使わない),st:事務処理状況} */
const XK=['追加工事','追加材料','追加作業','その他'],XU=['m','個','本','台','箇所','式','枚','セット'],XS=['未確認','確認済み'];
/* 区分ごとに出す欄: 1=出す 2=押したら出す 0=出さない */
const XSEC={'追加工事':{w:1,m:2},'追加材料':{w:0,m:1},'追加作業':{w:1,m:2},'その他':{w:2,m:2}};
let XW={},XWC=0;
const cleanX=(v,id)=>{if(!/^x[a-z0-9]{6,30}$/.test(id)||!v||typeof v!=='object')return null;
 let k,n,mt,m=sx(v.m,2000);const cm=l=>({n:sx(l.n,100),md:sx(l.md,60),q:sx(l.q,12),u:sx(l.u,12)}),arr=a=>(Array.isArray(a)?a:[]).slice(0,50).filter(l=>l&&typeof l==='object');
 if(v.v===2){k=XK.includes(v.k)?v.k:'その他';n=sx(v.n,120);mt=arr(v.mt).map(cm).filter(l=>l.n)}
 else{/* 前の形で登録したものは、内容を落とさずに読み替える */const L=arr(v.ls).filter(l=>l.n),a=L.filter(l=>l.k!=='追加材料');mt=L.filter(l=>l.k==='追加材料').map(cm);k=a.length?(XK.includes(a[0].k)?a[0].k:'その他'):'追加材料';n=sx(a.map(l=>sx(l.n,100)+(l.q?' '+sx(l.q,12)+sx(l.u,10):'')).join('、'),120);if(v.rq)m=(m?m+'\n':'')+'(依頼・指示: '+sx(v.rq,60)+')'}
 if(!n&&!mt.length)return null;const w={},pc={};
 if(v.w&&typeof v.w==='object')Object.keys(v.w).slice(0,400).forEach(i=>{const r=v.w[i];if(/^w[a-z0-9]{6,30}$/.test(i)&&r&&dx(r.d)&&r.n)w[i]={d:dx(r.d),n:sx(r.n,60),t:Math.max(0,Math.min(1440,Math.round(+r.t)||0))}});
 if(v.pc&&typeof v.pc==='object')Object.keys(v.pc).slice(0,200).forEach(i=>{if(okId(i)&&v.pc[i])pc[i]=sx(v.pc[i],200)});
 return{id:id,v:v.v===2?2:1,k:k,n:n,pl:sx(v.pl,100),d:dx(v.d),m:m,w:w,mt:mt,pc:pc,ws:[0,1,2].includes(v.ws)?v.ws:0,by:sx(v.by,60),at:ix(v.at)||'',st:[1,2,3].includes(v.st)?1:0/* 前の「請求処理済み・対象外」は確認済みとして読む */,cb:sx(v.cb,60),ca:ix(v.ca)||'',db:sx(v.db,60),da:ix(v.da)||'',re:v.re?1:0,ph:v.ph?1:0,rv:sx(v.rv,30),av:sx(v.av,30),del:v.del?1:0,delBy:sx(v.delBy,60),delAt:ix(v.delAt)||''}};
/* 作業の集計。勤怠とは別に持ち、勤怠の時間には足さない */
const xwRs=x=>Object.keys(x.w).map(i=>Object.assign({i:i},x.w[i])).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:a.i<b.i?-1:1),xwMin=x=>xwRs(x).reduce((s,r)=>s+r.t,0),xwWho=x=>[...new Set(xwRs(x).map(r=>r.n))];
const fmtT=m=>m?[Math.floor(m/60)?Math.floor(m/60)+'時間':'',m%60?m%60+'分':''].join(''):'0分';
const xwSet=(pid,ex)=>{const o={};if(ex&&typeof ex==='object')Object.keys(ex).forEach(i=>{const x=cleanX(ex[i],i);if(x)o[i]=x});const j=JSON.stringify(o);if(j===JSON.stringify(XW[pid]||{}))return;if(j==='{}')delete XW[pid];else XW[pid]=o;XWC=1};
const xwA=p=>Object.values(XW[p.id]||{}),xwL=p=>xwA(p).filter(x=>!x.del).sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:a.at<b.at?1:-1),xwN=p=>xwA(p).filter(x=>!x.del&&!x.st).length;
/* 確認状況を変えられるのは、管理者と、管理者が「事務員」にした人 */
const canCk=()=>ADM()||!!window.OFC;
/* 自分の権限の印。サーバーから届くまでは出さない */
const roleN=()=>ADM()?'管理者':window.OFK?(window.OFC?'事務員':'一般'):'',roleB=()=>{const n=roleN();return n?`<b class='rol r${n==='管理者'?2:n==='事務員'?1:0}'>${n}</b>`:''};
/* ゴミ箱の中身 */
const TRK={chat:'メッセージ',task:'工程',rep:'報告',mem:'メンバー',grp:'グループ',file:'写真・資料',dir:'フォルダ'};
const cleanT=t=>{const v=t.v&&typeof t.v==='object'?t.v:{},k=TRK[t.k]?t.k:'',C={task:()=>({n:sx(v.n,200),s:dx(v.s),e:dx(v.e),st:tx(v.st),et:tx(v.et),done:v.done?1:0,col:sx(v.col,20)}),rep:()=>Object.assign({d:dx(v.d),t:sx(v.t,5000)},v.at?{at:sx(v.at,30)}:{},v.by?{by:sx(v.by,60)}:{}),mem:()=>Object.assign({n:sx(v.n,60),r:sx(v.r,60),t:sx(v.t,30)},v.g?{g:sx(v.g,60)}:{}),grp:()=>({name:sx(v.name,60),leader:sx(v.leader,60),work:sx(v.work,200),...(Array.isArray(v.ms)&&v.ms.length?{ms:v.ms.slice(0,200).map(n=>sx(n,60)).filter(Boolean)}:{})}),file:()=>({id:okId(v.id)?String(v.id):'',name:sx(v.name,200),kind:sx(v.kind,10),cat:sx(v.cat,60)}),dir:()=>({f:sx(v.f,60)}),chat:()=>Object.assign({w:sx(v.w,60),t:sx(v.t,3000),d:dx(v.d)},ix(v.at)?{at:v.at}:{},v.ed?{ed:1}:{})};return{id:sx(t.id,40),k:k,by:sx(t.by,60),at:ix(t.at)||'',v:k?C[k]():{}}};
/* チャットは送った順に並べる。ゴミ箱から戻しても元の場所に入る */
const chS=(a,b)=>a.d<b.d?-1:a.d>b.d?1:sx(a.at,30)<sx(b.at,30)?-1:sx(a.at,30)>sx(b.at,30)?1:0;
/* 直せるのは送った本人だけ。消したメッセージがゴミ箱で見えるのも、本人と管理者だけ */
const chMe=c=>!CLOUD||(!!c.w&&c.w===me0()),trV=p=>(p.tr||[]).filter(t=>t.k!=='chat'||ADM()||chMe(t.v));
const TRF=p=>{const o=new Set();if(!p)return o;(p.tr||[]).forEach(t=>{if(t.k==='file'){o.add(t.v.id);if(t.v.kind==='doc')o.add('c:'+t.v.cat)}});xwA(p).forEach(x=>{if(x.del)o.add('x:'+x.id)});return o};
/* 写真の説明: 現場の中に「pn_写真の番号」= {c:コメント,t:[タグ]} で持つ。1枚ごとに別の項目なので、同時に書いても消し合わない */
const PTG=['施工前','施工中','施工後','配線','器具','材料','不具合','その他'];
const pnC=v=>{const c=sx(v&&v.c,200).trim(),t=(v&&Array.isArray(v.t)?v.t:[]).filter(x=>PTG.includes(x));return c||t.length?{c:c,t:PTG.filter(x=>t.includes(x))}:null},pnG=(p,id)=>pnC(p&&p['pn_'+id])||{c:'',t:[]};
const cleanD=(o,q)=>Object.keys(o).forEach(k=>{if(!k.startsWith('dr_'))return;const v=q[k],a=v&&ix(v.at);if(DRK.test(k)&&a&&v.n){const w=o[k]={n:sx(v.n,60),at:a},c=v.cn&&ix(v.ca),e=v.en&&ix(v.ea);if(c){w.cn=sx(v.cn,60);w.ca=c}if(e){w.en=sx(v.en,60);w.ea=e}}else delete o[k]});
function cleanP(q,id){
 if(!q||typeof q!=='object'||!okId(q.id)||String(q.id)!==String(id))return null;const o=Object.assign({},q);
 if(o.id!=='etc0'){o.id=+o.id;if(!isFinite(o.id))return null}
 o.name=sx(q.name,200);o.addr=sx(q.addr,200);o.status=sx(q.status,20);o.start=dx(q.start);o.end=dx(q.end);
 if('doneAt' in o&&!dx(o.doneAt))delete o.doneAt;if('arc' in o){if(o.arc)o.arc=1;else delete o.arc}
 o.tasks=ax(q.tasks,t=>({n:sx(t.n,200),s:dx(t.s),e:dx(t.e),st:tx(t.st),et:tx(t.et),done:t.done?1:0,col:sx(t.col,20)}));
 o.docs=ax(q.docs,t=>({f:sx(t.f,60),c:+t.c||0}));o.reports=ax(q.reports,t=>Object.assign({d:dx(t.d),t:sx(t.t,5000)},'by' in t?{by:sx(t.by,60)}:{})).sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:sx(a.at,30)<sx(b.at,30)?1:sx(a.at,30)>sx(b.at,30)?-1:0);
 o.members=ax(q.members,t=>({n:sx(t.n,60),r:sx(t.r,60),t:sx(t.t,30)}));o.groups=ax(q.groups,t=>({name:sx(t.name,60),leader:sx(t.leader,60),work:sx(t.work,200)}));
 o.chat=ax(q.chat,t=>({w:sx(t.w,60),t:sx(t.t,3000),d:dx(t.d)})).sort(chS);
 o.tr=ax(q.tr,cleanT).filter(t=>t.k);if('pic' in o)o.pic=sx(q.pic,60);if('cg' in o)o.cg=cgC(q.cg);
 Object.keys(o).forEach(k=>{if(k.startsWith('pn_')){const v=pnC(q[k]);if(v)o[k]=v;else delete o[k]}
  /* nt_: 連絡事項 / nr_: 連絡事項を見た人 / cg_: 取引先・グループの名前 */
  else if(k.startsWith('nt_')){const v=nxC(q[k]);if(v)o[k]=v;else delete o[k]}
  else if(k.startsWith('nr_')){const v={};if(q[k]&&typeof q[k]==='object'){Object.keys(q[k]).slice(0,5000).forEach(i=>{if(/^[\w-]{1,60}$/.test(i)&&i!=='_n')v[i]=ix(q[k][i])||1});if(q[k]._n)v._n=sx(q[k]._n,60)}o[k]=v}
  else if(k.startsWith('sc_')){const v=scC(q[k]);if(v)o[k]=v;else delete o[k]}else if(k.startsWith('dv_')){const v=dvC(q[k]);if(v)o[k]=v;else delete o[k]}
  else if(k.startsWith('cg_')){const n=q[k]&&cgC(q[k].n);if(n)o[k]={n:n,by:sx(q[k].by,60),at:ix(q[k].at)||''};else delete o[k]}});
 if('hs' in o)o.hs=ax(q.hs,h=>({at:ix(h.at)||'',by:sx(h.by,60),c:ax(h.c,x=>({k:sx(x.k,10),a:sx(x.a,200),b:sx(x.b,200)})).slice(0,10)})).filter(h=>h.at);
 if('ed' in o){o.ed=+o.ed;if(o.ed!==1&&o.ed!==2)delete o.ed}if('ld' in o){if(o.ed===1&&Array.isArray(q.ld))o.ld=q.ld.map(n=>sx(n,60)).filter(Boolean).slice(0,50);else delete o.ld}
 if('loc' in o){const l=lx(o.loc);if(l)o.loc=l;else delete o.loc}
 cleanD(o,q);delete o.photos;delete o.visits;delete o.money;delete o.ex;return o}
function cleanV(q){
 if(!q||typeof q!=='object'||q.k==='d'||!okId(q.id)||!okId(q.pid)||!ix(q.in))return null;const o=Object.assign({},q,{pid:q.pid==='etc0'||!isFinite(q.pid)?q.pid:+q.pid,n:sx(q.n,60),g:sx(q.g,60),out:ix(q.out),uid:sx(q.uid,128)});
 ['il','ol'].forEach(k=>{if(k in o){const l=lx(o[k]);if(l)o[k]=l;else delete o[k]}});if('site' in o)o.site=sx(o.site,60);if('memo' in o)o.memo=sx(o.memo,300);return o}
function cleanE(q){
 if(!q||typeof q!=='object'||!okId(q.id)||!dx(q.d))return null;const ci=v=>Number.isInteger(+v)&&+v>=0&&+v<CATS.length?+v:0,as={};
 if(q.as&&typeof q.as==='object')Object.keys(q.as).forEach(d=>{if(!dx(d)||!q.as[d]||typeof q.as[d]!=='object')return;as[d]={};Object.keys(q.as[d]).forEach(k=>{const n=sx(q.as[d][k],30);if(/^\d{1,2}$/.test(k)&&n)as[d][k]=n})});
 return Object.assign({},q,{e:dx(q.e)||q.d,t:sx(q.t,200),n:sx(q.n,1000),ts:tx(q.ts),te:tx(q.te),c:ci(q.c),cs:(Array.isArray(q.cs)?q.cs:[q.c]).slice(0,20).map(ci),pid:okId(q.pid)?q.pid:'',by:sx(q.by,30),as:as,sc:scC(q.sc),del:q.del?1:0,delBy:sx(q.delBy,60),delAt:ix(q.delAt)||''})}
/* 入力の途中か */
const uiBusy=()=>{const e=document.activeElement;if(e&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName))return true;return [...document.querySelectorAll('#app textarea,#app input:not([type=file]):not([type=hidden])')].some(i=>i.id!=='sqi'&&i.type!=='checkbox'&&i.type!=='radio'&&i.value!==i.defaultValue)};
/* 全角の数字やハイフンも電話できる形にする */
const telOk=v=>{const t=String(v||'').normalize('NFKC').replace(/[‐-―−ー\s()]/g,'').replace(/-/g,'');return /^(0\d{9,10}|\+\d{8,15})$/.test(t)?t:''};
const okId=v=>/^[A-Za-z0-9_.\-]{1,64}$/.test(String(v));

function gParse(v){const a=String(v||'').split('-').map(Number);return Date.UTC(a[0],(a[1]||1)-1,a[2]||1)}
const gD=t=>{const g=d=>dx(d)?+d.slice(5,7)+'/'+ +d.slice(8)+'('+WK[new Date(d+'T00:00:00').getDay()]+')':esc(d||'');return g(t.s)+(t.st?' '+esc(t.st):'')+(t.e!==t.s||t.et?' 〜 '+(t.e!==t.s?g(t.e):'')+(t.et?(t.e!==t.s?' ':'')+esc(t.et):''):'')};
function gtHead(p){const gv=st.gv||'chart';return `<div class="gtop"><div class="seg"><button type="button" data-gv="chart" class="${gv==='chart'?'on':''}">バーチャート</button><button type="button" data-gv="list" class="${gv==='list'?'on':''}">リスト</button></div></div>`}
function ganttChart(p,pe){
 const z=st.gz||'d',DW={d:44,w:22,m:10}[z],ROW=50,HD=26;
 const items=p.tasks.map((t,i)=>({n:t.n,s:t.s,e:t.e,st:t.st,col:tcol(t.col),done:t.done,ev:0,i:i})).concat(pe.map(t=>({n:t.n,s:t.s,e:t.e,st:t.st,col:t.col,done:0,ev:1}))).filter(t=>t.s&&t.e);
 const T0=gParse(today());let mn=T0,mx=T0;
 items.concat([{s:p.start,e:p.end}]).forEach(t=>{[t.s,t.e].forEach(v=>{const x=gParse(v);if(x==x&&v){if(x<mn)mn=x;if(x>mx)mx=x}})});
 mn-=3*864e5;mx+=14*864e5;let N=Math.round((mx-mn)/864e5)+1;if(N>520){N=520;mx=mn+519*864e5}
 const W=N*DW,ix=v=>Math.round((gParse(v)-mn)/864e5),ti=Math.round((T0-mn)/864e5);
 let mh='',dh='',wh='',wk='';const WD='日月火水木金土';
 let cur='',st0=0;
 for(let i=0;i<N;i++){const d=new Date(mn+i*864e5),y=d.getUTCFullYear(),mo=d.getUTCMonth()+1,dy=d.getUTCDate(),w=d.getUTCDay(),k=y+'/'+mo;
  if(k!==cur){if(cur)mh+=`<div class="gm" style="left:${st0*DW}px;width:${(i-st0)*DW}px"><span>${cur}</span></div>`;cur=k;st0=i}
  const isT=i===ti,we=w===0||w===6;
  if(we)wk+=`<i class="gwk" style="left:${i*DW}px;width:${DW}px"></i>`;
  const num=DW>=30||dy===1||(DW>=20&&w===1);
  dh+=`<div class="gd ${we?'we':''} ${w===0?'su':''} ${w===6?'sa':''}" style="left:${i*DW}px;width:${DW}px">${num?(isT&&DW>=30?'':dy):''}${isT&&DW>=30?`<em>${dy}</em>`:''}</div>`;
  if(DW>=30)wh+=`<div class="gd gw ${w===0?'su':''} ${w===6?'sa':''}" style="left:${i*DW}px;width:${DW}px">${isT?`<em>${WD[w]}</em>`:WD[w]}</div>`}
 mh+=`<div class="gm" style="left:${st0*DW}px;width:${(N-st0)*DW}px"><span>${cur}</span></div>`;
 const hh=HD+HD+(DW>=30?HD:0);
 let bars='';
 items.forEach((t,i)=>{let a=ix(t.s),b=ix(t.e);if(b<a)b=a;const l=a*DW+2,w=(b-a+1)*DW-4,top=i*ROW+10,txt=(t.st?t.st+' ':'')+t.n,est=txt.length*14+16,inside=est<=w;
  const te=t.ev?'':` data-te="${t.i}"`;bars+=`<div${te} class="gbar ${t.done?'dn':''} ${t.ev?'ev':''}" style="left:${l}px;width:${Math.max(6,w)}px;top:${top}px;background-color:${t.col}">${inside?`<span>${t.ev?'📆 ':''}${t.done?'✓ ':''}${esc(txt)}</span>`:''}</div>`;
  if(!inside)bars+=`<div${te} class="glb" style="left:${l+Math.max(6,w)+6}px;top:${top}px">${t.ev?'📆 ':''}${t.done?'✓ ':''}${esc(txt)}</div>`});
 const H=Math.max(items.length,3)*ROW;
 const tl=`<div class="gtl" style="left:${ti*DW+DW/2-1}px"></div>`;
 return `<div class="gctl"><button type="button" class="chip" data-gtoday="1">今日</button><span style="flex:1"></span><span class="gzl">目盛り</span><div class="seg sm">${[['d','日'],['w','週'],['m','月']].map(x=>`<button type="button" data-gz="${x[0]}" class="${z===x[0]?'on':''}">${x[1]}</button>`).join('')}</div></div>
 <div class="gt" data-ti="${ti}" data-dw="${DW}"><div class="gti" style="width:${W}px"><div class="ghd" style="height:${hh}px"><div class="grow" style="height:${HD}px">${mh}</div><div class="grow" style="height:${HD}px">${dh}</div>${DW>=30?`<div class="grow" style="height:${HD}px">${wh}</div>`:''}${tl.replace('class="gtl"','class="gtl hd"')}</div><div class="gbody" style="height:${H}px;">${Array.from({length:N},(_,i)=>`<i class="gvl" style="left:${i*DW}px"></i>`).join('')}${Array.from({length:Math.max(items.length,3)},(_,i)=>`<i class="ghl" style="top:${(i+1)*ROW-1}px"></i>`).join('')}${wk}${tl}${bars}${items.length?'':'<div class="gempty">工程がありません。「＋工程を追加」から入れてください</div>'}</div></div></div>
 <div class="glg"><span><i class="ld"></i>今日</span><span><i class="lw"></i>休日</span><span>工程を押すと直せます</span></div>
 <div class="sec"><button type="button" class="btn p" data-gadd="1" style="width:100%">＋ 工程を追加する</button></div>`;
}
/* 現場の中の並び順は、トップの一覧もタブもこの1か所で決める */
/* 案件の中の線画アイコン(Lucide Icons・ISCライセンス)。大きさと線の太さは .li でそろえる */
const LIC={"sync":"<path d='M12 15.5V4.5M7.5 9 12 4.5 16.5 9M5 19.5h14'/>","bell":"<path d='M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 2H5Z'/><path d='M10 21h4'/>","lock":"<rect x='5.5' y='10.5' width='13' height='9.5' rx='2'/><path d='M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5'/>","sun":"<circle cx='12' cy='12' r='4'/><path d='M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4'/>","key":"<circle cx='8' cy='15' r='4'/><path d='M11 12l8-8M16 7l2.5 2.5'/>","route":"<circle cx='6' cy='18.5' r='2.2'/><circle cx='18' cy='5.5' r='2.2'/><path d='M8.2 18.5H15a3.2 3.2 0 0 0 0-6.4H9a3.2 3.2 0 0 1 0-6.6h6.8'/>","find":"<circle cx='11' cy='11' r='6.5'/><path d='M16 16l4.5 4.5'/>","gantt": "<rect width='18' height='18' x='3' y='4' rx='2'/><path d='M16 2v4'/><path d='M3 10h18'/><path d='M8 2v4'/><path d='M17 14h-6'/><path d='M13 18H7'/><path d='M7 14h.01'/><path d='M17 18h.01'/>", "photos": "<path d='M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z'/><circle cx='12' cy='13' r='3'/>", "docs": "<path d='M20 7h-3a2 2 0 0 1-2-2V2'/><path d='M9 18a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h7l4 4v10a2 2 0 0 1-2 2Z'/><path d='M3 7.6v12.8A1.6 1.6 0 0 0 4.6 22h9.8'/>", "rep": "<rect width='8' height='4' x='8' y='2' rx='1'/><path d='M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5.5'/><path d='M4 13.5V6a2 2 0 0 1 2-2h2'/><path d='M13.378 15.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z'/>", "extra": "<rect width='8' height='4' x='8' y='2' rx='1' ry='1'/><path d='M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2'/><path d='M9 14h6'/><path d='M12 17v-6'/>", "chat": "<path d='M7.9 20A9 9 0 1 0 4 16.1L2 22Z'/>", "visits": "<path d='M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8'/><path d='M3 3v5h5'/><path d='M12 7v5l4 2'/>", "members": "<path d='M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2'/><circle cx='9' cy='7' r='4'/><path d='M22 21v-2a4 4 0 0 0-3-3.87'/><path d='M16 3.13a4 4 0 0 1 0 7.75'/>", "gps": "<path d='M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0'/><circle cx='12' cy='10' r='3'/>", "groups": "<circle cx='18' cy='15' r='3'/><circle cx='9' cy='7' r='4'/><path d='M10 15H6a4 4 0 0 0-4 4v2'/><path d='m21.7 16.4-.9-.3'/><path d='m15.2 13.9-.9-.3'/><path d='m16.6 18.7.3-.9'/><path d='m19.1 12.2.3-.9'/><path d='m19.6 18.7-.4-1'/><path d='m16.8 12.3-.4-1'/><path d='m14.3 16.6 1-.4'/><path d='m20.7 13.8 1-.4'/>", "import": "<path d='M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4'/><path d='M2 6h4'/><path d='M2 10h4'/><path d='M2 14h4'/><path d='M2 18h4'/><path d='M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z'/>", "info": "<circle cx='12' cy='12' r='10'/><path d='M12 16v-4'/><path d='M12 8h.01'/>", "trash": "<path d='M3 6h18'/><path d='M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6'/><path d='M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2'/><line x1='10' x2='10' y1='11' y2='17'/><line x1='14' x2='14' y1='11' y2='17'/>", "star": "<path d='M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z'/>", "more": "<circle cx='12' cy='12' r='1'/><circle cx='19' cy='12' r='1'/><circle cx='5' cy='12' r='1'/>", "back": "<path d='m15 18-6-6 6-6'/>", "go": "<path d='m9 18 6-6-6-6'/>", "down": "<path d='m6 9 6 6 6-6'/>", "login": "<path d='M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4'/><polyline points='10 17 15 12 10 7'/><line x1='15' x2='3' y1='12' y2='12'/>", "logout": "<path d='M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4'/><polyline points='16 17 21 12 16 7'/><line x1='21' x2='9' y1='12' y2='12'/>", "user": "<path d='M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2'/><circle cx='12' cy='7' r='4'/>", "home": "<path d='M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8'/><path d='M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'/>", "pen": "<path d='M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z'/><path d='m15 5 4 4'/>", "save": "<path d='M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4'/><polyline points='7 10 12 15 17 10'/><line x1='12' x2='12' y1='15' y2='3'/>", "gear": "<path d='M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z'/><circle cx='12' cy='12' r='3'/>", "folder": "<path d='M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z'/>", "check": "<circle cx='12' cy='12' r='10'/><path d='m9 12 2 2 4-4'/>", "box": "<rect width='18' height='18' x='3' y='3' rx='2'/>", "pic": "<rect width='18' height='18' x='3' y='3' rx='2' ry='2'/><circle cx='9' cy='9' r='2'/><path d='m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21'/>", "copy": "<rect width='14' height='14' x='8' y='8' rx='2' ry='2'/><path d='M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2'/>", "phone": "<path d='M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z'/>", "plus": "<path d='M5 12h14'/><path d='M12 5v14'/>", "x": "<path d='M18 6 6 18'/><path d='m6 6 12 12'/>", "clock": "<circle cx='12' cy='12' r='10'/><polyline points='12 6 12 12 16 14'/>", "cal": "<path d='M8 2v4'/><path d='M16 2v4'/><rect width='18' height='18' x='3' y='4' rx='2'/><path d='M3 10h18'/>", "slid": "<line x1='21' x2='14' y1='4' y2='4'/><line x1='10' x2='3' y1='4' y2='4'/><line x1='21' x2='12' y1='12' y2='12'/><line x1='8' x2='3' y1='12' y2='12'/><line x1='21' x2='16' y1='20' y2='20'/><line x1='12' x2='3' y1='20' y2='20'/><line x1='14' x2='14' y1='2' y2='6'/><line x1='8' x2='8' y1='10' y2='14'/><line x1='16' x2='16' y1='18' y2='22'/>", "memo": "<path d='M16 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8Z'/><path d='M15 3v4a2 2 0 0 0 2 2h4'/>", "undo": "<path d='M9 14 4 9l5-5'/><path d='M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11'/>", "layers": "<path d='m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z'/><path d='m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65'/><path d='m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65'/>", "filter": "<path d='M3 6h18'/><path d='M7 12h10'/><path d='M10 18h4'/>", "help": "<circle cx='12' cy='12' r='10'/><path d='M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3'/><path d='M12 17h.01'/>", "wrench": "<path d='M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z'/>", "alert": "<path d='m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3'/><path d='M12 9v4'/><path d='M12 17h.01'/>", "image": "<path d='M16 5h6'/><path d='M19 2v6'/><path d='M21 11.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7.5'/><path d='m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21'/><circle cx='9' cy='9' r='2'/>", "pdf": "<path d='M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z'/><path d='M14 2v4a2 2 0 0 0 2 2h4'/><path d='M10 9H8'/><path d='M16 13H8'/><path d='M16 17H8'/>", "ok": "<path d='M20 6 9 17l-5-5'/>", "build": "<path d='M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z'/><path d='M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2'/><path d='M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2'/><path d='M10 6h4'/><path d='M10 10h4'/><path d='M10 14h4'/><path d='M10 18h4'/>", "inbox": "<path d='M12 22v-9'/><path d='M15.17 2.21a1.67 1.67 0 0 1 1.63 0L21 4.57a1.93 1.93 0 0 1 0 3.36L8.82 14.79a1.655 1.655 0 0 1-1.64 0L3 12.43a1.93 1.93 0 0 1 0-3.36z'/><path d='M20 13v3.87a2.06 2.06 0 0 1-1.11 1.83l-6 3.08a1.93 1.93 0 0 1-1.78 0l-6-3.08A2.06 2.06 0 0 1 4 16.87V13'/><path d='M21 12.43a1.93 1.93 0 0 0 0-3.36L8.83 2.2a1.64 1.64 0 0 0-1.63 0L3 4.57a1.93 1.93 0 0 0 0 3.36l12.18 6.86a1.636 1.636 0 0 0 1.63 0z'/>", "book": "<path d='M12 7v14'/><path d='M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z'/>", "pack": "<path d='M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z'/><path d='M12 22V12'/><path d='m3.3 7 7.703 4.734a2 2 0 0 0 1.994 0L20.7 7'/><path d='m7.5 4.27 9 5.15'/>"};
const hdT=t=>`<div class="pht"><b class="cvt">${t}</b></div>`;
const lic=(k,c)=>`<svg class='li ${c||''}' viewBox='0 0 24 24' aria-hidden='true'>${LIC[k]||''}</svg>`;
const PTAB=[['gantt','工程表'],['photos','写真'],['docs','資料'],['rep','日報'],['extra','追加工事・材料','','追加工事'],['chat','チャット'],['visits','入退場履歴'],['members','メンバー'],['gps','GPS・地図'],['groups','グループ担当'],['import','手帳取込'],['info','詳細情報'],['trash','ゴミ箱']];
/* 案件の中の上のタブ。よく使う順。残りは「概要」の下の一覧から開く */
const PMAIN=[['home','概要'],['photos','写真'],['extra','追加工事'],['rep','日報'],['gantt','工程表'],['docs','資料'],['chat','チャット']],pMain=k=>PMAIN.some(x=>x[0]===k);
function tabBar(){const pp=S.find(x=>x.id===st.pid),b=([k,n])=>`<button type="button" role="tab" data-tab="${k}" aria-selected="${k===(pMain(st.tab)?st.tab:'home')}" class="${k===(pMain(st.tab)?st.tab:'home')?'on':''}">${n}${k==='extra'&&pp&&xwN(pp)?`<em>${xwN(pp)}</em>`:''}</button>`;
 return `<div class="ptab" role="tablist">${PMAIN.map(b).join('')}</div>`}
function homeHTML(p){
 const inn=(p.visits||[]).filter(v=>!v.out).length,df=v=>okD(v)?v.replace(/-/g,'.'):'未設定',tr=trV(p).length+nxL(p,1).length+xwA(p).filter(x=>x.del).length;
 const cv=cvOk(p.cv)?`<div class="pcv" style="background-image:url(${cvU(p.cv)})">`:`<div class="pcv">${cvArt(p)}`;
 const RV={visits:inn?inn+'人入場中':'',members:p.members.length?p.members.length+'人':'',groups:p.groups.length?p.groups.length+'組':'',trash:tr?tr+'件':''},row=t=>`<button type="button" class="prw" data-htab="${t[0]}">${lic(t[0])}<span>${t[1]}</span>${RV[t[0]]?`<small class="${t[0]==='visits'?'on':''}">${RV[t[0]]}</small>`:''}${lic('go','sm')}</button>`;
 return `<div class="pdw">${cv}</div>
 <div class="pnm">${p.addr?`<a class="pad" target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.addr)}">${lic('gps')}<span>${esc(p.addr)}</span></a>`:`<button type="button" class="pad" data-htab="gps">${lic('gps')}<span class="no">住所を入力する</span></button>`}<label class="pst"><select id="hst" aria-label="進み具合">${STS.map(x=>`<option ${x===p.status?'selected':''}>${x}</option>`).join('')}</select>${lic('down','sm')}</label></div>
 <section class="pd3"><div><small>${lic('cal')}着工日</small><b>${df(p.start)}</b></div><div><small>${hIC("<path d='M5 21V4h13l-3 4.5 3 4.5H5'/>")}${p.status==='完工'?'完工日':'完成予定日'}</small><b>${df(p.status==='完工'?finD(p):p.end)}</b></div><button type="button" data-htab="info" aria-label="案件担当者 ${p.pic?esc(p.pic):'未設定'}"><span><small>${lic('user')}案件担当者</small><b>${p.pic?esc(p.pic):'未設定'}</b></span>${lic('go','sm')}</button></section>
 ${nxBar(p)}
 <h3>現場管理</h3><section class="pcd pls">${PTAB.slice(6).map(row).join('')}</section>
 ${ADM()&&p.id!=='etc0'?`<button type="button" class="pdl" data-dpk="1">${lic('trash')}この案件を削除(管理者だけ)</button>`:''}</div>`;
}
/* 案件詳細の右上のメニュー */
function pdMenu(p){const w=CLOUDX&&ADM()?stfG(window.STF||[]).filter(x=>!x.ok).length:0,v=document.getElementById('verb');
 sheet('pdm','設定メニュー',(roNow()?'':shB('info',lic('pen')+'案件の情報を直す')+shB('cv',lic('photos')+'表紙の写真を変える'))+(CLOUDX&&ADM()?shB('info2',lic('save')+'この現場を保存','ZIP・Excel・PDF'):'')+shB('trash',lic('trash')+'ゴミ箱')+(CLOUDX&&ADM()?shB('adm',lic('gear')+'管理メニュー',w?'承認待ち '+w+'人':''):'')+(v?`<div class='pvr'>${esc(v.textContent)}</div>`:''),(k,o)=>{o.remove();const q=S.find(x=>x.id===p.id);if(!q)return;
  if(k==='cv'){window.cvEdit(q);return}if(k==='adm'){st.pid=null;st.t='adm';st.am=''}else st.tab=k==='trash'?'trash':'info';st.fto=0;render();window.scrollTo(0,0);if(k==='info2'){const a=[...document.querySelectorAll('#app h3')].find(x=>/この現場を保存/.test(x.textContent));if(a)a.scrollIntoView({block:'center'})}})}
document.addEventListener('click',e=>{if(!st.pid)return;const f=e.target.closest('[data-pfv]'),m=e.target.closest('[data-pmn]');if(!f&&!m)return;const p=S.find(x=>x.id===st.pid);if(!p)return;
 if(m){pdMenu(p);return}const k=FAV.indexOf(p.id);if(k>=0)FAV.splice(k,1);else FAV.push(p.id);favSave();f.classList.toggle('on',k<0);f.setAttribute('aria-pressed',k<0);msg(k<0?'お気に入りに入れました。この端末だけの印です':'お気に入りから外しました')});
function pEvents(p){return []}

const SC={'契約前':'#7b8794','着工前':'#2f7fd6','進行中':'#1f8a65','完工':'#3b4a56'};
/* 完工した日と年度へ移す決まり */
const ARC_DAYS=90;/* 完工から何日で年度だけの表示に移すか */
var PST={};
function stNote(){S.forEach(p=>{PST[p.id]=p.status})}
function stDone(){S.forEach(p=>{const b=PST[p.id];if(p.status==='完工'){if(b!==undefined&&b!=='完工'&&!p.doneAt)p.doneAt=today()}else{if(p.doneAt)delete p.doneAt;if(p.arc)delete p.arc}PST[p.id]=p.status})}
const okD=v=>/^\d{4}-\d{2}-\d{2}$/.test(v||'');
const finD=p=>okD(p.doneAt)?p.doneAt:okD(p.end)?p.end:'';
/* 同じ名前の案件は、住所や着工日を付けて見分けられるようにする */
let DM=null;const dupN=p=>{if(!DM){DM=new Map();S.forEach(x=>{if(x.id==='etc0')return;const k=String(x.name).trim(),a=DM.get(k);if(a)a.push(x);else DM.set(k,[x])});queueMicrotask(()=>{DM=null})}return DM.get(String(p.name).trim())||[]};
const pnm=p=>{const L=dupN(p);if(L.length<2)return p.name;const a=p.addr&&L.filter(x=>x.addr===p.addr).length<2?p.addr:'',b=p.start&&L.filter(x=>x.start===p.start&&x.addr===p.addr).length<2?'着工 '+p.start.replace(/-/g,'/'):'';return p.name+' / '+(a||[p.addr,b||'番号 '+String(p.id).slice(-4)].filter(Boolean).join('・'))};
const FYS=1;/* 年度のはじまりの月(1=1月〜12月) */
const fyOf=d=>okD(d)?String(+d.slice(0,4)-(+d.slice(5,7)<FYS?1:0)):'不明';
const fyL=y=>y==='不明'?'日付なし':y+'年度';
const fyMonths=y=>Array.from({length:12},(_,i)=>{const m=FYS-1+i;return (+y+(m>11?1:0))+'-'+String(m%12+1).padStart(2,'0')});
const finFY=p=>fyOf(finD(p));
const isFin=p=>p.status==='完工'&&p.id!=='etc0';
/* 来年度のボタンは9月から出す */
const fyPast=()=>{const y=+today().slice(0,4),n=+today().slice(5,7)>=9?y+1:y,t=new Set([n,n-1,n-2].map(String));S.filter(isFin).forEach(p=>t.add(finFY(p)));return [...t].sort((a,b)=>a==='不明'?1:b==='不明'?-1:b-a)};
const sY=()=>{if(!st.pg)return [];const a=fyPast(),s=a.filter(y=>st.ys.includes(y));return s.length?s:a};
const yOn=()=>!!st.pg;
const ySel=p=>{if(!isFin(p))return false;const y=finFY(p);if(!sY().includes(y))return false;const M=st.ms.filter(m=>fyOf(m+'-01')===y);return !M.length||M.includes(finD(p).slice(0,7))};
function yBar(){
 const F=S.filter(isFin),n=y=>F.filter(p=>finFY(p)===y).length,A=fyPast(),s=A.filter(y=>st.ys.includes(y)),Y=st.pg?s:[];
 return `<div class="ybar"><button type="button" data-ynow="1" class="${st.pg?'':'on'}">今の現場<small>${S.filter(p=>p.id!=='etc0'&&!isArc(p)).length}</small></button><button type="button" data-ypast="1" class="${st.pg?'on':''}">年度で見る<small>${F.length}</small> ${st.pg?'▲':'▼'}</button></div>`
 +(st.pg?`<div class="yhint">年度に出るのは「完工」の現場だけです。契約前・着工前・進行中は「今の現場」にあります。</div><div class="ymb"><div>年度<small>${s.length?s.length+'つの年度を選択中':'全部を表示中(年度を押すと絞れます)'}</small></div><div class="yyg">${A.map(y=>`<button type="button" data-fy="${esc(y)}" class="${s.includes(y)?'on':''}">${s.includes(y)?'✓ ':''}${esc(fyL(y))}<small>${n(y)}件</small></button>`).join('')}</div></div>`:'')
 +Y.filter(y=>y!=='不明').map(y=>{const ms=fyMonths(y),sel=st.ms.filter(m=>ms.includes(m)).length;return `<div class="ymb"><div>${esc(y)}年度<small>${sel?sel+'か月を選択中':'全部の月を表示中(月を押すと絞れます)'}</small></div><div class="ymg">${ms.map(m=>{const c=F.filter(p=>finD(p).slice(0,7)===m).length;return `<button type="button" data-ym="${m}" class="${st.ms.includes(m)?'on':c?'':'z'}">${+m.slice(5)}月<small>${c}件</small></button>`}).join('')}</div></div>`}).join('');
}
function yBody(L,card){
 const g={};L.forEach(p=>{const k=finD(p).slice(0,7)||'不明';(g[k]=g[k]||[]).push(p)});
 return (Object.keys(g).sort((a,b)=>a==='不明'?1:b==='不明'?-1:a<b?1:-1).map(k=>`<section class="mg"><div class="mgh">${k==='不明'?'日付なし':k.slice(0,4)+'年'+(+k.slice(5))+'月'}<small>${g[k].length}件</small></div><div class="grid ${st.view==='list'?'gl':''}">${g[k].map(card).join('')}</div></section>`).join('')||`<div class="pemp">選んだ年度・月に終わった現場はまだありません</div>`)
 +`<div class="yft">${L.length&&CLOUD&&ADM()?'<button type="button" class="btn p" data-yzip="1" style="width:100%">💾 選んだ年度・月を写真ごと保存(ZIP)</button><small>保存しても、アプリの中のデータは消えません。</small>':''}</div>`;
}
const arcLeft=p=>finD(p)?ARC_DAYS-Math.round((new Date(today())-new Date(finD(p)))/864e5):ARC_DAYS;
const isArc=p=>p.status==='完工'&&p.id!=='etc0'&&!(p.visits||[]).some(v=>!v.out)&&(!!p.arc||arcLeft(p)<=0);
const SORTS=[['rec','最近行った'],['new','作成日順'],['name','案件名順'],['prog','進捗順'],['stat','状態順']];
const ldg=()=>CLOUD&&!window.LOADED;
const ldHTML=t=>`<div class="ldg" role="status">${window.LDSLOW?`<b>${t}をまだ読み込めていません</b><div>${esc(window.LDERR||'電波のよい所で、もう一度お試しください。')}</div><button type="button" class="btn p" data-rl="1">読み込み直す</button>`:`<i></i><b>${t}を読み込んでいます…</b>`}</div>`;
if(CLOUD)setTimeout(()=>{if(!window.LOADED){window.LDSLOW=1;(window.paintLater||render)()}},15000);
/* ---- ホームの上の部分 ---- */
const hIC=p=>`<svg class='hic' viewBox='0 0 24 24' aria-hidden='true'>${p}</svg>`;
/* その日の写真。今日の分は増えたら受け取り、ほかの日は1回だけ読む */
const PHL={};let PHD='',PHU=null,PHT=0;
function phOf(d){const a=new Date(d+'T00:00:00'),b=new Date(a.getTime()+864e5).toISOString(),A=a.toISOString(),t0=d===today(),set=L=>{const n=L.filter(f=>f.kind==='photo'&&f.t>=A&&f.t<b).map(f=>({by:sx(f.by,60)})),o=PHL[d];PHL[d]=n;if(!o||o.length!==n.length||o.w){const e=document.getElementById('hph');if(e&&t0)e.textContent=n.filter(f=>!me0()||nmK(f.by)===nmK(me0())).length;if(window.DRV)DRV()}};
 if(CLOUDX){if(t0&&PHD!==d){PHD=d;if(PHU)PHU();try{PHU=fsx().collection('files').where('t','>=',A).onSnapshot(s=>set(s.docs.map(x=>x.data())),()=>{})}catch(e){}}else if(!t0&&!PHL[d]){PHL[d]=Object.assign([],{w:1});fsx().collection('files').where('t','>=',A).where('t','<',b).get().then(s=>set(s.docs.map(x=>x.data()))).catch(()=>{delete PHL[d]})}}
 else if(!PHL[d]||Date.now()-PHT>4000){PHT=Date.now();PHL[d]=PHL[d]||[];lreq('readonly',os=>os.getAll()).then(set).catch(()=>{})}return PHL[d]||[]}
const hmTM=()=>{const d=new Date();return (d.getMonth()+1)+'月'+d.getDate()+'日 '+'日月火水木金土'[d.getDay()]+'曜日 '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};

const inToday=p=>{const d=today();return p.tasks.some(t=>!t.done&&t.s&&t.s<=d&&(t.e||t.s)>=d)||EV.some(e=>String(e.pid)===String(p.id)&&e.d<=d&&(e.e||e.d)>=d)||(p.visits||[]).some(v=>!v.out||ld(v.in)===d)};
/* ホームの一番上。勤怠と日報は1つにまとめ、押す所を1か所ずつにする。管理者と事務員には、確認することの件数も出す */
function homeDay(){
 const r=atCur(),g=drGet(today(),drMe()),no=CLOUD&&!MYN(),old=atOld().length,
  t=no?'':r?(r.out?'退勤済み':'出勤中'):'未出勤',u=r?hm(r.in)+(r.out?' 〜 '+hm(r.out):' から'):'';
 return `<section class='hdy'>${no?'':`<div class='hda'><div><small>本日の勤怠</small><b class='${r&&!r.out?'on':''}'>${t}</b>${u?`<span>${u}</span>`:''}</div>${r&&r.out?`<button type='button' class='hdb' data-hgo='att'>見る</button>`:`<button type='button' class='hdb p' data-at='${r?'out':'pick'}'>${r?'退勤する':'出勤する'}</button>`}</div>${old?`<button type='button' class='hdw' data-hgo='att'>${lic('alert','sm')}<span>前の日の退勤がまだです</span>${lic('go','sm')}</button>`:''}`}
 <div class='hdr' data-dropen='all' role='button' tabindex='0' aria-label='本日の日報を確認する(${g?'確定済み':'未確定'})'><small>本日の日報</small><span class='${g?'ok':'ng'}'>${g?'確定済み':'未確定'}</span>${lic('go','sm')}</div></section>`}
function homeChk(){
 if(!canCk())return '';const d=today(),s=atSt(d),x=S.reduce((t,p)=>t+(p.id==='etc0'?0:xwN(p)),0),n=S.reduce((t,p)=>t+(p.visits||[]).filter(v=>!v.out).length,0),
  b=(a,t,c,u,w)=>`<button type='button' ${a} class='${w&&c?'ng':''}'><small>${t}</small><b>${c}<i>${u}</i></b></button>`;
 return `<section class='hck' aria-label='確認すること'>${b("data-hgo='xw'",'追加工事 未確認',x,'件',1)}${b(`data-at='li|dn|${d}'`,'日報 未確定',s.dn.length,'人',0)}${b("data-hgo='att'",'現場に入場中',n,'人',0)}</section>`}
function homeTop(){
 const of=canCk()&&!ADM();
 return `<div class='hmg'><div class='hmn' data-hpm='1' role='button'><small id='hmd'>${hmTM()}</small><b>${esc(MYN()||'ゲスト')}さん${roleN()?`<small>${roleN()}</small>`:''}</b></div></div>${of?homeChk()+homeDay():homeDay()+homeChk()}`}
/* 本日の現場。一覧の上にまとめ、下の一覧とは重ねない */
const tdOn=()=>typeof EV!=='undefined'&&typeof xwBody!=='undefined'&&!yOn()&&st.f==='すべて'&&!st.ftd&&!st.favOnly&&!st.g;
document.addEventListener('click',e=>{const b=e.target.closest('[data-hgo]');if(!b)return;st.pid=null;st.t=b.dataset.hgo;st.fo=0;if(st.t==='att')st.day=today();render();window.scrollTo(0,0)});
/* 表紙に写真がない現場の絵 */
const cvArt=p=>{const v=p.cv;if(cvOk(v))return '';const m=/^サンプル([A-Z]?)/.exec(p.name||'');if(m&&(!v||/^e:(🏠|🏢)$/u.test(v)))return `<i class='hart hp${m[1]?({A:2,B:0,C:1})[m[1]]??(m[1].charCodeAt(0)%3):(+p.id||0)%3}' role='img' aria-label='見本の住宅写真'></i>`;
 const e=/^e:(.{1,8})$/u.exec(v||'');return `<i class='hart hpn'>${hIC(e&&e[1]==='🏢'?"<path d='M5 20.5v-16h9v16M14 9.5h5v11M3 20.5h18M8 8h3M8 11.5h3M8 15h3'/>":"<path d='M4 11 12 4.5 20 11M6 9.5v10.5h12V9.5M10 20v-5.5h4V20'/>")}</i>`};
/* 下から出る小さな画面 */
function sheet(id,ti,h,on){if(document.getElementById(id))return;const o=document.createElement('div');o.className='mdl xwd';o.innerHTML=`<div id='${id}' class='zc hsh'><div class='fhd'><b style='font-size:16px'>${ti}</b><button type='button' class='chip' data-shx='1'>✕ 閉じる</button></div>${h}<div style='height:12px'></div></div>`;
 o.onclick=e=>{if(e.target===o||e.target.closest('[data-shx]')){o.remove();return}const b=e.target.closest('[data-sh]');if(b&&!b.disabled)on(b.dataset.sh,o,b)};document.body.appendChild(o);if(window.emSh)emSh(o);return o}
const shB=(k,t,s)=>`<button type='button' class='btn' data-sh='${esc(k)}'>${t}${s?`<small>${s}</small>`:''}</button>`;
/* お知らせ */
const ntL=()=>{const L=[];if(CLOUDX&&ADM()){const w=stfG(window.STF||[]).filter(x=>!x.ok).length,d=bkDue();if(w)L.push(['adm','利用の承認待ちが '+w+'人 います','管理メニューで承認します']);if(d)L.push(['adm',esc(ymL(d))+'の保存がまだです','管理メニューで保存します'])}
 if(canCk()){const n=S.reduce((t,p)=>t+(p.id==='etc0'?0:xwN(p)),0);if(n)L.push(['xw','追加工事・材料の未確認が '+n+'件 あります','内容を見て、確認済みにします'])}
 return ntX().map(x=>['q'+x[0],x[1],x[2]]).concat(L)};
const ntI=k=>/^qsc/.test(k)?['cal','i']:k==='adm'?['bell','i']:/^q(iv|ao|ax)/.test(k)?['alert','w']:/^qdr/.test(k)?['rep','w']:k==='xw'?['extra','w']:['clock','w'];
function ntOpen(){const L=ntL();sheet('hnt','お知らせ',L.map(x=>{const i=ntI(x[0]);return `<button type='button' class='btn nti ${i[1]}' data-sh='${esc(x[0])}'><i>${lic(i[0])}</i><span><b>${x[1]}</b>${x[2]?`<small>${x[2]}</small>`:''}</span>${lic('go','sm')}</button>`}).join('')||"<div class='pemp'>新しいお知らせはありません</div>",(k,o)=>{o.remove();if(k[0]==='q'){ntGo(k.slice(1));return}st.pid=null;if(k==='adm'){st.t='adm';st.am=''}else if(k==='xw')st.t='xw';render();window.scrollTo(0,0)})}
/* 人のマーク: 自分の名前・権限・音・明るさ */
function meOpen(){const n=MYN(),dk=document.documentElement.classList.contains('dk'),R=roleN(),o=sheet('hme','自分の設定',`<div class='hmw'>${hIC("<circle cx='12' cy='8.2' r='3.4'/><path d='M5.5 19.5v-.8a5 5 0 0 1 5-5h3a5 5 0 0 1 5 5v.8'/>")}<div><b>${esc(n||'ゲスト')} さん</b><small>${R?'権限: '+R:''}</small></div></div><h4 class='hsh4'>アカウント</h4>
 ${CLOUDX?(n?shB('who','👤 名前を変える・ログアウト','別の人が使うときや、名前をまちがえたとき'):''):`<div class='hmi'><input id='hmy' maxlength='30' placeholder='名前を入れる(お試し版)' value='${esc(n)}'>${shB('nm','保存')}</div><h4 class='hsh4'>見え方を試す(お試し版だけ)</h4><div class='hmo'><span>役割</span><div class='hsg'>${[['ge','職人'],['of','事務員'],['ad','管理者']].map(([a,b])=>`<button type='button' data-sh='tr${a}' class='${(window.TROLE||'ad')===a?'on':''}'>${b}</button>`).join('')}</div></div>`}${CLOUDX&&ADM()?shB('adm','⚙ 管理メニュー','端末の承認・まとめて削除・保存'):''}${CLOUDX&&!ADM()?shB('lg','🔑 管理者ログイン','管理者だけが使います'):''}
 <h4 class='hsh4'>表示</h4><div class='hmo'><span>${lic('sun')}画面の明るさ</span><div class='hsg'><button type='button' data-sh='d1' class='${dk?'on':''}'>暗い</button><button type='button' data-sh='d0' class='${dk?'':'on'}'>明るい</button></div></div><div class='hmo hmc0'><span>カラー</span>${clH()}</div>${window.FAX?"<h4 class='hsh4'>アプリを開くとき</h4>"+FAX.row():''}<div class='pvr'>${esc((document.getElementById('verb')||{}).textContent||'')}</div>`,(k,o,b)=>{
  if(k==='d1'||k==='d0'){setDK(k==='d1');clUp();b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));return}
  if(/^tr/.test(k)&&!CLOUDX){window.TROLE=k.slice(2);window.OFK=1;window.OFC=k==='trof';o.remove();st.t='list';st.pid=null;render();window.scrollTo(0,0);return}
  if(k==='nm'){const v=o.querySelector('#hmy').value.trim();if(!v){msg('名前を入れてください');return}setMe(v);o.remove();render();msg('名前を「'+v+'」にしました');return}
  o.remove();if(k==='who')whoBox();else if(k==='adm'){st.pid=null;st.t='adm';st.am='';render();window.scrollTo(0,0)}else if(k==='lg')admLogin()})}
/* ===== 作業日報 =====
   中身は毎回その日の記録から作る。「提出した」という印だけを、登録外の現場の入れ物に「dr_日付_端末」で1人1日ずつ残す */
const DRK=/^dr_(\d{4}-\d{2}-\d{2})_[\w-]{1,128}$/,drMe=()=>me0()||'自分',drSame=(a,b)=>nmK(a)===nmK(b);
const drGet=(d,n)=>{const p=S.find(x=>x.id==='etc0');if(!p)return null;for(const k in p){const m=DRK.exec(k);if(m&&m[1]===d&&p[k]&&drSame(p[k].n,n))return Object.assign({k:k},p[k])}return null};
function drData(d,W){
 const rows=[],me=n=>!W||drSame(n||'',W),PH=phOf(d).filter(f=>me(f.by));let min=0,open=0,X=0;const sites=new Set();
 S.forEach(p=>{const vs=(p.visits||[]).filter(v=>v.in&&ld(v.in)===d&&me(v.n)).sort((a,b)=>a.in<b.in?-1:1),xs=p.id==='etc0'?[]:xwL(p).filter(x=>(x.d===d&&me(x.by))||xwRs(x).some(r=>r.d===d&&me(r.n))),R=(p.reports||[]).filter(r=>r.d===d&&(r.by?me(r.by):!W||!CLOUDX));X+=xs.length;
  if(!vs.length&&!R.length&&!xs.length)return;const tk=(p.tasks||[]).filter(t=>t.s<=d&&t.e>=d).map(t=>t.n+(t.done?'(完了)':''));
  if(!vs.length){sites.add(String(p.id));rows.push({at:'~',tm:'',who:'',p:p,site:p.name,tx:R.map(r=>r.t.trim()),x:xs,R:R});return}
  const used=new Set();vs.forEach((v,i)=>{sites.add(p.id==='etc0'?'e'+(v.site||''):String(p.id));if(v.out)min+=xm(v);else{open=1;if(d===today())min+=Math.max(0,Math.round((Date.now()-new Date(v.in))/6e4))}
   const same=vs.filter(z=>drSame(z.n,v.n)),last=same[same.length-1]===v,mine=R.filter(r=>!used.has(r)&&(!r.by||drSame(r.by,v.n))&&(last||(r.at&&(!v.out||r.at<=v.out))));mine.sort((a,b)=>(a.at||'')<(b.at||'')?-1:1).forEach(r=>used.add(r));
   rows.push({at:v.in,tm:hm(v.in)+' – '+(v.out?hm(v.out):''),op:!v.out,who:v.n,p:p,site:p.id==='etc0'?v.site||p.name:p.name,tx:mine.map(r=>r.t.trim()).concat(v.memo?[v.memo]:[]),tk:tk,x:i?[]:xs,v:v,R:mine})});
  const rest=R.filter(r=>!used.has(r));if(rest.length)rows.push({at:'~',tm:'',who:'',p:p,site:p.name,tx:rest.map(r=>r.t.trim()),x:[],R:rest})});
 rows.sort((a,b)=>a.at<b.at?-1:a.at>b.at?1:0);
 return{rows:rows,site:sites.size,ph:PH.length,x:X,min:min,open:open}}
const drMS=x=>x.mt.map(l=>[l.n+(l.md?' '+l.md:''),l.q?(/^(個|本|台|枚|箇所|セット)$/.test(l.u)?'×'+l.q:l.q+l.u):'']);
const drML=x=>x.mt.map(l=>l.n+(l.md?' '+l.md:'')+(l.q?' '+l.q+l.u:'')),drD=d=>{const x=new Date(d+'T00:00:00');return x.getFullYear()+'年'+(x.getMonth()+1)+'月'+x.getDate()+'日('+'日月火水木金土'[x.getDay()]+')'};
/* 直せる人: 管理者と事務員はいつでも全部。本人は、事務所の確認が済むまで自分の作業内容を(時刻は管理者と事務員だけ) */
const drCan=(r,d,n)=>{if(!r)return false;if(canCk())return true;const w=r.v?r.who:n;if(!w||!drSame(w,drMe())||(r.v&&!canV(r.v)))return false;const g=drGet(d,w);return !(g&&g.ca)};
const drBody=r=>r.x.filter(x=>x.n).map(x=>x.n+(x.pl?'('+x.pl+')':'')).concat(r.tx),drTM=m=>[Math.floor(m/60),m%60];
function drOpen(d0,w0){
 if(document.getElementById('drv'))return;let d=d0||today(),W=w0===undefined?me0():w0;const o=document.createElement('div');o.className='mdl drm';o.innerHTML="<div id='drv'></div>";document.body.appendChild(o);const E=o.firstChild;/* スマホの「戻る」で、アプリの外ではなくホームへ */let hp=0;try{history.pushState({s:HSID,i:HI},'');hp=1}catch(e){}
 const op=new Set(),own=()=>W?drSame(W,drMe()):!CLOUDX,P={cal:"<rect x='4' y='5' width='16' height='15.5' rx='2.5'/><path d='M4 9.8h16M8 3v4M16 3v4'/>",doc:"<rect x='5' y='3.5' width='14' height='17' rx='3'/><path d='M9 8.5h6M9 12h6M9 15.5h4'/>",hat:"<path d='M4.8 15.2V14a7.2 7.2 0 0 1 4.7-6.7M19.2 15.2V14a7.2 7.2 0 0 0-4.7-6.7M9.5 12V6.6a1.1 1.1 0 0 1 1.1-1.1h2.8a1.1 1.1 0 0 1 1.1 1.1V12M12 5.5V11'/><path d='M4.8 15.2q7.2 2.4 14.4 0 1.8.3 1.8 1.4 0 2.4-9 2.4t-9-2.4q0-1.1 1.8-1.4Z'/>",cam:"<path d='M4 8.5A1.5 1.5 0 0 1 5.5 7H8l1.5-2.5h5L16 7h2.5A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5Z'/><circle cx='12' cy='12.8' r='3.4'/>",wr:"<path d='M14.5 6.2a4.5 4.5 0 0 1 5.6-1.4l-2.9 2.9.3 1.8 1.8.3 2.4-2.4a4.5 4.5 0 0 1-6 5.4L8.4 20a2.2 2.2 0 0 1-3.1-3.1l7.2-7.2a4.5 4.5 0 0 1 2-3.5Z'/>",clk:"<circle cx='12' cy='12' r='8.5'/><path d='M12 7v5.2l3 1.8'/>",pin:"<path d='M12 21s6.5-6 6.5-11a6.5 6.5 0 0 0-13 0c0 5 6.5 11 6.5 11Z'/><circle cx='12' cy='10' r='2.3'/>",box:"<path d='M12 3.5l8 4.3v8.4l-8 4.3-8-4.3V7.8ZM4 7.8l8 4.4 8-4.4M12 12.2v8.3'/>"};
 const draw=()=>{if(!o.isConnected)return;const y=E.scrollTop,z0=ensureDay(d);
  const D=drData(d,W),g=drGet(d,W||drMe()),one=!!W||!CLOUDX,ck=one&&g&&g.ca,ed=D.rows.some(r=>drCan(r,d,W)),t0=d===today();let ps='',pw='';
  E.innerHTML=`<div class='drh'><button type='button' data-dr='x' aria-label='戻る'>${hIC("<path d='M15 5l-7 7 7 7'/>")}</button><b>${hIC(P.doc)}作業日報</b><button type='button' data-dr='m' aria-label='メニュー'>${hIC("<path d='M5 12h.01M12 12h.01M19 12h.01' stroke-width='3.4'/>")}</button></div>
 <div class='drb'><div class='drd'><label>${hIC(P.cal)}<span><b>${drD(d)}${hIC("<path d='M6 9l6 6 6-6'/>")}</b><small>若山電設 ｜ ${W?esc(W)+'さん':CLOUDX?'全員の分':'ゲストさん'}${own()&&roleN()?'（'+roleN()+'）':''}</small></span><input type='date' value='${d}' aria-label='日付を選ぶ'></label>${one?`<em class='${g?'ok':'ng'}'>${ck?'確認済み':g?'確定済み':'未確定'}</em>`:''}</div>
 ${ldNote(d)}
 <div class='drc'><div>${hIC(P.hat)}<span>作業現場<b>${D.site}<i>件</i></b></span></div><div>${hIC(P.cam)}<span>写真<b>${D.ph}<i>枚</i></b></span></div></div>${one?atLn(d,W||drMe()):''}
 <div class='drt'><h2>${hIC(P.doc)}${t0?'本日':''}の作業記録</h2>${t0&&own()?"<button type='button' data-dr='a'>＋ 記録を追加</button>":''}</div>
 ${ed?`<div class='dre'>${lic('pen','sm')}行を押すと、作業内容${canCk()?'と時間':''}を直せます</div>`:''}${g&&one&&g.ea?`<div class='dre'>${esc(g.en)}さんが ${dt(g.ea)} ${hm(g.ea)} に直しました</div>`:''}<div class='drl'><div class='drr hd'><span>${hIC(P.clk)}時間</span><span>${hIC(P.pin)}現場・作業内容</span></div>${D.rows.map((r,ri)=>{const sm=ps===r.site&&pw===r.who;ps=r.site;pw=r.who;const B0=drBody(r),B=B0.length?B0:r.x.map(x=>x.k+' '+drMS(x).map(t=>t.filter(Boolean).join(' ')).join('、'));return `<div class='drr ${op.has(r.k=[r.at,r.site,r.who].join())?'op':''}' data-dro='${esc(r.k)}' data-dri='${ri}'><span class='tm'><u></u>${r.tm?`<b>${r.tm}${r.op?'<small>入場中</small>':''}</b>`:'<b>—</b>'}${!W&&r.who?`<small>${esc(r.who)}</small>`:''}</span><span><b>${sm?'同上':esc(r.site)}</b>${B.length?B.map(t=>`<small>${esc(t)}</small>`).join(''):r.tk&&r.tk.length?`<small>工程: ${esc(r.tk.join('、'))}</small>`:drCan(r,d,W)?"<small class='adw'>＋ 作業内容を入力</small>":"<small class='no'>作業内容はまだありません</small>"}</span></div>`}).join('')||`<div class='drn'>この日の記録はありません${t0&&own()?'<br>入場するか「記録を追加」で入れます':''}</div>`}</div>
</div>
 <div class='drf${own()&&g&&!ck&&canCk()?' w2':''}'>${ck?`<button type='button' data-dr='c' class='p dn' ${canCk()?'':'disabled'}>${hIC("<circle cx='12' cy='12' r='8.7'/><path d='M8.3 12.3l2.6 2.6 5-5.4'/>")}${esc(cut(g.cn,8))}さんが確認済み ${hm(g.ca)}</button>`:`${own()?`<button type='button' data-dr='g' class='p${g?' dn':''}' ${d>today()?'disabled':''}>${hIC("<circle cx='12' cy='12' r='8.7'/><path d='M8.3 12.3l2.6 2.6 5-5.4'/>")}${g?'確定済み '+hm(g.at):'日報を確定する'}</button>`:!g||!canCk()?`<button type='button' class='p dn' disabled>${W?esc(cut(W,8))+'さん '+(g?'確定 '+hm(g.at):'未確定'):'全員の分'}</button>`:''}${one&&g&&canCk()?`<button type='button' data-dr='c' class='p'>内容を確認した</button>`:''}`}</div>`;E.scrollTop=y;E._R=D.rows;
  E.querySelector('.drd input').onchange=e=>{const v=e.target.value;if(dx(v)){d=v;E.scrollTop=0;draw()}}};
 window.DRV=draw;o._x=()=>{o.remove();window.DRV=null;if((st.t==='list'||st.t==='att')&&!st.pid)render()};draw();
 E.onclick=e=>{const b=e.target.closest('[data-dr]');if(!b){/* 行を押すと、省いた文字まで全部見える */const q=e.target.closest('[data-dro]');if(q&&drCan(E._R[+q.dataset.dri],d,W)){const z=E._R[+q.dataset.dri];drEdit(z,d,W||z.who||drMe());return}if(q){const k=q.dataset.dro;op.has(k)?op.delete(k):op.add(k);q.classList.toggle('op')}return}if(b.disabled)return;const k=b.dataset.dr;
  if(k==='x'){if(hp){HIGN++;try{history.back()}catch(x){HIGN--}}o._x()}
  else if(k==='a'){const L=S.filter(p=>p.id!=='etc0'&&!isArc(p)&&p.status!=='完工').sort((a,b)=>inToday(b)-inToday(a));sheet('drq','どの現場の記録ですか？',L.map(p=>shB(p.id,esc(pnm(p)),inToday(p)?'本日の現場':'')).join('')||"<div class='pemp'>現場がありません</div>",(i,s)=>{s.remove();quick(S.find(p=>String(p.id)===i).id)})}
  else if(k==='c'){if(!canCk()||!meOK())return;const f=()=>{const g=drGet(d,W||drMe()),p=S.find(x=>x.id==='etc0');return g&&p&&p[g.k]},w=f();if(!w)return;if(w.ca)askOK('確認を取り消しますか?','「確定済み」に戻ります。直した内容はそのまま残ります。','取り消す',()=>{const w=f();if(!w)return;delete w.cn;delete w.ca;save();draw();msgS('確認を取り消しました')});else{w.cn=drMe();w.ca=new Date().toISOString();save();draw();msgS('確認しました。行を押すと直せます')}}
  else if(k==='g'){const g=drGet(d,W||drMe());if(g&&g.ca)return;if(g)askOK('確定を取り消しますか?','「未確定」に戻ります。記録は消えません。','取り消す',()=>{const p=S.find(x=>x.id==='etc0');if(!p||!p[g.k])return;delete p[g.k];save();draw();msgS('確定を取り消しました')});
   else{const D=drData(d,W);askOK('日報を確定しますか?',drD(d)+'<br>'+(D.rows.length?'作業時間 '+drTM(D.min)[0]+'時間'+drTM(D.min)[1]+'分・現場 '+D.site+'件':'<b style="color:#b45309">⚠ この日の記録がまだありません。</b>')+(D.open?'<br><b style="color:#b45309">⚠ まだ入場中です。退場してからの確定がおすすめです。</b>':''),'確定する',()=>drSend(d,draw))}}
  else if(k==='m')sheet('drq','日報のメニュー',shB('me','自分の日報')+shB('all','全員の分をまとめて見る')+(canCk()?shB('st','みんなの確定状況','だれが確定したかを見ます'):''),(i,s)=>{s.remove();if(i==='st'){const N=new Map();people().concat(S.flatMap(p=>(p.visits||[]).filter(v=>ld(v.in)===d).map(v=>v.n))).forEach(n=>{if(n&&!N.has(nmK(n)))N.set(nmK(n),n)});
     sheet('drq',(d===today()?'本日':drD(d))+'の確定状況',[...N.values()].map(n=>{const g=drGet(d,n),z=drData(d,n),[h,m]=drTM(z.min);return[g?1:z.rows.length?0:2,shB(n,"<i class='drs "+(g&&g.ca?'a':g?'b':z.rows.length?'c':'')+"'></i>"+esc(n),(g?(g.ca?'確認済み '+hm(g.ca):'確定済み '+hm(g.at)+'・確認待ち'):'未確定')+(z.rows.length?'・作業 '+h+'時間'+m+'分':'・この日の記録なし'))]}).sort((a,b)=>a[0]-b[0]).map(x=>x[1]).join(''),(n,q)=>{q.remove();W=n;E.scrollTop=0;draw()});return}W=i==='me'?me0():'';E.scrollTop=0;draw()})}}
function drSend(d,cb){if(!meOK())return;if(ldg()){msg('まだ読み込み中です');return}let p=S.find(x=>x.id==='etc0');if(!p){p={id:'etc0',cv:'e:🧰',name:'登録外の現場(応援など)',addr:'',status:'施工中',start:today(),end:today(),tasks:[],docs:[],reports:[],photos:[],visits:[],members:[]};S.push(p)}
 /* 古い印は、たまらないように片付ける */const old=dAdd(today(),-180);Object.keys(p).forEach(k=>{const m=DRK.exec(k);if(m&&m[1]<old)delete p[k]});p['dr_'+d+'_'+(window.MYUID||'me').replace(/[^\w-]/g,'')]={n:drMe(),at:new Date().toISOString()};save();cb&&cb();msgS('日報を確定しました')}
/* 日報の1行を直す。もとの記録(入退場・報告)をそのまま直すので、勤怠や案件の画面にも同じ内容が出る */
function drEdit(r,d,n){if(!drCan(r,d,n)||document.getElementById('fdr'))return;const v=r.v,ct=canCk(),v0=v&&[v.in,v.out||'',v.memo||''].join('|'),pid=r.p.id,K=r.R.map(x=>txK('rep',x)),o=document.createElement('div');o.className='mdl xwd';o._x=()=>o.remove();
 o.innerHTML=`<form id='fdr' class='zc'><div class='fhd'><b style='font-size:16px'>記録を直す</b><button type='button' class='chip' data-x='1'>✕ 閉じる</button></div><div class='dre'>${esc(r.who||n)}さん・${esc(r.site)}</div>${v&&!ct?`<div class='dre'>${r.tm}${v.out?'':' 入場中'}(時間のまちがいは、管理者に伝えてください)</div>`:v?`<label>入場</label><input type='datetime-local' name='i' required value='${lv(v.in)}'><label>退場${v.out?'':'(まだ入場中です)'}</label><input type='datetime-local' name='o' ${v.out?'required':''} value='${v.out?lv(v.out):''}'>`:''}${r.R.map((x,i)=>`<label>作業内容${r.R.length>1?i+1:''}</label><textarea name='t${i}' rows='4' required maxlength='5000'>${esc(x.t)}</textarea>`).join('')}${v&&(v.memo||!r.R.length)?`<label>作業内容${r.R.length?'のメモ':''}</label><textarea name='m' rows='4' maxlength='300' placeholder='例: 1階の配線、照明の取付'>${esc(v.memo||'')}</textarea>`:''}${r.x.map(x=>`<button type='button' class='btn' data-ex1='${esc(x.id)}' style='width:100%;margin-top:12px'>${esc(x.k)}「${esc(cut(xwT(x),20))}」を直す</button>`).join('')}<button class='btn p' style='width:100%;margin-top:16px'>保存</button><div style='height:12px'></div></form>`;
 document.body.appendChild(o);const f=o.firstChild;f.querySelector('[data-x]').onclick=o._x;f.querySelectorAll('[data-ex1]').forEach(b=>b.onclick=()=>{const x=xwX(pid,b.dataset.ex1);o.remove();if(x)xwForm(pid,x);else msg('この記録は、もう消されています')});
 f.onsubmit=e=>{e.preventDefault();e.stopPropagation();if(!meOK())return;const g=drGet(d,n);if(!drCan(r,d,n)){msg('事務所の確認が済んだため、直せません。管理者に伝えてください');return}
  const p=S.find(x=>x.id===pid),w=v&&p&&(p.visits||[]).find(x=>String(x.id)===String(v.id)),J=p?K.map(k=>txF(p,'rep',k)):[];if(!p||(v&&!w)||J.some(j=>j<0)){msg('ほかの人が直したか消しました。閉じて、もう一度開いてください');return}
  const E=f.elements,T=K.map((_,i)=>E['t'+i].value.trim());if(T.some(t=>!t)){msg('作業内容が空です');return}
  if(w&&[w.in,w.out||'',w.memo||''].join('|')!==v0){msg('開いている間に、この記録がほかで直されました。閉じて、もう一度開いてください',5000);return}
  if(w&&ct&&E.o.value&&new Date(E.o.value)-new Date(E.i.value)>864e5){msg('入場から退場までが24時間を超えています。日付を確かめてください',5000);return}
  if(w&&ct){const a=E.i.value,b=E.o.value;if(b&&new Date(b)<new Date(a)){msg('退場が入場より前です');return}/* 触っていない時刻は、秒まで元のまま */if(a!==lv(w.in))w.in=new Date(a).toISOString();if(b!==(w.out?lv(w.out):''))w.out=b?new Date(b).toISOString():null}if(w&&E.m)w.memo=E.m.value.trim();
  J.forEach((j,i)=>{p.reports[j].t=T[i]});const z=S.find(x=>x.id==='etc0');if(g&&z&&z[g.k]&&!drSame(n,drMe())){z[g.k].en=drMe();z[g.k].ea=new Date().toISOString()}
  o.remove();save();render();if(window.DRV)DRV();msgS('記録を直しました')}}
/* 配色。この端末だけの設定。白い配色を選んだら明るい画面、TANEグリーンなら暗い画面にする(あとから明るさだけ変えられる) */
const CLRS=[['w','TANEホワイト','白と深い緑','#F4F6F5','#FFFFFF','#267358'],['','TANEグリーン','暗い画面・深い緑','#151917','#222824','#4E7C65'],['a','ナチュラルホワイト','清潔・自然','#F5F7F3','#FFFFFF','#468253'],['b','モダンセージ','上品・落ち着き','#F2F5F4','#FFFFFF','#507E71'],['c','ウォームアイボリー','やわらかい','#F7F5EF','#FFFFFF','#677B55'],['d','クリーンブルー','信頼感・清潔','#F3F6FA','#FFFFFF','#4F79A4']];
const clN=()=>document.documentElement.dataset.cl||(document.documentElement.classList.contains('dk')?'':'w');
const clH=()=>`<div class='clg'>${CLRS.map(c=>`<button type='button' data-clv='${c[0]}' class='${c[0]===clN()?'on':''}' aria-pressed='${c[0]===clN()}'><i style='background:${c[3]};--b:${c[4]};--m:${c[5]}'></i><span>${c[1]}<small>${c[2]}</small></span></button>`).join('')}</div>`;
const setCL=k=>{const h=document.documentElement,c=k==='w'?'':k;if(c)h.dataset.cl=c;else delete h.dataset.cl;try{localStorage.setItem('wk-cl',c)}catch(e){}setDK(!k)};
const clUp=()=>document.querySelectorAll('[data-clv]').forEach(x=>{const on=x.dataset.clv===clN();x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)});
document.addEventListener('click',e=>{const b=e.target.closest('[data-clv]');if(!b)return;setCL(b.dataset.clv);clUp();const dk=document.documentElement.classList.contains('dk');document.querySelectorAll('.hsg [data-sh=d1]').forEach(x=>x.classList.toggle('on',dk));document.querySelectorAll('.hsg [data-sh=d0]').forEach(x=>x.classList.toggle('on',!dk))});
const setDK=v=>{document.documentElement.classList.toggle('dk',v);try{localStorage.setItem('wk-dk',v?'1':'0')}catch(e){}};
document.addEventListener('click',e=>{const t=q=>e.target.closest&&e.target.closest(q);let b;
 if(t('[data-hnt]'))ntOpen();else if(t('[data-hpm]'))meOpen();else if(t('[data-hfl]')){st.flt=!st.flt;render()}
 else if(b=t('[data-hc]')){const k=b.dataset.hc;st.g='';st.pg=false;st.ys=[];st.ms=[];if(k==='td'){st.ftd=st.ftd?0:1;st.f='すべて'}else{st.ftd=0;st.f=st.f===k?'すべて':k}render()}
 else if(t('.hmf [data-f],[data-clr],[data-ypast],[data-ynow]')&&st.ftd){st.ftd=0;render()}});
/* 長い一覧は、見える分だけ先に描き、下へ進むと続きを足す */
const LZN=40;let LZO=null;
const lzOff=()=>{if(LZO){LZO.disconnect();LZO=null}};
function lzRun(box,L,draw,n0,save){lzOff();if(!box)return;let n=Math.max(LZN,n0||0);if(n>=L.length)return;const s=document.createElement('div');s.className='lzs';box.after(s);const more=()=>{const a=L.slice(n,n+LZN);n+=a.length;save&&save(n);box.insertAdjacentHTML('beforeend',a.map(draw).join(''));if(n>=L.length){lzOff();s.remove()}};
 if(!window.IntersectionObserver){while(n<L.length)more();return}LZO=new IntersectionObserver(e=>{if(!e.some(x=>x.isIntersecting))return;more();if(LZO){LZO.unobserve(s);LZO.observe(s)}},{rootMargin:'900px 0px'});LZO.observe(s)}
const schT=p=>[p.name,p.addr].concat((p.members||[]).map(m=>m.n),(p.groups||[]).map(g=>g.leader),p.pic||'').join(' ').toLowerCase();
let LGV=null;
function listHTML(){LGV=null;lzOff();
 if(ldg())return ldHTML('現場');if(yOn())st.ftd=0;
 if(!fOK(st.f))st.f='すべて';
 const q=(st.q||'').toLowerCase();
 let L=S.filter(p=>p.id!=='etc0'&&(yOn()?ySel(p):!isArc(p)&&(st.f==='すべて'||p.status===st.f)&&(!st.ftd||inToday(p)))&&(!st.favOnly||FAV.includes(p.id))&&(!st.g||cgK(p)===st.g));
 const RC=st.sort==='rec'?new Map(L.map(p=>[p,recT(p)])):null,cm=cgL();
 const cmp={rec:(a,b)=>RC.get(a)<RC.get(b)?-1:RC.get(a)>RC.get(b)?1:(+a.id||0)-(+b.id||0),new:(a,b)=>(+a.id||0)-(+b.id||0),name:(a,b)=>String(a.name).localeCompare(String(b.name),'ja'),prog:(a,b)=>prog(a)-prog(b),stat:(a,b)=>STS.indexOf(a.status)-STS.indexOf(b.status)}[st.sort]||((a,b)=>0);
 L=L.slice().sort((a,b)=>st.asc?cmp(a,b):cmp(b,a));
 const card=p=>ioCard(p,cm),TD=tdOn()?L.filter(inToday):[],AL=L;if(TD.length)L=L.filter(p=>!TD.includes(p));
 const why=[st.g?'グループ「'+cgT(st.g)+'」だけ':'',st.ftd?'本日の現場だけ':'',st.favOnly?'★ お気に入りだけ':'',!yOn()&&st.f!=='すべて'?'状態「'+st.f+'」だけ':''].filter(Boolean),emp=`<div class="pemp" style="grid-column:1/-1"><b>表示できる現場がありません</b>${why.length?`<div>${esc(why.join('・'))}を表示しています</div><button type="button" class="btn" data-clr="1">しぼり込みを外す</button>`:''}</div>`,favb=st.favOnly?`<div class="favb"><span>★ 自分のお気に入りだけを表示中(ほかの人には見えません)</span><button type="button" data-favonly="1">外す</button></div>`:'';
 const fl=st.flt||yOn();
 return `${typeof CLOUDX==="undefined"||typeof EV==="undefined"||typeof lreq==="undefined"?"":homeTop()+(TD.length?`<section class="tdy" ${st.q?'hidden':''}><h2>本日の現場</h2>${TD.map(card).join('')}</section>`:'')}<div class="hml"><h2><button type="button" data-cgo="1" aria-haspopup="dialog" aria-label="案件一覧 グループを選ぶ">案件一覧${lic('down')}</button></h2><span class="cnt">${AL.length}件</span><button type="button" id="sqb" class="hib" aria-label="検索">${hIC("<circle cx='10.5' cy='10.5' r='6.5'/><path d='M15.5 15.5 20.5 20.5'/>")}</button><button type="button" class="hib ${fl?'on':''}" data-hfl="1" aria-label="並び替えと絞り込み">${hIC("<path d='M3.5 6.2h6.4M14.1 6.2h6.4M3.5 12h1.9M9.6 12h4.8M18.6 12h1.9M3.5 17.8h6.4M14.1 17.8h6.4'/><circle cx='12' cy='6.2' r='1.9'/><circle cx='7.5' cy='12' r='1.9'/><circle cx='16.5' cy='12' r='1.9'/><circle cx='12' cy='17.8' r='1.9'/>")}</button></div><button type="button" class="cgn" data-cgo="1" ${st.g?'':'hidden'} aria-label="いまのグループ: ${esc(cgT(st.g))}">${lic('layers')}<span>${esc(cgT(st.g))}</span></button>
 <div class="lbar hmq ${st.q?'sop':''}" ${st.q?'':'hidden'}><input id="sqi" class="sqi" maxlength="50" placeholder="現場名・住所・担当者で検索" value="${esc(st.q||'')}"><button type="button" class="sq sqx" id="sqx" aria-label="検索を閉じる">✕</button></div>
 ${fl?`<div class="hmp ${ADM()?'adz':''}">${ADM()?`<div class="hmz"><button type="button" data-cln="1">${hIC("<path d='M4.5 6.5h15M9.5 6.5V4h5v2.5M6.5 6.5l.7 13.5h9.6l.7-13.5M10 10.5v6M14 10.5v6'/>")}選んで削除</button></div>`:''}${yBar()}<div class="hm3"><label>${`<select id="sortsel" class="srt" aria-label="並び替え">${SORTS.map(x=>{const a=x[0]==='name'||x[0]==='stat';return (x[0]==='rec'?[false]:[a,!a]).map(u=>`<option value="${x[0]}|${u?1:0}" ${x[0]===st.sort&&!!st.asc===u?'selected':''}>${x[1]}${x[0]==='rec'?'':u?' ↑':' ↓'}</option>`).join('')}).join('')}</select>`}${hIC("<path d='M6 9.5l6 6 6-6'/>")}</label><button type="button" class="${st.favOnly?'on':''}" data-favonly="1">${hIC("<path d='M12 3.8l2.5 5.2 5.7.8-4.1 4 1 5.7L12 16.8l-5.1 2.7 1-5.7-4.1-4 5.7-.8Z'/>")}お気に入り</button></div></div>`:''}
 ${yOn()?'':`<div class="chips hmf">${["すべて",...STS].map(x=>`<button type="button" class="chip ${x===st.f&&!st.ftd?"on":""}" data-f="${x}">${x}</button>`).join("")}</div>`}
 ${favb}${yOn()?(L.length||!st.favOnly?yBody(L,card):emp):(LGV={L:L,A:AL,card:card,k:[st.g,st.f,st.ftd,st.favOnly,st.sort,st.asc,st.view].join()},st.lgk===LGV.k||(st.lgk=LGV.k,st.lgn=0),`<div class="grid ${st.view==='list'?'gl':''}">${L.slice(0,Math.max(LZN,st.lgn||0)).map(card).join('')||(TD.length?'<div class="tde">ほかの案件はありません</div>':emp)}</div>`)}`;
}
function listInit(){
 const i=document.getElementById('sqi');if(!i)return;
 const f=ev=>{/* 変換中は切らない */if(!(ev&&ev.isComposing)&&i.value.length>50)i.value=i.value.slice(0,50);st.q=i.value.slice(0,50);const q=i.value.trim().toLowerCase();let A,n=0;
  if(LGV){const g=document.querySelector('#app .grid');document.querySelectorAll('#app .lzs').forEach(x=>x.remove());A=LGV.A;const td=document.querySelector('#app .tdy');if(td)td.hidden=!!q;const R=q?A.filter(p=>schT(p).includes(q)):LGV.L;n=R.length;if(ev||q)g.innerHTML=R.slice(0,q?LZN:Math.max(LZN,st.lgn||0)).map(LGV.card).join('');lzRun(g,R,LGV.card,q?0:st.lgn,q?null:v=>{st.lgn=v})}
  else{A=[...document.querySelectorAll('#app .pc')];A.forEach(c=>{const ok=!q||c.dataset.s.includes(q);c.style.display=ok?'':'none';if(ok)n++})}
  document.querySelectorAll('#app .mg').forEach(m=>{const k=[...m.querySelectorAll('.pc')].filter(c=>c.style.display!=='none').length,t=m.querySelector('.mgh small');m.style.display=k?'':'none';if(t)t.textContent=k+'件'});
  const c=document.querySelector('#app .cnt');if(c)c.textContent=q?n+'件 / '+A.length+'件中':A.length+'件';
  let z=document.getElementById('snone');if(z)z.remove();
  if(q&&!n&&A.length){z=document.createElement('div');z.id='snone';z.className='pemp';z.innerHTML='<b></b><div></div><button type="button" class="btn" id="sqc">検索をやめて全部見る</button>';z.children[0].textContent='「'+i.value.trim()+'」は見つかりませんでした';z.children[1].textContent=yOn()||st.f!=='すべて'||st.favOnly||st.g?'いま表示している一覧の中だけを探しています':'現場名・住所・担当者名で探せます';document.querySelector('#app .hmq').after(z)}};
 /* 年度の一覧は全部を描いているので、続けて打っている間は最後の1回だけ探す */let ft=0;i.oninput=ev=>{clearTimeout(ft);if(ev&&ev.isComposing)return;if(LGV)f(ev||{});else ft=setTimeout(()=>f(ev||{}),60)};i.addEventListener('compositionend',()=>i.oninput({}));if(st.q||LGV)f();
 const sel=document.getElementById('sortsel');if(sel)sel.onchange=()=>{const v=sel.value.split('|');st.sort=v[0];st.asc=v[1]==='1';lvSave();render()};
}
document.addEventListener('click',e=>{
 if(st.t!=='list'||st.pid)return;
 const fv=e.target.closest('[data-fav]');
 if(fv){e.stopPropagation();e.preventDefault();const id=+fv.dataset.fav,k=FAV.indexOf(id);if(k>=0)FAV.splice(k,1);else FAV.push(id);favSave();if(st.favOnly)render();else{fv.classList.toggle('on',k<0);fv.textContent=k<0?'★':'☆'}if(k<0)msg('★ 自分のお気に入りに入れました。この端末だけの印で、ほかの人には見えません',4000);return}
 if(e.target.closest('#sqb,#sqx,#sqc')){e.stopPropagation();const i=document.getElementById('sqi'),B=i.closest('.lbar'),op=!!e.target.closest('#sqb')&&B.hidden;B.hidden=!op;B.classList.toggle('sop',op);if(op)i.focus();else{i.value='';i.blur();i.oninput()}return}
 if(e.target.closest('[data-clr]')){e.stopPropagation();st.favOnly=false;st.g='';st.f='すべて';render();return}
 const fo=e.target.closest('[data-favonly]');if(fo){e.stopPropagation();st.favOnly=!st.favOnly;lvSave();render();return}
 const vw=e.target.closest('[data-view]');if(vw){e.stopPropagation();st.view=vw.dataset.view;lvSave();render();return}
 if(e.target.closest('[data-asc]')){e.stopPropagation();st.asc=!st.asc;lvSave();render()}
},true);
const TCOL=['#1f8a65','#2f7fd6','#e8851c','#d6453d','#8e4fc2','#0fa3b8','#c2578a','#8a6a3a','#6f8f1f','#555f6b'];
const tcol=c=>TCOL.indexOf(c)>=0?c:TCOL[0];
/* 表紙の写真は1回だけ画像に直して使い回す(一覧を描くたびに長い文字を読み直さない) */
const CVU=new Map();
function cvU(v){let u=CVU.get(v);if(u)return u;try{const b=atob(v.slice(v.indexOf(',')+1)),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);u=URL.createObjectURL(new Blob([a],{type:'image/jpeg'}))}catch(e){return v}
 if(CVU.size>800){const k=CVU.keys().next().value;URL.revokeObjectURL(CVU.get(k));CVU.delete(k)}CVU.set(v,u);return u}
function cvOk(v){return typeof v==='string'&&(CVU.has(v)||/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(v)&&v.length<900000)}
function okMap(v){return typeof v==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(v)&&v.length<650000}
async function mapFromFile(f){
 let src,w,h,rel=()=>{};
 if(f.type==='application/pdf'||/\.pdf$/i.test(f.name)){await loadPdfJs();const doc=await pdfjsLib.getDocument({data:await f.arrayBuffer(),isEvalSupported:false}).promise,pg=await doc.getPage(1),v0=pg.getViewport({scale:1}),vp=pg.getViewport({scale:1600/Math.max(v0.width,v0.height)}),c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);await pg.render({canvasContext:x,viewport:vp}).promise;src=c;w=c.width;h=c.height}
 else{const u=URL.createObjectURL(f);src=await new Promise((ok,ng)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ng(new Error('img'));i.src=u});w=src.naturalWidth;h=src.naturalHeight;rel=()=>URL.revokeObjectURL(u)}
 try{for(const mx of [1600,1400,1200,1000,800]){const k=Math.min(1,mx/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.imageSmoothingQuality='high';x.drawImage(src,0,0,c.width,c.height);const d=c.toDataURL('image/jpeg',.8);if(d.length<450000)return d}throw new Error('too big')}finally{rel()}
}
function cvStyle(v){return cvOk(v)?' style="background:var(--bdfe8e3,#dfe8e3) url('+cvU(v)+') center/cover no-repeat"':''}
function loadPdfJs(){return window.pdfjsLib?Promise.resolve():new Promise((ok,ng)=>{const sc=document.createElement('script');sc.src='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';sc.onload=()=>{pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';ok()};sc.onerror=()=>ng(new Error('pdf'));document.head.appendChild(sc)})}
function coverCanvas(src,w,h){const W=960,H=640,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.fillStyle='#fff';x.fillRect(0,0,W,H);const k=Math.max(W/w,H/h),dw=w*k,dh=h*k;let s0=src,sw=w,sh=h;while(sw>dw*2){const t=document.createElement('canvas');t.width=Math.round(sw/2);t.height=Math.round(sh/2);const tx=t.getContext('2d');tx.imageSmoothingQuality='high';tx.drawImage(s0,0,0,t.width,t.height);s0=t;sw=t.width;sh=t.height}x.drawImage(s0,0,0,sw,sh,(W-dw)/2,(H-dh)/2,dw,dh);let u='';for(const q of [.82,.72,.6,.48]){u=c.toDataURL('image/jpeg',q);if(u.length<230000)break}return u}
async function coverFromFile(f){
 if(f.type==='application/pdf'||/\.pdf$/i.test(f.name)){
  await loadPdfJs();const doc=await pdfjsLib.getDocument({data:await f.arrayBuffer(),isEvalSupported:false}).promise,pg=await doc.getPage(1),vp0=pg.getViewport({scale:1}),sc=1800/vp0.width,vp=pg.getViewport({scale:sc}),c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;await pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;return coverCanvas(c,c.width,c.height);
 }
 const url=URL.createObjectURL(f);
 try{const im=await new Promise((ok,ng)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ng(new Error('img'));i.src=url});return coverCanvas(im,im.naturalWidth,im.naturalHeight)}finally{URL.revokeObjectURL(url)}
}
/* 表紙の画像。無くても登録できる。箱を押すとスマホの標準の選択(撮影・写真・ファイル)が出る */
function cvPicker(box,onSet,v0){
 if(!box)return;let v=cvOk(v0)?v0:'',ms='';
 const draw=()=>{box.className='cvp0';box.innerHTML=(v?`<div class='cvpv'><img src='${v}' alt='表紙の写真'></div><div class='cvbt'><label class='btn'>${lic('image')}変更<input type='file' accept='image/*,application/pdf'></label><button type='button' class='btn' data-cvd='1'>${lic('trash')}削除</button></div>`:`<label class='cvem'>${lic('pic')}<span>写真・PDFを選択</span><input type='file' accept='image/*,application/pdf'></label><div class='cvbt'><label class='btn'>${lic('photos')}撮影<input type='file' accept='image/*' capture='environment'></label><label class='btn'>${lic('image')}写真<input type='file' accept='image/*'></label><label class='btn'>${lic('pdf')}PDF<input type='file' accept='application/pdf'></label></div>`)+`<small class='cvms' role='status'>${ms}</small>`;
  box.querySelectorAll('input').forEach(n=>n.onchange=async()=>{const f=n.files[0];if(!f)return;const m=box.querySelector('.cvms');m.textContent='読み込んでいます…';try{v=await coverFromFile(f);ms='';onSet(v)}catch(x){ms='読み込めませんでした。別の写真か、電波のよい所でお試しください'}if(box.isConnected)draw()});
  const d=box.querySelector('[data-cvd]');if(d)d.onclick=()=>{v='';ms='';onSet('e:🏠');draw()}};draw();
 return x=>{v=cvOk(x)?x:'';draw()};
}
window.cvEdit=function(p){
 const c0=cvOk(p.cv)?p.cv:'';let nv=c0;const w=document.createElement('div');w.className='cvw';w.style.cssText='position:fixed;left:0;top:0;right:0;bottom:0;z-index:200;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:20px';
 w.innerHTML='<div class="cvwb"><b>表紙の写真</b><div id="cvb2"></div><div class="a2"><button type="button" id="cvx" class="btn">やめる</button><button type="button" id="cvs" class="btn p" disabled>保存</button></div></div>';
 document.body.appendChild(w);const S1=w.querySelector('#cvs');cvPicker(w.querySelector('#cvb2'),v=>{nv=cvOk(v)?v:'';S1.disabled=nv===c0},p.cv);
 w.querySelector('#cvx').onclick=()=>w.remove();
 S1.onclick=()=>{p.cv=nv||'e:🏠';w.remove();try{save()}catch(e){}render()};
};
const dd=s=>(new Date(s)-new Date(today()))/864e5;
let st={t:"list",f:"すべて",pid:null,tab:"gantt"};
try{Object.assign(st,JSON.parse(localStorage.getItem('wk-lv')||'{}'))}catch(e){}
st.q='';st.ys=[];st.ms=[];st.pg=false;/* はじめの並びは「最近行った」。自分で選んだ並びは変えない */if(!st.v2&&(!st.sort||st.sort==='new')){st.sort='rec';st.asc=false}st.v2=1;st.asc=!!st.asc;st.view=st.view||'grid';st.favOnly=false;
const lvSave=()=>{try{localStorage.setItem('wk-lv',JSON.stringify({v2:1,sort:st.sort,asc:st.asc,view:st.view,favOnly:st.favOnly}))}catch(e){}};
let FAV=[];try{FAV=JSON.parse(localStorage.getItem('wk-fav')||'[]')}catch(e){}
const favSave=()=>{try{localStorage.setItem('wk-fav',JSON.stringify(FAV))}catch(e){}};
const STS=["契約前","着工前","進行中","完工"];
const fOK=f=>f==="すべて"||STS.includes(f);
const prog=p=>{const t=p.tasks.length;return t?Math.round(p.tasks.filter(x=>x.done).length/t*100):0};
function render(){
 stNote();
 document.querySelectorAll("nav button").forEach(b=>b.classList.toggle("on",b.dataset.t===(st.pid?"list":st.t)));
 const h=$("#hd"),a=$("#app");
 if(st.pid){const p=S.find(x=>x.id===st.pid);return detail(p,h,a)}
 if(st.t==="list"){h.innerHTML='<span class="logo"><svg width="32" height="27" aria-hidden="true" viewBox="180 285 645 540"><defs><linearGradient id="ta1" gradientUnits="userSpaceOnUse" x1="470" y1="600" x2="780" y2="320"><stop offset="0" stop-color="#1d5a2b"/><stop offset=".3" stop-color="#1f622b"/><stop offset=".75" stop-color="#3f962c"/></linearGradient><linearGradient id="tb1" gradientUnits="userSpaceOnUse" x1="530" y1="520" x2="790" y2="330"><stop offset="0" stop-color="#2f7d26"/><stop offset="1" stop-color="#419a2d"/></linearGradient></defs><g fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round"><path d="M462 574C330 585 232 520 217 402C330 385 440 430 484 560" fill="#e6ee80" stroke="#4aa930"/><path d="M500 512C545 385 640 322 785 325C775 450 680 535 520 514Z" fill="#eef1cc" stroke="none"/><path d="M785 325C775 450 680 525 530 515" stroke="url(#tb1)"/><path d="M488 788V565C492 415 610 317 785 325" stroke="url(#ta1)"/></g></svg></span><span class="bt"><b class="rl">TANE<i>タネ</i></b><small class="rs">人と仕事が、育つ。</small></span>';
  a.innerHTML=unHTML()+listHTML();listInit();
 }else if(st.t==='cal'){calView(h,a)}else if(st.t==='att'){attView(h,a)}else if(st.t==='adm'){admView(h,a)}else if(st.t==='xw'){xwView(h,a)}else if(st.t==='map'){mapView(h,a)}else if(st.t==="today"){h.innerHTML="今日の予定 "+today();
  const items=[];S.forEach(p=>p.tasks.forEach(t=>{if(!t.done&&t.s<=today()&&t.e>=today())items.push([p,t])}));
  const late=[];S.forEach(p=>p.tasks.forEach(t=>{if(!t.done&&t.e<today())late.push([p,t])}));
  const li=(arr)=>arr.map(([p,t])=>`<div class="row" data-p="${esc(p.id)}"><div>${esc(t.n)}<small>${esc(p.name)}・${esc(t.s)}〜${esc(t.e)}</small></div></div>`).join("")||`<div class="row"><small>なし</small></div>`;
  a.innerHTML=`<div class="sec"><h3>本日の作業</h3>${li(items)}<h3>遅れている作業</h3>${li(late)}<h3>20時の日報</h3><div class="row"><small>各案件の「報告」タブから今日の報告を追加できます。</small></div></div>`;
 }else{h.innerHTML=hdT('案件追加');
  a.innerHTML=`<form id="fp" class="fpg" novalidate><div id="fpn"></div>
  <section class="fps"><h3>${lic('build')}基本情報</h3><label for="fp1">案件名<em class="rq1">必須</em><i class="cnt1" id="fpc">0/50</i></label><input id="fp1" name="name" maxlength="50" autocomplete="off" enterkeyhint="next" placeholder="例: 井川様邸 新築工事"><label for="cgs">取引先・グループ<em>任意</em></label>${cgS(st.g&&st.g!=='-'?cgT(st.g):'')}<label for="fp2">住所<em>任意</em></label><input id="fp2" name="addr" autocomplete="off" enterkeyhint="done" placeholder="例: 大分県中津市〇〇"><label>進捗状態</label><div class="fpr">${STS.map((s,i)=>`<label><input type="radio" name="status" value="${s}" ${i?'':'checked'}><span>${s}</span></label>`).join('')}</div></section>
  <section class="fps"><h3>${lic('pic')}表紙画像<em>任意</em></h3><div id="cvbox"></div></section>
  <section class="fps"><h3>${lic('gantt')}工事日程</h3><div class="fp2"><div><label for="fp3">着工日</label><input id="fp3" type="date" name="start" value="${today()}"></div><div><label for="fp4">完成予定日</label><input id="fp4" type="date" name="end" value="${D(120)}"></div></div></section>
  <div class="pbar"><button class="btn p">案件を登録する</button></div></form>`;
  window.NEWCV='e:🏠';window.CVSET=cvPicker($("#cvbox"),v=>{window.NEWCV=v;fpKeep()});
  addInit();
 }
}
/* 入場中の人のグループは、今の割り当てで見る。退場済みは記録した時のまま */
/* 今あるグループだけを所属として扱う(ゴミ箱に入れたグループの名前は出さない) */
const gHas=(p,g)=>!!g&&(p.groups||[]).some(x=>x.name===g),mG=(p,m)=>m&&gHas(p,m.g)?m.g:'';
const vG=(p,v)=>{if(v.out)return v.g||'';const m=(p.members||[]).find(m=>nmK(m.n)===nmK(v.n));return m?mG(p,m):gHas(p,v.g)?v.g:''};
/* 入退場の履歴: 記録のある日だけを前後に移動する */
const vDays=p=>[...new Set((p.visits||[]).filter(v=>v.in&&v.out).map(v=>ld(v.in)))].sort();
function vdBar(p){const D=vDays(p);if(!D.length)return '';const c=st.vday,pv=c?D.filter(d=>d<c).pop():D[D.length-1],nx=c?D.find(d=>d>c):'',w=c&&new Date(c+'T00:00:00');
 return `<div class='vdb'><button type='button' data-vday='${pv||''}' ${pv?'':'disabled'}>‹ 前の日</button><b>${c?(w.getMonth()+1)+'月'+w.getDate()+'日('+WK[w.getDay()]+')':'全部の日'}</b><button type='button' data-vday='${nx||''}' ${nx?'':'disabled'}>次の日 ›</button></div>${c?`<button type='button' class='btn vda' data-vday=''>全部の日を見る</button>`:''}`}
/* 自分がいま入場中の記録。入場中は、どの現場でも入場ボタンを出さない */
function myIn(){let me=MYN();if(!me){try{me=localStorage.getItem('genba-me')||''}catch(e){}}me=me||'自分';
 for(const q of S)for(const v of q.visits||[])if(!v.out&&(CLOUD?!!v.uid&&v.uid===window.MYUID:v.n===me))return {p:q,v:v};return null}
/* 作業内容は、入退場の人の行を押したときに中で出す。置き場所は「報告」と同じなので、二重に書かなくてよい */
const vMe=v=>CLOUD?!!v.uid&&v.uid===window.MYUID:v.n===(myNm()||'自分'),myNm=()=>{let n=MYN();if(!n){try{n=localStorage.getItem('genba-me')||''}catch(e){}}return n};
const wkL=(p,v)=>{const d=ld(v.in);return (p.reports||[]).map((r,i)=>({r:r,i:i})).filter(x=>x.r.d===d&&(x.r.by?x.r.by===v.n:!CLOUD&&vMe(v)))};
const vwH=(p,v)=>{const n=wkL(p,v).length+(v.memo?1:0),o=st.vw===String(v.id);return `<small class='vwh'>作業内容${n?' '+n+'件':vMe(v)?'を書く':' なし'} ${o?'▲ 閉じる':'▼'}</small>`};
function vwB(p,v){if(st.vw!==String(v.id))return '';const d=ld(v.in),L=wkL(p,v),t=d===today()?'今日':(+d.slice(5,7))+'月'+(+d.slice(8))+'日';
 return `<div class='vwb'><b>📝 ${t}の作業内容</b>${v.memo?`<div class='row'><div style='white-space:pre-wrap;min-width:0;overflow-wrap:anywhere'>${esc(v.memo)}<small>退場のときに入力</small></div></div>`:''}${L.map(({r,i})=>`<div class='row'><div style='white-space:pre-wrap;min-width:0;overflow-wrap:anywhere'>${esc(r.t)}${ix(r.at)?`<small>${hm(r.at)}</small>`:''}</div><div style='flex:none'><button class='x' data-ex='rep|${i}' aria-label='直す'>✏️</button><button class='x' data-tx='rep|${i}' aria-label='消す'>🗑</button></div></div>`).join('')||(vMe(v)?'':"<div class='row'><small>まだ書かれていません</small></div>")}${vMe(v)?`<form id='fwk'><input type='hidden' name='d' value='${esc(d)}'><textarea name='t' rows='4' required maxlength='5000' aria-label='作業内容' placeholder='例: 2階の配線、コンセント取付 6か所' style='font-size:16px'></textarea><button class='btn p'>${L.length?'作業内容をもう1つ追加':'作業内容を保存'}</button><small>「報告」にも同じ内容が出ます。</small></form>`:''}</div>`}
/* 案件の追加。1件につき番号は1つ: 失敗して押し直しても、同じ案件として送る */
let ADDB=0,ADDID=0;const nmK=v=>String(v||'').normalize('NFKC').replace(/\s+/g,'').toLowerCase();
const unG=()=>{try{const a=JSON.parse(localStorage.getItem('wk-unsent')||'[]');return Array.isArray(a)?a.filter(x=>x&&x.id&&x.name):[]}catch(e){return[]}},unS=a=>{try{localStorage.setItem('wk-unsent',JSON.stringify(a.slice(-10)))}catch(e){}};
const unDel=id=>unS(unG().filter(x=>x.id!==id));
function addP(p,done){
 if(ADDB)return;ADDB=1;const q=JSON.parse(JSON.stringify(p));if(CLOUD)unS(unG().filter(x=>x.id!==p.id).concat(Object.assign({},q,{_t:Date.now()})));
 if(!S.some(x=>x.id===p.id))S.unshift(p);save();const n=Date.now(),wt=SVP.filter(x=>n-x.t<300).map(x=>x.p);
 Promise.race([Promise.all(wt),new Promise(r=>setTimeout(()=>r(null),16000))]).then(r=>{ADDB=0;/* 返事が遅いだけの案件の番号を、次の案件に使い回さない */if(!r){if(ADDID===p.id)ADDID=0;return}if(r.every(x=>x!==false)){unDel(p.id);if(ADDID===p.id)ADDID=0;return}
  S=S.filter(x=>x.id!==p.id);if(done)done(q)});
 Promise.all(wt).then(r=>{if(r.every(x=>x!==false))unDel(p.id)})}
/* 案件追加の書きかけ。ほかの画面へ移っても残し、登録できたら消す */
const fpKeep=()=>{const F=$('#fp');if(!F)return;const f=Object.fromEntries(new FormData(F)),on=String(f.name||'').trim()||String(f.addr||'').trim()||f.cg||cvOk(window.NEWCV);try{if(!on){localStorage.removeItem('wk-addd');return}const o={f:f,cv:cvOk(window.NEWCV)?window.NEWCV:''};try{localStorage.setItem('wk-addd',JSON.stringify(o))}catch(e){o.cv='';localStorage.setItem('wk-addd',JSON.stringify(o))}}catch(e){}},fpClr=()=>{try{localStorage.removeItem('wk-addd')}catch(e){}};
const fpFill=(f,cv)=>{const F=$('#fp');if(!F)return;for(const k in f)if(F.elements[k])F.elements[k].value=f[k];if(cvOk(cv)){window.NEWCV=cv;window.CVSET&&window.CVSET(cv)}F.oninput()};
function addInit(){const F=$('#fp');F.oninput=()=>{$('#fpc').textContent=F.elements.name.value.length+'/50';fpKeep()};F.onchange=F.oninput;
 try{const d=JSON.parse(localStorage.getItem('wk-addd')||'null');if(d&&d.f&&!ADDB){fpFill(d.f,d.cv);const n=$('#fpn');n.innerHTML="<div class='fpd'><span>入力の続きです</span><button type='button'>消して最初から</button></div>";n.querySelector('button').onclick=()=>{fpClr();ADDID=0;render();window.scrollTo(0,0)}}}catch(e){}
 F.onsubmit=e=>{e.preventDefault();if(ADDB){msg('前の案件を保存しています。少し待ってください');return}
  if(!F.elements.name.value.trim()){fErr(F.elements.name,'案件名を入れてください');return}if(F.elements.start.value&&F.elements.end.value&&F.elements.end.value<F.elements.start.value){fErr(F.elements.end,'完成予定日が着工日より前です');return}
  const f=Object.fromEntries(new FormData(F)),p={id:ADDID||Date.now(),cv:window.NEWCV||'e:🏠',name:String(f.name).trim(),cg:String(f.cg||''),addr:String(f.addr||'').trim(),status:f.status,start:f.start,end:f.end,tasks:[],docs:[{f:"01_決定図",c:0},{f:"03_施工図",c:0},{f:"未分類",c:0}],reports:[],hs:[hsE([{k:'new',a:'',b:''}])]};
  if(p.status==='完工')p.doneAt=p.end&&p.end<today()?p.end:today();ADDID=p.id;
  const go=()=>{addP(p,q=>{ADDID=q.id;st.t='add';st.pid=null;render();const g=$('#fp');if(g)fpFill(f,q.cv)});fpClr();if(st.g&&st.g!==cgK(p))st.g='';st.t='list';st.pid=null;render();msgS('案件を追加しました')},
   same=S.filter(x=>x.id!=='etc0'&&x.id!==p.id&&nmK(x.name)===nmK(p.name));
  if(same.length)askOK('同じ名前の案件があります','<b style="overflow-wrap:anywhere">'+esc(p.name)+'</b> は、もう '+same.length+'件あります。<br>'+same.slice(0,3).map(x=>esc((x.addr||'住所なし')+'・'+(x.status||''))).join('<br>')+'<br>別の案件としてもう1件追加しますか?','もう1件追加',go);else go()}}
/* 送れなかった案件は一覧の上に残し、もう一度送れるようにする */
const unHTML=()=>{if(!CLOUD||ldg())return'';const L=unG().filter(u=>!S.some(p=>String(p.id)===String(u.id))&&!(ADDB&&Date.now()-(u._t||0)<2e4));return L.map(u=>`<div class='lnote' style='margin:8px 12px;font-size:13px;color:var(--t17231e,#17231e)'><b>⚠ まだ保存できていない案件</b><div style='overflow-wrap:anywhere'>${esc(u.name)}</div><div style='display:flex;gap:8px;margin-top:6px'><button type='button' class='btn p' data-unr='${esc(u.id)}'>もう一度保存</button><button type='button' class='btn' data-unx='${esc(u.id)}'>取り消す</button></div></div>`).join('')};
document.addEventListener('click',e=>{const r=e.target.closest('[data-unr]'),x=e.target.closest('[data-unx]');if(!r&&!x)return;const u=unG().find(z=>String(z.id)===(r?r.dataset.unr:x.dataset.unx));if(!u)return;
 if(x){askOK('この案件を取り消しますか?','<b style="overflow-wrap:anywhere">'+esc(u.name)+'</b><br>入力した内容が消えます。','取り消す',()=>{unDel(u.id);render()});return}
 const p=Object.assign({},u);delete p._t;addP(p,()=>render());render();msgS('案件を追加しました')});
const picL=p=>`<datalist id="picl">${[...new Set((p?p.members||[]:[]).map(m=>m.n).concat(people()))].map(n=>`<option value="${esc(n)}">`).join('')}</datalist>`;
/* 日報タブの並び: 書いた日報と、退場時の作業内容を新しい順に(見せるだけで、二重には保存しない) */
const repL=p=>(p.reports||[]).map((r,i)=>({r,i,k:r.d+'|'+(ix(r.at)||'')})).concat((p.visits||[]).filter(v=>v.out&&v.memo).map(v=>({v,k:ld(v.in)+'|'+v.out}))).sort((a,b)=>a.k<b.k?1:a.k>b.k?-1:0);
document.addEventListener('click',e=>{const b=e.target.closest('[data-rpk]');if(!b)return;const t=b.closest('form').elements.t,L=t.value.split('\n').filter(x=>x.trim()),k=b.dataset.rpk,i=L.indexOf(k);if(i<0)L.push(k);else L.splice(i,1);t.value=L.join('\n');t.dispatchEvent(new Event('input',{bubbles:true}))});
document.addEventListener('input',e=>{const t=e.target;if(t.form&&t.form.id==='fr'&&t.name==='t')rpkS()});
const rpkS=()=>{const f=document.getElementById('fr');if(!f)return;const L=f.elements.t.value.split('\n');f.querySelectorAll('[data-rpk]').forEach(b=>{const o=L.includes(b.dataset.rpk);b.classList.toggle('on',o);b.setAttribute('aria-pressed',o)})};
function detail(p,h,a){
 const T0=PTAB.find(t=>t[0]===st.tab),fv=FAV.includes(p.id);h.innerHTML=`<button type="button" id="bk" aria-label="戻る">${lic('back')}</button><div class="pht"><b>${esc(p.name)||'(名前なし)'}</b>${T0&&!pMain(st.tab)?`<small>${T0[1]}</small>`:''}</div>${p.id==='etc0'?'':`<button type="button" class="pfv ${fv?'on':''}" data-pfv="1" aria-label="お気に入り" aria-pressed="${fv}">${lic('star')}</button>`}<button type="button" class="pmn" data-pmn="1" aria-label="設定メニュー">${lic('more')}</button>`;
 ['photos','money','members','chat','visits','groups'].forEach(k=>{p[k]=p[k]||[]});
 let body="";
 if(st.tab==="home"){body=homeHTML(p)}else if(st.tab==="gantt"){
  const pe=pEvents(p);
  const FT=`<form id="ft"><div class="fhd"><b>＋ 工程を追加</b><button type="button" class="chip" data-gclose="1">✕ 閉じる</button></div><label>色</label><div id="tcs" style="display:flex;gap:8px;flex-wrap:wrap">${TCOL.map((c,i)=>`<button type="button" data-tcs="${c}" style="width:34px;height:34px;border-radius:50%;border:3px solid ${i?"#fff":"#222"};background:${c};padding:0;box-shadow:0 1px 4px rgba(0,0,0,.25)"></button>`).join("")}</div><input type="hidden" name="col" value="${TCOL[0]}"><label>工程名</label><input name="n" required><label>開始日</label><input type="date" name="s" value="${today()}"><label>開始時間<em>任意</em></label><input type="time" name="st"><label>終了日</label><input type="date" name="e" value="${today()}"><label>終了時間<em>任意</em></label><input type="time" name="et"><button class="btn p">工程を追加</button></form>`;
  const LISTH=`<div class="sec">${st.fto?FT:`<button type="button" class="btn p" data-gadd="1" style="width:100%;margin:10px 0 8px">＋ 工程を追加する</button>`}
  ${p.tasks.map((t,i)=>`<div class="row ${t.done?'tdn':''}" style="border-left:6px solid ${tcol(t.col)}"><div><span class="tnm">${esc(t.n)}</span>${t.done?'<span class="tbd">完了</span>':''}<small>${gD(t)}</small></div><div class="gac"><button class="x" data-te="${i}" aria-label="工程を直す">✏️</button><button class="x" data-tcol="${i}" title="色を変える" style="color:${tcol(t.col)}">●</button><button class="x" data-done="${i}">${t.done?"✅":"⬜"}</button><button class="x" data-tx="task|${i}" aria-label="消す">🗑</button></div></div>`).join("")}
  ${pe.map(t=>`<div class="row" data-gocal="${esc(t.s)}" style="border-left:6px solid ${esc(t.col)};cursor:pointer"><div>${esc(t.n)}<span class="badge b" style="background:${esc(t.col)}">カレンダー</span><small>${gD(t)}${t.who?'・'+esc(t.who):''}</small></div><div style="color:var(--sub);font-size:20px">›</div></div>`).join("")}
</div>`;
  body=gtHead(p)+(st.gv==='list'?LISTH:ganttChart(p,pe));
 }else if(st.tab==="docs"){
  body=`<div class="sec">${p.docs.map(d=>`<div class="row"><div>📁 ${esc(d.f)}<small>${esc(d.c)}項目</small></div><button class="x" data-up="${esc(d.f)}">＋</button></div>`).join("")}<form id="fd"><label>フォルダ名</label><input name="f" required><button class="btn p">フォルダ追加</button></form></div>`;
 }else if(st.tab==='visits'){
  const mi=myIn(),miH=!!mi&&mi.p.id===p.id,open=p.visits.filter(v=>!v.out),gb=v=>vG(p,v)?`<span class='badge b'>${esc(vG(p,v))}</span>`:'';
  body=`<div class='sec'>${mi?'':`<div class='row'><small>入場・退場は、案件一覧のボタンで行います。</small></div>`}${mi&&!miH&&!CLOUD?`<div class='row'><div><b>「${esc(mi.v.site||mi.p.name)}」に入場中です</b><small>この現場に入るときは、先にそちらを退場してください。</small></div></div>`:''}<h3>現在入場中</h3>${open.map(v=>`<div class='row'><div class='vwt' role='button' data-vw='${esc(v.id)}'>${esc(v.n)}${gb(v)}<span class='badge g'>入場中</span><small>${hm(v.in)} 〜 (${dur(v.in,new Date().toISOString())})</small>${vwH(p,v)}</div>${vMe(v)?`<small>退場は案件一覧から</small>`:canV(v)?`<button class='btn' data-vo='${esc(v.id)}'>退場</button>`:`<small>本人のみ操作可</small>`}</div>${vwB(p,v)}`).join('')||`<div class='row'><small>いません</small></div>`}<h3>入退場履歴</h3>${vdBar(p)}${p.visits.filter(v=>v.out&&(!st.vday||ld(v.in)===st.vday)).map(v=>`<div class='row'><div class='vwt' role='button' data-vw='${esc(v.id)}'>${esc(v.n)}${gb(v)}<small>${dt(v.in)} ${hm(v.in)} 〜 ${hm(v.out)}(滞在 ${dur(v.in,v.out)})${v.il&&p.loc?'・入場時 現場から'+(dist(v.il,p.loc)*1000).toFixed(0)+'m':''}</small>${vwH(p,v)}</div>${ADM()?`<button class='x' data-vd='${esc(v.id)}'>🗑</button>`:''}</div>${vwB(p,v)}`).join('')||`<div class='row'><small>退場まで終わった記録はありません</small></div>`}<details class='gdet'><summary>場所の記録について</summary><div class='row'><small style='line-height:1.7'>・入場と退場を押した時の場所を、1回ずつ記録します。<br>・入場中にアプリを開いている間は、今の場所も共有されます。退場すると消えます。<br>・スマホで位置情報を許可していないと、場所は残りません。時刻は記録されます。</small></div></details></div>`;
 }else if(st.tab==='groups'){
  body=`<div class='sec'>${p.groups.map((g,i)=>{const du=p.groups.findIndex(x=>x.name===g.name)<i,ms=du?[]:p.members.filter(m=>m.g===g.name),inn=du?0:p.visits.filter(v=>!v.out&&vG(p,v)===g.name).length;return `<div class='row' style='display:block'><div style='display:flex;justify-content:space-between'><b>${esc(g.name)}</b><span style='flex:none'><button class='x' data-ex='grp|${i}' aria-label='直す'>✏️</button><button class='x' data-tx='grp|${i}' aria-label='消す'>🗑</button></span></div><small>担当者: ${esc(g.leader)}・業務: ${esc(g.work||'-')}</small>${du?`<small style='color:var(--tb45309,#b45309)'>⚠ 上に同じ名前のグループがあります。✏️ で名前を変えるか、🗑 で消してください。メンバーは上のグループに入っています。</small>`:`<small>現場に入場中 ${inn}人</small>`}${ms.map(m=>`<div class='gmr'><span>${esc(m.n)}</span>${telOk(m.t)?`<a class='btn' href='tel:${telOk(m.t)}' aria-label='電話'>📞</a>`:''}<button type='button' class='btn' data-gu='${esc(m.n)}'>外す</button></div>`).join('')}</div>`}).join('')}<form id='fg'><label>グループ名(例: 電気班)</label><input name='name' required><label>担当者(リーダー)</label><input name='leader' required><label>担当業務<em>任意</em></label><input name='work'><button class='btn p'>グループ作成</button></form><form id='fa'><label>メンバーをグループへ割り当て</label><select name='m' aria-label='メンバー'><option value=''>メンバーを選ぶ</option>${p.members.map(m=>`<option value='${esc(m.n)}'>${esc(m.n)}${mG(p,m)?'(今: '+esc(m.g)+')':''}</option>`).join('')}${people().filter(n=>!p.members.some(m=>nmK(m.n)===nmK(n))).map(n=>`<option value='${esc(n)}'>${esc(n)}</option>`).join('')}</select><select name='g' aria-label='グループ'><option value=''>グループを選ぶ</option>${[...new Set(p.groups.map(g=>g.name))].map(g=>`<option value='${esc(g)}'>${esc(g)}</option>`).join('')}</select><button class='btn p'>割り当て</button></form></div>`;
 }else if(st.tab==='photos'){
  body=`<div class='sec'><label class='btn p' style='display:block;text-align:center'>📷 写真を追加<input type='file' id='pf' accept='image/*' multiple hidden></label><div class='grid' style='padding:12px 0'>${p.photos.map((x,i)=>`<div class='pc'><img src='${esc(x.u)}' style='width:100%;height:120px;object-fit:cover;display:block'><div class='bd'><small>${esc(x.d)}</small> <button class='x' data-pd='${i}'>🗑</button></div></div>`).join('')}</div></div>`;
 }else if(st.tab==='money'){
  body=`<div class='sec'>${T.map(k=>`<h3>${k}　¥${p.money.filter(x=>x.k===k).reduce((s,x)=>s+x.a,0).toLocaleString()}</h3>`).join('')}${p.money.map((x,i)=>`<div class='row'><div>${esc(x.n)}<small>${x.k}・¥${x.a.toLocaleString()}</small></div><button class='x' data-md='${i}'>🗑</button></div>`).join('')}<form id='fm'><label>種別</label><select name='k'>${T.map(k=>`<option>${k}</option>`).join('')}</select><label>内容</label><input name='n' required><label>金額(円)</label><input name='a' type='number'><button class='btn p'>追加</button></form></div>`;
 }else if(st.tab==='members'){
  body=`<div class='sec'>${p.members.map((m,i)=>`<div class='row'><div>${esc(m.n)}<small>${[m.r,m.t,mG(p,m)].filter(Boolean).map(esc).join('・')||'電話番号なし'}</small></div><div class='gac'>${telOk(m.t)?`<a class='btn mtel' href='tel:${telOk(m.t)}' aria-label='${esc(m.n)}さんに電話する'>${lic('phone')}<span>通話</span></a>`:''}<button class='x' data-ex='mem|${i}' aria-label='直す'>✏️</button><button class='x' data-tx='mem|${i}' aria-label='消す'>🗑</button></div></div>`).join('')}<form id='fmb'><label>名前</label><input name='n' required><label>役割<em>任意</em></label><input name='r' placeholder='例: 現場監督・大工'><label>電話番号<em>任意</em></label><input name='t' type='tel'><button class='btn p'>メンバー追加</button></form></div>`;
 }else if(st.tab==='chat'){
  body=`<div class='sec cht'><small class='chn'>${CLOUD?'この現場を見られる全員に共有されます。消したものは「その他」の「ゴミ箱」から戻せます。':'いまは、この端末だけに保存されます。'}</small><div class='chl'>${p.chat.map((m,i)=>`<div class='row${m.w&&m.w===me0()?' mine':''}'><div style='min-width:0;overflow-wrap:anywhere;white-space:pre-wrap'>${esc(m.t)}<small>${esc(m.w)}${m.w&&m.w!=='自分'&&m.w===me0()?'(自分)':''}・${esc(m.d.replace(/-/g,'/'))}${ix(m.at)?' '+hm(m.at):''}${m.ed?'・編集済み':''}</small></div><div style='flex:none'>${chMe(m)?`<button class='x' data-ex='chat|${i}' aria-label='直す'>✏️</button>`:''}${ADM()||chMe(m)?`<button class='x' data-tx='chat|${i}' aria-label='消す'>🗑</button>`:''}</div></div>`).join('')||"<div class='pemp'>まだメッセージはありません</div>"}</div><form id='fc'>${MYN()?`<input type='hidden' name='w' value='${esc(MYN())}'>`:`<label>名前</label><input name='w' placeholder='自分'>`}<div class='chi'><textarea name='t' rows='1' required maxlength='3000' aria-label='メッセージ' placeholder='メッセージを入力'></textarea><button class='btn p'>送信</button></div></form></div>`;
 }else if(st.tab==='gps'){
  const q=encodeURIComponent(p.addr||(p.loc?p.loc.la+','+p.loc.lo:'')),qq=encodeURIComponent(p.loc?p.loc.la+','+p.loc.lo:(p.addr||''));
  body=`<div class='sec gpsx'>${p.addr||p.loc?`<a class='gaddr' target='_blank' rel='noopener noreferrer' href='https://www.google.com/maps/search/?api=1&query=${q||qq}'><span class='gi'>${lic('gps')}</span><span class='gtx'><small>現場の住所(押すとGoogleマップ)</small><b>${esc(p.addr||'位置情報のみ登録')}</b></span><i>›</i></a>`:`<div class='gaddr off'><span class='gi'>${lic('gps')}</span><span class='gtx'><small>現場住所</small><b>未入力</b></span></div>`}
${q||qq?`<div class='gbtns'><a target='_blank' rel='noopener noreferrer' href='https://www.google.com/maps/search/?api=1&query=${q||qq}'>${lic('gps')}<span>地図で開く</span></a><a target='_blank' rel='noopener noreferrer' href='https://www.google.com/maps/dir/?api=1&destination=${qq||q}'>${lic('route')}<span>ルート案内</span></a></div>`:''}
<form id='fga'><label>住所を入力・変更</label><div class='gar'><input name='addr' value='${esc(p.addr||'')}' maxlength='120' placeholder='例: 大分県大分市〇〇1-2-3'><button class='btn p'>保存</button></div></form>
<div class='gmh'>現場の地図・案内図</div>${okMap(p.mp)?`<div class='gmap' data-mapv='1' style='background-image:url(${p.mp})'><span>タップで拡大</span></div>`:`<div class='gmap emp'>地図は未登録です</div>`}
<div class='gbtns2'><label class='btn' style='margin:0;text-align:center'>${okMap(p.mp)?'差し替え':'🖼 写真・PDFを追加'}<input type='file' id='mpf' accept='image/*,application/pdf' hidden></label>${okMap(p.mp)?`<button type='button' class='btn' data-mapx='1'>外す</button>`:''}</div><small id='mpm' style='display:block;color:var(--sub);margin:4px 2px 10px'>写真・画像・PDF(1ページ目)が使えます</small>
<details class='gdet'><summary>位置情報・到着記録</summary><div class='row'><div>登録位置<small>${p.loc?p.loc.la.toFixed(5)+', '+p.loc.lo.toFixed(5):'未登録'}</small></div></div><div class='row' id='gm'><small>下のボタンで位置情報を取得します</small></div><button class='btn p' id='g3'>📍 現場に到着(報告に記録)</button><button class='btn' id='g1'>現在地と現場までの距離</button><button class='btn' id='g2'>今の場所を現場位置に登録</button></details></div>`;
 }else if(st.tab==='import'){
  body=`<div class='sec'><div class='row'><small>手帳の日程を1行ずつ貼り付け。例:<br>12/24 基礎工事<br>12/24-12/26 電気工事</small></div><form id='fim'><textarea name='t' rows='8' required aria-label='手帳の日程'>${esc(st.imp||'')}</textarea><div id='imv'></div><button class='btn p'>内容を確かめる</button></form></div>`;
 }else if(st.tab==='extra'){
  body=extraUI(p);
 }else if(st.tab==='trash'){
  body=trashUI(p);
 }else if(st.tab==="rep"){
  body=`<div class="sec"><form id="fr"><label>${+today().slice(5,7)}月${+today().slice(8)}日の日報</label><div class="rpk" role="group" aria-label="よく使う作業内容">${CATO.filter(i=>CATS[i][0]!=="その他").map(i=>`<button type="button" data-rpk="${CATS[i][0]}">${CATS[i][0]}</button>`).join("")}</div><textarea name="t" rows="3" required placeholder="上にない作業・気づきを入力"></textarea><button class="btn p">日報に追加</button></form>${repL(p).map(({r,i,v})=>v?`<div class="row"><div style="white-space:pre-wrap;min-width:0;overflow-wrap:anywhere">${esc(v.memo)}<small>${esc(ld(v.in).replace(/-/g,"/"))}・${esc(v.n)}・${hm(v.in)}〜${hm(v.out)}</small></div></div>`:`<div class="row"><div style="white-space:pre-wrap;min-width:0;overflow-wrap:anywhere">${esc(r.t)}<small>${esc(r.d.replace(/-/g,"/"))}${r.by?"・"+esc(r.by):""}</small></div><div style="flex:none"><button class="x" data-ex="rep|${i}" aria-label="直す">✏️</button><button class="x" data-tx="rep|${i}" aria-label="消す">🗑</button></div></div>`).join("")}</div>`;
 }else{
  body=`<div class="sec"><form id="fi"><label>案件名(50字まで)</label><input name="name" required maxlength="${Math.max(50,String(p.name||'').length)}" value="${esc(p.name)}"><label for="cgs">取引先・グループ<em>任意</em></label>${cgS(p.cg)}<label>住所<em>任意</em></label><input name="addr" value="${esc(p.addr)}"><label>案件担当者<em>任意</em></label><input name="pic" maxlength="60" list="picl" autocomplete="off" placeholder="名前を選ぶか入力" value="${esc(p.pic||'')}">${picL(p)}<label>状態</label><select name="status">${STS.map(s=>`<option ${s===p.status?"selected":""}>${s}</option>`).join("")}</select><label>着工日</label><input type="date" name="start" value="${esc(p.start)}"><label>完成日</label><input type="date" name="end" value="${esc(p.end)}">${p.status==="完工"?`<label>完工した日(この日の年度・月に入ります)</label><input type="date" name="doneAt" value="${esc(finD(p))}">`:""}<button class="btn p">保存</button></form>${hsUI(p)}${edUI(p)}<button class="btn" id="dp">この案件を削除</button></div>`;
 }
 a.innerHTML=`<div class='sec' style='display:none'><div class='kpi'><div><b>${prog(p)}%</b><small>進捗</small></div><div><b>${p.visits.filter(v=>!v.out).length}</b><small>現在入場中</small></div><div><b>${Math.max(0,Math.ceil(dd(p.end)))}</b><small>完成まで(日)</small></div></div></div>${tabBar()}${body}`;
 if(!canEP(p))['#fi','#fga'].forEach(i=>{const f=$(i);if(!f)return;f.querySelectorAll('input,select,button').forEach(x=>{x.disabled=true});f.insertAdjacentHTML('afterbegin',`<div class='deln' style='margin:0 0 8px'>🔒 ${esc(epWho(p))}</div>`)});
 $("#bk").onclick=()=>{if(!pMain(st.tab)){st.tab='home';render();window.scrollTo(0,0)}else{st.pid=null;render()}};
 const ftG=()=>{const f=$("#ft"),go=f&&f.onsubmit;if(f)f.onsubmit=e=>{const v=k=>f.elements[k]?f.elements[k].value:"",en=v("e")<v("s")?v("s"):v("e");if(!p.tasks.some(t=>nmK(t.n)===nmK(v("n"))&&t.s===v("s")&&t.e===en))return go(e);e.preventDefault();askOK("同じ工程がもうあります",`「<b style="overflow-wrap:anywhere">${esc(v("n"))}</b>」は、同じ日付で登録済みです。もう1つ追加しますか?`,"追加する",()=>go(e))}};
 const frm=(id,fn)=>{const f=$(id);if(f)f.onsubmit=e=>{e.preventDefault();const d=new FormData(f);fn(d);save();keepF(id,d);render()}};
 frm("#ft",f=>{st.fto=0;setTimeout(()=>msgS('工程を追加しました'),0);p.tasks.push({n:f.get("n"),s:f.get("s"),e:f.get("e")<f.get("s")?f.get("s"):f.get("e"),done:0,st:f.get("st")||"",et:f.get("et")||"",col:tcol(f.get("col"))})});
 ftG();
 frm("#fd",f=>p.docs.push({f:f.get("f"),c:0}));
 frm("#fr",f=>{p.reports.unshift({d:today(),t:f.get("t"),at:new Date().toISOString(),by:MYN()});setTimeout(()=>msgS('日報に追加しました'),0)});
 {const g=$("#fi");if(g){const f0=Object.fromEntries(new FormData(g));g.onsubmit=e=>{e.preventDefault();const f=Object.fromEntries(new FormData(g)),q=S.find(x=>x.id===p.id);if(!q)return;
  /* 開いてから自分が変えた所だけを保存する。同じ所をほかの人が変えていたら止める */
  const cur={name:q.name,addr:q.addr,status:q.status,start:q.start,end:q.end,doneAt:finD(q),pic:q.pic||'',cg:cgN(q)},ch=Object.keys(f).filter(k=>f[k]!==f0[k]);if(!ch.length){msg('変わった所はありません');return}
  if(ch.some(k=>k!=='doneAt'&&(cur[k]||'')!==(f0[k]||'')&&cur[k]!==f[k])){render();msg('ほかの人が先に変更していたため、保存していません。最新の内容を出しました',6000);return}
  if(!canEP(q)){msg(epWho(q),5000);return}
  if(!String(f.name).trim()){fErr(g.elements.name,'案件名を入れてください');return}
  f.name=String(f.name).trim();f.addr=String(f.addr||'').trim();const c2=ch.filter(k=>f[k]!==(cur[k]||''));if(!c2.length){msg('変わった所はありません');return}
  askOK('この内容に変えますか?',c2.map(k=>k==='cg'?hsL(k,cur[k]||'未分類',f[k]||'未分類'):hsL(k,cur[k],f[k])).join('')+'<small style="display:block;margin-top:8px">'+esc(MYN()||'管理者')+' さんの変更として、履歴に残ります。</small>','保存する',()=>{const q=S.find(x=>x.id===p.id);if(!q)return;const nw={name:q.name,addr:q.addr,status:q.status,start:q.start,end:q.end,doneAt:finD(q),pic:q.pic||'',cg:cgN(q)};
   if(c2.some(k=>k!=='doneAt'&&(nw[k]||'')!==(cur[k]||''))){render();msg('ほかの人が先に変更していたため、保存していません。最新の内容を出しました',6000);return}
   chP(q,()=>c2.forEach(k=>{if(k==='doneAt'){if(okD(f.doneAt))q.doneAt=f.doneAt}else if(k in cur)q[k]=f[k]}));save();keepF('#fi',new Map(c2.map(k=>[k,f[k]])));render();msgS('現場の情報を保存しました')})}}}
 extra(p);const dp=$("#dp");if(dp)dp.onclick=()=>{if(ADM())delCase(p.id)};
}
const T=['見積','請負','請求'];
/* 名前は、画面を開いた時のものを最後まで使う。同じブラウザの別タブで名前が変わっても、このタブの記録の名前は入れ替わらない */
const rdN=()=>{try{return localStorage.getItem('wk-name')||''}catch(e){return ''}};
let MYN0=null;const MYN=()=>CLOUD?(MYN0===null?(MYN0=rdN()):MYN0):rdN();
window.setMe=n=>{MYN0=n;try{localStorage.setItem('wk-ok','1');localStorage.setItem('wk-name',n);localStorage.setItem('genba-me',n)}catch(e){}};
/* 記録の前に、この端末の登録とこの画面の名前が同じか確かめる。違ったら画面を止めて、開き直してもらう */
function meOK(){
 if(!CLOUD||window.LEAVE||document.querySelector('#gate,#lad,#lcd,#lcg'))return true;if(document.getElementById('meng'))return false;
 const a=MYN(),b=rdN();let u=null;try{u=firebase.auth().currentUser}catch(e){}
 const sw=!!window.MYUID&&(!u||u.uid!==window.MYUID);if(!a||(a===b&&!sw))return true;
 const o=document.createElement('div');o.id='meng';o.setAttribute('role','alertdialog');o.style.cssText='position:fixed;inset:0;z-index:290;background:rgba(10,40,30,.9);display:flex;align-items:center;justify-content:center;padding:20px';
 o.innerHTML='<div style="background:var(--bffffff,#fff);color:var(--t222222,#222);border-radius:8px;padding:20px;width:100%;max-width:350px;font-size:15px;line-height:1.7"><b style="font-size:17px">この端末の登録が変わりました</b><div style="margin:10px 0 16px;overflow-wrap:anywhere">この画面は「<b>'+esc(a)+'</b>」さんで開いていますが、別のタブで'+(b&&b!==a?'「<b>'+esc(b)+'</b>」さんに変わりました':'ログアウトまたは登録のやり直しがありました')+'。<br>ほかの人の名前で記録しないよう、この画面を止めました。</div><button type="button" class="btn p" style="width:100%;text-align:center">'+(b&&b!==a?esc(b)+'さんで開き直す':'開き直す')+'</button><small style="display:block;margin-top:10px;line-height:1.6">1台の端末(ブラウザ)で使えるのは1人だけです。</small></div>';
 o.querySelector('button').onclick=()=>location.reload();document.body.appendChild(o);return false}
if(CLOUD){window.addEventListener('storage',e=>{if(e.key===null||e.key==='wk-name')meOK()});document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')meOK()})}
/* 案件の基本情報を変えたら、だれが・いつ・何を何に変えたかを一緒に残す */
const HK={name:'案件名',cg:'取引先・グループ',addr:'住所',pic:'案件担当者',status:'状態',start:'着工日',end:'完成日',doneAt:'完工した日',ed:'情報を直せる人',new:'案件を追加'},ENM=['全員','担当者と管理者','管理者だけ'];
const hsV=p=>({name:p.name||'',cg:p.cg||'未分類',addr:p.addr||'',pic:p.pic||'',status:p.status||'',start:p.start||'',end:p.end||'',doneAt:p.doneAt||'',ed:ENM[p.ed||0]+(p.ed===1?'('+(p.ld||[]).join('、')+')':'')});
const hsE=c=>({at:new Date().toISOString(),by:MYN()||(CLOUD&&window.ISADM?'管理者':''),c:c});
function chP(q,fn){const a=hsV(q);fn();const b=hsV(q),c=Object.keys(a).filter(k=>a[k]!==b[k]).map(k=>({k:k,a:String(a[k]).slice(0,200),b:String(b[k]).slice(0,200)}));if(c.length)q.hs=(q.hs||[]).concat(hsE(c));if(a.start!==b.start||a.end!==b.end)scAdd(q,'case','着工日・完成予定日',{s:a.start,e:a.end},{s:b.start,e:b.end})}
const canEP=p=>ADM()||!p.ed||(p.ed===1&&!!MYN()&&(p.ld||[]).includes(MYN()));
const epWho=p=>'この現場の情報を直せるのは、'+(p.ed===1&&(p.ld||[]).length?p.ld.join('さん、')+'さんと':'')+'管理者だけです';
const hsF=(k,v)=>/^(start|end|doneAt)$/.test(k)?String(v).replace(/-/g,'/'):v,hsL=(k,a,b)=>`<div style='overflow-wrap:anywhere'><b>${HK[k]||''}</b>: ${esc(hsF(k,a))||'(空)'} → ${b?'<b>'+esc(hsF(k,b))+'</b>':"<b style='color:var(--tc62828,#c62828)'>(空になります)</b>"}</div>`;
function hsUI(p){const L=(p.hs||[]).slice().sort((x,y)=>x.at<y.at?1:-1),row=h=>`<div class='row' style='display:block'>${h.c.map(x=>x.k==='new'?'<div><b>案件を追加</b></div>':`<div style='overflow-wrap:anywhere;font-size:14px'><b>${HK[x.k]||''}</b>: ${esc(hsF(x.k,x.a))||'(空)'} → ${esc(hsF(x.k,x.b))||'(空)'}</div>`).join('')}<small>${esc(h.by||'名前なし')}・${esc(sld(ld(h.at)))} ${hm(h.at)}</small></div>`;
 return `<h3>🕘 変更の履歴</h3>${L.slice(0,10).map(row).join('')||"<div class='row'><small>まだありません。これからの変更が、名前と日時つきで残ります。</small></div>"}${L.length>10?`<details class='gdet'><summary>もっと前の履歴(${L.length-10}件)</summary>${L.slice(10,200).map(row).join('')}</details>`:''}`}
function edUI(p){if(!ADM()||p.id==='etc0')return '';const N=[...new Set([].concat(p.ld||[],(window.STF||[]).filter(x=>x.ok).map(x=>x.n),people()))].filter(Boolean).sort();
 return `<form id='fed' class='edf'><h3>🔒 情報を直せる人(管理者だけが決められます)</h3><small>案件名・住所・案件担当者・状態・日付を直せる人です。報告・写真・工程などは、今までどおり全員が使えます。</small><select name='ed'>${ENM.map((t,i)=>`<option value='${i}' ${(p.ed||0)===i?'selected':''}>${t}</option>`).join('')}</select><div class='fas' data-eld ${p.ed===1?'':'hidden'}>${N.map(n=>`<label class='edl'><input type='checkbox' name='ld' value='${esc(n)}' ${(p.ld||[]).includes(n)?'checked':''}> ${esc(n)}</label>`).join('')||'<small>まだ登録された人がいません</small>'}</div><button class='btn'>この設定を保存</button></form>`}
document.addEventListener('change',e=>{const f=e.target.closest&&e.target.closest('#fed');if(f&&e.target.name==='ed')f.querySelector('[data-eld]').hidden=e.target.value!=='1'});
document.addEventListener('submit',e=>{const f=e.target;if(f.id!=='fed')return;e.preventDefault();const p=S.find(x=>x.id===st.pid);if(!p||!ADM())return;const d=new FormData(f),v=+d.get('ed'),l=d.getAll('ld').map(String);
 if(v===1&&!l.length){fErr(f.querySelector('[data-eld]'),'担当者を1人以上選んでください');return}
 chP(p,()=>{if(v)p.ed=v;else delete p.ed;if(v===1)p.ld=l;else delete p.ld});save();render();msgS('情報を直せる人を「'+ENM[v]+'」にしました')});
/* 状態の変更は、どこから押しても確認してから */
function askSt(p,v,back){const s0=p.status,no=back||(()=>{});if(v===s0)return;if(!canEP(p)){no();msg(epWho(p),5000);return}
 askOK('状態を変えますか?',esc(s0)+' → <b>'+esc(v)+'</b>'+(v==='完工'?'<br>しばらくすると「今の現場」から年度の一覧へ移ります。':''),'変える',()=>{const q=S.find(x=>x.id===p.id);if(!q)return;if(q.status!==s0){render();msg('ほかの人が先に「'+q.status+'」に変えていました。もう一度確かめてください',6000);return}chP(q,()=>{q.status=v});try{save()}catch(x){}render();msgS('状態を「'+v+'」に変えました')},no)}
const otm=v=>{if(!v.out||!v.in)return{e:0,o:0};const i=new Date(v.in),o=new Date(v.out),b8=new Date(i),b17=new Date(i);b8.setHours(8,0,0,0);b17.setHours(17,0,0,0);return{e:Math.max(0,Math.round((Math.min(o,b8)-i)/6e4)),o:Math.max(0,Math.round((o-Math.max(i,b17))/6e4))}};
/* TROLE はお試し版だけの見え方の切り替え。本番(CLOUD)では使わない */
const ADM=()=>typeof CLOUD!=='undefined'&&CLOUD?!!window.ISADM:!window.TROLE||window.TROLE==='ad';
const canV=v=>!(typeof CLOUD!=='undefined'&&CLOUD)||!!window.ISADM||(!!v.uid&&v.uid===window.MYUID);
let DB=null,ME=null,LOCS=[],WID=null,LAST=0,SUB=false;
function stamp(p,v,k){if(k==='out'){if(WID!=null){try{navigator.geolocation.clearWatch(WID)}catch(e){}WID=null}mapInit().then(()=>{if(DB&&ME)DB.doc('locs/'+ME).delete().catch(()=>{})})}gps(pos=>{if(!pos)return;v[k==='in'?'il':'ol']=pos;save();if(k==='out')return;mapInit().then(()=>{if(DB&&ME)DB.doc('locs/'+ME).set({n:v.n,pn:p.name,sla:p.loc?p.loc.la:null,slo:p.loc?p.loc.lo:null,la:pos.la,lo:pos.lo,t:new Date().toISOString(),out:k==='out'}).catch(()=>{})})})}
async function mapInit(){if(SUB)return;SUB=true;try{const u=await claude.use('user'),d=await claude.use('db');if(!d||!u){SUB=false;return}DB=d;ME=await u.id();if(window.ISADM)d.collection('locs').onSnapshot(s=>{LOCS=s.docs.map(x=>{const v=x.data();return{id:x.id,n:sx(v.n,60),pn:sx(v.pn,200),la:+v.la,lo:+v.lo,sla:v.sla==null?null:+v.sla,slo:v.slo==null?null:+v.slo,t:ix(v.t)||'1970-01-01T00:00:00Z',out:!!v.out}});if(st.t==='map'&&!st.pid)mapDraw()},()=>{})}catch(e){SUB=false}}
function mapView(h,a){
 h.innerHTML=hdT('メンバーの現在地');
 let nm=MYN();
 const op=S.find(p=>(p.visits||[]).some(v=>!v.out))||S[0];
 a.innerHTML=`<div class='sec' style='padding-top:12px'><div class='row' style='display:block'><b>自分の位置を共有</b><label>名前</label><input id='mnm' value='${esc(nm)}'><label>今日の現場</label><select id='msite'>${S.filter(p=>p.id!=='etc0').map(p=>`<option value='${esc(p.id)}' ${op&&p.id===op.id?'selected':''}>${esc(pnm(p))}</option>`).join('')}</select><button class='btn p' style='margin-top:8px;width:100%' id='mshare'>${WID!=null?'⏹ 共有を止める':'📡 位置の共有をはじめる'}</button><small id='mst'>${WID!=null?'共有中(画面を開いている間、約30秒ごとに更新)':''}</small><small>共有中は位置が管理者に見えます。従業員の方にはあらかじめ周知してください。</small></div><div id='mapbox'></div></div>`;
 $('#mshare').onclick=mapShare;mapInit();mapDraw();
}
function mapShare(){
 if(WID!=null){navigator.geolocation.clearWatch(WID);WID=null;mapView($('#hd'),$('#app'));return}
 if(!DB||!navigator.geolocation){$('#mst').textContent='共有機能が使えません(ログインとアクセス権が必要です)';return}
 const nm=$('#mnm').value.trim();if(!nm){$('#mst').textContent='名前を入れてください';return}

 const p=S.find(x=>x.id==$('#msite').value);
 WID=navigator.geolocation.watchPosition(q=>{const now=Date.now();if(now-LAST<30000)return;LAST=now;DB.doc('locs/'+ME).set({n:nm,pn:p?p.name:'',sla:p&&p.loc?p.loc.la:null,slo:p&&p.loc?p.loc.lo:null,la:q.coords.latitude,lo:q.coords.longitude,t:new Date().toISOString()}).catch(()=>{})},()=>{const m=$('#mst');if(m)m.textContent='位置情報が許可されていません'},{enableHighAccuracy:true});
 mapView($('#hd'),$('#app'));
}
function loadLF(){return window.L?Promise.resolve():new Promise((ok,ng)=>{const l=document.createElement('link');l.rel='stylesheet';l.href='https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css';document.head.appendChild(l);const c=document.createElement('script');c.src='https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js';c.onload=ok;c.onerror=ng;document.head.appendChild(c)})}
function mapDraw(){mapDraw0();if(!window.L){if(!window.LASTW||window.LFT)return;window.LFT=1;loadLF().then(()=>{window.LFT=0;if(st.t==='map'&&!st.pid)mapDraw()}).catch(()=>{window.LFT=0});return}const box=$('#mapbox'),W=window.LASTW,sv=box&&box.querySelector('svg');if(!window.L||!sv||!W)return;const d=document.createElement('div');d.style.cssText='height:320px;border-radius:8px';sv.replaceWith(d);const m=L.map(d);L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(m);const b=[];W.forEach(w=>{b.push([w.la,w.lo]);L.circleMarker([w.la,w.lo],{radius:9,color:w.c,fillColor:w.c,fillOpacity:.9}).bindTooltip(w.n,{permanent:true,direction:'top'}).addTo(m);if(w.sla!=null){b.push([w.sla,w.slo]);L.marker([w.sla,w.slo]).bindTooltip(w.pn).addTo(m)}});m.fitBounds(b,{padding:[30,30],maxZoom:17})}
function mapDraw0(){
 const box=$('#mapbox');if(!box)return;
 const W=[];LOCS.forEach(d=>{if(d.out)return;const la=+d.la,lo=+d.lo;if(isNaN(la)||isNaN(lo))return;const sla=d.sla==null?null:+d.sla,slo=d.slo==null?null:+d.slo,age=(Date.now()-new Date(d.t))/6e4,km=sla==null?null:dist({la:la,lo:lo},{la:sla,lo:slo}),stale=age>10,far=km!=null&&km>0.3;W.push({id:d.id,n:d.n,pn:d.pn,la:la,lo:lo,sla:sla,slo:slo,t:d.t,km:km,stale:stale,far:far,c:stale||km==null?'#999':far?'#d33':'#2e9e5b'})});
 const ADA=window.ISADM&&LOCS.length?"<div class='row'><button class='btn' data-lda='1'>🗑 位置データを全員分削除</button></div>":'';
 if(!W.length){box.innerHTML="<div class='row'><small>共有中のメンバーはいません</small></div>"+ADA;return}
 const pts=[];W.forEach(w=>{pts.push([w.la,w.lo]);if(w.sla!=null)pts.push([w.sla,w.slo])});
 const la0=Math.min(...pts.map(x=>x[0])),la1=Math.max(...pts.map(x=>x[0])),lo0=Math.min(...pts.map(x=>x[1])),lo1=Math.max(...pts.map(x=>x[1])),sa=Math.max(la1-la0,0.002),so=Math.max(lo1-lo0,0.002);
 const X=lo=>20+(lo-lo0)/so*300,Y=la=>280-(la-la0)/sa*260;
 let g='';W.forEach(w=>{if(w.sla!=null)g+=`<line x1='${X(w.lo)}' y1='${Y(w.la)}' x2='${X(w.slo)}' y2='${Y(w.sla)}' stroke='#999' stroke-dasharray='4'/><rect x='${X(w.slo)-6}' y='${Y(w.sla)-6}' width='12' height='12' fill='#4a8fd9'/><text x='${X(w.slo)+9}' y='${Y(w.sla)+4}' font-size='10' fill='currentColor'>${esc(w.pn)}</text>`;g+=`<circle cx='${X(w.lo)}' cy='${Y(w.la)}' r='7' fill='${w.c}'/><text x='${X(w.lo)+10}' y='${Y(w.la)-8}' font-size='11' font-weight='700' fill='currentColor'>${esc(w.n)}</text>`});
 window.LASTW=W;const bad=W.some(w=>w.far&&!w.stale);
 box.innerHTML=`${ADA}${bad?"<div class='row' style='color:var(--tdd3333,#d33)'><b>⚠ 現場から離れている人がいます</b></div>":''}<div class='row' style='display:block'><svg viewBox='0 0 340 300' style='width:100%;background:var(--bg);border-radius:8px'>${g}</svg><small>●緑=現場内 ●赤=現場から300m以上 ●灰=更新なし/現場位置未登録 ■=現場</small></div>${W.map(w=>`<div class='row'><div>${esc(w.n)}<span class='badge' style='background:${w.c}'>${w.stale?'更新なし':w.km==null?'現場位置未登録':w.far?'離れています':'現場にいます'}</span><small>${esc(w.pn||'現場未選択')}${w.km==null?'':'・現場まで'+(w.km*1000).toFixed(0)+'m'}・${hm(w.t)}更新</small></div><a class='btn' target='_blank' rel='noopener noreferrer' href='https://www.google.com/maps/search/?api=1&query=${w.la},${w.lo}'>地図</a>${window.ISADM?`<button class='btn' data-ld='${esc(w.id)}'>🗑削除</button>`:''}</div>`).join('')}`;
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-ld],[data-lda]');if(!b||!DB)return;
 if(b.dataset.lda){if(!b.dataset.s){b.dataset.s=1;b.textContent='もう一度押すと全員分を削除します';return}LOCS.forEach(d=>DB.doc('locs/'+d.id).delete().catch(()=>{}));return}
 if(!b.dataset.s){b.dataset.s=1;b.textContent='もう一度押すと削除';return}DB.doc('locs/'+b.dataset.ld).delete().catch(()=>{})});
/* 同じ時刻の計算を何千回も繰り返さないように、結果を覚えておく */
const LDC=new Map(),ld=s=>{const c=typeof s==='string';if(c){const r=LDC.get(s);if(r)return r}const d=new Date(s),r=d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());if(c){if(LDC.size>30000)LDC.clear();LDC.set(s,r)}return r};
/* 登録外の入場は、頭に付けた種類(応援・移動など)と名前に分けて見せる */
const SK=['現場','応援','会議','打合せ','事務所','移動','その他'],SKR=/^(現場|応援|会議|打合せ|事務所|移動|その他)(?:[\s　]+(.*))?$/,siT=v=>{const m=SKR.exec(String(v.site||'').trim());return m?[m[1],(m[2]||'').trim()]:['',v.site||'']};
function attView(h,a){
 h.innerHTML=hdT('勤怠・入退場');
 st.day=st.day||ld(new Date());st.mode=st.mode||'day';st.pf=st.pf||'';st.brk=0;st.rate=st.rate||0;st.mode='day';ensureDay(st.day);
 const V=[],pE0=S.find(x=>x.id==='etc0');S.forEach(p=>(p.visits||[]).forEach(v=>V.push({p:p,v:v})));
 const names=[...new Set(V.map(x=>x.v.n).concat(CLOUDX?people():[]))];
 const mins=v=>v.out?Math.max(0,Math.round((new Date(v.out)-new Date(v.in))/6e4)):0;
 const H=m=>(m/60).toFixed(2)+'h';
 const mo=st.mode==='month';
 const net=m=>m>0?Math.max(0,m-st.brk):0;
 const by=(arr)=>{const o={};arr.forEach(x=>{const k=x.v.n;(o[k]=o[k]||{m:0,d:{},s:new Set(),e:0,o:0,de:{},do:{}});const r=o[k],d=ld(x.v.in),t=otm(x.v);r.m+=mins(x.v);r.d[d]=(r.d[d]||0)+mins(x.v);r.e+=t.e;r.o+=t.o;r.de[d]=(r.de[d]||0)+t.e;r.do[d]=(r.do[d]||0)+t.o;{const k=siT(x.v);if(k[0]!=='移動')r.s.add(x.v.site?'e:'+nmK(k[1]||k[0]):x.p.id)}});return o};
 let body='';
 if(!mo){
  const rows=V.filter(x=>ld(x.v.in)===st.day&&(!st.pf||x.v.n===st.pf)).sort((x,y)=>x.v.in<y.v.in?-1:1);
  const tk=x=>x.p.tasks.filter(t=>!t.done&&t.s<=st.day&&t.e>=st.day).map(t=>t.n).join('・')||'-';
  const sm=by(rows);
  const grp={};rows.forEach(x=>{(grp[x.v.n]=grp[x.v.n]||[]).push(x)});
  /* 確定した日報の内容を、勤怠にも出す。入退場の記録がなくても、確定していれば名前を出す */
  if(pE0)Object.keys(pE0).forEach(k=>{const m=DRK.exec(k),n=m&&m[1]===st.day&&pE0[k]&&pE0[k].n;if(n&&(!st.pf||drSame(st.pf,n))&&!Object.keys(grp).some(q=>drSame(q,n)))grp[n]=[]});
  atDay(st.day).forEach(r=>{if((!st.pf||drSame(st.pf,r.n))&&!Object.keys(grp).some(q=>drSame(q,r.n)))grp[r.n]=[]});
  const drT=z=>z.R.map(q=>q.t.trim()).concat(z.x.map(q=>q.k+': '+[q.n,...drML(q)].filter(Boolean).join('、'))).map(t=>`<div><small class='nl'>${esc(t)}</small></div>`).join('');
  body=Object.keys(grp).map(n=>{const g=grp[n],r=sm[n]||{m:0,e:0,o:0,s:new Set()},dg=drGet(st.day,n),dR=dg?drData(st.day,n).rows:[],dV=v=>{const z=dR.find(q=>q.v&&q.v.id===v.id);return z?drT(z):''},dO=dR.filter(q=>!q.v);return `<div class='row' style='display:block;margin-top:10px'><div style='display:flex;justify-content:space-between;align-items:baseline'><b style='font-size:17px'>${esc(n)}</b><b>${H(net(r.m))}</b></div><small>${r.s.size?r.s.size+'現場':g.length?'移動のみ':'入退場の記録なし'}${r.e?`・<span style='color:var(--t3b82c4,#3b82c4)'>早出 ${H(r.e)}</span>`:''}${r.o?`・<span style='color:var(--td9534f,#d9534f)'>残業 ${H(r.o)}</span>`:''}</small>${atLn(st.day,n)}<button type='button' class='drp ${dg?'ok':'ng'}' data-drn='${esc(n)}'><span>日報 ${dg?dg.ca?'確認済み '+hm(dg.ca):'確定済み '+hm(dg.at):'未確定'}</span><i>見る ›</i></button>${g.map(x=>`<div style='border-top:1px solid var(--ln);margin-top:8px;padding-top:8px'>${ADM()?`<span style='float:right'><button class='x' data-ve='${esc(x.v.id)}'>✏️</button><button class='x' data-vdd='${esc(x.v.id)}'>🗑</button></span>`:''}<div style='font-size:18px;font-weight:700;color:var(--act,var(--ac))'>${hm(x.v.in)} ～ ${x.v.out?hm(x.v.out):'入場中'}</div><div><b>${esc(x.v.site?siT(x.v)[1]||siT(x.v)[0]:x.p.name)}</b>${x.v.site?siT(x.v)[0]?`<span class='badge b'>${siT(x.v)[0]}</span>`:`<span class='badge nok'>種類なし</span>`:''}${vG(x.p,x.v)?' <small>'+esc(vG(x.p,x.v))+'</small>':''}</div>${x.v.site?'':`<small>${esc(tk(x))}</small>`}${x.v.memo?`<div><small class='nl'>📝 ${esc(x.v.memo)}</small></div>`:''}${dV(x.v)}${otm(x.v).e||otm(x.v).o?`<small>${otm(x.v).e?`<span style='color:var(--t3b82c4,#3b82c4)'>早出${H(otm(x.v).e)}</span> `:''}${otm(x.v).o?`<span style='color:var(--td9534f,#d9534f)'>残業${H(otm(x.v).o)}</span>`:''}</small>`:''}</div>`).join('')}${dO.map(z=>`<div style='border-top:1px solid var(--ln);margin-top:8px;padding-top:8px'><b>${esc(z.site)}</b>${drT(z)}</div>`).join('')}</div>`}).join('')||(ldg()?ldHTML('勤怠'):LD[st.day]===1||LD[st.day]===3?'':`<div class='row'><small>この日の記録はありません</small></div>`);
 }else{
  const mk=st.day.slice(0,7),rows=V.filter(x=>ld(x.v.in).slice(0,7)===mk&&(!st.pf||x.v.n===st.pf)),sm=by(rows);
  body=`${Object.keys(sm).map(n=>{const ds=Object.keys(sm[n].d).sort(),tot=ds.reduce((s,d)=>s+net(sm[n].d[d]),0);return `<div class='row' style='display:block;margin-top:12px'><div style='display:flex;justify-content:space-between'><b>${esc(n)}</b><b>${H(tot)}</b></div><small>出勤 ${ds.length}日${sm[n].e?` ・<span style='color:var(--t3b82c4,#3b82c4)'>早出 合計 ${H(sm[n].e)}</span>`:''}${sm[n].o?` ・<span style='color:var(--td9534f,#d9534f)'>残業 合計 ${H(sm[n].o)}</span>`:''}</small>${ds.map(d=>`<div style='display:flex;justify-content:space-between;border-top:1px solid var(--ln);padding:6px 0'><span>${d.slice(5).replace('-','/')}</span><span>${H(net(sm[n].d[d]))}${sm[n].de[d]?` <small style='color:var(--t3b82c4,#3b82c4)'>早出${H(sm[n].de[d])}</small>`:''}${sm[n].do[d]?` <small style='color:var(--td9534f,#d9534f)'>残業${H(sm[n].do[d])}</small>`:''}</span></div>`).join('')}</div>`}).join('')||`<div class='row'><small>この月の記録はありません</small></div>`}`;
 }
 const eme=me0()||(CLOUD?'':rdN()||'自分'),pE=S.find(x=>x.id==='etc0'),eo=pE&&(pE.visits||[]).find(v=>!v.out&&(v.uid?v.uid===window.MYUID:v.n===eme));
 const ebox=eo?`<div class='sec etc'><b>登録外の現場 入場中</b><div class='row' style='display:block'><b>${esc(eo.site||'')}</b><small>${esc(eo.n)} ${hm(eo.in)} 〜 入場中</small><label>仕事内容メモ</label><textarea id='etm' rows='3' style='font-size:16px'>${esc(eo.memo||'')}</textarea><button type='button' class='btn p' id='eto' style='width:100%;margin-top:8px;background:#d9534f'>🏁 退場する</button></div></div>`:`<details class='sec etc' ${st.eo||st.ek?'open':''}><summary>${lic('plus')}<span><b>登録外の現場に入場</b><small>応援や、アプリにない現場へ行くとき</small></span>${lic('down','sm')}</summary><form id='etf'><label>種類(1つ選んでください)<i class='rq'>必須</i></label><div id='ecb' class='ecb'>${SK.map(c=>`<button type='button' class='chip ${st.ek===c?'on':''}' data-ec='${c}' aria-pressed='${st.ek===c}'>${c}</button>`).join('')}</div><label>現場名・行き先</label><input name='s' maxlength='34' placeholder='例: ○○邸' style='font-size:16px'><textarea name='m' rows='2' maxlength='300' placeholder='仕事内容(例: 照明の取付)' style='font-size:16px;margin-top:6px'></textarea><button class='btn p' style='width:100%;margin-top:8px'>🚪 入場する</button></form></details>`;
 const dD=new Date(st.day+'T00:00:00'),dl=mo?st.day.slice(0,4)+'年'+(+st.day.slice(5,7))+'月':dD.getFullYear()+'年'+(dD.getMonth()+1)+'月'+dD.getDate()+'日('+WK[dD.getDay()]+')';
 const isT=st.day===ld(new Date()),ebx=isT?ebox:`<div class='row nott'><small>${eo?'<b>'+esc(eo.site||'')+'</b> に入場中です。退場は今日の画面から押せます。':'入場の記録は、今日の画面でだけできます。'}</small></div>`;
 a.innerHTML=`<div class='row atdn' style='justify-content:space-between;align-items:center;margin:8px 12px 0'><button class='x' id='apv' style='white-space:nowrap;font-size:15px;padding:10px 4px'>‹ 前${mo?'月':'日'}</button><b style='font-size:clamp(15px,4.6vw,20px);white-space:nowrap;text-align:center'>${dl}${st.day===ld(new Date())?`<small class='tdl'>今日</small>`:`<button type='button' class='chip tdb' id='atd'>今日へ</button>`}</b><button class='x' id='anx' style='white-space:nowrap;font-size:15px;padding:10px 4px'>翌${mo?'月':'日'} ›</button></div>`+(isT?atCard():'')+ebx+`<h3 class='ath3'>みんなの勤怠</h3>`+atTiles(st.day)+`<div class='sec'><label>人で絞る</label><select id='apf'><option value=''>全員</option>${names.map(n=>`<option ${n===st.pf?'selected':''}>${esc(n)}</option>`).join('')}</select>${ldNote(st.day)}${body}${ADM()?'':`<div class='deln' style='margin:10px 0 20px'>時刻のまちがいは、管理者だけが直せます。気づいたら管理者に伝えてください。</div>`}</div>`;
 document.querySelectorAll('[data-drn]').forEach(b=>b.onclick=()=>drOpen(st.day,b.dataset.drn));
 document.querySelectorAll('[data-am]').forEach(b=>b.onclick=()=>{st.mode=b.dataset.am;render()});
 document.querySelectorAll('[data-ec]').forEach(b=>b.onclick=()=>{st.ek=st.ek===b.dataset.ec?'':b.dataset.ec;document.querySelectorAll('[data-ec]').forEach(z=>{const on=z.dataset.ec===st.ek;z.classList.toggle('on',on);z.setAttribute('aria-pressed',on)});document.querySelectorAll('#etf .ferr').forEach(z=>z.remove());document.querySelectorAll('#etf .bad').forEach(z=>z.classList.remove('bad'))});
 const etf=document.getElementById('etf');
 if(etf)etf.onsubmit=e=>{e.preventDefault();const f=new FormData(etf);let s=(f.get('s')||'').trim(),k=st.ek||'';/* 名前の頭に「応援 ○○邸」のように書いた時も、種類として読む */const sm=SKR.exec(s);if(sm&&(!k||k===sm[1])){k=sm[1];s=(sm[2]||'').trim()}
  if(!k){fErr(document.getElementById('ecb'),'種類を1つ選んでください');msg('種類が選ばれていないため、まだ入場していません。種類を1つ選んでください',4500);return}
  if(!s&&/^(現場|応援|その他)$/.test(k)){fErr(etf.querySelector('[name=s]'),'「'+k+'」は、どこの現場かも入れてください(例: ○○邸)');return}
  s=s?k+' '+s:k;
  if(CLOUD&&!eme){noName();return}if(!meOK())return;
  if(st.day!==ld(new Date())){const s1=f.get('s'),m1=f.get('m');st.day=ld(new Date());render();const g=document.getElementById('etf');if(g){g.elements.s.value=s1;g.elements.m.value=m1}msg('日付が今日ではなかったため、入場していません。今日の画面に切り替えました',6000);return}
  if(typeof mine==='function'&&mine().length){msg('すでに入場中です。先に退場してください');return}
  let p=S.find(x=>x.id==='etc0');if(!p){p={id:'etc0',cv:'e:🧰',name:'登録外の現場(応援など)',addr:'',status:'施工中',start:today(),end:today(),tasks:[],docs:[],reports:[],photos:[],visits:[],members:[]};S.push(p)}p.visits=p.visits||[];
  const v={id:nid(),n:eme,g:'',in:new Date().toISOString(),out:null,uid:window.MYUID||'',site:s.slice(0,40),memo:(f.get('m')||'').trim().slice(0,300)};
  p.visits.unshift(v);st.ek='';stamp({name:v.site,loc:null},v,'in');save();render();msgS(eme+'さん 入場しました '+hm(v.in))};
 const etm=document.getElementById('etm');if(etm)etm.onchange=()=>{eo.memo=etm.value.trim().slice(0,300);save()};
 const eto=document.getElementById('eto');if(eto)eto.onclick=()=>{if(!meOK())return;if(etm)eo.memo=etm.value.trim().slice(0,300);eo.out=new Date().toISOString();stamp({name:eo.site||'',loc:null},eo,'out');save();render();msgS(eo.n+'さん 退場しました '+hm(eo.out))};
 const sh=n=>{const d=new Date(st.day);if(mo)d.setMonth(d.getMonth()+n,1);else d.setDate(d.getDate()+n);st.day=ld(d);render()};
 $('#apv').onclick=()=>sh(-1);$('#anx').onclick=()=>sh(1);const atd=$('#atd');if(atd)atd.onclick=()=>{st.day=ld(new Date());render()};
 $('#apf').onchange=e=>{st.pf=e.target.value;render()};
}
/* 記録の番号。2人が同じ瞬間に押しても重ならないように、時刻に乱数を足す */
const nid=()=>Date.now()*1000+Math.floor(Math.random()*1000);
const pad=x=>String(x).padStart(2,'0');
const hm=s=>{const d=new Date(s);return pad(d.getHours())+':'+pad(d.getMinutes())};
const dt=s=>{const d=new Date(s);return (d.getMonth()+1)+'/'+d.getDate()};
const dur=(a,b)=>{const m=Math.max(0,Math.round((new Date(b)-new Date(a))/6e4));return Math.floor(m/60)+'時間'+m%60+'分'};
function gps(cb){if(!navigator.geolocation){cb(null,'この端末では使えません');return}navigator.geolocation.getCurrentPosition(q=>cb({la:q.coords.latitude,lo:q.coords.longitude}),()=>cb(null,'位置情報を取得できません(許可設定を確認してください)'),{enableHighAccuracy:true,timeout:10000})}
const dist=(a,b)=>{const r=x=>x*Math.PI/180,u=Math.sin(r(b.la-a.la)/2)**2+Math.cos(r(a.la))*Math.cos(r(b.la))*Math.sin(r(b.lo-a.lo)/2)**2;return 12742*Math.asin(Math.sqrt(u))};
function extra(p){
 const F=(id,fn)=>{const f=$(id);if(f)f.onsubmit=ev=>{ev.preventDefault();const d=new FormData(f);fn(d);save();keepF(id,d);render()}};
 const pf=$('#pf');if(pf)pf.onchange=()=>{const fs=[...pf.files];let n=fs.length;fs.forEach(f=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,800/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);p.photos.unshift({u:c.toDataURL('image/jpeg',0.6),d:today()});if(--n==0){save();render()}};im.src=r.result};r.readAsDataURL(f)})};
 F('#fv',f=>{if(myIn()){msg('すでに入場中です。先に退場してください');return}const m=p.members.find(x=>x.n===f.get('n')),v={id:nid(),n:f.get('n'),g:mG(p,m),in:new Date().toISOString(),out:null,uid:window.MYUID||''};p.visits.unshift(v);stamp(p,v,'in')});
 F('#fwk',f=>{const d=f.get('d');p.reports=p.reports||[];p.reports.unshift({d:d,t:String(f.get('t')).trim(),at:new Date().toISOString(),by:MYN()});if(d!==today())p.reports.sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:(a.at||'')<(b.at||'')?1:-1);setTimeout(()=>msgS('作業内容を保存しました'),0)});
 F('#fg',f=>{const z=k=>String(f.get(k)||'').trim();/* 前に消した同じ名前のグループの人が、勝手に入らないようにする */p.members.forEach(m=>{if(m.g===z('name')&&!gHas(p,m.g))delete m.g});p.groups.push({name:z('name'),leader:z('leader'),work:z('work')})});
 {const f=$('#fg'),go=f&&f.onsubmit;if(f)f.onsubmit=ev=>{const n=f.elements.name;if(p.groups.some(x=>nmK(x.name)===nmK(n.value))){ev.preventDefault();fErr(n,'同じ名前のグループがあります。別の名前にしてください');return}go(ev)}}
 {const f=$('#fa');if(f)f.onsubmit=ev=>{ev.preventDefault();const a=f.elements.m,b=f.elements.g;if(!p.groups.length){fErr(b,'先に、上でグループを作成してください');return}if(!a.value){fErr(a,'メンバーを選んでください');return}if(!b.value){fErr(b,'グループを選んでください');return}
  const n=a.value,g=b.value;let m=p.members.find(x=>x.n===n);if(!m){m={n:n,r:'',t:''};p.members.push(m)}if(m.g===g){msg(n+'さんは、すでに「'+g+'」です');return}m.g=g;save();a.blur();b.blur();render();msgS(n+'さんを「'+g+'」に割り当てました')}}
 F('#fm',f=>p.money.push({k:f.get('k'),n:f.get('n'),a:+f.get('a')||0}));
 F('#fmb',f=>{p.members.push({n:f.get('n'),r:f.get('r'),t:f.get('t')});setTimeout(()=>msgS('メンバーを追加しました'),0)});
 F('#fc',f=>p.chat.push({w:f.get('w')||'自分',t:f.get('t'),d:today(),at:new Date().toISOString()}));
 impInit(p);
 const g=(id,fn)=>{const b=$(id);if(b)b.onclick=()=>gps((pos,err)=>{if(!pos){$('#gm').innerHTML='<small>'+err+'</small>';return}fn(pos)})};
 g('#g1',pos=>{$('#gm').innerHTML='<div>現在地 '+pos.la.toFixed(5)+', '+pos.lo.toFixed(5)+(p.loc?'<small>現場まで約'+dist(pos,p.loc).toFixed(2)+'km</small>':'<small>現場位置が未登録です</small>')+'</div>'});
 g('#g2',pos=>{const go=()=>{p.loc=pos;save();render();msgS('現場の位置を登録しました')};if(p.loc)askOK('現場の位置を変えますか?','今の登録を、いまいる場所に置き換えます(約'+(dist(p.loc,pos)*1000).toFixed(0)+'m 動きます)。','変える',go);else go()});
 g('#g3',pos=>{p.reports.unshift({d:today(),t:'📍 現場に到着 '+pos.la.toFixed(5)+', '+pos.lo.toFixed(5),at:new Date().toISOString(),by:MYN()});save();st.tab='rep';render()});
}
document.addEventListener('click',ev=>{const p=S.find(x=>x.id===st.pid);if(!p)return;const el=ev.target.closest('[data-pd],[data-md],[data-bd],[data-vo],[data-vd],[data-gd]');if(!el)return;if(el.dataset.vo){const v=p.visits.find(x=>x.id==el.dataset.vo);if(v&&canV(v)){v.out=new Date().toISOString();stamp(p,v,'out')}}if(el.dataset.vd){const dv=p.visits.find(x=>x.id==el.dataset.vd);if(dv&&(!(typeof CLOUD!=='undefined'&&CLOUD)||window.ISADM))p.visits=p.visits.filter(x=>x.id!=el.dataset.vd)}if(el.dataset.gd!==undefined)p.groups.splice(+el.dataset.gd,1);const m={pd:'photos',md:'money',bd:'members'};for(const k in m)if(el.dataset[k]!==undefined)p[m[k]].splice(+el.dataset[k],1);save();render()});
document.addEventListener("click",e=>{
 const g=k=>e.target.closest("["+k+"]");let el;
 if((el=g("data-f"))&&fOK(el.dataset.f)){st.f=el.dataset.f;st.ys=[];st.ms=[];st.pg=false;render()}
 else if(el=g("data-p")){st.pid=+el.dataset.p;st.tab="home";st.vday='';st.fto=0;st.more=0;render();window.scrollTo(0,0)}
 else if(el=g("data-more")){const m=document.querySelector('.pmore');if(m){m.hidden=!m.hidden;st.more=m.hidden?0:1;el.setAttribute('aria-expanded',!m.hidden)}}
 else if(el=g("data-tab")){st.tab=el.dataset.tab;st.fto=0;st.more=0;render();window.scrollTo(0,0)}
 else if(el=g("data-t")){st.t=el.dataset.t;st.pid=null;st.fo=0;st.more=0;st.favOnly=false;if(st.t==='att')st.day=ld(new Date());render()}
 else{const p=S.find(x=>x.id===st.pid);if(!p)return;
  if(el=g("data-done")){if(Date.now()-MDLT<350)return;const t=p.tasks[+el.dataset.done],on=t.done^=1,k=JSON.stringify([t.n,t.s,t.e]);save();render();msgSU('「'+t.n+'」を'+(on?'完了にしました':'未完了に戻しました'),()=>{const q=S.find(x=>x.id===p.id),z=q&&q.tasks.find(x=>JSON.stringify([x.n,x.s,x.e])===k&&!!x.done===!!on);if(z){z.done=on?0:1;save();render()}})}
  else if(el=g("data-del")){p.tasks.splice(+el.dataset.del,1);save();render()}
  else if(el=g("data-rd")){p.reports.splice(+el.dataset.rd,1);save();render()}
  else if(el=g("data-up")){const d=p.docs.find(x=>x.f===el.dataset.up);d.c++;save();render()}}
});
render();
