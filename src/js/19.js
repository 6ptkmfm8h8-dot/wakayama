/* ===== 12/27: 開いた所が閉じない・読み直しても同じ画面に戻る ===== */
(function(){
 const OP=new Set(),key=d=>[st.pid||'',st.pid?st.tab:st.t,[...document.querySelectorAll('#app details')].indexOf(d)].join('|');
 document.addEventListener('toggle',e=>{const d=e.target;if(d.tagName!=='DETAILS'||!d.isConnected||!d.closest('#app'))return;if(d.open)OP.add(key(d));else OP.delete(key(d))},true);
 const VK='wk-view',TS=['list','cal','att','add','xw','adm'];let W=null;try{W=JSON.parse(sessionStorage.getItem(VK)||'null')}catch(e){}
 if(!W||typeof W!=='object'||!(W.pid?PTAB.some(t=>t[0]===W.tab)||W.tab==='home':TS.includes(W.t)&&W.t!=='list'))W=null;
 const back=()=>{if(!W)return;if(st.pid||st.t!=='list'){W=null;return}if(ldg())return;
  if(W.pid){const p=S.find(x=>x.id===W.pid);if(p){st.pid=p.id;st.tab='home';hNav();st.tab=W.tab}W=null;return}
  if(W.t==='adm'&&!ADM()||W.t==='xw'&&!canCk())return;st.t=W.t;if(W.t==='att')st.day=ld(new Date());W=null};
 const R6=render;render=function(){back();R6();
  document.querySelectorAll('#app details').forEach(d=>{if(OP.has(key(d)))d.open=true});
  if(!W)try{sessionStorage.setItem(VK,JSON.stringify({t:st.t,pid:st.pid,tab:st.tab}))}catch(e){}};
 render();
})();
