/* ===== 12/26-T: 入力の確かめ・名前変更・ログアウト ===== */
var fErr=function(el,t){if(!el)return;const f=el.closest('form')||document;f.querySelectorAll('.ferr').forEach(x=>x.remove());f.querySelectorAll('.bad').forEach(x=>x.classList.remove('bad'));
 const bx=el.closest('.dtr,.gar,.dr')||el,d=document.createElement('div');d.className='ferr';d.setAttribute('role','alert');d.textContent='⚠ '+t;bx.classList.add('bad');bx.after(d);try{el.focus({preventScroll:true})}catch(e){}bx.scrollIntoView({block:'center'});
 const c=()=>{d.remove();bx.classList.remove('bad')};el.addEventListener('input',c,{once:true});el.addEventListener('change',c,{once:true})};
const FNM={name:'案件名',n:'名前',t:'内容',s:'開始日',e:'終了日',d:'日付',f:'フォルダ名',leader:'担当者',addr:'住所'},fNm=el=>{const f=el.closest('form'),id=f&&f.id;return id==='ft'||id==='fte'?(el.name==='n'?'工程名':FNM[el.name]):id==='fc'?'メッセージ':id==='fg'&&el.name==='name'?'グループ名':id==='etf'?'現場名':id==='fwk'?'作業内容':id==='fr'?'報告の内容':id==='fim'?'手帳の日程':id==='fee'||id==='fev'?({d:'開始日',e:'終了日'})[el.name]:FNM[el.name]||'この欄'};
let IVT=0;document.addEventListener('invalid',e=>{e.preventDefault();if(e.target.closest('#gate,#lcd,#lcg')||Date.now()-IVT<100)return;IVT=Date.now();const el=e.target;setTimeout(()=>fErr(el,el.validity&&el.validity.badInput?'日付が正しくありません':fNm(el)+'を入れてください'),0)},true);
/* 日付と時刻の決まりは、どの画面でも同じ: 勝手に直さず、理由を出して止める */
window.addEventListener('submit',e=>{const f=e.target;if(!f||!f.id||e.defaultPrevented)return;const g=n=>f.querySelector('[name="'+n+'"]'),stop=(el,t)=>{e.preventDefault();e.stopPropagation();fErr(el,t)};
 for(const el of f.querySelectorAll('[required]'))if(!String(el.value).trim())return stop(el,fNm(el)+'を入れてください');
 let same=true;for(const [a,b] of [['s','e'],['start','end'],['d','e']]){const x=g(a),y=g(b);if(!x||!y||x.type!=='date'||y.type!=='date')continue;if(x.value&&y.value&&y.value<x.value)return stop(y,'終了日が開始日より前になっています');same=x.value===y.value}
 for(const [a,b] of [['st','et'],['ts','te']]){const x=g(a),y=g(b);if(!x||!y)continue;if(y.value&&!x.value)return stop(x,'開始時刻も入れてください');if(same&&x.value&&y.value&&y.value<=x.value)return stop(y,'終了時刻が開始時刻より前か同じです。日をまたぐときは、終了日を次の日にしてください')}
},true);
/* 名前変更とログアウト */
function whoBox(){
 const n=MYN(),o=document.createElement('div');o.className='mdl';o._x=()=>o.remove();const inn=CLOUDX&&window.mine&&window.mine().length;
 o.innerHTML='<div class="zc"><b style="font-size:17px">👤 '+esc(n)+' さん</b> '+roleB()+'<div style="font-size:14px;line-height:1.7;margin:10px 0">この名前で、入退場・報告・削除の記録が残ります。</div><div style="display:grid;gap:8px"><button type="button" class="btn p" data-k="n">名前を変える</button><button type="button" class="btn" data-k="o">ログアウト(別の人が使う)</button><button type="button" class="btn" data-k="x">閉じる</button></div>'+(ADM()?'':'<small style="display:block;line-height:1.6;margin-top:10px">どちらも、パスワードと管理者の承認がもう一度必要です。今までの記録の名前は変わりません。</small>')+'</div>';
 document.body.appendChild(o);o.onclick=async e=>{const b=e.target.closest('[data-k]');if(!b)return;const k=b.dataset.k;
  if(k==='x'){o.remove();return}
  if(inn){msg('入場中です。先に退場してください');return}
  if(k==='n'){o.remove();window.showGateX(n,'新しいお名前を入れてください'+(ADM()?'':'。変えたあと、管理者の承認が必要です'));const g=document.getElementById('gate');if(g){const c=document.createElement('button');c.type='button';c.textContent='やめる';c.style.cssText='width:100%;border:0;background:none;padding:14px 0 0;font-size:14px;color:var(--t666666,#666)';c.onclick=()=>g.remove();g.firstChild.appendChild(c)}return}
  if(navigator.onLine===false){msg('電波のよい所でログアウトしてください');return}
  o.remove();askOK('ログアウトしますか?','この端末から名前と登録を消します。もう一度使うときは、登録が必要です。','ログアウト',async()=>{msg('ログアウトしています…',9000);xwDs().forEach(x=>xwDDel(x.id));['wk-ok','wk-name','genba-me','wk-xwd','wk-apply','wk-drf','wk-fds','wk-flt','wk-addd','wk-io','genba-ev','genba-xw'].forEach(x=>{try{localStorage.removeItem(x)}catch(e){}});try{await window.admLogout()}catch(e){location.reload()}})}}
document.addEventListener('click',e=>{if(e.target.closest('[data-who]'))whoBox();if(e.target.closest('[data-rl]'))location.reload()});
