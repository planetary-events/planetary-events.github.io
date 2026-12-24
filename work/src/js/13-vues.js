
/* ===== maquette : quatre vues (Ce soir, Prochaines nuits, Phénomènes, Réglages & méthodes) avec barre de navigation ===== */
(()=>{ const W=document.querySelector('.wrap'); if(!W) return; const $=id=>document.getElementById(id);
  const flt=$('fltPanel'), cal=flt&&flt.nextElementSibling, list=cal&&cal.nextElementSibling, meth=W.querySelector('.panel.methods');
  const spot=$('spotPanel'); if(flt&&spot) flt.after(spot);   // réglages des taches (GTR, BA, objet) avec les phénomènes, juste sous les filtres
  const V={ soir:[$('newAddr'),$('tonPanel'),$('jnPanel'),$('mnPanel'),$('campPanel')], nuits:[$('wxPanel')],
    phen:[flt,spot,cal,list,$('cards')], regl:[$('sitePanel'),meth] };
  const H={soir:'ce-soir',nuits:'prochaines-nuits',phen:'phenomenes',regl:'reglages'};
  const lab={soir:'<span class="pvN">🌙 '+t('Cette nuit')+'</span>',nuits:`🌤 <span class="lf">${t('Prévisions météo')}</span><span class="ls">${t('Prévisions')}</span>`,phen:'🔭 '+t('Phénomènes'),regl:`⚙ <span class="lf">${t('Réglages & méthodes')}</span><span class="ls">${t('Réglages')}</span>`};
  const tip={nuits:t('météo et seeing des 14 prochaines nuits')};
  /* barre permanente : planète à gauche, vues au centre, vision nocturne / langue / lieu à droite (sur smartphone, les vues passent en bas) */
  const nav=document.createElement('nav'); nav.id='pevNav';
  nav.innerHTML=`<span class="pvL"></span><span class="pvV">`+Object.keys(V).map(k=>`<button data-v="${k}"${tip[k]?` title="${tip[k]}"`:''}>${lab[k]}</button>`).join('')+`</span><span class="pvR"><button id="pevSite" data-v="regl" title="${t('Changer de lieu')}"></button></span>`;
  W.parentNode.insertBefore(nav,W);
  /* les barres collantes (date et curseur de « … cette nuit », en-têtes de la liste) se placent sous la barre de navigation */
  const navH=()=>{ try{ document.documentElement.style.setProperty('--navH',nav.getBoundingClientRect().height+'px'); }catch(_){} };
  addEventListener('resize',navH); try{ new ResizeObserver(navH).observe(nav); }catch(_){} setTimeout(navH,0);
  { const L=nav.querySelector('.pvL'), Rr=nav.querySelector('.pvR'), ps=document.querySelector('.pswitch');
    if(ps) L.appendChild(ps); ['instBtn','langSel','nightBtn'].forEach(id=>{ const e=$(id); if(e) Rr.insertBefore(e,$('pevSite')); });
    // exports de la liste filtrée : dans l'en-tête de la liste des événements
    const h2=list&&list.querySelector('h2'); if(h2){ const ex=document.createElement('div'); ex.className='pevExp'; ['csvBtn','icsAllBtn'].forEach(id=>{ const e=$(id); if(e) ex.appendChild(e); }); h2.after(ex); }
    // mise en page smartphone / ordinateur : dans les réglages
    const mb=$('mobileBtn'), sp=$('sitePanel'); if(mb&&sp){ const d=document.createElement('div'); d.className='small pevDisp'; d.innerHTML=`<b>${t('Mise en page')}</b> `; d.appendChild(mb); sp.appendChild(d); } }
  let cur=null;
  const site=()=>{ try{ $('pevSite').textContent='📍 '+SITE.name; }catch(_){} };
  /* bouton de la nuit : « Cette nuit » pour la nuit en cours, sinon la nuit choisie (« Nuit du 1er janv. », « 1/1 » sur smartphone) */
  const nightLab=()=>{ try{ const A=tonA(), cur=A===tonightStart(),   /* même règle que « Conditions cette nuit » et le bouton « Maintenant » : la nuit en cours tant que la fenêtre d'observation n'est pas finie, sinon la suivante */ d1=new Date(A+3600000), d2=new Date(A+DAY-3600000), el=nav.querySelector('.pvN'); if(!el) return;
    // même convention que les titres « nuit du 23 au 24 déc. » : le soir, puis le matin
    const fm=new Intl.DateTimeFormat(LOCALE,{day:'numeric',month:'short'}), dn=new Intl.DateTimeFormat(LOCALE,{day:'numeric'});
    const tx=cur?'🌙 '+t('Cette nuit'):`🌙 <span class="lf">${t('Nuit du {0} au {1}',d1.getMonth()===d2.getMonth()?dn.format(d1):fm.format(d1),fm.format(d2))}</span><span class="ls">${d1.getDate()}–${d2.getDate()}/${d2.getMonth()+1}</span>`;
    if(el.dataset.tx!==tx){ el.dataset.tx=tx; el.innerHTML=tx; } }catch(_){} };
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
  show(fromHash()||'soir',true); setInterval(site,3000); setInterval(nightLab,700); nightLab();
})();
