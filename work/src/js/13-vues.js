
/* ===== maquette : quatre vues (Ce soir, Prochaines nuits, Phénomènes, Réglages & méthodes) avec barre de navigation ===== */
(()=>{ const W=document.querySelector('.wrap'); if(!W) return; const $=id=>document.getElementById(id);
  const flt=$('fltPanel'), cal=flt&&flt.nextElementSibling, list=cal&&cal.nextElementSibling, meth=W.querySelector('.panel.methods');
  const V={ soir:[$('newAddr'),$('tonPanel'),$('jnPanel'),$('mnPanel'),$('campPanel')], nuits:[$('wxPanel')],
    phen:[flt,cal,list,$('cards')], regl:[$('sitePanel'),$('spotPanel'),meth] };
  const H={soir:'ce-soir',nuits:'prochaines-nuits',phen:'phenomenes',regl:'reglages'};
  const lab={soir:'🌙 '+t('Ce soir'),nuits:'📅 '+t('Prochaines nuits'),phen:'🔭 '+t('Phénomènes'),regl:'⚙ '+t('Réglages & méthodes')};
  const nav=document.createElement('nav'); nav.id='pevNav';
  nav.innerHTML=Object.keys(V).map(k=>`<button data-v="${k}">${lab[k]}</button>`).join('')+`<button id="pevSite" data-v="regl" title="${t('Changer de lieu')}"></button>`;
  W.parentNode.insertBefore(nav,W);
  let cur=null;
  const site=()=>{ try{ $('pevSite').textContent='📍 '+SITE.name; }catch(_){} };
  function show(k,noHash){ if(!V[k]) k='soir'; cur=k;
    for(const [v,els] of Object.entries(V)) els.forEach(e=>{ if(e) e.classList.toggle('pevHid',v!==k); });
    nav.querySelectorAll('button[data-v]').forEach(b=>b.classList.toggle('on',b.dataset.v===k&&b.id!=='pevSite'));
    if(k==='nuits'){ const d=$('wxDet'); if(d&&!d.open) d.open=true; }
    if(!noHash) history.replaceState(null,'',location.pathname+location.search+'#'+H[k]);
    site(); try{ window.dispatchEvent(new Event('resize')); }catch(_){} if(k==='phen') try{ drawChart(); }catch(_){} }
  window.pevView=show;
  nav.addEventListener('click',e=>{ const b=e.target.closest('button[data-v]'); if(b){ show(b.dataset.v); scrollTo({top:0}); } });
  /* un lien interne (ouvrir une nuit, un phénomène) qui vise un cadre d'une autre vue bascule d'abord sur cette vue */
  const viewOf=el=>{ for(const [v,els] of Object.entries(V)) if(els.some(p=>p&&p.contains(el))) return v; return null; };
  const sIV=Element.prototype.scrollIntoView; Element.prototype.scrollIntoView=function(...a){ const v=viewOf(this); if(v&&v!==cur) show(v); return sIV.apply(this,a); };
  const fromHash=()=>{ const h=location.hash.slice(1); return Object.keys(H).find(k=>H[k]===h); };
  addEventListener('hashchange',()=>{ const k=fromHash(); if(k&&k!==cur) show(k,true); });
  show(fromHash()||'soir',true); setInterval(site,3000);
})();
