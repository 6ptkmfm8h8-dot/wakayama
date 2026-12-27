/* TANE: アプリの部品だけを端末に置き、2回目からすぐ開くようにする。
   案件・写真・勤怠などのデータと、ログインの通信には触らない。 */
const VER='30226e6ca61f',SHELL='tane-app-'+VER,LIB='tane-lib-1',FB=["https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js","https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js","https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js"];
const CORE=['./','./firebase-config.js','./manifest.json?v=3','./icon-192.png?v=3'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(SHELL);
 /* 途中までしか取れなかった版は使わない(1つでも失敗したら、今の版のまま) */
 await Promise.all(CORE.map(async u=>{const r=await fetch(u,{cache:'no-cache'});if(!r.ok)throw new Error(u);await c.put(u.split('?')[0],r)}));
 const l=await caches.open(LIB);await Promise.all(FB.map(async u=>{if(await l.match(u))return;try{const r=await fetch(u,{mode:'cors',credentials:'omit'});if(r.ok)await l.put(u,r)}catch(x){}}));
 await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('tane-')&&k!==SHELL&&k!==LIB)await caches.delete(k);
 const l=await caches.open(LIB);for(const r of await l.keys())if(!FB.includes(r.url)&&!r.url.includes('/img/'))await l.delete(r);
 await self.clients.claim()})()));
self.addEventListener('message',e=>{if(e.data==='ver'&&e.source)e.source.postMessage({tane:VER})});
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url),own=u.origin===location.origin,base=new URL('./',self.registration.scope).pathname;
 if(q.mode==='navigate'){if(own&&(u.pathname===base||u.pathname===base+'index.html'))e.respondWith(caches.open(SHELL).then(c=>c.match('./')).then(r=>r||fetch(q)));return}
 if(own&&u.pathname.startsWith(base)){const p='./'+u.pathname.slice(base.length).replace(/^index\.html$/,'');if(CORE.some(x=>x.split('?')[0]===p)){e.respondWith(caches.open(SHELL).then(c=>c.match(p)).then(r=>r||fetch(q)));return}
  if(p.startsWith('./img/'))e.respondWith(caches.open(LIB).then(async c=>{const h=await c.match(q);if(h)return h;const r=await fetch(q);if(r.ok)c.put(q,r.clone());return r}));return}
 if(FB.includes(q.url))e.respondWith(caches.open(LIB).then(async c=>await c.match(q.url)||fetch(q)))});
