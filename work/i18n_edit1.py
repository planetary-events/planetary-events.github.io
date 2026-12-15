t=open('template.html',encoding='utf-8').read()
def rep(a,b,cnt=1):
    global t
    n=t.count(a)
    assert n==cnt,(n,a[:100])
    t=t.replace(a,b)
# ---------- noyau i18n ----------
rep('''<script id="gaz" type="application/json">/*GAZ*/</script>
<script>
"use strict";''','''<script id="gaz" type="application/json">/*GAZ*/</script>
<script id="i18n" type="application/json">/*I18N*/</script>
<script>
"use strict";
/* ---------- langues ---------- */
const LANGS={fr:'Français',en:'English',nl:'Nederlands',de:'Deutsch',ja:'日本語'};
let LANG=null;
try{ const q=new URLSearchParams(location.search).get('lang'); if(q&&LANGS[q]){ LANG=q; localStorage.setItem('phemuLang',q); } }catch(_){}
if(!LANG){ try{ const s=localStorage.getItem('phemuLang'); if(s&&LANGS[s]) LANG=s; }catch(_){} }
if(!LANG){ const nl=(navigator.languages||[navigator.language||'fr']).map(x=>String(x).slice(0,2).toLowerCase()).find(x=>LANGS[x]); LANG=nl||'en'; }
const I18N=JSON.parse(document.getElementById('i18n').textContent), TT=I18N[LANG]||{}, MISSING=new Set();
function t(s,...a){ let r=s; if(LANG!=='fr'){ if(TT[s]!==undefined) r=TT[s]; else MISSING.add(s); } return a.length? r.replace(/\\{(\\d)\\}/g,(m,i)=>a[+i]) : r; }
const LOCALE={fr:'fr-BE',en:'en-GB',nl:'nl-BE',de:'de-DE',ja:'ja-JP'}[LANG];
document.documentElement.lang=LANG;
function i18nStatic(){
  if(LANG==='fr') return;
  document.querySelectorAll('[data-h]').forEach(el=>{ const k='h:'+el.dataset.h; if(TT[k]!==undefined) el.innerHTML=TT[k]; else MISSING.add(k); });
  const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode:n=>{ const p=n.parentNode; if(!p||/^(SCRIPT|STYLE)$/.test(p.nodeName)||p.closest('[data-h]')) return NodeFilter.FILTER_REJECT; return /[A-Za-zÀ-ÿ]/.test(n.nodeValue)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT; }});
  const L=[]; while(tw.nextNode()) L.push(tw.currentNode);
  for(const n of L){ const v=n.nodeValue, k=v.trim().replace(/\\s+/g,' '); if(TT[k]!==undefined){ const m=v.match(/^\\s*/)[0], e=v.match(/\\s*$/)[0]; n.nodeValue=m+TT[k]+e; } else MISSING.add(k); }
  document.querySelectorAll('[title],[placeholder]').forEach(el=>{ for(const at of ['title','placeholder']){ const v=el.getAttribute(at); if(!v) continue; if(TT[v]!==undefined) el.setAttribute(at,TT[v]); else MISSING.add(v); } });
}
i18nStatic();''')
# noms
rep('''const NAMES = {1:'Io',2:'Europe',3:'Ganymède',4:'Callisto'};
const NAMES_DE = {1:"d'Io",2:"d'Europe",3:'de Ganymède',4:'de Callisto'};''','''const NAMES = ({fr:{1:'Io',2:'Europe',3:'Ganymède',4:'Callisto'},en:{1:'Io',2:'Europa',3:'Ganymede',4:'Callisto'},nl:{1:'Io',2:'Europa',3:'Ganymedes',4:'Callisto'},de:{1:'Io',2:'Europa',3:'Ganymed',4:'Kallisto'},ja:{1:'イオ',2:'エウロパ',3:'ガニメデ',4:'カリスト'}})[LANG];
const NAMES_DE = LANG==='fr'? {1:"d'Io",2:"d'Europe",3:'de Ganymède',4:'de Callisto'} : NAMES;''')
rep('''const SUBTXT = {OC:{T:'totale',A:'annulaire',P:'partielle'},EC:{T:'totale',A:'annulaire',P:'partielle',p:'par la pénombre'}};
const CATTXT = {ombres:'Double transit d’ombres',satellites:'Double transit de satellites',mixte:'Transit satellite + ombre',triple:'Triple transit'};''','''const SUBTXT = {OC:{T:t('totale'),A:t('annulaire'),P:t('partielle')},EC:{T:t('totale'),A:t('annulaire'),P:t('partielle'),p:t('par la pénombre')}};
const CATTXT = {ombres:t('Double transit d’ombres'),satellites:t('Double transit de satellites'),mixte:t('Transit satellite + ombre'),triple:t('Triple transit')};''')
# fuseau / formats
rep('''function tzLabel(){ if(TMODE==='ut') return 'TU'; if(SITE.tz==='Europe/Brussels') return 'heure belge'; return 'heure locale ('+SITE.tz.replace(/_/g,' ')+')'; }''','''const UTL=LANG==='fr'?'TU':'UT';
function tzLabel(){ if(TMODE==='ut') return UTL; if(SITE.tz==='Europe/Brussels') return t('heure belge'); return t('heure locale ({0})',SITE.tz.replace(/_/g,' ')); }''')
rep('''const JOURS=['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'], MOIS=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];''','''let JOURS=['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'], MOIS=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
const DFMT = LANG==='fr'?null:new Intl.DateTimeFormat(LOCALE,{timeZone:'UTC',weekday:'short',day:'numeric',month:'short',year:'numeric'});
const DFMT2 = LANG==='fr'?null:new Intl.DateTimeFormat(LOCALE,{timeZone:'UTC',weekday:'short',day:'numeric',month:'short'});
const DFMT3 = LANG==='fr'?null:new Intl.DateTimeFormat(LOCALE,{timeZone:'UTC',weekday:'short',day:'numeric'});
if(LANG!=='fr'){ const wf=new Intl.DateTimeFormat(LOCALE,{timeZone:'UTC',weekday:'short'}), mf=new Intl.DateTimeFormat(LOCALE,{timeZone:'UTC',month:'short'});
  JOURS=[0,1,2,3,4,5,6].map(i=>wf.format(Date.UTC(2023,0,1+i))); MOIS=[...Array(12).keys()].map(i=>mf.format(Date.UTC(2023,i,15))); }''')
rep('''function fDate(ts){ const {d}=loc(ts); return `${JOURS''','''function fDate(ts){ const {d}=loc(ts); if(DFMT) return DFMT.format(d); return `${JOURS''')
rep('''return `${p2(d.getUTCHours())}h${p2(d.getUTCMinutes())}`+(sec?''','''return `${p2(d.getUTCHours())}${LANG==='fr'?'h':':'}${p2(d.getUTCMinutes())}`+(sec?''')
rep('''(sec?`:${p2(d.getUTCSeconds())}`:'')+' TU'; }''','''(sec?`:${p2(d.getUTCSeconds())}`:'')+' '+UTL; }''')
rep('''x.toLocaleString('fr-BE',''','''x.toLocaleString(LOCALE,''')
# visibilité
for a in ["'De nuit'","'Jupiter couché'","'Jupiter trop bas'","'Plein jour'","'Crépuscule civil'","'Crépuscule nautique'","'Nuit noire'"]:
    t=t.replace("t:"+a,"t:t("+a+")").replace("?"+a,"?t("+a+")")
rep('''t:`En partie de nuit (${Math.round(e.nightfrac*100)} %)`''','''t:t('En partie de nuit ({0} %)',Math.round(e.nightfrac*100))''')
rep(''':'De nuit',night:true,up:true};
}''',''':t('De nuit'),night:true,up:true};
}''')
# titres
rep('''  if(e.k==='TR') return (e.sh?'Ombre ':'Transit ')+NAMES_DE[e.s]+(e.sh?' sur Jupiter':'');
  if(e.k==='GTR') return 'Grande Tache Rouge visible (méridien central à '+fTime(e.tm)+')';
  if(e.k==='JE') return 'Éclipse '+NAMES_DE[e.s]+' par Jupiter ('+jeTxt(e)+')';
  const v = e.k==='OC'?'occulte':'éclipse';
  return `${NAMES[e.a]} ${v} ${NAMES[e.b]}`;''','''  if(e.k==='TR') return e.sh?t('Ombre {0} sur Jupiter',NAMES_DE[e.s]):t('Transit {0}',NAMES_DE[e.s]);
  if(e.k==='GTR') return t('Grande Tache Rouge visible (méridien central à {0})',fTime(e.tm));
  if(e.k==='JE') return t('Éclipse {0} par Jupiter ({1})',NAMES_DE[e.s],jeTxt(e));
  return e.k==='OC'? t('{0} occulte {1}',NAMES[e.a],NAMES[e.b]) : t('{0} éclipse {1}',NAMES[e.a],NAMES[e.b]);''')
rep('''  if(e.k==='JE') return `<span class="sat s${e.s}">${NAMES[e.s]}</span> éclipsé par Jupiter <span class="small">(${jeTxt(e)})</span>`;
  if(e.k==='TR') return `${e.sh?'Ombre':'Transit'} <span class="sat s${e.s}">${NAMES_DE[e.s]}</span>${e.sh?' sur Jupiter':''}`;
  if(e.k==='GTR') return `Grande Tache Rouge visible · <b>méridien central à ${fTime(e.tm)}</b> <span class="small">(L2 ${nf(grsL(e.tm),0)}°)</span>`;''','''  if(e.k==='JE') return t('{0} éclipsé par Jupiter',`<span class="sat s${e.s}">${NAMES[e.s]}</span>`)+` <span class="small">(${jeTxt(e)})</span>`;
  if(e.k==='TR') return e.sh?t('Ombre {0} sur Jupiter',`<span class="sat s${e.s}">${NAMES_DE[e.s]}</span>`):t('Transit {0}',`<span class="sat s${e.s}">${NAMES_DE[e.s]}</span>`);
  if(e.k==='GTR') return t('Grande Tache Rouge visible')+` · <b>${t('méridien central à {0}',fTime(e.tm))}</b> <span class="small">(L2 ${nf(grsL(e.tm),0)}°)</span>`;''')
rep('''  const v = e.k==='OC'?'occulte':'éclipse';
  return `<span class="sat s${e.a}">${NAMES[e.a]}</span> ${v} <span class="sat s${e.b}">${NAMES[e.b]}</span> <span class="small">${SUBTXT[e.k][e.sub]||''}</span>`;''','''  const A=`<span class="sat s${e.a}">${NAMES[e.a]}</span>`, B=`<span class="sat s${e.b}">${NAMES[e.b]}</span>`;
  return (e.k==='OC'? t('{0} occulte {1}',A,B) : t('{0} éclipse {1}',A,B))+` <span class="small">${SUBTXT[e.k][e.sub]||''}</span>`;''')
rep('''src:'IMCCE',srcd:'IMCCE (phénomènes des satellites)'}); NTR++; } }
function jeTxt(e){ return e.tD&&e.tR?'disparition et réapparition':e.tD?'disparition dans l’ombre':'réapparition hors de l’ombre'; }''','''src:'IMCCE',srcd:'IMCCE (phénomènes des satellites)'}); NTR++; } }
function jeTxt(e){ return e.tD&&e.tR?t('disparition et réapparition'):e.tD?t('disparition dans l’ombre'):t('réapparition hors de l’ombre'); }''')
rep('''function dtObjTxt(o){ return (o.k==='T'?'Transit ':'Ombre ')+ NAMES_DE[o.s]; }''','''function dtObjTxt(o){ return o.k==='T'?t('Transit {0}',NAMES_DE[o.s]):t('Ombre {0}',NAMES_DE[o.s]); }''')
rep('''  const c=[['16 déc. 2026','Équinoxe sur Jupiter'],['11 févr. 2027','Opposition de Jupiter'],
    [mu.length,'phénomènes mutuels (mai 2026 – août 2027)'],[night.length,'visibles de nuit depuis '+SITE.name],
    [fut.length,'encore à venir de nuit'],[sh.length,'doubles transits d’ombres de nuit']];''','''  const dd=ts=>LANG==='fr'?null:new Intl.DateTimeFormat(LOCALE,{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'}).format(ts);
  const c=[[dd(Date.UTC(2026,11,16))||'16 déc. 2026',t('Équinoxe sur Jupiter')],[dd(Date.UTC(2027,1,11))||'11 févr. 2027',t('Opposition de Jupiter')],
    [mu.length,t('phénomènes mutuels (mai 2026 – août 2027)')],[night.length,t('visibles de nuit depuis {0}',SITE.name)],
    [fut.length,t('encore à venir de nuit')],[sh.length,t('doubles transits d’ombres de nuit')]];''')
# tableau
rep('''return `IMCCE<br><span title="Écart de mon calcul E5 sur l’heure de début">E5''','''return `IMCCE<br><span title="${t('Écart de mon calcul E5 sur l’heure de début')}">E5''')
rep('''fact('Vérification par mon calcul (E5)','non retrouvé')''','''fact(t('Vérification par mon calcul (E5)'),t('non retrouvé'))''')
rep('''return fact('Vérification par mon calcul (E5)',`début ${fTime(e.e5[0],1)} <span class="small">(${sgnMin(e.e5[0]-e.t1)})</span><br>fin ${fTime(e.e5[1],1)} <span class="small">(${sgnMin(e.e5[1]-e.t2)})</span>${e.e5.length>2?`<br>impact ${nf(e.e5[2],2)}''','''return fact(t('Vérification par mon calcul (E5)'),`${t('début')} ${fTime(e.e5[0],1)} <span class="small">(${sgnMin(e.e5[0]-e.t1)})</span><br>${t('fin')} ${fTime(e.e5[1],1)} <span class="small">(${sgnMin(e.e5[1]-e.t2)})</span>${e.e5.length>2?`<br>${t('impact')} ${nf(e.e5[2],2)}''')
rep('''({OC:'Occultation',EC:'Éclipse',DT:'Double transit',TR:'Transit',GTR:'GTR',JE:'Éclipse par Jupiter'})[e.k]''','''t(({OC:'Occultation',EC:'Éclipse',DT:'Double transit',TR:'Transit',GTR:'GTR',JE:'Éclipse par Jupiter'})[e.k])''')
rep('''<span class="small">(limbe ${e.dl<0?'devant le disque':nf(e.dl,0)+'″'})</span>''','''<span class="small">(${t('limbe')} ${e.dl<0?t('devant le disque'):nf(e.dl,0)+'″'})</span>''')
rep('''${e.t1===e.t2?'à '+fTime(e.t1):fTime(e.t1)+' → '+fTime(e.t2)} <span class="small">(${fUT(e.t1)})</span></td>''','''${e.t1===e.t2?t('à {0}',fTime(e.t1)):fTime(e.t1)+' → '+fTime(e.t2)} <span class="small">(${fUT(e.t1)})</span></td>''')
rep('''<span class="tag t-${m.k}">${m.k==='OC'?'Occultation':'Éclipse'}</span>''','''<span class="tag t-${m.k}">${m.k==='OC'?t('Occultation'):t('Éclipse')}</span>''')
rep('''${e.hidp?`<div class="mutin twnote">⚠ ${NAMES[e.b]==NAMES[e.b]&&e.hidw.startsWith('satellite')?NAMES[e.a]+' est':NAMES[e.b]+' est'} ${e.hidw.replace('satellite éclipsant ','')} pendant ${e.hidp} % du phénomène</div>`:''}${e.tw?`<div class="mutin twnote">au crépuscule nautique : hors du filtre « de nuit », affiché à titre indicatif</div>`:''}${e.inDT?`<div class="mutin">pendant un <a href="#" data-open="${e.inDT.id}">double transit</a></div>`:''}''','''${e.hidp?`<div class="mutin twnote">⚠ ${hidTxt(e)}</div>`:''}${e.tw?`<div class="mutin twnote">${t('au crépuscule nautique : hors du filtre « de nuit », affiché à titre indicatif')}</div>`:''}${e.inDT?`<div class="mutin">${t('pendant un {0}',`<a href="#" data-open="${e.inDT.id}">${t('double transit')}</a>`)}</div>`:''}''')
rep('''<td data-l="Durée" class="nowrap">''','''<td data-l="${t('Durée')}" class="nowrap">''')
rep('''<td data-l="Chute d'éclat">''','''<td data-l="${t('Chute d’éclat')}">''')
rep('''<td data-l="Impact">''','''<td data-l="${t('Impact')}">''')
rep('''<td data-l="Distance à Jupiter">''','''<td data-l="${t('Distance à Jupiter')}">''')
rep('''<td data-l="Visibilité"><span class="tag ${e.v.c}">${e.v.t}</span><div class="small">Jupiter ${nf(e.jup[1],0)}° · Soleil ${nf(e.sun[1],0)}°</div></td>''','''<td data-l="${t('Visibilité')}"><span class="tag ${e.v.c}">${e.v.t}</span><div class="small">${t('Jupiter {0}° · Soleil {1}°',nf(e.jup[1],0),nf(e.sun[1],0))}</div></td>''')
rep('''<td data-l="Source" class="nowrap">''','''<td data-l="${t('Source')}" class="nowrap">''')
rep(''''<tr><td colspan="8" class="small">Aucun événement ne correspond aux filtres.</td></tr>';''','''`<tr><td colspan="8" class="small">${t('Aucun événement ne correspond aux filtres.')}</td></tr>`;''')
rep('''textContent=` — ${nn} événement${nn>1?'s':''}`+(ntw?` (+ ${ntw} au crépuscule nautique, en retrait)`:'');''','''textContent=' — '+(nn>1?t('{0} événements',nn):t('{0} événement',nn))+(ntw?' '+t('(+ {0} au crépuscule nautique, en retrait)',ntw):'');''')
open('template.html','w',encoding='utf-8').write(t)
print('ok')
