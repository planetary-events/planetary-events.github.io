/* ---------- titres unifiés : « Planète · saison XXXX-XXXX — contenu », sous-titre selon la saison affichée, onglet « Planetary Events — Planète » ----------
   Phénomènes mutuels mentionnés seulement quand la saison affichée en compte (Jupiter, Saturne) ; campagne aurores et nuages : saison 2026-2027 de Mars. */
function pevHead(){ try{
  const P=MARS?'M':SATURNE?'S':'J', sl=document.getElementById('seasLab'), m=sl&&(sl.textContent||'').match(/\d{4}(?:-\d{4})?/),
    lab=m?m[0]:seasonOf(MARS?'mars':SATURNE?'saturne':'jupiter',Date.now()), mu=!MARS&&EV.some(e=>e.k==='OC'||e.k==='EC'), camp=MARS&&lab==='2026-2027';
  const h=document.querySelector('header h1');
  if(h) h.textContent=P==='J'?t(mu?'Jupiter · saison {0} — satellites galiléens, phénomènes mutuels et Grande Tache Rouge':'Jupiter · saison {0} — satellites galiléens et Grande Tache Rouge',lab)
    :P==='S'?t(mu?'Saturne · saison {0} — satellites, phénomènes mutuels, anneaux et leurs ombres':'Saturne · saison {0} — satellites, anneaux et leurs ombres',lab)
    :t(camp?'Mars · saison {0} — phase, face nocturne, méridien central et campagne aurores et nuages':'Mars · saison {0} — phase, face nocturne et méridien central',lab);
  const sub=document.querySelector('header .sub');
  if(sub){ let sp=document.getElementById('hsubD');
    if(!sp){ const n=sub.firstChild; if(n&&n.nodeType===3){ const i=n.nodeValue.indexOf(' · '); sp=document.createElement('span'); sp.id='hsubD'; if(i>=0){ n.nodeValue=n.nodeValue.slice(i); } else n.nodeValue=' · '; sub.insertBefore(sp,n); } }
    if(sp) sp.textContent=P==='J'?t(mu?'Transits et ombres des satellites, doubles phénomènes, phénomènes mutuels (occultations et éclipses entre Io, Europe, Ganymède et Callisto), Grande Tache Rouge et ovale BA au méridien central':'Transits et ombres des satellites, doubles phénomènes, Grande Tache Rouge et ovale BA au méridien central')
      :P==='S'?t(mu?'Transits, ombres, éclipses et occultations des satellites, phénomènes mutuels entre satellites, phénomènes des anneaux (ombre du globe, ombre des anneaux, opposition) et dates remarquables':'Transits, ombres, éclipses et occultations des satellites, phénomènes des anneaux (ombre du globe, ombre des anneaux, opposition) et dates remarquables')
      :(camp?M_('Phase et face nocturne visible, méridien central, zone à aurores, saison martienne (Ls), météo dans la direction de Mars et bulletin d’alerte de la campagne'):t('Phase et face nocturne visible, méridien central, zone à aurores, saison martienne (Ls) et météo dans la direction de Mars')); }
  document.title='Planetary Events — '+semPN(P);
}catch(_){} }
/* la saison affichée change (navigation, calendrier) : titres mis à jour */
try{ const sl=document.getElementById('seasLab'); if(sl) new MutationObserver(()=>setTimeout(pevHead,0)).observe(sl,{childList:true,characterData:true,subtree:true}); }catch(_){}
setTimeout(pevHead,0); window.addEventListener('load',()=>setTimeout(pevHead,50));
/* légende des événements de la nuit : éclipse et passage derrière Jupiter réunis */
try{ if(!MARS&&!SATURNE){ const lg=document.getElementById('jnLeg'); if(lg) lg.insertAdjacentHTML('beforeend',' · '+t('éclipse par Jupiter : gris = dans l’ombre, bleu = derrière le disque, ● contact observable, ○ contact caché')); } }catch(_){}
