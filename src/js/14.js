/* ===== 12/26-R: 確認・取り消し・工程の編集・戻るボタン ===== */
const msgSU=(t,fn)=>afterSave(()=>msgU(t,fn));
function msgU(t,fn){document.querySelectorAll('.msgt').forEach(x=>x.remove());document.querySelectorAll('.msgu').forEach(x=>x.remove());const b=document.createElement('div');b.className='msgb msgu';b.innerHTML='<span></span><button type="button">元に戻す</button>';b.firstChild.textContent=t;b.lastChild.onclick=()=>{b.remove();fn()};document.body.appendChild(b);setTimeout(()=>b.remove(),6000)}
function askOK(ti,h,ok,yes,no){const o=document.createElement('div');o.className='mdl';o.innerHTML='<div class="zc" role="dialog" aria-modal="true"><b style="font-size:17px">'+esc(ti)+'</b><div style="font-size:15px;line-height:1.7;margin:10px 0 16px">'+h+(CLOUD&&MYN()?'<small class="okw">操作する人: '+esc(MYN())+' さん</small>':'')+'</div><div class="a2"><button type="button" class="btn">やめる</button><button type="button" class="btn p">'+esc(ok)+'</button></div></div>';
 const [n,y]=o.querySelectorAll('button');o._x=()=>{o.remove();no&&no()};n.onclick=o._x;y.onclick=()=>{o.remove();yes()};document.body.appendChild(o)}
/* 工程を直す(全員)。開いた時と同じ工程を探してから書き換える */
function openTE(i){
 const p=S.find(x=>x.id===st.pid),t=p&&p.tasks[i];if(!t||document.getElementById('fte'))return;const id=p.id,k=JSON.stringify(t);
 const o=document.createElement('div');o.className='mdl';o._x=()=>o.remove();
 o.innerHTML=`<form id="fte" class="zc"><b style="font-size:16px">✏️ 工程を直す</b><label>色</label><div style="display:flex;gap:6px;flex-wrap:wrap">${TCOL.map(c=>`<button type="button" data-tcs="${c}" aria-label="色" style="width:28px;height:28px;border-radius:50%;border:3px solid ${c===tcol(t.col)?'#222':'#fff'};background:${c};padding:0"></button>`).join('')}</div><input type="hidden" name="col" value="${tcol(t.col)}"><label>工程名</label><input name="n" required maxlength="200" value="${esc(t.n)}"><label>開始</label><div class="dtr"><input type="date" name="s" required value="${esc(t.s)}"></div><div class="dtr"><i>時間</i><input type="time" name="st" value="${esc(t.st)}"></div><label>終了</label><div class="dtr"><input type="date" name="e" required value="${esc(t.e)}"></div><div class="dtr"><i>時間</i><input type="time" name="et" value="${esc(t.et)}"></div><small>時間は空のままで大丈夫です</small><div class="a2"><button type="button" class="btn" data-x="1">やめる</button><button class="btn p">保存</button></div></form>`;
 document.body.appendChild(o);const f=o.firstChild;f.querySelector('[data-x]').onclick=o._x;
 f.onsubmit=e=>{e.preventDefault();e.stopPropagation();const g=x=>String(new FormData(f).get(x)||'').trim(),q=S.find(x=>x.id===id),z=q&&q.tasks.find(x=>JSON.stringify(x)===k)||q&&q.tasks.find(x=>x.n===t.n&&x.s===t.s&&x.e===t.e);
  if(!g('n')||!g('s')||!g('e')){msg('工程名と日付を入れてください');return}
  if(g('e')<g('s')){msg('終了日が開始日より前になっています');return}
  o.remove();if(!z){msg('この工程は、ほかの人が直したか消しました。もう一度開いてください');render();return}
  const z0=Object.assign({},z);Object.assign(z,{n:g('n'),s:g('s'),e:g('e'),st:g('st'),et:g('et'),col:tcol(g('col'))});if(!z.done)scAdd(q,'task',z.n,z0,z);save();render();msgS('工程を直しました')};
}
document.addEventListener('click',e=>{let b;
 if((b=e.target.closest('[data-te]'))&&!roNow()){openTE(+b.dataset.te);return}
 if(b=e.target.closest('[data-vw]')){st.vw=st.vw===b.dataset.vw?'':b.dataset.vw;render();return}
 if((b=e.target.closest('[data-vday]'))&&!b.disabled){st.vday=b.dataset.vday;render()}
});
/* だれでも直せる・消せる物と、管理者だけの物の案内 */
const TB='消した物は「その他」の「ゴミ箱」から戻せます。',DELT={gantt:'この工程表は全員が直せます。まちがえたら、「リスト」の ✏️ で直す、🗑 で消せます。'+TB,photos:'まちがえた写真は 🗑 で消せます。'+TB,docs:'まちがえた資料は 🗑 で消せます。'+TB,extra:'登録した内容は全員が直せます。消した物は「その他」の「ゴミ箱」から戻せます。',rep:'報告は、だれが書いたものでも全員が直せます。まちがえたら、✏️ で直す、🗑 で消せます。'+TB,members:'✏️ で直す、🗑 で消せます。'+TB,groups:TB,visits:'人の名前を押すと、作業内容が開きます。✏️ で直す、🗑 で消せます。'+TB+'入退場の時刻の修正と削除は、管理者だけができます。',info:'案件そのものの削除は、管理者だけができます。'};
/* スマホの「戻る」で、アプリの外ではなく1つ前の画面へ */
const HSID=String(Date.now());let HS=[],HI=0,HIGN=0;
const hView=()=>({t:st.t,pid:st.pid,tab:st.pid?st.tab:''}),hKey=v=>[v.t,v.pid||'',v.pid?(v.tab==='home'?'h':'x'):''].join('|');
function hPut(m){try{history[m]({s:HSID,i:HI},'')}catch(e){}}
function hNav(){const v=hView(),k=hKey(v);
 if(!HS.length){HS=[v];HI=0;hPut('replaceState');return}
 if(hKey(HS[HI])===k){HS[HI]=v;return}
 if(HI>0&&hKey(HS[HI-1])===k){HI--;HS[HI]=v;HS.length=HI+1;HIGN++;try{history.back()}catch(e){HIGN--}return}
 HS.length=HI+1;HS.push(v);HI++;hPut('pushState')}
const topMdl=()=>[...document.querySelectorAll('.mdl,#fvm,#eem,#pkm,#vem,#dcm,#mpv,.cvw,#lad,#lcd')].pop();
const mdlX=m=>{if(m.id==='dcm')PENDEL=null;m._x?m._x():m.id==='lad'?m.querySelector('#lax').click():m.remove()};
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||e.isComposing)return;const m=topMdl();if(m){e.preventDefault();mdlX(m)}});
window.addEventListener('popstate',e=>{
 if(HIGN>0){HIGN--;return}
 const m=topMdl();if(m){mdlX(m);try{history.pushState({s:HSID,i:HI},'')}catch(x){}return}
 const q=e.state;if(!q||q.s!==HSID||!HS[q.i]){if(!q)return;st.pid=null;st.t='list';HS=[hView()];HI=0;hPut('replaceState');render();return}
 HI=q.i;const v=HS[HI];st.t=v.t;st.pid=v.pid;if(v.pid)st.tab=v.tab;st.fo=0;st.fto=0;render();window.scrollTo(0,0)});
const R4=render;render=function(){R4();hNav();
 const a=$('#app');if(a&&CLOUDX&&!ADM()&&st.pid&&st.tab in DELT&&!roNow()){const d=document.createElement('div');d.className='deln';d.textContent=DELT[st.tab];a.appendChild(d)}};
hNav();
