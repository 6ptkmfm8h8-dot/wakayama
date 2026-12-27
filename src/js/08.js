document.addEventListener('click',e=>{
 const sw=e.target.closest('[data-tcs]');
 if(sw){const f=sw.closest('form');f.querySelector('[name=col]').value=sw.dataset.tcs;f.querySelectorAll('[data-tcs]').forEach(b=>b.style.borderColor=b===sw?'#222':'#fff');return}
 const cy=e.target.closest('[data-tcol]');
 if(cy){const p=S.find(x=>x.id==st.pid);if(!p)return;const t=p.tasks[+cy.dataset.tcol];if(!t)return;t.col=TCOL[(TCOL.indexOf(tcol(t.col))+1)%TCOL.length];try{save()}catch(x){}render()}
});
