document.addEventListener('click',e=>{
 const g=e.target.closest('[data-gocal]');if(!g)return;
 st.pid=null;st.t='cal';st.cd=g.dataset.gocal;st.cm=st.cd.slice(0,7);render();window.scrollTo(0,0);
});
