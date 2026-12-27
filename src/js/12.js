document.addEventListener('submit',e=>{
 const f=e.target.closest&&e.target.closest('#fga');if(!f)return;e.preventDefault();e.stopPropagation();
 const p=S.find(x=>String(x.id)===String(st.pid));if(!p)return;
 const i=f.elements.addr,v=i.value.trim().slice(0,120),was=p.addr||'',seen=i.defaultValue;
 if(!canEP(p)){msg(epWho(p),5000);return}
 if(!v&&!was){fErr(i,'住所を入れてください');return}if(v===was){msg('変わった所はありません');return}
 if(was!==seen){render();msg('ほかの人が先に住所を変えていたため、保存していません。最新の内容を出しました',6000);return}
 const go=()=>{const q=S.find(x=>x.id===p.id);if(!q)return;if((q.addr||'')!==was){render();msg('ほかの人が先に住所を変えていたため、保存していません。最新の内容を出しました',6000);return}chP(q,()=>{q.addr=v});save();render();msgS(v?'住所を保存しました':'住所を消しました')};
 if(!v)askOK('住所を消しますか?','<b style="overflow-wrap:anywhere">'+esc(was)+'</b><br>消すと、地図とルート案内が使えなくなります。','消す',go,()=>{const j=document.querySelector('#fga [name=addr]');if(j)j.value=was});
 else if(was)askOK('住所を変えますか?',hsL('addr',was,v),'変える',go);else go();
},true);
document.addEventListener('change',async e=>{
 const i=e.target;if(!i||i.id!=='mpf')return;const f=i.files[0];i.value='';if(!f)return;
 const p=S.find(x=>String(x.id)===String(st.pid));if(!p)return;const m=document.getElementById('mpm');if(m)m.textContent='読み込み中…';
 try{p.mp=await mapFromFile(f);try{save()}catch(x){}render()}catch(x){if(m)m.textContent='読み込めませんでした(PDFは通信が必要です)。画像で試してください'}
},true);
document.addEventListener('click',e=>{
 const p=S.find(x=>String(x.id)===String(st.pid));
 const x=e.target.closest&&e.target.closest('[data-mapx]');
 if(x&&p){e.stopPropagation();if(x.dataset.sure){delete p.mp;try{save()}catch(z){}render()}else{x.dataset.sure='1';x.textContent='もう一度押すと外します';setTimeout(()=>{if(x.isConnected){delete x.dataset.sure;x.textContent='外す'}},3000)}return}
 const v=e.target.closest&&e.target.closest('[data-mapv]');
 if(v&&p&&okMap(p.mp)){e.stopPropagation();const w=document.createElement('div');w.id='mpv';w.innerHTML='<div class="bar"><button data-z="1">－</button><button data-z="2">＋</button><button data-z="x">閉じる</button></div><div class="sc"><img src="'+p.mp+'" alt="地図"></div>';document.body.appendChild(w);let z=1;w.onclick=ev=>{const b=ev.target.closest('button');if(!b)return;if(b.dataset.z==='x')w.remove();else{z=Math.max(1,Math.min(4,z+(b.dataset.z==='2'?.5:-.5)));w.querySelector('img').style.width=(z*100)+'%'}}}
},true);
