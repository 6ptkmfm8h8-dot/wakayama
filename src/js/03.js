if(typeof CLOUD!=='undefined'&&CLOUD){(function(){
const FAR=0.3,SNZ={};let WID2=null,LW=0;
const mine=()=>{const o=[];S.forEach(p=>(p.visits||[]).forEach(v=>{if(!v.out&&v.uid&&v.uid===window.MYUID)o.push({p:p,v:v})}));return o};
window.mine=mine;
const bx=(id,css)=>{let b=document.getElementById(id);if(!b){b=document.createElement('div');b.id=id;b.style.cssText='position:fixed;left:8px;right:8px;z-index:50;color:#fff;border-radius:12px;padding:12px;box-shadow:0 4px 16px rgba(0,0,0,.3);font-size:14px;'+css;document.body.appendChild(b)}return b};
const bs='border:0;border-radius:8px;padding:8px 12px;margin-right:6px;font-size:14px;background:var(--bffffff,#fff);color:var(--tdd3333,#d33);font-weight:700';
function show(list){
 const b0=document.getElementById('awb');
 if(!list.length){if(b0)b0.remove();return}
 const b=bx('awb','top:8px;background:#d33');
 b.innerHTML=list.map(x=>`<div style="margin-bottom:8px"><b>⚠ 退場していません</b><br>${esc(x.p.name)} から約${(x.km*1000).toFixed(0)}m 離れています。<div style="margin-top:6px"><button style="${bs}" data-aw-out="${esc(x.v.id)}">退場する</button><button style="${bs}" data-aw-snz="${esc(x.v.id)}">まだ作業中</button></div></div>`).join('');
 try{if(navigator.vibrate)navigator.vibrate([200,100,200])}catch(e){}
}
function check(pos){
 const L=[];mine().forEach(x=>{if(!x.p.loc)return;const km=dist(pos,x.p.loc);if(km>FAR&&!(SNZ[x.v.id]>Date.now()))L.push({p:x.p,v:x.v,km:km})});
 show(L);
}
function push(pos){
 const m=mine()[0];if(!m)return;
 if(Date.now()-LW<60000)return;LW=Date.now();
 firebase.firestore().doc('locs/'+window.MYUID).set({n:m.v.n,pn:m.p.name,sla:m.p.loc?m.p.loc.la:null,slo:m.p.loc?m.p.loc.lo:null,la:pos.la,lo:pos.lo,t:new Date().toISOString()}).catch(()=>{});
}
/* 入場中だけ、1分に1回だけ位置を確かめる(ずっと測り続けない)。画面を見ていない間は止める */
let WLT=0;
function startW(){if(WID2||!navigator.geolocation||document.hidden)return;if(Date.now()-WLT<55000)return;WID2=1;WLT=Date.now();
 navigator.geolocation.getCurrentPosition(q=>{WID2=null;const pos={la:q.coords.latitude,lo:q.coords.longitude};if(!mine().length){show([]);return}check(pos);push(pos)},()=>{WID2=null},{enableHighAccuracy:true,maximumAge:20000,timeout:20000})}
function stopW(){WLT=0}
const awx=()=>{try{return JSON.parse(localStorage.getItem('wk-awx')||'{}')||{}}catch(e){return {}}};
function adminBanner(){
 const b0=document.getElementById('awa');
 if(!window.ISADM){if(b0)b0.remove();return}
 const t=[],X=awx();
 S.forEach(p=>(p.visits||[]).forEach(v=>{if(!v.out&&Date.now()-new Date(v.in)>12*36e5)t.push({k:'v'+v.id,h:24,d:ld(v.in),x:esc(v.n)+'さん('+esc(v.site||p.name)+')が'+dt(v.in)+'から入場中のままです'})}));
 (typeof LOCS!=='undefined'?LOCS:[]).forEach(d=>{if(d.out||d.sla==null)return;if((Date.now()-new Date(d.t))/6e4>10)return;const km=dist({la:+d.la,lo:+d.lo},{la:+d.sla,lo:+d.slo});if(km>FAR)t.push({k:'l'+d.id,h:1,d:ld(new Date()),x:esc(d.n)+'さんが入場中のまま現場から約'+(km*1000).toFixed(0)+'m離れています'})});
 const L=t.filter(x=>!(X[x.k]>Date.now()));
 if(!L.length){if(b0)b0.remove();return}
 const b=bx('awa','bottom:84px;background:#b45309;padding:4px 4px 4px 12px'),h=L.map(x=>'<div style="display:flex;align-items:center;gap:6px"><button type="button" data-awgo="'+esc(x.d)+'" style="flex:1;border:0;background:none;color:#fff;text-align:left;font-size:13px;line-height:1.4;padding:8px 0">⚠ '+x.x+' <u>見る</u></button><button type="button" data-awx="'+esc(x.k)+'" data-h="'+x.h+'" aria-label="警告を消す" style="flex:none;width:44px;height:44px;border:0;background:none;color:#fff;font-size:20px;font-weight:800">✕</button></div>').join('');
 if(b.dataset.h!==h){b.dataset.h=h;b.innerHTML=h}
}
document.addEventListener('click',e=>{
 const x=e.target.closest('[data-awx]'),g=e.target.closest('[data-awgo]');
 if(x){const X=awx(),n=Date.now();Object.keys(X).forEach(k=>{if(!(X[k]>n))delete X[k]});X[x.dataset.awx]=n+(+x.dataset.h)*36e5;try{localStorage.setItem('wk-awx',JSON.stringify(X))}catch(z){}adminBanner();return}
 if(g){st.pid=null;st.t='att';st.mode='day';st.pf='';st.day=g.dataset.awgo;render();window.scrollTo(0,0)}
});
document.addEventListener('click',e=>{
 const o=e.target.closest('[data-aw-out]'),z=e.target.closest('[data-aw-snz]');
 if(z){SNZ[z.dataset.awSnz]=Date.now()+10*60000;show([]);return}
 if(o){const id=o.dataset.awOut;S.forEach(p=>(p.visits||[]).forEach(v=>{if(v.id==id&&canV(v)){v.out=new Date().toISOString();stamp(p,v,'out');save();render()}}));show([])}
});
setInterval(()=>{if(document.hidden)return;if(mine().length)startW();else stopW();adminBanner()},15000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&mine().length&&navigator.geolocation)gps(pos=>{if(pos)check(pos)})});
})()}
