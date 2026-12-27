document.addEventListener('click',e=>{
 const b=e.target.closest('[data-tp]');if(!b)return;const f=b.closest('form');if(!f)return;
 const v=b.dataset.tp.split('|');f.querySelector('[name=ts]').value=v[0]||'';f.querySelector('[name=te]').value=v[1]||'';
 f.querySelectorAll('[data-tp]').forEach(x=>x.classList.toggle('on',x===b));
});
document.addEventListener('change',e=>{
 const i=e.target,f=i.closest&&i.closest('#fev');if(!f)return;
 const ts=f.querySelector('[name=ts]'),te=f.querySelector('[name=te]'),d=f.querySelector('[name=d]'),en=f.querySelector('[name=e]');
 if(i===ts&&ts.value&&(!te.value||te.value<=ts.value)){const [h,m]=ts.value.split(':').map(Number),H=Math.min(23,h+1);te.value=String(H).padStart(2,'0')+':'+String(m).padStart(2,'0')}
 if(i===ts||i===te)f.querySelectorAll('[data-tp]').forEach(x=>x.classList.remove('on'));
 if(i===d&&(!en.value||en.value<d.value))en.value=d.value;
});
