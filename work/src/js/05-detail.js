/* ---------- détail ---------- */
const dl=document.getElementById('detail'), sl=document.getElementById('slider'), cv1=document.getElementById('cv1'), cv2=document.getElementById('cv2'), cv3=document.getElementById('cv3');
let cur=null, play=null, curve=null;
document.getElementById('closeBtn').onclick=closeDetail; document.getElementById('closeBtn2').onclick=closeDetail;
dl.addEventListener('click',ev=>{ if(ev.target===dl) closeDetail(); });
addEventListener('keydown',ev=>{ if(ev.key==='Escape') closeDetail(); });
function closeDetail(){ REC_CANCEL=true; dl.style.display='none'; stopPlay(); document.body.style.overflow=''; }
function fact(l,v){ return `<div class="fact"><span>${l}</span><b>${v}</b></div>`; }
/* grille des fiches : la case la plus chargée de la dernière ligne prend les colonnes restantes ; les cases « wide » font au moins 2 colonnes */
function factFill(){ const g=document.getElementById('dFacts'); if(!g) return; const F=[...g.children]; F.forEach(f=>f.style.gridColumn='');
  if(document.body.classList.contains('mobile')) return;
  const n=getComputedStyle(g).gridTemplateColumns.split(' ').filter(Boolean).length; if(n<2) return;
  F.forEach(f=>{ if(f.classList.contains('wide')) f.style.gridColumn='span 2'; });
  let col=0, row=[]; for(const f of F){ const sp=f.classList.contains('wide')?2:1; if(col+sp>n){ col=0; row=[]; } row.push(f); col+=sp; if(col===n){ col=0; row=[]; } }
  if(!row.length||col===0) return; const big=row.reduce((p,q)=>q.textContent.length>p.textContent.length?q:p), sp=big.classList.contains('wide')?2:1;
  big.style.gridColumn='span '+(sp+n-col); }
addEventListener('resize',()=>{ clearTimeout(factFill._t); factFill._t=setTimeout(factFill,150); });
let EXPORT_DPR=0; function DPR(){ return EXPORT_DPR||window.devicePixelRatio||1; }
function fitCanvas(c,h){ if(window.FS&&FS.cv&&c!==FS.cv&&c.closest&&!c.closest('#fsBox')&&FS_IDS.includes(c.id)){ if(!fitCanvas.D){ const d=document.createElement('canvas'); d.width=d.height=1; fitCanvas.D=d.getContext('2d'); } fitCanvas.D.setTransform(1,0,0,1,0,0); return {x:fitCanvas.D,w:40,h:40}; }   /* fenêtre cachée par le plein écran : dessin minuscule, sans calcul inutile */
  if(c._fsH) h=c._fsH; const dpr=DPR(); const w=c.clientWidth||c.parentNode.clientWidth-16; c.width=w*dpr; c.height=h*dpr; c.style.height=h+'px'; c._cw=w; const x=c.getContext('2d'); x.setTransform(dpr,0,0,dpr,0,0); return {x,w,h}; }
/* redessin automatique quand la largeur réelle d'un dessin change (passage vue smartphone / ordinateur, rotation, nouvelle mise en page) :
   sans cela, un dessin fait pour une autre largeur est étiré par le navigateur */
// redessin immédiat, dans le même rafraîchissement d'écran (avant l'affichage) : aucune image étirée, même brièvement
const CV_RO=(typeof ResizeObserver!=='undefined')?new ResizeObserver(ents=>{ const F=new Set(); for(const e of ents){ const c=e.target; if(c._cw!=null&&c.clientWidth>0&&Math.abs(c.clientWidth-c._cw)>2&&c._redraw) F.add(c._redraw); } F.forEach(f=>{ try{ f(); }catch(_){} }); }):null;
function watchCv(ids,fn){ if(!CV_RO) return; ids.forEach(id=>{ const c=document.getElementById(id); if(c){ c._redraw=fn; CV_RO.observe(c); } }); }

/* animation d'une nuit entière, ouverte par un clic sur une colonne du graphique */
function openNight(A){
  const e={id:-1,k:'NIGHT',t1:A,t2:A+DAY,tm:A+DAY/2,dur:1440};
  if(FS.cv) fsClose(); cur=e; stopPlay(); zmUse(cv1); zmReset(); { const S=ZMS.cv1; if(S){ S.lk=0; S.lkd=null; zmFbUpd(S); } } dl.style.display='block'; document.body.style.overflow='hidden'; dl.scrollTop=0;
  document.getElementById('rangeSel').style.display='none'; document.getElementById('icsBtn').style.display='none';
  pevRealLab(); document.getElementById('speedSel').value=String(SPEED);
  document.getElementById('zoomSel').style.display='';
  WIDE=[A,A+DAY]; prepWide(e);
  const ow=obsWin(e), d1=A+3600000, d2=A+DAY-3600000;
  document.getElementById('dTitle').innerHTML=t('Nuit du {0} au {1}',fDate(d1),fDate(d2));
  document.getElementById('dSub').innerHTML=(ow?t('Jupiter observable de {0} à {1}',fTime(ow[0]),fTime(ow[1]))+uR(ow[0],ow[1]):t('Jupiter n’est pas observable cette nuit-là depuis ce site.'))+`${tzU()} · ${t('site : {0}',SITE.name)}`;
  const list=evPool(A+DAY/2).filter(q=>(MARS?q.f!=='KEY':q.k!=='GTR')&&q.t2>A&&q.t1<A+DAY).sort((p,q)=>p.t1-q.t1);
  const facts=[fact(t('Phénomènes de la nuit'),list.length?list.map(q=>`<a href="#" data-open="${lk(q)}">${title(q)}</a> <span class="small">${q.t1===q.t2?fTU(dT1(q)):fRg(dT1(q),dT2(q),'–')} · <span class="tag ${q.v.c}">${q.v.t}</span></span>`).join('<br>'):t('aucun'))];
  if(ow) facts.unshift(fact(t('Jupiter observable'),`${fRg(ow[0],ow[1],' → ')}`));
  if(ow){ let bt=ow[0],ba=-99; for(let q=ow[0];q<=ow[1];q+=600000){ const v=altOf(q).j; if(v>ba){ba=v;bt=q;} } facts.splice(1,0,dispFact(A,A+DAY)); facts.push(wxFact(ow[0],ow[1])); }
  document.getElementById('dFacts').innerHTML=facts.join(''); factFill();
  document.querySelectorAll('#dFacts a[data-open]').forEach(a=>a.onclick=ev=>{ ev.preventDefault(); openDetail(LK[+a.dataset.open]); });
  document.getElementById('grsRow').style.display='flex'; syncGRSInputs();
  sl.min=0; sl.max=Math.round(DAY/60000); sl.step='any'; sl.value=ow?Math.round((ow[0]-A)/60000):0;
  document.getElementById('v1t').textContent=t('Système de Jupiter (satellites, ombres, taches)');
  document.getElementById('v2t').textContent=t('Chronologie de la plage (cliquez pour vous y placer)'); document.getElementById('v2t').setAttribute('data-tzt',''); tzTitles();
  document.getElementById('dNote').innerHTML=t('Plage élargie : le globe montre tous les satellites, leurs ombres et les taches affichées ; le gros plan bascule sur le phénomène mutuel en cours dès que le curseur y entre. Satellites hors du disque placés par la méthode simplifiée (≈ 0,1 rayon de Jupiter) ; heures des transits de l’IMCCE.');
  MOBFIX=0; requestAnimationFrame(fitMob);
}
/* liens vers d'autres phénomènes : on garde l'objet lui-même (il peut venir de la saison intégrée ou d'une autre saison) */
let LK=[]; function lk(q){ LK.push(q); return LK.length-1; }
function openDetail(e,rangeOverride){
  /* Jupiter et Saturne : seuls les phénomènes mutuels (et leurs séquences) ont leur fenêtre d’animation ; les autres vont à « … cette nuit » */
  if(e&&!MARS&&((e.k!=='OC'&&e.k!=='EC')||e.mx||SATURNE)&&e.k!=='NIGHT'&&rangeOverride!=='seq'&&typeof jnGoEv==='function'&&jnGoEv(e)) return;   /* phénomènes mutuels hors campagne intégrée (et Saturne) : aussi vers « … cette nuit » */
  if(FS.cv) fsClose(); cur=e; stopPlay(); zmUse(cv1); zmReset(); { const S=ZMS.cv1; if(S){ S.lk=(e.k==='OC'||e.k==='EC')&&!MARS?e.b:0; S.lkd=null; if(S.lk) S.follow=false; zmFbUpd(S); } } dl.style.display='block'; document.body.style.overflow='hidden'; dl.scrollTop=0;
  document.getElementById('rangeSel').style.display=''; document.getElementById('icsBtn').style.display='';
  if(rangeOverride){ RANGE=rangeOverride; try{ localStorage.setItem('phemuRange',RANGE); }catch(_){} }
  if(MARS&&!/^(obs|night)$/.test(RANGE)) RANGE='obs';
  document.getElementById('rangeSel').value=RANGE; pevRealLab(); document.getElementById('speedSel').value=String(SPEED);
  WIDE=RANGE==='evt'?null:wideWin(e); if(WIDE) prepWide(e);
  document.getElementById('zoomSel').style.display=WIDE?'':'none';
  const TAGS={OC:t('Occultation'),EC:t('Éclipse'),TR:t('Transit simple'),GTR:t('Grande Tache Rouge'),JE:t('Éclipse par Jupiter'),JO:t('Occultation par Jupiter')};
  document.getElementById('dTitle').innerHTML=(e.k==='DT'?'':e.f?`<span class="tag t-${e.f}">${ftag(e.f)}</span> `:`<span class="tag t-${e.k}">${TAGS[e.k]}</span> `)+titleHTML(e);
  document.getElementById('dSub').innerHTML=(e.k==='JO'?`${fDate(e.tI)} · ${t('immersion derrière le disque')} ${fTU(e.tI-e.dO*30000)}${e.vI?'':' ('+t('non observable')+')'} · ${t('émersion du disque')} ${fTU(e.tE-e.dO*30000)}${e.vE?'':' ('+t('non observable')+')'}${tzU()}`:e.k==='JE'?`${fDate(dT1(e))} · ${e.tD?t('disparition {0}',fTU(e.fD)):t('disparition cachée derrière le globe')+(jeOccOf(e).im?' · '+t('immersion au bord {0}',fTU(jeOccOf(e).im)):'')} · ${e.tR?t('réapparition {0}',fTU(e.fR)):t('réapparition cachée derrière le globe')+(jeOccOf(e).em?' · '+t('émersion au bord {0}',fTU(jeOccOf(e).em)):'')}${tzU()}`:MARS?mSub(e):e.k==='GTR'?`${fDate(dT1(e))} · ${t('apparition au bord est {0}',fTU(dT1(e)))} · <b>${t('méridien central {0}',fTU(e.tm))}</b> · ${t('disparition au bord ouest {0}',fTU(dT2(e)))}${tzU()}`:`${fDate(dT1(e))} · ${fRg(dT1(e),dT2(e),' → ')}${tzU()}`)+` · ${t('site : {0}',SITE.name)}`;
  const v=e.v;
  let facts=[fact(t('Visibilité depuis {0}',SITE.name),`<span class="tag ${v.c}">${v.t}</span>`)];
  if(e.k==='JE'){ const r=jeFull(e); facts.push(fact(t('Contacts (premier → dernier contact)'),jeFullC(e).map(c=>`${t(c.lab)} : ${fTU(c.t-c.d*30000)} → ${fTU(c.t+c.d*30000)}${c.v?'':' <span class="small">('+t('non observable')+')</span>'}`).join('<br>'))); if(r.k!=='ec'){ const F=jeFC(e); facts.push(fact(t('Satellite invisible'),`${fTU(F.a)} → ${fTU(F.b)} · ${fDur((F.b-F.a)/60000)}`)); } }
  if(e.k==='JO'){ const C=e._je?jeFullC(e._je):[{lab:'immersion derrière le disque',t:e.tI,v:e.vI,d:e.dO},{lab:'émersion du disque',t:e.tE,v:e.vE,d:e.dO}];
    facts.push(fact(t('Contacts (premier → dernier contact)'),C.map(c=>`${t(c.lab)} : ${fTU(c.t-c.d*30000)} → ${fTU(c.t+c.d*30000)}${c.v?'':' <span class="small">('+t('non observable')+')</span>'}`).join('<br>')));
    const nt=jvNote(e); if(nt) facts.push(fact(t('Remarque'),nt)); facts.push(fact(t('Source des heures'),t('calcul de la page (théorie E5)'))); }
  if(e.k==='JE'&&false) facts.push(fact(t('Disparition dans l’ombre'),e.tD?`${fTU(e.fD)}`:t('non visible (derrière le globe)')),
    fact(t('Réapparition'),e.tR?`${fTU(e.fR)}`:t('non visible (derrière le globe)')),
    ...(jeOccOf(e).im?[fact(t('Immersion (entrée derrière le disque)'),`${fTU(jeOccOf(e).im)}`)]:[]),
    ...(jeOccOf(e).em?[fact(t('Émersion (sortie de derrière le disque)'),`${fTU(jeOccOf(e).em)}`)]:[]),
    fact(t('Hauteur de Jupiter'),e.jup.map(a=>nf(a,0)+'°').filter((v,i,a)=>a.indexOf(v)===i).join(' / ')), fact(t('Hauteur du Soleil'),e.sun.map(a=>nf(a,0)+'°').filter((v,i,a)=>a.indexOf(v)===i).join(' / ')),
    fact(t('Source des heures'),t(e.srcd)), fact(t('Diamètre apparent de Jupiter'),nf(2*rjAt(e.tm),1)+'″'));
  else if(MARS) facts.push(...mFacts(e));
  else if(e.k==='GTR') facts.push(fact(t('Visible sur le disque'),`${fRg(dT1(e),dT2(e),' → ')} <span class="small">(${t('bord est → bord ouest')})</span>`), fact(t('Passage au méridien central'),fTU(e.tm)),
    fact(t('Bien placée (±1 h autour du méridien)'),`${fRg(e.tm-3600000,e.tm+3600000,' → ')}`),
    ...(e.nightwin?[fact(t('Visible de nuit depuis {0}',SITE.name),`${fRg(e.nightwin[0],e.nightwin[1],' → ')}`)]:[]),
    fact(t('Hauteur de Jupiter (apparition / méridien / disparition)'),e.jup.map(a=>nf(a,0)+'°').join(' / ')), fact(t('Hauteur du Soleil (apparition / méridien / disparition)'),e.sun.map(a=>nf(a,0)+'°').join(' / ')),
    ...(e.f?[fact(t('Longitude ({0}) au passage',SYSN()),nf(lonOut(spotLon(e.f,e.tm),e.tm),0)+'°'), fact(t('Latitude'),nf(SPOTS[e.f].lat,1)+'°'), fact(t('Dérive'),nf(drOut(SPOTS[e.f].drift),2)+' °/'+t('mois')+' ('+SYSN()+')')]
      :[fact(t('Longitude de la GTR ({0})',SYSN()),nf(lonOut(grsL(e.tm),e.tm),0)+'°')]), fact(t('Diamètre apparent de Jupiter'),nf(2*rjAt(e.tm),1)+'″'));
  else facts.push(fact(t('Hauteur de Jupiter (début / milieu / fin)'),e.jup.map(a=>nf(a,0)+'°').join(' / ')),
    fact(t('Hauteur du Soleil (début / milieu / fin)'),e.sun.map(a=>nf(a,0)+'°').join(' / ')),
    fact(t('Durée'),fDur(e.dur)));
  if(WIDE&&RANGE==='seq'){ const s=seqOf(e); facts.push(fact(t('Séquence de la nuit ({0} → {1})',fTU(s.a),fTU(s.b)),s.list.map(q=>`<a href="#" data-open="${lk(q)}">${title(q)}</a> <span class="small">${q.t1===q.t2?fTU(dT1(q)):fRg(dT1(q),dT2(q),'–')}</span>`).join('<br>'))); }
  if(isGlobe(e)){ const [a,b]=winOf(e); e.mut=mutAll().filter(m=>(m.k==='OC'||m.k==='EC')&&m.t2>a&&m.t1<b);
    if(e.mut.length) facts.push(fact(t('Phénomène mutuel pendant cette période'),e.mut.map(m=>`<a href="#" data-open="${lk(m)}">${title(m)}</a> <span class="small">${fRg(dT1(m),dT2(m),'–')} · ${nf(m.df,0)} % · <span class="tag ${m.v.c}">${m.v.t}</span></span>`).join('<br>'))); }
  if(MARS){} else if(isPlain(e)&&!isJ(e)){ const [a,b]=winOf(e); e.objs=TRL.filter(o=>o.t1<b&&o.t2>a).map(o=>({k:o.sh?'S':'T',s:o.s,t1:o.t1,t2:o.t2,self:o===e}));
    if(e.k==='TR'){ if(e.nightwin) facts.push(fact(t('Observable de nuit depuis {0}',SITE.name),`${fRg(e.nightwin[0],e.nightwin[1],' → ')}`)); facts.push(fact(t('Diamètre apparent de Jupiter'),nf(2*e.rj,1)+'″')); facts.push(fact(t('Source des heures'),t(e.srcd))); const f5=e5Fact(e); if(f5) facts.push(f5); }
    const oth=e.objs.filter(o=>!o.self); facts.push(fact(e.k==='TR'?t('Autres objets sur le disque'):t('Satellites / ombres sur le disque'),oth.length?oth.map(o=>`${dtObjTxt(o)} <span class="small">${fRg(dT1(o),dT2(o),'–')}</span>`).join('<br>'):t('aucun')));
  }
  else if(e.k!=='DT'&&!isJ(e)){
    facts.push(fact(t('Chute d’éclat (les deux satellites)'),`${nf(e.df,0)} % <span class="small">· Δm ${nf(e.dm,2)} mag</span>`));
    facts.push(fact(t('Paramètre d’impact'),nf(e.imp,3)));
    facts.push(fact(t('Distance de {0} au centre de Jupiter',NAMES[e.b]),nf(e.dc,1)+'″'));
    facts.push(fact(t('Distance au limbe de Jupiter'),e.dl<0?t('devant le disque'):nf(e.dl,1)+'″'));
    facts.push(fact(t('Diamètre apparent de Jupiter'),nf(2*e.rj,1)+'″'));
    if(e.hidp) facts.push(fact(t('Partiellement masqué par Jupiter'),hidTxt(e)));
    facts.push(fact(t('Source des valeurs'),t(e.srcd||e.src))); const f5=e5Fact(e); if(f5) facts.push(f5);
  } else if(e.k==='DT'){
    if(e.nightwin) facts.push(fact(t('Observable de nuit depuis {0}',SITE.name),`${fRg(e.nightwin[0],e.nightwin[1],' → ')}`));
    facts.push(fact(t('Diamètre apparent de Jupiter'),nf(2*e.rj,1)+'″'));
    facts.push(fact(t('Phases du double transit'),e.cats.map(c=>`${CATTXT[c]} <span class="small">${(e.cseg[c]||[]).map(([a,b])=>fRg(a,b,'–')).join(', ')}</span>`).join('<br>')));
    facts.push(fact(t('Objets sur le disque'),e.objs.map(o=>`${dtObjTxt(o)} <span class="small">${fRg(dT1(o),dT2(o),'–')}</span>`).join('<br>')));
  }
  facts.splice(Math.min(1,facts.length),0,dispFact(...winOf(e))); facts.push(phemuFact(e),wxFact(e.t1-1800000,e.t2+1800000));
  document.getElementById('dFacts').innerHTML=facts.join(''); factFill();
  document.querySelectorAll('#dFacts a[data-open]').forEach(a=>a.onclick=ev=>{ ev.preventDefault(); openDetail(LK[+a.dataset.open]); });
  document.getElementById('grsRow').style.display = (!MARS&&(isGlobe(e)||WIDE))?'flex':'none';
  if(isGlobe(e)||WIDE) syncGRSInputs();
  if(WIDE){
    const [wa,wb]=WIDE; sl.min=0; sl.max=Math.round((wb-wa)/60000); sl.step='any';
    sl.value=Math.max(0,Math.round((e.t1-5*60000-wa)/60000)); // départ 5 min avant le début du phénomène
    document.getElementById('v1t').textContent=t('Système de Jupiter (satellites, ombres, taches)');
    document.getElementById('v2t').textContent=t('Chronologie de la plage (cliquez pour vous y placer)'); document.getElementById('v2t').setAttribute('data-tzt',''); tzTitles();
    document.getElementById('dNote').innerHTML=(RANGE==='obs'&&!obsWin(e)?'<b>'+t('Jupiter n’est pas observable cette nuit-là depuis ce site : la nuit entière est affichée.')+'</b> ':'')+t('Plage élargie : le globe montre tous les satellites, leurs ombres et les taches affichées ; le gros plan bascule sur le phénomène mutuel en cours dès que le curseur y entre. Satellites hors du disque placés par la méthode simplifiée (≈ 0,1 rayon de Jupiter) ; heures des transits de l’IMCCE.');
  } else if(isGlobe(e)){
    const [wa,wb]=winOf(e); sl.min=0; sl.max=Math.round((wb-wa)/60000); sl.step='any';
    sl.value=Math.max(0,Math.round((e.t1-5*60000-wa)/60000)); // départ 5 min avant le début du phénomène
    document.getElementById('v1t').textContent=t('Globe de Jupiter (satellites et ombres)');
    document.getElementById('v2t').textContent=t('Chronologie des transits'); document.getElementById('v2t').setAttribute('data-tzt',''); tzTitles();
    document.getElementById('dNote').innerHTML=(e.k==='JO'?t('Faites glisser le curseur pour voir le satellite passer derrière le disque de Jupiter puis en ressortir (de 15 min avant à 15 min après). Positions des satellites calculées (méthode simplifiée).'):e.k==='JE'?t('Faites glisser le curseur pour voir le satellite s’éteindre ou se rallumer en entrant dans l’ombre de Jupiter ou en en sortant (de 15 min avant à 15 min après). Positions des satellites calculées (méthode simplifiée).'):e.k==='GTR'&&e.f?t('Faites glisser le curseur pour suivre la rotation de Jupiter : {0} apparaît au bord est (gauche) et disparaît au bord ouest (droite). Satellites sur le disque placés par interpolation ; ombres calculées par projection sur le globe.',spotName(e.f)):e.k==='GTR'?t('Faites glisser le curseur pour suivre la rotation de Jupiter, de l’apparition de la GTR au bord est (gauche) à sa disparition au bord ouest (droite). Satellites sur le disque placés par interpolation ; ombres calculées par projection sur le globe.'):e.k==='TR'?t('Faites glisser le curseur pour suivre le transit (de 15 min avant à 15 min après). Satellites placés par interpolation entre l’entrée et la sortie du disque ; ombres calculées par projection sur le globe.'):t('Faites glisser le curseur pour suivre le phénomène (de 15 min avant à 15 min après).'))+' '+t('Les ombres sont en noir, les satellites en couleur, la Grande Tache Rouge en rouge brique (position réglable ci-dessus). Schéma calculé (théorie E5), équateur de Jupiter horizontal, Nord en haut, Ouest à droite.');
  } else {
    sl.min=-e.half; sl.max=e.half; sl.step='any'; sl.value=Math.max(-e.half,Math.min(e.half,(e.t1-5*60000-e.tm)/60000)); // 5 min avant le début
    curve=[]; for(let m=-e.half;m<=e.half;m+=0.5) curve.push([m,lossAt(e,m)]);
    document.getElementById('v1t').textContent= e.k==='OC'?t('Gros plan : {0} passe devant {1}',NAMES[e.a],NAMES[e.b]):t('Gros plan : l’ombre {0} sur {1}',NAMES_DE[e.a],NAMES[e.b]);
    document.getElementById('v2t').removeAttribute('data-tzt'); document.getElementById('v2t').textContent= e.k==='OC'?t('Courbe de lumière (flux combiné des deux satellites)'):t('Courbe de lumière (flux {0})',NAMES_DE[e.b]);
    document.getElementById('dNote').innerHTML=t('Faites glisser le curseur pour suivre le phénomène de {0} min avant à {0} min après le maximum.',e.half)+' '+t('Schéma et courbe calculés avec la théorie E5.')+(e.src==='IMCCE'?' '+t('Les heures, l’impact et la chute d’éclat affichés sont ceux de l’IMCCE (léger écart possible avec le schéma).'):'')+' '+(e.k==='EC'?t('Ombre pure (umbra) en noir, pénombre en dégradé.')+' ':'')+t('Équateur de Jupiter horizontal, Nord en haut, Ouest à droite.');
  }
  document.getElementById('v3t').textContent=t('Configuration générale');
  MOBFIX=0; requestAnimationFrame(fitMob);
}
/* smartphone : hauteurs des 4 cadres calculées pour tenir dans l'écran sous l'en-tête et la barre de lecture */
let MHc=null;
let MOBFIX=0;
// smartphone : tout le haut de la fiche (titre, lecture, 4 graphiques) doit tenir dans l'écran → on mesure et on corrige
// sur smartphone, on fait défiler la fiche pour que la barre de lecture soit tout en haut (le titre reste accessible en remontant)
function barTop(){ if(!document.body.classList.contains('mobile')){ dl.scrollTop=0; return; }
  const s=document.querySelector('#detail .slider'); dl.scrollTop=0; dl.scrollTop=Math.max(0,s.getBoundingClientRect().top-dl.getBoundingClientRect().top); }
function fitMob(){ barTop(); drawDetail(); let m2=mobH(); if(JSON.stringify(m2)!==JSON.stringify(MHc)){ MHc=m2; drawDetail(); }
  if(!MHc){ dl.scrollTop=0; return; }
  barTop();
  for(let k=0;k<3;k++){ const v=document.getElementById('cv4').closest('.viz').getBoundingClientRect(), lim=dl.getBoundingClientRect().bottom-4, ov=v.bottom-lim;
    if(ov<=1) break; MOBFIX+=ov+2; MHc=mobH(); drawDetail(); barTop(); }
  barTop(); }
function mobH(){
  if(!document.body.classList.contains('mobile')) return null;
  const g=document.querySelector('#detail .dgrid'), v=document.querySelector('#detail .viz');
  const sb=document.querySelector('#detail .slider'), top=g.getBoundingClientRect().top-sb.getBoundingClientRect().top, ov=Math.max(24,v.offsetHeight-cv1.offsetHeight)+6;
  const avail=dl.clientHeight-top-4*ov-14;
  const W=cv1.clientWidth||300;
  const ww=cur&&(()=>{ try{ const [a,b]=winOf(cur); return !!(wxAt(a)||wxAt(b)||wxAt((a+b)/2)); }catch(_){ return false; } })();
  const av=avail-MOBFIX;
  const mf=MOBFIX>0?0.78:1; let c1=Math.min(W*0.85,Math.max(120*mf,av*(ww?0.38:0.42))), c2=Math.max(60*mf,av*(ww?0.19:0.22)), c3=Math.max(48*mf,av*(ww?0.15:0.17)), c4=Math.max((ww?108:64)*mf,av*(ww?0.28:0.19));
  const s=avail/(c1+c2+c3+c4); if(s>1){ c2*=s; c3*=s; c4*=s; c2=Math.min(c2,170); c3=Math.min(c3,170); c4=Math.min(c4,130); }
  return {c1:Math.round(c1),c2:Math.round(c2),c3:Math.round(c3),c4:Math.round(c4)};
}
function altAt(e,ts){ return altOf(ts); }
function winOf(e){ if(WIDE&&e===cur) return WIDE; if(e.k==='DT') return e.frames?[e.fs, e.fs+(e.frames.length-1)*e.fstep]:[e.t1-20*60000,e.t2+20*60000];
  if(e.k==='TR') return [e.t1-15*60000, e.t2+15*60000]; if(e.k==='GTR'||isJ(e)) return [e.t1-15*60000, e.t2+15*60000];
  return [e.tm-e.half*60000, e.tm+e.half*60000]; }
function skyCol(s){ return s>-0.8?'#4a5a86': s>-6?'#30406c': s>-12?'#22305a':'#0a1024'; }
function drawAlt(e,ts,cvId,win,HH){
  const [ta,tb]=win||winOf(e); const hasWx=!!(wxAt(ta)||wxAt(tb)||wxAt((ta+tb)/2));
  const c=document.getElementById(cvId||'cv4'); const {x,w,h}=fitCanvas(c,HH||((MHc&&!cvId)?MHc.c4:(hasWx?186:115)));
  /* Jupiter cette nuit, sur ordinateur (graphique à côté du globe) : les lignes météo prennent environ 40 % de la hauteur, valeurs inscrites */
  const MINI=cvId==='fsAlt';   /* petit graphique du plein écran : lignes météo sans chiffres, ligne d’infos à part (au-dessus du graphique) */
  const BIG=(hasWx&&cvId==='jnAlt'&&!document.body.classList.contains('mobile')&&h>=240)||(hasWx&&MINI);
  const BIGL=BIG?(MINI?['☁ '+t('hauts'),'☁ '+t('moyens'),'☁ '+t('bas'),t('pluie'),t('humidité'),t('rafales'),t('brouillard'),t('jet')]:['☁ '+t('hauts'),'☁ '+t('moyens'),'☁ '+t('bas'),t('pluie'),t('humidité %'),t('rafales km/h'),t('brouillard'),t('jet m/s')]):null;
  const BIGF=BIG?Math.max(MINI?9.5:9,Math.min(12.5,(Math.round(h*0.40)-8)/8*0.82*0.72)):0; if(BIG) x.font=BIGF+'px system-ui';
  const pl=BIG?Math.max(66,Math.ceil(Math.max(...BIGL.map(s=>x.measureText(s).width)))+10):MHc?40:50,pr=12,pt=hasWx?(BIG?Math.round(h*0.40):MHc?51:78):10,pb=22;
  const n=60, smp=[]; for(let k=0;k<=n;k++){ const t=ta+(tb-ta)*k/n; smp.push([t,altAt(e,t)]); }
  const js=smp.map(p=>p[1].j); let lo=Math.min(-10,Math.floor((Math.min(...js)-4)/10)*10), hi=Math.max(20,Math.ceil((Math.max(...js)+4)/10)*10);
  const X=t=>pl+(t-ta)/(tb-ta)*(w-pl-pr), Y=a=>pt+(hi-a)/(hi-lo)*(h-pt-pb); c._geo={ta,tb,pl,pr,w};
  x.fillStyle='#03050c'; x.fillRect(0,0,w,h);
  for(let k=0;k<n;k++){ x.fillStyle=skyCol(smp[k][1].s); x.fillRect(X(smp[k][0]),pt,X(smp[k+1][0])-X(smp[k][0])+0.8,h-pt-pb); }
  // sol sous l'horizon
  x.fillStyle='rgba(30,22,10,.85)'; x.fillRect(pl,Y(0),w-pl-pr,Y(lo)-Y(0));
  x.font='11px system-ui'; x.textAlign='right'; x.fillStyle='#9aa7c7';
  const stA=(h-pt-pb)/((hi-lo)/10)<14?20:10;
  for(let a=lo;a<=hi;a+=10){ if(a%stA) continue; x.strokeStyle=a===0?'#d9b36c':'rgba(255,255,255,.10)'; x.beginPath(); x.moveTo(pl,Y(a)); x.lineTo(w-pr,Y(a)); x.stroke(); x.fillText(a+'°',pl-5,Y(a)+4); }
  x.setLineDash([4,4]); x.strokeStyle='rgba(255,210,122,.55)'; x.beginPath(); x.moveTo(pl,Y(JMIN)); x.lineTo(w-pr,Y(JMIN)); x.stroke(); x.setLineDash([]);
  x.textAlign='left'; x.fillStyle='#d9b36c'; x.fillText(t('horizon'),pl+4,Y(0)+13);
  if(hasWx&&BIG){ // grandes lignes : une colonne par heure, comme « Conditions cette nuit »
    const NR=8, step=(pt-8)/NR, rh=Math.max(8,step*0.82), y0=4, H1=3600000, cols=[];
    for(let q=Math.floor(ta/H1)*H1;q<tb;q+=H1){ const a0=Math.max(ta,q), b0=Math.min(tb,q+H1); if(b0<=a0) continue; cols.push([a0,b0,wxAt(q+H1/2)]); }
    const fs=BIGF; x.font=fs+'px system-ui'; x.textBaseline='middle';
    const keys=[['ch'],['cm'],['cl'],['rain'],['hu'],['g'],['fog'],['j']];
    cols.forEach(([a0,b0,ww])=>{ const x0=X(a0), dx=Math.max(1,X(b0)-x0-1), cx=x0+dx/2, roomy=dx>=(fs*1.6);
      keys.forEach(([k],i)=>{ const y=y0+i*step; let col='#1b2340', txt=null, dark=false;
        if(ww){ if(k==='ch'||k==='cm'||k==='cl'){ const v=ww[k]; col=v==null?'#1b2340':`rgba(215,222,236,${(0.06+0.88*v/100).toFixed(2)})`; }
          else if(k==='rain'){ col=rainCol(ww); const rv=rainCell(ww); if(rv!=null){ txt=String(rv); dark=rainV(ww)>60; } }
          else if(k==='hu'){ col=humCol(ww.hu); if(ww.hu!=null){ txt=String(Math.round(ww.hu)); dark=ww.hu>=85; } }
          else if(k==='g'){ col=windCol(ww); if(ww.g!=null){ txt=String(Math.round(ww.g)); dark=true; } }
          else if(k==='fog'){ col=fogCol(ww); if(fogLev(ww)>0){ txt='≋'; dark=fogLev(ww)===2; } }
          else if(k==='j'){ col=jetCol(ww.j); if(ww.j!=null){ txt=String(Math.round(ww.j)); dark=true; } } }
        x.fillStyle=col; x.fillRect(x0+0.5,y,dx,rh);
        if(txt!=null&&roomy&&!MINI){ x.textAlign='center'; x.fillStyle=dark?'#0b1020':'#e8f4f2'; x.fillText(txt,cx,y+rh/2+0.5); } }); });
    x.textAlign='right'; x.fillStyle='#9aa7c7';
    const lab=MINI?BIGL.slice(0,8):['☁ '+t('hauts'),'☁ '+t('moyens'),'☁ '+t('bas'),t('pluie'),t('humidité %'),t('rafales km/h'),t('brouillard'),t('jet m/s')];
    { const sw=wxSwitchAt(ta,tb); if(sw){ x.fillStyle='rgba(255,255,255,.55)'; x.fillRect(Math.round(X(sw))-0.5,y0+3*step-1,1,rh+2); } }   /* repère : modèle fin (mm) → risque ECMWF (%) */
    lab.forEach((s,i)=>x.fillText(s,pl-4,y0+i*step+rh/2)); x.textBaseline='alphabetic'; }
  else if(hasWx){ // trois couches nuageuses (hautes, moyennes, basses) + jet-stream, heure par heure
    const rh=MHc?5:8, gap=MHc?6:9, rows=[['ch',2],['cm',2+gap],['cl',2+2*gap]], jy=2+rows.length*gap+1;
    for(let k=0;k<n;k++){ const w=wxAt((smp[k][0]+smp[k+1][0])/2); if(!w) continue; const x0=X(smp[k][0]), dx=X(smp[k+1][0])-x0+0.6;
      for(const [key,y] of rows){ const v=w[key]; x.fillStyle=v==null?'#1b2340':`rgba(215,222,236,${(0.06+0.88*v/100).toFixed(2)})`; x.fillRect(x0,y,dx,rh); }
      x.fillStyle=rainCol(w); x.fillRect(x0,jy,dx,rh-2); x.fillStyle=humCol(w.hu); x.fillRect(x0,jy+gap,dx,rh-2); x.fillStyle=windCol(w); x.fillRect(x0,jy+2*gap,dx,rh-2); x.fillStyle=fogCol(w); x.fillRect(x0,jy+3*gap,dx,rh-2); x.fillStyle=jetCol(w.j); x.fillRect(x0,jy+4*gap,dx,rh-2); }
    x.font=(MHc?'7':'9')+'px system-ui'; x.textAlign='right'; x.fillStyle='#9aa7c7'; x.textBaseline='middle';
    rows.forEach(([key,y],i)=>x.fillText('☁ '+[t('hauts'),t('moyens'),t('bas')][i],pl-4,y+rh/2)); x.fillText(t('pluie'),pl-4,jy+(rh-2)/2); x.fillText(t('humidité'),pl-4,jy+gap+(rh-2)/2); x.fillText(t('rafales'),pl-4,jy+2*gap+(rh-2)/2); x.fillText(t('brouillard'),pl-4,jy+3*gap+(rh-2)/2); x.fillText(t('jet'),pl-4,jy+4*gap+(rh-2)/2); x.textBaseline='alphabetic'; }
  x.strokeStyle='#ffd27a'; x.lineWidth=2.2; x.beginPath(); smp.forEach(([t,v],k)=>{ k?x.lineTo(X(t),Y(v.j)):x.moveTo(X(t),Y(v.j)); }); x.stroke(); x.lineWidth=1;
  // graduations horaires
  x.fillStyle='#9aa7c7'; x.textAlign='center'; const st=tickStep((tb-ta)/60000,w-pl-pr);
  for(let t=Math.ceil(ta/st)*st;t<=tb;t+=st) x.fillText(fTime(t),X(t),h-6);
  // curseur
  const v=altAt(e,ts); const cx=X(ts), cy=Y(v.j);
  x.strokeStyle='#fff'; x.beginPath(); x.moveTo(cx,hasWx?0:pt); x.lineTo(cx,h-pb); x.stroke();
  x.fillStyle=v.j<0?'#ff6b6b':v.j<JMIN?'#f2c94c':'#4fd18b'; x.beginPath(); x.arc(cx,cy,5,0,7); x.fill(); x.strokeStyle='#03050c'; x.stroke();
  const dsp=dispAt(v.j), ww=wxAt(ts);
  const p1=t('Jupiter {0}° · Soleil {1}°',nf(v.j,1),nf(v.s,0)), p2=(dsp!==null?t('dispersion {0}″',nf(dsp,1)):'')+(ww&&ww.c!=null?(dsp!==null?' · ':'')+`☁ ${Math.round(ww.c)} %`:'')+(ww&&rainV(ww)!=null?' · '+t('pluie {0}',rainTxt(ww)):'')+(ww&&ww.hu!=null?' · '+t('humidité {0}',humTxt(ww.hu)):'')+(ww&&ww.te!=null?' · '+t('t° {0}',tempTxt(ww)):'')+(fogLev(ww)>0?' · 🌫 '+fogTxt(ww):'')+(ww&&ww.g!=null?' · '+t('rafales {0} km/h',f0(ww.g)):'');
  x.font=(MHc?'bold 11px':'bold 12px')+' system-ui';
  const one=p1+(p2?' · '+p2:''); if(MINI){ const ds=dsp!==null?t('dispersion {0}″',nf(dsp,1)):''; let wx=p2; if(ds) wx=wx.slice(ds.length).replace(/^ · /,''); c._info=[p1+(ds?' · '+ds:''),wx]; return; } const lines=x.measureText(one).width<=w-pl-pr-20?[one]:(p2?[p1,p2]:[p1]);
  const tw=Math.max(...lines.map(s=>x.measureText(s).width)), lh=MHc?12:14; let lx=cx+9; if(lx+tw>w-pr) lx=cx-9-tw; lx=Math.max(2,Math.min(lx,w-pr-tw));
  let ly=Math.max(pt+12,Math.min(h-pb-6-(lines.length-1)*lh,cy-8));
  x.textAlign='left'; x.lineWidth=3.5; x.strokeStyle='rgba(3,5,12,.9)';
  lines.forEach((s,k)=>{ x.strokeText(s,lx,ly+k*lh); x.fillStyle='#fff'; x.fillText(s,lx,ly+k*lh); }); x.lineWidth=1;
}
function sliderTime(){ const e=cur, m=+sl.value; return (isGlobe(e)||WIDE)? winOf(e)[0]+m*60000 : e.tm+m*60000; }
/* ---------- plage élargie : ±1 h, ±2 h, séquence de phénomènes enchaînés ---------- */
function seqOf(e){ if(e._seq&&e._seqK===SITE.tz) return e._seq; e._seqK=SITE.tz;
  const A0=nightStartOf(e.tm), B0=A0+DAY, G=45*60000;
  const pool=(e.gen?GEN.ev:EV).filter(q=>(q.k==='OC'||q.k==='EC'||q.k==='TR'||q.k==='DT'||isJ(q))&&q.t2>A0&&q.t1<B0);
  let a=e.t1,b=e.t2,ch=true; const S=new Set([e]);
  while(ch){ ch=false; for(const q of pool){ if(S.has(q)) continue; if(q.t1<=b+G&&q.t2>=a-G){ S.add(q); a=Math.min(a,q.t1); b=Math.max(b,q.t2); ch=true; } } }
  e._seq={a:Math.max(a,A0),b:Math.min(b,B0),list:[...S].sort((p,q)=>p.t1-q.t1)}; return e._seq; }
function seqWorth(e){ const s=seqOf(e); return s.list.filter(q=>q.k!=='DT').length>=3; }
// plage où Jupiter est observable cette nuit-là (Soleil sous −12°, ou −6° avec le filtre « crépuscule nautique », et Jupiter au-dessus de la hauteur minimale)
function obsWin(e){ const A=nightStartOf(e.tm), B=A+DAY, sMax=sunLim(), st=5*60000; let best=null, cur0=null;
  for(let q=A;q<=B;q+=st){ const v=altAt(e,q), ok=v.s<sMax&&v.j>JMIN;
    if(ok&&cur0===null) cur0=q; if((!ok||q+st>B)&&cur0!==null){ const seg=[cur0,ok?q:q-st]; if(!best||(seg[1]-seg[0])>(best[1]-best[0])) best=seg; cur0=null; } }
  return best&&best[1]>best[0]?best:null; }
function wideWin(e){ if(RANGE==='night'){ const A=nightStartOf(e.tm); return [A,A+DAY]; }
  if(RANGE==='obs'){ const w=obsWin(e); if(w) return w; const A=nightStartOf(e.tm); return [A,A+DAY]; }
  if(RANGE==='h1') return [e.t1-3600000,e.t2+3600000]; if(RANGE==='h2') return [e.t1-7200000,e.t2+7200000];
  const s=seqOf(e); return [s.a-15*60000,s.b+15*60000]; }
// intervalle où le satellite est réellement dans l'ombre de Jupiter.
// Quand une seule des deux heures est connue, l'autre bout est masqué par le disque : avant l'opposition le satellite
// disparaît dans l'ombre puis passe derrière Jupiter (il en ressort éclairé) ; après l'opposition il sort de derrière
// Jupiter déjà dans l'ombre, puis réapparaît. On borne donc l'éclipse au passage derrière le disque (recherche sur 6 h : les plus longues éclipses de Callisto dépassent 4 h).
function jeInt(r){ if(r._iv) return r._iv; const s=r[0], D=r[1], R=r[2]; let a=D, b=R;
  const hid=ts=>{ const o=moonsLow(ts)[s-1]; return o.z>0 && o.x*o.x+(o.y*FLAT)**2<1; };
  if(D!=null&&R==null){ b=D; const lim=D+6*3600000; while(b<lim&&!hid(b)) b+=60000; }
  if(R!=null&&D==null){ a=R; const lim=R-6*3600000; while(a>lim&&!hid(a)) a-=60000; }
  return (r._iv=[a,b]); }
/* moment observable quand un bout de l’éclipse est caché : émersion (sortie de derrière le disque, satellite éclairé) ou immersion (entrée derrière le disque) */
function jeOcc(r){ if(r._oc) return r._oc; const s=r[0], [a,b]=jeInt(r), hid=ts=>{ const o=moonsLow(ts)[s-1]; return o.z>0&&o.x*o.x+(o.y*FLAT)**2<1; }; let em=null, im=null;
  if(r[2]==null){ let q=b; const lim=b+5*3600000; while(q<lim&&hid(q)) q+=30000; if(q<lim&&q>b) em=q; }
  if(r[1]==null){ let q=a; const lim=a-5*3600000; while(q>lim&&hid(q)) q-=30000; if(q>lim&&q<a) im=q; }
  return (r._oc={im,em}); }
function jeOccOf(e){ const r=D.je.find(r=>r[0]===e.s&&(r[1]??null)===(e.tD??null)&&(r[2]??null)===(e.tR??null)); if(!r) return {im:null,em:null}; const o=jeOcc(r), d=durTyp('OC',e.s)*30000;   /* affichage : premier contact avec le bord */
  return {im:o.im!=null?o.im-d:null, em:o.em!=null?o.em-d:null}; }
/* éclipse par Jupiter et passage derrière le disque, réunis : contacts observables et cachés, durée où le satellite est invisible.
   ecoc : éclipse puis occultation (avant l'opposition) ; ocec : occultation puis éclipse (après) ; ec : éclipse seule (ombre hors du disque).
   Heures au centre du satellite ; d = durée du contact (premier au dernier contact), en minutes. */
function jeFull(e){ if(e._jf) return e._jf; const s=e.s, hid=ts=>{ const o=moonsLow(ts)[s-1]; return o.z>0&&o.x*o.x+(o.y*FLAT)**2<1; };
  const find=(t0,dir,pred,lim=6*3600000)=>{ let q=t0, n=0; while(n*60000<lim&&!pred(q)){ q+=dir*60000; n++; } if(!pred(q)) return null; let lo=q-dir*60000, hi=q; for(let k=0;k<10;k++){ const m=(lo+hi)/2; if(pred(m)) hi=m; else lo=m; } return Math.round(hi); };
  const dO=durTyp('OC',s), dD=e.dD||durTyp('ÉC',s), dR=e.dR||durTyp('ÉC',s); let r;
  if(e.tD!=null&&e.tR==null){ const im=find(e.tD,1,hid), em=im!=null?find(im,1,q=>!hid(q)):null;
    r={k:'ecoc',a:e.tD,b:em??im??e.tD,segS:[e.tD,im??e.tD],segD:im!=null?[im,em??im]:null,C:[{lab:'entrée dans l’ombre',t:e.tD,v:1,d:dD},{lab:'immersion derrière le disque',t:im,v:0,d:dO},{lab:'sortie de l’ombre',t:null,v:0,d:dR,sx:1},{lab:'émersion du disque',t:em,v:1,d:dO}]}; }
  else if(e.tD==null&&e.tR!=null){ const em=find(e.tR,-1,hid), im=em!=null?find(em,-1,q=>!hid(q)):null;
    r={k:'ocec',a:im??em??e.tR,b:e.tR,segD:em!=null?[im??em,em]:null,segS:[em??e.tR,e.tR],C:[{lab:'immersion derrière le disque',t:im,v:1,d:dO},{lab:'entrée dans l’ombre',t:null,v:0,d:dD,sx:-1},{lab:'émersion du disque',t:em,v:0,d:dO},{lab:'sortie de l’ombre',t:e.tR,v:1,d:dR}]}; }
  else r={k:'ec',a:e.tD??e.t1,b:e.tR??e.t2,segS:[e.tD??e.t1,e.tR??e.t2],segD:null,C:[{lab:'entrée dans l’ombre',t:e.tD,v:1,d:dD},{lab:'sortie de l’ombre',t:e.tR,v:1,d:dR}]};
  r.C=r.C.filter(c=>c.t!=null||c.sx); return (e._jf=r); }
/* contact caché avec l'ombre (le satellite est déjà derrière le disque) : calculé à la demande (lumière du satellite) */
function jeFullC(e){ const r=jeFull(e); for(const c of r.C){ if(!c.sx||c.t!=null) continue; try{ const [p,q]=r.segD||[r.a,r.b], lit=ts=>satLight(e.s,ts)>0.5;
      if(c.sx>0){ let ts=p; while(ts<q&&!lit(ts)) ts+=60000; if(ts<q){ let lo=ts-60000, hi=ts; for(let k=0;k<8;k++){ const m=(lo+hi)/2; if(lit(m)) hi=m; else lo=m; } c.t=Math.round(hi); } }
      else { let ts=q; while(ts>p&&!lit(ts)) ts-=60000; if(ts>p){ let lo=ts, hi=ts+60000; for(let k=0;k<8;k++){ const m=(lo+hi)/2; if(lit(m)) lo=m; else hi=m; } c.t=Math.round(lo); } } }catch(_){} }
  return r.C.filter(c=>c.t!=null); }
/* même vue, heures affichées au premier contact de chaque phase (convention IMCCE) : début de l'entrée dans l'ombre, de l'immersion, de l'émersion, de la sortie de l'ombre */
function jeFC(e){ if(e._jfc) return e._jfc; const r=jeFull(e), C=r.C.filter(c=>c.t!=null), sh=ts=>{ if(ts==null) return ts; const c=C.find(c=>Math.abs(c.t-ts)<1000); return c?ts-c.d*30000:ts; };
  return (e._jfc={a:sh(r.a),b:sh(r.b),segS:r.segS&&r.segS.map(sh),segD:r.segD&&r.segD.map(sh),k:r.k}); }
/* éclipse et occultation réunies : les trois instants, au premier contact, le contact non observable signalé */
function jeSteps(e){ try{ return jeFullC(e).slice().sort((a,b)=>a.t-b.t).map(c=>`${t(c.lab)} ${fTUp(c.t-c.d*30000)}`+(c.v?'':` (${t('non observable')})`)).join(' · '); }catch(_){ return ''; } }
function jeName(e){ const k=jeFull(e).k; return k==='ecoc'?t('Éclipse puis occultation {0} par Jupiter',NAMES_DE[e.s]):k==='ocec'?t('Occultation puis éclipse {0} par Jupiter',NAMES_DE[e.s]):t('Éclipse {0} par Jupiter',NAMES_DE[e.s]); }
/* barre d'un phénomène JE (événements de la nuit) : ombre (gris), derrière le disque (bleu gris), contacts observables (pleins) et cachés (creux) */
function jeBar(x,X,q,y,bh){ const r=jeFC(q), seg=(p,c)=>{ if(!p) return; const a=X(p[0]), b=Math.max(X(p[1]),a+2); x.fillStyle=c; x.fillRect(a,y-bh/2,b-a,bh); };
  seg(r.segS,'#4a5370'); seg(r.segD,'#7f9cc9');
  const rr=Math.max(2.5,bh*0.36); for(const c of jeFullC(q)){ const xx=X(c.t-c.d*30000); x.beginPath(); x.arc(xx,y,rr,0,7); if(c.v){ x.fillStyle='#ffffff'; x.fill(); } else { x.fillStyle='#0b1024'; x.fill(); x.strokeStyle='#9aa7c7'; x.lineWidth=1.2; x.stroke(); x.lineWidth=1; } } }
/* ---------- occultations par Jupiter (calcul de la page : centre du satellite derrière le limbe) ---------- */
const JOV=[0,1.0,0.8,0.65,0.5];   /* borne de la vitesse apparente en x de chaque satellite (rayons de Jupiter par heure) : pas adaptatif loin du disque */
function joHid(s,ts){ const o=moonsLow(ts)[s-1]; return o.z>0&&o.x*o.x+(o.y*FLAT)**2<1; }
function joScan(a,b){ const out=[], A=a-12*3600000, B=b+12*3600000;
  const hidO=o=>o.z>0&&o.x*o.x+(o.y*FLAT)**2<1;
  for(let s=1;s<=4;s++){ let q=A, o=moonsLow(q)[s-1], prev=hidO(o), tI=null;
    while(q<B){ const far=Math.abs(o.x)-1.1, st=far>0?Math.max(300000,far/JOV[s]*3600000):300000, n=q+st, on=moonsLow(n)[s-1], h=hidO(on); o=on;
      if(h!==prev){ let lo=q, hi=n; for(let k=0;k<14;k++){ const m=(lo+hi)/2; if(joHid(s,m)===h) hi=m; else lo=m; } const tc=Math.round(hi/1000)*1000;
        if(h) tI=tc; else if(tI!=null){ if(tc>=a&&tI<b) out.push([s,tI,tc]); tI=null; } }
      prev=h; q=n; } }
  return out.sort((x,y)=>x[1]-y[1]); }
/* événements « occultation par Jupiter » : tD / tR = immersion / émersion quand elles sont observables (satellite éclairé), null quand le satellite est dans l'ombre */
/* éclairé ? sans calcul coûteux quand c'est possible : loin de toute éclipse listée, le satellite est éclairé ; dans une éclipse dont les deux contacts sont connus, il est dans l'ombre entre les deux ;
   sinon (contact d'éclipse caché) calcul complet. Une éclipse non listée (entièrement cachée derrière le disque) se produit pendant l'occultation : ses contacts n'y changent rien. */
function joLitF(L,s){ const JE=L?L.filter(e=>e.k==='JE'&&e.s===s):null, J0=JE&&JE.length?Math.min(...JE.map(e=>e.tm))-86400000:Infinity, J1=JE&&JE.length?Math.max(...JE.map(e=>e.tm))+86400000:-Infinity;   /* seulement là où la liste des éclipses existe */
  return ts=>{ if(JE&&ts>J0&&ts<J1){ const c=JE.filter(e=>Math.abs(e.tm-ts)<6*3600000); if(!c.length) return true; if(c.every(e=>e.tD!=null&&e.tR!=null)) return !c.some(e=>ts>e.tD&&ts<e.tR); }
    try{ return satLight(s,ts)>0.5; }catch(_){ return true; } }; }
function joEvents(a,b,extra,EVL){ const L=[], LF=[0,1,2,3,4].map(s=>s?joLitF(EVL,s):null);
  for(const [s,tI,tE] of joScan(a,b)){ const lit=LF[s], vI=lit(tI-60000)?1:0, vE=lit(tE+60000)?1:0; if(!vI&&!vE) continue;   /* entièrement dans l'ombre : rien à observer */
    const dO=durTyp('OC',s); L.push(Object.assign({k:'JO',s,tI,tE,vI,vE,dO,tD:vI?tI:null,tR:vE?tE:null,t1:tI,t2:tE,f1:tI,f2:tE,tm:(tI+tE)/2,dur:(tE-tI)/60000},extra||{})); }
  return L; }
/* éclipse et occultation qui s'enchaînent sans que le satellite réapparaisse entre les deux */
function joPair(L){ const JO=L.filter(e=>e.k==='JO'); for(const o of JO) o._je=null;
  for(const e of L){ if(e.k!=='JE') continue; e._jo=null; let p=null;
    if(e.tD!=null&&e.tR==null) p=JO.filter(o=>o.s===e.s&&!o.vI&&o.tI>=e.tD-60000&&o.tI<e.tD+10*3600000).sort((x,y)=>x.tI-y.tI)[0];
    else if(e.tD==null&&e.tR!=null) p=JO.filter(o=>o.s===e.s&&!o.vE&&o.tE<=e.tR+60000&&o.tE>e.tR-10*3600000).sort((x,y)=>y.tE-x.tE)[0];
    if(p){ e._jo=p; p._je=e; } } }
/* liste et calendrier : la ligne réunie seulement quand les deux cases sont cochées ; sinon chaque phénomène avec ses vrais instants */
function jeComb(){ try{ return F.types.has('JE')&&F.types.has('JO'); }catch(_){ return true; } }
function jeSolo(e){ if(e._js) return e._js; const C=jeFullC(e), g=l=>(C.find(c=>c.lab===l)||{}).t, r=jeFull(e);
  const fc=l=>{ const c=C.find(c=>c.lab===l); return c?c.t-c.d*30000:null; }, F=jeFC(e);
  return (e._js={a:e.tD!=null?e.fD:fc('entrée dans l’ombre')??F.a, b:e.tR!=null?e.fR:fc('sortie de l’ombre')??F.b, va:e.tD!=null?1:0, vb:e.tR!=null?1:0}); }
function jv(e){ if(e.k==='JO') return {a:e.tI-e.dO*30000,b:e.tE-e.dO*30000,va:e.vI,vb:e.vE};
  const r=jeFC(e); if(r.k==='ec'||jeComb()) return {a:r.a,b:r.b,va:1,vb:1,comb:r.k!=='ec'}; return jeSolo(e); }
function jvName(e){ if(e.k==='JO') return t('Occultation {0} par Jupiter',NAMES_DE[e.s]); return jeComb()?jeName(e):t('Éclipse {0} par Jupiter',NAMES_DE[e.s]); }
/* instant où le satellite entre dans l'ombre ou en sort, cherché depuis t0 (dir −1 : en arrière) */
function litEdge(s,t0,dir){ const lit=ts=>satLight(s,ts)>0.5; let q=t0, n=0; while(n<720&&!lit(q)){ q+=dir*60000; n++; } return n<720?q:null; }
/* contact masqué par l'autre phénomène : court commentaire */
function jvNote(e){ const v=jv(e), N=NAMES[e.s]; if(v.comb||(v.va&&v.vb)) return '';
  try{ if(e.k==='JE'){ const o=e._jo; if(!v.vb){ const im=o?o.tI-o.dO*30000:null; return im?t('fin cachée : {0} derrière le disque dès {1}',N,fTUp(im)):t('fin cachée : satellite derrière le disque'); }
      const em=o?o.tE-o.dO*30000:null; return em?t('début caché : {0} derrière le disque jusqu’à {1}',N,fTUp(em)):t('début caché : satellite derrière le disque'); }
    const je=e._je, dE=durTyp('ÉC',e.s)*30000; if(!v.va){ const L=je&&je.tD!=null?null:litEdge(e.s,e.tI,-1), tS=je&&je.tD!=null?je.fD:L!=null?L-dE:null; return tS?t('début caché : {0} déjà dans l’ombre depuis {1}',N,fTUp(tS)):t('début caché : satellite dans l’ombre'); }
    const L=je&&je.tR!=null?null:litEdge(e.s,e.tE,1), tS=je&&je.tR!=null?je.fR:L!=null?L-dE:null; return tS?t('fin cachée : {0} encore dans l’ombre jusqu’à {1}',N,fTUp(tS)):t('fin cachée : satellite dans l’ombre'); }catch(_){ return ''; } }
/* heures d'une ligne JE / JO : contact masqué entre parenthèses */
function jvRg(e){ const v=jv(e), P=(ts,ok)=>ok?fTime(ts):'('+fTime(ts)+')'; return P(v.a,v.va)+' → '+P(v.b,v.vb)+uR(v.a,v.b,' → '); }
/* barre d'une occultation seule (événements de la nuit) : derrière le disque, contacts observables (pleins) ou cachés (creux) */
function joBar(x,X,q,y,bh){ const d=q.dO*30000, a=X(q.tI-d), b=Math.max(X(q.tE-d),a+2); x.fillStyle='#7f9cc9'; x.fillRect(a,y-bh/2,b-a,bh);
  const rr=Math.max(2.5,bh*0.36); for(const [ts,v] of [[q.tI-d,q.vI],[q.tE-d,q.vE]]){ x.beginPath(); x.arc(X(ts),y,rr,0,7); if(v){ x.fillStyle='#ffffff'; x.fill(); } else { x.fillStyle='#0b1024'; x.fill(); x.strokeStyle='#9aa6bd'; x.lineWidth=1.2; x.stroke(); } } }
function prepWide(e){
  const [a,b]=WIDE; WOBJS=TRL.filter(o=>o.t1<b&&o.t2>a).map(o=>({k:o.sh?'S':'T',s:o.s,t1:o.t1,t2:o.t2}));
  WMUT=mutAll().filter(m=>(m.k==='OC'||m.k==='EC')&&m.t2>a&&m.t1<b); WJE=D.je.filter(r=>{ const [p,q]=jeInt(r); return q>a&&p<b; });
  WSATS=new Set(); for(const q of (e.k==='NIGHT'?[]:RANGE==='seq'?seqOf(e).list:[e])) if(q.k!=='GTR') for(const s of sats(q)) if(s) WSATS.add(s);
  WOBJS.forEach(o=>WSATS.add(o.s)); WMUT.forEach(m=>{WSATS.add(m.a);WSATS.add(m.b);}); WJE.forEach(r=>WSATS.add(r[0]));
  let mx=1.6; for(let k=0;k<=24;k++){ const ML=moonsLow(a+(b-a)*k/24); for(const s of WSATS) mx=Math.max(mx,Math.abs(ML[s-1].x)); } WEXT=Math.min(28,Math.max(2.6,mx+0.8));
  // zoom dynamique : besoin à chaque instant (pas 2 min), max glissant ±20 min puis moyenne ±10 min → jamais trop serré, transitions douces
  const st=120000, n=Math.max(2,Math.ceil((b-a)/st)+1), need=new Float32Array(n), all=new Float32Array(n);
  for(let k=0;k<n;k++){ const ML=moonsLow(a+k*st); let m1=1.6,m2=1.6; for(let s=1;s<=4;s++){ const v=Math.abs(ML[s-1].x); m2=Math.max(m2,v); if(WSATS.has(s)) m1=Math.max(m1,v); } need[k]=m1; all[k]=m2; }
  const sm=arr=>{ const W1=10, W2=5, mx2=new Float32Array(n), out=new Float32Array(n);
    for(let k=0;k<n;k++){ let m=0; for(let j=Math.max(0,k-W1);j<=Math.min(n-1,k+W1);j++) m=Math.max(m,arr[j]); mx2[k]=m; }
    for(let k=0;k<n;k++){ let s=0,c=0; for(let j=Math.max(0,k-W2);j<=Math.min(n-1,k+W2);j++){ s+=mx2[j]; c++; } out[k]=Math.min(28,Math.max(2.6,s/c+0.8)); } return out; };
  WZ={a,st,n,auto:sm(need),all:sm(all)};
}
function wExt(ts){ if(ZMODE==='fix'||!WZ) return WEXT; const v=ZMODE==='all'?WZ.all:WZ.auto, f=Math.max(0,Math.min(WZ.n-1,(ts-WZ.a)/WZ.st)), i=Math.floor(f), j=Math.min(WZ.n-1,i+1), u=f-i, s=u*u*(3-2*u); return v[i]+(v[j]-v[i])*s; }
function activeMut(ts){ return WMUT.find(m=>m.t1-60000<=ts&&ts<=m.t2+60000); }
function nextMut(ts){ return WMUT.filter(m=>m.t1>ts).sort((p,q)=>p.t1-q.t1)[0]; }
function drawGlobeWide(e,ts){
  const H=MHc?MHc.c1:Math.min(380,Math.max(250,cv1.clientWidth*0.62));
  const {x,w,h}=fitCanvas(cv1,H); x.fillStyle='#03050c'; x.fillRect(0,0,w,h);
  const EXT=wExt(ts), ML=moonsLow(ts), R=Math.min(w/2/EXT, h/2/1.45), cx=w/2, cy=h/2, am=activeMut(ts);
  zmApply(x,w,h,cx,cy,R,jTarget(e,ts));
  const onDisc=s=>TRL.some(q=>!q.sh&&q.s===s&&q.t1<=ts&&ts<=q.t2), LBK=[];
  /* satellites derrière Jupiter dessinés avant le globe (qui les masque en partie au bord : entrée et sortie d’occultation progressives), les autres après */
  const drawSat=(o,i)=>{ const s=i+1; { const P=satXY(s,ts,o); o={...o,x:P[0],y:P[1]}; } if(Math.abs(o.x)>EXT&&(ZS>=1&&!(ZM.u||ZM.v))) return; if(o.z>0 && Math.hypot(o.x,o.y*FLAT)<1-RKM[s]/RJ*1.1) return; if(onDisc(s)) return;
    let lit=1, st='';
    if(WJE.some(r=>{ const [p,q]=jeInt(r); return r[0]===s&&p<=ts&&ts<=q; })){ lit=0.12; st=' '+t('(dans l’ombre)'); }
    else if(am&&am.k==='EC'&&am.b===s){ const l=lossAt(am,(ts-am.tm)/60000); if(l>0.02) st=' '+t('(éclipsé)'); }
    lit=satLight(s,ts); if(st===' '+t('(dans l’ombre)')&&lit>0.02) st='';
    const X=cx+o.x*R, Y=cy-o.y*R, r=Math.max(2.5/ZS,RKM[s]/RJ*R); satBody(x,X,Y,r,s,lit);
    if(lit<0.5){ x.strokeStyle='rgba(207,216,227,.6)'; x.lineWidth=1/ZS; x.setLineDash([2/ZS,2/ZS]); x.beginPath(); x.arc(X,Y,r+2/ZS,0,7); x.stroke(); x.setLineDash([]); x.lineWidth=1; }
    const L=[x,NAMES[s]+st,X,Y-r-6/ZS,WSATS.has(s)?SCOL[s]:'#c9d2ea',(WSATS.has(s)?'bold ':'')+'12px system-ui']; if(o.z>0) LBK.push(L); else label(...L); };
  zOrd(ML).forEach(([o,i])=>{ if(o.z>0) drawSat(o,i); });
  jupiter(x,cx,cy,R); drawGRS(x,cx,cy,R,ts); LBK.forEach(L=>label(...L));
  zOrd(ML).forEach(([o,i])=>{ if(o.z<=0) drawSat(o,i); });
  const near=TRL.filter(o=>o.t1<=ts && ts<=o.t2);
  drawShadows(x,cx,cy,R,ts);
  near.filter(o=>!o.sh).sort((p,q)=>ML[q.s-1].z-ML[p.s-1].z).forEach(o=>{ const [px,py]=satXY(o.s,ts,ML[o.s-1]); const X=cx+px*R, Y=cy-py*R, r=Math.max(2.5/ZS,RKM[o.s]/RJ*R);
    satBody(x,X,Y,r,o.s); label(x,NAMES[o.s],X,Y-r-6/ZS,SCOL[o.s],'bold 12px system-ui'); });
  near.filter(o=>o.sh).forEach((o,i)=>{ const [px,py]=trPos(o,ts); label(x,t('ombre {0}',NAMES_DE[o.s]),cx+px*R,cy-py*R+(i%2?-10:18)/ZS,'#ffe9c9','11.5px system-ui'); });
  zmEnd(x,w,h);
  x.fillStyle='#9aa7c7'; x.font='11px system-ui'; x.textAlign='right'; x.fillText(t('N ↑   O →'),w-10,16); cmTag(x,w,h,ts);
}
function stelUrl(e,ts){
  const ML=moonsLow(ts), rj=rjAt(ts); let dmax=1;
  for(const s of sats(e)) dmax=Math.max(dmax,Math.hypot(ML[s-1].x,ML[s-1].y));
  const fov=Math.min(1800,Math.max(180,2*(dmax+1.5)*rj*1.25))/3600;
  const d=new Date(Math.round(ts/1000)*1000).toISOString().replace('.000Z','Z');
  return `https://stellarium-web.org/skysource/Jupiter?date=${d}&lat=${SITE.lat.toFixed(4)}&lng=${SITE.lon.toFixed(4)}&fov=${fov.toFixed(3)}`;
}
/* étiquette de l’animation : l’heure seule à côté de la barre (largeur constante), les informations du phénomène sur une ligne à part en dessous */
const TLH=document.createElement('div');
function detLab(){ const h=TLH.innerHTML, i=h.indexOf(' · '), L=document.getElementById('tlabel'), I=document.getElementById('tinfo');
  if(!L.dataset.edit) L.innerHTML=i>0?h.slice(0,i):h; if(I) I.innerHTML=i>0?h.slice(i+3):''; }
function drawDetail(){
  const e=cur; if(!e||dl.style.display!=='block') return; if(MARS){ drawDetailMars(); return; } const m=+sl.value; const ts=sliderTime(); DRAW_TS=ts; zmUse(cv1); ZM.on=false;
  document.getElementById('stelBtn').href=stelUrl(e,ts);
  const G=isGlobe(e)||!!WIDE, rel = G ? (ts-e.tm)/60000 : m, am=WIDE?activeMut(ts):null;
  if(e.k==='NIGHT'){ const v=altAt(e,ts), c=v.j<0?'var(--bad)':v.j<JMIN?'var(--warn)':'var(--ok)';
    TLH.innerHTML=`<b>${fDate(ts)} ${fTime(ts,1)}</b> ${TMODE==='ut'?'':`<span class="small">(${fUT(ts,1)})</span>`}`+(am?` · ${escH(title(am))} : ${t('perte {0} %',nf(lossAt(am,(ts-am.tm)/60000)*100,0))}`:'')+` · <span style="color:${c}">${t('Jupiter à {0}',`<b>${nf(v.j,0)}°</b>`)}</span> <span class="small">(${t('Soleil {0}°',nf(v.s,0))})</span>`+(dispAt(v.j)!==null?` · <span style="color:${dispCol(dispAt(v.j))}" title="${t('Dispersion atmosphérique (450–650 nm)')}">${t('dispersion {0}″',nf(dispAt(v.j),1))} (${dispShort(dispAt(v.j))})</span>`:''); }
  else TLH.innerHTML=`<b>${fDate(ts)} ${fTime(ts,1)}</b> ${TMODE==='ut'?'':`<span class="small">(${fUT(ts,1)})</span>`} · ${rel>=0?'+':'−'}${nf(Math.abs(rel),1)} min / ${e.k==='GTR'?t('méridien central'):e.k==='JE'?(e.t1===e.t2?t('phénomène'):t('milieu')):isGlobe(e)?t('milieu'):t('maximum')}`
    + (!G?` · ${t('perte {0} %',nf(lossAt(e,m)*100,0))}`:am?` · ${escH(title(am))} : ${t('perte {0} %',nf(lossAt(am,(ts-am.tm)/60000)*100,0))}`:'')
    + (()=>{ const v=altAt(e,ts); const c=v.j<0?'var(--bad)':v.j<JMIN?'var(--warn)':'var(--ok)'; return ` · <span style="color:${c}">${t('Jupiter à {0}',`<b>${nf(v.j,0)}°</b>`)}</span> <span class="small">(${t('Soleil {0}°',nf(v.s,0))})</span>`+(dispAt(v.j)!==null?` · <span style="color:${dispCol(dispAt(v.j))}" title="${t('Dispersion atmosphérique (450–650 nm)')}">${t('dispersion {0}″',nf(dispAt(v.j),1))} (${dispShort(dispAt(v.j))})</span>`:''); })();
  detLab(); drawAlt(e,ts); const dn=document.getElementById('dispNow'); if(dn) dn.innerHTML=dispNowHTML(ts); const wn=document.getElementById('wxNow'); if(wn) wn.innerHTML=wxNowHTML(ts);
  if(G){
    const tr=grsTransit(ts);
    if(e.f){ const tr2=spotTransit(e.f,ts); document.getElementById('grsInfo').innerHTML=`${t('Méridien central ({0}) :',SYSS())} <b>${nf(cmSys(ts,LSYS),1)}°</b> · ${escH(spotName(e.f))} : ${nf(lonOut(spotLon(e.f,ts),ts),0)}° · ${tr2<ts?t('passage au méridien central il y a {0}',fDur(Math.abs(tr2-ts)/60000)):t('passage au méridien central dans {0}',fDur(Math.abs(tr2-ts)/60000))} (<b>${fTU(tr2)}</b>)`; } else
    document.getElementById('grsInfo').innerHTML=`${t('Méridien central ({0}) :',SYSS())} <b>${nf(cmSys(ts,LSYS),1)}°</b> · ${t('GTR à {0}°',nf(lonOut(grsL(ts),ts),0))} · ${tr<ts?t('passage de la GTR au méridien central il y a {0}',fDur(Math.abs(tr-ts)/60000)):t('passage de la GTR au méridien central dans {0}',fDur(Math.abs(tr-ts)/60000))} (<b>${fTU(tr)}</b>)`;
    if(WIDE){ drawGlobeWide(e,ts); const mm=am||nextMut(ts);
      if(mm){ const v3=document.getElementById('v3t'); v3.textContent=(am?'':t('Prochain phénomène mutuel :')+' '+fTUp(mm.t1)+' — ')+(mm.k==='OC'?t('Gros plan : {0} passe devant {1}',NAMES[mm.a],NAMES[mm.b]):t('Gros plan : l’ombre {0} sur {1}',NAMES_DE[mm.a],NAMES[mm.b]));
        drawClose(mm,Math.max(-mm.half,Math.min(mm.half,(ts-mm.tm)/60000)),cv3,MHc?MHc.c3:200);
        if(!am) closeNow(mm,ts); }
      else { document.getElementById('v3t').textContent=t('Configuration générale'); drawSystem(cv3, sceneLow(ts), WSATS, MHc?MHc.c3:170); } }
    else if(e.k==='DT'){ drawGlobe(e,ts); drawSystem(cv3, frameScene(e,ts), sats(e), MHc?MHc.c3:170); } else { drawGlobePlain(e,ts); drawSystem(cv3, sceneLow(ts), sats(e), MHc?MHc.c3:170); }
    drawTimeline(e,ts); }
  else { drawClose(e,m); drawCurve(e,m); drawSystem(cv3, sceneLow(ts), sats(e), MHc?MHc.c3:170); }
  zbarUpd();
}
sl.addEventListener('input',drawDetail);
/* réglage GTR / BA : une longitude mesurée à une date (TU) et une dérive ; la page part de cette mesure et applique la dérive, avant comme après */
function syncGRSInputs(){ document.getElementById('grsShow').checked=GRS.show; document.getElementById('grsL').value=lonOut(grsModel(GRS.t0),GRS.t0).toFixed(1); document.getElementById('grsT').value=new Date(GRS.t0).toISOString().slice(0,16); document.getElementById('grsD').value=+drOut(GRS.drift).toFixed(2); }
function grsApply(){ const L=parseFloat($('grsL').value), T=parseUT($('grsT').value), D=parseFloat($('grsD').value); if(!isFinite(L)||!isFinite(T)||!isFinite(D)) return;
  GRS.drift=drIn(D); GRS.t0=T; GRS.L0=lonIn(L,T); GRS.custom=true; saveGRS(); regenGTR(); drawDetail(); syncSpotUI(); }
document.getElementById('grsShow').onchange=ev=>{ GRS.show=ev.target.checked; saveGRS(); drawDetail(); };
/* réglages des taches : réunis dans « Taches et objets sur Jupiter » ; depuis l'animation, ce bouton y mène directement */
document.getElementById('grsGo').onclick=()=>{ closeDetail(); try{ pevView('phen'); }catch(_){} const d=document.getElementById('spotDet'); if(d){ d.open=true; setTimeout(()=>d.scrollIntoView({behavior:'smooth',block:'start'}),350); } };
['grsL','grsT','grsD'].forEach(id=>document.getElementById(id).onchange=()=>grsApply());
document.getElementById('grsReset').onclick=()=>{ GRS=Object.assign({},GRS_DEF); saveGRS(); syncGRSInputs(); regenGTR(); drawDetail(); syncSpotUI(); };
/* ---------- panneau « Taches et objets » ---------- */
const $=id=>document.getElementById(id);
const dtVal=ts=>new Date(ts).toISOString().slice(0,16), dtVal2=ts=>new Date(ts).toISOString().slice(0,19);
const parseUT=v=>{ if(!v) return NaN; return Date.parse(v.length===16?v+':00Z':v+'Z'); };
/* longitude calculée maintenant et au milieu de la nuit choisie, avec leur date (une décimale, même format pour la GTR, BA et les objets) */
/* latitude des objets : planétographique (WinJUPOS, par défaut) ou planétocentrique (articles professionnels) ; stockée en planétographique */
const LATF=()=>{ const q=(typeof SATURNE!=='undefined'&&SATURNE)?54364/60268:66854/71492; return q*q; };
const latC2G=c=>Math.atan(Math.tan(c*Math.PI/180)/LATF())*180/Math.PI, latG2C=g=>Math.atan(Math.tan(g*Math.PI/180)*LATF())*180/Math.PI;
const latCen=()=>{ const s=document.getElementById('obLatT'); return !!(s&&s.value==='c'); };
const latG=v=>isFinite(v)&&latCen()?latC2G(v):v, latOutT=g=>latCen()?latG2C(g):g;
function lonNowNightTxt(fn){ const now=Date.now(); let A=null; try{ A=tonA(); }catch(_){}
  const s=t('Longitude ({0}) maintenant : {1}° ({2})',SYSN(),nf(lonOut(fn(now),now),1),fDate(now)+' '+fTUp(now));
  if(A==null) return s; const m=A+DAY/2; return s+' · '+t('au milieu de la nuit choisie ({0}) : {1}°',fDate(m)+' '+fTUp(m),nf(lonOut(fn(m),m),1)); }
function nextTransitTxt(f){ const now=Date.now(); let tr=spotTransit(f,now); if(tr<now-60000) tr=spotTransit(f,now+0.6*DAY);
  return t('prochain passage au méridien central : {0} ({1})',fDate(tr)+' '+fTUp(tr),TMODE==='ut'?UTL:'').replace(/ \(\)$/,''); }
function syncSpotUI(){
  const B=SPOTS.BA; $('baShow').checked=!!B.show; $('baL').value=lonOut(spotLon('BA',NOW),NOW).toFixed(1); $('baD').value=drOut(B.drift).toFixed(2);
  $('baT').value=new Date(B.t0).toISOString().slice(0,16); $('baL').value=lonOut(spotLon('BA',B.t0),B.t0).toFixed(1);
  $('baInfo').textContent=lonNowNightTxt(ts=>spotLon('BA',ts))+' · '+t('Latitude {0}° · {1}',nf(B.lat,1),nextTransitTxt('BA'));
  { const now=Date.now(); let tr=grsTransit(now); if(tr<now-60000) tr=grsTransit(now+0.6*DAY);
    $('grsSpotInfo').innerHTML=`${escH(lonNowNightTxt(grsL))} · ${t('Latitude {0}° · {1}',nf(GRS_LAT,1),t('prochain passage au méridien central : {0} ({1})',fDate(tr)+' '+fTUp(tr),TMODE==='ut'?UTL:'').replace(/ \(\)$/,''))}<span style="display:none">${t('Longitude et dérive réglables dans la fenêtre de détail d’un passage de la GTR.')}</span>`; }
  const OK=OBJK.filter(k=>SPOTS[k]), O=SPOTS[OBJSEL];
  if($('chipOBJtxt')) $('chipOBJtxt').textContent=OK.length===1?t('Passages de {0}',SPOTS[OK[0]].name||t('l’objet')):OK.length>1?t('Passages des objets ({0})',OK.length):t('Passages de l’objet');
  if($('chipOBJ')) $('chipOBJ').title=OK.length?'':(SATURNE?t('Aucun objet défini : cliquez pour ouvrir le panneau « Objets sur Saturne ».'):t('Aucun objet défini : cliquez pour ouvrir le panneau « Taches et objets sur Jupiter ».'));
  /* onglets des objets : un par objet défini, plus « + Ajouter » tant qu'il reste une place (5 au plus) */
  const free=OBJK.find(k=>!SPOTS[k]);
  $('obTabs').innerHTML=OK.map(k=>`<button class="obTab${k===OBJSEL?' on':''}" data-k="${k}"><i style="background:${objCol(k)}"></i>${escH(spotName(k))}</button>`).join('')
    +(free?`<button class="obTab add${!SPOTS[OBJSEL]?' on':''}" data-k="${free}">+ ${t('Ajouter un objet')}</button>`:'');
  if(O){ $('obName').value=O.name||''; $('obLat').value=+latOutT(O.lat).toFixed(2); $('obD').value=drOut(+O.drift).toFixed(2);
    document.querySelector(`input[name=obMode][value=${O.mode||'lon'}]`).checked=true; obModeUI();
    if(O.mode==='disk'){ $('obT2').value=dtVal2(O.tin); $('obX').value=O.x; } else { $('obLon').value=O.Lin; $('obSys').value=String(O.sys); $('obT').value=dtVal(O.tin); }
    $('obInfo').textContent=lonNowNightTxt(ts=>spotLon(OBJSEL,ts))+' · '+t('latitude {0}° planétographique, {1}° planétocentrique',nf(O.lat,1),nf(latG2C(O.lat),1))+' · '+nextTransitTxt(OBJSEL); }
  else { $('obName').value=''; $('obLat').value=''; $('obLon').value=''; $('obD').value='0'; if(!$('obT').value) $('obT').value=dtVal(Date.now()); if(!$('obT2').value) $('obT2').value=dtVal2(Date.now()); $('obInfo').textContent=''; }
}
$('obTabs').onclick=e=>{ const b=e.target.closest('.obTab'); if(!b) return; OBJSEL=b.dataset.k; syncSpotUI(); };
function obModeUI(){ const m=document.querySelector('input[name=obMode]:checked').value; $('obLonRow').style.display=m==='lon'?'':'none'; $('obDiskRow').style.display=m==='disk'?'':'none'; }
document.querySelectorAll('input[name=obMode]').forEach(r=>r.onchange=obModeUI);
$('baShow').onchange=()=>{ SPOTS.BA.show=$('baShow').checked; saveSpots(); drawDetail(); };
function baApply(){ const L=parseFloat($('baL').value), T=parseUT($('baT').value), D=parseFloat($('baD').value); if(!isFinite(L)||!isFinite(T)||!isFinite(D)) return;
  const B=SPOTS.BA; B.drift=drIn(D); B.t0=T; B.L0=lonIn(L,T); saveSpots(); regenGTR(); syncSpotUI(); drawDetail(); }
['baL','baT','baD'].forEach(id=>$(id).onchange=baApply);
$('baReset').onclick=()=>{ SPOTS.BA=Object.assign({},BA_DEF); saveSpots(); regenGTR(); syncSpotUI(); drawDetail(); };
{ const lt=$('obLatT'); if(lt){ try{ const v=localStorage.getItem('pevLatT'); if(v==='c'||v==='g') lt.value=v; }catch(_){} let prev=lt.value; lt.onchange=()=>{ const x=parseFloat($('obLat').value); if(isFinite(x)){ const g=prev==='c'?latC2G(x):x; $('obLat').value=+(lt.value==='c'?latG2C(g):g).toFixed(2); } prev=lt.value; try{ localStorage.setItem('pevLatT',lt.value); }catch(_){} }; } }
$('obUconv').onclick=()=>{ const u=parseFloat($('obU').value), la=latG(parseFloat($('obLat').value)); if(!isFinite(u)||!isFinite(la)){ $('obInfo').textContent=t('Indiquez la latitude et la vitesse du vent.'); return; }
  $('obD').value=drOut(windToDrift(u,la)).toFixed(2); };
$('obApply').onclick=()=>{
  const la=latG(parseFloat($('obLat').value)), m=document.querySelector('input[name=obMode]:checked').value, dr=drIn(parseFloat($('obD').value)||0);
  if(!isFinite(la)||Math.abs(la)>89){ $('obInfo').textContent=t('Latitude invalide.'); return; }
  let O={name:($('obName').value||'').trim().slice(0,40), lat:la, drift:dr, show:true, mode:m};
  if(m==='lon'){ const L=parseFloat($('obLon').value), sys=+$('obSys').value, tin=parseUT($('obT').value);
    if(!isFinite(L)||!isFinite(tin)){ $('obInfo').textContent=t('Indiquez la longitude et sa date de mesure.'); return; }
    O.Lin=L; O.sys=sys; O.tin=tin; O.t0=tin; O.L0=((L-(cmSys(tin,sys)-cmII(tin)))%360+360)%360; }
  else { const tin=parseUT($('obT2').value), xx=parseFloat($('obX').value);
    if(!isFinite(tin)||!isFinite(xx)){ $('obInfo').textContent=t('Indiquez l’instant et la distance au méridien central.'); return; }
    const b=Math.atan(Math.tan(la*Math.PI/180)/FLAT), s=xx/Math.cos(b);
    if(Math.abs(s)>1){ $('obInfo').textContent=t('Position impossible : à cette latitude, l’objet ne peut pas être aussi loin du méridien central.'); return; }
    O.x=xx; O.tin=tin; O.t0=tin; O.L0=((cmII(tin)-Math.asin(s)*180/Math.PI)%360+360)%360; }
  SPOTS[OBJSEL]=O; saveSpots(); F.types.add('OBJ'); syncChips('fType',F.types,x=>x); regenGTR(); syncSpotUI(); saveF(); };
$('obClear').onclick=()=>{ SPOTS[OBJSEL]=null; OBJSEL=OBJK.find(k=>SPOTS[k])||'OBJ'; saveSpots(); if(!OBJK.some(k=>SPOTS[k])) F.types.delete('OBJ'); syncChips('fType',F.types,x=>x); regenGTR(); syncSpotUI(); saveF(); };
function syncLsys(){ document.querySelectorAll('.lsysSel').forEach(s=>s.value=String(LSYS));
  document.querySelectorAll('.lsysLab').forEach(s=>s.textContent=t('Longitude ({0}) :',SYSN()));
  document.querySelectorAll('.lsysD').forEach(s=>s.textContent='('+SYSN()+')');
  if(!SPOTS[OBJSEL]) $('obSys').value=String(LSYS); }
document.querySelectorAll('.lsysSel').forEach(s=>s.onchange=()=>{ LSYS=+s.value; try{ localStorage.setItem(LSKEY,String(LSYS)); }catch(_){}
  syncLsys(); syncSpotUI(); syncGRSInputs(); renderTable(); if(cur&&dl.style.display==='block'){ if(cur.k==='NIGHT') drawDetail(); else openDetail(cur,RANGE); } });
syncLsys(); syncSpotUI(); try{ syncGRSInputs(); }catch(_){}
const realBtn=document.getElementById('realBtn');
function tglHTML(on,off){ return '◐ <span class="tgl"><span>'+escH(on)+'</span><span class="h" aria-hidden="true">'+escH(off)+'</span></span>'; }
function jupTitle(){ const N={es:'Júpiter',it:'Giove',pt:'Júpiter',ja:'木星',zh:'木星'}[LANG]||'Jupiter'; return N+' 2026-2027 — '+t('Phénomènes mutuels des satellites galiléens et événements du système jovien — saison 2026-2027').replace(/\s*—[^—]*$/,''); }
function syncReal(){ realBtn.innerHTML=REAL?tglHTML(t('Schéma'),t('Réaliste')):tglHTML(t('Réaliste'),t('Schéma')); }
realBtn.onclick=()=>{ REAL=!REAL; syncReal(); drawDetail(); };
syncReal();
const playBtn=document.getElementById('playBtn');
document.getElementById('rangeSel').onchange=ev=>{ if(cur) openDetail(cur,ev.target.value); };
document.getElementById('zoomSel').value=ZMODE; document.getElementById('zoomSel').onchange=ev=>{ ZMODE=ev.target.value; try{ localStorage.setItem('phemuZoomA',ZMODE); }catch(_){} drawDetail(); };
document.getElementById('speedSel').onchange=ev=>{ SPEED=ev.target.value==='real'?'real':parseFloat(ev.target.value)||1; try{ localStorage.setItem('phemuSpeed',String(SPEED)); }catch(_){} };
cv2.addEventListener('click',ev=>{ if(!cur||!(WIDE||isGlobe(cur))) return; const r=cv2.getBoundingClientRect(); const g=WIDE?TLG:null;
  const [a,b]=winOf(cur), pl=g?g.pl:(MHc?Math.min(150,r.width*0.36):150), pr=12; const u=(ev.clientX-r.left-pl)/(r.width-pl-pr); if(u<0||u>1) return;
  stopPlay(); sl.value=Math.max(+sl.min,Math.min(+sl.max,u*(b-a)/60000)); drawDetail(); });
/* écran maintenu allumé pendant les animations (Screen Wake Lock), relâché dès l'arrêt */
const WAKE={want:new Set(),lock:null,busy:false};
async function wlSync(){ if(WAKE.busy||!('wakeLock' in navigator)) return; WAKE.busy=true;
  try{ for(let k=0;k<3;k++){ const on=WAKE.want.size>0&&document.visibilityState==='visible';
      if(on&&!WAKE.lock){ const l=await navigator.wakeLock.request('screen'); WAKE.lock=l; l.addEventListener('release',()=>{ if(WAKE.lock===l) WAKE.lock=null; }); }
      else if(!on&&WAKE.lock){ const l=WAKE.lock; WAKE.lock=null; await l.release(); }
      else break; } }
  catch(_){ WAKE.lock=null; WAKE.fail=Date.now(); } finally{ WAKE.busy=false; }
  const on=WAKE.want.size>0&&document.visibilityState==='visible'; if(on!==!!WAKE.lock&&!(on&&WAKE.fail&&Date.now()-WAKE.fail<5000)) setTimeout(wlSync,50); }
function wlSet(k,on){ if(on) WAKE.want.add(k); else WAKE.want.delete(k); wlSync(); }
document.addEventListener('visibilitychange',wlSync);
playBtn.onclick=()=>{ if(play){stopPlay();return;} wlSet('anim',true);
  let pos=+sl.value; if(pos>=+sl.max-1e-6) pos=+sl.min;
  playBtn.textContent=document.body.classList.contains('mobile')?'❚❚':'❚❚ '+t('Pause'); playBtn.title=t('Pause'); let last=performance.now();
  const span=(+sl.max-(+sl.min)); const speed=span/baseDur(span); // 12 s pour un phénomène, jusqu'à ~40 s pour une longue plage ; SPEED lu en direct
  const step=t=>{ if(t-last<PEV_MINDT){ play=requestAnimationFrame(step); return; } const dt=Math.min(0.1,(t-last)/1000); last=t; pos=(+sl.value)+dt*(SPEED==='real'?1/60:speed*SPEED);   /* vitesse réelle : la barre est en minutes */   /* repart de la barre : flèches et curseur pris en compte */
    if(pos>=+sl.max){ sl.value=sl.max; drawDetail(); stopPlay(); return; }
    sl.value=pos; drawDetail(); play=requestAnimationFrame(step); };
  sl.value=pos; drawDetail(); play=requestAnimationFrame(step); };
document.getElementById('stopBtn').onclick=()=>{ stopPlay(); sl.value=sl.min; drawDetail(); };
function stopPlay(){ if(play) cancelAnimationFrame(play); play=null; wlSet('anim',false); playBtn.textContent=document.body.classList.contains('mobile')?'▶':'▶ '+t('Lecture'); playBtn.title=t('Lecture'); }
