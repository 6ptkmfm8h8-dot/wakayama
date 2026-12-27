document.addEventListener('click',e=>{
 if(!st.pid)return;
 let b;
 if(e.target.closest('[data-cvedit]')){const p=S.find(x=>x.id===st.pid);if(p)window.cvEdit(p);return}
 if(b=e.target.closest('[data-htab]')){st.tab=b.dataset.htab;st.fto=0;render();window.scrollTo(0,0);return}
 if(b=e.target.closest('[data-gv]')){st.gv=b.dataset.gv;render();return}
 if(b=e.target.closest('[data-gz]')){st.gz=b.dataset.gz;render();return}
 if(e.target.closest('[data-gclose]')){st.fto=0;render();return}
 if(e.target.closest('[data-gadd]')){st.gv='list';st.fto=1;render();setTimeout(()=>{const f=document.getElementById('ft');if(f)f.scrollIntoView({behavior:'smooth',block:'start'})},60);return}
 if(e.target.closest('[data-gtoday]')){gtScroll(true)}
});
document.addEventListener('change',e=>{
 if(e.target.id==='hst'&&st.pid){const p=S.find(x=>x.id===st.pid),el=e.target,v=el.value;if(p){el.blur();askSt(p,v,()=>{const h=document.getElementById('hst');if(h){h.value=p.status;h.blur()}})}}
});
function gtScroll(smooth){const g=document.querySelector('.gt');if(!g)return;const ti=+g.dataset.ti,dw=+g.dataset.dw;g.scrollTo({left:Math.max(0,ti*dw-g.clientWidth/3),behavior:smooth?'smooth':'auto'})}
const R1=render;render=function(){R1();if(st.pid&&st.tab==='gantt')requestAnimationFrame(()=>{const g=document.querySelector('.gt');if(g&&!g.dataset.done){g.dataset.done=1;gtScroll(false)}})};
