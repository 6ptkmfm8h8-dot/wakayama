/* ===== 顔認証で開く =====
   端末の顔・指紋・暗証番号で画面の鍵を開ける。登録や承認の仕組みには触らない。この端末だけの設定(wk-fa)。
   ほかの部品より先に動かし、鍵がかかっている間は中身を1度も見せない */
window.FAX=(function(){
const KEY='wk-fa',UID='wk-fi',AT='wk-fat',AWAY=5*6e4,REAL=!!window.FBCONFIG||/\.github\.io$/.test(location.hostname),DEMO=!REAL;
const mem={},get=k=>{try{const v=localStorage.getItem(k);return v===null?(mem[k]||''):v}catch(e){return mem[k]||''}},put=(k,v)=>{mem[k]=v;try{localStorage.setItem(k,v)}catch(e){}},del=k=>{delete mem[k];try{localStorage.removeItem(k)}catch(e){}};
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))),raw=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),rnd=n=>crypto.getRandomValues(new Uint8Array(n));
const E=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),onF=()=>!!get(KEY),root=document.documentElement;
/* ログアウトや利用停止で登録が消えた端末では、顔認証の設定も消す */
if(REAL&&onF()&&get('wk-ok')!=='1')del(KEY);
let can=DEMO?1:-1,busy=0,left=0,own=0,ac=null,go=null;
if(!DEMO)(async()=>{try{can=window.PublicKeyCredential&&await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()?1:0}catch(e){can=0}paint()})();
const cs=document.createElement('style');cs.textContent=`html.flk body>*:not(#flk):not(#fdm){visibility:hidden!important}html.flk,html.flk body{overflow:hidden!important}
#flk{position:fixed;inset:0;z-index:500;background:#F3F6F4;background:var(--p-bg,#F3F6F4);color:#202C26;color-scheme:light;display:flex;align-items:center;justify-content:center;padding:24px;overflow:auto;font-weight:500}
#flk>div{width:100%;max-width:320px;text-align:center}#flk h1{margin:4px 0 2px;font-size:32px;line-height:1.1;font-style:italic;font-weight:800;letter-spacing:.04em;color:#1d5a2b}#flk p{margin:0 0 28px;font-size:15px;color:#5a665f;overflow-wrap:anywhere}
#flk button{font-family:inherit;width:100%;min-height:52px;border-radius:12px;border:0;font-size:16px;font-weight:600}#flk .m{background:var(--p-main,#326B57);color:#fff;display:flex;align-items:center;justify-content:center;gap:10px}#flk .m svg{width:26px;height:26px}#flk button:disabled{opacity:.55}
#flk .s{background:none;color:#326B57;color:var(--p-main,#326B57);min-height:48px;margin-top:8px;font-size:14.5px}#flk .e{min-height:22px;margin:14px 0 0;font-size:14px;line-height:1.6;color:#b3261e}#flk form{display:block;margin:12px 0 0;padding:0!important;background:none!important;border:0!important;box-shadow:none!important;text-align:left}#flk label{display:block;font-size:13px;color:#5a665f}#flk input{width:100%;box-sizing:border-box;height:50px;margin:6px 0 12px;padding:0 14px;font-size:16px;border:1px solid #c5cec9;border-radius:12px;background:#fff!important;color:#202C26!important}
#fdm{position:fixed;inset:0;z-index:510;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center;padding:16px;color-scheme:light}#fdm>div{width:100%;max-width:360px;background:#fff;color:#202C26;border-radius:18px;padding:18px;text-align:center;font-size:14px;line-height:1.7;margin-bottom:env(safe-area-inset-bottom,0px)}#fdm b{display:block;font-size:16px;margin-bottom:4px}#fdm button{font-family:inherit;width:100%;min-height:48px;border-radius:12px;border:1px solid #d5dbd7;background:#fff;color:#202C26;font-size:15px;font-weight:600;margin-top:10px}#fdm .m{background:#326B57;border-color:#326B57;color:#fff}
.fao{display:block!important}.fao>div{display:flex;align-items:center;justify-content:space-between;gap:12px}.fao .t{display:flex;align-items:center;gap:8px;font-weight:600}.fao .t svg{width:22px;height:22px;flex:none}.fao small{display:block;color:var(--sub);font-size:12.5px;line-height:1.6;margin-top:4px;font-weight:500}.fao .go{width:100%;min-height:44px;margin-top:10px;border:1px solid var(--ln);border-radius:8px;background:none;color:var(--tx);font-size:14px;font-weight:600;font-family:inherit}.fao .er{color:var(--tc62828,#c62828)}
.fsw{position:relative;flex:none;width:52px;height:44px;border:0;background:none;padding:0}.fsw::before{content:'';position:absolute;left:0;right:0;top:6px;height:32px;border-radius:16px;background:#8b9690;transition:background .15s}.fsw::after{content:'';position:absolute;left:3px;top:9px;width:26px;height:26px;border-radius:50%;background:#fff;transition:transform .15s}.fsw[aria-checked=true]::before{background:var(--c-main,#326B57)}.fsw[aria-checked=true]::after{transform:translateX(20px)}.fsw:disabled{opacity:.45}`;
document.head.appendChild(cs);
const IC='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M9 9.5v1M15 9.5v1M12 9.5v3.2h-.8M9 15.3c1.7 1.3 4.3 1.3 6 0"/></svg>';
const LOGO='<svg width="96" height="80" aria-hidden="true" viewBox="180 285 645 540"><defs><linearGradient id="fa2" gradientUnits="userSpaceOnUse" x1="470" y1="600" x2="780" y2="320"><stop offset="0" stop-color="#1d5a2b"/><stop offset=".3" stop-color="#1f622b"/><stop offset=".75" stop-color="#3f962c"/></linearGradient><linearGradient id="fb2" gradientUnits="userSpaceOnUse" x1="530" y1="520" x2="790" y2="330"><stop offset="0" stop-color="#2f7d26"/><stop offset="1" stop-color="#419a2d"/></linearGradient></defs><g fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round"><path d="M462 574C330 585 232 520 217 402C330 385 440 430 484 560" fill="#e6ee80" stroke="#4aa930"/><path d="M500 512C545 385 640 322 785 325C775 450 680 535 520 514Z" fill="#eef1cc" stroke="none"/><path d="M785 325C775 450 680 525 530 515" stroke="url(#fb2)"/><path d="M488 788V565C492 415 610 317 785 325" stroke="url(#fa2)"/></g></svg>';
/* お試し版は、claude.aiの中で動くため本物の顔認証を呼べない。流れだけを見られるようにする */
const fake=t=>new Promise((ok,ng)=>{const o=document.createElement('div');o.id='fdm';o.innerHTML='<div role="dialog" aria-modal="true"><b>お試し版の画面です</b>'+t+'<button type="button" class="m">顔が通ったことにする</button><button type="button">通らなかったことにする</button></div>';document.body.appendChild(o);const b=o.querySelectorAll('button');b[0].onclick=()=>{o.remove();ok()};b[1].onclick=()=>{o.remove();ng({name:'NotAllowedError'})};b[0].focus()});
/* 本人の確認(顔・指紋・暗証番号)まで済んだ印があるときだけ通す */
const uv=a=>!!(new Uint8Array(a)[32]&4);
async function make(){
 if(DEMO){await fake('本番では、ここでiPhoneの登録の画面が出ます。「続ける」を押して、顔を向けます。');return 'demo'}
 let id=get(UID);if(!id){id=b64(rnd(16));put(UID,id)}const n=get('wk-name')||'TANE';
 const c=await navigator.credentials.create({publicKey:{challenge:rnd(32),rp:{name:'TANE'},user:{id:raw(id),name:n,displayName:n},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required',residentKey:'discouraged'},attestation:'none',timeout:6e4}});
 if(!c)throw{name:'NotAllowedError'};return b64(c.rawId)}
async function check(sg){
 if(DEMO)return fake('本番では、ここでiPhoneの顔認証が動きます。');
 const c=await navigator.credentials.get({signal:sg,publicKey:{challenge:rnd(32),allowCredentials:[{type:'public-key',id:raw(get(KEY)),transports:['internal']}],userVerification:'required',timeout:6e4}});
 if(!c||b64(c.rawId)!==get(KEY)||!uv(c.response.authenticatorData))throw{name:'NotAllowedError'}}
const stay=()=>{try{sessionStorage.setItem(AT,String(Date.now()))}catch(e){}};
function open(){const o=document.getElementById('flk');if(o)o.remove();root.classList.remove('flk');left=0;go=null;if(ac){ac.abort();ac=null}const d=document.getElementById('fdm');if(d)d.remove();stay()}
function lock(){
 if(!onF()||document.getElementById('flk'))return;try{document.activeElement&&document.activeElement.blur()}catch(e){}
 const n=get('wk-name'),o=document.createElement('div');o.id='flk';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','TANEを開く');
 o.innerHTML='<div>'+LOGO+'<h1>TANE</h1><p>'+(n?E(n)+' さん':'')+'</p><button type="button" class="m">'+IC+'顔認証で開く</button><div class="p"></div><button type="button" class="s">顔認証が使えないとき</button><div class="e" role="alert"></div></div>';
 root.classList.add('flk');document.body.appendChild(o);const q=s=>o.querySelector(s),say=t=>{q('.e').textContent=t};
 /* auto は、開いた時に自動で出す分。出せない端末もあるので、その時は何も言わずボタンを待つ。ボタンを押したら自動の分はやめてやり直す */
 go=async auto=>{if(auto&&(ac||busy))return;if(ac)ac.abort();const c=ac=new AbortController();if(!auto)say('');
  try{await check(c.signal);if(ac===c&&o.isConnected){ac=null;open()}}catch(e){if(ac!==c)return;ac=null;if(auto)return;say(e&&e.name==='NotAllowedError'?'確認できませんでした。もう一度押すか、下の「顔認証が使えないとき」を押してください':'この開き方では顔認証が動きません。下の「顔認証が使えないとき」を押してください')}};
 q('.m').onclick=()=>{if(!busy)go(0)};
 q('.s').onclick=()=>{if(ac){ac.abort();ac=null}q('.s').hidden=true;q('.s').style.display='none';say('');
  if(window.ISADM){q('.p').innerHTML='<button type="button" class="s">管理者のGoogleでログインし直す</button>';q('.p .s').onclick=()=>{if(navigator.onLine===false){say('電波のよい所で押してください');return}say('ログアウトしています…');del(KEY);window.admLogout().catch(()=>location.reload())};return}
  q('.p').innerHTML='<form novalidate><label for="flp">TANEのパスワード</label><input id="flp" type="password" autocomplete="current-password" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="100"><button class="m">パスワードで開く</button></form>';
  const f=q('form'),i=q('#flp'),b=f.querySelector('button');i.focus();
  f.onsubmit=async e=>{e.preventDefault();e.stopPropagation();if(ac){ac.abort();ac=null}if(busy)return;if(!i.value){say('パスワードを入れてください');return}
   if(DEMO){open();return}
   if(navigator.onLine===false){say('パスワードの確認には電波が必要です。電波のよい所で、もう一度押してください');return}
   busy=1;b.disabled=true;b.textContent='確認中…';say('');
   /* 今の登録と同じ決まりで、パスワードが合うかをサーバーに確かめてもらう。承認はそのまま */
   const lim=p=>Promise.race([p,new Promise((_,j)=>setTimeout(()=>j({code:'timeout'}),12e3))]);
   try{const r=(await lim(window.claude.use('db'))).doc('staff/'+await (await lim(window.claude.use('user'))).id()),s=await lim(r.get({source:'server'})),d=s.exists&&s.data();
    if(!d||d.ok!==true){del(KEY);location.reload();return}
    await lim(r.update({code:i.value,t:new Date().toISOString()}));open()}
   catch(x){say(x&&x.code==='permission-denied'?'パスワードが違います':'通信できませんでした。電波のよい所で、もう一度押してください')}
   busy=0;b.disabled=false;b.textContent='パスワードで開く'}}}
const body=()=>{const v=onF(),no=can===0;return '<div><span class="t">'+IC+'顔認証で開く</span><button type="button" class="fsw" role="switch" data-fa="sw" aria-label="顔認証で開く" aria-checked="'+v+'" '+(can===1||v?'':'disabled')+'></button></div><small>'+(no&&!v?'この開き方、またはこの端末では使えません。ホーム画面のTANEか、Safari・Chromeで開いて、端末の画面ロックも確かめてください。':v?'オンです。TANEを開くたびに確認します。':'TANEを開くときに、顔・指紋・端末の暗証番号で確認します。共用の端末では使わないでください。')+'</small>'+(DEMO&&v?'<button type="button" class="go" data-fa="try">開くときの画面を見る</button>':'')+'<small class="er" role="status"></small>'};
function paint(t){const r=document.getElementById('fao');if(!r)return;r.innerHTML=body();if(t)r.querySelector('.er').textContent=t}
document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('[data-fa]');if(!b||b.disabled||busy)return;
 if(b.dataset.fa==='try'){lock();auto();return}
 if(onF()){del(KEY);paint();if(window.msg)msg('顔認証をオフにしました');return}
 busy=1;b.disabled=true;let er='';try{put(KEY,await make());stay();if(window.msg)msg('設定できました。次から顔認証で開きます',4000)}
 catch(x){er=x&&x.name==='NotAllowedError'?'設定できませんでした。もう一度オンにしてください。':'この開き方では設定できません。ホーム画面のTANEか、Safari・Chromeで開いてください。'}
 busy=0;paint(er)});
/* 離れた時点で鍵をかけ、戻ったら自動で確かめる。写真を撮る・電話・地図など、TANEの中から出た時だけは、5分以内なら鍵をかけない */
function auto(){setTimeout(()=>{if(go&&!document.hidden&&document.getElementById('flk')&&!document.querySelector('#flk form'))go(1)},250)}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('input[type=file],a[href^="tel:"],a[target=_blank],a[download]'))own=Date.now()},true);
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){if(busy||ac)return;if(document.getElementById('flk'))return;stay();if(own&&Date.now()-own<6e4)left=Date.now();else lock();own=0}
 else{if(left&&Date.now()-left>=AWAY)lock();left=0;auto()}});
/* 更新などでアプリが自分で読み直した直後は、もう一度は聞かない */
let at=0,rl=0;try{at=+sessionStorage.getItem(AT)||0;rl=performance.getEntriesByType('navigation')[0].type==='reload'}catch(e){}
if(onF()&&!(rl&&Date.now()-at>=0&&Date.now()-at<15e3))lock();
if(document.getElementById('flk'))auto();
return{row:()=>'<div class="hmo fao" id="fao">'+body()+'</div>'}})();
