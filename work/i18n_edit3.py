t=open('template.html',encoding='utf-8').read()
def rep(a,b,cnt=1):
    global t
    n=t.count(a)
    assert n==cnt,(n,a[:100])
    t=t.replace(a,b)
# CSV
rep('''  const head=['date','debut_local','fin_local','debut_TU','fin_TU','type','phenomene','sous_type','duree_min','chute_eclat_pct','impact','dist_centre_arcsec','dist_limbe_arcsec','jupiter_alt_deg','soleil_alt_deg','visibilite_site','source','delta_m_mag','debut_E5_TU','ecart_debut_E5_min'];''','''  const head=(LANG==='fr'?['date','debut_local','fin_local','debut_TU','fin_TU','type','phenomene','sous_type','duree_min','chute_eclat_pct','impact','dist_centre_arcsec','dist_limbe_arcsec','jupiter_alt_deg','soleil_alt_deg','visibilite_site','source','delta_m_mag','debut_E5_TU','ecart_debut_E5_min']:t('CSV_HEAD').split(','));''')
rep('''e.k==='DT'?e.cat:e.k==='TR'?(e.sh?'ombre':'satellite'):''','''e.k==='DT'?CATTXT[e.cat]:e.k==='TR'?(e.sh?t('ombre'):t('satellite')):''')
rep('''e.v.t,e.srcd||e.src,e.dm''','''e.v.t,t(e.srcd||e.src),e.dm''')
rep('''].map(esc).join(';')));''','''].map(x=>LANG==='fr'||LANG==='nl'||LANG==='de'?x:String(x).replace(/^(-?\\d+),(\\d+)$/,'$1.$2')).map(esc).join(';')));''')
rep('''L.unshift('# site : '+SITE.name+' ('+SITE.lat+' ; '+SITE.lon+') — heures locales : '+tzLabel());''','''L.unshift('# '+t('site : {0}',SITE.name)+' ('+SITE.lat+' ; '+SITE.lon+') — '+t('heures locales : {0}',tzLabel()));''')
# ICS
rep('''e.df!==undefined?`Chute d'éclat ${e.df} %, impact ${e.imp}`:title(e))+` — ${SITE.name} : ${e.v.t}, Jupiter ${e.jup[1]}°, Soleil ${e.sun[1]}°`;''','''e.df!==undefined?`${t('Chute d’éclat')} ${e.df} %, ${t('impact')} ${e.imp}`:title(e))+` — ${SITE.name} : ${e.v.t}, `+t('Jupiter {0}° · Soleil {1}°',e.jup[1],e.sun[1]);''')
# mobile
rep('''mb.textContent=on?'Vue ordinateur':'Vue smartphone';''','''mb.textContent=on?t('Vue ordinateur'):t('Vue smartphone');''')
# pays
rep('''let DNfr=null, DNen=null; try{DNfr=new Intl.DisplayNames(['fr'],{type:'region'});}catch(_){} try{DNen=new Intl.DisplayNames(['en'],{type:'region'});}catch(_){}''','''let DNfr=null, DNen=null, DNloc=null; try{DNfr=new Intl.DisplayNames(['fr'],{type:'region'});}catch(_){} try{DNen=new Intl.DisplayNames(['en'],{type:'region'});}catch(_){} try{DNloc=new Intl.DisplayNames([LANG],{type:'region'});}catch(_){}''')
rep('''function ccName(cc){ try{ return (DNfr&&cc)?DNfr.of(cc.toUpperCase()):(cc||''); }catch(_){ return cc||''; } }''','''function ccName(cc){ try{ return (DNloc&&cc)?DNloc.of(cc.toUpperCase()):(cc||''); }catch(_){ return cc||''; } }
function ccNameFr(cc){ try{ return (DNfr&&cc)?DNfr.of(cc.toUpperCase()):(cc||''); }catch(_){ return cc||''; } }''')
rep('''CCN[r[3]]=[norm(ccName(r[3])),en,r[3].toLowerCase()]; }''','''CCN[r[3]]=[norm(ccNameFr(r[3])),en,r[3].toLowerCase(),norm(ccName(r[3]))]; }''')
rep('''return `${nf(Math.abs(lat),3)}° ${lat>=0?'N':'S'} ; ${nf(Math.abs(lon),3)}° ${lon>=0?'E':'O'}`;''','''return `${nf(Math.abs(lat),3)}° ${lat>=0?'N':'S'} ; ${nf(Math.abs(lon),3)}° ${lon>=0?'E':(LANG==='fr'?'O':'W')}`;''')
rep('''`<div class="small" data-k="online" style="cursor:pointer">Pas dans la liste ? Chercher en ligne (OpenStreetMap)…</div>`''','''`<div class="small" data-k="online" style="cursor:pointer">${t('Pas dans la liste ? Chercher en ligne (OpenStreetMap)…')}</div>`''')
rep('''r.length?'':'Aucune localité trouvée dans la liste intégrée — appuyez sur « Chercher en ligne ».');''','''r.length?'':t('Aucune localité trouvée dans la liste intégrée — appuyez sur « Chercher en ligne ».'));''')
rep('''showSug([],'Recherche en ligne…');''','''showSug([],t('Recherche en ligne…'));''')
rep('''accept-language=fr&q=''','''accept-language='+LANG+'&q=''')
rep('''list.length?'':'Aucun résultat en ligne pour « '+q+' ».');''','''list.length?'':t('Aucun résultat en ligne pour « {0} ».',q));''')
rep('''showSug([],'Recherche en ligne impossible (pas de connexion ?). Utilisez la liste intégrée ou les coordonnées manuelles.');''','''showSug([],t('Recherche en ligne impossible (pas de connexion ?). Utilisez la liste intégrée ou les coordonnées manuelles.'));''')
rep('''alertSite('Coordonnées invalides : latitude entre −90 et 90, longitude entre −180 et 180 (est positif).');''','''alertSite(t('Coordonnées invalides : latitude entre −90 et 90, longitude entre −180 et 180 (est positif).'));''')
rep('''innerHTML=`Site actuel : <b>${SITE.name}</b>${SITE.cc?', '+ccName(SITE.cc):''} — ${fmtCoord(SITE.lat,SITE.lon)} — fuseau ${SITE.tz.replace(/_/g,' ')} <a href="#" id="siteReset" style="margin-left:8px">revenir à Liège</a>`;''','''innerHTML=`${t('Site actuel :')} <b>${SITE.name}</b>${SITE.cc?', '+ccName(SITE.cc):''} — ${fmtCoord(SITE.lat,SITE.lon)} — ${t('fuseau')} ${SITE.tz.replace(/_/g,' ')} <a href="#" id="siteReset" style="margin-left:8px">${t('revenir à Liège')}</a>`;''')
rep('''textContent=`Visibles de nuit (Soleil < −12°, Jupiter > ${JMIN}°)`;''','''textContent=t('Visibles de nuit (Soleil < −12°, Jupiter > {0}°)',JMIN);''')
rep('''textContent=`Visibles de nuit ou au crépuscule nautique (Soleil < −6°, Jupiter > ${JMIN}°)`;''','''textContent=t('Visibles de nuit ou au crépuscule nautique (Soleil < −6°, Jupiter > {0}°)',JMIN);''')
rep('''textContent=`Jupiter levé (> ${JMIN}°), même au crépuscule`;''','''textContent=t('Jupiter levé (> {0}°), même au crépuscule',JMIN);''')
rep('''document.title='Phénomènes mutuels de Jupiter 2026-2027 — '+SITE.name;''','''document.title=t('Phénomènes mutuels de Jupiter 2026-2027')+' — '+SITE.name;''')
# ---------- persistance des filtres ----------
rep('''chipGroup('fType',F.types,x=>x); chipGroup('fDT',F.dt,x=>x); chipGroup('fSat',F.sats,x=>+x);''','''let PF=null; try{ PF=JSON.parse(localStorage.getItem('phemuFilters')||'null'); }catch(_){}
if(PF){ try{ if(PF.types){ F.types.clear(); PF.types.forEach(v=>F.types.add(v)); } if(PF.dt){ F.dt.clear(); PF.dt.forEach(v=>F.dt.add(v)); } if(PF.sats){ F.sats.clear(); PF.sats.forEach(v=>F.sats.add(+v)); }
  if(PF.vis) F.vis=PF.vis; if(typeof PF.future==='boolean') F.future=PF.future; if(PF.df!==undefined) F.df=+PF.df; }catch(_){} }
function syncChips(id,set,conv){ document.querySelectorAll('#'+id+' .chip').forEach(ch=>ch.classList.toggle('on',set.has(conv(ch.dataset.v)))); }
syncChips('fType',F.types,x=>x); syncChips('fDT',F.dt,x=>x); syncChips('fSat',F.sats,x=>+x);
document.getElementById('fVis').value=F.vis; document.getElementById('fDf').value=String(F.df); document.getElementById('fFuture').classList.toggle('on',F.future);
chipGroup('fType',F.types,x=>x); chipGroup('fDT',F.dt,x=>x); chipGroup('fSat',F.sats,x=>+x);''')
rep('''fFrom.value='2026-05'; fTo.value='2027-08'; fFrom.min=fTo.min='2026-05'; fFrom.max=fTo.max='2027-08';''','''fFrom.value='2026-05'; fTo.value='2027-08'; fFrom.min=fTo.min='2026-05'; fFrom.max=fTo.max='2027-08';
if(PF){ if(PF.from) fFrom.value=PF.from; if(PF.to) fTo.value=PF.to; }''')
rep('''let sortKey='t1', sortDir=1, shown=[];''','''let sortKey=(PF&&PF.sk)||'t1', sortDir=(PF&&PF.sd)||1, shown=[];
function saveF(){ try{ localStorage.setItem('phemuFilters',JSON.stringify({types:[...F.types],dt:[...F.dt],sats:[...F.sats],vis:F.vis,future:F.future,df:F.df,from:fFrom.value,to:fTo.value,sk:sortKey,sd:sortDir,zoom:document.getElementById('zoom').value})); }catch(_){} }''')
rep('''else {sortKey=k;sortDir=1;} renderTable(); });''','''else {sortKey=k;sortDir=1;} renderTable(); saveF(); });''')
rep('''function refresh(){ shown=computeShown(); renderTable(); drawChart(); }''','''function refresh(){ shown=computeShown(); renderTable(); drawChart(); saveF(); }''')
# démarrage : zoom mémorisé + sélecteur de langue + réinitialisation
rep('''buildTR(); buildJE(); buildGTR(); computeMutIn();
applySite(false);''','''buildTR(); buildJE(); buildGTR(); computeMutIn();
if(PF&&PF.zoom&&/^(0|4|8|16)$/.test(PF.zoom)) document.getElementById('zoom').value=PF.zoom;
applySite(false);
const langSel=document.getElementById('langSel'); langSel.innerHTML=Object.entries(LANGS).map(([k,v])=>`<option value="${k}"${k===LANG?' selected':''}>${v}</option>`).join('');
langSel.onchange=()=>{ try{ localStorage.setItem('phemuLang',langSel.value); }catch(_){} const u=new URL(location.href); u.searchParams.delete('lang'); location.href=u.toString(); };
document.getElementById('resetAll').onclick=ev=>{ ev.preventDefault(); if(!confirm(t('Effacer tous les réglages mémorisés (site, filtres, langue, Grande Tache Rouge, affichage) et revenir aux valeurs par défaut ?'))) return;
  try{ Object.keys(localStorage).filter(k=>k.startsWith('phemu')).forEach(k=>localStorage.removeItem(k)); }catch(_){} const u=new URL(location.href); u.searchParams.delete('lang'); location.href=u.toString(); };''')
# HTML : sélecteur de langue, data-h, lien de réinitialisation
rep('''  <div style="display:flex;gap:8px;flex-wrap:wrap">
    <button class="btn" id="mobileBtn"''','''  <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
    <select id="langSel" title="Langue / Language" aria-label="Langue / Language"></select>
    <button class="btn" id="mobileBtn"''')
rep('''    <div class="sub">Occultations et éclipses entre Io''','''    <div class="sub" data-h="hsub">Occultations et éclipses entre Io''')
import re
ul_start=t.index('<summary>Comment lire cette page')
i=0
def addh(m):
    global i
    i+=1
    return '<li data-h="m%d">'%i
seg_end=t.index('</ul>',ul_start)
seg=t[ul_start:seg_end]
seg=re.sub(r'<li>',addh,seg)
t=t[:ul_start]+seg+t[seg_end:]
print('methods li',i)
rep('''<footer class="foot">
  Réalisation :''','''<footer class="foot">
  <span data-h="foot">Réalisation :''')
rep('''théorie E5 (Lieske) et méthodes de J. Meeus
</footer>''','''théorie E5 (Lieske) et méthodes de J. Meeus</span><br>
  <a href="#" id="resetAll">Réinitialiser tous les réglages mémorisés</a>
</footer>''')
open('template.html','w',encoding='utf-8').write(t)
print('ok')
