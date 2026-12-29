/* ===== 拡張: 写真・書類共有 / CSV / 押し忘れ修正 / 日報 / 遅れ警告 / 天気 ===== */
let CFOK=false,PENDEL=null;
function askDel(el){
 PENDEL=el;const old=document.getElementById('dcm');if(old)old.remove();
 const what=el.dataset&&el.dataset.lda?'全員の位置データを削除します。':el.id==='dp'?'この案件を削除します。<b style="color:var(--tdd3333,#d33)">この現場の入退場(勤怠)の記録も消えます。</b>先に「この現場を保存」がおすすめです。':'これを削除します。';
 const o=document.createElement('div');o.id='dcm';o.style.cssText='position:fixed;left:0;top:0;right:0;bottom:0;z-index:200;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:24px';
 o.innerHTML='<div style="background:var(--bffffff,#fff);color:var(--t222222,#222);border-radius:18px;padding:24px 20px;width:100%;max-width:320px;text-align:center;box-shadow:0 10px 40px rgba(0,0,0,.45)"><div style="font-size:38px">🗑</div><div style="font-size:18px;font-weight:800;margin:6px 0">削除しますか?</div><div style="font-size:14px;color:var(--t666666,#666);margin-bottom:18px">'+what+'<br>元に戻せません。</div><div style="display:flex;gap:10px"><button type="button" data-dcn="1" style="flex:1;padding:14px;border-radius:12px;border:1px solid var(--lcccccc,#ccc);background:var(--bffffff,#fff);color:var(--t222222,#222);font-size:16px">やめる</button><button type="button" data-dcy="1" style="flex:1;padding:14px;border-radius:12px;border:0;background:#d33;color:#fff;font-size:16px;font-weight:800">削除する</button></div></div>';
 document.body.appendChild(o);
}
const CLOUDX=typeof CLOUD!=='undefined'&&CLOUD;
(function(){const v=document.createElement('div');v.id='verb';v.textContent='ver 12/29-AI';v.style.cssText='position:fixed;right:6px;top:calc(env(safe-area-inset-top,0px) + 2px);font-size:9px;font-weight:400;color:#9DA7A1;opacity:.55;z-index:30;pointer-events:none';document.body.appendChild(v)})();
const fsx=()=>firebase.firestore();
const md=s=>{const d=new Date(s);return (d.getMonth()+1)+'/'+d.getDate()};
const xm=v=>v.out?Math.max(0,Math.round((new Date(v.out)-new Date(v.in))/6e4)):0;
const hh=m=>(Math.round(m/6)/10).toFixed(1)+'h';
const FL={pid:null,un:null,items:[],rdy:0,err:0};
const flWait=t=>FL.rdy?'':FL.err?`<div class='dempty' role='status'>${t}を読み込めませんでした。電波のよい所で、もう一度お試しください<br><button type='button' class='btn' data-flr='1' style='margin-top:8px'>もう一度読み込む</button></div>`:`<div class='dempty' role='status'>${t}を読み込んでいます…</div>`;
document.addEventListener('click',e=>{if(e.target.closest('[data-flr]')){stopFL();render()}});
function stopFL(){if(FL.un){try{FL.un()}catch(e){}}FL.un=null;FL.pid=null;FL.items=[];FL.rdy=FL.err=0}
const LDB=()=>new Promise((ok,ng)=>{const r=indexedDB.open('wk-files',1);r.onupgradeneeded=()=>r.result.createObjectStore('f',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>ng(r.error)});
const lreq=(mode,fn)=>LDB().then(d=>new Promise((ok,ng)=>{const tx=d.transaction('f',mode),rq=fn(tx.objectStore('f'));tx.oncomplete=()=>{d.close();ok(rq&&rq.result)};tx.onerror=()=>{d.close();ng(tx.error)}}));
async function localLoad(pid){
 try{const all=await lreq('readonly',os=>os.getAll());FL.pid=String(pid);FL.un=()=>{};FL.items=all.filter(f=>f.pid===String(pid)).map(f=>{const m=Object.assign({},f);delete m.data;return m}).sort((a,b)=>a.t<b.t?1:-1)}catch(e){FL.pid=String(pid);FL.un=()=>{};FL.items=[];window.LFERR=1}
 FL.rdy=1;
 const ae=document.activeElement;if(ae&&/INPUT|TEXTAREA|SELECT/.test(ae.tagName))return;if(document.getElementById('fvm'))return;render();
}
const LNOTE=()=>CLOUDX?'':`<div class='lnote'>📱 いまは、この端末だけに保存されます(他の人には見えません)。みんなで共有するには、GitHubのURLからアプリを開いてください。${window.LFERR?'<br>⚠ この端末では保存領域を使えません。':''}</div>`;
function watchFiles(pid){
 if(!CLOUDX){if(FL.pid===String(pid)&&FL.un)return;FL.rdy=0;FL.items=[];FL.pid=String(pid);FL.un=()=>{};localLoad(pid);try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}return}
 if(FL.pid===String(pid)&&FL.un)return;
 stopFL();FL.pid=String(pid);const ok=()=>{if(FL.pid===String(pid)&&!FL.rdy){FL.rdy=1;return 1}};
 FL.un=fsx().collection('files').where('pid','==',String(pid)).onSnapshot(s=>{
  FL.items=s.docs.map(d=>d.data()).filter(f=>okId(f.id)&&okId(f.pid)&&(!f.th||/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(f.th))).sort((a,b)=>a.t<b.t?1:-1);
  /* 端末の控えが空のときは、サーバーの返事を少し待ってから「ない」と出す */if(s.empty&&s.metadata&&s.metadata.fromCache&&navigator.onLine!==false)setTimeout(()=>{if(ok())paintLater()},6000);else ok();
  if(document.getElementById('fvm'))return;paintLater();
 },()=>{if(FL.pid!==String(pid))return;FL.err=1;FL.rdy=0;paintLater()});
}
const readURL=f=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(new Error('読み込めません'));r.readAsDataURL(f)});
/* 1回だけ開いて、必要な大きさをまとめて作る(向きは写真の情報どおり) */
async function shrinks(f,Z){const u=URL.createObjectURL(f);try{const im=await new Promise((ok,ng)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ng(new Error('画像を開けません'));i.src=u}),out=[];for(const [max,q] of Z){const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);const cx=c.getContext('2d');cx.imageSmoothingQuality='high';cx.drawImage(im,0,0,c.width,c.height);out.push(await new Promise((ok,ng)=>c.toBlob(b=>b?readURL(b).then(ok,ng):ng(new Error('画像を変換できません')),'image/jpeg',q)));c.width=c.height=0}return out}finally{URL.revokeObjectURL(u)}}
function shrink(f,max,q){return new Promise((res,rej)=>{const u=URL.createObjectURL(f),im=new Image();im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);const cx=c.getContext('2d');cx.imageSmoothingQuality='high';cx.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);res(c.toDataURL('image/jpeg',q))};im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('画像を開けません'))};im.src=u})}
let SLOW=0;const TO=p=>Promise.race([p,new Promise(r=>setTimeout(()=>{SLOW=1;r()},20000))]);
/* 写真・資料の画面から送る。送れなかった分だけ、その場でもう一度送れる */
const upAsk=async(p,l,kind,cat)=>{const left=await upFiles(p,l,kind,cat);if(left&&left.length)askOK('送れなかったものがあります',left.length+'件が残っています。電波のよい所で、もう一度送ってください。','もう一度送る',()=>upAsk(p,left,kind,cat));return left};
async function upFiles(p,list,kind,cat){
 const say=t=>{const m=document.getElementById('xmsg');if(m)m.textContent=t};
 const db=CLOUDX?fsx():null;let i=0,skip=[];SLOW=0;
 for(const f of list){i++;say('送っています '+i+'/'+list.length+' …');
  try{
   let data,th='',mime=f.type||'';
   if(/^image\//.test(mime)){[data,th]=await shrinks(f,[kind==='photo'?[1600,.8]:[2000,.82],[360,.7]]);mime='image/jpeg'}
   else{if(f.size>10*1024*1024){skip.push(f.name);continue}data=await readURL(f);if(!mime){mime='application/octet-stream'}}
   if(!CLOUDX){const lid=f._xid||Date.now()+'_'+Math.random().toString(36).slice(2,6);await lreq('readwrite',os=>os.put({id:lid,pid:String(p.id),kind:kind,cat:cat||'',name:f.name||'photo.jpg',mime:mime,size:Math.round(data.length*3/4),th:th,by:me0(),uid:'',t:new Date().toISOString(),data:data}));continue}
   const id=f._xid||Date.now()+'_'+Math.random().toString(36).slice(2,6);/* 送り直しても同じ番号を使い、2枚にならないようにする */try{f._xid=id}catch(e){}const CH=700000,n=Math.ceil(data.length/CH);
   for(let g=0;g<n;g+=8){const b=db.batch();for(let k=g;k<Math.min(n,g+8);k++)b.set(db.collection('fchunks').doc(id+'_'+k),{fid:id,i:k,d:data.slice(k*CH,(k+1)*CH)});
   await TO(b.commit())}
   await TO(db.collection('files').doc(id).set({id:id,pid:String(p.id),kind:kind,cat:cat||'',name:f.name||'photo.jpg',mime:mime,size:Math.round(data.length*3/4),n:n,th:th,by:me0(),uid:window.MYUID||'',t:new Date().toISOString()}));
  }catch(e){say('失敗しました: '+(e.message||e));return list.slice(i-1)}
 }
 if(!CLOUDX){FL.pid=null;FL.un=null;await localLoad(p.id)}
 if(skip.length){say('10MBを超えるため入れられませんでした: '+skip.join('、'));return}
 if(SLOW){say('電波が弱いため、まだ送り終わっていません。つながると自動で送られます。アプリの登録は消さないでください');return}
 say('完了しました');setTimeout(()=>say(''),2500);
}
/* 写真のタグとコメント(全員が入れられる)。追加工事の写真のコメントは、追加工事の画面で直す */
function pnBox(o,f){
 const pid=st.pid,P=()=>S.find(x=>x.id===pid),x=/^x:/.test(f.cat||''),b=o.querySelector('#pnb'),g0=pnG(P(),f.id),ro=roNow();let T=g0.t.slice(),c0=g0.c;
 if(ro){b.innerHTML=(g0.t.length?`<div>${g0.t.map(t=>'#'+t).join(' ')}</div>`:'')+(g0.c?`<div class='pnv'>${esc(g0.c)}</div>`:'');return}
 o.classList.add('pne');
 b.innerHTML=`<div class='pntg'>${PTG.map(t=>`<button type='button' data-t0='${t}' class='${T.includes(t)?'on':''}' aria-pressed='${T.includes(t)}'>${t}</button>`).join('')}</div>${x?"<div style='margin:4px 0;opacity:.8'>コメントは「追加工事・材料」の ✏️ 直す から入れます</div>":`<textarea id='pnx' rows='2' maxlength='200' aria-label='写真のコメント' placeholder='コメント(任意・200文字まで)'>${esc(c0)}</textarea>`}<button type='button' class='btn p' id='pns'>タグ${x?'':'・コメント'}を保存</button>`;
 const val=()=>({c:x?c0:b.querySelector('#pnx').value.trim(),t:PTG.filter(t=>T.includes(t))}),ch=()=>JSON.stringify(val())!==JSON.stringify({c:c0,t:g0.t});
 b.querySelectorAll('[data-t0]').forEach(z=>z.onclick=()=>{const t=z.dataset.t0,i=T.indexOf(t);if(i<0)T.push(t);else T.splice(i,1);z.classList.toggle('on',i<0);z.setAttribute('aria-pressed',i<0)});
 b.querySelector('#pns').onclick=()=>{const p=P();if(!p){msg('この現場が見つかりません');return}if(!ch()){msg('変わった所はありません');return}const k='pn_'+f.id,v=pnC(val());if(v)p[k]=v;else delete p[k];save();o.remove();render();msgS('写真の説明を保存しました')};
 o._x=()=>{if(ch())askOK('保存せずに閉じますか?','入れたタグ・コメントは残りません。','閉じる',()=>o.remove());else o.remove()};
}
/* 写真・資料の中身。登録後に変わらないので、全部そろっている控えがあれば通信しない。直前に見た数枚は手元にも残す */
const FCM=new Map();
async function fcGet(f){const h=FCM.get(f.id);if(h){FCM.delete(f.id);FCM.set(f.id,h);return h}
 const q=fsx().collection('fchunks').where('fid','==',f.id),J=s=>s.docs.map(d=>d.data()).sort((a,b)=>a.i-b.i),full=a=>f.n>0&&a.length===f.n&&a.every((x,i)=>x.i===i);let a=[];
 if(f.n>0)try{a=J(await q.get({source:'cache'}))}catch(e){}
 if(!full(a))a=J(await q.get());const d=a.map(x=>x.d).join('');if(d.length<6e6){FCM.set(f.id,d);while(FCM.size>6)FCM.delete(FCM.keys().next().value)}return d}
async function openFV(id){
 const f=FL.items.find(x=>x.id===id);if(!f)return;
 const o=document.createElement('div');o.id='fvm';
 o.style.cssText='position:fixed;left:0;top:0;right:0;bottom:0;z-index:90;background:rgba(0,0,0,.8);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:12px;color:#fff';
 o.innerHTML='<div id="fvb" style="max-width:100%;max-height:80vh;overflow:auto;text-align:center">読み込み中…</div><div style="margin-top:10px;font-size:12px">'+(xwCm(f)?'<div style="font-size:15px;margin-bottom:6px;white-space:pre-wrap;overflow-wrap:anywhere">'+esc(xwCm(f))+'</div>':'')+(f.kind==='photo'?'<div id="pnb"></div>':'')+esc(f.name)+'・'+esc(f.by||'')+'・'+md(f.t)+'</div><button type="button" data-fvx="1" style="margin-top:10px;padding:10px 24px;border-radius:20px;border:0;font-size:15px">閉じる</button>';
 document.body.appendChild(o);if(f.kind==='photo')pnBox(o,f);
 try{
  let data;if(CLOUDX){data=await fcGet(f)}else{const r=await lreq('readonly',os=>os.get(id));data=r&&r.data||''}
  const b=document.getElementById('fvb');if(!b)return;
  if(/^image\//.test(f.mime)&&/^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+\/=]+$/.test(data)){b.innerHTML='<img src="'+data+'" style="max-width:100%;max-height:70vh"><br><button type="button" id="fvs" style="margin-top:8px;padding:10px 16px;border:0;background:none;color:#fff;font-size:14px;text-decoration:underline">⬇ スマホに取り込む</button>';const c=atob(data.slice(data.indexOf(',')+1)),w=new Uint8Array(c.length);for(let i=0;i<c.length;i++)w[i]=c.charCodeAt(i);const bl=new Blob([w],{type:f.mime});b.querySelector('#fvs').onclick=()=>saveBlob(PSAN(f.name).replace(/\.[^.]*$/,'')+'.jpg',bl)}else if(/^image\//.test(f.mime)){b.textContent='この画像は表示できません'}
  else{/* 中身がプログラムとして動かないよう、PDF以外は「保存」だけにする */
   const k=data.indexOf(';base64,');if(k<0)throw new Error('形式');const bs=atob(data.slice(k+8)),u8=new Uint8Array(bs.length);for(let i=0;i<bs.length;i++)u8[i]=bs.charCodeAt(i);
   const pdf=u8[0]===37&&u8[1]===80&&u8[2]===68&&u8[3]===70,u=URL.createObjectURL(new Blob([u8],{type:pdf?'application/pdf':'application/octet-stream'}));
   b.innerHTML='<div style="font-size:40px">📄</div>'+(pdf?'<a href="'+u+'" target="_blank" rel="noopener noreferrer" style="display:inline-block;margin:10px;padding:12px 22px;border-radius:10px;background:#2f8f6b;color:#fff;text-decoration:none;font-size:16px">開く</a>':'')+'<button type="button" id="fvs" style="margin:10px;padding:12px 22px;border-radius:10px;border:0;background:var(--bffffff,#fff);color:var(--t222222,#222);font-size:16px">💾 保存</button>';const bl=new Blob([u8],{type:pdf?'application/pdf':'application/octet-stream'});b.querySelector('#fvs').onclick=()=>saveBlob(PSAN(f.name),bl)}
 }catch(e){const b=document.getElementById('fvb');if(b)b.textContent='読み込めませんでした'}
}
async function delFile(id){
 if(!CLOUDX){try{await lreq('readwrite',os=>os.delete(id))}catch(e){msg('削除できませんでした');return false}FL.pid=null;FL.un=null;await localLoad(st.pid);return true}
 const db=fsx();
 try{const s=await db.collection('fchunks').where('fid','==',id).get();const b=db.batch();s.docs.forEach(d=>b.delete(d.ref));b.delete(db.collection('files').doc(id));await b.commit();return true}catch(e){msg('削除できませんでした');return false}
}
/* 写真は60枚ずつ出す。すでに受け取った分は読み直さない */
const LZP=60;let PHO=null;
function lzPh(g,L,draw){if(PHO){PHO.disconnect();PHO=null}if(!g)return;let n=Math.max(LZP,st.phn||0);if(n>=L.length)return;const s=document.createElement('div');s.className='lzs';g.after(s);const more=()=>{const a=L.slice(n,n+LZP);n+=a.length;st.phn=n;g.insertAdjacentHTML('beforeend',a.map(draw).join(''));if(n>=L.length&&PHO){PHO.disconnect();PHO=null;s.remove()}};if(!window.IntersectionObserver){while(n<L.length)more();return}PHO=new IntersectionObserver(e=>{if(!e.some(x=>x.isIntersecting))return;more();if(PHO){PHO.unobserve(s);PHO.observe(s)}},{rootMargin:'900px 0px'});PHO.observe(s)}
function photosUI(p){let phC;
 const pf=document.getElementById('pf');if(!pf)return;const box=pf.closest('.sec');if(!box)return;
 watchFiles(p.id);
 const hid=TRF(p),ph=FL.items.filter(f=>f.kind==='photo'&&!hid.has(f.id)&&!hid.has(f.cat));
 const old=(p.photos||[]);if(st.ptp!==p.id){st.ptp=p.id;st.ptg=''}
 const tgs=PTG.filter(t=>ph.some(f=>pnG(p,f.id).t.includes(t)));if(!tgs.includes(st.ptg))st.ptg='';const pv=st.ptg?ph.filter(f=>pnG(p,f.id).t.includes(st.ptg)):ph,pcm=f=>pnG(p,f.id).c||xwCm(f);
 box.innerHTML=`${LNOTE()}<label class='btn p' style='display:block;text-align:center'>📷 写真を追加${CLOUDX?'(全員に共有されます)':''}<input type='file' id='xpf' accept='image/*' multiple hidden></label><div id='xmsg' style='font-size:12px;color:var(--sub);margin:6px 0;min-height:16px'></div>${tgs.length?`<div class='chips ptgs'>${['',...tgs].map(t=>`<button type='button' class='chip ${st.ptg===t?'on':''}' data-ptg='${t}'>${t||'すべて'}</button>`).join('')}</div>`:''}<div class='phg' style='display:grid;grid-template-columns:repeat(3,1fr);gap:6px'>${(st.phk===(p.id+'|'+st.ptg)||(st.phk=p.id+'|'+st.ptg,st.phn=0),pv.slice(0,Math.max(LZP,st.phn||0))).map(phC=f=>`<div data-fv='${esc(f.id)}' class='phc' style='position:relative'><img decoding='async' src='${esc(f.th)}' style='width:100%;height:104px;object-fit:cover;border-radius:8px;display:block'><div style='font-size:10px;color:var(--sub)'>${md(f.t)} ${esc(f.by||'')}${/^x:/.test(f.cat||'')?'・追加工事':''}</div>${pnG(p,f.id).t.length?`<div class='pnt'>${pnG(p,f.id).t.map(t=>`<i>${t}</i>`).join('')}</div>`:''}${pcm(f)?`<div class='pnc'>${esc(pcm(f))}</div>`:''}<button class='x phx' data-tx='file|${esc(f.id)}' aria-label='消す'>🗑</button></div>`).join('')||(FL.rdy?"<small>まだ写真がありません</small>":`<div style='grid-column:1/-1'>${flWait('写真')}</div>`)}</div>${old.length?`<h3 style='margin-top:16px'>この端末だけにある古い写真</h3><div class='grid' style='padding:6px 0'>${old.map((x,i)=>`<div class='pc'><img src='${esc(x.u)}' style='width:100%;height:120px;object-fit:cover;display:block'><div class='bd'><small>${esc(x.d)}</small> <button class='x' data-pd='${i}'>🗑</button></div></div>`).join('')}</div>`:''}`;
 lzPh(box.querySelector('.phg'),pv,phC);
 const inp=document.getElementById('xpf');inp.onchange=async()=>{const l=[...inp.files];inp.value='';const say=t=>{const m=document.getElementById('xmsg');if(m)m.textContent=t};say('写真を確かめています…');
  const seen=new Set(FL.items.filter(f=>f.kind==='photo'&&!hid.has(f.id)&&f.th).map(f=>f.th)),nw=[],du=[];for(const f of l){let t='';try{t=await shrink(f,360,.7)}catch(e){}if(t&&seen.has(t))du.push(f);else{if(t)seen.add(t);nw.push(f)}}say('');
  if(!du.length)return upAsk(p,nw,'photo','');askOK('同じ写真があります','選んだ'+l.length+'枚のうち'+du.length+'枚は、もう入っている写真と同じです。'+(nw.length?'<br>「やめる」を押すと、新しい'+nw.length+'枚だけを入れます。':''),'同じ写真も入れる',()=>upAsk(p,l,'photo',''),()=>{if(nw.length)upAsk(p,nw,'photo','')})};
 box.querySelectorAll('[data-ptg]').forEach(b=>b.onclick=()=>{st.ptg=b.dataset.ptg;render()});
}
const FTY=f=>{const n=(f.name||'').toLowerCase(),m=f.mime||'';if(/^image\//.test(m))return['IMG','#2f7fd6'];if(/\.pdf$/.test(n)||m==='application/pdf')return['PDF','#c0392b'];if(/\.(xlsx?|xlsm|csv)$/.test(n))return['XLS','#1f8a45'];if(/\.(docx?)$/.test(n))return['DOC','#2b5fb0'];if(/\.(pptx?)$/.test(n))return['PPT','#d2691e'];if(/\.(dwg|dxf|jww|jwc|sfc|zip|txt)$/.test(n))return[n.split('.').pop().toUpperCase().slice(0,3),'#6b7a74'];return['FILE','#6b7a74']};
const FSZ=b=>b>=1048576?(b/1048576).toFixed(1)+'MB':Math.max(1,Math.round(b/1024))+'KB';
function docsUI(p){
 const fm=document.getElementById('fd');if(!fm)return;const box=fm.closest('.sec');if(!box)return;
 watchFiles(p.id);
 const hid=TRF(p),ds=FL.items.filter(f=>f.kind==='doc'&&!hid.has(f.id));
 const inF=n=>ds.filter(f=>(f.cat||'未分類')===n);
 const cur=st.df,un=inF('未分類').length;
 const PRE=['図面','仕様書','申請書類','配線図','施工写真','その他'];
 if(cur&&(p.docs.some(d=>d.f===cur)||cur==='未分類')){
  const L=inF(cur);
  box.innerHTML=`${LNOTE()}<div class='dh'><button type='button' class='x dback' data-df=''>‹ 資料</button><div class='dt'>${esc(cur)}<small>${L.length}件</small></div></div>
<div class='dadd'><label class='dbtn'><span>＋</span>ファイルを追加<small>PDF・Excel・Word・画像など</small><input type='file' id='xdf' multiple hidden></label><label class='dbtn'><span>📷</span>撮影して追加<small>カメラで撮影</small><input type='file' id='xdc' accept='image/*' capture='environment' hidden></label></div>
<div id='xdrop' class='ddrop'>パソコンの場合は、ここにファイルをドラッグしても追加できます</div><div id='xmsg' class='dmsg'></div>
${L.map(f=>{const t=FTY(f);return `<div class='dfile' data-fv='${esc(f.id)}'><i class='dty' style='background:${t[1]}'>${esc(t[0])}</i><div class='dfn'><b>${esc(f.name)}</b><small>${esc(f.by||'')}・${md(f.t)}・${FSZ(f.size||0)}</small></div><button type='button' class='x' data-tx='file|${esc(f.id)}' aria-label='消す'>🗑</button></div>`}).join('')||flWait('資料')||"<div class='dempty'>まだ入っていません</div>"}`;
  const go=l=>{if(l.length)upAsk(p,l,'doc',cur)};
  const a=document.getElementById('xdf'),c=document.getElementById('xdc');
  a.onchange=()=>{const l=[...a.files];a.value='';go(l)};c.onchange=()=>{const l=[...c.files];c.value='';go(l)};
  const dz=document.getElementById('xdrop');
  ['dragenter','dragover'].forEach(ev=>box.addEventListener(ev,e=>{e.preventDefault();dz.classList.add('on')}));
  ['dragleave','drop'].forEach(ev=>box.addEventListener(ev,e=>{e.preventDefault();dz.classList.remove('on')}));
  box.addEventListener('drop',e=>{e.preventDefault();go([...(e.dataTransfer&&e.dataTransfer.files||[])])});
 }else{
  box.innerHTML=`${LNOTE()}<div class='dlab'>フォルダ</div>${p.docs.map(d=>`<div class='dfold' data-df='${esc(d.f)}'><i>▣</i><div class='dfn'><b>${esc(d.f)}</b><small>${FL.rdy?inF(d.f).length+'件':'読み込み中…'}</small></div>${!FL.rdy||inF(d.f).length?'':`<button type='button' class='x' data-tx='dir|${esc(d.f)}' aria-label='フォルダを消す'>🗑</button>`}<span class='dgo'>›</span></div>`).join('')}${un?`<div class='dfold' data-df='未分類'><i>▢</i><div class='dfn'><b>未分類</b><small>${un}件</small></div><span class='dgo'>›</span></div>`:''}${p.docs.length||un?'':"<div class='dempty'>フォルダを作って資料を入れましょう</div>"}
<form id='xfa' class='dnew'><div class='dlab'>フォルダを作る</div><div class='dr'><input name='f' required maxlength='30' placeholder='フォルダ名(例: 図面)'><button class='btn p'>作成</button></div><div class='dchips'>${PRE.filter(x=>!p.docs.some(d=>d.f===x)).map(x=>`<button type='button' data-fpre='${x}'>${x}</button>`).join('')}</div></form>`;
  const fa=document.getElementById('xfa');
  fa.onsubmit=e=>{e.preventDefault();const n=String(new FormData(e.target).get('f')||'').trim().slice(0,30);const h=n==='未分類'?n:(p.docs.find(d=>nmK(d.f)===nmK(n))||{}).f;if(!n)return;if(h){fErr(fa.f,'「'+h+'」というフォルダは、もうあります。別の名前にしてください');return}p.docs.push({f:n,c:0});save();render();msgS('フォルダ「'+n+'」を作りました')};
  fa.querySelectorAll('[data-fpre]').forEach(b=>b.onclick=()=>{fa.f.value=b.dataset.fpre;fa.f.focus()});
 }
}
function topIO(p){
 const a=$('#app');if(!a||!CLOUDX)return;const old=document.getElementById('topio');if(old)old.remove();
 const me=me0(),mine=(p.visits||[]).find(v=>!v.out&&v.uid&&v.uid===window.MYUID);
 /* 前の日の履歴を見ているときは、入場を出さない(その日の入場と間違えないように) */if(st.tab==='visits'&&st.vday&&st.vday!==ld(new Date())&&!mine)return;
 const oth=mine?null:myIn(),d=document.createElement('div');d.id='topio';d.style.cssText='margin:10px 12px 0';
 const td=ld(new Date()),dn=me?(p.visits||[]).filter(v=>v.out&&vMe(v)&&ld(v.in)===td).sort((x,y)=>x.in<y.in?1:-1)[0]:null;
 d.className='pio'+(mine?' in':'');d.style.cssText='';
 d.innerHTML=`<div class='pih'><i>${lic('user')}</i><div><b>${me?esc(me)+'さん':'名前が未登録です'}</b><small>${!me?'入場を押すと、登録画面が出ます':mine?hm(mine.in)+' に入場しました'+(ld(mine.in)===td?'':'('+dt(mine.in)+')'):oth?'「'+esc(oth.v.site||oth.p.name)+'」に '+hm(oth.v.in)+' から入場中です。先にそちらを退場してください':dn?'本日 '+hm(dn.in)+' – '+hm(dn.out)+' に入場しました':'まだ入場していません'}</small></div><em class='${mine?'on':''}'>${mine?'入場中':oth?'別の現場':dn?'退場済み':'未入場'}</em></div>${oth?'':`<div class='pib'>${mine?'':`<button type='button' class='go' data-bin='1'>${lic('login')}入場する</button>`}<button type='button' class='${mine?'go':''}' data-bout='1' ${mine?'':'disabled'}>${lic('logout')}退場する</button></div>`}`;
 const pm=a.querySelector('.pmore');const hm0=st.tab==='home'&&document.getElementById('hmt');if(hm0){hm0.parentNode.insertBefore(d,hm0);return}a.insertBefore(d,(pm&&pm.nextSibling)||a.firstChild);
}
function visitsExt(p){
 const f=document.getElementById('fv');
 if(f&&CLOUDX){
  const me=me0();
  const d=document.createElement('div');d.id='bigio';
  d.innerHTML=`<div class='row' style='display:block;text-align:center'><b>入場・退場は、画面の上のボタンで押せます</b><div style='font-size:13px;color:var(--sub);margin-top:4px'>${me?'<b>'+esc(me)+'</b> さんとして記録します':'名前が未登録です。入場を押すと登録画面が出ます'}</div></div>`;
  f.parentNode.replaceChild(d,f);
 }
 if(!ADM())return;
 document.querySelectorAll('#app [data-vo],#app [data-vd]').forEach(b=>{const id=b.dataset.vo||b.dataset.vd;if(b.previousElementSibling&&b.previousElementSibling.dataset&&b.previousElementSibling.dataset.ve)return;const e=document.createElement('button');e.className='x';e.dataset.ve=id;e.textContent='✏️';e.style.marginRight='4px';b.parentNode.insertBefore(e,b);if(b.dataset.vo){const t=document.createElement('button');t.className='x';t.dataset.vdd=id;t.textContent='🗑';t.style.marginRight='4px';b.parentNode.insertBefore(t,b)}});
}
const lv=iso=>{const d=new Date(iso);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+'T'+pad(d.getHours())+':'+pad(d.getMinutes())};
function noName(){msg('名前の登録が必要です');if(window.showGateX&&!document.getElementById('gate'))window.showGateX('','お名前を入れてください')}
function bigIn(){
 const me=me0();
 if(!me){noName();return}if(!meOK())return;
 const p=S.find(x=>x.id===st.pid);if(!p)return;p.visits=p.visits||[];
 if(p.visits.some(v=>!v.out&&v.uid&&v.uid===window.MYUID)){msg('すでにこの現場に入場中です');return}
 const ot=window.mine&&window.mine()[0];if(ot){msg('「'+(ot.v.site||ot.p.name)+'」に入場中です。先に退場してください');return}
 const m=(p.members||[]).find(x=>x.n===me),v={id:nid(),n:me,g:mG(p,m),in:new Date().toISOString(),out:null,uid:window.MYUID||''};
 p.visits.unshift(v);stamp(p,v,'in');save();render();msgS(me+'さん 入場しました '+hm(v.in));
}
function bigOut(){
 if(!meOK())return;
 const p=S.find(x=>x.id===st.pid);if(!p)return;
 const v=(p.visits||[]).find(x=>!x.out&&x.uid&&x.uid===window.MYUID);
 if(!v){msg('この現場に入場中の記録がありません');return}
 v.out=new Date().toISOString();stamp(p,v,'out');save();render();msgS(v.n+'さん 退場しました '+hm(v.out));
}
function openVE(id){
 let V=null,P=null;S.forEach(p=>(p.visits||[]).forEach(v=>{if(String(v.id)===String(id)){V=v;P=p}}));if(!V)return;
 const o=document.createElement('div');o.id='vem';o.style.cssText='position:fixed;left:0;top:0;right:0;bottom:0;z-index:90;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;padding:16px';
 o.innerHTML=`<div style="background:var(--card);color:var(--tx);border-radius:16px;padding:18px;width:100%;max-width:360px"><b>入退場の時刻を直す</b><div style="font-size:13px;color:var(--sub);margin:4px 0 8px">${esc(V.n)}・${esc(P.name)}</div><label>入場</label><input type="datetime-local" id="vei" value="${lv(V.in)}" style="font-size:16px"><label>退場(空にすると入場中に戻ります)</label><input type="datetime-local" id="veo" value="${V.out?lv(V.out):''}" style="font-size:16px">${V.site?`<label>種類</label><select id="vek" style="font-size:16px"><option value="">種類なし</option>${SK.map(c=>`<option ${siT(V)[0]===c?'selected':''}>${c}</option>`).join('')}</select>`:''}<div style="display:flex;gap:8px;margin-top:12px"><button type="button" data-vec="1" class="btn" style="flex:1">キャンセル</button><button type="button" data-ves="${esc(id)}" class="btn p" style="flex:1">保存</button></div></div>`;
 document.body.appendChild(o);
}
function saveVE(id){
 const i=document.getElementById('vei').value,ou=document.getElementById('veo').value;if(!i)return;if(ou&&new Date(ou)<new Date(i)){msg('退場が入場より前です');return}
 S.forEach(p=>(p.visits||[]).forEach(v=>{if(String(v.id)===String(id)){v.in=new Date(i).toISOString();v.out=ou?new Date(ou).toISOString():null;const ek=document.getElementById('vek');if(v.site&&ek&&ek.value!==siT(v)[0]){const n=siT(v)[1];v.site=([ek.value,n].filter(Boolean).join(' ')||v.site).slice(0,60)}}}));
 save();const m=document.getElementById('vem');if(m)m.remove();render();
}
/* ---- CSV ---- */
const csvc=x=>{let v=String(x==null?'':x);if(typeof x==='string'&&/^[=+\-@\t\r]/.test(v))v="'"+v;/* Excelで式として動かないように */return '"'+v.replace(/"/g,'""')+'"'};
function csvText(mk,pf){
 const rows=[['日付','名前','現場','入場','退場','滞在(分)','早出(分)','残業(分)','メモ']],per={};
 const all=[];S.forEach(p=>(p.visits||[]).forEach(v=>{if(v.in&&ld(v.in).slice(0,7)===mk&&(!pf||v.n===pf))all.push({p:p,v:v})}));
 all.sort((a,b)=>a.v.in<b.v.in?-1:1);
 all.forEach(x=>{const m=xm(x.v),t=otm(x.v);rows.push([ld(x.v.in),x.v.n,x.v.site||x.p.name,hm(x.v.in),x.v.out?hm(x.v.out):'',x.v.out?m:'',x.v.out?t.e:'',x.v.out?t.o:'',(x.v.memo||'')+(x.v.out?'':(x.v.memo?' ':'')+'退場なし')]);const r=per[x.v.n]=per[x.v.n]||{d:{},open:0,e:0,o:0};if(x.v.out){r.d[ld(x.v.in)]=(r.d[ld(x.v.in)]||0)+m;r.e+=t.e;r.o+=t.o}else r.open++});
 rows.push([]);rows.push(['【人ごとの合計】','','','','','','','','']);
 rows.push(['名前','出勤日数','実働合計(分)','実働合計(時間)','早出合計(時間)','残業合計(時間)','退場なしの件数','','']);
 Object.keys(per).sort().forEach(n=>{const r=per[n],ds=Object.keys(r.d),tot=ds.reduce((s,d)=>s+r.d[d],0);rows.push([n,ds.length,tot,(tot/60).toFixed(2),(r.e/60).toFixed(2),(r.o/60).toFixed(2),r.open,'',''])});
 rows.push([]);rows.push(['※定時は 8:00〜17:00。8時前を早出、17時以降を残業として数えています','','','','','','','','']);
 return '\ufeff'+rows.map(r=>r.map(csvc).join(',')).join('\r\n');
}
async function saveText(name,text,mime){
 mime=mime||'text/csv';
 const blob=new Blob([text],{type:mime+';charset=utf-8'});
 try{const f=new File([blob],name,{type:mime});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:name});return}}catch(e){if(e&&e.name==='AbortError')return}
 const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(u)},1500);
}
function attExt(){
 if(!(ADM()&&st.mode==='month'))return;
 const box=document.querySelector('#app .sec');if(!box)return;
 const b=document.createElement('button');b.className='btn p';b.style.cssText='width:100%;margin-top:14px';b.textContent='📥 この月をCSVで保存(Excelで開けます)';
 b.onclick=()=>{const mk=st.day.slice(0,7),pf=st.pf;needAuth(()=>saveText('勤怠_'+mk+'.csv',csvText(mk,pf)))};
 box.appendChild(b);
}
/* ---- 遅れ警告 ---- */
/* ---- 日報 ---- */
function buildReport(d,pid){
 const PS=S.filter(p=>!pid||p.id===pid),ML=x=>x.mt.map(l=>l.n+(l.md?' '+l.md:'')+(l.q?' '+l.q+l.u:'')).join('、'),xd=p=>xwL(p).filter(x=>x.d===d||xwRs(x).some(r=>r.d===d));
 const dn=new Date(d+'T00:00:00'),nx=ymd(new Date(dn.getTime()+864e5)),L=[];
 L.push('【'+(dn.getMonth()+1)+'月'+dn.getDate()+'日('+WK[dn.getDay()]+') 日報】若山電設','');
 const pl=PS.filter(p=>xd(p).length||(p.visits||[]).some(v=>v.in&&ld(v.in)===d)||(p.reports||[]).some(r=>r.d===d)||(p.tasks||[]).some(t=>!t.done&&t.s<=d&&t.e>=d));
 if(pl.length)L.push('■ 現場ごとの様子');
 pl.forEach(p=>{
  L.push('◆ '+p.name);
  const tk=(p.tasks||[]).filter(t=>t.s<=d&&t.e>=d).map(t=>t.n+(t.done?'(完了)':''));if(tk.length)L.push('  工程: '+tk.join('、'));
  (p.visits||[]).filter(v=>v.in&&ld(v.in)===d).sort((a,b)=>a.in<b.in?-1:1).forEach(v=>L.push('  入場: '+v.n+' '+hm(v.in)+'〜'+(v.out?hm(v.out)+'('+hh(xm(v))+')':'(入場中)')));
  (p.reports||[]).filter(r=>r.d===d).forEach(r=>L.push('  報告: '+r.t.trim().split(/\r?\n/).join('\n        ')));
  xd(p).forEach(x=>{const w=[...new Set(xwRs(x).filter(r=>r.d===d).map(r=>r.n))];L.push('  '+(x.k==='その他'?'追加(その他)':x.k)+': '+(x.n||ML(x))+(x.pl?'('+x.pl+')':'')+'【'+XS[x.st]+'】');if(w.length)L.push('    作業した人: '+w.join('、'));if(x.n&&x.mt.length)L.push('    材料: '+ML(x))});
 });
 const EP=e=>!pid||String(e.pid)===String(pid),ev=evOn(d).filter(EP);
 if(ev.length){L.push('','■ 予定・担当');ev.forEach(e=>{const m=Object.values(asOf(e,d)).filter(Boolean);L.push('・'+(e.ts?tm(e,d)+' ':'')+e.t+(e.pid?'('+((S.find(p=>p.id==e.pid)||{name:''}).name)+')':'')+(m.length?' 担当: '+m.join('、'):''))})}
 const per={};if(!pid)S.forEach(p=>(p.visits||[]).forEach(v=>{if(v.in&&ld(v.in)===d){const r=per[v.n]=per[v.n]||{m:0,e:0,o:0},t=otm(v);r.m+=xm(v);r.e+=t.e;r.o+=t.o}}));
 const pn=Object.keys(per).sort();
 if(pn.length){L.push('','■ 勤務時間');pn.forEach(n=>L.push('・'+n+' '+hh(per[n].m)+(per[n].e?'(早出 '+hh(per[n].e)+')':'')+(per[n].o?'(残業 '+hh(per[n].o)+')':'')))}
 const ev2=evOn(nx).filter(EP),tk2=[];PS.forEach(p=>(p.tasks||[]).forEach(t=>{if(!t.done&&t.s<=nx&&t.e>=nx)tk2.push(p.name+':'+t.n)}));
 if(ev2.length||tk2.length){L.push('','■ 明日の予定');ev2.forEach(e=>{const m=Object.values(asOf(e,nx)).filter(Boolean);L.push('・'+(e.ts?tm(e,nx)+' ':'')+e.t+(m.length?' 担当: '+m.join('、'):''))});tk2.forEach(x=>L.push('・工程 '+x))}
 if(L.length<=2)L.push('(この日の記録はありません)');
 return L.join('\n');
}
function dailyUI(){
 const a=$('#app');if(!a)return;
 const d=document.createElement('div');d.className='sec';
 d.innerHTML=`<h3>📝 日報の自動まとめ</h3><div class='row' style='display:block'><label>日付</label><input type='date' id='drd' value='${st.drd||today()}' style='font-size:16px'><button class='btn p' id='drb' style='width:100%;margin-top:8px'>この日の日報を作る</button><textarea id='drt' rows='14' style='font-size:14px;margin-top:8px' placeholder='ここに日報が出ます。直してから使えます。'>${esc(st.drx||'')}</textarea><div style='display:flex;gap:8px;margin-top:8px'><button class='btn' id='drc' style='flex:1'>📋 コピー</button><button class='btn' id='drs' style='flex:1'>📤 共有(LINEなど)</button></div></div>`;
 a.appendChild(d);
 const t=document.getElementById('drt');
 document.getElementById('drb').onclick=()=>{st.drd=document.getElementById('drd').value||today();const go=()=>{st.drx=buildReport(st.drd);t.value=st.drx},d0=st.drd;if(needDay(d0))ensureDay(d0,()=>setTimeout(go,250));else go()};
 t.oninput=()=>{st.drx=t.value};
 document.getElementById('drc').onclick=async()=>{try{await navigator.clipboard.writeText(t.value)}catch(e){t.select();document.execCommand('copy')}msg('コピーしました')};
 document.getElementById('drs').onclick=()=>{if(navigator.share)navigator.share({text:t.value}).catch(()=>{});else msg('この端末では共有できません。コピーしてください')};
}
/* ---- 描画フック・クリック ---- */
let MDLT=0;addEventListener('click',e=>{if(e.target.closest&&e.target.closest('.mdl'))MDLT=Date.now()},true);
const R0=render;
render=function(){R0();try{extRender()}catch(e){console.log(e)}};
/* 古い日の入退場は、その日を開いたときに読む。1=読み込み中 2=済み 3=読めなかった */
const LD={};
function needDay(d){return !!(CLOUDX&&window.loadDay&&window.VCUT&&/^\d{4}-\d{2}-\d{2}$/.test(d||'')&&d<window.VCUT&&!LD[d])}
function ensureDay(d,cb){if(!needDay(d))return;LD[d]=1;window.loadDay(d,n=>{LD[d]=n;if(!n)return;if(cb)cb(n);setTimeout(()=>{(window.paintLater||render)();if(window.DRV)DRV()},250)})}
const ldNote=d=>LD[d]===1?"<div class='deln' style='margin:10px 0'>この日の記録を読み込んでいます…</div>":LD[d]===3?"<div class='deln' style='margin:10px 0'>⚠ この日の記録を全部は読み込めていません。時間が足りないかもしれません <button type='button' class='btn' data-ldr='"+d+"'>もう一度読み込む</button></div>":'';
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-ldr]');if(!b)return;LD[b.dataset.ldr]=0;render();if(window.DRV)DRV()});
let LASTERR=0,LASTEC='';
const errWhy=e=>{const c=String(e&&e.code||'').replace(/^.*\//,''),m=String(e&&e.message||'');
 return c==='permission-denied'||c==='unauthenticated'?['この端末では保存が許可されていません','p']:c==='resource-exhausted'?['Firebaseの今日の無料枠を使い切りました。管理者に知らせてください']:c==='not-found'?['この案件は、ほかの人が消したか、まだサーバーに保存されていません']:c==='invalid-argument'?['データが大きすぎるか、保存できない文字が入っています']:c==='failed-precondition'||/terminated/.test(m)?['画面が古くなっています。開き直してください','r']:/unavailable|deadline|timeout|network|offline/.test(c+m)?['通信できませんでした。電波のよい所で、もう一度お試しください']:['原因の分からないエラーです','r']};
/* 保存できなかった理由を、閉じるまで出しておく */
window.syncErr=e=>{const c=String(e&&e.code||e&&e.name||'不明'),n=Date.now();if(c===LASTEC&&n-LASTERR<1500&&document.querySelector('.msge'))return;LASTERR=n;LASTEC=c;const [t,k]=errWhy(e);
 document.querySelectorAll('.msge,.msgt').forEach(x=>x.remove());const b=document.createElement('div');b.className='msgb msge';b.setAttribute('role','alert');b.innerHTML='<b>⚠ 保存できませんでした</b><div></div><small></small><div class="mb"><button type="button" data-a="x">閉じる</button></div>';
 const say=x=>{b.children[1].textContent=x},add=(x,f)=>{const q=document.createElement('button');q.type='button';q.textContent=x;q.onclick=f;b.lastChild.prepend(q)};say(t);b.children[2].textContent='('+c+')';b.querySelector('[data-a]').onclick=()=>b.remove();document.body.appendChild(b);if(k==='r')add('開き直す',()=>location.reload());
 if(k==='p'&&CLOUDX&&!window.ISADM)(async()=>{let d=null;try{const u=firebase.auth().currentUser;const s=await fsx().doc('staff/'+(u?u.uid:'-')).get({source:'server'});d=s.exists?s.data():0}catch(x){return}
  const re=()=>add(d?'名前を確かめる':'登録し直す',()=>{b.remove();window.showGateX(MYN(),'パスワードとお名前を入れてください')});
  if(d===0){say('この端末の登録が見つかりません。登録し直すと、また使えます');re()}else if(d.ok!==true){say('「'+(d.n||'')+'」さんの登録が、管理者の承認待ちです。承認されるまで保存できません(名前を変えると、承認待ちに戻ります)');re()}else say('この操作は、管理者だけができます。必要なときは管理者に頼んでください')})()};
/* 保存できなかった入力を、同じ欄に戻す */
window.KEEPF={};
function keepF(id,fd){const n=Date.now(),pid=st.pid,wt=SVP.filter(x=>n-x.t<300).map(x=>x.p),v=Object.fromEntries([...fd].filter(x=>typeof x[1]==='string'));if(!wt.length)return;Promise.all(wt).then(r=>{if(r.every(x=>x!==false))return;window.KEEPF[id+'|'+pid]=v;setTimeout(()=>{if(st.pid===pid)render();keepBack()},300)})}
function keepBack(){Object.keys(window.KEEPF).forEach(k=>{const [id,pid]=k.split('|'),f=String(st.pid)===pid&&document.querySelector(id);if(!f)return;const v=window.KEEPF[k];delete window.KEEPF[k];for(const n in v)if(f.elements[n]&&f.elements[n].type!=='hidden')f.elements[n].value=v[n]})}
(function(){const upd=()=>{let b=document.getElementById('offb');if(navigator.onLine!==false){if(b)b.remove();return}if(!b){b=document.createElement('div');b.id='offb';b.style.cssText='position:fixed;left:0;right:0;top:env(safe-area-inset-top,0px);z-index:60;background:#b45309;color:#fff;text-align:center;padding:6px 8px;font-size:12px';b.textContent='📴 電波がありません。記録は端末に残り、つながると自動で送られます';document.body.appendChild(b)}};window.addEventListener('offline',upd);window.addEventListener('online',upd);upd()})();
async function doBackup(){
 const db=fsx(),out={app:'wakayama',v:1,t:new Date().toISOString(),cols:{}};
 for(const c of ['projects','visits','events','people','files','finance']){const sn=await db.collection(c).get();out.cols[c]=sn.docs.map(x=>({id:x.id,d:x.data()}))}
 await saveText('バックアップ_'+today()+'.json',JSON.stringify(out),'application/json');
}
function askRestore(txt){
 let o;try{o=JSON.parse(txt)}catch(e){msg('このファイルは読み込めません');return}
 if(!o||o.app!=='wakayama'||!o.cols){msg('TANEのバックアップではありません');return}
 const RC=['projects','visits','events','people','files','finance'].filter(k=>Array.isArray(o.cols[k])),n=RC.map(k=>k+' '+o.cols[k].length+'件').join('・');
 const w=document.createElement('div');w.id='rsm';w.style.cssText='position:fixed;left:0;top:0;right:0;bottom:0;z-index:200;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:24px';
 w.innerHTML='<div style="background:var(--bffffff,#fff);color:var(--t222222,#222);border-radius:18px;padding:24px 20px;width:100%;max-width:340px;text-align:center"><div style="font-size:34px">♻️</div><div style="font-size:18px;font-weight:800;margin:6px 0">バックアップから戻しますか?</div><div style="font-size:13px;color:var(--t666666,#666);margin-bottom:6px">'+esc(String(o.t||'').slice(0,10))+' の保存<br>'+n+'</div><div style="font-size:13px;color:var(--tdd3333,#d33);margin-bottom:16px">同じ番号のデータは上書きされます。</div><div style="display:flex;gap:10px"><button type="button" id="rsn" style="flex:1;padding:14px;border-radius:12px;border:1px solid var(--lcccccc,#ccc);background:var(--bffffff,#fff);color:var(--t222222,#222);font-size:16px">やめる</button><button type="button" id="rsy" style="flex:1;padding:14px;border-radius:12px;border:0;background:#2f8f6b;color:#fff;font-size:16px;font-weight:800">戻す</button></div></div>';
 document.body.appendChild(w);
 document.getElementById('rsn').onclick=()=>w.remove();
 document.getElementById('rsy').onclick=async()=>{w.remove();try{const db=fsx();let b=db.batch(),c=0,t=0;for(const k of RC){for(const x of o.cols[k]){if(!x||!okId(x.id)||!x.d||typeof x.d!=='object')continue;b.set(db.collection(k).doc(x.id),x.d);c++;t++;if(c>=400){await b.commit();b=db.batch();c=0}}}if(c)await b.commit();msg('戻しました('+t+'件)')}catch(e){msg('戻せませんでした: '+(e.message||e))}};
}
function hbar(){const o=document.getElementById('hbar');if(o)o.remove()}
function extRender(){
 if(!st.pid||st.tab!=='visits')st.vw='';
 if(!st.pid){const hb=document.getElementById('hbar');if(hb)hb.remove();document.body.classList.remove('hb')}
 const need=!!window.XWDP||st.pid&&(st.tab==='photos'||st.tab==='docs'||st.tab==='trash'||st.tab==='extra');
 if(!need)stopFL();
 if(st.pid){const p=S.find(x=>x.id===st.pid);if(!p)return;
  if(st.tab==='photos')photosUI(p);else if(st.tab==='docs')docsUI(p);else if(st.tab==='trash'||st.tab==='extra')watchFiles(p.id);else if(st.tab==='visits')visitsExt(p);
  if(st.tab==='home'||st.tab==='visits')topIO(p);else{const t0=document.getElementById('topio');if(t0)t0.remove()}hbar(p);
  return}
 if(st.t==='today')dailyUI();else if(st.t==='att')attExt()
}
document.addEventListener('click',e=>{
const TR='[data-del],[data-rd],[data-bd],[data-gd],[data-md],[data-pd],[data-vd],#dp,[data-evd],[data-fd],[data-vdd],[data-ld],[data-lda]';
 const t=(q)=>e.target.closest(q);
 let x;
 if(x=t('[data-dcy]')){e.stopPropagation();e.preventDefault();const m=document.getElementById('dcm');if(m)m.remove();let el=PENDEL;PENDEL=null;if(el&&!document.body.contains(el)){/* 確認中に画面が更新されたら、同じ記録のボタンを探し直す */const k=['vdd','vd','fd','evd','ld','lda'].find(k=>el.dataset[k]!==undefined);el=k?[...document.querySelectorAll('[data-'+k+']')].find(b=>b.dataset[k]===el.dataset[k]):el.id==='dp'?document.getElementById('dp'):null;if(!el)msg('画面が更新されました。もう一度押してください')}if(el){el.dataset.s='1';CFOK=true;el.click();CFOK=false}return}
 if(x=t('[data-dcn]')){e.stopPropagation();e.preventDefault();const m=document.getElementById('dcm');if(m)m.remove();PENDEL=null;return}
 if(!CFOK&&(x=t(TR))){e.stopPropagation();e.preventDefault();askDel(x);return}
 if(x=t('[data-fvx]')){const m=document.getElementById('fvm');if(m)m._x?m._x():m.remove();return}
 if(x=t('[data-fd]')){if(!ADM())return;e.stopPropagation();if(!x.dataset.s){x.dataset.s=1;x.textContent='もう一度';return}delFile(x.dataset.fd);return}
 if(x=t('[data-fv]')){openFV(x.dataset.fv);return}
 if(x=t('[data-df]')){st.df=x.dataset.df;render();return}
 if(x=t('[data-vdd]')){if(!ADM())return;e.stopPropagation();if(!x.dataset.s){x.dataset.s=1;x.textContent='もう一度押すと削除';return}const id=x.dataset.vdd;S.forEach(p=>{p.visits=(p.visits||[]).filter(v=>String(v.id)!==id)});save();render();return}
 if(x=t('[data-ve]')){if(ADM())openVE(x.dataset.ve);return}
 if(x=t('[data-ves]')){if(ADM())saveVE(x.dataset.ves);return}
 if(x=t('[data-vec]')){const m=document.getElementById('vem');if(m)m.remove();return}
 if(x=t('[data-bin]')){e.stopPropagation();bigIn();return}
 if(x=t('[data-bout]')){e.stopPropagation();bigOut();return}
},true);
if(CLOUDX){document.head.insertAdjacentHTML('beforeend','<style>body.na [data-fd],body.na [data-ve],body.na [data-vdd]{display:none!important}</style>')}
