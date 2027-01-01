/* ===== Vision nocturne (rouge) ===== */
let NIGHTV=false; try{ NIGHTV=localStorage.getItem('phemuNight')==='1'; }catch(_){}
function syncNight(){ document.documentElement.classList.toggle('night',NIGHTV); const b=document.getElementById('nightBtn'); b.textContent=NIGHTV?t('☀ Vision normale'):t('🔴 Vision nocturne'); b.classList.toggle('on',NIGHTV); }
document.getElementById('nightBtn').onclick=()=>{ NIGHTV=!NIGHTV; try{ localStorage.setItem('phemuNight',NIGHTV?'1':'0'); }catch(_){} syncNight(); };
syncNight();

/* ===== Dispersion atmosphérique (Edlén 1966, 15 °C, 1013 hPa) ===== */
function nAir(um){ const s2=1/(um*um); return (8342.13+2406030/(130-s2)+15997/(38.9-s2))*1e-8; }
const DISP_K=(nAir(0.45)-nAir(0.65))*206265;
function dispAt(alt){ return alt<2?null:DISP_K*Math.tan((90-alt)*RD); }
function dispAdv(d){ return d<0.5?t('négligeable'):d<1.5?t('correcteur (ADC) utile'):t('correcteur (ADC) recommandé'); }
function jDistAU(ts){ const r=RD, d=ts/86400000+2440587.5-2451545.0, V=172.74+0.00111588*d, M=357.529+0.9856003*d, N=20.020+0.0830853*d+0.329*Math.sin(V*r), J=66.115+0.9025179*d-0.329*Math.sin(V*r);
  const A=1.915*Math.sin(M*r)+0.020*Math.sin(2*M*r), B=5.555*Math.sin(N*r)+0.168*Math.sin(2*N*r), K=J+A-B, R=1.00014-0.01671*Math.cos(M*r)-0.00014*Math.cos(2*M*r), rr=5.20872-0.25208*Math.cos(N*r)-0.00611*Math.cos(2*N*r);
  return Math.sqrt(rr*rr+R*R-2*rr*R*Math.cos(K*r)); }
function jRadAs(ts){ return 98.44/jDistAU(ts); }
const dispCol=d=>d<0.5?'#4fd18b':d<1.5?'#f2c94c':'#ff8a6b';
function dispShort(d){ return d<0.5?t('négligeable'):d<1.5?t('ADC utile'):t('ADC recommandé'); }
function dispNowHTML(ts){ const a=altOf(ts).j, d=dispAt(a); return d===null?`<span class="small">${t('Jupiter trop bas pour l’estimer')}</span>`:`<span style="color:${dispCol(d)}">${nf(d,1)}″ — ${dispAdv(d)}</span> <span class="small">(${t('Jupiter à {0}',nf(a,0)+'°')})</span>`; }
// fiche : valeur au curseur (mise à jour pendant l'animation) + étendue sur toute la plage
function dispFact(a,b){ let lo=null,hi=null; const st=Math.max(60000,(b-a)/80);
  // étendue limitée aux instants réellement observables (Soleil < −6°, Jupiter au-dessus de la hauteur minimale) ; sinon, tout instant où Jupiter dépasse 2°
  for(const strict of [true,false]){ for(let q=a;q<=b;q+=st){ const v=altOf(q), d=dispAt(v.j); if(d===null) continue; if(strict&&(v.s>-6||v.j<Math.max(JMIN,2))) continue; if(!lo||d<lo.d) lo={d,al:v.j,q}; if(!hi||d>hi.d) hi={d,al:v.j,q}; } if(lo) break; }
  const rng=!lo?'':hi.d-lo.d<0.1?t('stable sur toute la plage'):t('sur la plage : de {0} à {1}',
      `<span style="color:${dispCol(lo.d)}">${nf(lo.d,1)}″</span> (${fTU(lo.q)}, ${nf(lo.al,0)}°, ${dispShort(lo.d)})`,
      `<span style="color:${dispCol(hi.d)}">${nf(hi.d,1)}″</span> (${fTU(hi.q)}, ${nf(hi.al,0)}°, ${dispShort(hi.d)})`);
  return fact(t('Dispersion atmosphérique (450–650 nm)'),`<span id="dispNow">${dispNowHTML(sliderTime())}</span><br><span class="small" style="font-weight:400">${rng}${rng?' · ':''}${t('diamètre de Jupiter {0}″',nf(2*jRadAs((a+b)/2),1))}</span>`); }
/* ===== Météo Open-Meteo : nuages + vent à 250 hPa (jet-stream), choix du modèle et comparaison ===== */
const WXMODELS={region:{n:'Automatique (meilleur modèle régional)',ids:null},auto:{n:'Open-Meteo (modèle le plus fin disponible)',ids:['best_match']},arome:{n:'Météo-France AROME / ARPEGE',ids:['meteofrance_seamless']},
  icon:{n:'DWD ICON',ids:['icon_seamless','dwd_icon_seamless']},knmi:{n:'KNMI HARMONIE',ids:['knmi_seamless']},
  ecmwf:{n:'ECMWF IFS',ids:['ecmwf_ifs025','ecmwf_ifs']},ukmo:{n:'UK Met Office',ids:['ukmo_seamless']},
  metno:{n:'MET Norway',ids:['metno_seamless']},gfs:{n:'NOAA GFS / HRRR',ids:['gfs_seamless']},gem:{n:'GEM (Canada)',ids:['gem_seamless']},jma:{n:'JMA (Japon)',ids:['jma_seamless']}};
const WXID_NAME={meteofrance_seamless:'Météo-France AROME / ARPEGE',ukmo_seamless:'UK Met Office',metno_seamless:'MET Norway',icon_seamless:'DWD ICON',dwd_icon_seamless:'DWD ICON',
  gfs_seamless:'NOAA GFS / HRRR',gem_seamless:'GEM (Canada)',jma_seamless:'JMA (Japon)',ecmwf_ifs025:'ECMWF IFS',ecmwf_ifs:'ECMWF IFS',knmi_seamless:'KNMI HARMONIE',best_match:'Open-Meteo (modèle le plus fin disponible)'};
// meilleur modèle régional selon la position du site (modèles à maille fine quand ils couvrent le lieu, ECMWF ailleurs)
const inB=(la,lo,a,b,c,d)=>la>=a&&la<=b&&lo>=c&&lo<=d;
function regionIds(la=SITE.lat,lo=SITE.lon){ let r;
  if(inB(la,lo,49.5,61,-11,1.8)) r=['ukmo_seamless'];                       // Royaume-Uni, Irlande
  else if(inB(la,lo,41,55.5,-6,16)) r=['meteofrance_seamless'];             // AROME : France, Benelux, Suisse, ouest de l'Allemagne
  else if(inB(la,lo,54,72,4,32)) r=['metno_seamless'];                      // Scandinavie
  else if(inB(la,lo,34,72,-25,45)) r=['icon_seamless','dwd_icon_seamless']; // reste de l'Europe
  else if(inB(la,lo,20,53,-130,-60)) r=['gfs_seamless'];                    // États-Unis (HRRR)
  else if(inB(la,lo,41,84,-141,-52)) r=['gem_seamless'];                    // Canada (HRDPS)
  else if(inB(la,lo,24,46,122,146)) r=['jma_seamless'];                     // Japon (MSM)
  else r=[];
  return r.concat(['ecmwf_ifs025','ecmwf_ifs','best_match']); }
let WXM={}, WXERR='', WXMOD='region', WXCMP='ecmwf';
try{ const o=JSON.parse(localStorage.getItem('phemuWxOpt2')||'null'); if(o){ if(WXMODELS[o.m]) WXMOD=o.m; if(o.c===''||WXMODELS[o.c]) WXCMP=o.c; } }catch(_){}
// comparaison effective : si le modèle régional est déjà ECMWF, on compare avec ICON (mondial)
function wxCmpEff(){ if(!WXCMP) return ''; if(WXCMP===WXMOD) return ''; if(WXMOD==='region'&&WXCMP==='ecmwf'&&/^ecmwf/.test(regionIds()[0])) return 'icon'; return WXCMP; }
try{ WXM=JSON.parse(localStorage.getItem('phemuWx2')||'{}')||{}; }catch(_){ WXM={}; }
const wxKey=()=>`${SITE.lat.toFixed(2)},${SITE.lon.toFixed(2)}`;
const wxName=m=>m==='region'&&WXM.region&&WXM.region.id?t('Automatique : {0}',t(WXID_NAME[WXM.region.id]||WXM.region.id)):t(WXMODELS[m].n);
function wxValid(m=WXMOD){ const W=WXM[m]; return !!(W&&W.k===wxKey()&&W.h&&W.h.length&&W.h[0].length>=13&&(!FOGON()||W.vt)); }   /* appareil de l'auteur : cache sans visibilité → rechargé */   /* ancien cache sans pluie, humidité, vent ou température → rechargé */
/* brouillard : pour tous (validé sur l'historique de Bierset) ; pevAuthor reste pour les fonctions en essai */
const FOGON=()=>true;
const pevAuthor=()=>{ try{ return OBS_MOI==='1'||OBS_MOI==='compte'; }catch(_){ return false; } };
/* limite quotidienne d'Open-Meteo (par connexion) : après une réponse 429, plus aucune requête pendant 1 h */
let WXQ=0; try{ WXQ=+sessionStorage.getItem('pevWxQ')||0; }catch(_){}
const wxQuota=()=>Date.now()-WXQ<3600000, wxQuotaHit=()=>{ WXQ=Date.now(); try{ sessionStorage.setItem('pevWxQ',String(WXQ)); }catch(_){} };
async function wxFetchVis(res){   // visibilité au sol prévue par ICON-D2 (≈ 2 jours, maille 2 km) → colonne 13
  try{ const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${SITE.lat}&longitude=${SITE.lon}&hourly=visibility&models=icon_d2&forecast_days=3&timeformat=unixtime&timezone=GMT`); if(r.status===429) wxQuotaHit(); if(!r.ok) return;
    const j=await r.json(), H=j.hourly; if(!H||!H.time) return; const a=H.visibility||H.visibility_icon_d2; if(!a) return;
    const V=new Map(H.time.map((tt,i)=>[tt*1000,a[i]])); res.h.forEach(x=>{ const v=V.get(x[0]); x[13]=v==null?null:v; }); res.vis=1; }catch(_){} }
async function wxFetch(m){
  const res=await wxFetch1(m);
  // modèle régional à courte échéance : prolongé par ECMWF (jusqu'à ~15 jours)
  if(m!=='ecmwf'&&!/^ecmwf/.test(res.id)&&res.h.length){ try{ const ec=await wxFetch1('ecmwf'), last=res.h[res.h.length-1][0];
      const add=ec.h.filter(x=>x[0]>last); if(add.length){ res.fill=last; res.fid=ec.id; res.h=res.h.concat(add); } }catch(_){} }
  if(FOGON()){ res.vt=1; await wxFetchVis(res); }
  return res; }
async function wxFetch1(m){
  for(const id of (m==='region'?regionIds():WXMODELS[m].ids)){
    const u=`https://api.open-meteo.com/v1/forecast?latitude=${SITE.lat}&longitude=${SITE.lon}&hourly=cloud_cover,cloud_cover_low,cloud_cover_mid,cloud_cover_high,wind_speed_250hPa,wind_speed_300hPa,precipitation_probability,precipitation,relative_humidity_2m,wind_speed_10m,wind_gusts_10m,temperature_2m,dew_point_2m&wind_speed_unit=ms&timezone=GMT&timeformat=unixtime&forecast_days=16&models=${id}`;
    if(wxQuota()) throw 'quota';
    let r; try{ r=await fetch(u); }catch(_){ throw 'net'; } if(r.status===429){ wxQuotaHit(); throw 'quota'; } if(!r.ok) continue;
    const j=await r.json(), H=j.hourly; if(!H||!H.time) continue;
    const g=(n,i)=>{ const a=H[n]||H[n+'_'+id]; return a?a[i]:null; };
    let p300=0; const h=H.time.map((tt,i)=>{ let w=g('wind_speed_250hPa',i); if(w==null){ w=g('wind_speed_300hPa',i); if(w!=null) p300++; } return [tt*1000,g('cloud_cover',i),g('cloud_cover_low',i),g('cloud_cover_mid',i),g('cloud_cover_high',i),w,g('precipitation_probability',i),g('precipitation',i),g('relative_humidity_2m',i),g('wind_speed_10m',i),g('wind_gusts_10m',i),g('temperature_2m',i),g('dew_point_2m',i)]; });
    // on coupe la fin sans aucune donnée (modèles à courte échéance)
    while(h.length&&h[h.length-1][1]==null&&h[h.length-1][5]==null) h.pop();
    if(!h.slice(0,24).some(x=>x[1]!=null)) continue;   // modèle sans données ici (hors domaine) → suivant
    return {k:wxKey(),ft:Date.now(),id,p300:p300>0,h};
  }
  throw 'model';
}
async function wxLoad(force){
  const CE=wxCmpEff(), need=[WXMOD].concat(CE?[CE]:[]).filter(m=>force||!wxValid(m)||Date.now()-WXM[m].ft>3600000);
  if(!need.length){ renderWx(); tonDirLoad(false); return; }
  WXERR=''; renderWx(true);
  for(const m of need){ try{ WXM[m]=await wxFetch(m); }catch(x){ WXERR=x==='quota'?t('Limite quotidienne d’Open-Meteo atteinte pour votre connexion : nouvelles prévisions indisponibles pour l’instant (réessai automatique dans une heure).'):x==='model'?t('Modèle {0} indisponible pour ce lieu',wxName(m)):t('Prévisions indisponibles (pas de connexion ?)'); if(x==='model') delete WXM[m]; } }
  for(const k of Object.keys(WXM)) if(!WXMODELS[k]) delete WXM[k];
  try{ localStorage.setItem('phemuWx2',JSON.stringify(WXM)); }catch(_){}
  renderWx(); tonDirLoad(force); if(cur&&dl.style.display==='block'){ if(MHc){ MOBFIX=0; fitMob(); } else drawDetail(); }
}
function wxAt(ts,m=WXMOD){ if(!wxValid(m)) return null; const h=WXM[m].h, k=(ts-h[0][0])/3600000; if(k<0||k>h.length-1) return null;
  const i=Math.min(h.length-2,Math.floor(k)), u=k-i, f=c=>h[i][c]==null||h[i+1][c]==null?(h[i][c]??h[i+1][c]??null):h[i][c]+(h[i+1][c]-h[i][c])*u;
  const r={c:f(1),cl:f(2),cm:f(3),ch:f(4),j:f(5),p:f(6),pr:f(7),hu:f(8),v:f(9)==null?null:f(9)*3.6*WV2,g:f(10)==null?null:f(10)*3.6*WG2,te:f(11),td:f(12),vi:h[i][13]==null&&h[i+1][13]==null?null:f(13),s:WXM[m].fill&&ts>WXM[m].fill?WXM[m].fid:WXM[m].id}; return r.c==null&&r.j==null?null:r; }
/* pluie, une seule échelle pour toutes les heures, planètes et modèles :
   – modèle fin à courte échéance (pas de probabilité) : sa quantité prévue, traduite en équivalent de risque :
     0 mm → 0 %, 0,1 mm → ≈ 50 %, 0,2 à 0,4 mm → ≈ 75 %, 0,5 mm ou plus → 100 % (le modèle fin se trompe rarement d'heure : pluie annoncée = remballer)
   – au-delà (ECMWF) : le risque de pluie en % du modèle (part des scénarios de l'ensemble qui donnent de la pluie) */
const rainMm2P=r=>r<0.05?0:r<0.15?50:r<0.45?75:100;
const rainV=w=>!w?null:w.p!=null?w.p:w.pr!=null?rainMm2P(w.pr):null;
/* pluie : noir (0 %) → bleu → blanc (100 %) */
const rainCol=w=>{ const v=rainV(w); if(v==null) return '#1b2340'; const u=Math.max(0,Math.min(1,v/100)), A=[0,0,0], B=[40,110,255], C=[255,255,255], m=(a,b,s)=>a.map((x,i)=>Math.round(x+(b[i]-x)*s));
  return 'rgb('+(u<0.5?m(A,B,u*2):m(B,C,(u-0.5)*2)).join(',')+')'; };
/* nom court de la source d'une heure (noms propres des modèles : non traduits) */
const wxSrcN=id=>!id?'':/meteofrance/.test(id)?'AROME':/ukmo/.test(id)?'UKMO':/metno/.test(id)?'MET Norway':/icon_d2/.test(id)?'ICON-D2':/icon/.test(id)?'ICON':/ecmwf/.test(id)?'ECMWF':/gfs/.test(id)?'GFS':/gem/.test(id)?'GEM':/jma/.test(id)?'JMA':'Open-Meteo';
const rainNum=w=>!w?null:w.p!=null?nf(w.p,0)+' %':w.pr!=null?nf(w.pr,1)+' mm':null;
const rainTxt=w=>{ const v=rainNum(w); return v==null?'–':v+(w.s?' ('+wxSrcN(w.s)+')':''); };
/* chiffre inscrit dans la case : % (entier) ou mm (avec décimale) */
const rainCell=w=>!w?null:w.p!=null?String(Math.round(w.p)):w.pr!=null?nf(w.pr,1):null;
/* heure où l'on passe du modèle fin (mm) au risque ECMWF (%), si elle tombe dans [a, b] */
const wxSwitchAt=(a,b,m=WXMOD)=>{ const W=WXM[m]; return W&&W.fill&&W.fill>a&&W.fill<b?W.fill:null; };
const humCol=h=>h==null?'#1b2340':h>=95?'#ff6b6b':h>=85?'#f2c94c':'#2f7d78';
const humTxt=h=>h==null?'–':nf(h,0)+' %';
/* vent à hauteur du télescope (≈ 2 m), estimé depuis le modèle à 10 m : vent moyen × 0,6, rafales × 0,75 (profil logarithmique, jardin avec haies) ;
   vert : vent < 8 km/h et rafales ≤ 15 km/h ; rouge : vent > 18 km/h ou rafales > 25 km/h ; orange entre les deux */
const WV2=0.6, WG2=0.75;
const windLev=w=>!w||(w.v==null&&w.g==null)?-1:((w.g??0)>25||(w.v??0)>18)?2:((w.g??0)>15||(w.v??0)>=8)?1:0;
const windCol=w=>['#1b2340','#4fd18b','#f2c94c','#ff6b6b'][windLev(w)+1];
/* température à 2 m et risque de buée sur la lame de fermeture : écart au point de rosée < 3 °C jaune, < 2 °C rouge */
const dg=v=>nf(Math.round(v)||0,0);   /* degrés entiers, sans « -0 » */
const dewLev=w=>!w||w.te==null||w.td==null?-1:(w.te-w.td)<2?2:(w.te-w.td)<3?1:0;
const tempCol=w=>['#1b2340','#33507a','#f2c94c','#ff6b6b'][dewLev(w)+1];
const tempTxt=w=>!w||w.te==null?'–':dg(w.te)+' °C'+(w.td!=null?' · '+t('rosée {0}',dg(w.td)+' °C'):'')+(dewLev(w)>0?' · '+t('buée possible'):'');
/* brouillard : visibilité ICON-D2 < 500 m probable, < 1,5 km possible ;
   au-delà de la portée d'ICON-D2, indice de rayonnement (t° à moins de 1 °C du point de rosée, vent au sol < 5 km/h, ciel < 30 %) */
const fogLev=w=>{ if(!w||!FOGON()) return -1; if(w.vi!=null) return w.vi<500?2:w.vi<1500?1:0;
  return w.te!=null&&w.td!=null&&w.v!=null&&w.c!=null&&(w.te-w.td)<1&&w.v<5&&w.c<30?3:0; };   // 3 = conditions favorables (indice)
const fogCol=w=>['#1b2340','#1b2340','#9aa3b5','#eef1f6','#6b7488'][fogLev(w)+1];
const fogTxt=w=>{ const l=fogLev(w); return l===2?t('brouillard probable (visibilité ≈ {0} m)',Math.round(w.vi/50)*50):l===1?t('brouillard possible (visibilité ≈ {0} km)',nf(w.vi/1000,1)):l===3?t('conditions favorables au brouillard'):''; };
const windTxt=w=>!w||(w.v==null&&w.g==null)?'–':t('{0} km/h, rafales {1} km/h',f0(w.v),f0(w.g));
function wxRH(S){ const p=S.map(s=>s.p).filter(v=>v!=null), r=S.filter(s=>s.p==null).map(s=>s.pr).filter(v=>v!=null), h=S.map(s=>s.hu).filter(v=>v!=null);
  const vv=S.map(s=>s.v).filter(v=>v!=null), gg=S.map(s=>s.g).filter(v=>v!=null);
  const tt=S.filter(s=>s.te!=null), dl=Math.max(-1,...S.map(dewLev)), dd=S.map(s=>s.td).filter(v=>v!=null);
  const fl=S.map(fogLev), fm=fl.includes(2)?2:fl.includes(1)?1:fl.includes(3)?3:0;
  return {fm, dmax:dd.length?Math.max(...dd):null, t1:tt.length?tt[0].te:null, t2:tt.length?tt[tt.length-1].te:null, dl, v:vv.length?Math.max(...vv):null, g:gg.length?Math.max(...gg):null, p:p.length?Math.max(...p):null, pr:r.length?Math.max(...r):null, hl:h.length?Math.min(...h):null, hh:h.length?Math.max(...h):null}; }
function rhHTML(q){ if(!q) return ''; const rp=q.p!=null||q.pr!=null?t('pluie max {0}',[q.pr!=null?nf(q.pr,1)+' mm':'',q.p!=null?nf(q.p,0)+' %':''].filter(Boolean).join(' · ')):'';
  const hu=q.hl!=null?`<span style="color:${humCol(q.hh)}">${t('humidité {0}',q.hl===q.hh||Math.round(q.hl)===Math.round(q.hh)?nf(q.hh,0)+' %':nf(q.hl,0)+'–'+nf(q.hh,0)+' %')}</span>`:'';
  const wd=q.v!=null||q.g!=null?`<span style="color:${windCol(q)}">${t('vent max {0}',windTxt(q))}</span>`:'';
  const te=q.t1!=null?`<span style="color:${q.dl>0?['','#f2c94c','#ff6b6b'][q.dl]:'#9fc3ef'}">${t('t° {0}',Math.round(q.t1)===Math.round(q.t2)?dg(q.t1)+' °C':dg(q.t1)+' → '+dg(q.t2)+' °C')}${q.dmax!=null?' · '+t('rosée {0}',dg(q.dmax)+' °C'):''}${q.dl>0?' · '+t('buée possible'):''}</span>`:'';
  const fo=q.fm?`<span style="color:#d9dee8">🌫 ${q.fm===2?t('brouillard probable'):q.fm===1?t('brouillard possible'):t('conditions favorables au brouillard')}</span>`:'';
  return [rp?`<span style="color:#7fbfff">${rp}</span>`:'',hu,te,fo,wd].filter(Boolean).join(' · '); }
const jetCol=j=>j==null?'#3a4466':j<20?'#4fd18b':j<35?'#f2c94c':'#ff6b6b';
const jetTxt=j=>j==null?'–':j<20?t('seeing probablement bon'):j<35?t('seeing probablement moyen'):t('seeing probablement médiocre');
function wxSummary(a,b,m=WXMOD){ const S=[]; for(let q=a;q<=b;q+=1800000){ const w=wxAt(q,m); if(w) S.push(w); } if(!S.length) return null;
  const mm=k=>{ const v=S.map(s=>s[k]).filter(x=>x!=null); return v.length?v.reduce((p,q)=>p+q,0)/v.length:null; }; const r={c:mm('c'),cl:mm('cl'),cm:mm('cm'),ch:mm('ch'),j:mm('j'),n:S.length,rh:wxRH(S)}; return r.c==null?null:r; }
function wxVerdict(s){ if(!s||s.c==null) return ['',''];
  if(s.c>70) return [t('couvert'),'#ff6b6b']; if(s.c>35) return [t('nuageux, trouées possibles'),'#f2c94c'];
  return [s.c>15?t('peu nuageux'):t('dégagé'),'#4fd18b']; }
function wxAgree(s1,s2){ if(!s1||!s2) return ''; const dc=Math.abs(s1.c-s2.c), dj=(s1.j!=null&&s2.j!=null)?Math.abs(s1.j-s2.j):0;
  return dc<=20&&dj<=10?`<span style="color:#4fd18b">✓ ${t('modèles d’accord')}</span>`:dc<=40?`<span style="color:#f2c94c">≈ ${t('modèles en partie d’accord')}</span>`:`<span style="color:#ff8a6b">✗ ${t('modèles en désaccord : prévision incertaine')}</span>`; }
const f0=v=>v==null?'–':nf(v,0);
function wxFact(a,b){ const s=wxSummary(a,b); if(!s) return ''; const [v,c]=wxVerdict(s), CE=wxCmpEff(), s2=CE?wxSummary(a,b,CE):null;   /* une ligne : le détail heure par heure est dans le graphique de hauteur */
  const h=[`<span style="color:${c}">☁ ${f0(s.c)} % — ${v}</span>`,...(rhHTML(s.rh)?rhHTML(s.rh).split(' · '):[]),`<span style="color:${jetCol(s.j)}">${t('jet {0} m/s',f0(s.j))}</span>`,...(CE&&s2?[wxAgree(s,s2)]:[])].join('<br>')+` <span class="small">(${wxName(WXMOD)})</span>`;   /* un élément par ligne : pas de puce orpheline */
  return fact(t('Météo prévue (Open-Meteo)'),h); }
function wxNowHTML(ts){ const w=wxAt(ts); if(!w) return '';
  const bar=(v,lab)=>`<span class="wxl"><i style="width:${Math.round(v??0)}%"></i></span> ${lab} ${f0(v)} %`;
  return `<span class="small">${t('à {0}',fTU(ts))} :</span> <b>☁ ${f0(w.c)} %</b><span class="wxls">${bar(w.ch,t('hauts'))}${bar(w.cm,t('moyens'))}${bar(w.cl,t('bas'))}</span><span style="color:#7fbfff">${t('pluie {0}',rainTxt(w))}</span> · <span style="color:${humCol(w.hu)}">${t('humidité {0}',humTxt(w.hu))}</span> · <span style="color:${dewLev(w)>0?tempCol(w):'#9fc3ef'}">${t('t° {0}',tempTxt(w))}</span> · ${fogLev(w)>0?`<span style="color:#d9dee8">🌫 ${fogTxt(w)}</span> · `:''}<span style="color:${windCol(w)}">${t('vent {0}',windTxt(w))}</span> · <span style="color:${jetCol(w.j)}">${t('jet {0} m/s',f0(w.j))}</span>`; }
/* légende des bandes des cartes de nuit (remplace l'ancien texte des seuils en bas du cadre) */
function wxLegend(){ const sw=c=>`<i style="background:${c}"></i>`;
  return `<div class="small wxleg">`+[
    `☁ ${t('nuages')} ${sw('rgba(215,222,236,.15)')}→${sw('rgba(215,222,236,.93)')} <span class="dim">${t('plus clair = plus couvert')}</span>`,
    `☂ ${t('pluie')} ${sw('#000')}${sw('rgb(40,110,255)')}${sw('#fff')} <span class="dim">${t('risque 0 → 100 % ; court terme : modèle fin en mm (0,1 mm ≈ 50 %, ≥ 0,5 mm = 100 %)')}</span>`,
    `💧 ${t('humidité')} ${sw('#2f7d78')}${sw('#f2c94c')}${sw('#ff6b6b')} <span class="dim">≥ 85 % · ≥ 95 %</span>`,
    `🌡 ${t('t° / buée')} ${sw('#33507a')}${sw('#f2c94c')}${sw('#ff6b6b')} <span class="dim">${t('t° − point de rosée < 3 °C · < 2 °C')}</span>`,
    ...(FOGON()?[`🌫 ${t('brouillard')} ${sw('#6b7488')}${sw('#9aa3b5')}${sw('#eef1f6')} <span class="dim">${t('indice · < 1,5 km · < 500 m')}</span>`]:[]),
    `🌬 ${t('vent au télescope')} ${sw('#4fd18b')}${sw('#f2c94c')}${sw('#ff6b6b')} <span class="dim">${t('< 8 km/h · > 18 km/h ou rafales > 25 km/h')}</span>`,
    `⤳ ${t('jet-stream')} ${sw('#4fd18b')}${sw('#f2c94c')}${sw('#ff6b6b')} <span class="dim">${t('< 20 m/s · > 35 m/s')}</span>`].map(x=>`<span class="nowrap">${x}</span>`).join(' · ')+`</div>`; }
function wxStrips(ow,m,jet){ let a='',b='',c='',d='',e='',g='',fg=''; const au=FOGON(); const hrs=Math.max(1,Math.round((ow[1]-ow[0])/3600000));
  for(let k=0;k<hrs;k++){ const ts=ow[0]+(k+0.5)*(ow[1]-ow[0])/hrs, w=wxAt(ts,m), cc=w&&w.c!=null?w.c:null;
    a+=`<i style="background:${cc==null?'#1b2340':`rgba(215,222,236,${(0.08+0.85*cc/100).toFixed(2)})`}" title="${fTime(ts)} ☁ ${cc==null?'–':Math.round(cc)+' %'}"></i>`;
    if(jet){ b+=`<i style="background:${jetCol(w&&w.j)}" title="${t('jet {0} m/s',w&&w.j!=null?Math.round(w.j):'–')}"></i>`;
      c+=`<i style="background:${rainCol(w)}" title="${fTime(ts)} ${t('pluie {0}',rainTxt(w))}"></i>`; d+=`<i style="background:${humCol(w&&w.hu)}" title="${fTime(ts)} ${t('humidité {0}',humTxt(w&&w.hu))}"></i>`;
      g+=`<i style="background:${tempCol(w)}" title="${fTime(ts)} ${t('t° {0}',tempTxt(w))}"></i>`;
      if(au) fg+=`<i style="background:${fogCol(w)}" title="${fTime(ts)} ${fogTxt(w)||t('pas de brouillard prévu')}"></i>`;
      e+=`<i style="background:${windCol(w)}" title="${fTime(ts)} ${t('vent {0}',windTxt(w))}"></i>`; } }
  const row=(ic,tl,cl,x)=>`<div class="wxrow" title="${tl}"><span>${ic}</span><div class="wxstrip${cl}">${x}</div></div>`;
  return row('☁',t('nuages'),'',a)+(jet?row('☂',t('pluie'),' jet',c)+row('💧',t('humidité'),' jet',d)+row('🌡',t('température / risque de buée'),' jet',g)+(au?row('🌫',t('brouillard'),' jet',fg):'')+row('🌬',t('vent'),' jet',e)+row('⤳',t('jet-stream'),' jet',b):''); }

/* ---------- encart « Ce soir » : météo heure par heure de la nuit, événements, animation ---------- */
/* nuit choisie dans « … cette nuit » (par planète) : l’encart Conditions la suit */
window.PEV_NA={}; function tonPl(){ return (typeof MARS!=='undefined'&&MARS)?'mars':(typeof SATURNE!=='undefined'&&SATURNE)?'saturne':'jupiter'; }
function tonA(){ const a=PEV_NA[tonPl()]; return a!=null?a:tonightStart(); }
function tonNight(pl,A){ const ch=PEV_NA[pl]!==A; PEV_NA[pl]=A; if(ch&&pl===tonPl()){ clearTimeout(window._tonS); window._tonS=setTimeout(()=>{ try{ renderWx(); tonDirLoad(); }catch(_){} },0); } }
function tonGo(A){ try{ if(tonPl()==='mars'){ if(window.mnGoQ) window.mnGoQ(A); } else if(window.jnGo) window.jnGo(A); }catch(_){} }
function tonightStart(){ const n=Date.now(); let A=nightStartOf(n); const ow=obsWin({tm:A+DAY/2}); if(!ow||n>ow[1]) A+=DAY; return A; } // nuit terminée ou sans observation possible : nuit suivante
// hauteur et azimut (depuis le nord, vers l'est) de Jupiter
function jupAltAz(ts){ const g=gmst(ts)+SITE.lon, ra=ephI(EPH.jra,ts,1), de=ephI(EPH.jdec,ts), H=(g-ra)*RD, la=SITE.lat*RD, d=de*RD;
  const alt=Math.asin(Math.sin(la)*Math.sin(d)+Math.cos(la)*Math.cos(d)*Math.cos(H))/RD;
  const az=(Math.atan2(-Math.sin(H),Math.tan(d)*Math.cos(la)-Math.sin(la)*Math.cos(H))/RD+360)%360; return {alt,az}; }
// heures de la nuit (coucher → lever du Soleil)
/* plage choisie dans « … cette nuit » : en 24 h, l’encart couvre aussi la journée, de midi à midi */
function tonRg(){ try{ return pevRgGet(tonPl()); }catch(_){ return 'obs'; } }
function tonRgUpd(pl){ if(pl!==tonPl()) return; clearTimeout(window._tonG); window._tonG=setTimeout(()=>{ try{ renderTonight(); tonDirLoad(); }catch(_){} },0); }
function tonUp(q){ try{ return altOf(q).j>0; }catch(_){ return false; } }   /* plage 24 h : phénomènes hors période d’observation listés seulement si la planète est levée */
function tonHours(A){ if(tonRg()==='24'){ const H=[]; for(let q=A;q<A+DAY;q+=3600000) H.push(q); return H; } let a=null,b=null; for(let q=A;q<=A+DAY;q+=10*60000){ const s=altOf(q).s; if(s<-0.8){ if(a==null) a=q; b=q; } }
  if(a==null) return []; const H=[]; for(let q=Math.floor(a/3600000)*3600000;q<b;q+=3600000) H.push(q); return H; }
/* nuages dans la direction de Jupiter : point où la ligne de visée traverse chaque couche (bas ~1,5 km, moyens ~4 km, hauts ~9 km) */
const LAYH=[9,4,1.5], LAYK=['ch','cm','cl'];
let WXD=null, WXDBUSY=false;
function dirPt(az,dkm){ const la=SITE.lat+dkm/111.2*Math.cos(az*RD), lo=SITE.lon+dkm/(111.2*Math.cos(SITE.lat*RD))*Math.sin(az*RD); return [Math.round(la*50)/50,Math.round(lo*50)/50]; }
function dirPlan(A){ const hrs=tonHours(A), plan=[], pts=[], key=new Map();
  for(const q of hrs){ const m=q+1800000, {alt,az}=jupAltAz(m), row=[];
    for(let L=0;L<3;L++){ if(alt<3){ row.push(-1); continue; } const d=Math.min(90,LAYH[L]/Math.tan(Math.max(alt,6)*RD)), P=dirPt(az,d), k=P.join(',');
      if(!key.has(k)){ key.set(k,pts.length); pts.push(P); } row.push(key.get(k)); }
    plan.push({q,alt,az,row}); }
  return {hrs,plan,pts}; }
const WXDC=new Map();   /* nuits déjà chargées (cette session) */
async function tonDirLoad(force){
  if(WXDBUSY||!wxValid()) return; const A=tonA(), id=WXM[WXMOD].id, k=[SITE.lat,SITE.lon,A,id,tonRg()].join('|');
  if(!force&&WXD&&WXD.k===k&&Date.now()-WXD.ft<3600000) return;
  /* nuages dans la direction de la planète : seulement pour les nuits couvertes par la prévision (3 jours) ; chaque point compte comme une requête chez Open-Meteo */
  if(A<Date.now()-DAY||A>Date.now()+3*DAY||wxQuota()) return;
  { const c=WXDC.get(k); if(!force&&c&&Date.now()-c.ft<3600000){ WXD=c; renderTonight(); return; } }
  const P=dirPlan(A); if(!P.pts.length){ WXD={k,ft:Date.now(),P,data:[]}; renderTonight(); return; }
  WXDBUSY=true;
  try{ const u=`https://api.open-meteo.com/v1/forecast?latitude=${P.pts.map(p=>p[0]).join(',')}&longitude=${P.pts.map(p=>p[1]).join(',')}&hourly=cloud_cover_low,cloud_cover_mid,cloud_cover_high&timezone=GMT&timeformat=unixtime&forecast_days=3&models=${id}`;
    const r=await fetch(u); if(r.status===429) wxQuotaHit(); if(r.ok){ let j=await r.json(); if(!Array.isArray(j)) j=[j];
      const g=(H,n)=>H[n]||H[n+'_'+id]||[];
      WXD={k,ft:Date.now(),P,data:j.map(o=>{ const H=o.hourly||{}; return {t:(H.time||[]).map(x=>x*1000),ch:g(H,'cloud_cover_high'),cm:g(H,'cloud_cover_mid'),cl:g(H,'cloud_cover_low')}; })}; WXDC.set(k,WXD); if(WXDC.size>12) WXDC.delete(WXDC.keys().next().value); } }
  catch(_){} WXDBUSY=false; renderTonight(); }
function dirVal(D,pi,key,ts){ const o=D.data[pi]; if(!o||!o.t.length) return null; const k=(ts-o.t[0])/3600000, i=Math.floor(k), u=k-i, a=o[key][i], b=o[key][i+1];
  if(a==null) return b??null; if(b==null) return a; return a+(b-a)*u; }
function renderTonight(loading){
  const el=document.getElementById('tonBody'); if(!el) return;
  const A=tonA(), ow=obsWin({tm:A+DAY/2}), d1=A+3600000, d2=A+DAY-3600000, isTon=A===tonightStart();
  let h=`<div class="tonHead"><div><b class="tonT">🌙 ${isTon?t('Conditions cette nuit'):t('Conditions, soirée du {0}',pevEveDate(A))}</b> <span class="small">${t('nuit du {0} au {1}',fDay(d1),fDay(d2))} · ${ow?t('Jupiter observable de {0} à {1}',fTime(ow[0]),fTime(ow[1]))+uR(ow[0],ow[1]):t('Jupiter n’est pas observable cette nuit-là depuis ce site.')}</span>%%SYN%%</div></div>`;
  let cols=[], dirOK=false;
  if(!wxValid()) h+=`<div class="small">${loading?t('Chargement des prévisions…'):WXERR||t('Prévisions indisponibles (pas de connexion ?)')}</div>`;
  else {
    const D=WXD&&WXD.k===[SITE.lat,SITE.lon,A,WXM[WXMOD].id,tonRg()].join('|')?WXD:null, P=D?D.P:dirPlan(A);
    dirOK=!!(D&&D.data.length);
    cols=P.plan.map(o=>{ const m=o.q+1800000, w=wxAt(m), c={q:o.q,alt:o.alt,az:o.az,up:o.alt>=3,obs:!!(ow&&m>=ow[0]-1800000&&m<=ow[1]+1800000),j:w?w.j:null,w,hu:w?w.hu:null,dir:false};
      for(let L=0;L<3;L++){ const pi=o.row[L]; let v=null; if(dirOK&&pi>=0){ v=dirVal(D,pi,LAYK[L],m); if(v!=null) c.dir=true; } if(v==null&&w) v=w[LAYK[L]]; c[LAYK[L]]=v; }
      c.c=[c.ch,c.cm,c.cl].some(v=>v!=null)?Math.max(c.ch??0,c.cm??0,c.cl??0):(w?w.c:null); return c; });
    // meilleure fenêtre pendant la visibilité de Jupiter : plus longue suite d'heures avec ≤ 30 % de nuages
    let best=null, run=null; cols.forEach((o,k)=>{ const ok=o.obs&&o.c!=null&&o.c<=30&&!(rainV(o.w)>=20);   /* pas de bonne fenêtre avec un risque de pluie de 20 % ou plus */ if(ok){ run=run||{a:k,b:k}; run.b=k; if(!best||run.b-run.a>best.b-best.a) best={...run}; } else run=null; });
    const ob=cols.filter(o=>o.obs&&o.c!=null), jets=cols.filter(o=>o.obs&&o.j!=null).map(o=>o.j), jm=jets.length?jets.reduce((p,q)=>p+q,0)/jets.length:null;
    let syn='';
    if(ow&&ob.length){ if(best){ const a=Math.max(cols[best.a].q,ow[0]), b=Math.min(cols[best.b].q+3600000,ow[1]); syn=`<b style="color:#4fd18b">☀ ${t('Meilleure fenêtre : {0} – {1}',fTime(a),fTime(b)+uR(a,b,' – '))}</b>`; }
      else { const mn=Math.min(...ob.map(o=>o.c)); const [v,c]=wxVerdict({c:mn}); syn=mn<=30?`<b style="color:#7fbfff">☂ ${t('risque de pluie ≥ 20 % aux heures dégagées')}</b>`:`<b style="color:${c}">☁ ${t('nuages au moins {0} % toute la nuit',f0(mn))}</b>`; }
      { const r=rhHTML(wxRH(cols.filter(o=>o.obs&&o.w).map(o=>o.w))); if(r) syn+=' · '+r; }
      if(jm!=null) syn+=` · <span style="color:${jetCol(jm)}">${t('jet-stream {0} m/s',f0(jm))}</span>`; }
    h=h.replace('%%SYN%%',syn?` <span class="tonSyn">· ${syn}</span>`:''); // synthèse sur la ligne du titre (gain d’une ligne)
    if(cols.some(o=>o.c!=null||o.j!=null)) h+=`<div class="tonCvW"><canvas id="tonCv" class="tonCv"></canvas><div class="tonCur" id="tonCur"></div></div><div class="small tonTip" id="tonTip"></div>`;
    else { cols=[]; h+=`<div class="small tonNoWx">☁ ${t('Pas de prévision météo pour cette date')}</div>`; }
  }
  /* les événements de la nuit ne sont plus listés ici : ils sont dans « … cette nuit » */
  el.innerHTML=h.replace('%%SYN%%','');
  try{ if(window.jnRefresh) window.jnRefresh(); }catch(_){}
  const cv=document.getElementById('tonCv'); if(cv&&cols.length) drawTonCv(cv,cols,ow,dirOK);
}
function tonTipTxt(o,dirOK){ if(!o) return '';
  return `<b>${fTU(o.q)}</b> · ☁ ${t('hauts')} ${f0(o.ch)} % · ${t('moyens')} ${f0(o.cm)} % · ${t('bas')} ${f0(o.cl)} % · ${t('pluie {0}',rainTxt(o.w))} · ${t('humidité {0}',humTxt(o.hu))} · ${t('t° {0}',tempTxt(o.w))} · ${fogLev(o.w)>0?'🌫 '+fogTxt(o.w)+' · ':''}${t('vent {0}',windTxt(o.w))} · ${t('jet {0} m/s',f0(o.j))} · `+
    (o.up?`${t('Jupiter à {0}',nf(o.alt,0)+'°')} ${t('azimut {0}°',nf(o.az,0))}${o.dir?'':' ('+t('à la verticale')+')'}`:t('Jupiter couché')); }
function drawTonCv(cv,cols,ow,dirOK){
  const mob=document.body.classList.contains('mobile'), big=!mob /* sur ordinateur, pour les trois planètes : lignes 50 % plus hautes */, rh=mob?6:big?10.5:7, gap=big?3:2, top=big?16:12, jetH=big?19.5:13, pl=mob?44:big?84:66;
  const AU=FOGON(), NR=AU?6:5; const H=top+3*(rh+gap)+NR*(jetH+gap)+2; const {x,w}=fitCanvas(cv,H); const n=cols.length, cw=(w-pl)/n;
  x.clearRect(0,0,w,H); x.font=(mob?'8.5':big?'11.5':'9.5')+'px system-ui'; x.textBaseline='middle';
  // heures
  const stp=cw<22?(cw<12?3:2):1; x.textAlign='center'; x.fillStyle='#9aa7c7';
  cols.forEach((o,k)=>{ if(k%stp) return; x.fillText(fTime(o.q).replace(/[:h]00$/,'h').replace(/^0(\d)/,'$1'),pl+(k+0.5)*cw,top/2); });
  // couches nuageuses
  x.textAlign='right';
  ['hauts','moyens','bas'].forEach((lb,L)=>{ const y=top+L*(rh+gap); x.fillStyle='#9aa7c7'; x.fillText('☁ '+t(lb),pl-4,y+rh/2);
    cols.forEach((o,k)=>{ const v=o[LAYK[L]]; x.fillStyle=v==null?'#1b2340':`rgba(215,222,236,${(0.06+0.88*v/100).toFixed(2)})`; x.fillRect(pl+k*cw+0.5,y,cw-1,rh); }); });
  // jet-stream en m/s
  const yj=top+3*(rh+gap)+jetH/2+(NR-1)*(jetH+gap), js=cw<14?2:1; x.fillStyle='#9aa7c7'; x.fillText(t('jet m/s'),pl-4,yj); x.textAlign='center';
  cols.forEach((o,k)=>{ x.fillStyle=o.j==null?'#1b2340':jetCol(o.j); x.fillRect(pl+k*cw+0.5,yj-jetH/2+1,cw-1,jetH-2);
    if(o.j!=null&&!(k%js)){ x.fillStyle='#0b1020'; x.fillText(String(Math.round(o.j)),pl+(k+0.5)*cw,yj+0.5); } });
  // pluie (% ou mm/h) et humidité relative (%)
  const yp=top+3*(rh+gap)+jetH/2, yh=yp+jetH+gap, yt=yh+jetH+gap, yf=yt+jetH+gap, yv=(AU?yf:yt)+jetH+gap; x.textAlign='right'; x.fillStyle='#9aa7c7'; x.fillText(t('pluie'),pl-4,yp); x.fillText(t('humidité %'),pl-4,yh); x.textAlign='center';
  cols.forEach((o,k)=>{ const X0=pl+k*cw+0.5, cx=pl+(k+0.5)*cw;
    x.fillStyle=rainCol(o.w); x.fillRect(X0,yp-jetH/2+1,cw-1,jetH-2);
    const rv=rainCell(o.w); if(rv!=null&&!(k%js)){ x.fillStyle=rainV(o.w)>60?'#0b1020':'#ffffff'; x.fillText(String(rv),cx,yp+0.5); }
    x.fillStyle=humCol(o.hu); x.fillRect(X0,yh-jetH/2+1,cw-1,jetH-2);
    if(o.hu!=null&&!(k%js)){ x.fillStyle=o.hu>=85?'#0b1020':'#e8f4f2'; x.fillText(String(Math.round(o.hu)),cx,yh+0.5); }
    x.fillStyle=tempCol(o.w); x.fillRect(X0,yt-jetH/2+1,cw-1,jetH-2);
    if(o.w&&o.w.te!=null&&!(k%js)){ x.fillStyle=dewLev(o.w)>0?'#0b1020':'#e8f4f2'; x.fillText(dg(o.w.te),cx,yt+0.5); }
    if(AU){ x.fillStyle=fogCol(o.w); x.fillRect(X0,yf-jetH/2+1,cw-1,jetH-2); if(fogLev(o.w)>0&&!(k%js)){ x.fillStyle='#0b1020'; x.fillText('≋',cx,yf+0.5); } }
    x.fillStyle=windCol(o.w); x.fillRect(X0,yv-jetH/2+1,cw-1,jetH-2);
    if(o.w&&o.w.g!=null&&!(k%js)){ x.fillStyle='#0b1020'; x.fillText(String(Math.round(o.w.g)),cx,yv+0.5); } });
  x.textAlign='right'; x.fillStyle='#9aa7c7'; x.fillText(mob?t('rafales'):t('rafales km/h'),pl-4,yv); x.fillText(mob?t('t° / buée'):t('t° °C / buée'),pl-4,yt); if(AU) x.fillText(t('brouillard'),pl-4,yf); x.textAlign='center';
  // fenêtre d'observation de Jupiter soulignée (les teintes restent les mêmes sur toute la nuit)
  { const t0=cols[0].q, sw=wxSwitchAt(t0,t0+n*3600000); if(sw){ const xs=pl+(sw-t0)/3600000*cw; x.fillStyle='rgba(255,255,255,.55)'; x.fillRect(Math.round(xs)-0.5,yp-jetH/2-1,1,jetH+2); } }   /* repère : modèle fin (mm) → risque ECMWF (%) */
  if(ow){ const t0=cols[0].q, X=q=>pl+(q-t0)/3600000*cw; x.fillStyle='#ffd27a'; x.fillRect(Math.max(pl,X(ow[0])),top-2,Math.max(2,Math.min(w,X(ow[1]))-Math.max(pl,X(ow[0]))),1.5); }
  const tip=document.getElementById('tonTip'), def=(dirOK?t('☁ nuages dans la direction de Jupiter'):t('☁ nuages à la verticale du site'))+(mob?'':' · '+t('couverture : hauts > 6 km, moyens 2–6 km, bas < 2 km ; jet-stream < 20 m/s favorable, > 35 m/s défavorable')+' · '+t('pluie : même échelle partout ; mm du modèle fin à court terme (0,1 mm ≈ 50 %, ≥ 0,5 mm = 100 %), puis risque en % (ECMWF) après le trait blanc')+' · '+t('humidité : jaune ≥ 85 %, rouge ≥ 95 %')+' · '+t('t° °C / buée : chiffre = température ; jaune si l’écart au point de rosée est < 3 °C, rouge < 2 °C')+(FOGON()?' · '+t('brouillard : blanc = visibilité < 500 m, gris = < 1,5 km (ICON-D2, ≈ 2 jours), gris foncé = conditions favorables (indice, au-delà) ; brouillard bas : souvent ciel clair au-dessus et bon seeing, mais gare à la buée'):'')+' · '+t('vent estimé à hauteur du télescope (≈ 2 m) : vert < 8 km/h et rafales ≤ 15 km/h, rouge > 18 km/h ou rafales > 25 km/h')+' · '+wxName(WXMOD));
  tip.innerHTML=def;
  const pick=ev=>{ const r=cv.getBoundingClientRect(), k=Math.floor((ev.clientX-r.left-pl)/cw); return k>=0&&k<n?cols[k]:null; };
  cv.onpointermove=ev=>{ const o=pick(ev); tip.innerHTML=o?tonTipTxt(o,dirOK):def; };
  cv.onpointerleave=()=>{ tip.innerHTML=def; };
  cv.onclick=null;
  cv._geo={ta:cols[0].q,tb:cols[0].q+n*3600000,pl,pr:0,w,H};   /* abscisse : une colonne par heure */
  pevTScrub(cv,{pl:()=>tonPl()});
  try{ const c=PEV_SCR[tonPl()]; if(c){ const st=c.st(), sl=document.getElementById(c.P+'Sl'); if(st&&st.w&&sl) tonCurUpd(tonPl(),st.w[0]+(st.w[1]-st.w[0])*(+sl.value)/1000); } }catch(_){}
}
/* barre de l’heure de l’animation (« … cette nuit ») dans « Conditions cette nuit » : couche posée sur le graphique, sans le redessiner */
function tonCurUpd(pl,ts){ if(pl!==tonPl()) return; const cv=document.getElementById('tonCv'), b=document.getElementById('tonCur'); if(!cv||!b||!cv._geo) return; const g=cv._geo;
  if(!(ts>=g.ta&&ts<=g.tb)){ b.style.display='none'; return; } const X=g.pl+(ts-g.ta)/(g.tb-g.ta)*(g.w-g.pl);
  b.style.display='block'; b.style.left=(cv.offsetLeft+X-1)+'px'; b.style.top=cv.offsetTop+'px'; b.style.height=cv.offsetHeight+'px'; }
window.addEventListener('resize',()=>{ clearTimeout(window._tonR); window._tonR=setTimeout(()=>renderTonight(),200); });
// lignes compactes du site et des filtres (vue smartphone)
const CHEV='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 6l4.5 4.5L12.5 6"/></svg>';
function updMini(){
  const sm=document.getElementById('siteMini'), fm=document.getElementById('fltMini'); if(!sm||!fm) return;
  const sp=document.getElementById('sitePanel'), fp=document.getElementById('fltPanel');
  const jm=document.getElementById('jmin'), tmo=document.getElementById('tmode');
  { const open=sp.classList.contains('open'), obsOk=document.getElementById('obsLine').style.display!=='none';
    sm.setAttribute('aria-expanded',open?'true':'false'); sm.title=open?t('Masquer les paramètres'):t('Afficher les paramètres');
    sm.innerHTML= open ? `<span class="spT">${t('Paramètres d’observation')}<small>— ${t('lieu · Jupiter observable · heures')}</small></span><span class="chev" aria-hidden="true">${CHEV}</span>`
      : `<span class="spT">${t('Paramètres d’observation')}</span><span class="miniSep spT">│</span><span class="miniTxt"><span>📍 <b>${escH(SITE.name)}</b>${SITE.cc?', '+escH(ccName(SITE.cc)):''} <span class="small">${fmtCoord(SITE.lat,SITE.lon)}</span></span><span class="dot">·</span><span>${escH(t('Jupiter observable : ≥ {0}°',jm.value))}, ${escH(SUNMAX===0?t('Soleil couché'):t('Soleil < {0}°',String(SUNMAX).replace('-','−')))}</span><span class="dot">·</span><span>🕒 ${escH(tmo.options[tmo.selectedIndex].text)}</span>${obsOk?`<span class="dot">·</span><a href="#" class="miniObs">🌍 ${t('Carte des sites d’observation')}</a>`:''}</span><span class="chev" aria-hidden="true">${CHEV}</span>`;
    const mo=sm.querySelector('.miniObs'); if(mo) mo.onclick=ev=>{ ev.preventDefault(); ev.stopPropagation(); obsOpenMap(ev); }; }
  const vis=document.getElementById('fVis'), vt=vis.options[vis.selectedIndex]?vis.options[vis.selectedIndex].text:'';
  fm.innerHTML=`<span>⚙ <b>${t('Filtres')}</b> <span class="small">· ${escH(vt)}${F.future&&futOn()?' · '+t('À venir seulement'):''}</span></span><button class="btn">${fp.classList.contains('open')?t('Fermer'):t('Modifier')}</button>`;
}
{ const sm=document.getElementById('siteMini'), tg=()=>{ document.getElementById('sitePanel').classList.toggle('open'); updMini(); };
  sm.onclick=tg; sm.onkeydown=ev=>{ if(ev.key==='Enter'||ev.key===' '){ ev.preventDefault(); tg(); } };
  // déplié à la première visite (aucun site mémorisé), replié ensuite
  try{ if(!localStorage.getItem('phemuSite')) document.getElementById('sitePanel').classList.add('open'); }catch(_){} }
document.getElementById('fltMini').onclick=()=>{ document.getElementById('fltPanel').classList.toggle('open'); updMini(); };
/* liens externes (satellite, AROME, vent en altitude, seeing) : affichés même quand les prévisions ne sont pas disponibles */
function wxLinks(){
  const aromeBE=inB(SITE.lat,SITE.lon,49.4,51.6,2.5,6.5), aromeFR=inB(SITE.lat,SITE.lon,41,55.5,-6,16);
  return `<div class="small wxlinks">🛰 <a href="https://zoom.earth/maps/satellite/#view=${SITE.lat.toFixed(2)},${SITE.lon.toFixed(2)},7z" target="_blank" rel="noopener">${t('Image satellite (Zoom Earth)')} ↗</a>`+
    (aromeFR?` · <a href="https://www.meteociel.fr/modeles/arome.php?mode=138${aromeBE?'&map=5':''}" target="_blank" rel="noopener">${t('Carte AROME des couches nuageuses (Meteociel)')} ↗</a>`:'')+
    ` · <a href="https://www.ventusky.com/?p=${SITE.lat.toFixed(2)};${SITE.lon.toFixed(2)};7&l=wind-200hpa" target="_blank" rel="noopener">${t('Vent à 12 000 m (Ventusky)')} ↗</a>`+
    ` · <a href="${inB(SITE.lat,SITE.lon,34,72,-25,45)?'https://www.skippysky.com.au/Europe/':inB(SITE.lat,SITE.lon,-45,-10,110,155)?'https://www.skippysky.com.au/Australia/':'https://www.skippysky.com.au/'}" target="_blank" rel="noopener" title="${t('Choisir « seeing » dans la rangée des cartes')}">${t('Seeing (SkippySky)')} ↗</a>`+`</div>`;
}
function renderWx(loading){
  renderTonight(loading); updMini();
  const el=document.getElementById('wxBody'); if(!el) return;
  const opts=Object.keys(WXMODELS).map(k=>`<option value="${k}">${wxName(k)}</option>`).join('');
  const ctl=`<div class="wxctl"><label class="nowrap">${t('Modèle')} <select id="wxMod">${opts}</select></label> <label class="nowrap">${t('Comparer avec')} <select id="wxCmp"><option value="">${t('aucun')}</option>${opts}</select></label></div>`;
  const CE=wxCmpEff(), cmp=!!CE;
  if(!wxValid()){ el.innerHTML=ctl+wxLinks()+`<div class="small">${loading?t('Chargement des prévisions…'):WXERR||t('Prévisions indisponibles (pas de connexion ?)')}</div>`; wxBind(); return; }
  const h=WXM[WXMOD].h, end=h[h.length-1][0]; let A=nightStartOf(Date.now()); const cards=[];
  const FILL=WXM[WXMOD].fill||0;
  for(let n=0;n<14&&A+DAY/2<end;n++,A+=DAY){   /* 14 nuits ; au-delà de 5 jours, la carte est marquée « tendance » */
    const ow=obsWin({tm:A+DAY/2}), d1=A+3600000, d2=A+DAY-3600000;
    let body;
    if(!ow) body=`<div class="small">${t('Jupiter non observable')}</div>`;
    else { const s=wxSummary(ow[0],ow[1]); const [v,c]=wxVerdict(s);
      body=`<div class="small">${t('Jupiter observable')} ${fRg(ow[0],ow[1],'–')}</div>`+wxStrips(ow,WXMOD,true);
      if(!s) body+=`<div class="small">${t('pas de prévision à cette date')}</div>`;
      else body+=`<div><b style="color:${c}">☁ ${f0(s.c)} %</b> <span class="small">${v}</span></div>
`+(rhHTML(s.rh)?`<div class="small">${rhHTML(s.rh)}</div>`:'')+`
        <div style="color:${jetCol(s.j)}">${t('jet {0} m/s',f0(s.j))} <span class="small">· ${jetTxt(s.j)}</span></div>`;
      const filled=FILL&&ow[0]>FILL; if(filled) body+=`<div class="small wxfill">${t('prévision ECMWF (au-delà de l’échéance du modèle régional)')}</div>`;
      if(cmp&&!(filled&&CE==='ecmwf')){ const s2=wxSummary(ow[0],ow[1],CE); body+=`<div class="small wxcmp">${wxName(CE)}</div>`+(wxValid(CE)?wxStrips(ow,CE,false):'')+
        `<div class="small">${s2?`☁ ${f0(s2.c)} % · ${t('jet {0} m/s',f0(s2.j))}`:t('pas de prévision à cette date')}</div>`+(s&&s2?`<div class="small">${wxAgree(s,s2)}</div>`:''); } }
    const far=n>=10?2:n>=5?1:0, farTxt=far?`<div class="small wxfar${far}">⚠ ${far===2?t('très incertain (> 10 jours)'):t('tendance (> 5 jours)')}</div>`:'';
    /* calendrier unique : phénomènes de la nuit (Jupiter) pendant la fenêtre d'observation, sous la météo */
    let evTxt=''; try{ if(!(typeof MARS!=='undefined'&&MARS)&&typeof jnEVs==='function'){ const ow2=obsWin({tm:A+DAY/2}), tk=q=>q.k==='GTR'?q.tm:q.t1;
      const L=ow2?jnEVs(A).filter(q=>q.k!=='NIGHT'&&!(q.k==='JO'&&q._je)&&!q._part&&tk(q)>=ow2[0]&&tk(q)<=ow2[1]).sort((p,q)=>tk(p)-tk(q)):[];
      evTxt=`<div class="small wxev">🔭 `+(L.length?`<b>${t('{0} phénomène(s) observable(s)',L.length)}</b>`+L.slice(0,3).map(q=>`<br>${fTime(tk(q))} ${jnEvName(q)}`).join('')+(L.length>3?'<br>…':''):`<span class="dim">${t('aucun phénomène observable')}</span>`)+`</div>`; } }catch(_){}
    cards.push(`<div class="wxcard${A===tonA()?' wxSel':''}${far?' far'+far:''}" data-night="${A}" title="${t('Afficher cette nuit')}"><div class="wxh">${fDay(d1)} → ${fDay(d2)}</div>${farTxt}${body}${evTxt}</div>`); }
  const age=Math.round((Date.now()-WXM[WXMOD].ft)/60000), p3=WXM[WXMOD].p300||(cmp&&WXM[CE]&&WXM[CE].p300);
  const links=wxLinks();
  el.innerHTML=ctl+links+wxLegend()+`<div class="wxgrid">${cards.join('')}</div><div class="small" style="margin-top:6px">${t('Prévisions Open-Meteo pour {0}, mises à jour il y a {1} min.',SITE.name,age)} ${WXERR?'· '+WXERR:''} <a href="#" id="wxRef">↻ ${t('Actualiser')}</a> ·${p3?' '+t('Pour un modèle sans niveau 250 hPa, le vent à 300 hPa est utilisé.'):''} ${t('Au-delà de 5 jours, la fiabilité baisse nettement ; au-delà de 10 jours, ce n’est plus qu’une tendance.')}</div>`;
  el.querySelectorAll('.wxcard').forEach(c=>{ c.onclick=()=>{ tonGo(+c.dataset.night); const tp=document.getElementById('tonPanel'); if(tp) tp.scrollIntoView({behavior:'smooth',block:'start'}); }; });
  document.getElementById('wxRef').onclick=ev=>{ ev.preventDefault(); wxLoad(true); };
  wxBind();
}
function wxBind(){ const a=document.getElementById('wxMod'), b=document.getElementById('wxCmp'); if(!a) return; a.value=WXMOD; b.value=WXCMP;
  const ch=()=>{ WXMOD=a.value; WXCMP=b.value; try{ localStorage.setItem('phemuWxOpt2',JSON.stringify({m:WXMOD,c:WXCMP})); }catch(_){} wxLoad(false); };
  a.onchange=ch; b.onchange=ch; }

/* ===== Aide à la mesure PHEMU ===== */
function phemuFact(e){
  if(e.k!=='OC'&&e.k!=='EC') return '';
  const m=Math.min(30,Math.max(10,e.dur/2))*60000, a=e.t1-m, b=e.t2+m;
  const ML=moonsLow(e.tm), tg=ML[e.b-1], ras=e.rj||jRadAs(e.tm);
  const inJE=s=>D.je.some(r=>{ if(r[0]!==s) return false; const [p,q]=jeInt(r); return p<=e.tm&&e.tm<=q; });
  const onD=s=>TRL.some(q=>!q.sh&&q.s===s&&q.t1<=e.tm&&e.tm<=q.t2);
  let best=null; for(let s=1;s<=4;s++){ if(s===e.a||s===e.b) continue; const o=ML[s-1]; if(o.x*o.x+(o.y*FLAT)**2<1.3||inJE(s)||onD(s)) continue;
    const d=Math.hypot(o.x-tg.x,o.y-tg.y)*ras; if(!best||d<best.d) best={s,d}; }
  const NB=NAMES[e.b], NA=NAMES[e.a], am=v=>v>=90?nf(v/60,1)+'′':nf(v,0)+'″';
  const side=best?(Math.sign(ML[best.s-1].x)===Math.sign(tg.x)?t('du même côté de Jupiter'):t('de l’autre côté de Jupiter')):'';
  const fov=best?Math.ceil((best.d+40)/30)/2:1;   /* champ utile (minutes d’arc) : cible ↔ référence + marge, arrondi à 0,5′ */
  const rT=Math.hypot(tg.x,tg.y*FLAT), near=rT<3;   /* distance de la cible au centre de Jupiter, en rayons */
  const L=[];
  L.push(`<b>${t('Enregistrer de {0} à {1}',fTime(a),fTime(b))}</b>${uRp(a,b,' – ')}, ${t('pour avoir un palier de référence avant et après le phénomène.')}`);
  L.push(`<b>${t('Cadrage')}</b> : `+(best?t('garder {0}, {1} et {2} dans le champ, soit environ {3} dans l’axe des satellites ; tourner la caméra pour aligner le grand côté du capteur sur cet axe.',NA,NB,NAMES[best.s],`<b>${nf(fov,1)}′</b>`):t('garder {0} et {1} dans le champ.',NA,NB))+' '+t('Jupiter peut saturer, jamais les satellites.'));
  L.push(best?`<b>${t('Satellite de référence : {0}',NAMES[best.s])}</b>, ${t('à {0} de {1}, {2}.',am(best.d),NB,side)} ${t('Il corrige les variations de transparence : diviser le flux de {0} + {1} par celui de {2}.',NA,NB,NAMES[best.s])}`:`<b>${t('Satellite de référence')}</b> : ${t('aucun autre satellite bien placé : mesurer sans référence ou avec un satellite plus éloigné.')}`);
  L.push(`<b>${t('Filtre')}</b> : `+(near?t('filtre méthane 889 nm conseillé : {0} est à {1} rayons du centre de Jupiter et le filtre atténue fortement sa lumière.',NB,nf(rT,1)):t('filtre méthane 889 nm facultatif : {0} est à {1} rayons du centre de Jupiter.',NB,nf(rT,1))));
  L.push(`<b>${t('Réglages')}</b> : ${t('poses courtes (0,1 à 1 s) ou vidéo ; gain, pose et offset fixés pendant tout l’enregistrement, aucun réglage automatique ; fichiers SER ou FITS non compressés.')}`);
  L.push(`<b>${t('Horodatage')}</b> : ${t('synchroniser l’horloge de l’ordinateur sur le temps universel (NTP ou GPS) à 0,1 s près.')}`+(e.k==='EC'?' '+t('Pour une éclipse, les heures de début et de fin comptent plus que la photométrie fine.'):''));
  L.push(`<b>${t('Mesure')}</b> : ${t('photométrie d’ouverture, avec le fond de ciel pris tout près de chaque satellite pour retirer le halo de Jupiter (par exemple avec PyMovie).')}`);
  L.push(`<a href="https://www.imcce.fr/recherche/campagnes-observations/phemus/phemu" target="_blank" rel="noopener">${t('Campagne PHEMU de l’IMCCE')} ↗</a> — ${t('identifiant d’observateur et envoi des mesures : {0}','<a href="mailto:phemu@imcce.fr">phemu@imcce.fr</a>')}`);
  L.push(`<a href="https://gemini.obspm.fr/wp-content/uploads/2026/07/20260625_Arlot_PHEMU_Ver6-reduced.pdf" target="_blank" rel="noopener">${t('Guide de la campagne 2026-2027 (J.-E. Arlot et al., 2026, en anglais)')} ↗</a>`);
  return fact(t('Mesure photométrique (caméra CMOS, campagne PHEMU)'),`<span class="small" style="font-weight:400;line-height:1.5">• ${L.map(x=>LANG==='fr'?x.replace(/\b(de|à) (?=[AEIOUÉ])/g,(m,w)=>w==='de'?'d’':m):x).join('<br>• ')}</span>`).replace('class="fact"','class="fact wide"'); }   /* élision : « d’Europe », « d’Io » ; case large */

/* ===== Agenda groupé ===== */
function icsEvent(e){ const desc=(e.k==='DT'?e.objs.map(o=>dtObjTxt(o)+' '+fTime(dT1(o))+'-'+fTime(dT2(o))).join(' / '):e.df!==undefined?`${t('Chute d’éclat')} ${e.df} %, ${t('impact')} ${e.imp}`:title(e))+` — ${SITE.name} : ${e.v.t}, `+t('Jupiter {0}° · Soleil {1}°',e.jup[1],e.sun[1]);
  const fold=s=>{ const o=[]; while(s.length>73){ o.push(s.slice(0,73)); s=' '+s.slice(73); } o.push(s); return o.join('\r\n'); };
  const esc2=s=>String(s).replace(/\\/g,'\\\\').replace(/;/g,'\;').replace(/,/g,'\\,').replace(/\n/g,'\\n');
  return ['BEGIN:VEVENT','UID:phemu-'+e.id+'-'+e.t1+'@jupiter','DTSTAMP:'+icsT(Date.now()),'DTSTART:'+icsT(e.t1-5*60000),'DTEND:'+icsT(e.t2+5*60000),fold('SUMMARY:'+esc2(title(e))),fold('DESCRIPTION:'+esc2(desc)),'END:VEVENT'].join('\r\n'); }
document.getElementById('icsAllBtn').onclick=()=>{ const L=shown.filter(e=>e.t2>Date.now()-DAY); if(!L.length){ alert(t('Aucun phénomène à venir dans la liste filtrée.')); return; }
  const s=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//PHEMU 2026-2027//FR','X-WR-CALNAME:'+t('Jupiter 2026-2027 — {0}',SITE.name),...L.map(icsEvent),'END:VCALENDAR'].join('\r\n');
  dlBlob(s,planetSlug()+'_2026-2027_'+siteSlug()+'.ics','text/calendar'); };


/* cadre « Météo et seeing des prochaines nuits » : replié par défaut, l'état ouvert / fermé est retenu par navigateur */
try{ const d=document.getElementById('wxDet'); if(d){ if(localStorage.getItem('phemuWxDet')==='1') d.open=true; d.addEventListener('toggle',()=>{ try{ localStorage.setItem('phemuWxDet',d.open?'1':'0'); }catch(_){} }); } }catch(_){}
