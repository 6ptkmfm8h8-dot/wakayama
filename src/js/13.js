/* ===== 年度・月ごとの現場 と 写真込みバックアップ ===== */
const PSAN=s=>String(s==null?'':s).replace(/[\\\/:*?"<>|\u0000-\u001f]/g,'_').trim().slice(0,60)||'名称なし';
const sld=d=>String(d||'').replace(/-/g,'/');
document.addEventListener('click',e=>{
 let b;const top=()=>{render()};
 if(e.target.closest('[data-ynow]')){st.pg=false;st.ys=[];st.ms=[];top();return}
 if(e.target.closest('[data-ypast]')){st.pg=!st.pg;st.ys=[];st.ms=[];top();return}
 if(b=e.target.closest('[data-fy]')){const y=b.dataset.fy,i=st.ys.indexOf(y);if(i>=0){st.ys.splice(i,1);st.ms=st.ms.filter(m=>fyOf(m+'-01')!==y)}else st.ys.push(y);top();return}
 if(b=e.target.closest('[data-ym]')){const m=b.dataset.ym,i=st.ms.indexOf(m);if(i>=0)st.ms.splice(i,1);else st.ms.push(m);top();return}
 if(e.target.closest('[data-yzip]')){
  const all=!st.ys.length,ys=sY().filter(y=>/^\d{4}$/.test(y)).sort(),mk=[];ys.forEach(y=>{const mine=st.ms.filter(m=>fyOf(m+'-01')===y);(mine.length?mine:fyMonths(y)).forEach(m=>mk.push(m))});
  const go0=(...x)=>needAuth(()=>zipOut(...x));go0(all?'全年度':ys.map(y=>{const mine=st.ms.filter(m=>fyOf(m+'-01')===y).sort();return y+'年度'+(mine.length?'_'+mine.map(m=>+m.slice(5)+'月').join('_'):'')}).join('と')||'日付なし',S.filter(ySel),mk);return}
 const p=st.pid&&S.find(x=>x.id===st.pid);if(!p||!ADM())return;
 if(e.target.closest('[data-reopen]')){askOK('進行中に戻しますか?','<b>'+esc(p.name)+'</b><br>「今の現場」に戻ります。','戻す',()=>{const q=S.find(x=>x.id===p.id);if(!q)return;chP(q,()=>{q.status='進行中'});save();render();msgS('進行中に戻しました。「今の現場」に出ます')});return}
 if(e.target.closest('[data-arcnow]')){p.arc=1;save();render();msgS(fyL(finFY(p))+'へ移しました')}
});
/* 日付の切り替わりと、ホームの時刻。1分に1回、画面を見ているときだけ動かす */
(function(){let day=ymd(new Date()),h=0;
 const run=()=>{clearTimeout(h);if(document.hidden)return;const d=new Date(),k=ymd(d),e=document.getElementById('hmd');if(e){const t=hmTM();if(e.textContent!==t)e.textContent=t}
  if(day!==k&&!st.pid){if(st.t==='list')render();else if(st.t==='att'&&st.day===day&&!uiBusy()){st.day=k;render()}}day=k;h=setTimeout(run,60050-Date.now()%60000)};
 document.addEventListener('visibilitychange',run);run()})();
/* 終わって移った現場は、管理者以外は見るだけ */
const roNow=()=>{if(!st.pid||ADM())return false;const p=S.find(x=>x.id===st.pid);return !!p&&isArc(p)};
const ROQ='[data-gu],[data-xl],[data-xn],[data-xe],[data-xd],[data-tx],[data-ex],[data-rs],[data-te],[data-done],[data-del],[data-tcol],[data-cvedit],[data-bin],[data-bout],[data-vo],[data-up],[data-mapx],[data-gadd],[data-stv],#g2,#g3';
['submit','change','drop'].forEach(ev=>window.addEventListener(ev,e=>{if(roNow()){e.preventDefault();e.stopPropagation()}},true));
window.addEventListener('click',e=>{if(roNow()&&e.target.closest&&e.target.closest(ROQ)){e.preventDefault();e.stopPropagation()}},true);
const LPV={};
const R2=render;let NK='';render=function(){
 if(st.pid&&!S.some(x=>x.id===st.pid))st.pid=null;
 const k=[st.t,st.pid,st.tab].join('|');$('#app').classList.toggle('fx',k!==NK);NK=k;R2();
 const p=st.pid&&S.find(x=>x.id===st.pid),ar=!!p&&isArc(p);
 document.body.classList.toggle('arc',ar);document.body.classList.toggle('ro',roNow());
 const o=document.getElementById('arcb');if(o)o.remove();
 if(!p)return;
 if(CLOUDX&&window.loadPid&&st.tab==='visits'&&!LPV[p.id]){LPV[p.id]=1;const pi=p.id;window.loadPid(pi,n=>{LPV[pi]=n;if(!n)return;if(n===3)LPV['e'+pi]=errWhy(window.loadErr('p'+pi))[0].replace('保存','読み込み');setTimeout(paintLater,250)})}
 if(CLOUDX&&st.tab==='visits'&&(LPV[p.id]===1||LPV[p.id]===3)&&!document.getElementById('lpvb')){const b=document.createElement('div');b.id='lpvb';b.className='lnote';b.style.margin='8px 12px';b.innerHTML=LPV[p.id]===1?'前の記録を読み込んでいます…':'<b>前の記録を読み込めませんでした</b><br>'+esc(LPV['e'+p.id])+' <button type="button" class="btn">もう一度読み込む</button>';const q=b.querySelector('button'),pi=p.id;if(q)q.onclick=()=>{LPV[pi]=0;render()};const z=document.getElementById('app');z.insertBefore(b,z.querySelector('.sec:not([style*=none])'))}
 if(p.status!=='完工'||st.tab!=='home')return;
 const d=document.createElement('div');d.id='arcb';
 if(ar)d.innerHTML=`<div><b>${esc(fyL(finFY(p)))}の現場</b><small>${ADM()?'':'見るだけの画面です。直すときは管理者に頼んでください'}</small></div>${ADM()?"<button type='button' data-reopen='1'>進行中に戻す</button>":''}`;
 else{const n=arcLeft(p);d.innerHTML=`<div><b>完工 ${esc(sld(finD(p)))}</b><small>${n>0?'あと'+n+'日で「今の現場」から'+esc(fyL(finFY(p)))+'へ自動で移ります':'入場中の人が退場すると'+esc(fyL(finFY(p)))+'へ移ります'}</small></div>${ADM()?"<button type='button' data-arcnow='1'>今すぐ移す</button>":''}`}
 $('#app').insertBefore(d,$('#app').firstChild);
};
/* ---- ZIP(圧縮なし) ---- */
const CRCT=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc32=u=>{let c=0xFFFFFFFF;for(let i=0;i<u.length;i++)c=CRCT[(c^u[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0};
function zipNew(){
 const body=[],cen=[];let off=0,n=0;const te=new TextEncoder(),used={},d=new Date(),dt=((d.getFullYear()-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate(),tm2=(d.getHours()<<11)|(d.getMinutes()<<5);
 return{add(name,data){
   const m=/^(.*?)(\.[^.\/]*)?$/.exec(name);let nm=name,i=2;while(used[nm])nm=m[1]+'('+(i++)+')'+(m[2]||'');used[nm]=1;
   const u=typeof data==='string'?te.encode(data):data,b=te.encode(nm),c=crc32(u);
   const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x800,true);h.setUint16(10,tm2,true);h.setUint16(12,dt,true);h.setUint32(14,c,true);h.setUint32(18,u.length,true);h.setUint32(22,u.length,true);h.setUint16(26,b.length,true);
   body.push(h.buffer,b,new Blob([u]));
   const e=new DataView(new ArrayBuffer(46));e.setUint32(0,0x02014b50,true);e.setUint16(4,20,true);e.setUint16(6,20,true);e.setUint16(8,0x800,true);e.setUint16(12,tm2,true);e.setUint16(14,dt,true);e.setUint32(16,c,true);e.setUint32(20,u.length,true);e.setUint32(24,u.length,true);e.setUint16(28,b.length,true);e.setUint32(42,off,true);
   cen.push(e.buffer,b);off+=30+b.length+u.length;n++;return nm},
  end(){const cs=cen.reduce((s,x)=>s+x.byteLength,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,n,true);e.setUint16(10,n,true);e.setUint32(12,cs,true);e.setUint32(16,off,true);return new Blob([...body,...cen,e.buffer],{type:'application/zip'})}};
}
async function zipOpen(f){
 const bad=()=>new Error('このZIPは読み込めません'),tail=new DataView(await f.slice(Math.max(0,f.size-65557)).arrayBuffer());let i=tail.byteLength-22;
 while(i>=0&&tail.getUint32(i,true)!==0x06054b50)i--;if(i<0)throw bad();
 const cnt=tail.getUint16(i+10,true),cs=tail.getUint32(i+12,true),co=tail.getUint32(i+16,true),c=new DataView(await f.slice(co,co+cs).arrayBuffer()),td=new TextDecoder(),M={};let q=0;
 for(let k=0;k<cnt;k++){if(c.getUint32(q,true)!==0x02014b50)throw bad();const nl=c.getUint16(q+28,true),nm=td.decode(new Uint8Array(c.buffer,q+46,nl));M[nm]={m:c.getUint16(q+10,true),c:c.getUint32(q+16,true),s:c.getUint32(q+24,true),o:c.getUint32(q+42,true)};q+=46+nl+c.getUint16(q+30,true)+c.getUint16(q+32,true)}
 return{names:Object.keys(M),async read(nm){const e=M[nm];if(!e)throw new Error('ファイルがありません: '+nm);if(e.m!==0)throw new Error('アプリで保存したZIPをそのまま選んでください');const h=new DataView(await f.slice(e.o,e.o+30).arrayBuffer()),s=e.o+30+h.getUint16(26,true)+h.getUint16(28,true),u=new Uint8Array(await f.slice(s,s+e.s).arrayBuffer());if(crc32(u)!==e.c)throw new Error('ファイルが壊れています: '+nm);return u}};
}
/* ---- 書き出し ---- */
const PART=100*1048576;
function zbox(){
 const w=document.createElement('div');w.id='zpm';w.innerHTML="<div class='zc'><b id='zt'></b><div id='zs'></div><div id='zb'></div></div>";document.body.appendChild(w);
 return{t:x=>{w.querySelector('#zt').textContent=x},s:x=>{w.querySelector('#zs').innerHTML=x},b:l=>{const z=w.querySelector('#zb');z.innerHTML='';l.forEach(x=>{const b=document.createElement('button');b.type='button';b.className='btn'+(x[2]?' p':'');b.textContent=x[0];b.onclick=x[1];z.appendChild(b)})},x:()=>w.remove()};
}
const visOf=async id=>(await fsx().collection('visits').where('pid','in',[id,String(id)]).get()).docs.map(d=>d.data());
async function fileBytes(f){
 const c=(await fsx().collection('fchunks').where('fid','==',f.id).get()).docs.map(d=>d.data()).sort((a,b)=>a.i-b.i);
 if(!c.length||(f.n&&c.length!==f.n))throw new Error('中身がそろっていません');
 const s=c.map(x=>x.d).join(''),k=s.indexOf(';base64,');if(k<0)throw new Error('形式が違います');
 const b=atob(s.slice(k+8)),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;
}
function viewHTML(title,L){
 const E=esc,href=p=>E(p.split('/').map(encodeURIComponent).join('/'));
 return '<!DOCTYPE html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+E(title)+'</title><style>body{font-family:sans-serif;max-width:900px;margin:auto;padding:16px;color:var(--t17231e,#17231e)}section{border-top:3px solid #b8975a;margin:28px 0;padding-top:8px}img{width:150px;height:110px;object-fit:cover;margin:3px}td,th{border:1px solid var(--lcccccc,#ccc);padding:4px 8px;font-size:14px}table{border-collapse:collapse}li{margin:4px 0;white-space:pre-wrap}</style><h1>'+E(title)+'</h1>'+L.map(o=>{const p=o.p,ph=o.f.filter(x=>x.f.kind==='photo'),dc=o.f.filter(x=>x.f.kind!=='photo');return '<section><h2>'+E(p.name)+'</h2><p>'+E(p.addr||'')+'<br>'+E(p.status)+'・着工 '+E(sld(p.start))+'・完工 '+E(p.status==='完工'?sld(finD(p)):'-')+'</p>'+((p.reports||[]).length?'<h3>報告</h3><ul>'+p.reports.map(r=>'<li>'+E(sld(r.d))+' '+E(r.t)+'</li>').join('')+'</ul>':'')+((p.tasks||[]).length?'<h3>工程</h3><ul>'+p.tasks.map(t=>'<li>'+E(sld(t.s))+'〜'+E(sld(t.e))+' '+E(t.n)+(t.done?'(完了)':'')+'</li>').join('')+'</ul>':'')+(o.v.filter(v=>v.k!=='d').length?'<h3>入退場</h3><table><tr><th>日付</th><th>名前</th><th>入場</th><th>退場</th></tr>'+o.v.filter(v=>v.k!=='d').map(v=>'<tr><td>'+E(ld(v.in))+'</td><td>'+E(v.n)+'</td><td>'+hm(v.in)+'</td><td>'+(v.out?hm(v.out):'')+'</td></tr>').join('')+'</table>':'')+(dc.length?'<h3>資料</h3><ul>'+dc.map(x=>'<li><a href="'+href(x.path)+'">'+E((x.f.cat||'未分類')+' / '+x.f.name)+'</a></li>').join('')+'</ul>':'')+(ph.length?'<h3>写真</h3>'+ph.map(x=>'<a href="'+href(x.path)+'"><img loading="lazy" src="'+href(x.path)+'"></a>').join(''):'')+'</section>'}).join('')+'</html>';
}
async function zipOut(title,PL,mks,opt){
 opt=opt||{};
 if(!ADM()||!CLOUDX||document.getElementById('zpm'))return;
 const z=zbox(),db=fsx();let stop=false,lost=[];z.t('💾 '+title+'を保存');z.s('写真と資料を数えています…');z.b([['やめる',()=>{stop=true;z.x()}]]);
 try{
  const items=[],none=[];
  const byP={};let FS=null;
  if(opt.a)FS=await db.collection('files').where('t','>=',iso0(opt.a)).where('t','<',iso0(opt.b,1)).get();else if(PL.length>20)FS=await db.collection('files').get();
  if(FS)FS.docs.forEach(d=>{const f=d.data();(byP[f.pid]=byP[f.pid]||[]).push(f)});
  if(opt.a){const vs=await db.collection('visits').where('in','>=',iso0(opt.a)).where('in','<',iso0(opt.b,1)).get(),h={};vs.docs.forEach(d=>{h[d.data().pid]=1});PL=PL.filter(p=>h[p.id]||byP[p.id]||opt.hit(p))}
  for(const p of PL){const fs=FS?(byP[p.id]||[]):(await db.collection('files').where('pid','==',String(p.id)).get()).docs.map(d=>d.data());if(stop)return;if(!fs.length)none.push(p);fs.sort((a,b)=>a.t<b.t?-1:1).forEach(f=>items.push({p:p,f:f}))}
  const parts=[[]];let sz=0;items.forEach(x=>{const n=x.f.size||0;if(sz&&sz+n>PART){parts.push([]);sz=0}parts[parts.length-1].push(x);sz+=n});
  const mb=items.reduce((s,x)=>s+(x.f.size||0),0)/1048576;
  const run=async k=>{
   const its=parts[k],zp=zipNew(),mp=new Map(),g=p=>{if(!mp.has(p))mp.set(p,{p:p,f:[],v:[]});return mp.get(p)};
   if(!k)none.forEach(g);
   const bin={};let i=0;
   for(const x of its){if(stop)return;i++;g(x.p);z.s('まとめています '+(k+1)+'/'+parts.length+'個目<br>写真・資料 '+i+'/'+its.length+'<br><small>画面を閉じないでください</small>');
    const f=x.f,dir=PSAN(x.p.name)+'_'+x.p.id+'/'+(f.kind==='photo'?'写真/'+ld(f.t)+'_'+PSAN(f.by||'')+'_'+f.id+'.jpg':'資料/'+PSAN(f.cat||'未分類')+'/'+PSAN(f.name));
    let path;try{path=zp.add(dir,await fileBytes(f))}catch(e){if(e&&e.code)throw e;lost.push(x.p.name+' / '+f.name);continue}
    bin[f.id]=path;g(x.p).f.push({f:f,path:path})}
   const L=[...mp.values()],C={projects:[],visits:[],files:[]};
   for(const o of L){if(stop)return;o.v=(await visOf(o.p.id)).sort((a,b)=>a.in<b.in?-1:1);const q=JSON.parse(JSON.stringify(o.p));if(XW[o.p.id])q.ex=XW[o.p.id];delete q.photos;delete q.visits;delete q.money;C.projects.push({id:String(q.id),d:q});o.v.forEach(v=>C.visits.push({id:String(v.id),d:v}));o.f.forEach(x=>C.files.push({id:x.f.id,d:x.f}))}
   if(!mks&&!opt.a&&!k)for(const c of ['events','people','finance'])C[c]=(await db.collection(c).get()).docs.map(x=>({id:x.id,d:x.data()}));
   if(mks&&mks.length&&!k){z.s('勤怠をまとめています…');for(const mk of mks)await window.loadMonth(mk);await new Promise(r=>setTimeout(r,250));for(const mk of mks)if(S.some(p=>(p.visits||[]).some(v=>v.in&&ld(v.in).slice(0,7)===mk)))zp.add('勤怠/勤怠_'+mk+'.csv',csvText(mk,''));mks.forEach(window.dropMonth)}
   if(opt.a&&!k)C.events=(await db.collection('events').get()).docs.map(x=>({id:x.id,d:x.data()})).filter(x=>x.d.d<=opt.b&&(x.d.e||x.d.d)>=opt.a);
   if(opt.add&&!k){z.s('記録をまとめています…');await opt.add(zp)}
   const LV=opt.a?L.map(o=>Object.assign({},o,{p:Object.assign({},o.p,{reports:(o.p.reports||[]).filter(r=>r.d>=opt.a&&r.d<=opt.b)}),v:o.v.filter(v=>{const d=ld(v.in);return d>=opt.a&&d<=opt.b})})):L;
   zp.add('見る.html',viewHTML(title+(parts.length>1?'('+(k+1)+'/'+parts.length+')':''),LV));
   zp.add('データ.json',JSON.stringify({app:'wakayama',v:2,t:new Date().toISOString(),title:title,part:k+1,parts:parts.length,bin:bin,cols:C}));
   if(stop)return;
   const blob=zp.end(),nm='TANE_'+title+'_'+today()+(parts.length>1?'_'+(k+1)+'-'+parts.length:'')+'.zip',last=k===parts.length-1;
   const chk=await zipOpen(blob),miss=C.files.filter(x=>!chk.names.includes(bin[x.id])).length;if(miss)throw new Error('確認で'+miss+'件足りませんでした');
   const info=()=>'現場 '+L.length+'件・写真と資料 '+C.files.length+'/'+its.length+'件・'+FSZ(blob.size)+(lost.length?"<div class='zw'>⚠ 中身を読めなかったもの "+lost.length+'件<br>'+lost.slice(0,5).map(esc).join('<br>')+'</div>':'');
   const ready=done=>{z.s((done?'保存の画面を開きました。ファイルがあるか確かめてください。<br>':'準備ができました'+(parts.length>1?'('+(k+1)+'/'+parts.length+'個目)':'')+'。<br>')+info());
    const sv=[done?'もう一度保存':'保存する',async()=>{try{if(await saveBlob(nm,blob)===false)return;if(last){if(opt.key)bkPut(opt.key);else if(!mks&&!lost.length)bkMark()}ready(true)}catch(e){msg('保存できませんでした: '+(e.message||e))}},!done];
    z.b(done?(last?[['おわる',z.x,1],sv]:[['次('+(k+2)+'個目)を作る',()=>go(k+1),1],sv]):[sv,['やめる',()=>{stop=true;z.x()}]])};
   ready(false);
  };
  const go=k=>{z.b([['やめる',()=>{stop=true;z.x()}]]);run(k).catch(fail)};
  const fail=e=>{z.s('保存できませんでした。電波を確認してもう一度お試しください。<br><small>'+esc(e&&e.message||e)+'</small>');z.b([['閉じる',z.x]])};
  z.s('現場 '+PL.length+'件・写真と資料 '+items.length+'件(約'+mb.toFixed(0)+'MB)'+(parts.length>1?'<br>大きいので'+parts.length+'個に分けて保存します':'')+'<br><small>Wi-Fiにつないで行うのがおすすめです</small>');
  z.b([['はじめる',()=>go(0),1],['やめる',()=>{stop=true;z.x()}]]);
 }catch(e){z.s('読み込めませんでした。電波を確認してください。<br><small>'+esc(e&&e.message||e)+'</small>');z.b([['閉じる',z.x]])}
}
async function saveBlob(name,blob){
 try{const f=new File([blob],name,{type:blob.type});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:name});return true}}catch(e){if(e&&e.name==='AbortError')return false}
 const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(u)},60000);return true;
}
function bkMark(){try{localStorage.setItem('wk-bk',today())}catch(e){}}
function bkInfo(){let d='';try{d=localStorage.getItem('wk-bk')||''}catch(e){}if(!d)return "<b style='color:var(--tdd3333,#d33)'>この端末ではまだ保存していません</b>";const n=Math.round((new Date(today())-new Date(d))/864e5);return n>31?`<b style='color:var(--tdd3333,#d33)'>前回の保存から${n}日たっています</b>`:`前回の保存: ${sld(d)}`}
/* ---- ZIPから戻す(無くなったものだけ) ---- */
async function zipIn(f){
 if(!ADM()||!CLOUDX)return;const z=zbox();z.t('♻️ ZIPから戻す');z.s('読み込み中…');z.b([['やめる',z.x]]);
 try{
  const zp=await zipOpen(f);if(!zp.names.includes('データ.json'))throw new Error('TANEの保存ファイルではありません');
  const o=JSON.parse(new TextDecoder().decode(await zp.read('データ.json')));if(o.app!=='wakayama'||!o.cols||!o.bin)throw new Error('TANEの保存ファイルではありません');
  const OKC=['projects','visits','events','people','finance'],C=o.cols;
  z.s(esc(o.title||'')+(o.parts>1?'('+(+o.part)+'/'+(+o.parts)+'個目)':'')+'・'+esc(String(o.t||'').slice(0,10))+'の保存<br>現場 '+(C.projects||[]).length+'件・写真と資料 '+(C.files||[]).length+'件<br><br>アプリから<b>無くなっているものだけ</b>を戻します。今あるデータは変わりません。');
  z.b([['戻す',async()=>{z.b([]);const db=fsx();let n=0,m=0,i=0;
   try{
    for(const c of OKC)for(const x of (C[c]||[])){if(!okId(x.id))continue;const r=db.collection(c).doc(String(x.id));if((await r.get({source:'server'})).exists)continue;await r.set(x.d);n++;z.s('戻しています… '+n+'件')}
    const F=C.files||[];
    for(const x of F){i++;z.s('写真・資料を確かめています '+i+'/'+F.length);if(!okId(x.id))continue;const r=db.collection('files').doc(x.id);if((await r.get({source:'server'})).exists)continue;
     const u=await zp.read(o.bin[x.id]),url=await readURL(new Blob([u],{type:x.d.mime||'application/octet-stream'})),CH=700000,k=Math.ceil(url.length/CH);
     for(let j=0;j<k;j++)await db.collection('fchunks').doc(x.id+'_'+j).set({fid:x.id,i:j,d:url.slice(j*CH,(j+1)*CH)});
     await r.set(Object.assign({},x.d,{n:k}));m++}
    z.s('おわりました。<br>データ '+n+'件・写真と資料 '+m+'件を戻しました。'+(n+m?'':'<br>無くなっているものはありませんでした。'));
   }catch(e){z.s('途中で止まりました(データ '+n+'件・写真 '+m+'件は戻しました)。もう一度行うと続きから戻せます。<br><small>'+esc(e&&e.message||e)+'</small>')}
   z.b([['閉じる',z.x,1]])},1],['やめる',z.x]]);
 }catch(e){z.s(esc(e&&e.message||e));z.b([['閉じる',z.x]])}
}
/* ===== 端末の承認と安全チェック(管理者) ===== */
const DVC=new Set();
const dvAll=()=>stfG(window.STF||[]).filter(x=>x.id!==window.MYUID),dvSel=()=>dvAll().filter(x=>DVC.has(x.id)),dvBt=n=>n?'🗑 選んだ'+n+'台を消す':'消す端末を選んでください';
const dvTop=L=>{const n=dvSel().length;return L.length?`<div class='dvt'><div class='dv3'><button type='button' class='btn' data-dva3='2'>全部選ぶ</button><button type='button' class='btn' data-dva3='1'>テスト用だけ</button><button type='button' class='btn' data-dva3='0'>全部外す</button></div><button type='button' class='btn p redp' data-dvk='1' ${n?'':'disabled'}>${dvBt(n)}</button></div>`:''};
const dvUp=()=>{document.querySelectorAll('[data-dvc]').forEach(c=>{c.checked=DVC.has(c.dataset.dvc)});const n=dvSel().length,b=document.querySelector('[data-dvk]');if(b){b.disabled=!n;b.textContent=dvBt(n)}};
document.addEventListener('change',e=>{const c=e.target,i=c.dataset&&c.dataset.dvc;if(!i)return;if(c.checked)DVC.add(i);else DVC.delete(i);c.blur();dvUp()});
document.addEventListener('click',e=>{const a=e.target.closest('[data-dva3]'),k=e.target.closest('[data-dvk]');if(!(a||k)||!CLOUDX||!ADM())return;
 if(a){const v=a.dataset.dva3;DVC.clear();if(v!=='0')dvAll().forEach(x=>{if(v==='2'||isT(x.n))DVC.add(x.id)});dvUp();return}
 const A=dvSel();if(!A.length||!netOK())return;
 /* 端末の登録と、担当者の候補に出る名前を一緒に消す。まとめて出している前の申請も消す */
 askKill('端末 '+A.length+'台を消しますか?',A.map(x=>x.n||'名前なし'),'消した端末ではTANEが使えなくなります。使うには、もう一度登録と承認が必要です。今までの入退場や報告は残ります。<br>',A.length,async()=>{if(!netOK())return;msg('消しています…',6e4);
  const I=A.flatMap(x=>[x.id].concat((x.old||[]).map(y=>y.id)));try{await cDel(I.map(i=>fsx().collection('staff').doc(i)));await cDel(I.map(i=>fsx().collection('people').doc(i)));A.forEach(x=>DVC.delete(x.id));msg(A.length+'台を消しました')}catch(x){msg('消せないものがありました。'+errWhy(x)[0],6000)}dvUp()})});
function devBox(){
 const a=$('#app');if(!CLOUDX||!ADM())return;const L=window.STF||[];
 const d=document.createElement('div');d.className='sec';d.id='dvb';
 d.innerHTML=`<h3>🔐 使っている端末</h3><div class='row' style='display:block'>${window.STFERR?"<small style='color:var(--tdd3333,#d33)'>端末の一覧を読めません。Firebaseに新しい安全ルールを入れてください。</small>":`<small style='margin-bottom:6px'>知らない名前は承認しないでください。辞めた人やなくしたスマホは「停止」で見られなくなります。「事務員」にした人は、追加工事・材料の確認状況を変えられます。</small>${dvTop(L)}${stfG(L).map(x=>`<div class='dvr'>${x.id===window.MYUID?"<span class='trc'></span>":`<label class='trc'><input type='checkbox' data-dvc='${esc(x.id)}' ${DVC.has(x.id)?'checked':''} aria-label='選ぶ'></label>`}<div><b>${esc(x.n||'名前なし')}</b><small>${esc(sld(x.t?ld(x.t):''))}${x.t?' '+hm(x.t):''} 登録・${x.ok?'使用中':'承認待ち'}${x.ok?'・<b class="rol r'+(x.of?1:0)+'">'+(x.of?'事務員':'一般')+'</b>':''}</small>${!x.ok&&L.some(y=>y.ok&&nmK(y.n)===nmK(x.n))?`<small>同じ名前の「使用中」の端末がもうあります。2台目か、入れ直した端末です。</small>`:''}${x.old&&x.old.length?`<small>同じ名前の前の申請が${x.old.length}件あります(${x.old.slice(0,3).map(y=>dt(y.t)+' '+hm(y.t)).join('、')}${x.old.length>3?' ほか':''})</small><button type='button' data-dvm='${esc(x.old.map(y=>y.id).join(','))}' data-n='${esc(x.n)}'>前の申請を消す</button>`:''}</div>${x.ok?`<button type='button' data-dvo='${esc(x.id)}'>${x.of?'事務員を外す':'事務員にする'}</button>`:''}${x.ok?'':`<button type='button' class='g' data-dva='${esc(x.id)}'>承認</button>`}<button type='button' data-dvs='${esc(x.id)}'>${x.ok?'停止':'断る'}</button></div>`).join('')||'<small>まだ登録がありません</small>'}${pplOld().length?`<button type='button' class='btn' data-pold='1' style='width:100%;margin-top:12px;text-align:center'>🧹 端末のない名前 ${pplOld().length}件を名簿から消す</button>`:''}`}<button type='button' class='btn' id='sckb' style='width:100%;margin-top:12px;text-align:center'>🛡 外から見えないか安全チェック</button><div class='sck' id='sckr'></div></div>`;
 a.appendChild(d);document.getElementById('sckb').onclick=secCheck;
}
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-dva]'),s=e.target.closest('[data-dvs]');if(!(a||s)||!CLOUDX||!ADM())return;
 const er=x=>msg(x&&x.code==='permission-denied'?'変更できませんでした(管理者の権限がありません)':'変更できませんでした');
 if(a){if(a.disabled)return;a.disabled=true;a.textContent='承認中…';fsx().collection('staff').doc(a.dataset.dva).update({ok:true}).then(()=>msg('承認しました')).catch(x=>{a.disabled=false;a.textContent='承認';er(x)});return}
 if(!s.dataset.s){s.dataset.s=1;s.textContent='もう一度押す';setTimeout(()=>{if(s.isConnected){delete s.dataset.s;s.textContent='停止'}},3000);return}
 fsx().collection('staff').doc(s.dataset.dvs).delete().then(()=>{fsx().collection('people').doc(s.dataset.dvs).delete().catch(()=>{});msg('この端末を使えなくしました')}).catch(er);
});
/* 端末の登録が消えたのに名簿にだけ残った名前を消す。消す直前にサーバーの最新の登録を確かめる */
document.addEventListener('click',e=>{if(!e.target.closest('[data-pold]')||!CLOUDX||!ADM()||!netOK())return;const A=pplOld();if(!A.length)return;
 askOK('名簿から '+A.length+'件を消しますか?','<b>'+A.map(x=>esc(x.n)).join('、')+'</b><br>使っている端末がない名前です。担当の候補に出なくなります。今までの予定・入退場・報告は残ります。もう一度登録して承認すれば、また出ます。','消す',async()=>{msg('消しています…',6e4);
  try{const q=await fsx().collection('staff').get({source:'server'}),ok=new Set(q.docs.filter(d=>d.data().ok===true).map(d=>d.id));const I=A.filter(x=>!ok.has(x.id)&&x.id!==window.MYUID).map(x=>fsx().collection('people').doc(x.id));await cDel(I);msg(I.length+'件を名簿から消しました')}catch(x){msg('消せませんでした。'+errWhy(x)[0],6000)}})});
/* 承認待ちは、同じ名前なら一番新しい1件にまとめて出す */
const stfG=L=>{const m=new Map(),o=[];L.forEach(x=>{if(x.ok){o.push(x);return}const k=nmK(x.n);if(!k){o.push(x);return}const y=m.get(k);if(!y){const z=Object.assign({},x,{old:[]});m.set(k,z);o.push(z)}else if(x.t>y.t){y.old.push({id:y.id,t:y.t});Object.assign(y,{id:x.id,t:x.t,n:x.n})}else y.old.push({id:x.id,t:x.t})});return o};
document.addEventListener('click',e=>{const b=e.target.closest('[data-dvm]');if(!b||!CLOUDX||!ADM())return;const ids=b.dataset.dvm.split(',');
 askOK('前の申請を消しますか?','<b>'+esc(b.dataset.n)+'</b> さんの、前の申請 '+ids.length+'件を消します。一番新しい申請は残ります。<br>本人が別の端末でも使っている場合、その端末では登録のやり直しが必要です。','消す',()=>{const w=fsx().batch();ids.forEach(i=>w.delete(fsx().collection('staff').doc(i)));w.commit().then(()=>msg('前の申請を消しました')).catch(()=>msg('消せませんでした'))})});
/* 登録していない他人になりすまして、本当に断られるかを調べる */
async function secCheck(){
 const o=document.getElementById('sckr'),bt=document.getElementById('sckb');if(!o)return;bt.disabled=true;o.textContent='調べています…';
 const base='https://firestore.googleapis.com/v1/projects/'+encodeURIComponent(window.FBCONFIG.projectId)+'/databases/(default)/documents/';let app=null,u=null;
 try{
  app=firebase.initializeApp(window.FBCONFIG,'chk'+Date.now());const au=app.auth();await au.setPersistence('none');u=(await au.signInAnonymously()).user;const tk=await u.getIdToken(),H={Authorization:'Bearer '+tk},bad=[],unk=[];
  const N={projects:'現場',visits:'入退場',files:'写真・資料の一覧',fchunks:'写真・資料の中身',events:'予定',people:'メンバー',finance:'金額',staff:'登録端末',locs:'位置情報'};
  for(const c of Object.keys(N))for(const h of [{},H]){const r=await fetch(base+c+'?pageSize=1&mask.fieldPaths=id',{headers:h,cache:'no-store'});if(r.ok){if(!bad.includes(N[c]))bad.push(N[c])}else if(r.status!==403&&r.status!==401)unk.push(N[c])}
  for(const c of ['projects','visits','files','fchunks','events','people','finance','locs']){const id='chk'+Date.now(),r=await fetch(base+c+'/'+id,{method:'PATCH',headers:Object.assign({'Content-Type':'application/json'},H),body:JSON.stringify({fields:{chk:{booleanValue:true}}})});if(r.ok){bad.push(N[c]+'への書き込み');await fsx().collection(c).doc(id).delete().catch(()=>{})}else if(r.status!==403&&r.status!==401)unk.push(N[c]+'への書き込み')}
  const w=await fetch(base+'staff/'+encodeURIComponent(u.uid),{method:'PATCH',headers:Object.assign({'Content-Type':'application/json'},H),body:JSON.stringify({fields:{n:{stringValue:'安全チェック'},code:{stringValue:'x'},ok:{booleanValue:true}}})});
  if(w.ok){bad.push('勝手に承認できてしまう');fsx().collection('staff').doc(u.uid).delete().catch(()=>{})}
  o.innerHTML=bad.length?"<b class='ng'>⚠ 登録していない人にも見える・使える所があります</b><br>"+bad.map(esc).join('・')+'<br>Firebaseの安全ルールを入れ直してください。':unk.length?"<b class='ng'>確認できない所がありました。時間をおいて、もう一度お試しください。</b>":"<b class='k'>✓ 登録していない人からは、すべて断られました</b>";
 }catch(e){o.textContent='調べられませんでした。電波を確認してください。('+(e&&e.code||'')+')'}
 try{if(u)await u.delete()}catch(e){}try{if(app)await app.delete()}catch(e){}bt.disabled=false;
}
/* ===== 管理メニュー(管理者だけ) と 月ごと・現場ごとの保存 ===== */
const WD7='日月火水木金土';
/* 締め日: 0=月末。20なら 前月21日〜当月20日 が「当月分」 */
const CLOSES=[0,5,10,15,20,25];
let CLS=0;try{const n=+(localStorage.getItem('wk-cls')||0);CLS=CLOSES.includes(n)?n:0}catch(e){}
function perOf(ym){const [y,m]=ym.split('-').map(Number),f=(a,b,c)=>ymd(new Date(a,b,c));return CLS?{a:f(y,m-2,CLS+1),b:f(y,m-1,CLS)}:{a:f(y,m-1,1),b:f(y,m,0)}}
const ymAdd=(ym,n)=>{const [y,m]=ym.split('-').map(Number),d=new Date(y,m-1+n,1);return d.getFullYear()+'-'+pad(d.getMonth()+1)};
const ymNow=()=>{const t=today(),m=t.slice(0,7);return CLS&&+t.slice(8)>CLS?ymAdd(m,1):m};
const ymL=ym=>ym.slice(0,4)+'年'+(+ym.slice(5))+'月分';
const iso0=(d,n)=>{const [y,m,x]=d.split('-').map(Number);return new Date(y,m-1,x+(n||0)).toISOString()};
/* 保存した記録(この端末) */
const bkGet=()=>{try{return JSON.parse(localStorage.getItem('wk-bklog')||'{}')||{}}catch(e){return {}}};
const bkPut=k=>{const o=bkGet();o[k]=new Date().toISOString();try{localStorage.setItem('wk-bklog',JSON.stringify(o))}catch(e){}if(st.t==='adm'&&!st.pid)render()};
const mKey=ym=>'m'+CLS+'_'+ym;
/* 前の月に入退場があって、まだ保存していなければ知らせる */
function bkDue(){if(!CLOUDX||!ADM())return '';const ym=ymAdd(ymNow(),-1);if(bkGet()[mKey(ym)])return '';const p=perOf(ym);const q=BKV[ym];if(q===undefined){BKV[ym]=0;window.anyV(iso0(p.a),iso0(p.b,1)).then(r=>{BKV[ym]=r;if(r)paintLater()}).catch(()=>{setTimeout(()=>{delete BKV[ym]},6e4)})}return q?ym:''}
const BKV={};
/* 保存・復元の前にGoogleで本人確認(10分間有効) */
let AUTHOK=0,AUTHB=0;
async function needAuth(fn){
 if(!ADM()||!CLOUDX)return;if(Date.now()<AUTHOK){fn();return}if(AUTHB)return;
 const u=firebase.auth().currentUser;if(!u||u.isAnonymous){msg('管理者でログインしてください');return}
 if(window.IOSA){askCode('保存の前の本人確認',async c=>{await u.reauthenticateWithCredential(c);AUTHOK=Date.now()+6e5;msg('確認できました');fn()});return}
 const g=new firebase.auth.GoogleAuthProvider();if(g.setCustomParameters&&u.email)g.setCustomParameters({login_hint:u.email});
 AUTHB=1;try{await u.reauthenticateWithPopup(g);AUTHOK=Date.now()+6e5;fn()}
 catch(e){const c=e&&e.code||'';msg(/popup-closed|cancelled/.test(c)?'本人確認をやめました':/user-mismatch/.test(c)?'管理者と違うGoogleアカウントです':/popup-blocked|not-supported/.test(c)?'確認の画面を開けません。Safariで開いて試してください':'本人確認ができませんでした('+c+')')}
 AUTHB=0;
}
/* ---- 勤怠の集計 ---- */
async function attRange(a,b){
 const q=await fsx().collection('visits').where('in','>=',iso0(a)).where('in','<',iso0(b,1)).get(),V=q.docs.map(d=>cleanV(d.data())).filter(Boolean).sort((x,y)=>x.in<y.in?-1:1),per={};
 V.forEach(v=>{const p=S.find(p=>String(p.id)===String(v.pid)),o=otm(v),r=per[v.n]=per[v.n]||{n:v.n,days:{},m:0,e:0,o:0,open:0,rows:[]},d=ld(v.in);
  const x={d:d,w:WD7[new Date(v.in).getDay()],n:v.n,s:v.site||(p?p.name:'(消した現場)'),i:hm(v.in),u:v.out?(ld(v.out)!==d?'翌':'')+hm(v.out):'',m:xm(v),e:o.e,o:o.o,t:(v.memo||'')+(v.out?'':(v.memo?' ':'')+'退場なし')};
  r.days[d]=1;r.m+=x.m;r.e+=x.e;r.o+=x.o;if(!v.out)r.open++;r.rows.push(x)});
 return Object.keys(per).sort((x,y)=>x.localeCompare(y,'ja')).map(k=>per[k]);
}
const h2=m=>Math.round(m/60*100)/100;
const ATTN='定時 8:00〜17:00。8時前を早出、17時以降を残業として計算。休憩は引いていません。';
/* Excelファイル(.xlsx)を作る。{h:数}は小数2桁 */
function xlsxMake(SH){
 const X=s=>String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g,'').replace(/[\ud800-\udbff](?![\udc00-\udfff])|(^|[^\ud800-\udbff])[\udc00-\udfff]/g,'$1').slice(0,32000).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),cn=i=>String.fromCharCode(65+i);
 const H='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',R='http://schemas.openxmlformats.org/officeDocument/2006/relationships',PK='http://schemas.openxmlformats.org/package/2006/',M='http://schemas.openxmlformats.org/spreadsheetml/2006/main',CT='application/vnd.openxmlformats-officedocument.spreadsheetml.';
 const sheet=o=>H+'<worksheet xmlns="'+M+'"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0"><pane ySplit="'+o.hd+'" topLeftCell="A'+(o.hd+1)+'" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>'+o.w.map((x,i)=>'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+x+'" customWidth="1"/>').join('')+'</cols><sheetData>'+o.r.map((r,i)=>'<row r="'+(i+1)+'">'+r.map((c,j)=>c===''||c==null?'':typeof c==='object'?'<c r="'+cn(j)+(i+1)+'" s="2"><v>'+c.h+'</v></c>':typeof c==='number'?'<c r="'+cn(j)+(i+1)+'"><v>'+c+'</v></c>':'<c r="'+cn(j)+(i+1)+'" t="inlineStr" s="'+(i===o.hd-1?1:i<o.hd?0:3)+'"><is><t xml:space="preserve">'+X(c)+'</t></is></c>').join('')+'</row>').join('')+'</sheetData><pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="landscape" fitToHeight="0"/></worksheet>';
 const z=zipNew();
 z.add('[Content_Types].xml',H+'<Types xmlns="'+PK+'content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="'+CT+'sheet.main+xml"/>'+SH.map((o,i)=>'<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="'+CT+'worksheet+xml"/>').join('')+'<Override PartName="/xl/styles.xml" ContentType="'+CT+'styles+xml"/></Types>');
 z.add('_rels/.rels',H+'<Relationships xmlns="'+PK+'relationships"><Relationship Id="rId1" Type="'+R+'/officeDocument" Target="xl/workbook.xml"/></Relationships>');
 z.add('xl/workbook.xml',H+'<workbook xmlns="'+M+'" xmlns:r="'+R+'"><sheets>'+SH.map((o,i)=>'<sheet name="'+X(o.n)+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join('')+'</sheets></workbook>');
 z.add('xl/_rels/workbook.xml.rels',H+'<Relationships xmlns="'+PK+'relationships">'+SH.map((o,i)=>'<Relationship Id="rId'+(i+1)+'" Type="'+R+'/worksheet" Target="worksheets/sheet'+(i+1)+'.xml"/>').join('')+'<Relationship Id="rId'+(SH.length+1)+'" Type="'+R+'/styles" Target="styles.xml"/></Relationships>');
 z.add('xl/styles.xml',H+'<styleSheet xmlns="'+M+'"><fonts count="2"><font><sz val="11"/><name val="Yu Gothic"/></font><font><b/><sz val="11"/><name val="Yu Gothic"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFD7EFE5"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="4"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="2" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>');
 SH.forEach((o,i)=>z.add('xl/worksheets/sheet'+(i+1)+'.xml',sheet(o)));
 return new Blob([z.end()],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
}
function attXlsx(ym,P,A){
 const p=perOf(ym),f=m=>({h:h2(m)}),s2=[['日付','曜日','名前','現場','入場','退場','時間','早出(時間)','残業(時間)','メモ']];P.forEach(r=>r.rows.forEach(x=>s2.push([sld(x.d),x.w,x.n,x.s,x.i,x.u,x.u?f(x.m):'',x.u?f(x.e):'',x.u?f(x.o):'',x.t])));
 return xlsxMake([{n:'まとめ',w:[22,11,11,12,12,13],hd:3,r:[['若山電設 勤怠 '+ymL(ym)+'('+sld(p.a)+'〜'+sld(p.b)+')'],[ATTN],['名前','出勤日数','合計時間','早出(時間)','残業(時間)','退場なし(件)']].concat(P.map(r=>[r.n,Object.keys(r.days).length,f(r.m),f(r.e),f(r.o),r.open]))},{n:'日別',w:[12,6,16,30,8,8,9,12,12,30],hd:1,r:s2}].concat(A&&A.length?[atSheet(A)]:[]));
}
/* ---- PDFファイルを作る(A4) ---- */
const PW=1240,PH=1754,PMX=70,PSC=1.35;
function pdfNew(foot){
 const pages=[];let c=null,x=null,y=0;const F=(n,b)=>{x.font=(b?'700 ':'400 ')+n+'px -apple-system,"Hiragino Sans","Noto Sans JP","Noto Sans CJK JP",sans-serif'};
 const flush=()=>{if(!c)return;F(17);x.fillStyle='#777';x.fillText(foot,PMX,PH-34);const s=pages.length+1+'ページ';x.fillText(s,PW-PMX-x.measureText(s).width,PH-34);const u=c.toDataURL('image/jpeg',.86);const b=atob(u.slice(u.indexOf(',')+1)),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);pages.push({a:a,w:c.width,h:c.height});c.width=c.height=0;c=null};
 const page=()=>{flush();c=document.createElement('canvas');c.width=PW*PSC;c.height=PH*PSC;x=c.getContext('2d');x.scale(PSC,PSC);x.fillStyle='#fff';x.fillRect(0,0,PW,PH);x.textBaseline='top';y=60};
 const need=h=>{if(!c||y+h>PH-70)page()};
 const wrap=(t,w)=>{const o=[];String(t==null?'':t).split(/\r?\n/).forEach(l=>{let s='';for(const ch of l){if(s&&x.measureText(s+ch).width>w){o.push(s);s=ch}else s+=ch}o.push(s)});return o};
 const P={page:page,
  text(t,n,b,col){if(!c)page();F(n,b);wrap(t,PW-PMX*2).forEach(l=>{need(n*1.5);F(n,b);x.fillStyle=col||'#111';x.fillText(l,PMX,y);y+=n*1.5})},
  gap(n){y+=n},
  head(t){need(110);y+=16;x.fillStyle='#b8975a';x.fillRect(PMX,y,7,32);F(25,1);x.fillStyle='#17231e';x.fillText(t,PMX+18,y+2);y+=46},
  table(H,W,R,al){const k=(PW-PMX*2)/W.reduce((a,b)=>a+b,0),w=W.map(v=>v*k),n=19,lh=26,pd=8;
   const row=(r,hd)=>{F(n,hd);let L=r.map((t,i)=>wrap(t,w[i]-pd*2));let i0=0;const mx=Math.max(1,...L.map(l=>l.length));
    while(i0<mx){const room=Math.floor((PH-70-y-pd*2)/lh),m=Math.min(mx-i0,Math.max(1,room));if(room<1||(room<mx-i0&&mx-i0<=20)){page();if(!hd)row(H,1);F(n,hd);continue}
     const h=m*lh+pd*2-4;let px=PMX;L.forEach((l,i)=>{if(hd){x.fillStyle='#e3f1ea';x.fillRect(px,y,w[i],h)}x.strokeStyle='#8a9892';x.lineWidth=1;x.strokeRect(px,y,w[i],h);x.fillStyle='#111';l.slice(i0,i0+m).forEach((s,j)=>{const tw=al&&al[i]&&!hd?x.measureText(s).width:0;x.fillText(s,al&&al[i]&&!hd?px+w[i]-pd-tw:px+pd,y+pd+j*lh)});px+=w[i]});y+=h;i0+=m}};
   need(100);row(H,1);R.forEach(r=>row(r));y+=14},
  photo(im,cap,i){const w=(PW-PMX*2-24)/2,h=w*.72;if(i%2===0)need(h+44);const px=PMX+(i%2)*(w+24),k=Math.min(w/im.width,h/im.height),dw=im.width*k,dh=im.height*k;x.fillStyle='#f2f4f3';x.fillRect(px,y,w,h);x.drawImage(im,px+(w-dw)/2,y+(h-dh)/2,dw,dh);F(17);x.fillStyle='#555';x.fillText(cap,px,y+h+6);if(i%2)y+=h+44;return h+44},
  end(){flush();const te=new TextEncoder(),out=[],off=[];let pos=0;const put=v=>{const u=typeof v==='string'?te.encode(v):v;out.push(u);pos+=u.length},obj=(i,v)=>{off[i]=pos;put(i+' 0 obj\n');(Array.isArray(v)?v:[v]).forEach(put);put('\nendobj\n')},N=pages.length;
   put('%PDF-1.4\n');put(new Uint8Array([37,226,227,207,211,10]));obj(1,'<</Type/Catalog/Pages 2 0 R>>');obj(2,'<</Type/Pages/Count '+N+'/Kids['+pages.map((p,i)=>(3+i*3)+' 0 R').join(' ')+']>>');
   pages.forEach((p,i)=>{const a=3+i*3,s='q 595.28 0 0 841.89 0 0 cm /I Do Q';obj(a,'<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</I '+(a+2)+' 0 R>>>>/Contents '+(a+1)+' 0 R>>');obj(a+1,'<</Length '+s.length+'>>\nstream\n'+s+'\nendstream');obj(a+2,['<</Type/XObject/Subtype/Image/Width '+p.w+'/Height '+p.h+'/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length '+p.a.length+'>>\nstream\n',p.a,'\nendstream'])});
   const n=3+N*3,xr=pos;put('xref\n0 '+n+'\n0000000000 65535 f \n');for(let i=1;i<n;i++)put(String(off[i]).padStart(10,'0')+' 00000 n \n');put('trailer\n<</Size '+n+'/Root 1 0 R>>\nstartxref\n'+xr+'\n%%EOF\n');return new Blob(out,{type:'application/pdf'})}};
 return P;
}
function attPdf(ym,P){
 const p=perOf(ym),d=pdfNew('若山電設 勤怠 '+ymL(ym)),f=m=>h2(m).toFixed(2);
 P.forEach(r=>{d.page();d.text(r.n+' さん 勤怠 '+ymL(ym),32,1);d.text('若山電設　'+sld(p.a)+' 〜 '+sld(p.b),20);d.text(ATTN,17,0,'#666');d.gap(10);
  d.table(['出勤日数','合計時間','早出','残業','退場なし'],[1,1,1,1,1],[[Object.keys(r.days).length+'日',f(r.m)+'時間',f(r.e)+'時間',f(r.o)+'時間',r.open+'件']]);
  d.table(['日付','現場','入場','退場','時間','早出','残業','メモ'],[12,26,8,9,8,8,8,21],r.rows.map(x=>[x.d.slice(5).replace('-','/')+'('+x.w+')',x.s,x.i,x.u,x.u?f(x.m):'',x.e?f(x.e):'',x.o?f(x.o):'',x.t]),[0,0,0,0,1,1,1,0])});
 return d.end();
}
/* ---- 現場1つ分 ---- */
async function siteData(p){
 const F=(await fsx().collection('files').where('pid','==',String(p.id)).get()).docs.map(d=>d.data()).filter(f=>okId(f.id)&&!TRF(p).has(f.id)&&!TRF(p).has(f.cat)).sort((a,b)=>a.t<b.t?-1:1),V=(await visOf(p.id)).map(cleanV).filter(Boolean).sort((a,b)=>a.in<b.in?-1:1),W={};
 V.forEach(v=>{const w=W[v.n]=W[v.n]||{d:{},m:0};w.d[ld(v.in)]=1;w.m+=xm(v)});return{p:p,ph:F.filter(f=>f.kind==='photo'),dc:F.filter(f=>f.kind!=='photo'),V:V,W:Object.keys(W).sort((a,b)=>a.localeCompare(b,'ja')).map(n=>({n:n,d:Object.keys(W[n].d).length,m:W[n].m}))};
}
const siteRows=o=>{const p=o.p;return{
 info:[['現場名',p.name],['住所',p.addr||''],['案件担当者',p.pic||''],['状態',p.status],['着工日',sld(p.start)],['完成予定日',sld(p.end)],['完工した日',p.status==='完工'?sld(finD(p)):''],['進捗',prog(p)+'%'],['写真',o.ph.length+'枚'],['資料',o.dc.length+'件']],
 task:(p.tasks||[]).slice().sort((a,b)=>a.s<b.s?-1:1).map(t=>[t.n,sld(t.s)+(t.st?' '+t.st:''),sld(t.e)+(t.et?' '+t.et:''),t.done?'完了':'未完了']),
 rep:(p.reports||[]).slice().sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0).map(r=>[sld(r.d),r.t]),
 ext:xwL(p).reverse().map(x=>[sld(x.d),x.k,xwT(x),x.pl,xwWho(x).join('、'),xwWho(x).length||'',xwMin(x)?{h:h2(xwMin(x))}:'',x.mt.map(l=>l.n+(l.md?'('+l.md+')':'')+(l.q?' '+l.q+l.u:'')).join('、'),x.m,XS[x.st],x.cb,x.ca?sld(ld(x.ca))+' '+hm(x.ca):'']),
 exw:xwL(p).reverse().flatMap(x=>xwRs(x).map(r=>[sld(r.d),r.n,{h:h2(r.t)},xwT(x)])),exm:xwL(p).reverse().flatMap(x=>x.mt.map(l=>[sld(x.d),l.n,l.md,l.q,l.u,xwT(x)])),
 mem:(p.members||[]).map(m=>[m.n,m.r,m.t,mG(p,m)]),chat:(p.chat||[]).map(c=>[sld(c.d),c.w,c.t]),
 doc:o.dc.map(f=>[sx(f.cat,60)||'未分類',sx(f.name,200),sld(ld(f.t)),sx(f.by,60)])}};
function siteXlsx(o){
 const r=siteRows(o);return xlsxMake([{n:'概要',w:[16,60],hd:1,r:[['項目','内容']].concat(r.info)},{n:'工程',w:[34,18,18,10],hd:1,r:[['工程','開始','終了','状態']].concat(r.task)},{n:'報告',w:[13,90],hd:1,r:[['日付','内容']].concat(r.rep)},{n:'追加工事・材料',w:[13,12,30,18,24,9,11,44,40,14,16,18],hd:1,r:[['発生日','区分','工事名・作業名・材料名','施工場所','作業担当者','作業人数','合計工数(時間)','使用材料','作業内容・備考','確認状況','確認した人','確認した日時']].concat(r.ext)},{n:'追加工事の作業時間',w:[13,18,11,40],hd:1,r:[['作業日','担当者','時間','追加工事']].concat(r.exw)},{n:'追加工事の材料',w:[13,34,22,9,10,40],hd:1,r:[['発生日','材料名','型番・規格','数量','単位','追加工事']].concat(r.exm)},
  {n:'入退場',w:[13,6,18,9,9,10,30],hd:1,r:[['日付','曜日','名前','入場','退場','時間','メモ']].concat(o.V.map(v=>[sld(ld(v.in)),WD7[new Date(v.in).getDay()],v.n,hm(v.in),v.out?hm(v.out):'',v.out?{h:h2(xm(v))}:'',(v.memo||'')+(v.out?'':' 退場なし')]))},{n:'人ごとの合計',w:[20,11,12],hd:1,r:[['名前','日数','合計時間']].concat(o.W.map(w=>[w.n,w.d,{h:h2(w.m)}]))},
  {n:'メンバー',w:[18,18,18,18],hd:1,r:[['名前','役割','電話番号','グループ']].concat(r.mem)},{n:'資料一覧',w:[18,46,13,16],hd:1,r:[['フォルダ','ファイル名','登録日','登録した人']].concat(r.doc)},{n:'チャット',w:[13,16,80],hd:1,r:[['日付','名前','内容']].concat(r.chat)}]);
}
async function sitePdf(o,say,stopped){
 const p=o.p,r=siteRows(o),d=pdfNew('若山電設　'+p.name.slice(0,40));d.page();d.text(p.name,34,1);d.text('若山電設　現場の記録　'+sld(today())+' 作成',18,0,'#666');d.gap(12);
 d.table(['項目','内容'],[1,4],r.info.slice(1));
 if(r.task.length){d.head('工程');d.table(['工程','開始','終了','状態'],[5,3,3,1.6],r.task)}
 if(r.rep.length){d.head('報告');d.table(['日付','内容'],[1.4,7],r.rep)}
 if(r.ext.length){d.head('追加工事・材料');d.table(['発生日','名前','施工場所','担当者','工数','材料','確認状況'],[2,3.4,2,2.4,1.3,3.6,1.8],r.ext.map(x=>[x[0],x[1]+' / '+x[2]+(x[8]?' / '+x[8]:''),x[3],x[4],x[6]?x[6].h.toFixed(2)+'h':'',x[7],x[9]]))}
 if(o.V.length){d.head('入退場');d.table(['名前','日数','合計時間'],[3,1,1],o.W.map(w=>[w.n,w.d+'日',h2(w.m).toFixed(2)+'時間']),[0,1,1]);d.table(['日付','名前','入場','退場','時間','メモ'],[2,3,1.2,1.2,1.2,4],o.V.map(v=>[sld(ld(v.in)),v.n,hm(v.in),v.out?hm(v.out):'',v.out?h2(xm(v)).toFixed(2):'',(v.memo||'')+(v.out?'':' 退場なし')]),[0,0,0,0,1,0])}
 if(r.doc.length){d.head('資料一覧');d.table(['フォルダ','ファイル名','登録日','登録した人'],[2,5,1.7,2],r.doc)}
 const lost=[];if(o.ph.length){d.head('写真('+o.ph.length+'枚)');let i=0,h=0;
  for(const f of o.ph){if(stopped())return null;say('写真 '+(i+lost.length+1)+'/'+o.ph.length);let im=null;try{const u=URL.createObjectURL(new Blob([await fileBytes(f)],{type:'image/jpeg'}));try{im=await new Promise((ok,ng)=>{const g=new Image();g.onload=()=>ok(g);g.onerror=()=>ng(new Error('img'));g.src=u});h=d.photo(im,sld(ld(f.t))+' '+sx(f.by,30),i)}finally{URL.revokeObjectURL(u)}i++}catch(e){if(e&&e.code)throw e;lost.push(f.name)}}
  if(i%2)d.gap(h)}
 return{b:d.end(),lost:lost};
}
/* 作る→できたら「保存する」。出てきた画面でドライブやUSBを選ぶ */
async function makeSave(title,name,make){
 if(!ADM()||!CLOUDX||document.getElementById('zpm'))return;
 const z=zbox();let stop=false;const x=()=>{stop=true;z.x()};z.t(title);z.s('作っています…');z.b([['やめる',x]]);
 try{const o=await make(t=>{if(!stop)z.s('作っています…<br>'+esc(t))},()=>stop);if(stop)return;if(!o||o.none){z.s(o&&o.none?esc(o.none):'やめました');z.b([['閉じる',z.x]]);return}
  const warn=o.warn?"<div class='zw'>⚠ "+esc(o.warn)+'</div>':'',ready=done=>{z.s((done?'保存の画面を閉じました。ドライブやUSBにファイルがあるか確かめてください。':'できました。次の画面で「ドライブ」、USBなら「"ファイル"に保存」を選んでください。')+'<br><small>'+esc(name)+'('+FSZ(o.b.size)+')</small>'+warn);
   z.b(done?[['おわる',z.x,1],['もう一度保存',sv]]:[['保存する',sv,1],['やめる',x]])};
  let bz=false;const sv=async()=>{if(bz)return;bz=true;try{if(await saveBlob(name,o.b)!==false)ready(true)}catch(e){msg('保存できませんでした: '+(e.message||e))}bz=false};ready(false);
 }catch(e){if(!stop){z.s('作れませんでした。電波を確認してもう一度お試しください。<br><small>'+esc(e&&e.message||e)+'</small>');z.b([['閉じる',z.x]])}}
}
const attMake=(ym,k)=>{const c=CLS,nm='勤怠_'+ym+(c?'_'+c+'日締め':'')+'.'+k;return makeSave('🕘 '+ymL(ym)+'の勤怠('+(k==='pdf'?'PDF':'Excel')+')',nm,async()=>{const P=await attRange(perOf(ym).a,perOf(ym).b),A=await atRange(perOf(ym).a,perOf(ym).b);if(!P.length&&!(k==='xlsx'&&A.length))return{none:'この月の入退場の記録はありません。'};const n=P.reduce((s,r)=>s+r.open,0);return{b:k==='pdf'?attPdf(ym,P):attXlsx(ym,P,A),warn:n?'退場していない記録が'+n+'件あります。時間に入っていないので、先に直すのがおすすめです。':''}})};
const siteMake=(p,k)=>makeSave('🏠 '+p.name+'('+(k==='pdf'?'PDF':'Excel')+')','現場_'+PSAN(p.name)+'_'+today()+'.'+k,async(say,st2)=>{say('記録を集めています');const o=await siteData(p);if(k==='xlsx')return{b:siteXlsx(o)};const r=await sitePdf(o,say,st2);return r&&{b:r.b,warn:r.lost.length?'読めなかった写真が'+r.lost.length+'枚あります。':''}});
/* ---- 月の保存・現場の保存 ---- */
function monthZip(ym){
 const p=perOf(ym),inR=d=>d>=p.a&&d<=p.b;
 zipOut(ymL(ym)+(CLS?'('+CLS+'日締め)':''),S.slice(),null,{a:p.a,b:p.b,key:mKey(ym),hit:x=>(x.reports||[]).some(r=>inR(r.d))||(x.tasks||[]).some(t=>t.s&&t.e&&t.s<=p.b&&t.e>=p.a),
  add:async zp=>{const E=EV.filter(e=>e.d<=p.b&&(e.e||e.d)>=p.a).sort((x,y)=>x.d<y.d?-1:1);if(E.length)zp.add('予定_'+ym+'.xlsx',new Uint8Array(await xlsxMake([{n:'予定',w:[13,13,14,34,20,24,30,40],hd:1,r:[['開始','終了','時間','予定','種類','現場','担当','メモ']].concat(E.map(e=>[sld(e.d),sld(e.e||e.d),e.ts?e.ts+'〜'+(e.te||''):'時間未設定',e.t,enm(e),e.pid?(S.find(x=>String(x.id)===String(e.pid))||{name:''}).name:'',[...new Set(Object.values(e.as||{}).flatMap(o=>Object.values(o)))].filter(Boolean).join('、'),e.n]))}]).arrayBuffer()));const P=await attRange(p.a,p.b),A=await atRange(p.a,p.b);if(!P.length&&!A.length)return;zp.add('勤怠/勤怠_'+ym+'.xlsx',new Uint8Array(await attXlsx(ym,P,A).arrayBuffer()));if(P.length)zp.add('勤怠/勤怠_'+ym+'.pdf',new Uint8Array(await attPdf(ym,P).arrayBuffer()))}});
}
const siteZip=p=>zipOut('現場_'+PSAN(p.name),[p],[],{key:'p'+p.id,add:async zp=>zp.add('現場の記録.xlsx',new Uint8Array(await siteXlsx(await siteData(p)).arrayBuffer()))});
/* ---- 画面 ---- */
function admView(h,a){
 if(!CLOUDX||!ADM()){st.t='list';render();return}
 h.innerHTML="<button type='button' id='abk' aria-label='戻る'>"+lic('back')+"</button>"+hdT('管理メニュー');
 const now=ymNow(),L=bkGet(),due=bkDue();if(!st.am)st.am=due||now;
 const ms=Array.from({length:24},(_,i)=>ymAdd(now,-i)),pr=perOf(st.am),ps=S.filter(p=>p.id!=='etc0').sort((x,y)=>(x.status==='完工')-(y.status==='完工')||String(x.name).localeCompare(String(y.name),'ja')),sd=k=>L[k]?'✓ '+sld(ld(L[k])):'';
 a.innerHTML=`<div class='sec adm'>
 <h3>🧹 まとめて削除</h3><div class='row' style='display:block'><button type='button' class='btn' data-cln='1' style='width:100%;text-align:center'>🧹 案件・勤怠・アカウントなどを消す</button><small class='arg'>案件・入退場・予定・チャット・アカウント・ゴミ箱を、選んでまとめて消せます。最後に確認が出ます。</small></div>
 <h3>🌱 サンプル</h3><div class='row' style='display:block'><button type='button' class='btn' data-smp='1' style='width:100%;text-align:center'>🌱 サンプルの案件2件を入れる</button><small class='arg'>工程表・報告・カレンダーの予定・追加工事つきの見本です。使い方の説明に使えます。勤怠には何も入れません。</small></div>
 ${ntSet()}
 <h3>💾 月ごとに保存</h3><div class='row' style='display:block'><div class='a2'><div><label>月</label><select id='amo'>${ms.map(m=>`<option value='${m}' ${m===st.am?'selected':''}>${ymL(m)}${L[mKey(m)]?' ✓':''}</option>`).join('')}</select></div><div><label>締め日</label><select id='acl'>${CLOSES.map(c=>`<option value='${c}' ${c===CLS?'selected':''}>${c?c+'日':'月末'}</option>`).join('')}</select></div></div>
 <small class='arg'>${esc(sld(pr.a))} 〜 ${esc(sld(pr.b))}</small>
 <button type='button' class='btn p' id='amz'>この月を全部保存(ZIP)</button><div class='a2'><button type='button' class='btn' id='amx'>勤怠だけExcel</button><button type='button' class='btn' id='amp'>勤怠だけPDF</button></div>
 <small class='arg'>ZIPには勤怠(ExcelとPDF)・報告・予定・写真・資料が入ります。</small><div class='alg'>${ms.slice(0,6).map((m,i)=>`<span class='${L[mKey(m)]?'k':m===due?'n':''}'>${+m.slice(5)}月<small>${L[mKey(m)]?sd(mKey(m)).slice(0,2)+sld(ld(L[mKey(m)])).slice(5):m===due?'まだ':i?'—':'途中'}</small></span>`).join('')}</div></div>
 <h3>🏠 現場ごとに保存</h3><div class='row' style='display:block'><select id='asi'><option value=''>現場を選ぶ</option>${ps.map(p=>`<option value='${esc(p.id)}' ${String(p.id)===st.asi?'selected':''}>${esc(pnm(p))}(${esc(p.status)})${L['p'+p.id]?' ✓':''}</option>`).join('')}</select><button type='button' class='btn p' id='asz'>この現場を全部保存(ZIP)</button><div class='a2'><button type='button' class='btn' id='asx'>Excel</button><button type='button' class='btn' id='asp'>PDF(写真つき)</button></div><small class='arg'>ZIPには写真・資料のファイルと、Excelの記録が入ります。</small></div>
 <small class='arg'>保存先は、次に出る画面で選びます。Googleドライブは「ドライブ」、USBは「"ファイル"に保存」です。</small>
 </div>`;
 devBox();
 const o=document.createElement('div');o.className='sec';o.innerHTML="<button type='button' class='btn' id='alo' style='text-align:center'>🚪 管理者ログアウト</button><div style='height:30px'></div>";a.appendChild(o);
 const E=i=>document.getElementById(i);
 E('abk').onclick=()=>{st.t='list';render();window.scrollTo(0,0)};
 E('amo').onchange=e=>{st.am=e.target.value;e.target.blur();render()};
 E('acl').onchange=e=>{CLS=+e.target.value;try{localStorage.setItem('wk-cls',CLS)}catch(x){}st.am='';e.target.blur();render()};
 E('amz').onclick=()=>{const m=st.am;needAuth(()=>monthZip(m))};E('amx').onclick=()=>{const m=st.am;needAuth(()=>attMake(m,'xlsx'))};E('amp').onclick=()=>{const m=st.am;needAuth(()=>attMake(m,'pdf'))};
 E('asi').onchange=e=>{st.asi=e.target.value};
 const sp=f=>()=>{const p=S.find(p=>String(p.id)===st.asi);if(!p){msg('現場を選んでください');return}needAuth(()=>f(p))};E('asz').onclick=sp(siteZip);E('asx').onclick=sp(p=>siteMake(p,'xlsx'));E('asp').onclick=sp(p=>siteMake(p,'pdf'));
 E('alo').onclick=e=>{const b=e.currentTarget;if(!b.dataset.s){b.dataset.s=1;b.textContent='もう一度押すとログアウトします';setTimeout(()=>{if(b.isConnected){delete b.dataset.s;b.textContent='🚪 管理者ログアウト'}},3000);return}admLogout()};
}
document.addEventListener('click',e=>{if(e.target.closest('[data-adm]')){e.preventDefault();st.pid=null;st.t='adm';st.am='';render();window.scrollTo(0,0)}});
/* 右上の⚙は管理者だけ。社員の画面には出さない */
const R3=render;render=function(){R3();document.body.classList.toggle('adm',st.t==='adm'&&!st.pid);document.body.classList.toggle('ls',st.t==='list'&&!st.pid);{const m=document.querySelector('#app>.menu'),o=m&&m.querySelector('.on');if(o)m.scrollLeft=o.offsetLeft-m.offsetLeft-(m.clientWidth-o.offsetWidth)/2}const h=$('#hd'),a=$('#app');if(!h||!a||!CLOUDX)return;
 if(ADM()){
  if(st.t!=='adm'||st.pid){const w=stfG(window.STF||[]).filter(x=>!x.ok).length,due=bkDue(),b=document.createElement('button');b.type='button';b.id='gear';b.dataset.adm='1';b.setAttribute('aria-label','管理メニュー');b.innerHTML='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 2.8l2 2.6 3.2-.5.5 3.2 2.6 2-1.5 1.9 1.5 2-2.6 1.9-.5 3.2-3.2-.5-2 2.6-2-2.6-3.2.5-.5-3.2-2.6-1.9 1.5-2-1.5-1.9 2.6-2 .5-3.2 3.2.5Z"/></svg>'+(w||due?'<i></i>':'');h.appendChild(b);
   if(st.t==='list'&&!st.pid&&!yOn())[w?'🔔 利用の承認待ちが '+w+'人 います':'',due?'💾 '+ymL(due)+'の保存がまだです':''].filter(Boolean).reverse().forEach(t=>{const d=document.createElement('button');d.type='button';d.className='dvw';d.dataset.adm='1';d.textContent=t;a.insertBefore(d,a.firstChild)});
   if(st.pid&&st.tab==='info'){const p=S.find(x=>x.id===st.pid),d=document.createElement('div');d.className='sec';d.innerHTML="<h3>💾 この現場を保存</h3><div class='a3'><button type='button' class='btn p'>ZIP</button><button type='button' class='btn'>Excel</button><button type='button' class='btn'>PDF</button></div>";[siteZip,q=>siteMake(q,'xlsx'),q=>siteMake(q,'pdf')].forEach((f,i)=>{d.querySelectorAll('button')[i].onclick=()=>needAuth(()=>f(p))});a.appendChild(d)}}
 }
 
 if(st.t==='list'&&!st.pid&&MYN()){const d=document.createElement('button');d.type='button';d.className='btn who';d.dataset.who='1';d.innerHTML='👤 '+esc(MYN())+' さん '+roleB()+'(名前変更・ログアウト)';a.appendChild(d)}
 if(!ADM()&&st.t==='list'&&!st.pid){const d=document.createElement('button');d.type='button';d.className='alk';d.textContent='管理者ログイン';d.onclick=()=>admLogin();a.appendChild(d)}
};
