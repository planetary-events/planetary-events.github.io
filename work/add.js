/* ===== Vision nocturne (rouge) ===== */
let NIGHTV=false; try{ NIGHTV=localStorage.getItem('phemuNight')==='1'; }catch(_){}
function syncNight(){ document.documentElement.classList.toggle('night',NIGHTV); const b=document.getElementById('nightBtn'); b.textContent=NIGHTV?t('☀ Vision normale'):t('🔴 Vision nocturne'); b.classList.toggle('on',NIGHTV); }
document.getElementById('nightBtn').onclick=()=>{ NIGHTV=!NIGHTV; try{ localStorage.setItem('phemuNight',NIGHTV?'1':'0'); }catch(_){} syncNight(); };
syncNight();

/* ===== Dispersion atmosphérique (Edlén 1966, 15 °C, 1013 hPa) ===== */
function nAir(um){ const s2=1/(um*um); return (8342.13+2406030/(130-s2)+15997/(38.9-s2))*1e-8; }
const DISP_K=(nAir(0.45)-nAir(0.65))*206265;
function dispAt(alt){ return alt<2?null:DISP_K*Math.tan((90-alt)*RD); }
function dispAdv(d){ return d<0.5?t('négligeable'):d<1.5?t('correcteur (ADC) utile en couleur'):t('correcteur (ADC) recommandé'); }
function jDistAU(ts){ const r=RD, d=ts/86400000+2440587.5-2451545.0, V=172.74+0.00111588*d, M=357.529+0.9856003*d, N=20.020+0.0830853*d+0.329*Math.sin(V*r), J=66.115+0.9025179*d-0.329*Math.sin(V*r);
  const A=1.915*Math.sin(M*r)+0.020*Math.sin(2*M*r), B=5.555*Math.sin(N*r)+0.168*Math.sin(2*N*r), K=J+A-B, R=1.00014-0.01671*Math.cos(M*r)-0.00014*Math.cos(2*M*r), rr=5.20872-0.25208*Math.cos(N*r)-0.00611*Math.cos(2*N*r);
  return Math.sqrt(rr*rr+R*R-2*rr*R*Math.cos(K*r)); }
function jRadAs(ts){ return 98.44/jDistAU(ts); }
function dispFact(ts){ const a=altOf(ts).j, d=dispAt(a); if(d===null) return '';
  return fact(t('Dispersion atmosphérique (450–650 nm)'),`${nf(d,1)}″ <span class="small">· ${t('Jupiter à {0}',nf(a,0)+'°')} · ${dispAdv(d)} · ${t('diamètre de Jupiter {0}″',nf(2*jRadAs(ts),1))}</span>`); }

/* ===== Météo Open-Meteo : nuages + vent à 250 hPa (jet-stream) ===== */
let WX=null, WXERR='';
try{ WX=JSON.parse(localStorage.getItem('phemuWx')||'null'); }catch(_){}
const wxKey=()=>`${SITE.lat.toFixed(2)},${SITE.lon.toFixed(2)}`;
function wxValid(){ return WX&&WX.k===wxKey()&&WX.h&&WX.h.length; }
async function wxLoad(force){
  if(!force&&wxValid()&&Date.now()-WX.ft<3600000){ renderWx(); return; }
  WXERR=''; renderWx(true);
  try{ const u=`https://api.open-meteo.com/v1/forecast?latitude=${SITE.lat}&longitude=${SITE.lon}&hourly=cloud_cover,cloud_cover_low,cloud_cover_mid,cloud_cover_high,wind_speed_250hPa&wind_speed_unit=ms&timezone=GMT&timeformat=unixtime&forecast_days=8`;
    const r=await fetch(u); if(!r.ok) throw new Error(r.status); const j=await r.json(), H=j.hourly;
    WX={k:wxKey(),ft:Date.now(),h:H.time.map((tt,i)=>[tt*1000,H.cloud_cover[i],H.cloud_cover_low[i],H.cloud_cover_mid[i],H.cloud_cover_high[i],H.wind_speed_250hPa[i]])};
    try{ localStorage.setItem('phemuWx',JSON.stringify(WX)); }catch(_){}
  }catch(x){ WXERR=t('Prévisions indisponibles (pas de connexion ?)'); }
  renderWx(); if(cur&&dl.style.display==='block') drawDetail();
}
function wxAt(ts){ if(!wxValid()) return null; const h=WX.h, k=(ts-h[0][0])/3600000; if(k<0||k>h.length-1) return null;
  const i=Math.min(h.length-2,Math.floor(k)), u=k-i, f=c=>h[i][c]==null||h[i+1][c]==null?null:h[i][c]+(h[i+1][c]-h[i][c])*u;
  return {c:f(1),cl:f(2),cm:f(3),ch:f(4),j:f(5)}; }
const jetCol=j=>j==null?'#3a4466':j<20?'#4fd18b':j<35?'#f2c94c':'#ff6b6b';
const jetTxt=j=>j==null?'–':j<20?t('seeing probablement bon'):j<35?t('seeing probablement moyen'):t('seeing probablement médiocre');
function wxSummary(a,b){ const S=[]; for(let q=a;q<=b;q+=1800000){ const w=wxAt(q); if(w) S.push(w); } if(!S.length) return null;
  const m=k=>{ const v=S.map(s=>s[k]).filter(x=>x!=null); return v.length?v.reduce((p,q)=>p+q,0)/v.length:null; }; return {c:m('c'),cl:m('cl'),cm:m('cm'),ch:m('ch'),j:m('j'),n:S.length}; }
function wxVerdict(s){ if(!s) return ['',''];
  if(s.c>70) return [t('couvert'),'#ff6b6b']; if(s.c>35) return [t('nuageux, trouées possibles'),'#f2c94c'];
  return [s.c>15?t('peu nuageux'):t('dégagé'),'#4fd18b']; }
function wxFact(a,b){ const s=wxSummary(a,b); if(!s) return ''; const [v,c]=wxVerdict(s);
  return fact(t('Météo prévue (Open-Meteo)'),`<span style="color:${c}">☁ ${nf(s.c,0)} % — ${v}</span> <span class="small">(${t('bas {0} % · moyens {1} % · hauts {2} %',nf(s.cl??0,0),nf(s.cm??0,0),nf(s.ch??0,0))})</span><br><span style="color:${jetCol(s.j)}">${t('jet-stream 250 hPa : {0} m/s',nf(s.j??0,0))} — ${jetTxt(s.j)}</span>`); }
function renderWx(loading){
  const el=document.getElementById('wxBody'); if(!el) return;
  if(!wxValid()){ el.innerHTML=`<div class="small">${loading?t('Chargement des prévisions…'):WXERR||t('Prévisions indisponibles (pas de connexion ?)')}</div>`; return; }
  const h=WX.h, end=h[h.length-1][0]; let A=nightStartOf(Date.now()); const cards=[];
  for(let n=0;n<8&&A+DAY/2<end;n++,A+=DAY){
    const ow=obsWin({tm:A+DAY/2}), d1=A+3600000, d2=A+DAY-3600000;
    const evn=EV.filter(q=>q.k!=='GTR'&&q.t2>A&&q.t1<A+DAY&&(!ow||(q.t2>ow[0]&&q.t1<ow[1]))&&(q.k==='OC'||q.k==='EC'||q.k==='DT'||q.k==='JE')).length;
    let body;
    if(!ow) body=`<div class="small">${t('Jupiter non observable')}</div>`;
    else { const s=wxSummary(ow[0],Math.min(ow[1],end)); const [v,c]=wxVerdict(s);
      let strip='', strip2=''; const hrs=Math.max(1,Math.round((ow[1]-ow[0])/3600000));
      for(let k=0;k<hrs;k++){ const w=wxAt(ow[0]+(k+0.5)*(ow[1]-ow[0])/hrs); const cc=w&&w.c!=null?w.c:0;
        strip+=`<i style="background:rgba(215,222,236,${(0.08+0.85*cc/100).toFixed(2)})" title="${fTime(ow[0]+k*(ow[1]-ow[0])/hrs)} ☁ ${Math.round(cc)} %"></i>`;
        strip2+=`<i style="background:${jetCol(w&&w.j)}" title="${t('jet {0} m/s',w&&w.j!=null?Math.round(w.j):'–')}"></i>`; }
      body=`<div class="small">${t('Jupiter observable')} ${fTime(ow[0])}–${fTime(ow[1])}</div>
        <div class="wxstrip">${strip}</div><div class="wxstrip jet">${strip2}</div>
        <div><b style="color:${c}">☁ ${s?nf(s.c,0):'–'} %</b> <span class="small">${v}</span></div>
        <div style="color:${jetCol(s&&s.j)}">${t('jet {0} m/s',s&&s.j!=null?nf(s.j,0):'–')} <span class="small">· ${jetTxt(s&&s.j)}</span></div>`; }
    cards.push(`<div class="wxcard" data-night="${A}"><div class="wxh">${t('Nuit du {0} au {1}',fDate(d1),fDate(d2))}</div>${body}<div class="small wxev">${evn?t('{0} phénomène(s) à voir',evn):t('aucun phénomène majeur')} · <a href="#">▶ ${t('animation')}</a></div></div>`); }
  const age=Math.round((Date.now()-WX.ft)/60000);
  el.innerHTML=`<div class="wxgrid">${cards.join('')}</div><div class="small" style="margin-top:6px">${t('Prévisions Open-Meteo pour {0}, mises à jour il y a {1} min.',SITE.name,age)} ${WXERR?'· '+WXERR:''} <a href="#" id="wxRef">↻ ${t('Actualiser')}</a> · ${t('Jet-stream (vent à ~10 km) : < 20 m/s favorable, 20–35 m/s moyen, > 35 m/s défavorable à la netteté planétaire.')}</div>`;
  el.querySelectorAll('.wxcard').forEach(c=>c.querySelector('a').onclick=ev=>{ ev.preventDefault(); openNight(+c.dataset.night); });
  document.getElementById('wxRef').onclick=ev=>{ ev.preventDefault(); wxLoad(true); };
}

/* ===== Aide à la mesure PHEMU ===== */
function phemuFact(e){
  if(e.k!=='OC'&&e.k!=='EC') return '';
  const m=Math.min(30,Math.max(10,e.dur/2))*60000, a=e.t1-m, b=e.t2+m;
  const ML=moonsLow(e.tm), tg=ML[e.b-1], ras=e.rj||jRadAs(e.tm);
  const inJE=s=>D.je.some(r=>{ if(r[0]!==s) return false; const [p,q]=jeInt(r); return p<=e.tm&&e.tm<=q; });
  const onD=s=>TRL.some(q=>!q.sh&&q.s===s&&q.t1<=e.tm&&e.tm<=q.t2);
  let best=null; for(let s=1;s<=4;s++){ if(s===e.a||s===e.b) continue; const o=ML[s-1]; if(o.x*o.x+(o.y*FLAT)**2<1.3||inJE(s)||onD(s)) continue;
    const d=Math.hypot(o.x-tg.x,o.y-tg.y)*ras; if(!best||d<best.d) best={s,d}; }
  const ref=best?t('satellite de référence conseillé : {0} (à {1} de {2})',`<b>${NAMES[best.s]}</b>`,best.d>=90?nf(best.d/60,1)+'′':nf(best.d,0)+'″',NAMES[e.b]):t('aucun autre satellite bien placé : mesurer sans référence ou avec un satellite plus éloigné');
  return fact(t('Mesure photométrique (campagne PHEMU)'),`<span class="small" style="font-weight:400;line-height:1.5">
    • ${t('enregistrer de {0} à {1}',`<b>${fTime(a)}</b>`,`<b>${fTime(b)}</b>`)} (${fUT(a)} – ${fUT(b)}), ${t('pour avoir un palier de référence avant et après')}<br>
    • ${t('vidéo ou au moins une image toutes les 1 à 2 s, sans saturer ; garder {0} et {1} dans le champ',NAMES[e.a],NAMES[e.b])}<br>
    • ${ref}<br>
    • ${t('horodatage : synchroniser l’horloge sur le temps universel (NTP ou GPS) à 0,1 s près')}<br>
    • <a href="https://www.imcce.fr/recherche/campagnes-observations/phemus/phemu" target="_blank" rel="noopener">${t('Campagne PHEMU de l’IMCCE')} ↗</a> — ${t('identifiant d’observateur et envoi des mesures : {0}','<a href="mailto:phemu@imcce.fr">phemu@imcce.fr</a>')}</span>`); }

/* ===== Agenda groupé ===== */
function icsEvent(e){ const desc=(e.k==='DT'?e.objs.map(o=>dtObjTxt(o)+' '+fTime(o.t1)+'-'+fTime(o.t2)).join(' / '):e.df!==undefined?`${t('Chute d’éclat')} ${e.df} %, ${t('impact')} ${e.imp}`:title(e))+` — ${SITE.name} : ${e.v.t}, `+t('Jupiter {0}° · Soleil {1}°',e.jup[1],e.sun[1]);
  const fold=s=>{ const o=[]; while(s.length>73){ o.push(s.slice(0,73)); s=' '+s.slice(73); } o.push(s); return o.join('\r\n'); };
  const esc2=s=>String(s).replace(/\\/g,'\\\\').replace(/;/g,'\;').replace(/,/g,'\\,').replace(/\n/g,'\\n');
  return ['BEGIN:VEVENT','UID:phemu-'+e.id+'-'+e.t1+'@jupiter','DTSTAMP:'+icsT(Date.now()),'DTSTART:'+icsT(e.t1-5*60000),'DTEND:'+icsT(e.t2+5*60000),fold('SUMMARY:'+esc2(title(e))),fold('DESCRIPTION:'+esc2(desc)),'END:VEVENT'].join('\r\n'); }
document.getElementById('icsAllBtn').onclick=()=>{ const L=shown.filter(e=>e.t2>Date.now()-DAY); if(!L.length){ alert(t('Aucun phénomène à venir dans la liste filtrée.')); return; }
  const s=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//PHEMU 2026-2027//FR','X-WR-CALNAME:'+t('Jupiter 2026-2027 — {0}',SITE.name),...L.map(icsEvent),'END:VCALENDAR'].join('\r\n');
  dlBlob(s,'phenomenes_jupiter_'+norm(SITE.name).replace(/[^a-z0-9]+/g,'-')+'.ics','text/calendar'); };

/* ===== Application installable / hors ligne (uniquement sur le site publié) ===== */
let INSTP=null;
if(location.protocol==='https:'){
  const lk=(rel,href)=>{ const l=document.createElement('link'); l.rel=rel; l.href=href; document.head.appendChild(l); };
  lk('manifest','manifest.webmanifest'); lk('apple-touch-icon','icon-192.png');
  if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});
  addEventListener('beforeinstallprompt',ev=>{ ev.preventDefault(); INSTP=ev; document.getElementById('instBtn').style.display=''; });
}
document.getElementById('instBtn').onclick=async()=>{ if(!INSTP) return; INSTP.prompt(); try{ await INSTP.userChoice; }catch(_){} INSTP=null; document.getElementById('instBtn').style.display='none'; };
renderWx(); wxLoad(false);
