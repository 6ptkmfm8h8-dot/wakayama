if(typeof CLOUD!=='undefined'&&CLOUD){(function(){
const sg=(k)=>{try{return localStorage.getItem(k)||''}catch(e){return ''}};
document.addEventListener('click',e=>{if(e.target.closest('#chn'))whoBox()});
function panel(h){
 const o0=document.getElementById('gate');if(o0)o0.remove();
 const o=document.createElement('div');o.id='gate';o.style.cssText='position:fixed;left:0;top:0;right:0;bottom:0;z-index:300;background:linear-gradient(160deg,#2f8f6b,#1d6b53);display:flex;align-items:center;justify-content:center;padding:24px;overflow:auto';
 o.innerHTML='<div style="background:var(--bffffff,#fff);color:var(--t222222,#222);border-radius:16px;padding:22px;width:100%;max-width:340px"><div style="text-align:center;margin:4px 0 16px;color:var(--t1d5a2b,#1d5a2b)"><svg width="96" height="80" aria-hidden="true" viewBox="180 285 645 540"><defs><linearGradient id="ta2" gradientUnits="userSpaceOnUse" x1="470" y1="600" x2="780" y2="320"><stop offset="0" stop-color="#1d5a2b"/><stop offset=".3" stop-color="#1f622b"/><stop offset=".75" stop-color="#3f962c"/></linearGradient><linearGradient id="tb2" gradientUnits="userSpaceOnUse" x1="530" y1="520" x2="790" y2="330"><stop offset="0" stop-color="#2f7d26"/><stop offset="1" stop-color="#419a2d"/></linearGradient></defs><g fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round"><path d="M462 574C330 585 232 520 217 402C330 385 440 430 484 560" fill="#e6ee80" stroke="#4aa930"/><path d="M500 512C545 385 640 322 785 325C775 450 680 535 520 514Z" fill="#eef1cc" stroke="none"/><path d="M785 325C775 450 680 525 530 515" stroke="url(#tb2)"/><path d="M488 788V565C492 415 610 317 785 325" stroke="url(#ta2)"/></g></svg><h2 style="margin:4px 0 6px;font-size:34px;line-height:1;font-style:italic;font-weight:900;letter-spacing:.04em">TANE</h2><div style="font-size:12px;font-weight:700;letter-spacing:.3em;margin:0 0 10px .3em">タネ</div><div style="font-size:12.5px;font-weight:700">人と仕事が、育つ。</div></div>'+h+(window.ISADM?'':'<button type="button" id="gad" style="width:100%;border:0;background:none;color:var(--t1d6b53,#1d6b53);font-size:13px;padding:14px 0 0;text-decoration:underline">🔑 管理者はこちら(Googleでログイン)</button><div id="gadm" role="status" style="color:var(--tb45309,#b45309);font-size:13px;line-height:1.6;margin-top:8px"></div>')+'</div>';
 document.body.appendChild(o);const g=o.querySelector('#gad');if(g)g.onclick=()=>admLogin();return o}
const BT='width:100%;border:0;border-radius:10px;padding:13px;font-size:16px;font-weight:700;background:var(--p-main,#2f8f6b);color:#fff';
function showGate(pre,note){
 const adm=!!window.ISADM,is='width:100%;box-sizing:border-box;padding:12px;font-size:16px;border:1px solid var(--lcccccc,#ccc);border-radius:10px;margin:4px 0 12px';
 const o=panel('<div style="font-size:13px;color:var(--t666666,#666);margin-bottom:14px">'+esc(note)+'</div>'+(adm?'':'<label style="font-size:13px">パスワード</label><input id="gpw" type="password" autocomplete="current-password" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="100" style="'+is+'">')+'<label style="font-size:13px">お名前(例: 山田太郎)</label><input id="gnm" autocomplete="name" maxlength="30" style="'+is+'"><div style="font-size:13px">画面の色<small style="color:#666;margin-left:6px">あとから変えられます</small></div>'+clH()+'<div id="gerr" style="color:var(--tdd3333,#d33);font-size:13px;min-height:18px"></div><button id="gok" type="button" style="'+BT+'">はじめる</button>');
 o.querySelector('#gnm').value=pre||'';
 const err=t=>{o.querySelector('#gerr').textContent=t},btn=o.querySelector('#gok');
 const done=nm=>{window.setMe(nm);location.reload()};let sure='';
 btn.onclick=async()=>{
  const nm=o.querySelector('#gnm').value.trim();if(!nm){err('お名前を入れてください');return}
  if(adm){done(nm);return}
  const pw=o.querySelector('#gpw').value;if(!pw){err('パスワードを入れてください');return}
  btn.disabled=true;btn.textContent='確認中…';err('');
  const re=t=>{btn.disabled=false;btn.textContent='もう一度送る';err(t)};
  try{
   const db=await claude.use('db'),uid=await (await claude.use('user')).id(),r=db.doc('staff/'+uid);let c=null;
   /* 今の登録を確かめてから送る。確かめられなければ、何も送っていないと言い切れる */
   try{c=await TO(r.get({source:'server'}),12000)}catch(e){re((navigator.onLine===false?'電波がありません。':'通信できませんでした。')+'申請はまだ送っていません。電波のよい所で、もう一度押してください');return}
   const d=c&&c.exists&&c.data();
   if(d&&d.n&&d.n!==nm&&sure!==nm){btn.disabled=false;const inn=window.mine&&window.mine().length;if(inn){btn.textContent='はじめる';err('「'+d.n+'」さんが入場中です。先に退場してから、名前を変えてください');return}sure=nm;btn.textContent='「'+nm+'」に切り替える';err('この端末は「'+d.n+'」さんで登録されています。切り替えると管理者の承認がもう一度必要になり、「'+d.n+'」さんはこの端末で使えなくなります。よければ、もう一度押してください');return}
   /* 申請は端末ごとに1つの場所へ書くので、送り直しても1件のまま */
   const t=new Date().toISOString();try{localStorage.setItem('wk-apply',JSON.stringify({n:nm,t:t}))}catch(e){}
   showSend(r,nm,t,d&&d.ok===true&&d.n===nm?r.update({code:pw,t:t}):r.set({n:nm,code:pw,t:t}));
  }catch(e){re('申請できませんでした。もう一度押してください('+(e&&e.code||'不明')+')')}
 };
}
const TO=(p,ms)=>Promise.race([p,new Promise((_,j)=>setTimeout(()=>j({code:'timeout'}),ms))]);
/* 申請を送っている画面。届いたと確かめるまで待ち、途中で押し直させない。W が無いときは、前に送った申請の続き */
function showSend(r,nm,t,W){
 const o=panel('<div class="ldg" style="padding:6px 0 0"><i></i></div><div id="gst" role="status" style="font-size:16px;font-weight:700;text-align:center"></div><div id="gsd" style="font-size:13px;color:var(--t666666,#666);margin:10px 0 4px;line-height:1.7"></div>');
 const say=(a,b)=>{const x=o.querySelector('#gst'),y=o.querySelector('#gsd');if(x){x.textContent=a;y.textContent=b}},t0=Date.now();let end=0,tm=0,bz=0;
 const clr=()=>{end=1;clearTimeout(tm);removeEventListener('online',chk);try{localStorage.removeItem('wk-apply')}catch(e){}};
 const ok=d=>{if(end)return;clr();window.setMe(nm);if(d.ok===true)location.reload();else showWait(r,nm)},bad=x=>{if(end)return;clr();showGate(nm,x)};
 say(W?'申請を送っています…':'前の申請を確かめています…','「'+nm+'」さんの申請です。このままお待ちください。');
 async function chk(){if(end||bz)return;bz=1;clearTimeout(tm);
  try{const z=await TO(r.get({source:'server'}),8000),pw=!!(z.metadata&&z.metadata.hasPendingWrites),d=z.exists&&z.data();
   if(!pw&&d&&d.n===nm&&d.t===t){ok(d);return}
   if(!pw&&!W){bad('前の申請は届いていませんでした。もう一度送ってください');return}}catch(e){}
  bz=0;if(end)return;if(Date.now()-t0>9000)say('申請はまだ届いていません',(navigator.onLine===false?'電波がありません。':'通信が不安定です。')+'この画面を開いたままにしてください。つながったら自動で届きます。押し直しは不要で、申請が2件になることはありません。');tm=setTimeout(chk,4000)}
 addEventListener('online',chk);
 if(W)W.then(chk,e=>{const c=e&&e.code||'';bad(c==='permission-denied'?'パスワードが違います。申請は届いていません':'申請は届いていません。もう一度送ってください('+(c||'通信')+')')});
 tm=setTimeout(chk,W?6000:300);
}
function showWait(r,n){
 const o=panel('<div style="font-size:34px;text-align:center;margin:8px 0">⏳</div><div style="font-size:15px;font-weight:700;text-align:center">管理者の承認を待っています</div><div style="font-size:13px;color:var(--t666666,#666);margin:10px 0 16px;line-height:1.6"><b>'+esc(n)+'</b> さんの申請は届いています。管理者がアプリで「承認」を押すと、自動で開きます。もう一度送る必要はありません。</div><button type="button" id="gre" style="'+BT+'">名前・パスワードを入れ直す</button>');
 o.querySelector('#gre').onclick=()=>showGate(n,'もう一度入れてください');
 r.onSnapshot(s=>{if(s.exists&&s.data().ok===true)location.reload()},()=>{});
}
/* データベースに断られたとき: 未登録・承認待ち・停止・パスワード変更 */
window.showGateX=showGate;
window.onDenied=async()=>{
 if(window.ISADM){panel('<div style="font-size:14px;line-height:1.7;margin:10px 0 16px"><b style="overflow-wrap:anywhere">'+esc(window.admMail?window.admMail():'')+'</b><br>このGoogleアカウントは管理者として登録されていません。管理者のアカウントで入り直してください。</div><button type="button" id="gout" style="'+BT+'">ログアウト</button>').querySelector('#gout').onclick=()=>admLogout();return}
 const db=await claude.use('db'),uid=await (await claude.use('user')).id(),r=db.doc('staff/'+uid);let s=null;
 try{s=await Promise.race([r.get({source:'server'}),new Promise((_,j)=>setTimeout(()=>j({code:'unavailable'}),12000))])}catch(e){if(!e||e.code!=='permission-denied'){window.LDSLOW=1;window.LDERR='通信が不安定で、登録を確かめられませんでした';paintLater();return}}
 const d=s&&s.exists&&s.data(),n=sg('wk-name');
 if(d&&d.ok!==true&&sg('wk-ok')==='1'){showWait(r,String(d.n||n));return}
 /* 停止・パスワード変更のときは、端末に残った写しを消してから入り直してもらう */
 if(sg('wk-ok')==='1'){try{sessionStorage.setItem('wk-note',d?'パスワードが変わりました。新しいパスワードを入れてください':'この端末の利用が止められたか、登録がありません。もう一度登録してください')}catch(e){}await window.wipeLocal(!!s&&!s.exists);location.reload();return}
 if(!document.getElementById('gate'))showGate(n,'はじめに、パスワードとお名前を入れてください');
};
claude.use('user').then(async u=>{
 let nt='';try{nt=sessionStorage.getItem('wk-note')||'';sessionStorage.removeItem('wk-note')}catch(e){}
 /* 端末に残した名前だけが消えたときは、登録済みの名前をサーバーから戻す */
 if((sg('wk-ok')!=='1'||!sg('wk-name'))&&!nt&&!window.ISADM){try{const z=await Promise.race([(await claude.use('db')).doc('staff/'+await u.id()).get({source:'server'}),new Promise((_,j)=>setTimeout(j,6000))]),d=z.exists&&z.data();if(d&&d.ok===true&&d.n){window.setMe(String(d.n).slice(0,30));location.reload();return}}catch(e){}}
 if(sg('wk-ok')!=='1'&&!nt&&!window.ISADM){let q=null;try{q=JSON.parse(sg('wk-apply')||'null')}catch(e){}if(q&&q.n&&q.t){showSend((await claude.use('db')).doc('staff/'+await u.id()),String(q.n),String(q.t),null);return}}
 if(sg('wk-ok')!=='1'||!sg('wk-name')){showGate(sg('wk-name'),nt?nt:window.ISADM?'お名前を入れてください(最初の1回だけ)':'はじめに、パスワードとお名前を入れてください(最初の1回だけ)');return}
 if(window.ISADM)return;
 try{(await claude.use('db')).doc('staff/'+await u.id()).onSnapshot(s=>{const d=s.exists&&s.data(),o=!!d&&d.ok===true&&d.of===true;if(o!==!!window.OFC||!window.OFK){window.OFC=o;window.OFK=1;paintLater()}},()=>{})}catch(e){}
 try{const db=await claude.use('db'),s=await db.doc('staff/'+await u.id()).get({source:'server'});if(!s.exists&&!document.getElementById('gate'))showGate(sg('wk-name'),'安全のため、もう一度パスワードを入れてください');
  /* 記録に使う名前は、この端末で登録した名前にそろえる(承認待ちの間も同じ) */else if(s.exists&&s.data().n&&String(s.data().n).slice(0,30)!==MYN()){window.setMe(String(s.data().n).slice(0,30));window.regPerson&&window.regPerson();paintLater();msg('登録されている名前「'+MYN()+'」にそろえました',5000)}}catch(e){}
});
/* 公開中のページを他のサイトの中に埋め込ませない */
if(/\.github\.io$/.test(location.hostname)&&window.top!==window.self)document.documentElement.style.display='none';
})()}
