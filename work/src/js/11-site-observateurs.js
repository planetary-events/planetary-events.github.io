/* ---------- export ---------- */
function esc(s){ return '"'+String(s).replace(/"/g,'""')+'"'; }
document.getElementById('csvBtn').onclick=()=>{
  const head=(LANG==='fr'?['date','debut_local','fin_local','debut_TU','fin_TU','type','phenomene','sous_type','duree_min','chute_eclat_pct','impact','dist_centre_arcsec','dist_limbe_arcsec','jupiter_alt_deg','soleil_alt_deg','visibilite_site','source','delta_m_mag','debut_E5_TU','ecart_debut_E5_min']:t('CSV_HEAD').split(','));
  const L=[head.join(';')].concat(shown.map(e=>[fDate(dT1(e)),fTime(dT1(e),1),fTime(dT2(e),1),fUT(dT1(e),1),fUT(dT2(e),1),e.k,title(e)+(e.k==='DT'?' ('+[...sats(e)].map(s=>NAMES[s]).join(', ')+')':''),e.k==='DT'?catTxt(e):e.k==='TR'?(e.sh?t('ombre'):t('satellite')):e.k==='GTR'?'':e.k==='JE'?jeTxt(e):((SUBTXT[e.k]||{})[e.sub]||''),
    String(Math.round(e.dur*10)/10).replace('.',','),e.df===undefined?'':String(e.df).replace('.',','),e.imp===undefined?'':String(e.imp).replace('.',','),e.dc===undefined?'':String(e.dc).replace('.',','),e.dl===undefined?'':String(e.dl).replace('.',','),
    String(e.jup[1]).replace('.',','),String(e.sun[1]).replace('.',','),e.v.t,t(e.srcd||e.src),e.dm===undefined?'':String(e.dm).replace('.',','),e.e5?fUT(e.e5[0],1):'',e.e5?String(Math.round((e.e5[0]-e.t1)/6000)/10).replace('.',','):''].map(x=>['fr','nl','de','es','it','pt'].includes(LANG)?x:String(x).replace(/^(-?\d+),(\d+)$/,'$1.$2')).map(esc).join(';')));
  L.unshift('# '+t('site : {0}',SITE.name)+' ('+SITE.lat+' ; '+SITE.lon+') — '+t('heures locales : {0}',tzLabel()));
  dlBlob('\ufeff'+L.join('\r\n'),planetSlug()+'_2026-2027_'+siteSlug()+'.csv','text/csv;charset=utf-8');
};
/* noms de fichiers : planète_type_AAAAMMJJ_HHMM_site (heure locale du site) */
function planetSlug(){ return (typeof MARS!=='undefined'&&MARS)?'mars':'jupiter'; }
function siteSlug(){ return norm(SITE.name).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'site'; }
function fileBase(e,t0){ const J={OC:'occultation',EC:'eclipse',DT:'double-transit',TR:'transit',JE:'eclipse-par-jupiter',NIGHT:'nuit'}, M={SYR:'syrtis-major',OLY:'olympus-mons',VAL:'valles-marineris',ELY:'elysium',ACI:'mare-acidalium',CRU:'aurores-face-terre',CRN:'aurores-cote-nuit',KEY:'date-cle'};
  let ty=e.k==='NIGHT'?'nuit':(planetSlug()==='mars'?(M[e.f]||'mars'):(e.k==='GTR'?(e.f==='BA'?'ovale-ba':e.f==='OBJ'?'objet':'gtr'):(J[e.k]||String(e.k).toLowerCase())));
  const d=new Date(t0+tzOff(t0)*3600000).toISOString().slice(0,16).replace(/[-:]/g,'').replace('T','_');
  return planetSlug()+'_'+ty+'_'+(e.k==='NIGHT'?d.slice(0,8):d)+'_'+siteSlug(); }
function dlBlob(txt,name,type){ const b=new Blob([txt],{type}); const a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download=name; document.body.appendChild(a); a.click(); setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500); }
function icsT(ts){ const d=new Date(ts); return d.getUTCFullYear()+p2(d.getUTCMonth()+1)+p2(d.getUTCDate())+'T'+p2(d.getUTCHours())+p2(d.getUTCMinutes())+p2(d.getUTCSeconds())+'Z'; }
document.getElementById('icsBtn').onclick=()=>{ if(!cur) return; const e=cur;
  const desc=(e.k==='DT'?e.objs.map(o=>dtObjTxt(o)+' '+fTime(dT1(o))+'-'+fTime(dT2(o))).join(' / '):e.df!==undefined?`${t('Chute d’éclat')} ${e.df} %, ${t('impact')} ${e.imp}`:title(e))+` — ${SITE.name} : ${e.v.t}, `+t('Jupiter {0}° · Soleil {1}°',e.jup[1],e.sun[1]);
  const s=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//PHEMU 2026-2027//FR','BEGIN:VEVENT','UID:phemu-'+e.id+'-'+e.t1+'@jupiter','DTSTAMP:'+icsT(Date.now()),'DTSTART:'+icsT(e.t1-5*60000),'DTEND:'+icsT(e.t2+5*60000),'SUMMARY:'+title(e).replace(/,/g,'\\,'),'DESCRIPTION:'+desc.replace(/,/g,'\\,'),'END:VEVENT','END:VCALENDAR'].join('\r\n');
  dlBlob(s,fileBase(e,e.t1)+'.ics','text/calendar'); };

/* ---------- vue smartphone ---------- */
const mb=document.getElementById('mobileBtn');
function setMobile(on,save){ document.body.classList.toggle('mobile',on); { const bd=document.getElementById('bullDet'); if(bd&&MARS) bd.open=!on; } /* bulletin déroulé d'office sur ordinateur, replié sur smartphone */ mb.classList.toggle('on',on); mb.textContent=on?t('Vue ordinateur'):t('Vue smartphone');
  if(save){ try{localStorage.setItem('phemuMobile',on?'1':'0');}catch(_){} }
  const z=document.getElementById('zoom'); if(on && z.value==='0') z.value='4'; geom=null; drawChart(); scrollToday(); if(!play) stopPlay(); if(cur&&dl.style.display==='block'){ MOBFIX=0; MHc=mobH(); fitMob(); } }
mb.onclick=()=>setMobile(!document.body.classList.contains('mobile'),true);

/* ---------- choix du site ---------- */
function norm(s){ return String(s).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[’'`\-,.()]/g,' ').replace(/\s+/g,' ').trim(); }
const GZ=JSON.parse(document.getElementById('gaz').textContent);
let DNfr=null, DNen=null, DNloc=null; try{DNfr=new Intl.DisplayNames(['fr'],{type:'region'});}catch(_){} try{DNen=new Intl.DisplayNames(['en'],{type:'region'});}catch(_){} try{DNloc=new Intl.DisplayNames([LANG],{type:'region'});}catch(_){}
function ccName(cc){ try{ return (DNloc&&cc)?DNloc.of(cc.toUpperCase()):(cc||''); }catch(_){ return cc||''; } }
function ccNameFr(cc){ try{ return (DNfr&&cc)?DNfr.of(cc.toUpperCase()):(cc||''); }catch(_){ return cc||''; } }
const GN=GZ.c.map(r=>norm(r[0])), ALN=GZ.a.map(a=>[norm(a[0]),a[1],a[0]]);
const CCN={}; for(const r of GZ.c){ if(!CCN[r[3]]){ let en=''; try{ en=DNen?norm(DNen.of(r[3])):''; }catch(_){} CCN[r[3]]=[norm(ccNameFr(r[3])),en,r[3].toLowerCase(),norm(ccName(r[3]))]; } }
function fmtCoord(lat,lon){ return `${nf(Math.abs(lat),3)}° ${lat>=0?'N':'S'} ; ${nf(Math.abs(lon),3)}° ${lon>=0?'E':(LANG==='fr'?'O':'W')}`; }
function nearestPlace(lat,lon){ let best=null,bd=1e9; const cl=Math.cos(lat*RD);
  for(const r of GZ.c){ const dx=(r[2]-lon)*cl, dy=r[1]-lat, d=dx*dx+dy*dy; if(d<bd){bd=d;best=r;} } return best?{r:best,km:Math.sqrt(bd)*111.2}:null; }
function nearestTz(lat,lon){ let best=null,bd=1e9; const cl=Math.cos(lat*RD);
  for(const r of GZ.c){ const dx=(r[2]-lon)*cl, dy=r[1]-lat, d=dx*dx+dy*dy; if(d<bd){bd=d;best=r;} } return best?GZ.tz[best[4]]:'UTC'; }
function searchLocal(q,retry){
  let parts=q.split(','); let cq=norm(parts[0]), kq=norm(parts.slice(1).join(' '));
  if(!cq) return [];
  const ccOk = kq ? new Set(Object.keys(CCN).filter(cc=>CCN[cc].some(n=>n&&n.startsWith(kq)))) : null;
  const res=[], seen=new Set();
  const push=(i,sc,alias)=>{ if(seen.has(i)) return; const r=GZ.c[i]; if(ccOk&&!ccOk.has(r[3])) return; seen.add(i); res.push({i,sc,alias}); };
  for(const [an,i,a] of ALN){ if(an===cq) push(i,4,a); else if(an.startsWith(cq)&&cq.length>=3) push(i,2.5,a); }
  for(let i=0;i<GN.length;i++) if(GN[i]===cq) push(i,3);
  for(let i=0;i<GN.length&&res.length<60;i++) if(GN[i].startsWith(cq)) push(i,2);
  if(res.length<10 && cq.length>=3) for(let i=0;i<GN.length&&res.length<60;i++) if(GN[i].includes(cq)) push(i,1);
  if(!res.length && !kq && !retry && cq.includes(' ')){ const w=parts[0].trim().split(/\s+/); return searchLocal(w.slice(0,-1).join(' ')+','+w[w.length-1],true); }
  res.sort((a,b)=>b.sc-a.sc||a.i-b.i);
  return res.slice(0,10).map(o=>{ const r=GZ.c[o.i]; return {name:o.alias?o.alias.replace(/ \(.*\)$/,''):r[0], extra:o.alias?r[0]:'', cc:r[3], lat:r[1], lon:r[2], tz:GZ.tz[r[4]], src:''}; });
}
const siteQ=document.getElementById('siteQ'), siteSug=document.getElementById('siteSug');
let sugList=[], sugAct=-1;
function showSug(list,msg){
  sugList=list; sugAct=-1;
  if(!list.length){ siteSug.innerHTML=msg?`<div class="small" style="cursor:default">${msg}</div>`:''; siteSug.style.display=msg?'block':'none'; return; }
  siteSug.innerHTML=list.map((s,k)=>`<div data-k="${k}"><b>${s.name}</b>${s.extra?` <span class="small">(${s.extra})</span>`:''} — ${s.region?s.region+', ':''}${ccName(s.cc)} <span class="small">${fmtCoord(s.lat,s.lon)}${s.src?' · '+s.src:''}</span></div>`).join('')
    + (list[0].src?'':`<div class="small" data-k="online" style="cursor:pointer">${t('Pas dans la liste ? Chercher en ligne (OpenStreetMap)…')}</div>`);
  siteSug.style.display='block';
  siteSug.querySelectorAll('div[data-k]').forEach(d=>d.onmousedown=ev=>{ ev.preventDefault(); if(d.dataset.k==='online') searchOnline(); else chooseSite(sugList[+d.dataset.k]); });
}
let sT; siteQ.addEventListener('input',()=>{ clearTimeout(sT); sT=setTimeout(()=>{ const q=siteQ.value.trim(); if(q.length<2){showSug([]);return;} const r=searchLocal(q); showSug(r, r.length?'':t('Aucune localité trouvée dans la liste intégrée — appuyez sur « Chercher en ligne ».')); },120); });
siteQ.addEventListener('keydown',ev=>{
  const items=[...siteSug.querySelectorAll('div[data-k]')].filter(d=>d.dataset.k!=='online');
  if(ev.key==='ArrowDown'||ev.key==='ArrowUp'){ ev.preventDefault(); if(!items.length) return; sugAct=(sugAct+(ev.key==='ArrowDown'?1:-1)+items.length)%items.length; items.forEach((d,k)=>d.classList.toggle('act',k===sugAct)); }
  else if(ev.key==='Enter'){ ev.preventDefault(); if(sugList.length) chooseSite(sugList[Math.max(0,sugAct)]); else searchOnline(); }
  else if(ev.key==='Escape') showSug([]);
});
siteQ.addEventListener('blur',()=>setTimeout(()=>{ siteSug.style.display='none'; },150));
siteQ.addEventListener('focus',()=>{ if(sugList.length) siteSug.style.display='block'; });
async function searchOnline(){
  const q=siteQ.value.trim(); if(!q){ siteQ.focus(); return; }
  showSug([],t('Recherche en ligne…'));
  try{
    const r=await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=8&addressdetails=1&accept-language='+LANG+'&q='+encodeURIComponent(q));
    if(!r.ok) throw new Error(r.status);
    const js=await r.json();
    const list=js.map(o=>{ const a=o.address||{}; const lat=+o.lat, lon=+o.lon;
      return {name:o.name||(o.display_name||'').split(',')[0], extra:'', region:a.state||a.county||'', cc:(a.country_code||'').toUpperCase(), lat, lon, tz:nearestTz(lat,lon), src:'OpenStreetMap'}; });
    showSug(list, list.length?'':t('Aucun résultat en ligne pour « {0} ».',q));
  }catch(err){ showSug([],t('Recherche en ligne impossible (pas de connexion ?). Utilisez la liste intégrée ou les coordonnées manuelles.')); }
}
document.getElementById('siteOnline').onclick=searchOnline;
function chooseSite(s){
  SITE={name:s.name, cc:s.cc||'', lat:+(+s.lat).toFixed(4), lon:+(+s.lon).toFixed(4), tz:s.tz||nearestTz(+s.lat,+s.lon)};
  siteQ.value=''; showSug([]); saveSite(); applySite(true); try{ localStorage.setItem('phemuObsChoice',obsKey()); }catch(_){} obsSend();   /* seul un vrai choix de lieu compte pour la carte */
}
/* ---------- carte des observateurs (service Cloudflare Worker) ---------- */
const OBS_API_RAW='/*OBSAPI*/', OBS_API=OBS_API_RAW.startsWith('/*')?'':OBS_API_RAW; // adresse du Worker, ex. 'https://phemu-obs.exemple.workers.dev' (vide = fonction masquée)
let OBS_SHARE=true; try{ const v=localStorage.getItem('phemuObsShare'); if(v!==null) OBS_SHARE=v==='1'; }catch(_){}
const obsKey=()=>(Math.round(SITE.lat*10)/10).toFixed(1)+','+(Math.round(SITE.lon*10)/10).toFixed(1);
/* appareils de l’auteur : ?moi=1 une fois sur chaque appareil (?moi=0 pour annuler) → ni lieu ni visite envoyés */
let OBS_ME=false; try{ const q=new URLSearchParams(location.search).get('moi'); if(q==='1') localStorage.setItem('phemuMoi','1'); else if(q==='0') localStorage.removeItem('phemuMoi'); OBS_ME=localStorage.getItem('phemuMoi')==='1'; }catch(_){}
const OBS_DNT=navigator.doNotTrack==='1'||navigator.globalPrivacyControl===true;   /* « ne pas me suivre » du navigateur : pas de compte de visite */
function obsSentList(){ let L=[]; try{ L=JSON.parse(localStorage.getItem('phemuObsSentL')||'[]'); const o=localStorage.getItem('phemuObsSent'); if(o&&!L.includes(o)) L.push(o); }catch(_){} return Array.isArray(L)?L:[]; }
function obsSend(){
  if(!OBS_API||!OBS_SHARE||OBS_ME) return;
  const k=obsKey(), def=(Math.round(SITE_DEF.lat*10)/10).toFixed(1)+','+(Math.round(SITE_DEF.lon*10)/10).toFixed(1);
  let ch='', chosen=false; try{ ch=localStorage.getItem('phemuObsChoice')||''; chosen=!!localStorage.getItem('phemuSite'); }catch(_){}
  if(ch!==k&&!(!ch&&chosen&&k!==def)) return;   /* lieu choisi explicitement (ou choisi avant cette version, hors site par défaut) */
  const L=obsSentList(); if(L.includes(k)) return;   /* chaque lieu au plus une fois par appareil, même après un aller-retour */
  fetch(OBS_API.replace(/\/$/,'')+'/add',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({lat:SITE.lat,lon:SITE.lon,name:SITE.cc?SITE.name:'',cc:SITE.cc||''})})
    .then(r=>{ if(r.ok){ L.push(k); try{ localStorage.setItem('phemuObsSentL',JSON.stringify(L.slice(-50))); localStorage.setItem('phemuObsSent',k); }catch(_){} } }).catch(()=>{});
}
/* compteur de visiteurs : au plus un signal par jour et par appareil, sans contenu (le pays est déduit par Cloudflare, rien n’est gardé d’autre) */
function obsVisit(){
  if(!OBS_API||OBS_ME||OBS_DNT) return; let last=''; try{ last=localStorage.getItem('phemuVis')||''; }catch(_){ return; }
  const d=new Date().toISOString().slice(0,10); if(last===d) return;
  fetch(OBS_API.replace(/\/$/,'')+'/visit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({m:last.slice(0,7)!==d.slice(0,7)?1:0,a:last?0:1}),keepalive:true})
    .then(r=>{ if(r.ok){ try{ localStorage.setItem('phemuVis',d); }catch(_){} } }).catch(()=>{});
}
function loadCss(h){ return new Promise((ok,ko)=>{ const l=document.createElement('link'); l.rel='stylesheet'; l.href=h; l.onload=ok; l.onerror=ko; document.head.appendChild(l); }); }
function loadJs(h){ return new Promise((ok,ko)=>{ const s=document.createElement('script'); s.src=h; s.onload=ok; s.onerror=ko; document.head.appendChild(s); }); }
let obsLMap=null;
async function obsOpenMap(ev){
  if(ev) ev.preventDefault();
  const M=document.getElementById('obsMap'), box=document.getElementById('obsLeaflet'), cnt=document.getElementById('obsCount');
  M.style.display='block'; document.body.style.overflow='hidden';
  if(!obsLMap) box.textContent=t('Chargement de la carte…'); cnt.textContent='';
  try{
    if(!window.L){ await loadCss('https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'); await loadJs('https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'); }
    const data=await fetch(OBS_API.replace(/\/$/,'')+'/sites',{cache:'no-store'}).then(r=>r.json());
    if(!obsLMap){ box.textContent=''; box.style.display='block';
      obsLMap=L.map(box,{worldCopyJump:false,maxZoom:9,minZoom:1,maxBounds:[[-85,-200],[85,200]]}).setView([35,10],2);
      // fond de carte intégré (Natural Earth 1:110 M, domaine public) : aucun serveur de tuiles nécessaire
      const WD=JSON.parse(document.getElementById('world').textContent);
      L.geoJSON({type:'Feature',geometry:{type:'MultiPolygon',coordinates:WD.land}},{style:{color:'#41558c',weight:0.8,fillColor:'#1c2645',fillOpacity:1},interactive:false}).addTo(obsLMap);
      L.geoJSON({type:'Feature',geometry:{type:'MultiLineString',coordinates:WD.borders}},{style:{color:'#3a4c80',weight:0.6,opacity:0.9},interactive:false}).addTo(obsLMap);
      obsLMap.attributionControl.addAttribution('<a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener">Natural Earth</a>'); }
    else obsLMap.eachLayer(l=>{ if(l instanceof L.CircleMarker) obsLMap.removeLayer(l); });
    const mine=obsKey(); const sites=data.sites||[];
    for(const [la,lo,nm,cc,n] of sites){
      const me=(la.toFixed(1)+','+lo.toFixed(1))===mine;
      const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
      L.circleMarker([la,lo],{radius:5+3*Math.log2(n),color:me?'#1f9d55':'#b5651d',weight:1.5,fillColor:me?'#45d483':'#f5a142',fillOpacity:.75})
        .bindTooltip(`<b>${esc(nm||fmtCoord(la,lo))}</b>${cc?' ('+esc(ccName(cc))+')':''}<br>${n>1?t('{0} observateurs',n):t('{0} observateur',n)}${me?'<br><i>'+t('Votre site')+'</i>':''}`,{direction:'top',offset:[0,-4],opacity:0.95}).addTo(obsLMap); // nom du lieu au survol (un appui sur smartphone)
    }
    const V=data.visits; cnt.textContent=t('Lieux : {0} · observateurs : {1}',sites.length,data.total||0)
      +(V&&V.all?' · '+t('visiteurs ce mois : {0} · depuis le {1} : {2}, {3} pays',V.month||0,fDate(Date.parse(V.since+'T12:00:00Z')),V.all,V.countries||0):'')+(OBS_ME?' · '+t('cet appareil n’est pas compté'):'');
    setTimeout(()=>obsLMap.invalidateSize(),60);
  }catch(_){ if(!obsLMap){ box.textContent=t('Carte indisponible (pas de connexion ?)'); } }
}
function obsCloseMap(){ document.getElementById('obsMap').style.display='none'; document.body.style.overflow=''; }
if(OBS_API){
  document.getElementById('obsLine').style.display=''; try{ updMini(); }catch(_){}
  document.getElementById('obsOpen2').style.display=''; setTimeout(obsVisit,2500);
  const cb=document.getElementById('obsShare'); cb.checked=OBS_SHARE;
  cb.onchange=()=>{ OBS_SHARE=cb.checked; try{ localStorage.setItem('phemuObsShare',OBS_SHARE?'1':'0'); }catch(_){} obsSend(); };
  document.getElementById('obsOpen').onclick=obsOpenMap; document.getElementById('obsOpen2').onclick=obsOpenMap;
  document.getElementById('obsClose').onclick=obsCloseMap;
  document.getElementById('obsMap').addEventListener('click',ev=>{ if(ev.target.id==='obsMap') obsCloseMap(); });
  addEventListener('keydown',ev=>{ if(ev.key==='Escape') obsCloseMap(); });
}
document.getElementById('mApply').onclick=()=>{
  const la=parseFloat(document.getElementById('mLat').value), lo=parseFloat(document.getElementById('mLon').value);
  if(!isFinite(la)||!isFinite(lo)||Math.abs(la)>90||Math.abs(lo)>180){ alertSite(t('Coordonnées invalides : latitude entre −90 et 90, longitude entre −180 et 180 (est positif).')); return; }
  chooseSite({name:fmtCoord(la,lo), cc:'', lat:la, lon:lo, tz:nearestTz(la,lo)});
};
function alertSite(m){ document.getElementById('siteCur').innerHTML=`<span style="color:var(--bad)">${m}</span>`; }
/* position de l'appareil (demandée uniquement au clic, avec l'accord du navigateur) */
document.getElementById('siteGeo').onclick=()=>{
  if(!navigator.geolocation){ alertSite(t('La localisation n’est pas disponible dans ce navigateur.')); return; }
  document.getElementById('siteCur').textContent=t('Localisation en cours…');
  navigator.geolocation.getCurrentPosition(p=>{
    const la=+p.coords.latitude.toFixed(4), lo=+p.coords.longitude.toFixed(4), np=nearestPlace(la,lo);
    let tz=null; try{ tz=Intl.DateTimeFormat().resolvedOptions().timeZone||null; }catch(_){}
    if(!tz||!GZ.tz.includes(tz)) tz=nearestTz(la,lo);
    const near=np&&np.km<15;
    chooseSite({name:near?np.r[0]:fmtCoord(la,lo), cc:near?np.r[3]:(np?np.r[3]:''), lat:la, lon:lo, tz});
  }, err=>{ alertSite(err&&err.code===1?t('Localisation refusée : autorisez-la dans le navigateur, ou cherchez votre localité.'):t('Position introuvable pour le moment : réessayez, ou cherchez votre localité.')); },
  {enableHighAccuracy:false,timeout:15000,maximumAge:600000});
};
document.getElementById('jmin').onchange=ev=>{ JMIN=+ev.target.value; saveSite(); applySite(true); updMini(); };
document.getElementById('sunmax').onchange=ev=>{ SUNMAX=+ev.target.value; SUN_SAVED=true; saveSite(); F.vis=visFromSun(SUNMAX); document.getElementById('fVis').value=F.vis; try{ saveF(); }catch(_){}
  applySite(true); updMini(); try{ if(window.jnRefresh) window.jnRefresh(); if(window.mnRefresh) window.mnRefresh(); }catch(_){} };
document.getElementById('tmode').onchange=ev=>{ TMODE=ev.target.value; saveSite(); applySite(true); updMini(); };
function applySite(redraw){ try{ tzTitles(); }catch(_){}
  tzCache.clear(); computeDays();
  document.querySelectorAll('.siteName').forEach(el=>el.textContent=SITE.name);
  document.querySelectorAll('.jminTxt').forEach(el=>el.textContent=JMIN);
  document.getElementById('thT1').textContent=t('Date & heure')+' ('+tzLabel()+')';
  document.getElementById('siteCoord').textContent=fmtCoord(SITE.lat,SITE.lon);
  document.getElementById('tzName').textContent=tzLabel();
  document.getElementById('siteCur').innerHTML=`<div>${t('Site actuel :')} <b>${SITE.name}</b>${SITE.cc?', '+ccName(SITE.cc):''}<a href="#" id="siteReset" style="margin-left:10px;white-space:nowrap">${t('revenir à Liège')}</a></div><div style="color:var(--muted)">${fmtCoord(SITE.lat,SITE.lon)} · ${t('fuseau')} ${SITE.tz.replace(/_/g,' ')}</div>`;
  document.getElementById('siteReset').onclick=ev=>{ ev.preventDefault(); SITE=Object.assign({},SITE_DEF); saveSite(); applySite(true); try{ localStorage.removeItem('phemuObsChoice'); }catch(_){} };   /* revenir au site par défaut n’est pas un choix de lieu : rien n’est envoyé */
  document.getElementById('optNight').textContent=t('Visibles de nuit (Soleil < −12°, Jupiter > {0}°)',JMIN);
  document.getElementById('optTwil').textContent=t('Visibles de nuit ou au crépuscule nautique (Soleil < −6°, Jupiter > {0}°)',JMIN);
  document.getElementById('optUp').textContent=t('Jupiter levé (> {0}°), même au crépuscule',JMIN);
  document.getElementById('jmin').value=String(JMIN); document.getElementById('tmode').value=TMODE; document.getElementById('sunmax').value=String(SUNMAX);
  document.title=(MARS?M_('Mars 2026-2027 — phase, face nocturne et campagne aurores'):jupTitle())+' — '+SITE.name; { const h=document.querySelector('header h1'); if(h) h.textContent=MARS?M_('Mars 2026-2027 — phase, face nocturne, méridien central et campagne aurores et nuages'):jupTitle(); } document.documentElement.classList.add('hdrOk');
  try{ if(MARS) document.getElementById('metaDesc').setAttribute('content',M_('Mars 2026-2027 : phase et face nocturne, méridien central, zone à aurores, saison martienne, météo dans la direction de Mars et bulletin d’alerte de la campagne d’observation des aurores et nuages martiens.')); else document.getElementById('metaDesc').setAttribute('content',t('Phénomènes mutuels des satellites de Jupiter 2026-2027 (occultations et éclipses entre Io, Europe, Ganymède et Callisto), transits, ombres, Grande Tache Rouge et Ovale BA, avec animations, météo et seeing pour votre site. Gratuit, en 9 langues.')); }catch(_){}
  recomputeVis(); renderCards(); geom=null; shown=computeShown(); renderTable(); drawChart();
  try{ wxLoad(false); }catch(_){}
  if(redraw && cur && dl.style.display==='block') openDetail(cur);
}


/* ancienne adresse (xaviermeex.github.io/Phemu-Jupiter) : même page, avec une mention de la nouvelle adresse */
if(/^xaviermeex\.github\.io$/i.test(location.hostname)){ document.body.classList.add('oldHost');
  const u='https://planetary-events.github.io/'+location.search;
  document.getElementById('newAddr').innerHTML=`📢 ${t('Nouvelle adresse de cette page : {0} — pensez à mettre vos favoris à jour.',`<a href="${u}">planetary-events.github.io</a>`)}`; }
