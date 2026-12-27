/* ---- 操作音: 木琴とオルゴールの間のような、丸くてやさしい音。押すたびに心地よく並ぶ音階を歩く。録音ではなく、その場で作る。0=オフ 1=小 2=大 ---- */
(function(){
 let ctx=null,lo=null,ni=3,li=-1,lv=1;try{const v=localStorage.getItem('wk-sndv');lv=v===null?(localStorage.getItem('wk-snd')==='0'?0:1):[0,1,2].includes(+v)?+v:1}catch(e){}
 function pon(){if(!lv)return;try{
  ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume();
  /* どの順に鳴っても濁らない5つの音(ドレミソラ)を、隣へ少しずつ動く */
  const S5=[261.63,293.66,329.63,392,440,523.25,587.33,659.25];ni=Math.max(0,Math.min(7,ni+[-2,-1,1,2][Math.random()*4|0]));if(ni===li)ni=ni?ni-1:1;li=ni;
  const f=S5[ni],t=ctx.currentTime+.004,out=ctx.createGain(),lp=ctx.createBiquadFilter();out.gain.value=lv===2?.7:.24;lp.type='lowpass';lp.frequency.value=1900;lp.Q.value=.3;lp.connect(out);out.connect(ctx.destination);
  /* 続けて押したときは、前の余韻をすっと引いて重なりを防ぐ */
  if(lo){try{lo.gain.setTargetAtTime(.0001,t,.06)}catch(e){}}lo=out;
  /* 音の高さ・大きさ・余韻の長さ。角のない立ち上がりで、すっと消える */
  [[1,.5,.75],[2,.12,.42],[3.98,.05,.16]].forEach(([k,a,d])=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=f*k;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(lp);o.start(t);o.stop(t+d+.03);if(k===1)o.onended=()=>{out.disconnect();if(lo===out)lo=null}});
 }catch(e){}}
 window.pon=pon;
 document.addEventListener('click',e=>{if(e.target.closest('#sndb'))return;if(e.target.closest('button,.pc,.chip,.btn,nav,[data-p],a'))pon()},true);
 const b=document.createElement('div');b.id='sndb';b.setAttribute('role','group');b.setAttribute('aria-label','操作音');
 const up=()=>{b.innerHTML='<i aria-hidden="true">'+(lv?'🔊':'🔇')+'</i>'+[[1,'小'],[2,'大'],[0,'オフ']].map(x=>`<button type="button" data-snv="${x[0]}" class="${x[0]===lv?'on':''}" aria-pressed="${x[0]===lv}">${x[1]}</button>`).join('')};up();
 b.addEventListener('click',e=>{const k=e.target.closest('[data-snv]');if(!k)return;e.stopPropagation();lv=+k.dataset.snv;try{localStorage.setItem('wk-sndv',lv)}catch(x){}up();pon()});
 window.SNDB=b;
})();
