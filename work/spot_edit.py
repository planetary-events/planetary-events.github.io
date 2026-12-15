t=open('template.html',encoding='utf-8').read()
def rep(a,b,cnt=1):
    global t; n=t.count(a); assert n==cnt,(n,a[:90]); t=t.replace(a,b)
# --- chips
rep('''          <span class="chip" data-v="GTR"><span class="dot" style="background:#e07a5f"></span>Passages de la GTR</span>''','''          <span class="chip" data-v="GTR"><span class="dot" style="background:#e07a5f"></span>Passages de la GTR</span>
          <span class="chip" data-v="BA"><span class="dot" style="background:#e8c39e"></span>Passages de l’ovale BA</span>
          <span class="chip" data-v="OBJ" id="chipOBJ" style="display:none"><span class="dot" style="background:#5ad1ff"></span><span id="chipOBJtxt">Passages de l’objet</span></span>''')
rep('''.t-GTR{background:#4a1e16;color:#ffb39c}''','''.t-GTR{background:#4a1e16;color:#ffb39c}.t-BA{background:#4a3a28;color:#f5dcc0}.t-OBJ{background:#123a4a;color:#9fe6ff}''')
# --- panneau
rep('''  <div class="cards" id="cards"></div>''','''  <div class="panel" id="spotPanel">
    <details id="spotDet"><summary><b>Taches et objets sur Jupiter</b> <span class="small">— ovale BA, objet personnalisé (impact…)</span></summary>
    <div class="spotgrid">
      <div class="spotbox"><h4>Ovale BA</h4>
        <label class="nowrap"><input type="checkbox" id="baShow"> Afficher sur les globes</label>
        <label class="nowrap">Longitude (Système II) aujourd’hui : <input type="number" id="baL" step="0.5" min="0" max="360" style="width:78px"> °</label>
        <label class="nowrap">dérive : <input type="number" id="baD" step="0.1" style="width:72px"> °/mois</label>
        <button class="btn" id="baReset">Valeurs par défaut</button>
        <div class="small" id="baInfo"></div>
      </div>
      <div class="spotbox"><h4>Objet personnalisé</h4>
        <label class="nowrap">Nom : <input type="text" id="obName" maxlength="40" placeholder="ex. Impact du 12 décembre" style="width:200px"></label>
        <label class="nowrap">Latitude (planétographique) : <input type="number" id="obLat" step="0.1" min="-89" max="89" style="width:72px"> ° <span class="small">(Nord +)</span></label>
        <div class="obmode"><span>Position connue par :</span>
          <label class="nowrap"><input type="radio" name="obMode" value="lon" checked> sa longitude</label>
          <label class="nowrap"><input type="radio" name="obMode" value="disk"> sa position sur le disque à un instant donné</label></div>
        <div id="obLonRow"><label class="nowrap">Longitude : <input type="number" id="obLon" step="0.1" min="0" max="360" style="width:78px"> °</label>
          <label class="nowrap">en <select id="obSys"><option value="1">Système I</option><option value="2" selected>Système II</option><option value="3">Système III</option></select></label>
          <label class="nowrap">mesurée le <input type="datetime-local" id="obT" step="60"> <span class="small">TU</span></label></div>
        <div id="obDiskRow" style="display:none"><label class="nowrap">Instant : <input type="datetime-local" id="obT2" step="1"> <span class="small">TU</span></label>
          <label class="nowrap">Distance au méridien central : <input type="number" id="obX" step="0.01" min="-1" max="1" style="width:72px"> <span class="small">× rayon équatorial, + vers le bord ouest</span></label></div>
        <label class="nowrap">dérive : <input type="number" id="obD" step="0.1" style="width:72px" value="0"> °/mois <span class="small">(Système II)</span></label>
        <label class="nowrap">ou vitesse du vent : <input type="number" id="obU" step="1" style="width:72px"> m/s <span class="small">(Système III, est +)</span> <button class="btn" id="obUconv">→ dérive</button></label>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button class="btn" id="obApply">Calculer les passages</button><button class="btn" id="obClear">Effacer</button></div>
        <div class="small" id="obInfo"></div>
      </div>
    </div></details>
  </div>
  <div class="cards" id="cards"></div>''')
rep('''.grsrow{display:none;''','''.spotgrid{display:grid;grid-template-columns:1fr 1.6fr;gap:12px;margin-top:10px}
.spotbox{background:var(--panel2);border-radius:10px;padding:10px 12px;display:flex;flex-direction:column;gap:7px;font-size:14px}
.spotbox h4{margin:0;font-size:14px}
.spotbox input[type=number],.spotbox input[type=text],.spotbox input[type=datetime-local],.spotbox select{background:#0e1530;color:var(--txt);border:1px solid var(--line);border-radius:6px;padding:4px 6px;font:inherit}
.spotbox label{display:inline-flex;gap:5px;align-items:center;flex-wrap:wrap}
.obmode{display:flex;gap:6px 14px;flex-wrap:wrap;align-items:center}
#spotDet summary{cursor:pointer}
@media (max-width:900px){ .spotgrid{grid-template-columns:1fr} }
body.mobile .spotgrid{grid-template-columns:1fr} body.mobile .spotbox label.nowrap{white-space:normal}
.grsrow{display:none;''')
# --- filtre
rep('''  if(!F.types.has(e.k)) return false;''','''  if(!F.types.has(e.k==='GTR'?(e.f||'GTR'):e.k)) return false;''')
# --- titres
rep('''  if(e.k==='GTR') return t('Grande Tache Rouge visible (méridien central à {0})',fTime(e.tm));''','''  if(e.k==='GTR'&&e.f) return t('{0} visible (méridien central à {1})',spotName(e.f),fTime(e.tm));
  if(e.k==='GTR') return t('Grande Tache Rouge visible (méridien central à {0})',fTime(e.tm));''')
rep('''  if(e.k==='GTR') return t('Grande Tache Rouge visible')+` · <b>''','''  if(e.k==='GTR'&&e.f) return t('{0} visible',`<b>${escH(spotName(e.f))}</b>`)+` · <b>${t('méridien central à {0}',fTime(e.tm))}</b> <span class="small">(L2 ${nf(spotLon(e.f,e.tm),0)}° · ${nf(SPOTS[e.f].lat,1)}°)</span>`;
  if(e.k==='GTR') return t('Grande Tache Rouge visible')+` · <b>''')
# --- construction
rep('''    if(tr>=T0&&tr<end) EV.push({id:EV.length,k:'GTR',t1:tr-hw,t2:tr+hw,tm:tr,dur:2*hw/60000,src:'calc'}); t=tr+0.2*DAY; } }''','''    if(tr>=T0&&tr<end) EV.push({id:EV.length,k:'GTR',t1:tr-hw,t2:tr+hw,tm:tr,dur:2*hw/60000,src:'calc'}); t=tr+0.2*DAY; }
  for(const f of ['BA','OBJ']){ if(!SPOTS[f]) continue; t=T0;
    while(t<end){ const L=ts=>spotLon(f,ts); let dl=((L(t)-cmII(t))%360+360)%360; let tr=t+dl/870.27*DAY; tr+=wrap180(L(tr)-cmII(tr))/870.27*DAY; tr+=wrap180(L(tr)-cmII(tr))/870.27*DAY;
      const hw=90/870.27*DAY; if(tr>=T0&&tr<end) EV.push({id:EV.length,k:'GTR',f,t1:tr-hw,t2:tr+hw,tm:tr,dur:2*hw/60000,src:'calc'}); t=tr+0.2*DAY; } } }''')
# --- tableau : étiquette
rep('''    const tag=`<span class="tag t-${e.k}">${t(({OC:'Occultation',EC:'Éclipse',DT:'Double transit',TR:'Transit',GTR:'GTR',JE:'Éclipse par Jupiter'})[e.k])}</span>`;''','''    const tag=e.f?`<span class="tag t-${e.f}">${e.f==='BA'?t('Ovale BA'):t('Objet')}</span>`:`<span class="tag t-${e.k}">${t(({OC:'Occultation',EC:'Éclipse',DT:'Double transit',TR:'Transit',GTR:'GTR',JE:'Éclipse par Jupiter'})[e.k])}</span>`;''')
# --- carte de la saison
rep('''e.k==='GTR'?`${t('GTR visible')} ${fTime(e.t1)}–${fTime(e.t2)} · ${t('MC')} ${fTime(e.tm)}`:''','''e.k==='GTR'?`${e.f?t('{0} visible',spotName(e.f)):t('GTR visible')} ${fTime(e.t1)}–${fTime(e.t2)} · ${t('MC')} ${fTime(e.tm)}`:''')
rep("""e.k==='TR'?'#9ff0e6':e.k==='JE'?'#d7e0ee':'#ffb39c'}); }""","""e.k==='TR'?'#9ff0e6':e.k==='JE'?'#d7e0ee':e.f==='BA'?'#f5dcc0':e.f==='OBJ'?'#9fe6ff':'#ffb39c'}); }""")
rep('''x.globalAlpha=0.5; x.fillStyle='#e07a5f'; x.fillRect(X-bw/2,ya,bw,Math.max(2,yb-ya)); x.globalAlpha=1;
      const w=g.focus?Math.min(9,Math.max(3,g.pxd*0.2)):Math.max(2.5,Math.min(5,g.pxd*0.8)); x.fillStyle='#ff9d80';''','''x.globalAlpha=0.5; x.fillStyle=e.f==='BA'?'#e8c39e':e.f==='OBJ'?'#5ad1ff':'#e07a5f'; x.fillRect(X-bw/2,ya,bw,Math.max(2,yb-ya)); x.globalAlpha=1;
      const w=g.focus?Math.min(9,Math.max(3,g.pxd*0.2)):Math.max(2.5,Math.min(5,g.pxd*0.8)); x.fillStyle=e.f==='BA'?'#f5dcc0':e.f==='OBJ'?'#9fe6ff':'#ff9d80';''')
# --- fiche
rep('''  document.getElementById('dTitle').innerHTML=(e.k==='DT'?'':`<span class="tag t-${e.k}">${TAGS[e.k]}</span> `)+titleHTML(e);''','''  document.getElementById('dTitle').innerHTML=(e.k==='DT'?'':e.f?`<span class="tag t-${e.f}">${e.f==='BA'?t('Ovale BA'):t('Objet')}</span> `:`<span class="tag t-${e.k}">${TAGS[e.k]}</span> `)+titleHTML(e);''')
rep('''    fact(t('Longitude de la GTR (Système II)'),nf(grsL(e.tm),1)+'°'), fact(t('Diamètre apparent de Jupiter'),nf(2*rjAt(e.tm),1)+'″'));''','''    ...(e.f?[fact(t('Longitude (Système II) au passage'),nf(spotLon(e.f,e.tm),1)+'°'), fact(t('Latitude'),nf(SPOTS[e.f].lat,1)+'°'), fact(t('Dérive'),nf(SPOTS[e.f].drift,2)+' °/'+t('mois'))]
      :[fact(t('Longitude de la GTR (Système II)'),nf(grsL(e.tm),1)+'°')]), fact(t('Diamètre apparent de Jupiter'),nf(2*rjAt(e.tm),1)+'″'));''')
rep('''e.k==='GTR'?t('Faites glisser le curseur pour suivre la rotation de Jupiter, de l’apparition de la GTR au bord est (gauche) à sa disparition au bord ouest (droite). Satellites et ombres sur le disque placés par interpolation.'):''','''e.k==='GTR'&&e.f?t('Faites glisser le curseur pour suivre la rotation de Jupiter : {0} apparaît au bord est (gauche) et disparaît au bord ouest (droite). Satellites et ombres sur le disque placés par interpolation.',spotName(e.f)):e.k==='GTR'?t('Faites glisser le curseur pour suivre la rotation de Jupiter, de l’apparition de la GTR au bord est (gauche) à sa disparition au bord ouest (droite). Satellites et ombres sur le disque placés par interpolation.'):''')
rep('''    const tr=grsTransit(ts);
    document.getElementById('grsInfo').innerHTML=`''','''    const tr=grsTransit(ts);
    if(e.f){ const tr2=spotTransit(e.f,ts); document.getElementById('grsInfo').innerHTML=`${t('Méridien central (Syst. II) :')} <b>${nf(cmII(ts),1)}°</b> · ${escH(spotName(e.f))} : ${nf(spotLon(e.f,ts),1)}° · ${tr2<ts?t('passage au méridien central il y a {0}',fDur(Math.abs(tr2-ts)/60000)):t('passage au méridien central dans {0}',fDur(Math.abs(tr2-ts)/60000))} (<b>${fTime(tr2)}</b>)`; } else
    document.getElementById('grsInfo').innerHTML=`''')
# --- dessin des taches sur le globe
rep('''function drawGRS(x,cx,cy,R,ts){
  if(!GRS.show) return;
  const w=cmII(ts), L=grsL(ts), r=Math.PI/180;
  if(Math.cos((w-L)*r)<-0.15) return;''','''function drawGRS(x,cx,cy,R,ts){
  drawGRS0(x,cx,cy,R,ts);
  const force=cur&&cur.f;
  for(const f of ['BA','OBJ']){ const S=SPOTS[f]; if(!S||!(S.show||force===f)) continue;
    const st=f==='BA'?{a:3.6,b:2.6,fill:'rgba(236,196,170,.9)',str:'rgba(150,80,60,.85)',lab:'BA',col:'#f5dcc0',dash:'rgba(255,225,200,.95)'}
                      :{a:2.2,b:2.0,fill:'rgba(15,15,20,.92)',str:'rgba(90,209,255,.95)',lab:S.name||t('Objet'),col:'#9fe6ff',dash:'rgba(90,209,255,.95)'};
    drawSpotShape(x,cx,cy,R,ts,spotLon(f,ts),S.lat,st); }
}
function drawSpotShape(x,cx,cy,R,ts,L,lat,st){
  const w=cmII(ts), r=Math.PI/180; if(Math.cos((w-L)*r)<-0.15) return;
  const P=(lon,la)=>{ let dl=wrap180(w-lon); if(dl>90) dl=90; if(dl<-90) dl=-90; const b=Math.atan(Math.tan(la*r)/FLAT); return [cx+Math.cos(b)*Math.sin(dl*r)*R, cy-Math.sin(b)/FLAT*R]; };
  x.save(); x.beginPath(); x.ellipse(cx,cy,R,R/FLAT,0,0,7); x.clip(); x.beginPath();
  for(let k=0;k<=48;k++){ const th=k/48*2*Math.PI; const [X,Y]=P(L+st.a*Math.cos(th),lat+st.b*Math.sin(th)); k?x.lineTo(X,Y):x.moveTo(X,Y); }
  x.closePath(); if(REAL&&TEX.j){ x.setLineDash([3,2]); x.strokeStyle=st.dash; x.lineWidth=1.3; x.stroke(); x.setLineDash([]); }
  else { x.fillStyle=st.fill; x.fill(); x.strokeStyle=st.str; x.lineWidth=1.2; x.stroke(); } x.lineWidth=1; x.restore();
  if(Math.cos((w-L)*r)>0.05){ const [X,Y]=P(L,lat); label(x,st.lab,X,Y+(lat<0?1:-1)*R*0.12,st.col,'bold 11px system-ui'); }
}
function drawGRS0(x,cx,cy,R,ts){
  if(!GRS.show) return;
  const w=cmII(ts), L=grsL(ts), r=Math.PI/180;
  if(Math.cos((w-L)*r)<-0.15) return;''')
# --- modèle des taches (après grsTransit)
rep('''function grsTransit(ts){ // passage au méridien central le plus proche
  const dl=wrap180(grsL(ts)-cmII(ts)); return ts+dl/870.27*DAY; }''','''function grsTransit(ts){ // passage au méridien central le plus proche
  const dl=wrap180(grsL(ts)-cmII(ts)); return ts+dl/870.27*DAY; }
/* ---------- ovale BA et objet personnalisé ---------- */
// Ovale BA : L2 = 332° le 10 déc. 2025, dérive DL2 = −17,2°/30 j (BAA, Jupiter in 2025/26, rapport n° 4), latitude 33,5° S (BAA)
const BA_DEF={L0:332,t0:Date.UTC(2025,11,10,12),drift:-17.45,lat:-33.5,show:true};
let SPOTS={BA:Object.assign({},BA_DEF),OBJ:null};
try{ const s=JSON.parse(localStorage.getItem('phemuSpots')||'null'); if(s){ if(s.BA) SPOTS.BA=Object.assign(SPOTS.BA,s.BA); if(s.OBJ) SPOTS.OBJ=s.OBJ; } }catch(_){}
function saveSpots(){ try{ localStorage.setItem('phemuSpots',JSON.stringify(SPOTS)); }catch(_){} }
const escH=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
function spotName(f){ return f==='BA'?t('Ovale BA'):(SPOTS.OBJ&&SPOTS.OBJ.name)||t('Objet'); }
function spotLon(f,ts){ const S=SPOTS[f]; return ((S.L0+S.drift*(ts-S.t0)/(30.4375*DAY))%360+360)%360; }
function spotTransit(f,ts){ const dl=wrap180(spotLon(f,ts)-cmII(ts)); return ts+dl/870.27*DAY; }
// méridiens centraux des Systèmes I et III à partir du Système II
function cmSys(ts,sys){ const d=ts/86400000+2440587.5+69.2/86400-2451545, c2=cmII(ts);
  if(sys===1) return ((c2+23.75+7.63*d)%360+360)%360;          // Meeus, ch. 43 : ω1 − ω2
  if(sys===3) return ((c2-118+0.26667*((ts-Date.UTC(2025,11,10,12))/DAY))%360+360)%360; // BAA : L3 − L2 = −118° le 10 déc. 2025, DL3 = DL2 + 8,0°/30 j
  return c2; }
// vent zonal (m/s, Système III, vers l'est +) → dérive en Système II (°/mois)
function windToDrift(u,lat){ const re=71492e3, rp=66854e3, tg=Math.tan(lat*Math.PI/180), rho=re/Math.sqrt(1+(rp*rp)/(re*re)*tg*tg);
  const dl3=-u*86400*30/rho*180/Math.PI; return (dl3-8.0)*30.4375/30; }''')
open('template.html','w',encoding='utf-8').write(t); print('ok')
