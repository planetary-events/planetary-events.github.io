"use strict";
/* ---------- Planetary Events : planète affichée (?planet=, sinon dernier choix, sinon opposition la plus proche) ---------- */
/* oppositions 2016-2035 (à un jour près) : à la première ouverture, la page montre la planète dont l’opposition la plus proche de la date du jour est la plus proche */
const OPPL={jupiter:['2016-03-08','2017-04-07','2018-05-09','2019-06-10','2020-07-14','2021-08-20','2022-09-26','2023-11-03','2024-12-07','2026-01-10','2027-02-11','2028-03-12','2029-04-12','2030-05-13','2031-06-15','2032-07-19','2033-08-24','2034-09-29','2035-11-04'],
  mars:['2016-05-22','2018-07-27','2020-10-13','2022-12-08','2025-01-16','2027-02-19','2029-03-25','2031-05-04','2033-06-27','2035-09-15'],
  saturne:['2016-06-03','2017-06-15','2018-06-27','2019-07-09','2020-07-20','2021-08-02','2022-08-14','2023-08-27','2024-09-08','2025-09-21','2026-10-04','2027-10-18','2028-10-30','2029-11-13','2030-11-27','2031-12-11','2032-12-24','2034-01-08','2035-01-22']};
const oppNear=(pl,n)=>Math.min(...OPPL[pl].map(d=>Math.abs(Date.parse(d+'T12:00:00Z')-n)));
const OPPS={jupiter:Date.UTC(2027,1,11,12),mars:Date.UTC(2027,1,19,15)};
/* adresse : ?planet=saturn (anglais) ; ?planet=saturne reste accepté ; en interne, la planète s'appelle « saturne » */
const PLANET=(()=>{ try{ let q=new URLSearchParams(location.search).get('planet'); if(q==='saturn') q='saturne'; if(q==='mars'||q==='jupiter'||q==='saturne'){ localStorage.setItem('pevPlanet',q); return q; } const v=localStorage.getItem('pevPlanet'); if(v==='mars'||v==='jupiter'||v==='saturne') return v; }catch(_){}
  const n=Date.now(); return ['jupiter','mars','saturne'].sort((a,b)=>oppNear(a,n)-oppNear(b,n))[0]; })();
const MARS=PLANET==='mars', SATURNE=PLANET==='saturne';
/* ordre des boutons du sélecteur : d'abord la planète dont l'opposition la plus proche est la plus proche (même règle que la planète par défaut) */
(()=>{ const sw=document.querySelector('.pswitch'); if(!sw) return; const n=Date.now();
  [['jupiter','pJ'],['mars','pM'],['saturne','pS']].sort((a,b)=>oppNear(a[0],n)-oppNear(b[0],n)).forEach(([p,id])=>{ const a=document.getElementById(id); if(a) sw.appendChild(a); }); })();
/* Saturne : « Jupiter » remplacé dans les textes communs */
const PWS={fr:[/Jupiter/g,'Saturne'],en:[/Jupiter/g,'Saturn'],nl:[/Jupiter/g,'Saturnus'],de:[/Jupiter/g,'Saturn'],es:[/Júpiter/g,'Saturno'],it:[/Giove/g,'Saturno'],pt:[/Júpiter/g,'Saturno'],ja:[/木星/g,'土星'],zh:[/木星/g,'土星']};
const PW={fr:[/Jupiter/g,'Mars'],en:[/Jupiter/g,'Mars'],nl:[/Jupiter/g,'Mars'],de:[/Jupiter/g,'Mars'],es:[/Júpiter/g,'Marte'],it:[/Giove/g,'Marte'],pt:[/Júpiter/g,'Marte'],ja:[/木星/g,'火星'],zh:[/木星/g,'火星']};
/* ---------- langues ---------- */
/* données : intégrées à la page (fichier autonome) ou chargées à part par la page publiée (d/*.js, seulement celles de la planète et de la langue affichées) */
function pevLoad(id){ const P=window.PEVD; if((P&&P[id]!==undefined)||document.getElementById(id)) return Promise.resolve(pevJ(id));
  return new Promise(res=>{ const f=window.PEVF&&PEVF[id]; if(!f) return res(null); const s=document.createElement('script'); s.src=f; s.onload=()=>res((window.PEVD||{})[id]??null); s.onerror=()=>res(null); document.head.appendChild(s); }); }
function pevJ(id){ const P=window.PEVD; if(P&&P[id]!==undefined) return P[id]; const e=document.getElementById(id); return e?JSON.parse(e.textContent):null; }
const LANGS={fr:'Français',en:'English',nl:'Nederlands',de:'Deutsch',es:'Español',it:'Italiano',pt:'Português',ja:'日本語',zh:'简体中文'};
let LANG=null;
try{ const q=new URLSearchParams(location.search).get('lang'); if(q&&LANGS[q]){ LANG=q; localStorage.setItem('phemuLang',q); } }catch(_){}
if(!LANG){ try{ const s=localStorage.getItem('phemuLang'); if(s&&LANGS[s]) LANG=s; }catch(_){} }
if(!LANG){ const nl=(navigator.languages||[navigator.language||'fr']).map(x=>String(x).slice(0,2).toLowerCase()).find(x=>LANGS[x]); LANG=nl||'en'; }
const I18N=pevJ('i18n')||{}, TT=I18N[LANG]||{}, MISSING=new Set();
function t(s,...a){ let r=s; if(LANG!=='fr'){ if(TT[s]!==undefined) r=TT[s]; else MISSING.add(s); } if(MARS){ const p=PW[LANG]||PW.fr; r=r.replace(p[0],p[1]); } else if(SATURNE){ const p=PWS[LANG]||PWS.fr; r=r.replace(p[0],p[1]); } return a.length? r.replace(/\{(\d)\}/g,(m,i)=>a[+i]) : r; }
const LOCALE={fr:'fr-BE',en:'en-GB',nl:'nl-BE',de:'de-DE',es:'es-ES',it:'it-IT',pt:'pt-BR',ja:'ja-JP',zh:'zh-CN'}[LANG];
document.documentElement.lang=LANG;
/* adresse de référence (canonique) propre à chaque langue : ?lang=xx se déclare elle-même, la racine sans paramètre reste la page par défaut (x-default) ;
   même chose pour l'adresse de partage. Une seule balise fixe pour toutes les langues faisait exclure ?lang=fr de l'index Google (21/12/2026). */
try{ const q=new URLSearchParams(location.search), lp=q.get('lang'), pm=q.get('planet')==='mars'?'mars':['saturn','saturne'].includes(q.get('planet'))?'saturn':'', B='https://planetary-events.github.io/';
  const ps=[]; if(pm) ps.push('planet='+pm); if(lp&&LANGS[lp]) ps.push('lang='+lp); const cu=B+(ps.length?'?'+ps.join('&'):'');
  let c=document.querySelector('link[rel=canonical]'); if(!c){ c=document.createElement('link'); c.rel='canonical'; document.head.appendChild(c); } c.href=cu;
  const o=document.querySelector('meta[property="og:url"]'); if(o) o.content=cu; }catch(_){}
function i18nStatic(){
  if(LANG==='fr') return;
  document.querySelectorAll('[data-h]').forEach(el=>{ const k='h:'+el.dataset.h; if(TT[k]!==undefined) el.innerHTML=TT[k]; else MISSING.add(k); });
  const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode:n=>{ const p=n.parentNode; if(!p||/^(SCRIPT|STYLE)$/.test(p.nodeName)||p.closest('[data-h]')) return NodeFilter.FILTER_REJECT; return /[A-Za-zÀ-ÿ]/.test(n.nodeValue)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT; }});
  const L=[]; while(tw.nextNode()) L.push(tw.currentNode);
  for(const n of L){ const v=n.nodeValue, k=v.trim().replace(/\s+/g,' '); if(TT[k]!==undefined){ const m=v.match(/^\s*/)[0], e=v.match(/\s*$/)[0]; n.nodeValue=m+TT[k]+e; } else MISSING.add(k); }
  document.querySelectorAll('[title],[placeholder]').forEach(el=>{ for(const at of ['title','placeholder']){ const v=el.getAttribute(at); if(!v) continue; if(TT[v]!==undefined) el.setAttribute(at,TT[v]); else MISSING.add(v); } });
}
i18nStatic();
let REAL=true; // la vue réaliste s’affiche toujours par défaut
let DRAW_TS=Date.now();
let RANGE='evt', SPEED=1, WIDE=null, WOBJS=[], WMUT=[], WJE=[], WEXT=2.6, WSATS=new Set(), TLG=null;
let WZ=null, ZMODE='auto'; try{ const z=localStorage.getItem('phemuZoomA'); if(z&&/^(fix|auto|all)$/.test(z)) ZMODE=z; }catch(_){}
try{ const r=localStorage.getItem('phemuRange'); if(r&&/^(evt|h1|h2|seq|obs|night)$/.test(r)) RANGE=r; const s=localStorage.getItem('phemuSpeed'); if(s==='real') SPEED='real'; else if(parseFloat(s)>0) SPEED=parseFloat(s); }catch(_){}
const D = JSON.parse(document.getElementById('data').textContent);
/*@MARS_LAYER@*/
let EV = D.events; const EV0 = EV; splitDT(EV);   /* EV : phénomènes de la saison affichée dans le calendrier et la liste ; EV0 : saison intégrée */ const NBASE=EV.length; let NTR=0; const TRL=[];
const NAMES = ({fr:{1:'Io',2:'Europe',3:'Ganymède',4:'Callisto'},en:{1:'Io',2:'Europa',3:'Ganymede',4:'Callisto'},nl:{1:'Io',2:'Europa',3:'Ganymedes',4:'Callisto'},de:{1:'Io',2:'Europa',3:'Ganymed',4:'Kallisto'},ja:{1:'イオ',2:'エウロパ',3:'ガニメデ',4:'カリスト'},es:{1:'Ío',2:'Europa',3:'Ganímedes',4:'Calisto'},it:{1:'Io',2:'Europa',3:'Ganimede',4:'Callisto'},pt:{1:'Io',2:'Europa',3:'Ganimedes',4:'Calisto'},zh:{1:'木卫一',2:'木卫二',3:'木卫三',4:'木卫四'}})[LANG];
const NAMES_DE = LANG==='fr'? {1:"d'Io",2:"d'Europe",3:'de Ganymède',4:'de Callisto'} : NAMES;
const RKM = {1:1821.6,2:1560.8,3:2631.2,4:2410.3};
const VMAG = {1:4.97,2:5.29,3:4.61,4:5.65};
const SCOL = {1:'#f3d36b',2:'#e9e3d2',3:'#b9a58c',4:'#8b8f99'};
const RJ = 71492, FLAT = 1.071374;
const SUBTXT = {OC:{T:t('totale'),A:t('annulaire'),P:t('partielle')},EC:{T:t('totale'),A:t('annulaire'),P:t('partielle'),p:t('par la pénombre')}};
const CATTXT = {ombres:t('Double transit d’ombres'),satellites:t('Double transit de satellites'),mixte:t('Transit satellite + ombre'),triple:t('Triple transit')};
const DAY = 86400000, NOW = Date.now();

/* ---------- heure de Belgique (règles UE) ---------- */
/* ---------- site & fuseau ---------- */
const SITE_DEF={name:'Liège',cc:'BE',lat:50.6326,lon:5.5797,tz:'Europe/Brussels'};
let SITE=Object.assign({},SITE_DEF), JMIN=10, TMODE='site';
/* hauteur maximale du Soleil pour observer (0 = Soleil couché, −6, −12) : limite les animations de la nuit, « Conditions ce soir » et le filtre par défaut de la carte de la saison */
let SUNMAX=0, SUN_SAVED=false;
try{ const s=JSON.parse(localStorage.getItem('phemuSite')||'null'); if(s){ if(s.site) SITE=s.site; if(s.jmin) JMIN=s.jmin; if(s.tmode) TMODE=s.tmode; if([0,-6,-12].includes(s.sunmax)){ SUNMAX=s.sunmax; SUN_SAVED=true; } } }catch(_){}
function saveSite(){ try{localStorage.setItem('phemuSite',JSON.stringify({site:SITE,jmin:JMIN,tmode:TMODE,sunmax:SUNMAX}));}catch(_){} }
const sunLim=()=>SUNMAX===0?-0.833:SUNMAX; // Soleil couché : bord supérieur sous l'horizon, réfraction comprise
const visFromSun=v=>v===0?'up':v===-6?'twil':'night';
const tzCache=new Map(); let tzFmt=null, tzFmtZone=null;
function tzOff(ts){
  if(TMODE==='ut') return 0;
  const key=SITE.tz+'|'+Math.floor(ts/1800000); let v=tzCache.get(key); if(v!==undefined) return v;
  try{
    if(tzFmtZone!==SITE.tz){ tzFmt=new Intl.DateTimeFormat('en-US',{timeZone:SITE.tz,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}); tzFmtZone=SITE.tz; }
    const t0=Math.floor(ts/1800000)*1800000; const p={}; tzFmt.formatToParts(new Date(t0)).forEach(x=>p[x.type]=x.value);
    v=(Date.UTC(+p.year,+p.month-1,+p.day,+p.hour%24,+p.minute)-t0)/3600000;
  }catch(_){ v=Math.round(SITE.lon/15); }
  tzCache.set(key,v); return v;
}
const UTL=['fr','es','it','pt'].includes(LANG)?'TU':'UT';
const tzU=()=>TMODE==='ut'?` (${UTL})`:'';   /* le fuseau n’est plus rappelé quand le TU suit entre parenthèses */
/* titres des graphiques à axe horaire : « (heure locale) » ou « (TU) » selon le choix */
function tzTitles(){ const s=' ('+(TMODE==='ut'?t('abscisse en TU'):t('abscisse en heure locale'))+')';
  document.querySelectorAll('[data-tzt]').forEach(el=>{ let sp=el.querySelector(':scope>.tzT'); if(!sp){ sp=document.createElement('span'); sp.className='tzT'; el.insertBefore(sp,el.querySelector(':scope>.jnsub')); } sp.textContent=s+(el.querySelector(':scope>.jnsub')?' ':''); }); }
function tzLabel(){ if(TMODE==='ut') return UTL; if(SITE.tz==='Europe/Brussels') return t('heure belge'); return t('heure locale ({0})',SITE.tz.replace(/_/g,' ')); }
const p2=n=>String(n).padStart(2,'0');
let JOURS=['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'], MOIS=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
const DFMT = LANG==='fr'?null:new Intl.DateTimeFormat(LOCALE,{timeZone:'UTC',weekday:'short',day:'numeric',month:'short',year:'numeric'});
const DFMT2 = LANG==='fr'?null:new Intl.DateTimeFormat(LOCALE,{timeZone:'UTC',weekday:'short',day:'numeric',month:'short'});
const DFMT3 = LANG==='fr'?null:new Intl.DateTimeFormat(LOCALE,{timeZone:'UTC',weekday:'short',day:'numeric'});
if(LANG!=='fr'){ const wf=new Intl.DateTimeFormat(LOCALE,{timeZone:'UTC',weekday:'short'}), mf=new Intl.DateTimeFormat(LOCALE,{timeZone:'UTC',month:'short'});
  JOURS=[0,1,2,3,4,5,6].map(i=>wf.format(Date.UTC(2023,0,1+i))); MOIS=[...Array(12).keys()].map(i=>mf.format(Date.UTC(2023,i,15))); }
function loc(ts){ const o=tzOff(ts); const d=new Date(ts+Math.round(o*3600000)); return {d, o}; }
let DSHORT=null; try{ DSHORT=new Intl.DateTimeFormat(LOCALE,{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'}); }catch(_){}
function fDay(ts){ const {d}=loc(ts); return DSHORT?DSHORT.format(d):`${JOURS[d.getUTCDay()]} ${d.getUTCDate()}`; }
function fDate(ts){ const {d}=loc(ts); if(DFMT) return DFMT.format(d); return `${JOURS[d.getUTCDay()]} ${d.getUTCDate()} ${MOIS[d.getUTCMonth()]} ${d.getUTCFullYear()}`; }
function fTime(ts,sec){ const {d}=loc(ts); return `${p2(d.getUTCHours())}${LANG==='fr'?'h':':'}${p2(d.getUTCMinutes())}`+(sec?`:${p2(d.getUTCSeconds())}`:''); }
/* heure TU ; précédée de la date TU quand celle-ci n’est pas la même qu’en heure locale (ex. 23h30 locale le 19 = 22h30 TU le 19, mais 00h30 le 20 = 23h30 TU le 19) */
let FDUT=null;
function fUT0(ts,sec){ const d=new Date(ts), h=`${p2(d.getUTCHours())}${LANG==='fr'?'h':':'}${p2(d.getUTCMinutes())}`+(sec?`:${p2(d.getUTCSeconds())}`:'');
  if(TMODE==='ut'||loc(ts).d.toISOString().slice(0,10)===d.toISOString().slice(0,10)) return h;
  if(!FDUT||FDUT.l!==LANG){ FDUT={l:LANG,f:new Intl.DateTimeFormat(LOCALE,{day:'numeric',month:'short',timeZone:'UTC'})}; } return FDUT.f.format(d)+' '+h; }
function fUT(ts,sec){ return fUT0(ts,sec)+' '+UTL; }
/* Heure locale suivie du TU entre parenthèses (en mode TU : seulement le TU). Variantes « p » = texte brut (canvas, infobulles, titres). */
const uTp=(ts,sec)=>TMODE==='ut'?'':` (${fUT(ts,sec)})`;
const uT=(ts,sec)=>TMODE==='ut'?'':` <span class="small utc">(${fUT(ts,sec)})</span>`;
const fTUp=(ts,sec)=>fTime(ts,sec)+uTp(ts,sec), fTU=(ts,sec)=>fTime(ts,sec)+uT(ts,sec);
const uRp=(a,b,sep=' → ')=>TMODE==='ut'?'':` (${fUT0(a)}${sep}${fUT0(b)} ${UTL})`;
const uR=(a,b,sep=' → ')=>TMODE==='ut'?'':` <span class="small utc">(${fUT0(a)}${sep}${fUT0(b)} ${UTL})</span>`;
const fRgp=(a,b,sep=' → ')=>fTime(a)+sep+fTime(b)+uRp(a,b,sep), fRg=(a,b,sep=' → ')=>fTime(a)+sep+fTime(b)+uR(a,b,sep);
function fDur(m){ if(m<60) return (m<10?m.toFixed(1):Math.round(m))+' min'; const h=Math.floor(m/60); return `${h} h ${p2(Math.round(m-60*h))}`; }
const nf=(x,d=1)=>x.toLocaleString(LOCALE,{minimumFractionDigits:d,maximumFractionDigits:d});

/* ---------- hauteurs (Soleil, Jupiter) pour le site ---------- */
const EPH=D.eph;
/* Tables longues (DE421, 1 point par jour, 31 déc. 2015 – 4 janv. 2036) : Soleil, Jupiter, Mars et aspect de Mars, hors de la saison */
const LTAB=(()=>{ try{ const j=JSON.parse(document.getElementById('ltab').textContent), bin=atob(j.b), u8=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) u8[i]=bin.charCodeAt(i);
  const a=new Int32Array(u8.buffer), n=j.n, O={t0:j.t0,step:j.step,n}; j.keys.forEach((k,r)=>{ const f=new Float64Array(n); let c=0; for(let i=0;i<n;i++){ c+=a[r*n+i]; f[i]=c*1e-5; } O[k]=f; }); return O; }catch(_){ return null; } })();
/* fenêtre de dates consultables (« … cette nuit », encart Conditions, liens) */
const PEV_T0=Date.UTC(2016,0,1,12), PEV_T1=Date.UTC(2035,11,31,12);
function pevWin(pl){ if(true) return [nightStartOf(PEV_T0),nightStartOf(PEV_T1)]; const a=D.meta.T0, b=a+D.meta.NDAYS*DAY; return [nightStartOf(a+DAY/2),nightStartOf(b-DAY/2)]; }
/* saisons : d’une conjonction avec le Soleil à la suivante (DE421) ; nom = années de visibilité (un mois après / avant les conjonctions) */
const CONJ={jupiter:['2015-08-26','2016-09-26','2017-10-27','2018-11-26','2019-12-28','2021-01-29','2022-03-06','2023-04-12','2024-05-19','2025-06-25','2026-07-30','2027-08-31','2028-10-01','2029-10-31','2030-12-01','2032-01-01','2033-02-03','2034-03-11','2035-04-17','2036-05-23'],
  mars:['2015-06-14','2017-07-27','2019-09-02','2021-10-08','2023-11-18','2026-01-09','2028-03-21','2030-05-25','2032-07-11','2034-08-19','2036-09-28'],
  saturne:['2015-11-30','2016-12-10','2017-12-21','2019-01-02','2020-01-13','2021-01-24','2022-02-04','2023-02-16','2024-02-28','2025-03-12','2026-03-25','2027-04-07','2028-04-20','2029-05-04','2030-05-19','2031-06-03','2032-06-17','2033-07-02','2034-07-17','2035-08-01','2036-08-14']};
function seasonOf(pl,ts){ const C=CONJ[pl].map(Date.parse); let i=0; while(i<C.length-2&&ts>=C[i+1]) i++;
  if(pl==='mars'){ const o=OPPL.mars.map(d=>Date.parse(d+'T12:00:00Z')).find(x=>x>=C[i]&&x<C[i+1]); if(o){ const y1=new Date(o-150*DAY).getUTCFullYear(), y2=new Date(o+150*DAY).getUTCFullYear(); return y1===y2?String(y1):y1+'-'+y2; } }   /* Mars : années de la période d'observation autour de l'opposition */
  const y1=new Date(C[i]+30*DAY).getUTCFullYear(), y2=new Date(C[i+1]-30*DAY).getUTCFullYear(); return y1===y2?String(y1):y1+'-'+y2; }
function pevTitle(){ try{ if((typeof MARS!=='undefined'&&MARS)||(typeof SATURNE!=='undefined'&&SATURNE)) return; const now=Date.now(); if(pevSeason(now)||now<D.meta.T0) return; const S=seasonOf('jupiter',now), h=document.querySelector('header h1');
    pevHead(); }catch(_){} }
setTimeout(pevTitle,0);
/* Saturne : débuts et fins des états des anneaux qui durent (jours ou mois) : donnés au jour près, sans heure */
const DRST=new Set(['RSG1','RSG2','CDS1','CDS2','GS0','GS1','GCD1','GCD2','GCC1','GCC2','UL1','UL2','OEF1','OEF2']);
function pevSeason(ts){ return !!D.meta&&ts>=D.meta.T0&&ts<=D.meta.T0+D.meta.NDAYS*DAY; }
/* nuit ramenée dans la fenêtre ; bornes du calendrier, flèches et message */
function pevClamp(pl,A,P){ const [a,b]=pevWin(pl), c=A<a?a:A>b?b:A, iso=q=>{ const r=q+3600000, d=new Date(r+tzOff(r)*3600000); return d.toISOString().slice(0,10); };
  try{ const di=document.getElementById(P+'Date'), pv=document.getElementById(P+'Prev'), nx=document.getElementById(P+'Next'), msg=t('Dates disponibles : du {0} au {1}',fDate(a+3600000),fDate(b+3600000));
    di.min=iso(a); di.max=iso(b); di.title=msg; pv.disabled=c<=a; nx.disabled=c>=b; pv.title=c<=a?msg:t('Nuit précédente'); nx.title=c>=b?msg:t('Nuit suivante');
    if(c!==A){ let n=document.getElementById(P+'LimMsg'); if(!n){ n=document.createElement('span'); n.id=P+'LimMsg'; n.className='small limMsg'; di.parentNode.after(n); } n.textContent=msg; clearTimeout(n._t); n.style.display=''; n._t=setTimeout(()=>{ n.style.display='none'; },5000); } }catch(_){}
  return c; }
function ltI(k,ts){ const L=LTAB, x=(ts-L.t0)/L.step, i=Math.max(0,Math.min(L.n-2,Math.floor(x))), u=x-i, a=L[k][i], b=L[k][i+1]; return a+(b-a)*u; }
function ephI(arr,ts,isRA){ if(LTAB&&(ts<EPH.t0||ts>EPH.t0+EPH.step*(arr.length-1))){ const mq=typeof MARS!=='undefined'&&MARS;
    const k=arr===EPH.sra?'sra':arr===EPH.sdec?'sdec':arr===EPH.jra?(mq?'mra':'jra'):arr===EPH.jdec?(mq?'mdec':'jdec'):null;
    if(k){ const v=ltI(k,ts); return isRA?((v%360)+360)%360:v; } } const k=(ts-EPH.t0)/EPH.step, i=Math.max(0,Math.min(arr.length-2,Math.floor(k))), u=k-i; let a=arr[i], b=arr[i+1];
  if(isRA){ if(b-a>180) b-=360; if(a-b>180) b+=360; } return a+(b-a)*u; }
function gmst(ts){ const jd=ts/86400000+2440587.5, T=(jd-2451545)/36525; return ((280.46061837+360.98564736629*(jd-2451545)+0.000387933*T*T)%360+360)%360; }
const RD=Math.PI/180;
function altOf(ts){ const g=gmst(ts)+SITE.lon, sl=Math.sin(SITE.lat*RD), cl=Math.cos(SITE.lat*RD);
  const f=(ra,de)=>Math.asin(sl*Math.sin(de*RD)+cl*Math.cos(de*RD)*Math.cos((g-ra)*RD))/RD;
  return {s:f(ephI(EPH.sra,ts,1),ephI(EPH.sdec,ts)), j:f(ephI(EPH.jra,ts,1),ephI(EPH.jdec,ts))}; }

/* ---------- visibilité ---------- */
function visOf(e){
  const s=e.sun[1], j=e.jup[1];
  if(e.k==='DT'||e.k==='TR'||e.k==='GTR'||e.k==='JE'||e.k==='JO'){
    if(e.nightfrac>=0.999) return {c:'v-ok',t:t('De nuit'),night:true,up:true};
    if(e.nightfrac>0) return {c:'v-ok',t:t('En partie de nuit ({0} %)',Math.round(e.nightfrac*100)),night:true,up:true};
  }
  if(j<0) return {c:'v-low',t:t('Jupiter couché'),night:false,up:false};
  if(j<JMIN) return {c:'v-low',t:t('Jupiter trop bas'),night:false,up:false};
  if(s>-0.8) return {c:'v-day',t:t('Plein jour'),night:false,up:false};
  if(s>-6) return {c:'v-tw',t:t('Crépuscule civil'),night:false,up:true};
  if(s>-12) return {c:'v-tw',t:t('Crépuscule nautique'),night:false,up:true};
  return {c:'v-ok',t: s<-18?t('Nuit noire'):t('De nuit'),night:true,up:true};
}
function recomputeVis(){ for(const e of EV) visEv(e); try{ if(GEN&&GEN.ev) GEN.ev.forEach(visEv); }catch(_){} }
/* hauteurs du Soleil et de la planète pendant un phénomène : positions interpolées linéairement entre son début et sa fin
   (≤ 12 h : écart < 0,001°), seul le temps sidéral est recalculé à chaque pas — même résultat, bien plus rapide */
function altLin(t1,t2){ if(!(t2>t1&&t2-t1<=12*3600000)) return altOf; const sl=Math.sin(SITE.lat*RD), cl=Math.cos(SITE.lat*RD), uw=(a,b)=>b-a>180?b-360:a-b>180?b+360:b;
  const s1=ephI(EPH.sra,t1,1), s2=uw(s1,ephI(EPH.sra,t2,1)), d1=ephI(EPH.sdec,t1), d2=ephI(EPH.sdec,t2), j1=ephI(EPH.jra,t1,1), j2=uw(j1,ephI(EPH.jra,t2,1)), k1=ephI(EPH.jdec,t1), k2=ephI(EPH.jdec,t2), L=t2-t1;
  const f=(g,ra,de)=>Math.asin(sl*Math.sin(de*RD)+cl*Math.cos(de*RD)*Math.cos((g-ra)*RD))/RD;
  return ts=>{ const u=(ts-t1)/L, g=gmst(ts)+SITE.lon; return {s:f(g,s1+(s2-s1)*u,d1+(d2-d1)*u), j:f(g,j1+(j2-j1)*u,k1+(k2-k1)*u)}; }; }
function visEv(e){ { const altOf=altLin(e.t1,e.t2);
    const a=[altOf(e.t1),altOf(e.tm),altOf(e.t2)];
    e.sun=a.map(v=>Math.round(v.s*10)/10); e.jup=a.map(v=>Math.round(v.j*10)/10);
    { let ok=0,n=0,f=null,l=null; const tl=[]; for(let t=e.t1;t<e.t2;t+=120000) tl.push(t); tl.push(e.t2);   // l'instant final est toujours inclus
      for(const t of tl){ const v=altOf(t); n++; if(v.s<-12&&v.j>JMIN){ ok++; if(f===null) f=t; l=t; } }
      e.nightfrac=n?ok/n:0; e.nightwin=f!==null?[f,l]:null; }
    e.v=visOf(e);
    // phénomène mutuel dont le maximum n'est pas observable mais dont une partie l'est : on le signale « en partie de nuit »
    if((e.k==='OC'||e.k==='EC')&&!e.v.night&&e.nightfrac>0) e.v={c:'v-ok',t:t('En partie de nuit ({0} %)',Math.max(1,Math.round(e.nightfrac*100))),night:true,up:true};
    e.vis=e.v.night?2:(e.v.up?1:0);
    if(e.k==='DT'||e.k==='TR'||e.k==='GTR'||e.k==='JE'||e.k==='JO'){ let tw=e.v.night; if(!tw) for(let t=e.t1;t<=e.t2;t+=300000){ const v=altOf(t); if(v.s<-6&&v.j>JMIN){ tw=true; break; } } e.v.twil=tw; }
    else e.v.twil = e.v.night || (e.sun[1]<-6 && e.jup[1]>JMIN);
  }
}

/* doubles transits : un même épisode peut contenir plusieurs phases (ex. 2 ombres, puis 2 satellites) */
/* un double transit à plusieurs phases devient une ligne par phase (ex. « satellite + ombre » puis « deux satellites ») ; la 1re garde l'identifiant d'origine */
function splitDT(EV){ buildCats(EV); const add=[];
  for(let i=0;i<EV.length;i++){ const e=EV[i]; if(e.k!=='DT'||!e.cats||e.cats.length<2) continue;
    const parts=e.cats.map(c=>{ const S=e.cseg[c], t1=S[0][0], t2=S[S.length-1][1], seg={triple:[],ombres:[],satellites:[],mixte:[]}; seg[c]=S;
      const p={...e,t1,t2,tm:(t1+t2)/2,dur:(t2-t1)/60000,cats:[c],cat:c,cseg:seg,_split:c,objs:e.objs.filter(o=>o.t2>t1&&o.t1<t2)}; delete p._seq; delete p._seqK; return p; }).sort((a,b)=>a.t1-b.t1);
    EV[i]=Object.assign(parts[0],{id:e.id}); for(const q of parts.slice(1)) add.push(q); }
  for(const q of add){ q.id=EV.length; EV.push(q); } }
function buildCats(L){
  for(const e of (L||EV)){ if(e.k!=='DT'||e._split) continue;
    const cuts=[...new Set([e.t1,e.t2,...e.objs.flatMap(o=>[o.t1,o.t2])].filter(x=>x>=e.t1&&x<=e.t2))].sort((a,b)=>a-b);
    const seg={triple:[],ombres:[],satellites:[],mixte:[]};
    for(let i=0;i<cuts.length-1;i++){ const u=cuts[i], v=cuts[i+1], m=(u+v)/2; if(v-u<60000) continue;
      const act=e.objs.filter(o=>o.t1<m&&m<o.t2);
      const nS=new Set(act.filter(o=>o.k==='S').map(o=>o.s)).size, nT=new Set(act.filter(o=>o.k==='T').map(o=>o.s)).size, nA=new Set(act.map(o=>o.s)).size;
      const add=(c)=>{ const L=seg[c]; if(L.length&&L[L.length-1][1]===u) L[L.length-1][1]=v; else L.push([u,v]); };
      const mix=act.some(a=>a.k==='S'&&act.some(b=>b.k==='T'&&b.s!==a.s));
      if(nA>=3) add('triple'); if(nS>=2) add('ombres'); if(nT>=2) add('satellites'); if(mix) add('mixte'); }
    e.cats=['triple','ombres','satellites','mixte'].filter(c=>seg[c].length); if(!e.cats.length) e.cats=['mixte'];
    e.cseg=seg; e.cat=e.cats[0];
  }
}
const lc1=s=>(LANG==='ja'||LANG==='zh')?s:s.charAt(0).toLowerCase()+s.slice(1);
function catTxt(e){ const C=e.cats.length>1?e.cats.filter(c=>c!=='mixte'):e.cats; return C.map((c,i)=>i?lc1(CATTXT[c]):CATTXT[c]).join(' + '); }
function title(e){
  if(e.k==='DT') return catTxt(e);
  if(e.k==='TR') return e.sh?t('Ombre {0} sur Jupiter',NAMES_DE[e.s]):t('Transit {0}',NAMES_DE[e.s]);
  if(e.k==='GTR'&&e.f) return t('{0} visible (méridien central à {1})',spotName(e.f),fTUp(e.tm));
  if(e.k==='GTR') return t('Grande Tache Rouge visible (méridien central à {0})',fTUp(e.tm));
  if(e.k==='JE'||e.k==='JO') return jvName(e);
  return e.k==='OC'? t('{0} occulte {1}',NAMES[e.a],NAMES[e.b]) : t('{0} éclipse {1}',NAMES[e.a],NAMES[e.b]);
}
function titleHTML(e){
  if(e.k==='JE'||e.k==='JO'){ const v=jv(e), nt=jvNote(e); return jvName(e).replace(NAMES[e.s],`<span class="sat s${e.s}">${NAMES[e.s]}</span>`)+(v.comb?` <span class="small">(${t('invisible pendant {0}',fDur((v.b-v.a)/60000))})</span>`:'')+(nt?` <span class="small">(${nt})</span>`:''); }
  if(e.k==='TR') return e.sh?t('Ombre {0} sur Jupiter',`<span class="sat s${e.s}">${NAMES_DE[e.s]}</span>`):t('Transit {0}',`<span class="sat s${e.s}">${NAMES_DE[e.s]}</span>`);
  if(e.k==='GTR'&&e.f) return t('{0} visible',`<b>${escH(spotName(e.f))}</b>`)+` · <b>${t('méridien central à {0}',fTU(e.tm))}</b> <span class="small">(${LTAG()} ${nf(lonOut(spotLon(e.f,e.tm),e.tm),0)}° · ${nf(SPOTS[e.f].lat,1)}°)</span>`;
  if(e.k==='GTR') return t('Grande Tache Rouge visible')+` · <b>${t('méridien central à {0}',fTU(e.tm))}</b> <span class="small">(${LTAG()} ${nf(lonOut(grsL(e.tm),e.tm),0)}°)</span>`;
  if(e.k==='DT'){
    const sats=[...new Set(e.objs.map(o=>o.s))].sort();
    return `${catTxt(e)} <span class="small">(${sats.map(s=>`<span class="sat s${s}">${NAMES[s]}</span>`).join(', ')})</span>`;
  }
  const A=`<span class="sat s${e.a}">${NAMES[e.a]}</span>`, B=`<span class="sat s${e.b}">${NAMES[e.b]}</span>`;
  return (e.k==='OC'? t('{0} occulte {1}',A,B) : t('{0} éclipse {1}',A,B))+` <span class="small">${SUBTXT[e.k][e.sub]||''}</span>`;
}
function sats(e){ if(e.sat) return e.k==='OC'||e.k==='EC'?new Set([e.a,e.b]):e.k==='DT'?new Set(e.objs.map(o=>o.s)):new Set(e.s?[e.s]:[]); return e.k==='NIGHT'? new Set([1,2,3,4]) : e.k==='DT'? new Set(e.objs.map(o=>o.s)) : e.k==='TR'||e.k==='JE'||e.k==='JO'? new Set([e.s]) : e.k==='GTR'? new Set() : new Set([e.a,e.b]); }
const isJ=e=>e.k==='JE'||e.k==='JO', isGlobe=e=>e.k==='DT'||e.k==='TR'||e.k==='GTR'||isJ(e), isPlain=e=>e.k==='TR'||e.k==='GTR'||isJ(e);
/* heures affichées = premier contact (convention IMCCE depuis 2024, SSP) ; les instants internes t1/t2/tD/tR restent au centre du satellite (géométrie des animations).
   Durées des contacts : SSP dans la saison 2026-2027, valeurs typiques (médianes SSP) en dehors. */
function durTyp(k,s){ return ((D.durt||{})[k+s])||[0,3.6,3.85,8.15,10.1][s]; }
function fcAt(c,d){ return c==null?null:c-d*30000; }
function dT1(e){ return isJ(e)?jv(e).a:e.f1??e.t1; } function dT2(e){ return isJ(e)?jv(e).b:e.f2??e.t2; }
function setFC(e,d1,d2){ if(e.k==='TR'){ const k=e.sh?'OM':'PA'; e.d1=d1??durTyp(k,e.s); e.d2=d2??durTyp(k,e.s); e.f1=fcAt(e.t1,e.d1); e.f2=fcAt(e.t2,e.d2); }
  else if(e.k==='JE'){ e.dD=d1??durTyp('ÉC',e.s); e.dR=d2??durTyp('ÉC',e.s); e.fD=fcAt(e.tD,e.dD); e.fR=fcAt(e.tR,e.dR); e.f1=e.fD??e.fR; e.f2=e.fR??e.fD; } return e; }
/* doubles passages : chaque objet reprend le premier contact de son passage ; début et fin affichés = premier contact de l’objet qui les détermine */
function dtFC(){ for(const e of EV){ if(e.k!=='DT'||!e.objs) continue; for(const o of e.objs){ const m=TRL.filter(q=>q.s===o.s&&!!q.sh===(o.k==='S')&&Math.abs(q.t1-o.t1)<10*60000)[0]; if(m){ o.f1=m.f1; o.f2=m.f2; } }
    const near=(k,t)=>e.objs.filter(o=>o[k]!=null).sort((p,q)=>Math.abs(p[k]-t)-Math.abs(q[k]-t))[0]; const a=near('t1',e.t1), b=near('t2',e.t2);
    if(a&&a.f1!=null) e.f1=e.t1-(a.t1-a.f1); if(b&&b.f2!=null) e.f2=e.t2-(b.t2-b.f2); } }
function buildTR(){ D.tr.forEach((r,i)=>{ const e={id:EV.length,k:'TR',sh:r[0],s:r[1],t1:r[2],t2:r[3],tm:(r[2]+r[3])/2,y:r[4]/1000,rj:r[5]/10,dur:(r[3]-r[2])/60000,src:'IMCCE',srcd:'IMCCE (heures) · position E5',e5:r.length>6?[r[6],r[7]]:null}; const dd=(D.trd||[])[i]||[]; setFC(e,dd[0],dd[1]); EV.push(e); TRL.push(e); }); NTR=TRL.length; }
function buildJE(){ D.je.forEach((r,i)=>{ const tD=r[1], tR=r[2], t1=tD??tR, t2=tR??tD, dd=(D.jed||[])[i]||[];
    EV.push(setFC({id:EV.length,k:'JE',s:r[0],tD,tR,t1,t2,tm:(t1+t2)/2,dur:(t2-t1)/60000,src:'IMCCE',srcd:'IMCCE (phénomènes des satellites)'},dd[0],dd[1])); NTR++; }); }
/* occultations par Jupiter de la saison intégrée (calcul de la page), appariées aux éclipses qui s'enchaînent avec elles */
function buildJO(){ const a=T0, b=T0+NDAYS*DAY; for(const e of joEvents(a,b,{src:'calc',srcd:'calcul de la page (théorie E5)'},EV)){ e.id=EV.length; EV.push(e); NTR++; } joPair(EV); }
function jeTxt(e){ return e.tD&&e.tR?t('disparition et réapparition'):e.tD?t('disparition dans l’ombre'):t('réapparition hors de l’ombre'); }
function rjAt(ts){ let b=TRL[0]; for(const o of TRL){ if(Math.abs(o.tm-ts)<Math.abs(b.tm-ts)) b=o; } return b.rj; }
function buildGTR(){ EV.length=NBASE+NTR; const end=T0+NDAYS*DAY; let t=T0;
  while(t<end){ let dl=((grsL(t)-cmII(t))%360+360)%360; let tr=t+dl/870.27*DAY; tr+=wrap180(grsL(tr)-cmII(tr))/870.27*DAY; tr+=wrap180(grsL(tr)-cmII(tr))/870.27*DAY;
    const hw=90/870.27*DAY; // demi-rotation : du bord est au méridien
    if(tr>=T0&&tr<end) EV.push({id:EV.length,k:'GTR',t1:tr-hw,t2:tr+hw,tm:tr,dur:2*hw/60000,src:'calc'}); t=tr+0.2*DAY; }
  for(const f of SPOTK){ if(!SPOTS[f]) continue; t=T0;
    while(t<end){ const L=ts=>spotLon(f,ts); let dl=((L(t)-cmII(t))%360+360)%360; let tr=t+dl/870.27*DAY; tr+=wrap180(L(tr)-cmII(tr))/870.27*DAY; tr+=wrap180(L(tr)-cmII(tr))/870.27*DAY;
      const hw=90/870.27*DAY; if(tr>=T0&&tr<end) EV.push({id:EV.length,k:'GTR',f,t1:tr-hw,t2:tr+hw,tm:tr,dur:2*hw/60000,src:'calc'}); t=tr+0.2*DAY; } } }
function computeMutIn(){ const MU=EV.filter(m=>m.k==='OC'||m.k==='EC');
  for(const e of EV){ if(e.k==='DT'||e.k==='TR'){ e.mutIn=MU.filter(m=>m.t2>e.t1&&m.t1<e.t2); } }
  for(const m of MU){ m.inDT=EV.find(e=>e.k==='DT'&&m.t2>e.t1&&m.t1<e.t2)||null; } }
function regenGTR(){ buildGTR(); recomputeVis(); shown=computeShown(); renderTable(); drawChart(); }
/* masquage partiel par Jupiter : cause et partie observable */
function hidTxt(e){ const c=e.hidw.startsWith('satellite')?t('{0} dans l’ombre de Jupiter',NAMES[e.a]):e.hidw.startsWith('dans')?t('{0} dans l’ombre de Jupiter',NAMES[e.b]):t('{0} derrière le globe de Jupiter',NAMES[e.b]);
  if(e.hidA==null) return t('{0} pendant {1} % du phénomène',c,e.hidp); const m=(e.t2-e.t1)*0.03;
  if(e.hidA<=e.t1+m) return t('masqué ({0}) jusqu’à {1} : seule la fin est observable',c,fTU(e.hidB));
  if(e.hidB>=e.t2-m) return t('masqué ({0}) à partir de {1} : seul le début est observable',c,fTU(e.hidA));
  return t('masqué ({0}) de {1} à {2}',c,fTU(e.hidA),fTU(e.hidB)); }
function dtObjTxt(o){ return o.k==='T'?t('Transit {0}',NAMES_DE[o.s]):t('Ombre {0}',NAMES_DE[o.s]); }

/* ---------- cartes de synthèse ---------- */
function renderCards(){
  const mu=EV.filter(e=>e.k==='OC'||e.k==='EC'), dt=EV.filter(e=>e.k==='DT');
  const night=mu.filter(e=>e.v.night), fut=mu.filter(e=>e.t2>NOW&&e.v.night);
  const sh=dt.filter(e=>e.cats.includes('ombres')&&e.v.night);
  const dd=ts=>LANG==='fr'?null:new Intl.DateTimeFormat(LOCALE,{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'}).format(ts);
  const c=[[dd(Date.UTC(2026,11,16))||'16 déc. 2026',t('Équinoxe sur Jupiter')],[dd(Date.UTC(2027,1,11))||'11 févr. 2027',t('Opposition de Jupiter')],
    [mu.length,t('phénomènes mutuels (mai 2026 – août 2027)')],[night.length,t('visibles de nuit depuis {0}',SITE.name)],
    [fut.length,t('encore à venir de nuit')],[sh.length,t('doubles transits d’ombres de nuit')]];
  document.getElementById('cards').innerHTML=c.map(x=>`<div class="card"><b>${x[0]}</b><span>${x[1]}</span></div>`).join('');
}


// ordre de dessin des satellites : du plus lointain au plus proche (z croissant vers l’arrière), pour que le satellite qui passe devant soit dessiné par-dessus
function zOrd(A){ return A.map((o,i)=>[o,i]).sort((p,q)=>q[0].z-p[0].z); }
