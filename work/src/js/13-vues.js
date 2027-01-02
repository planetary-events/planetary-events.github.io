
/* ===== barre des réglages (repliée, en haut) puis quatre sections (Cette nuit, Prévisions, Phénomènes, Méthodes) avec barre de navigation ===== */
(()=>{ const W=document.querySelector('.wrap'); if(!W) return; const $=id=>document.getElementById(id);
  const flt=$('fltPanel'), cal=flt&&flt.nextElementSibling, list=cal&&cal.nextElementSibling, meth=W.querySelector('.panel.methods');
  const spot=$('spotPanel'); if(flt&&spot) flt.after(spot);   // réglages des taches (GTR, BA, objet) avec les phénomènes, juste sous les filtres
  const V={ soir:[$('newAddr'),$('semBar'),$('tonPanel'),$('jnPanel'),$('snPanel'),$('mnPanel'),$('campPanel')], nuits:[$('wxPanel')],
    phen:[flt,spot,cal,list,$('scPanel'),$('cards')], meth:[meth] };
  /* réglages (paramètres d'observation) : hors des sections, en barre repliée tout en haut de la page, au-dessus de « Cette nuit » */
  const SP=$('sitePanel');
  const H={soir:'ce-soir',nuits:'prochaines-nuits',phen:'phenomenes',meth:'methodes'};
  const lab={soir:'<span class="pvN">🌙 '+t('Cette nuit')+'</span>',nuits:`🌤 <span class="lf">${t('Prévisions météo')}</span><span class="ls">${t('Prévisions')}</span>`,phen:(typeof MARS!=='undefined'&&MARS?'📅 '+t('Calendrier'):'📅 '+t('Phénomènes')),meth:`📖 <span class="lf">${t('Méthodes')}</span><span class="ls">${t('Méthodes')}</span>`};
  const tip={nuits:t('météo et seeing des 14 prochaines nuits')};
  /* barre permanente : planète à gauche, vues au centre, vision nocturne / langue / lieu à droite (sur smartphone, les vues passent en bas) */
  const nav=document.createElement('nav'); nav.id='pevNav';
  nav.innerHTML=`<span class="pvL"></span><span class="pvV"><button data-v="param" id="pevParam" title="${t('Paramètres d’observation : lieu, heure, affichage')}">⚙ <span class="lf">${t('Réglages')}</span></button>`+Object.keys(V).map(k=>`<button data-v="${k}"${tip[k]?` title="${tip[k]}"`:''}>${lab[k]}</button>`).join('')+`</span><span class="pvR"><button id="pevSite" data-v="param" title="${t('Changer de lieu')}"></button></span>`;
  W.parentNode.insertBefore(nav,W);
  /* les barres collantes (date et curseur de « … cette nuit », en-têtes de la liste) se placent sous la barre de navigation */
  const navH=()=>{ try{ if(!nav.classList.contains('hid')) document.documentElement.style.setProperty('--navH',nav.getBoundingClientRect().height+'px'); }catch(_){} };
  addEventListener('resize',navH); try{ new ResizeObserver(navH).observe(nav); }catch(_){} setTimeout(navH,0);
  { const L=nav.querySelector('.pvL'), Rr=nav.querySelector('.pvR'), ps=document.querySelector('.pswitch');
    if(ps) L.appendChild(ps); ['instBtn','langSel','nightBtn'].forEach(id=>{ const e=$(id); if(e) Rr.insertBefore(e,$('pevSite')); });
    // exports de la liste filtrée : dans l'en-tête de la liste des événements
    const h2=list&&list.querySelector('h2'); if(h2){ const ex=document.createElement('div'); ex.className='pevExp'; ['csvBtn','icsAllBtn'].forEach(id=>{ const e=$(id); if(e) ex.appendChild(e); }); h2.after(ex); }
    // mise en page smartphone / ordinateur : dans les réglages
    const mb=$('mobileBtn'), sp=$('sitePanel'); if(mb&&sp){ const d=document.createElement('div'); d.className='small pevDisp'; d.innerHTML=`<b>${t('Mise en page')}</b> `; d.appendChild(mb); sp.appendChild(d); } }
  /* sections : une seule page continue ; « Cette nuit » ouverte, les autres repliées sur leur titre (état retenu par navigateur) ;
     les boutons du menu ouvrent la section et la font défiler sous la barre */
  const secLab={soir:'🌙 '+t('Cette nuit'),nuits:'🌤 '+t('Prévisions météo'),phen:(typeof MARS!=='undefined'&&MARS?'📅 '+t('Calendrier des événements'):'📅 '+t('Phénomènes')),meth:'📖 '+t('Méthodes')};   // Mars : passages au méridien, pas de « phénomènes »
  let OPEN={soir:1}; try{ const o=JSON.parse(localStorage.getItem('phemuSecs')||'null'); if(o&&typeof o==='object') OPEN=o; }catch(_){}
  const SEC={}, first=W.firstChild;
  if(SP){ SP.classList.add('pevParam'); W.insertBefore(SP,first); }
  for(const k of Object.keys(V)){ const sc=document.createElement('section'); sc.className='pevSec'; sc.id='sec-'+H[k];
    sc.innerHTML=`<div class="pevSecH" role="button" tabindex="0" aria-expanded="false"><span class="ar">▸</span><b>${secLab[k]}</b><span class="pevSum"></span></div><div class="pevSecB"></div>`;
    W.insertBefore(sc,first); const B=sc.querySelector('.pevSecB'); V[k].forEach(e=>{ if(e) B.appendChild(e); }); SEC[k]=sc;
    sc.querySelector('.pevSecH').addEventListener('click',()=>setOpen(k,!sc.classList.contains('open')));
    sc.querySelector('.pevSecH').addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); setOpen(k,!sc.classList.contains('open')); } }); }
  function setOpen(k,o,noSave){ const sc=SEC[k]; if(!sc) return; sc.classList.toggle('open',!!o); sc.querySelector('.pevSecH').setAttribute('aria-expanded',o?'true':'false');
    if(o){ OPEN[k]=1; if(k==='nuits'){ const d=$('wxDet'); if(d&&!d.open) d.open=true; } setTimeout(()=>{ try{ dispatchEvent(new Event('resize')); }catch(_){} if(k==='phen') try{ drawChart(); }catch(_){} },30); }
    else delete OPEN[k];
    if(!noSave) try{ localStorage.setItem('phemuSecs',JSON.stringify(OPEN)); }catch(_){} }
  for(const k of Object.keys(V)) setOpen(k,!!OPEN[k],true);
  /* réglages : la barre se déplie et vient sous la barre de navigation */
  const goParam=noHash=>{ if(!SP) return; if(!SP.classList.contains('open')){ SP.classList.add('open'); try{ updMini(); }catch(_){} }
    setTimeout(()=>{ const y=SP.getBoundingClientRect().top+scrollY-(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--navH'))||0)-4; scrollTo({top:Math.max(0,y),behavior:'smooth'}); },40);
    if(!noHash) history.replaceState(null,'',location.pathname+location.search+'#reglages'); };
  window.pevParam=goParam;
  const goSec=(k,noHash)=>{ if(k==='param'||k==='regl') return goParam(noHash); if(!SEC[k]) return; setOpen(k,true); const y=SEC[k].getBoundingClientRect().top+scrollY-(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--navH'))||0)-4;
    scrollTo({top:Math.max(0,y),behavior:'smooth'}); if(!noHash) history.replaceState(null,'',location.pathname+location.search+'#'+H[k]); };
  window.pevView=goSec;
  /* bouton cliqué : reste surligné jusqu'à ce que l'utilisateur fasse lui-même défiler la page (la dernière section ne peut pas monter en haut de l'écran) */
  let PIN=null; const unpin=()=>{ if(PIN){ PIN=null; act(); } }; ['wheel','touchstart','keydown'].forEach(ev=>addEventListener(ev,unpin,{passive:true}));
  nav.addEventListener('click',e=>{ const b=e.target.closest('button[data-v]'); if(!b) return; if(b.dataset.v==='soir'&&b.id!=='pevSite') document.dispatchEvent(new Event('pevTonight')); goSec(b.dataset.v); PIN=b.dataset.v; act();
    /* lieu (en haut à droite) : réglages, paramètres d'observation dépliés et amenés à l'écran */
  });
  /* bouton actif : la section en cours de lecture */
  function act(){ const top=(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--navH'))||0)+40; let k='soir';
    for(const v of Object.keys(V)) if(SEC[v].getBoundingClientRect().top<=top) k=v;
    /* bas de page atteint : la dernière section dont le titre est dans la moitié haute de l'écran */
    if(innerHeight+scrollY>=document.documentElement.scrollHeight-4) for(const v of Object.keys(V)) if(SEC[v].getBoundingClientRect().top<innerHeight*0.5) k=v;
    if(SP&&SEC.soir&&SEC.soir.getBoundingClientRect().top>top) k='param';
    if(PIN) k=PIN;
    nav.querySelectorAll('button[data-v]').forEach(b=>b.classList.toggle('on',b.dataset.v===k&&b.id!=='pevSite')); };
  addEventListener('scroll',act,{passive:true});
  /* un lien interne (ouvrir une nuit, un phénomène) qui vise un cadre d'une section repliée l'ouvre d'abord */
  const secOf=el=>{ for(const [v,sc] of Object.entries(SEC)) if(sc.contains(el)) return v; return null; };
  const sIV=Element.prototype.scrollIntoView; Element.prototype.scrollIntoView=function(...a){ const v=secOf(this); if(v&&!SEC[v].classList.contains('open')) setOpen(v,true); return sIV.apply(this,a); };
  const fromHash=()=>{ const h=location.hash.slice(1); return h==='reglages'?'param':Object.keys(H).find(k=>H[k]===h); };
  addEventListener('hashchange',()=>{ const k=fromHash(); if(k) goSec(k,true); });
  /* résumés des sections repliées */
  const site=()=>{ try{ $('pevSite').textContent='📍 '+SITE.name; }catch(_){} };
  const sums=()=>{ try{ const n=Date.now(), up=(typeof EV!=='undefined'?EV:[]).filter(e=>e.k!=='NIGHT'&&e.k!=='GTR'&&(e.t1||e.tm)>n).length;   // sans les passages des taches, très nombreux
    const S={soir:'',nuits:t('14 nuits'),phen:up&&!MARS?t('{0} à venir',up):'',meth:''};
    for(const k of Object.keys(S)){ const el=SEC[k].querySelector('.pevSum'); const tx=S[k]?'— '+S[k]:''; if(el.textContent!==tx) el.textContent=tx; } }catch(_){} };
  /* bouton de la nuit : « Cette nuit » pour la nuit en cours, sinon la nuit choisie (même règle que « Cette nuit » du cadre) */
  const nightLab=()=>{ try{ const A=tonA(), cur=A===tonightStart(), d1=new Date(A+3600000), d2=new Date(A+DAY-3600000), el=nav.querySelector('.pvN'); if(!el) return;
    const fm=new Intl.DateTimeFormat(LOCALE,{day:'numeric',month:'short'}), dn=new Intl.DateTimeFormat(LOCALE,{day:'numeric'});
    const lf=t('Nuit du {0} au {1}',d1.getMonth()===d2.getMonth()?dn.format(d1):fm.format(d1),fm.format(d2));
    const tx=cur?'🌙 '+t('Cette nuit'):`🌙 <span class="lf">${lf}</span><span class="ls">${d1.getDate()}–${d2.getDate()}/${d2.getMonth()+1}</span>`;
    if(el.dataset.tx!==tx){ el.dataset.tx=tx; el.innerHTML=tx; const h=SEC.soir.querySelector('.pevSecH b'); if(h) h.textContent='🌙 '+(cur?t('Cette nuit'):lf); } }catch(_){} };
  /* smartphone : la barre se replie quand on descend, réapparaît dès qu'on remonte */
  let lastY=scrollY;
  addEventListener('scroll',()=>{ if(!document.body.classList.contains('mobile')){ nav.classList.remove('hid'); return; } const y=scrollY;
    if(y>lastY+8&&y>160){ if(!nav.classList.contains('hid')){ nav.classList.add('hid'); document.documentElement.style.setProperty('--navH','0px'); } }
    else if(y<lastY-8){ if(nav.classList.contains('hid')){ nav.classList.remove('hid'); navH(); } }
    lastY=y; },{passive:true});
  { const k=fromHash(); if(k&&k!=='soir') setTimeout(()=>goSec(k,true),300); }
  site(); sums(); act(); setInterval(()=>{ site(); sums(); },3000); setInterval(nightLab,700); nightLab();
})();
