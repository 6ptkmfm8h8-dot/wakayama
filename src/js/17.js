/* ===== 追加工事・材料 =====
   projects/{現場}.ex.{番号} に1件ずつ保存し、変えた項目だけを送る。作業時間は w.{番号} に1人1日ずつ分けて持つので、同時に追記しても消えない。
   rv=内容の版(直す・消す・確認するときに照らす) av=追記の版(事務の確認だけが照らす) */
const xwId=c=>c+Date.now().toString(36)+Math.random().toString(36).slice(2,8),xwNew=()=>xwId('x'),xwT=x=>x.n||x.mt[0].n+(x.mt.length>1?' ほか'+(x.mt.length-1)+'件':''),xwP=pid=>S.find(p=>String(p.id)===String(pid)),xwX=(pid,id)=>(XW[pid]||{})[id],XDEL={__xdel:1};
const xwCm=f=>{const x=/^x:/.test(f.cat||'')&&xwX(f.pid,f.cat.slice(2));return x?x.pc[f.id]||'':''};
if(!CLOUDX){let o=null;try{o=JSON.parse(localStorage.getItem('genba-xw'))}catch(e){}
 if(!o&&S.some(p=>p.id===1)){const t=n=>new Date(Date.now()-n*36e5).toISOString();o={1:{xsample01:{v:2,k:'追加工事',n:'コンセント増設',pl:'2階 リビング',d:D(-1),m:'テレビ台の裏に追加',w:{wsample01:{d:D(-1),n:'見本 太郎',t:90},wsample02:{d:D(-1),n:'見本 花子',t:120},wsample03:{d:D(0),n:'見本 次郎',t:30}},mt:[{n:'VVFケーブル',md:'2.0-3C',q:'12.5',u:'m'},{n:'コンセント',md:'',q:'2',u:'個'}],ws:1,at:t(20),rv:'a'},xsample02:{v:2,k:'追加材料',d:D(-3),mt:[{n:'PF管',md:'16mm',q:'20',u:'m'}],at:t(70),st:1,cb:'事務 見本',ca:t(50),rv:'b'}}}}
 Object.keys(o||{}).forEach(k=>xwSet(k,o[k]));XWC=0}
/* u は変える項目(「w.番号」のように中まで指せる)。関数なら、保存の瞬間の最新の内容を見て決める */
function xwPut(pid,id,u,co){
 const U=x=>typeof u==='function'?u(x):u;
 if(!CLOUDX){const o=XW[pid]=XW[pid]||{};if(u===null)delete o[id];else{const r=JSON.parse(JSON.stringify(o[id]||{})),z=U(o[id]);if(co!=='new'&&!o[id])return pend(Promise.resolve(false));for(const k in z){const q=k.split('.');let t=r;while(q.length>1){const i=q.shift();t=t[i]=t[i]||{}}if(z[k]===XDEL)delete t[q[0]];else t[q[0]]=z[k]}const x=cleanX(r,id);if(x)o[id]=x}try{localStorage.setItem('genba-xw',JSON.stringify(XW))}catch(e){}return pend(Promise.resolve(true))}
 if(!meOK())return pend(Promise.resolve(false));
 const r=fsx().collection('projects').doc(String(pid)),DELF=firebase.firestore.FieldValue.delete,F=z=>{const f={};if(z===null)f['ex.'+id]=DELF();else if(co==='new')f['ex.'+id]=z;else for(const k in z)f['ex.'+id+'.'+k]=z[k]===XDEL?DELF():z[k];return f};
 const er=e=>{syncErr(e);return false},plain=()=>r.update(F(U(xwX(pid,id)))).then(()=>true).catch(er);
 if(co==='new'||navigator.onLine===false)return pend(plain());
 return pend(Promise.race([fsx().runTransaction(async t=>{const d=await t.get(r),x=d.exists&&cleanX((d.data().ex||{})[id],id);if(!x||(co&&Object.keys(co).some(k=>x[k]!==co[k])))throw{code:'conflict'};t.update(r,F(U(x)))}),new Promise((_,j)=>setTimeout(()=>j({code:'unavailable'}),12000))]).then(()=>true).catch(e=>{const c=(e&&e.code||'')+(e&&e.message||'');
  if(/conflict/.test(c)){msg('ほかの人が先に変更していたため、保存していません。最新の内容を確かめてください',6000);return false}
  return/unavailable|deadline|network|offline/.test(c)?plain():er(e)}))}
/* 事務の確認が済んだあとに、社員が中身を変えたら、もう一度確認してもらう */
/* 保存ボタンのすぐ上にも理由を出す(上の欄が画面の外でも気づけるように) */
const xwSay=(f,t)=>{const e=f&&f.querySelector('.xwse');if(e)e.textContent=t?'⚠ '+t:''};
const xwRe=(x,u)=>{if(x&&x.st&&!canCk())Object.assign(u,{st:0,re:1,cb:'',ca:'',db:'',da:''});return u};
function xwPh(pid,cat){if(!/^x:/.test(cat||''))return;const p=xwP(pid),id=cat.slice(2),x=xwX(pid,id);if(!p||!x)return;const h=FL.items.some(f=>f.cat===cat&&!TRF(p).has(f.id))?1:0;if(h!==x.ph)xwPut(pid,id,{ph:h})}
/* ---- 1件の表示 ---- */
const xwWhen=(b,a)=>[b,a?dt(a)+' '+hm(a):''].filter(Boolean).map(esc).join(' '),xwMt=l=>`<div class='xwl'><b>${esc(l.n)}${l.md?`<small>${esc(l.md)}</small>`:''}</b>${l.q?`<em>${esc(l.q)}${esc(l.u)}</em>`:''}</div>`;
/* ---- 集計と絞り込み(現場の中と全現場で共通) ---- */
const XF0=s=>({s:s||'',p:'',a:'',b:'',w:'',k:'',g:''});
const xwWait=x=>!x.st&&x.at?Math.max(0,dGap(ld(x.at),today())):0;
const xwOne=(p,x,all)=>{const k=p.id+'|'+x.id,W=xwWho(x),D=[...new Set(xwRs(x).map(r=>r.d))].filter(d=>d!==x.d),w=canCk()?xwWait(x):0;
 return `<button type='button' class='xo1' data-xo1='${esc(k)}'><span class='n'>${all?`<b>${esc(pnm(p)||'(名前なし)')}</b><span>${esc(xwT(x))}</span>`:`<b>${esc(xwT(x))}</b>`}<span class='g'><i>${esc(x.k)}</i>${x.k!=='追加材料'&&x.mt.length?`<i class='m'>材料あり</i>`:''}${x.ph?`<i class='m'>写真</i>`:''}${W.length?`<i class='m'>${W.length}名</i>`:''}${D.length?`<small>作業日 ${D.slice(0,3).map(md0).join('・')}${D.length>3?' ほか':''}</small>`:''}</span></span><span class='e'><em class='${x.st?'ok':x.re?'re':'ng'}'>${x.st?'確認済み':x.re?'変更あり':'未確認'}</em>${w?`<small>${w}日待ち</small>`:''}</span>${lic('go','sm')}</button>`};
const xwFN=F=>[F.p,F.a||F.b,F.w,F.k].filter(Boolean).length;
function xwBody(A,F,all){
 const B=A.filter(({p,x})=>{const D=[x.d].concat(xwRs(x).map(r=>r.d));return(!F.p||String(p.id)===F.p)&&((!F.a&&!F.b)||D.some(d=>(!F.a||d>=F.a)&&(!F.b||d<=F.b)))&&(!F.w||xwWho(x).includes(F.w))&&(!F.k||x.k===F.k||(F.k==='追加材料'&&x.mt.length>0))}),L=B.filter(o=>F.s===''||String(o.x.st)===F.s);
 const c0=B.filter(o=>!o.x.st).length,cr=B.filter(o=>!o.x.st&&o.x.re).length,nf=xwFN(F),mx=st.xm||50;
 /* 確認のあとに変わったものは、日付より先に一番上へまとめる */
 const re=L.filter(o=>!o.x.st&&o.x.re),V=re.concat(L.filter(o=>o.x.st||!o.x.re)).slice(0,mx),G=[];V.forEach((o,i)=>{const r=i<re.length,k=r?'re':o.x.d,g=G[G.length-1];if(!g||g.k!==k)G.push({k:k,L:[o]});else g.L.push(o)});
 const dl=d=>{if(!dx(d))return '日付なし';const z=new Date(d+'T00:00:00');return (z.getFullYear()!==new Date().getFullYear()?z.getFullYear()+'年':'')+(z.getMonth()+1)+'月'+z.getDate()+'日('+WK[z.getDay()]+')'+(d===today()?' 今日':'')};
 return `<div class='xs3'><button type='button' data-xfs=''><small>登録</small><b>${B.length}<i>件</i></b></button><button type='button' data-xfs='0' class='${c0?'ng':''}'><small>未確認</small><b>${c0}<i>件</i></b></button><button type='button' data-xfs='0' class='${cr?'re':''}'><small>確認後に変更</small><b>${cr}<i>件</i></b></button></div>
<div class='xft'><div>${[['','すべて']].concat(XS.map((t,i)=>[String(i),t])).map(t=>`<button type='button' data-xfs='${t[0]}' class='${F.s===t[0]?'on':''}' aria-pressed='${F.s===t[0]}'>${t[1]}</button>`).join('')}</div><button type='button' class='f ${nf?'on':''}' data-xff='1' aria-label='絞り込み${nf?'('+nf+'つ使用中)':''}'>${lic('filter')}${nf?`<u>${nf}</u>`:''}</button></div>
${nf?`<div class='cvl'><span>絞り込み中(${B.length}件)</span><button type='button' data-xfc='1'>解除</button></div>`:''}
${G.map(g=>`<h3 class='xgd ${g.k==='re'?'re':''}'>${g.k==='re'?lic('alert')+'確認のあとに変更あり':dl(g.k)}</h3><div class='xgl'>${g.L.map(o=>(g.k==='re'?'':'')+xwOne(o.p,o.x,all)).join('')}</div>`).join('')||`<div class='xem'>${lic('inbox')}<b>${A.length?(F.s==='0'&&!nf?'確認待ちはありません':'当てはまる登録はありません'):'登録された追加工事・材料はありません'}</b></div>`}${L.length>mx?`<button type='button' class='cvo' data-xmr='1'>続きを見る(あと${L.length-mx}件)</button>`:''}`}
/* 絞り込み */
function xwFSheet(){const all=!st.pid,F=xwFs();const A=[];(all?S.filter(p=>p.id!=='etc0'):S.filter(p=>p.id===st.pid)).forEach(p=>xwL(p).forEach(x=>A.push({p,x})));
 const ps=[...new Map(A.map(o=>[String(o.p.id),o.p])).values()].map(p=>[p,xwN(p)]).sort((a,b)=>b[1]-a[1]),ws=[...new Set(A.flatMap(o=>xwWho(o.x)))].sort((a,b)=>a.localeCompare(b,'ja')),op=(v,t,c)=>`<option value='${esc(v)}' ${c===v?'selected':''}>${esc(t)}</option>`;
 const o=sheet('xfs1','絞り込み',`<div class='xfb'>${all?`<label>案件<select data-g1='p'>${op('','すべての案件',F.p)}${ps.map(([p,n])=>op(String(p.id),pnm(p)+(n?'(未確認 '+n+'件)':''),F.p)).join('')}</select></label>`:''}<label>種類<select data-g1='k'>${op('','すべて',F.k)}${XK.map(k=>op(k,k==='追加材料'?'追加材料(材料入りの工事も)':k,F.k)).join('')}</select></label><label>作業担当者<select data-g1='w'>${op('','全員',F.w)}${ws.map(w=>op(w,w,F.w)).join('')}</select></label><div class='fp2'><label>日付(から)<input type='date' data-g1='a' value='${esc(F.a)}'></label><label>日付(まで)<input type='date' data-g1='b' value='${esc(F.b)}'></label></div><div class='evf'><button type='button' class='btn' data-sh='x'>すべて解除</button><button type='button' class='btn p' data-sh='ok'>この内容で見る</button></div></div>`,(k,o)=>{const G=xwFs();if(k==='x')Object.assign(G,XF0(G.s));else o.querySelectorAll('[data-g1]').forEach(i=>{G[i.dataset.g1]=i.value});o.remove();st.xm=0;render()});return o}
const xwHelp=()=>sheet('xhp','確認の流れ',`<div class='xhb'><p><b>1. 登録する</b>現場で追加工事や材料が出たら登録します。はじめは「未確認」です。</p><p><b>2. 確認する</b>事務員か管理者が内容を見て「確認済み」にします。</p><p><b>3. 変更があったとき</b>確認済みのあとに社員が直すと「変更あり」になり、一番上に出ます。もう一度確認してください。</p></div>`,()=>{});
/* 1件の詳細。確認・編集・追記・削除はここから */
function xwDet(pid,id){
 const o=sheet('xdt','追加工事・材料の詳細',"<div class='evb xdb'></div>",()=>{});if(!o)return;const B=o.querySelector('.xdb'),end=()=>{window.XWDP=null;window.XWDV=null};window.XWDP=pid;
 const draw=()=>{if(!o.isConnected){end();return}const p=xwP(pid),x=xwX(pid,id);if(!p||!x||x.del){o.remove();end();return}if(FL.pid!==String(pid))watchFiles(p.id);
  const k=p.id+'|'+x.id,ro=isArc(p)&&!ADM(),ph=FL.pid===String(pid)?FL.items.filter(f=>f.cat==='x:'+x.id&&!TRF(p).has(f.id)):[],R=xwRs(x),W=xwWho(x),ds=[...new Set(R.map(r=>r.d))],li=(i,t,h)=>`<div class='evl'>${lic(i)}<div><small>${t}</small>${h}</div></div>`,y=B.parentNode.scrollTop;
  B.innerHTML=`<div class='xdh'><div><small>${esc(x.k)}</small><b>${esc(xwT(x))}</b></div><em class='${x.st?'ok':x.re?'re':'ng'}'>${x.st?'確認済み':x.re?'変更あり':'未確認'}</em></div>${x.re&&!x.st?`<div class='xdn'>${lic('alert','sm')}確認のあとに変更がありました</div>`:''}
${li('home','案件',`<b>${esc(pnm(p)||'(名前なし)')}</b>${st.pid===p.id?'':`<button type='button' class='evg' data-a='go'>案件を開く${lic('go','sm')}</button>`}`)}
${x.pl?li('gps','施工場所',`<b>${esc(x.pl)}</b>`):''}${R.length?'':li('cal','日付',`<b>${esc(sld(x.d))}</b>`)}
${R.length?li('members','作業日・作業時間(作業人数 '+W.length+'名)',ds.map(d=>`<div class='xdw'><b>${esc(sld(d))}</b>${R.filter(r=>r.d===d).map(r=>`<span>${esc(r.n)}<i>${r.t?fmtT(r.t):'時間未入力'}</i></span>`).join('')}</div>`).join('')):''}
${x.mt.length?li('pack','追加材料',x.mt.map(l=>`<div class='xdm'><span><b>${esc(l.n)}</b>${l.md?`<small>${esc(l.md)}</small>`:''}</span><i>${l.q?esc(l.q)+' '+esc(l.u):''}</i></div>`).join('')):''}
${x.m?li('memo','作業内容',`<b class='nl'>${esc(x.m)}</b>`):''}
${ph.length||x.ph?li('photos','写真',ph.length?`<div class='xdp'>${ph.map(f=>`<figure><img data-fv='${esc(f.id)}' src='${esc(f.th)}' alt='写真を大きく見る'>${x.pc[f.id]?`<figcaption>${esc(x.pc[f.id])}</figcaption>`:''}</figure>`).join('')}</div>`:`<b class='no'>${FL.rdy?'写真はありません':'読み込んでいます…'}</b>`):''}
${x.ca?`<div class='evy'>確認: ${xwWhen(x.cb,x.ca)}</div>`:canCk()?'':"<div class='evy'>事務員か管理者の確認待ちです</div>"}
${ro?'':`<div class='xda ${x.k==='追加材料'?'c2':''}'>${x.k==='追加材料'?'':`<button type='button' class='btn' data-a='log'>${lic('plus')}作業を追記</button>`}<button type='button' class='btn' data-a='ed'>${lic('pen')}直す</button><button type='button' class='btn del' data-a='del'>${lic('trash')}削除</button></div>`}
${canCk()?`<div class='evf'>${x.st?`<button type='button' class='btn' data-a='un'>未確認に戻す</button>`:`<button type='button' class='btn p' data-a='ok'>${lic('ok')}確認済みにする</button>`}</div>`:''}`;B.parentNode.scrollTop=y};
 o.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,p=xwP(pid),x=xwX(pid,id);if(!p||!x)return;
  if(a==='go'){o.remove();end();st.pid=p.id;st.tab='extra';st.more=0;st.vday='';st.fto=0;st.xgp=null;render();window.scrollTo(0,0)}
  else if(a==='ok')xwState(pid,id,1);else if(a==='un')xwState(pid,id,0);else if(a==='log')xwLog(pid,id);else if(a==='del')xwDel(pid,id);else if(a==='ed'){if(xwDs().some(d=>d.id===id))xwOpenD(id);else xwForm(pid,x)}});
 window.XWDV=draw;draw()}
const xwDrs=D=>D.map(d=>{const p=xwP(d.pid);return `<div class='xdr'>${lic('memo')}<button type='button' data-dr='${esc(d.id)}'><b>下書き: ${esc((d.M.n||(d.M.mt.find(l=>l.n)||{}).n||'名前なし').slice(0,30))}</b><small>${st.pid?'':esc(p?pnm(p):'案件は未選択')+'・'}${dt(d.t)} ${hm(d.t)}・${d.new?'新しい登録':'直している途中'}</small></button><button type='button' class='x' data-dx='${esc(d.id)}' aria-label='下書きを消す'>${lic('x')}</button></div>`}).join('');
function extraUI(p){if(st.xgp!==p.id){st.xgp=p.id;st.xg=XF0();st.xm=0;st.xo=0}
 return `<div class='xpg'>${roNow()?'':xwDrs(xwDs().filter(d=>String(d.pid)===String(p.id)))+`<button type='button' class='btn p xnw' data-xn='1'>${lic('plus')}追加工事・材料を登録</button>`}<div id='xmsg' class='dmsg' style='min-height:0'></div>${xwBody(xwL(p).map(x=>({p:p,x:x})),st.xg,0)}</div>`}
function xwView(h,a){
 if(!canCk()&&!ldg()){st.t='list';render();return}
 h.innerHTML=hdT('追加工事・材料')+`<button type='button' data-dropen='all' aria-label='全現場の日報を見る'>${lic('book')}</button><button type='button' data-xhp='1' aria-label='確認の流れ'>${lic('help')}</button>`;if(ldg()){a.innerHTML=ldHTML('追加工事・材料');return}
 const A=[];S.forEach(p=>{if(p.id!=='etc0')xwL(p).forEach(x=>A.push({p:p,x:x}))});A.sort((m,n)=>m.x.d<n.x.d?1:m.x.d>n.x.d?-1:m.x.at<n.x.at?1:-1);
 a.innerHTML=`<div class='xpg fb'>${xwDrs(xwDs())}${xwBody(A,st.xf=st.xf||XF0('0'),1)}</div><button type='button' class='xfa' data-xn='1' aria-label='追加工事・材料を登録'>${lic('plus')}</button>`}
document.addEventListener('click',e=>{const t=q=>e.target.closest(q);let b;if(b=t('[data-xo1]')){const i=b.dataset.xo1.indexOf('|');xwDet(b.dataset.xo1.slice(0,i),b.dataset.xo1.slice(i+1))}else if(t('[data-xff]'))xwFSheet();else if(t('[data-xhp]'))xwHelp()});
/* ---- 下書き: この端末だけに残す。写真も一緒に残す ---- */
const xwDs=()=>{try{const a=JSON.parse(localStorage.getItem('wk-xwd')||'[]');return Array.isArray(a)?a.filter(d=>d&&d.id&&d.M&&Array.isArray(d.M.mt)&&Array.isArray(d.M.w)):[]}catch(e){return[]}};
const xwDSave=(d,files)=>{let ok=true;try{localStorage.setItem('wk-xwd',JSON.stringify(xwDs().filter(x=>x.id!==d.id).concat(d).slice(-20)))}catch(e){ok=false}if(files)lreq('readwrite',os=>files.length?os.put({id:'xwd:'+d.id,pid:'__draft',fs:files}):os.delete('xwd:'+d.id)).catch(()=>{});return ok};
const xwDDel=id=>{try{localStorage.setItem('wk-xwd',JSON.stringify(xwDs().filter(x=>x.id!==id)))}catch(e){}lreq('readwrite',os=>os.delete('xwd:'+id)).catch(()=>{})};
/* ---- 作業担当者・作業時間の欄(登録と追記で共通) ---- */
const XQ=[[15,'15分'],[30,'30分'],[60,'1時間'],[120,'2時間'],[240,'4時間'],[480,'8時間']];
const xwPpl=()=>{const m=me0();return people().sort((a,b)=>(b===m)-(a===m)||a.localeCompare(b,'ja'))};
const xwDay=d=>({d:d,r:[]}),xwT0=t=>({h:t?String(Math.floor(t/60)||''):'',m:t?String(t%60||''):''});
const xwIn=(b,i,r)=>`<div class='xwtm' data-tm='${b}|${i}'><input inputmode='numeric' maxlength='2' data-h aria-label='時間' value='${esc(r.h)}'><span>時間</span><input inputmode='numeric' maxlength='3' data-m aria-label='分' value='${esc(r.m)}'><span>分</span></div><div class='xwq2'>${XQ.map(q=>`<button type='button' data-q='${b}|${i}|${q[0]}'>${q[1]}</button>`).join('')}</div>`;
/* 時間は、ふつうは全員分をまとめて1回だけ入れる。人ごとに違うときだけ分ける */
const xwA0=b=>{const s=b.r.every(r=>xwMn(r)===xwMn(b.r[0]));if(b.ind===undefined||(!b.ind&&!s))b.ind=b.r.length>1&&!s?1:0;if(b.r.length<2)b.ind=0;if(!b.all)b.all=b.r.length&&s?{h:b.r[0].h,m:b.r[0].m}:{h:'',m:''};return b};
const xwDays=(W,one,d0)=>{const P=xwPpl();return W.map((b,i)=>{xwA0(b);const hd=i===0&&d0!==undefined&&b.d===d0;return `<div class='xwdy ${i?'nx':''}'>${hd?'':`<div class='xwdh'><label>作業日<input type='date' data-wd='${i}' value='${esc(b.d)}'></label>${W.length>1&&i?`<button type='button' class='btn' data-wx='${i}'>この日を消す</button>`:''}</div>`}<label>作業担当者<em class='tg'>作業人数 ${b.r.length}名</em></label><div class='fas'>${[...new Set(P.concat(b.r.map(r=>r.n)))].map(n=>`<button type='button' data-wp='${i}|${esc(n)}' class='${b.r.some(r=>r.n===n)?'on':''}'>${esc(n)}</button>`).join('')||'<small>まだ登録された人がいません</small>'}</div><label>作業時間${b.r.length>1&&!b.ind?'(全員同じ)':''}</label>${b.ind?b.r.map((r,j)=>`<div class='xwpr'><b>${esc(r.n)}</b>${xwIn(i,j,r)}</div>`).join(''):xwIn(i,'all',b.all)}${b.r.length>1?`<button type='button' class='xln' data-wi='${i}'>${b.ind?'全員同じ時間にする':'人ごとに時間を変える'}</button>`:''}</div>`}).join('')+(one?'':`<button type='button' class='xln' data-wa='1'>${lic('plus','sm')}別の日の作業を追加</button>`)};
const xwNum=v=>String(v==null?'':v).normalize('NFKC').trim(),xwMn=r=>{const h=xwNum(r.h),m=xwNum(r.m);if(!/^\d*$/.test(h)||!/^\d*$/.test(m))return -1;return(+h||0)*60+(+m||0)};
/* 入力欄の動き。W を直接書き換え、作り直しが要る時だけ draw を呼ぶ */
function xwWire(f,W,draw,dirty){
 const tot=()=>{const e=f.querySelector('.xwtot');if(!e)return;const R=W.flatMap(b=>b.r);e.innerHTML='作業人数 <b>'+new Set(R.map(r=>r.n)).size+'人</b>'};
 const row=(b,i)=>i==='all'?(W[b].all=W[b].all||{h:'',m:''}):W[b].r[i];
 const all=b=>{W[b].r.forEach((r,j)=>{r.h=W[b].all.h;r.m=W[b].all.m;const t=f.querySelector(`[data-tm="${b}|${j}"]`);if(t){t.querySelector('[data-h]').value=r.h;t.querySelector('[data-m]').value=r.m}})};
 f.addEventListener('input',e=>{const t=e.target,z=t.closest('[data-tm]');if(z){const [b,i]=z.dataset.tm.split('|'),r=row(b,i);r.h=z.querySelector('[data-h]').value;r.m=z.querySelector('[data-m]').value;if(i==='all')all(b);tot();dirty()}else if(t.dataset.wd!==undefined){W[t.dataset.wd].d=t.value;dirty()}});
 f.addEventListener('click',e=>{let b;const t=q=>e.target.closest(q);
  if(b=t('[data-q]')){const [d,i,m]=b.dataset.q.split('|'),r=row(d,i);Object.assign(r,xwT0(+m));if(i==='all')all(d);const z=f.querySelector(`[data-tm="${d}|${i}"]`);z.querySelector('[data-h]').value=r.h;z.querySelector('[data-m]').value=r.m;tot();dirty()}
  else if(b=t('[data-wp]')){const i=b.dataset.wp.indexOf('|'),B=W[+b.dataset.wp.slice(0,i)],n=b.dataset.wp.slice(i+1),j=B.r.findIndex(r=>r.n===n);const go=()=>{if(j>=0)B.r.splice(j,1);else B.r.push({i:xwId('w'),n:n,h:!B.ind&&B.all?B.all.h:'',m:!B.ind&&B.all?B.all.m:''});draw();tot();dirty()};if(j>=0&&xwMn(B.r[j])>0)askOK('担当から外しますか?','<b>'+esc(n)+'</b> さんの '+fmtT(xwMn(B.r[j]))+' も消えます。','外す',go);else go()}
  else if(b=t('[data-wi]')){const B=W[+b.dataset.wi];if(B.ind){B.ind=0;B.all={h:B.r[0].h,m:B.r[0].m};B.r.forEach(r=>{r.h=B.all.h;r.m=B.all.m})}else B.ind=2;draw();tot();dirty()}
  else if(t('[data-wa]')){W.push(xwDay(today()));draw();tot();dirty()}
  else if(b=t('[data-wx]')){const i=+b.dataset.wx,go=()=>{W.splice(i,1);draw();tot();dirty()};if(W[i].r.length)askOK('この日の作業を消しますか?',esc(sld(W[i].d))+' の '+W[i].r.length+'人分が消えます。','消す',go);else go()}});
 return tot}
/* 入力の確かめ。だめなら場所を示して null を返す */
function xwChk(f,W){const seen=new Set(),out=[];for(let b=0;b<W.length;b++){if(!W[b].r.length){const a=W[b].all;if(a&&(xwNum(a.h)||xwNum(a.m))){fErr(f.querySelector(`[data-wp^="${b}|"]`),'作業担当者を選んでください(作業時間が入っています)');return null}continue}if(!dx(W[b].d)){fErr(f.querySelector(`[data-wd="${b}"]`),'作業日を入れてください');return null}
  for(let j=0;j<W[b].r.length;j++){const r=W[b].r[j],t=xwMn(r),el=f.querySelector(`[data-tm="${b}|${j}"] input`)||f.querySelector(`[data-tm="${b}|all"] input`);if(t<0){fErr(el,r.n+'さんの時間は数字で入れてください');return null}if(t>1440){fErr(el,r.n+'さんの時間が24時間を超えています');return null}
   const k=W[b].d+'|'+r.n;if(seen.has(k)){fErr(f.querySelector(`[data-wd="${b}"]`),r.n+'さんが、同じ日に2回入っています。1つにまとめてください');return null}seen.add(k);out.push({i:r.i,d:W[b].d,n:r.n,t:t})}}return out}
/* ---- 登録・編集の画面 ---- */
const xwM=x=>{const W=[];if(x)xwRs(x).forEach(r=>{let b=W.find(z=>z.d===r.d);if(!b)W.push(b=xwDay(r.d));const o=b.r.find(z=>z.n===r.n);if(o)Object.assign(o,xwT0(xwMn(o)+r.t));else b.r.push(Object.assign({i:r.i,n:r.n},xwT0(r.t)))});const d=x?x.d||today():today();
 return x?{k:x.k,n:x.n,pl:x.pl,d:d,m:x.m,w:W.length?W:[xwDay(d)],mt:x.mt.length?x.mt.map(l=>Object.assign({},l)):[{n:'',md:'',q:'',u:''}],pc:Object.assign({},x.pc),ws:x.ws}:{k:XK[0],n:'',pl:'',d:d,m:'',w:[xwDay(d)],mt:[{n:'',md:'',q:'',u:''}],pc:{},ws:0,o:{}}};
function xwForm(pid,x,dr,files0){
 if(document.getElementById('fxw'))return;if(!xwP(pid)&&(pid||(!dr&&x))&&!(dr&&dr.new)){msg('この現場が見つかりません。入力した内容は下書きに残っています',6000);return}const isN=dr?dr.new:!x,id=dr?dr.id:x?x.id:xwNew(),rv=dr?dr.rv:x?x.rv:'';let M=dr?JSON.parse(JSON.stringify(dr.M)):xwM(x),files=files0||[],urls=[],busy=0,ch=!!dr;M.o=M.o||{};
 const o=document.createElement('div');o.className='mdl xwd';const mn=[...new Set(Object.values(XW).flatMap(q=>Object.values(q)).flatMap(y=>y.mt.map(l=>l.n)))].slice(0,200);
 const sec=(c,ic,t,h)=>`<section class='xs' data-sc='${c}'><h4>${lic(ic)}${t}</h4>${h}</section>`,PL=isN?S.filter(z=>z.id!=='etc0'&&(!isArc(z)||String(z.id)===String(pid))).sort((a,b)=>inToday(b)-inToday(a)):[];if(pid&&!xwP(pid))pid='';
 o.innerHTML=`<form id='fxw' class='zc' novalidate><div class='fhd'><b style='font-size:16px'>${isN?'追加工事・材料を登録':'追加工事・材料を直す'}</b><button type='button' class='chip' data-x='1'>閉じる</button></div>${dr&&dr.note?`<div class='lnote' role='alert' style='margin:0;overflow-wrap:anywhere'>⚠ ${esc(dr.note)}</div>`:''}
<div class='xcol'><div>${sec('b','home','基本情報',`<label>対象案件<em class='rq1'>必須</em></label>${isN?`<select data-pj='1'><option value=''>案件を選んでください</option>${PL.map(z=>`<option value='${esc(z.id)}' ${String(z.id)===String(pid)?'selected':''}>${esc(pnm(z))}${inToday(z)?'(本日)':''}</option>`).join('')}</select>`:`<div class='xpj'>${esc(pnm(xwP(pid)))}</div>`}<label>種類</label><div class='xwk'>${XK.map(k=>`<button type='button' data-k='${k}'>${k}</button>`).join('')}</div><div data-nm><label></label><input data-f='n' maxlength='120' autocomplete='off' value='${esc(M.n)}'></div><label>作業内容<em>任意</em></label><textarea data-f='m' rows='3' maxlength='2000' placeholder='例: 1階にコンセントを2ヶ所追加'>${esc(M.m)}</textarea><label>施工場所<em>任意</em></label><input data-f='pl' maxlength='100' autocomplete='off' placeholder='例: 2階 寝室' value='${esc(M.pl)}'>`)}
${sec('w','wrench','作業情報',`<label data-dl>作業日</label><input type='date' data-f='d' value='${esc(M.d)}'><button type='button' class='xln' data-op='w'>${lic('plus','sm')}担当者・時間も入れる</button><div data-w></div>`)}</div>
<div>${sec('m','pack','追加材料',`<label class='xsw' data-ms><span>材料を登録する</span><input type='checkbox' role='switch' data-mo='1'><i></i></label><div data-mw><div data-mt></div><button type='button' class='btn xad' data-ma='1'>${lic('plus')}材料を追加</button></div><datalist id='xwmn'>${mn.map(n=>`<option value='${esc(n)}'>`).join('')}</datalist>`)}
${sec('p','photos','写真・資料<em>任意</em>',`<div class='a2'><label class='btn xwpb'>${lic('photos')}撮影する<input type='file' accept='image/*' capture='environment' hidden></label><label class='btn xwpb'>${lic('image')}写真を選ぶ<input type='file' accept='image/*' multiple hidden></label></div><div data-ph></div>`)}</div></div>
<div class='xsv'><div class='xwse' role='alert'></div><div class='xwsv'><button type='button' class='btn' data-dv='1'>下書き保存</button><button class='btn p'>${isN?'登録する':'保存する'}</button></div></div></form>`;
 document.body.appendChild(o);const f=o.firstChild,q=s=>f.querySelector(s);let dt0=0;
 const draft=()=>({id:id,pid:pid,new:isN,rv:rv,t:new Date().toISOString(),M:M}),dirty=()=>{ch=true;clearTimeout(dt0);dt0=setTimeout(()=>{if(o.isConnected&&!busy)xwDSave(draft())},600)};
 const vis=()=>{const c=XSEC[M.k],on=k=>c[k]===1||(c[k]===2&&!!M.o[k]);q('[data-w]').hidden=!on('w');q('[data-op=w]').hidden=c.w!==2||on('w');q('[data-dl]').textContent=c.w===0?'日付':'作業日';q('[data-ms]').hidden=c.m===1;q('[data-mo]').checked=on('m');q('[data-mw]').hidden=!on('m');const nm=q('[data-nm]');nm.hidden=M.k==='追加材料';nm.firstChild.innerHTML=(M.k==='追加作業'?'作業名':M.k==='その他'?'名前':'追加工事名')+"<em class='rq1'>必須</em>";nm.lastChild.placeholder=M.k==='追加作業'?'例: 天井開口の補修':M.k==='その他'?'例: 鍵の受け取り':'例: コンセント増設';f.querySelectorAll('[data-k]').forEach(b=>{const y=b.dataset.k===M.k;b.classList.toggle('on',y);b.setAttribute('aria-pressed',y)})};
 const hasW=()=>M.w.some(b=>b.r.length),hasM=()=>M.mt.some(l=>l.n);if(hasW()&&XSEC[M.k].w===2)M.o.w=1;if(hasM()&&XSEC[M.k].m===2)M.o.m=1;
 const dW=()=>{q('[data-w]').innerHTML=xwDays(M.w,0,M.d)},dM=()=>{q('[data-mt]').innerHTML=M.mt.map((l,i)=>{const fr=l.u&&!XU.includes(l.u)||l.fr;return `<div class='xwmr' data-mi='${i}'><div class='xwmh'><input data-g='n' maxlength='100' list='xwmn' autocomplete='off' aria-label='材料名' placeholder='材料名(例: VVF 2.0-2C)' value='${esc(l.n)}'><button type='button' data-mx='${i}' aria-label='この材料を消す'>${lic('x')}</button></div><div class='xwm3'><input data-g='q' inputmode='decimal' maxlength='12' aria-label='数量' placeholder='数量' value='${esc(l.q)}'>${fr?`<input data-g='u' maxlength='12' aria-label='単位' placeholder='単位' value='${esc(l.u)}'>`:`<select data-g='u' aria-label='単位'><option value=''>単位</option>${XU.map(u=>`<option ${u===l.u?'selected':''}>${u}</option>`).join('')}<option value='*'>ほか(自由に入力)</option></select>`}<input data-g='md' maxlength='60' autocomplete='off' aria-label='型番・規格' placeholder='型番(任意)' value='${esc(l.md)}'></div></div>`}).join('')};
 const old=()=>isN?[]:FL.items.filter(z=>z.cat==='x:'+id&&!TRF(xwP(pid)).has(z.id)),free=()=>{urls.forEach(u=>URL.revokeObjectURL(u));urls=[]},dP=()=>{free();urls=files.map(z=>URL.createObjectURL(z.f));q('[data-ph]').innerHTML=old().map(z=>[z.id,z.th,'data-po']).concat(files.map((z,i)=>[z.id,urls[i],'data-pn'])).map(z=>`<div class='xwph'><img src='${esc(z[1])}' alt=''><input data-pc='${esc(z[0])}' maxlength='200' aria-label='写真のコメント' placeholder='写真のコメント(任意)' value='${esc(M.pc[z[0]]||'')}'><button type='button' class='btn' ${z[2]}='${esc(z[0])}' aria-label='写真を外す'>${lic('x')}</button></div>`).join('')};
 dW();dM();dP();vis();const tot=xwWire(f,M.w,dW,dirty);tot();
 const shut=()=>{clearTimeout(dt0);free();o.remove()},keep=()=>{const ok=xwDSave(draft(),files);shut();render();msg(ok?'下書きに残しました。この端末で続きを入力できます':'端末の空きが足りず、下書きを残せませんでした',4000)};
 o._x=()=>{try{if(ch&&!busy)keep();else shut()}catch(e){console.error(e);o.remove()}};
 f.querySelectorAll('[type=file]').forEach(i=>{i.onchange=e=>{const L=[...e.target.files];e.target.value='';if(!L.length)return;files=files.concat(L.map(z=>({id:Date.now()+'_'+Math.random().toString(36).slice(2,8),f:z})));ch=true;dP();xwDSave(draft(),files)}});
 f.addEventListener('change',e=>{const t=e.target;if(t.dataset.pj){pid=t.value;dirty()}else if(t.dataset.mo){M.o.m=t.checked?1:0;vis();dirty();if(t.checked){const n=q('[data-g=n]');if(n&&!n.value)n.focus()}}});
 f.addEventListener('input',e=>{const t=e.target;if(t.dataset.f){const od=M.d;M[t.dataset.f]=t.value;/* 1日目の作業日は、上の作業日とそろえる */if(t.dataset.f==='d'&&M.w[0].d===od){M.w[0].d=t.value;dW();tot()}dirty()}
  else if(t.dataset.g){const l=M.mt[+t.closest('[data-mi]').dataset.mi];if(t.dataset.g==='u'&&t.value==='*'){l.u='';l.fr=1;dM();q(`[data-mi="${M.mt.indexOf(l)}"] [data-g=u]`).focus()}else l[t.dataset.g]=t.value;dirty()}
  else if(t.dataset.pc){M.pc[t.dataset.pc]=t.value;dirty()}});
 f.addEventListener('click',e=>{const t=s=>e.target.closest(s);let b;
  if(t('[data-wp],[data-q]'))xwSay(f,'');
  if(t('[data-x]'))o._x();else if(t('[data-dv]')){ch=true;keep()}
  else if(b=t('[data-k]')){M.k=b.dataset.k;f.querySelectorAll('.ferr').forEach(z=>z.remove());f.querySelectorAll('.bad').forEach(z=>z.classList.remove('bad'));xwSay(f,'');vis();dirty()}
  else if(b=t('[data-op]')){M.o[b.dataset.op]=1;vis()}
  else if(t('[data-ma]')){if(M.mt.length>=50){msg('材料は50件までです');return}M.mt.push({n:'',md:'',q:'',u:''});dM();q(`[data-mi="${M.mt.length-1}"] [data-g=n]`).focus();dirty()}
  else if(b=t('[data-mx]')){const i=+b.dataset.mx;if(M.mt.length>1)M.mt.splice(i,1);else M.mt[0]={n:'',md:'',q:'',u:''};dM();dirty()}
  else if(b=t('[data-pn]')){files=files.filter(z=>z.id!==b.dataset.pn);delete M.pc[b.dataset.pn];dP();xwDSave(draft(),files)}
  else if(b=t('[data-po]')){const z=old().find(y=>y.id===b.dataset.po);if(z)askDelT('写真',()=>{const g=xwP(pid);g.tr=g.tr||[];g.tr.push(cleanT(Object.assign({id:xwNew(),k:'file',v:{id:z.id,name:z.name||'',kind:'photo',cat:z.cat}},txW())));save();xwPh(pid,z.cat);render();dP();msgS('写真をゴミ箱に入れました')})}});
 f.onsubmit=e=>{e.preventDefault();e.stopPropagation();if(busy)return;xwSay(f,'');const c=XSEC[M.k],useW=c.w===1||(c.w===2&&M.o.w),useM=c.m===1||(c.m===2&&M.o.m),mt=[];
  if(!xwP(pid)){fErr(q('[data-pj]'),'対象の案件を選んでください');return}
  if(!dx(M.d)){fErr(q('[data-f=d]'),'作業日を入れてください');return}
  if(M.k!=='追加材料'&&!M.n.trim()){fErr(q('[data-f=n]'),q('[data-nm]').firstChild.firstChild.data+'を入れてください');return}
  const R=useW?xwChk(f,M.w):[];if(!R)return;
  if(useM)for(let i=0;i<M.mt.length;i++){const l=M.mt[i],g=z=>q(`[data-mi="${i}"] [data-g=${z}]`),n=l.n.trim(),qt=xwNum(l.q).replace(/,/g,'');if(!n){if(qt||l.md.trim()||l.u.trim()){fErr(g('n'),'材料名を入れてください');return}continue}if(qt&&!/^\d{1,8}(\.\d{1,3})?$/.test(qt)){fErr(g('q'),/^[-−ー]/.test(qt)?'数量は0より大きい数を入れてください':/^\d+(\.\d+)?$/.test(qt)?'数量は、整数8けた・小数3けたまでで入れてください':'数量は数字で入れてください(小数点も使えます)');return}if(qt&&!(+qt>0)){fErr(g('q'),'数量は0より大きい数を入れてください');return}if(qt&&!l.u.trim()){fErr(g('u'),'「'+n+'」の単位を選んでください');return}if(!qt&&l.u.trim()){fErr(g('q'),'「'+n+'」の数量を入れてください');return}mt.push({n:n,md:l.md.trim(),q:qt,u:l.u.trim()})}
  if(M.k==='追加材料'&&!mt.length){fErr(q('[data-g=n]'),'材料名を1つ入れてください');return}
  if(CLOUDX&&!me0()){xwDSave(draft(),files);xwSay(f,'名前が登録されていないため、保存できません。内容は下書きに残しました');noName();return}
  if(!meOK()){xwDSave(draft(),files);return}
  const lose=[!useW&&hasW()?'作業担当者・作業時間':'',!useM&&hasM()?'使用材料':''].filter(Boolean);
  if(lose.length){askOK('このまま保存しますか?','「'+esc(M.k)+'」では、入れてある<b>'+lose.join('と')+'</b>は保存されません。','保存する',()=>go(R,mt));return}go(R,mt)};
 async function go(R,mt){busy=1;try{await go0(R,mt)}catch(e){/* 途中で止まっても、入力画面が固まらないようにする */console.error(e);busy=0;if(o.isConnected){try{xwDSave(draft(),files)}catch(x){}xwSay(f,'保存できませんでした。'+errWhy(e)[0]+'。内容は下書きに残しました')}else syncErr(e)}}
 async function go0(R,mt){clearTimeout(dt0);const now=new Date().toISOString(),dr2=draft(),pc={},ids=files.map(z=>z.id).concat(old().map(z=>z.id));ids.forEach(i=>{const v=(M.pc[i]||'').trim();if(v)pc[i]=v});xwDSave(dr2,files);
  const base={v:2,k:M.k,n:M.k==='追加材料'?'':M.n.trim(),pl:M.pl.trim(),d:M.d,m:M.m.trim(),mt:mt,rv:xwNew(),ws:M.o.ws||!isN?M.ws:R.length?1:0};let pr;
  if(isN)pr=xwPut(pid,id,Object.assign(base,{w:Object.fromEntries(R.map(r=>[r.i,{d:r.d,n:r.n,t:r.t}])),pc:pc,by:me0()||'自分',uid:window.MYUID||'',at:now,st:0,ph:files.length?1:0}),'new');
  else{const o0=x||xwX(pid,id);pr=xwPut(pid,id,y=>{const u=Object.assign({},base);/* 作業時間は、自分が変えた行だけを送る。開いた後にほかの人が追記した行は残す */
    R.forEach(r=>{const z=o0.w[r.i];if(!z||z.d!==r.d||z.n!==r.n||z.t!==r.t)u['w.'+r.i]={d:r.d,n:r.n,t:r.t}});Object.keys(o0.w).forEach(i=>{if(!R.some(r=>r.i===i))u['w.'+i]=XDEL});
    ids.forEach(i=>{if((o0.pc[i]||'')!==(pc[i]||''))u['pc.'+i]=pc[i]||XDEL});if(files.length)u.ph=1;return xwRe(y,u)},{rv:rv,del:0})}
  shut();render();msgS(isN?'追加工事・材料を登録しました':'追加工事・材料を直しました');
  const ok=await Promise.race([pr,new Promise(r=>setTimeout(()=>r('wait'),navigator.onLine===false?0:16000))]);
  if(ok===false){/* 保存できなかったら、入れた内容を残したまま開き直す */
   await new Promise(r=>setTimeout(r,500));const y=xwX(pid,id);if(!isN){if(!y||y.del){xwDDel(id);dr2.id=xwNew();dr2.new=true;dr2.rv='';dr2.note='この登録は、ほかの人が消しました。保存すると、新しい登録になります。'}else if(y.rv!==rv){dr2.rv=y.rv;dr2.note='ほかの人が先に変更しました。いまの内容: '+xwT(y)+'('+XS[y.st]+')。このまま保存すると、下の内容に変わります。'}}
   xwForm(pid,dr2.new?null:y,dr2,files);return}
  xwDDel(id);render();if(files.length)xwUp(pid,id,files.map(z=>{try{z.f._xid=z.id}catch(e){}return z.f}))}}
async function xwOpenD(id){const d=xwDs().find(z=>z.id===id);if(!d)return;let fs=[];try{const r=await lreq('readonly',os=>os.get('xwd:'+id));fs=r&&r.fs||[]}catch(e){}const x=d.new?null:xwX(d.pid,id);
 if(d.new&&xwX(d.pid,id)){xwDDel(id);render();msg('この下書きは、もう登録されています');return}
 if(!d.new&&(!x||x.del)){xwDDel(id);d.id=xwNew();d.new=true;d.rv='';d.note='元の登録は消されています。保存すると、新しい登録になります。'}else if(x&&x.rv!==d.rv){d.rv=x.rv;d.note='下書きのあとに、ほかの人が変更しました。いまの内容: '+xwT(x)+'('+XS[x.st]+')。このまま保存すると、下の内容に変わります。'}
 xwForm(d.pid,d.new?null:x,d,fs)}
async function xwUp(pid,id,files){msg('写真を送っています…('+files.length+'枚)',6e4);const left=await upFiles({id:pid},files,'photo','x:'+id);
 if(left&&left.length){document.querySelectorAll('.msgt').forEach(b=>b.remove());askOK('写真を送れませんでした','登録した内容は保存できています。写真 '+left.length+'枚が残っています。','もう一度送る',()=>xwUp(pid,id,left));return}
 msg(CLOUDX&&SLOW?'電波が弱いため、写真はつながると自動で送られます':'写真を付けました',CLOUDX&&SLOW?5000:0)}
/* ---- 作業の追記(別の日・別の人) ---- */
function xwLog(pid,id){const x=xwX(pid,id);if(!x||document.getElementById('fxl'))return;const W=[xwDay(today())],o=document.createElement('div');o.className='mdl xwd';let ch=0;
 o.innerHTML=`<form id='fxl' class='zc' novalidate><div class='fhd'><b style='font-size:16px'>作業を追記</b><button type='button' class='chip' data-x='1'>閉じる</button></div><div class='xwn1'>${esc(xwT(x))}</div><div data-w></div><div class='xwsv one'><button class='btn p'>追記する</button></div></form>`;
 document.body.appendChild(o);const f=o.firstChild,dW=()=>{f.querySelector('[data-w]').innerHTML=xwDays(W,1)};dW();xwWire(f,W,dW,()=>{ch=1})();
 o._x=()=>{if(ch&&W[0].r.length)askOK('入力をやめますか?','入れた内容は残りません。','やめて閉じる',()=>o.remove());else o.remove()};f.querySelector('[data-x]').onclick=()=>o._x();
 f.onsubmit=e=>{e.preventDefault();e.stopPropagation();const R=xwChk(f,W);if(!R)return;if(!R.length){fErr(f.querySelector('.fas button')||f.querySelector('[data-wd]'),'作業担当者を選んでください');return}
  const now=xwX(pid,id)||x,ok1=new Set(xwRs(now).map(z=>z.i+'|'+z.t)),same=R.filter(r=>xwRs(now).some(z=>z.d===r.d&&z.n===r.n)),go=async()=>{const pr=xwPut(pid,id,y=>{const u={av:xwNew()};R.forEach(r=>{/* 同じ人・同じ日がもうあれば、1行にまとめて足す */const z=y&&xwRs(y).find(z=>z.d===r.d&&z.n===r.n);if(z&&!ok1.has(z.i+'|'+z.t))throw{code:'conflict'};/* 本人が知らない分には足さない */if(z)u['w.'+z.i]={d:z.d,n:z.n,t:Math.min(1440,z.t+r.t)};else u['w.'+r.i]={d:r.d,n:r.n,t:r.t}});if(y&&!y.ws)u.ws=1;return xwRe(y,u)},{del:0});o.style.display='none';render();msgS('作業を追記しました');const ok=await Promise.race([pr,new Promise(r=>setTimeout(()=>r(1),navigator.onLine===false?0:16000))]);if(ok===false)o.style.display='';else o.remove()};
  if(same.length)askOK('時間を足しますか?',same.map(r=>'<b>'+esc(r.n)+'</b> さんの '+(+r.d.slice(5,7))+'/'+(+r.d.slice(8))+' は、もう '+fmtT(xwRs(now).filter(z=>z.d===r.d&&z.n===r.n).reduce((s,z)=>s+z.t,0))+' 入っています。').join('<br>')+'<br>今回の時間を足します。','足す',go);else go()}}
/* ---- 状況・削除 ---- */
function xwState(pid,id,n){const x=xwX(pid,id);if(!x||x.st===n||!canCk())return;const w=me0()||'自分',t=new Date().toISOString(),bk={st:x.st,cb:x.cb,ca:x.ca,db:x.db,da:x.da,re:x.re},u=n===0?{st:0,cb:'',ca:'',db:'',da:''}:{st:1,cb:w,ca:t,db:'',da:'',re:0};u.rv=xwNew();
 const go=()=>{xwPut(pid,id,u,{rv:x.rv,av:x.av,del:0});render();msgSU('「'+XS[n]+'」にしました',()=>{const y=xwX(pid,id);if(!y)return;xwPut(pid,id,Object.assign({},bk,{rv:xwNew()}),{rv:y.rv});render();msgS('元に戻しました')})};
 if(n<x.st){render();askOK('「'+XS[n]+'」に変えますか?','<b style="overflow-wrap:anywhere">'+esc(xwT(x))+'</b><br>今は「'+XS[x.st]+'」です。'+(n===0?'確認した人と日時の記録が消えます。':''),'変える',go)}else go()}
function xwDel(pid,id){const x=xwX(pid,id);if(!x)return;const m=xwMin(x);askDelT('追加工事・材料「'+xwT(x)+'」'+(m?'(作業 '+fmtT(m)+')':''),()=>{const w=txW();xwPut(pid,id,{del:1,delBy:w.by,delAt:w.at,rv:xwNew()},{rv:x.rv,av:x.av});render();msgSU('ゴミ箱に入れました',()=>xwBack(pid,id))})}
function xwBack(pid,id){const x=xwX(pid,id);if(!x){msg('もう消されています');return}const u={del:0,delBy:'',delAt:'',rv:xwNew()},b0={del:x.del,delBy:x.delBy,delAt:x.delAt,rv:x.rv},r=xwPut(pid,id,u,{rv:x.rv});/* 送信を待たずに画面へ出し、送れなかったら戻す */const y=xwX(pid,id);if(CLOUDX&&y){Object.assign(y,u);r.then(k=>{if(k!==false)return;const z=xwX(pid,id);if(z&&z.rv===u.rv){Object.assign(z,b0);render()}})}render();msgS('追加工事・材料を元に戻しました')}
async function xwPurge(pid,id){for(const f of FL.items.filter(f=>f.cat==='x:'+id))if(!await delFile(f.id))return;xwPut(pid,id,null);render();msgS('完全に消しました')}
const xwFs=()=>st.pid?st.xg:st.xf;
document.addEventListener('click',e=>{const t=q=>e.target.closest(q);let b;const sp=v=>v.split('|');if(t('.xwd'))return;
 if(t('nav [data-t=xw]'))window.scrollTo(0,0);
 else if(t('[data-xn]')){if(roNow())return;const m=st.pid?null:myIn();xwForm(st.pid||(m&&m.p.id!=='etc0'?m.p.id:''))}
 else if(b=t('[data-dr]'))xwOpenD(b.dataset.dr)
 else if(b=t('[data-dx]')){const i=b.dataset.dx;askOK('下書きを消しますか?','元に戻せません。','消す',()=>{xwDDel(i);render()})}
 else if(b=t('[data-xl]')){const [p,i]=sp(b.dataset.xl);if(!roNow())xwLog(p,i)}
 else if(b=t('[data-xe]')){const [p,i]=sp(b.dataset.xe),x=xwX(p,i);if(!x||roNow())return;if(xwDs().some(d=>d.id===i))xwOpenD(i);else xwForm(p,x)}
 else if(b=t('[data-xd]')){const [p,i]=sp(b.dataset.xd);if(!roNow())xwDel(p,i)}
 else if(b=t('[data-xps]')){const F=xwFs(),v=b.dataset.xps;F.p=F.p===v?'':v;st.xm=0;render()}
 else if(b=t('[data-xok]')){const [p,i]=sp(b.dataset.xok);xwState(p,i,1)}
 else if(b=t('[data-xg]')){const [p,i]=sp(b.dataset.xg),q=xwP(p);if(!q)return;st.pid=q.id;st.tab='extra';st.more=0;st.vday='';st.fto=0;st.xgp=null;render();const c=[...document.querySelectorAll('[data-xk]')].find(z=>z.dataset.xk===b.dataset.xg);if(c){c.scrollIntoView({block:'center'});c.classList.add('hit')}}
 else if(b=t('[data-xfs]')){xwFs().s=b.dataset.xfs;st.xm=0;render()}
 else if(t('[data-xfo]')){st.xo=st.xo?0:1;render()}
 else if(t('[data-xfc]')){Object.assign(xwFs(),XF0(xwFs().s));st.xm=0;render()}
 else if(t('[data-xmr]')){st.xm=(st.xm||50)+50;render()}
 else if(b=t('[data-dvo]')){const x=(window.STF||[]).find(z=>z.id===b.dataset.dvo);if(!x||!window.ISADM)return;askOK(x.of?'事務員から外しますか?':'事務員にしますか?','<b>'+esc(x.n)+'</b> さん<br>'+(x.of?'追加工事・材料の確認状況を変えられなくなります。':'追加工事・材料の確認状況を変えられ、全現場の一覧を見られるようになります。'),x.of?'外す':'事務員にする',()=>{fsx().collection('staff').doc(x.id).update({of:!x.of}).then(()=>msg('変更しました')).catch(syncErr)})}
});
document.addEventListener('change',e=>{const D=e.target.dataset||{};
 if(D.xs){const [p,i]=D.xs.split('|');e.target.blur();xwState(p,i,+e.target.value);return}
 const k=D.xf;if(!k)return;const F=xwFs();F[k]=e.target.value;st.xm=0;e.target.blur();if(F.a&&F.b&&F.b<F.a){F[k==='a'?'b':'a']=F[k]}render()});
const R5=render;render=function(){DM=null;R5();keepBack();const c=canCk();document.body.classList.toggle('ofc',c);const b=document.getElementById('xwnb');if(b){const n=c?S.reduce((t,p)=>t+(p.id==='etc0'?0:xwN(p)),0):0;b.hidden=!n;b.textContent=n>99?'99+':n}};
