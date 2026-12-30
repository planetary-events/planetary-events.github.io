
/* ===================== Planetary Events — couche Mars (proposition) ===================== */
const MD=MARS?pevJ('mdata'):null;
const MRM=3396.19, MROT=350.892;
const MI=MARS?(pevJ('mi18n')||{}):{};
function M_(s,...a){ let r=(LANG!=='fr'&&MI[LANG]&&MI[LANG][s]!=null)?MI[LANG][s]:s; return a.length?r.replace(/\{(\d)\}/g,(m,i)=>a[+i]):r; }
const OW=v=>M_('{0}° O',v);
let MMAG=false; // la vue réaliste s’affiche toujours par défaut
function mMagLabel(){ return MMAG?tglHTML(M_('Carte réaliste'),M_('Carte magnétique')):tglHTML(M_('Carte magnétique'),M_('Carte réaliste')); }
function mMagToggle(){ MMAG=!MMAG; document.querySelectorAll('.magBtn').forEach(b=>{ b.innerHTML=mMagLabel(); }); if(cur&&dl.style.display==='block') drawDetail(); if(window.mnRedraw) window.mnRedraw(); }
if(MARS){
  D.events=[]; D.tr=[]; D.je=[];
  D.eph={t0:MD.e.t0,step:MD.e.step,jra:MD.e.ra,jdec:MD.e.dec,sra:MD.e.sra,sdec:MD.e.sdec};
  D.meta.T0=Date.UTC(2026,9,1,12); D.meta.NDAYS=272;
  MD.e.dSC=MD.e.SSL.map((v,i)=>((v-MD.e.CM[i])%360+360)%360);
}
/* hors de la saison : tables longues (1 point par jour) */
const mOut=ts=>{ const E=MD.e; return !!LTAB&&(ts<E.t0||ts>E.t0+E.step*(E.n-1)); };
function mIL(key,ts,ang){ if(key==='q') return mIL('D',ts)*(1-mIL('k',ts)); if(key==='i') return Math.acos(Math.max(-1,Math.min(1,2*mIL('k',ts)-1)))/RD;
  if(key==='LT') return (12+((mIL('dSC',ts,1)+540)%360-180)/15)%24;
  if(key==='Ls'){ const dt=ts/86400000+2440587.5+69.184/86400-2451545.0, M=(19.3871+0.52402073*dt)*RD, a=270.3871+0.524038496*dt;
    const nu=(10.691+3e-7*dt)*Math.sin(M)+0.623*Math.sin(2*M)+0.050*Math.sin(3*M)+0.005*Math.sin(4*M)+0.0005*Math.sin(5*M); return ((a+nu)%360+360)%360; }
  const LK={ra:'mra',dec:'mdec',sra:'sra',sdec:'sdec'}, v=ltI(LK[key]||'m_'+key,ts); return ang?((v%360)+360)%360:v; }
function mI(key,ts,ang){ if(mOut(ts)) return mIL(key,ts,ang); const E=MD.e, k=(ts-E.t0)/E.step, i=Math.max(0,Math.min(E.n-2,Math.floor(k))), u=Math.max(0,Math.min(1,k-i)); let a=E[key][i], b=E[key][i+1];
  if(ang){ if(b-a>180) b-=360; if(a-b>180) b+=360; return ((a+(b-a)*u)%360+360)%360; } return a+(b-a)*u; }
function mCM(ts){ if(mOut(ts)){ const L=LTAB, x=(ts-L.t0)/L.step, i=Math.max(0,Math.min(L.n-2,Math.floor(x))), u=x-i, a=L.m_CM[i], b=L.m_CM[i+1], rot=MROT*L.step/DAY;
    let d=((b-a)-rot)%360; if(d>180) d-=360; if(d<-180) d+=360; return (((a+(rot+d)*u)%360)+360)%360; }
  const E=MD.e, k=(ts-E.t0)/E.step, i=Math.max(0,Math.min(E.n-2,Math.floor(k))), u=k-i; const a=E.CM[i], b=E.CM[i+1], rot=MROT*E.step/DAY;
  let d=((b-a)-rot)%360; if(d>180) d-=360; if(d<-180) d+=360; return ((a+(rot+d)*u)%360+360)%360; }
function mGeo(ts){ const CM=mCM(ts); return {D:mI('D',ts),k:mI('k',ts),q:mI('q',ts),i:mI('i',ts),P:mI('P',ts,1),De:mI('De',ts),Ds:mI('Ds',ts),CM,SSL:(CM+mI('dSC',ts,1))%360,chi:mI('chi',ts,1),mag:mI('mag',ts),Ls:mI('Ls',ts,1),LT:mI('LT',ts),dist:mI('dist',ts)}; }
const mvec=(lat,lonW)=>[Math.cos(lat*RD)*Math.cos(-lonW*RD),Math.cos(lat*RD)*Math.sin(-lonW*RD),Math.sin(lat*RD)];
const mdot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const MCRUST={lon:[120,240],lat:[-85,-30]};
// zone à aurores : fractions de sa surface (pondérées par cos φ) visible depuis la Terre, et visible ET dans la nuit martienne
const MAGZ=MARS?JSON.parse(document.getElementById('magz').textContent):null;
const mBits=b=>{ const s=atob(b), u=new Uint8Array(s.length); for(let i=0;i<s.length;i++) u[i]=s.charCodeAt(i); return u; };
const MAGS=MARS?mBits(MAGZ.s):null, MAGM=MARS?mBits(MAGZ.m):null;
const magAt=(la,loW)=>{ const r=Math.min(179,Math.max(0,Math.floor(90-la))), c=Math.floor(((360-loW)%360+360)%360)%360, i=r*360+c, bit=1<<(7-(i&7)); return (MAGM[i>>3]&bit)?2:(MAGS[i>>3]&bit)?1:0; };
const CRN_TH=0.003, CRU_TH=0.4, MCELL=12.5*Math.PI*Math.PI/32400; /* zone côté nuit : au moins 0,3 % de la surface apparente du disque */ let MCG_=null; const MCGf=()=>MCG_||(MCG_=(()=>{ const P=[]; let W=0; for(const [la,lo,w] of MAGZ.c){ P.push([mvec(la,lo),w]); W+=w; } return {P,W}; })());
// vis : part de la zone sur le disque visible ; night : part à la fois visible et dans la nuit ; np : surface apparente (projetée) de cette partie nocturne, en fraction du disque
function mCrust(g){ const e=mvec(g.De,g.CM), s=mvec(g.Ds,g.SSL); let vis=0,night=0,np=0;
  const G=MCGf(); for(const [p,w] of G.P){ const mu=mdot(p,e); if(mu>0){ vis+=w; if(mdot(p,s)<0){ night+=w; np+=w*mu; } } }
  return {vis:vis/G.W,night:night/G.W,np:np*MCELL/Math.PI}; }
/* même calcul que mCrust(mGeo(ts)), réduit au nécessaire (4 grandeurs au lieu de 14, grille en tableau plat) : balayage d'une saison ≈ 3 × plus rapide */
let MCGA=null;
function mCrustT(ts){ if(!MCGA){ const G=MCGf(), n=G.P.length, A=new Float64Array(4*n); G.P.forEach(([p,w],i)=>{ A[4*i]=p[0]; A[4*i+1]=p[1]; A[4*i+2]=p[2]; A[4*i+3]=w; }); MCGA={A,n,W:G.W}; }
  const CM=mCM(ts), e=mvec(mI('De',ts),CM), s=mvec(mI('Ds',ts),(CM+mI('dSC',ts,1))%360), A=MCGA.A, e0=e[0],e1=e[1],e2=e[2], s0=s[0],s1=s[1],s2=s[2]; let vis=0,night=0,np=0;
  for(let i=0,n=MCGA.n*4;i<n;i+=4){ const mu=A[i]*e0+A[i+1]*e1+A[i+2]*e2; if(mu>0){ const w=A[i+3]; vis+=w; if(A[i]*s0+A[i+1]*s1+A[i+2]*s2<0){ night+=w; np+=w*mu; } } }
  return {vis:vis/MCGA.W,night:night/MCGA.W,np:np*MCELL/Math.PI}; }
const crOn=c=>({night:c.np>=CRN_TH,face:c.vis>=CRU_TH});
const MF={SYR:{n:'Syrtis Major',lon:290,lat:8,c:'#62c48e',l:'#a8e8c4'},OLY:{n:'Olympus Mons',lon:134,lat:18,c:'#e07a5f',l:'#ffb39c'},VAL:{n:'Valles Marineris',lon:60,lat:-12,c:'#e8c39e',l:'#f5dcc0'},
  ELY:{n:'Elysium',lon:213,lat:25,c:'#5ad1ff',l:'#9fe6ff'},ACI:{n:'Mare Acidalium',lon:30,lat:45,c:'#9aa7c7',l:'#d0d8ee'},CRU:{n:M_('Zone à aurores face à la Terre'),lon:180,lat:-50,c:'#ff7ad9',l:'#ffc2ee'},
  CRN:{n:M_('Zone à aurores visible côté nuit'),c:'#9b6dff',l:'#d1bcff'},KEY:{n:M_('Dates clés'),c:'#ffd27a',l:'#ffe6a8'},ALR:{n:M_('Alertes aurores (COMEA)'),c:'linear-gradient(90deg,#d3e8d3,#eef2b8,#fbd08a,#ee8f83)',l:'#fbd08a'}};
const MFEAT=[['Syrtis Major',8,290],['Hellas',-42,290],['Olympus Mons',18,134],['Tharsis',0,112],['Valles Marineris',-12,60],['Solis Lacus',-26,85],['Mare Acidalium',45,30],['Sinus Meridiani',-3,0],['Elysium',25,213],['Utopia',47,248],['Mare Sirenum',-30,155],['Mare Cimmerium',-20,215],['Argyre',-50,43]];
function fcol(f,light){ if(MARS&&MF[f]) return light?MF[f].l:MF[f].c; return f==='BA'?(light?'#f5dcc0':'#e8c39e'):isObj(f)?objCol(f,light):(light?'#ffb39c':'#e07a5f'); }
function ftag(f){ if(MARS&&MF[f]) return f==='KEY'?'Mars':(f==='CRN'||f==='CRU')?M_('Aurores'):M_('Méridien central'); return f==='BA'?t('Ovale BA'):spotName(f); }
/* Fenêtre de visibilité d’une formation : son centre est à moins de 70° du centre du disque (un peu après le bord)
   et le Soleil y est à au moins 10° au-dessus de l’horizon martien (un peu avant le terminateur). Le bord ou le terminateur
   limite le début ou la fin selon la phase (avant ou après l’opposition). */
const MF_MU=Math.cos(70*Math.PI/180), MF_SUN=Math.sin(10*Math.PI/180);
function mFormOk(f,q){ const g=mGeo(q), p=mvec(MF[f].lat,MF[f].lon); return mdot(p,mvec(g.De,g.CM))>=MF_MU&&mdot(p,mvec(g.Ds,g.SSL))>=MF_SUN; }
function mFormWin(f,tr){ if(!mFormOk(f,tr)) return [tr,tr]; const st=20*60000, lim=9*3600000;
  const edge=dir=>{ let ok=tr, q=tr; while(Math.abs(q-tr)<lim){ const n=q+dir*st; if(!mFormOk(f,n)) break; ok=q=n; } let lo=ok, hi=ok+dir*st; for(let i=0;i<6;i++){ const m=(lo+hi)/2; if(mFormOk(f,m)) lo=m; else hi=m; } return lo; };
  return [edge(-1),edge(1)]; }
/* les passages des formations et les fenêtres des zones à aurores ne dépendent pas du lieu : calculés une fois par saison, puis repris */
const MB_CACHE=new Map();
function mBuild(){ const key=T0+','+NDAYS+','+((typeof CS!=='undefined'&&CS&&CS.lab)||''); EV.length=NBASE+NTR; const C=MB_CACHE.get(key);
  if(C){ for(const o of C) EV.push(Object.assign({},o,{id:EV.length})); return; }
  const n0=EV.length; mBuild0(); MB_CACHE.set(key,EV.slice(n0).map(e=>({k:e.k,f:e.f,t1:e.t1,t2:e.t2,tm:e.tm,dur:e.dur,src:e.src,name:e.name}))); }
function mBuild0(){ EV.length=NBASE+NTR; const a=T0, b=T0+NDAYS*DAY, hw=30/MROT*DAY;
  for(const f of ['SYR','OLY','VAL','ELY','ACI']){ const L=MF[f].lon; let t0=a;
    while(t0<b){ let tr=t0+(((L-mCM(t0))%360+360)%360)/MROT*DAY; for(let k=0;k<3;k++) tr+=(((L-mCM(tr)+540)%360)-180)/MROT*DAY;
      if(tr<b){ const [t1,t2]=mFormWin(f,tr); EV.push({id:EV.length,k:'GTR',f,t1,t2,tm:tr,dur:(t2-t1)/60000,src:'calc'}); } t0=tr+0.5*DAY; } }
  const win={CRN:[],CRU:[]}, on={CRN:null,CRU:null}, best={CRU:null};
  for(let q=a;q<=b;q+=5*60000){ const c=mCrustT(q), o=crOn(c);
    for(const [f,ok] of [['CRN',o.night],['CRU',o.face]]){ if(ok&&on[f]===null){ on[f]=q; best[f]=[q,c.vis]; } if(ok&&f==='CRU'&&c.vis>best.CRU[1]) best.CRU=[q,c.vis];
      if((!ok||q+5*60000>b)&&on[f]!==null){ const L=win[f]; if(L.length&&on[f]-L[L.length-1].t2<=30*60000){ L[L.length-1].t2=q; } else L.push({t1:on[f],t2:q,tm:f==='CRU'?best.CRU[0]:(on[f]+q)/2}); on[f]=null; } } }
  for(const f of ['CRN','CRU']) for(const w of win[f]) if(w.t2-w.t1>=20*60000) EV.push({id:EV.length,k:'GTR',f,t1:w.t1,t2:w.t2,tm:f==='CRN'?(w.t1+w.t2)/2:w.tm,dur:(w.t2-w.t1)/60000,src:'calc'});
  if(CS&&CS.lab){ for(const d of OPPL.mars){ const x=Date.parse(d+'T12:00:00Z'); if(x>=a&&x<b) EV.push({id:EV.length,k:'GTR',f:'KEY',t1:x,t2:x,tm:x,dur:0,src:'calc',name:M_('Opposition de Mars')}); } return; }   /* autre saison : opposition seulement */
  for(const e of MD.ev) EV.push({id:EV.length,k:'GTR',f:'KEY',t1:e.t,t2:e.t,tm:e.t,dur:0,src:'calc',name:M_(e.n,...(e.a||[]).map(v=>nf(v[0],v[1])))});
}
function mTitle(e){ if(e.f==='CRU') return M_('Zone à aurores face à la Terre ({0}–{1})',fTUp(e.t1),fTUp(e.t2)); if(e.f==='CRN') return M_('Zone à aurores visible du côté nuit de Mars ({0}–{1})',fTUp(e.t1),fTUp(e.t2)); if(e.f==='KEY') return e.name; return M_('{0} au méridien central ({1})',MF[e.f].n,fTUp(e.tm)); }
/* ===== Bulletin d'alerte aurores du COMEA (mars.comea.space), relayé par le serveur de la page et gardé en mémoire pour le mode hors réseau ===== */
let COMEA=null; const CMC={calm:'#d3e8d3',normal:'#eef2b8',active:'#fbd08a',high:'#ee8f83'};
const cmName=l=>({calm:M_('calme'),normal:M_('normal'),active:M_('actif'),high:M_('élevé')})[l];
const cmRange=l=>({calm:'< 370 km/s',normal:'370–450 km/s',active:'450–600 km/s',high:'≥ 600 km/s'})[l];
const cmDate=ts=>new Date(ts).toISOString().slice(0,10);
/* une nuit est désignée par la date (locale au site) de sa soirée : la nuit du 10 au 11 = bulletin du 10 */
function cmNightKey(ts){ const A=nightStartOf(ts); return cmDate(A+tzOff(A)*3600000); }
function cmNightTs(k){ const [y,m,d]=k.split('-').map(Number), q=Date.UTC(y,m-1,d,18); return nightStartOf(q-tzOff(q)*3600000); }
function cmDay(ts){ return COMEA&&COMEA.days?COMEA.days[cmNightKey(ts)]:null; }
function cmBadge(d,full){ if(!d) return ''; return `<span style="display:inline-block;padding:0 7px;border-radius:6px;background:${CMC[d.l]};color:#111;font-weight:700">${cmName(d.l)}${full?' ('+cmRange(d.l)+')':''}</span>`+(d.c?` <b style="background:#111;color:#fff;border-radius:4px;padding:0 5px">CME</b>`:''); }
function comeaLoad(){ try{ const c=JSON.parse(localStorage.getItem('pevComea')||'null'); if(c&&c.days){ COMEA=c; } }catch(_){}
  comeaRefresh(); comeaFetch(); setInterval(()=>{ if(!document.hidden) comeaFetch(); },15*60000); }
function comeaFetch(){ if(typeof OBS_API==='undefined'||!OBS_API) return; fetch(OBS_API.replace(/\/$/,'')+'/comea',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{ if(j&&j.ok&&j.days&&Object.keys(j.days).length){ COMEA=j; try{ localStorage.setItem('pevComea',JSON.stringify(j)); }catch(_){} comeaRefresh(); } }).catch(()=>{}); }
function comeaRefresh(){ try{ if(window.mnAlertUpd) window.mnAlertUpd(); }catch(_){} try{ bullRender(); }catch(_){} try{ geom=null; drawChart(); }catch(_){} try{ if(cur&&dl.style.display==='block') drawDetail(); }catch(_){} }
/* bande des niveaux d'alerte en haut de la carte de la saison (puce « Alertes aurores ») */
function drawAlertBand(x,g){ if(!MARS||!COMEA||!F.types.has('ALR')) return; const h=Math.max(5,Math.min(9,g.ph*0.02));
  for(const [k,d] of Object.entries(COMEA.days)){ const ts=cmNightTs(k)+DAY/2, [di]=xy(ts); if(di<g.xoff||di>=g.xoff+g.nd) continue; const X=PAD.l+(di-g.xoff)*g.pxd;
    x.fillStyle=CMC[d.l]; x.fillRect(X+0.5,PAD.t+1,Math.max(1,g.pxd-1),h); if(d.p){ x.fillStyle='rgba(11,16,32,.35)'; for(let q=0;q<g.pxd;q+=4) x.fillRect(X+q,PAD.t+1,1.2,h); }
    if(d.c){ x.fillStyle='#111'; x.fillRect(X+0.5,PAD.t+1+h,Math.max(1,g.pxd-1),3); } } }
/* bulletin redessiné : calendrier + carte du vent solaire (spirale) */
let bullSel=null;
/* petit globe de Mars (texture du grand globe, vue sur Valles Marineris et Tharsis) pour les boutons du bulletin */
let MICON=null;
function mIconURL(){ if(MICON||!TEX.m) return MICON; const T=TEX.m, n=48, c=document.createElement('canvas'); c.width=c.height=n; const x=c.getContext('2d'), im=x.createImageData(n,n);
  for(let py=0;py<n;py++) for(let px=0;px<n;px++){ const u=(px+.5)/n*2-1, v=(py+.5)/n*2-1, r2=u*u+v*v; if(r2>1) continue; const z=Math.sqrt(1-r2), la=Math.asin(-v)/RD, lo=(110+Math.atan2(-u,z)/RD+720)%360;
    const tu=Math.floor(((180-lo+720)%360)/360*T.w)%T.w, tv=Math.min(T.h-1,Math.floor((90-la)/180*T.h)), o=(tv*T.w+tu)*4, k=(py*n+px)*4, sh=(0.62+0.5*Math.pow(z,0.6))*1.25, a=Math.min(1,(1-Math.sqrt(r2))*n*0.6);
    im.data[k]=Math.min(255,T.d[o]*sh*1.08); im.data[k+1]=Math.min(255,T.d[o+1]*sh); im.data[k+2]=Math.min(255,T.d[o+2]*sh); im.data[k+3]=255*a; }
  x.putImageData(im,0,0); MICON=c.toDataURL(); return MICON; }
function mIconImg(c){ const u=mIconURL(), k=c?` class="${c}"`:''; return u?`<img src="${u}" alt=""${k}>`:`<span class="mDot ${c||''}"></span>`; }
// aperçu du bulletin dans la barre repliée : niveau du jour et 7 prochains jours
function bullMiniUpd(){ const el=document.getElementById('bullMini'); if(!el) return; if(!COMEA||!COMEA.days){ el.innerHTML=''; return; }
  const now=Date.now(), k0=cmDate(now+tzOff(now)*3600000), [y,m,d]=k0.split('-').map(Number), sq=[];
  for(let i=0;i<7;i++){ const k=cmDate(Date.UTC(y,m-1,d+i,12)), v=COMEA.days[k]; sq.push(v?`<i class="${v.p?'p ':''}${v.c?'c':''}" style="background:${CMC[v.l]}" title="${k} · ${cmName(v.l)}"></i>`:'<i style="background:#2a3350" title="—"></i>'); }
  const t0=COMEA.days[k0]; el.innerHTML=(t0?`${M_('aujourd’hui')} ${cmBadge(t0)} `:'')+`<span class="bsSq" title="${M_('7 prochains jours')}">${sq.join('')}</span>`; }
function bullRender(){ try{ bullMiniUpd(); }catch(_){} const box=document.getElementById('bullBox'); if(!box) return; if(!COMEA||!COMEA.days){ box.innerHTML=`<div class="small" style="color:var(--muted)">${M_('Bulletin du COMEA indisponible pour le moment (connexion requise au premier chargement).')}</div>`; return; }
  const ks=Object.keys(COMEA.days).sort(), today=cmDate(Date.now()+tzOff(Date.now())*3600000); if(!bullSel||!COMEA.days[bullSel]) bullSel=COMEA.days[today]?today:ks[0];
  const nightKey=(window.mnSel&&window.mnSel())||null, fmt=k=>new Intl.DateTimeFormat(LANG==='pt'?'pt-BR':LANG,{day:'numeric',month:'short',timeZone:'UTC'}).format(new Date(k+'T12:00:00Z'));
  const cells=ks.map(k=>{ const d=COMEA.days[k]; return `<li data-k="${k}" class="${k===bullSel?'sel':''} ${k===nightKey?'night':''}" style="background-color:${CMC[d.l]}" title="${fmt(k)} — ${cmName(d.l)} (${cmRange(d.l)})${d.l==='calm'?' · ☁ '+M_('favorable aux nuages'):(d.l==='high'||d.c)?' · ✦ '+M_('favorable aux aurores'):''}${d.p?' · '+M_('prévision d’après la rotation solaire précédente'):''}${d.c?' · '+M_('arrivée possible d’une CME (±24 h)'):''}"><span>${fmt(k)}</span>${d.l==='calm'?'<em class="bFav" title="'+M_('favorable aux nuages')+' — '+M_('Hypothèses de l’équipe de la campagne. Aucune aurore martienne n’a encore été détectée depuis la Terre ; la raie verte a été vue une seule fois, depuis le sol de Mars, par le rover Perseverance.')+'">☁</em>':(d.l==='high'||d.c)?'<em class="bFav" title="'+M_('favorable aux aurores')+' — '+M_('Hypothèses de l’équipe de la campagne. Aucune aurore martienne n’a encore été détectée depuis la Terre ; la raie verte a été vue une seule fois, depuis le sol de Mars, par le rover Perseverance.')+'">✦</em>':''}${d.p?'<i class="hz"></i>':''}${d.c?'<b>CME</b>':''}<a href="#" class="cmGo${d.c?' up':''}" title="${M_('Voir cette nuit dans « Mars cette nuit »')}" aria-label="${M_('Voir cette nuit dans « Mars cette nuit »')}">${mIconImg()}</a></li>`; }).join('');
  const upd=COMEA.t?new Intl.DateTimeFormat(LANG==='pt'?'pt-BR':LANG,{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}).format(new Date(COMEA.t)):'';
  box.innerHTML=`<div class="bullWrap"><div class="bullCal"><ol>${cells}</ol>
    <div class="bullLeg small">${['calm','normal','active','high'].map(l=>`<span><i style="background:${CMC[l]}"></i>${cmName(l)} ${cmRange(l)}</span>`).join('')}<span><i class="hzL"></i>${M_('prévision d’après la rotation solaire précédente')}</span><span><i style="background:#111"></i>${M_('arrivée possible d’une CME (±24 h)')}</span><span>☁ ${M_('favorable aux nuages')}</span><span>✦ ${M_('favorable aux aurores')}</span></div>
    <div class="small" style="color:var(--muted);margin-top:4px">${M_('Mentions prudentes, d’après les hypothèses et prévisions de l’équipe : Soleil calme, davantage de rayons cosmiques atteignent Mars, ce qui pourrait favoriser les nuages d’altitude ; vent solaire fort ou CME vers Mars, conditions favorables aux aurores.')}</div>
    <div class="small" style="color:var(--muted);margin-top:6px">${M_('Survolez un jour pour l’aperçu, cliquez pour le garder affiché, 🌙 pour ouvrir la nuit dans « Mars cette nuit ». Données : COMEA (Grenoble), mars.comea.space').replace('🌙',mIconImg('mIn'))}${upd?' · '+M_('mises à jour le {0}',upd):''}</div></div>
    <div class="bullMap"><div class="small" id="bullTitle"></div><canvas id="bullCv"></canvas></div></div>`;
  /* survol = aperçu temporaire ; clic = jour gardé ; en quittant le calendrier, retour au jour gardé */
  const mark=k=>box.querySelectorAll('li[data-k]').forEach(q=>q.classList.toggle('sel',q.dataset.k===k));
  box.querySelectorAll('li[data-k]').forEach(li=>{ li.onmouseenter=()=>{ bullMap(li.dataset.k); mark(li.dataset.k); };
    li.onclick=()=>{ bullSel=li.dataset.k; bullMap(); mark(bullSel); };
    const go=li.querySelector('.cmGo'); if(go) go.onclick=ev=>{ ev.preventDefault(); ev.stopPropagation(); bullSel=li.dataset.k; mark(bullSel); bullMap(); if(window.mnGo) window.mnGo(cmNightTs(li.dataset.k)); }; });
  const ol=box.querySelector('.bullCal ol'); if(ol) ol.onmouseleave=()=>{ bullMap(); mark(bullSel); };
  bullMap(); }
function bullMap(kk){ const cv=document.getElementById('bullCv'); if(!cv||!COMEA) return; const K=kk||bullSel, d=COMEA.days[K], bt=document.getElementById('bullTitle'); bt.innerHTML=d?`<b>${new Intl.DateTimeFormat(LANG==='pt'?'pt-BR':LANG,{weekday:'short',day:'numeric',month:'long',timeZone:'UTC'}).format(new Date(K+'T12:00:00Z'))}</b> · ${cmBadge(d,true)}<br><a href="#" class="bullGo">${mIconImg('mIn')} ${M_('Voir cette nuit dans « Mars cette nuit »')}</a>`:'';
  { const go=bt.querySelector('.bullGo'); if(go) go.onclick=ev=>{ ev.preventDefault(); if(window.mnGo) window.mnGo(cmNightTs(K)); }; }
  const M=COMEA.map, day=M&&M.days&&M.days[K]; if(!day){ cv.style.display='none'; return; } cv.style.display='';
  const S=Math.min(380,cv.parentNode.clientWidth||340), {x}=fitCanvas(cv,S), C=S/2, n=M.n_theta, nr=day.cells.length/n, sc=(C-6)/M.r_max, dr=(M.r_max-M.r_min)/(nr-1), st=2*Math.PI/n;
  const COL=[CMC.calm,CMC.normal,CMC.active,CMC.high];
  for(let i=0;i<nr;i++){ const r=M.r_min+i*dr, inner=Math.max(r-dr/2,M.r_min)*sc, outer=Math.min(r+dr/2,M.r_max)*sc+0.6;
    for(let j=0;j<n;j++){ const a=-Math.PI+j*st; x.beginPath(); x.arc(C,C,outer,-a+st/2,-a-st/2-0.004,true); x.arc(C,C,inner,-a-st/2-0.004,-a+st/2,false); x.fillStyle=COL[+day.cells[i*n+j]]; x.fill(); } }
  (day.cme||[]).forEach(arc=>{ const a=arc[0]*RD, h=arc[2]*RD; x.beginPath(); x.arc(C,C,Math.max(arc[1]*sc,14),-a-h,-a+h); x.lineWidth=5; x.strokeStyle='#111'; x.stroke(); });
  const P=(lon,r)=>[C+r*sc*Math.cos(lon*RD),C-r*sc*Math.sin(lon*RD)];
  const dot=(p,s,col,lab)=>{ x.beginPath(); x.arc(p[0],p[1],s,0,7); x.fillStyle=col; x.fill(); x.lineWidth=1.5; x.strokeStyle='#111'; x.stroke(); x.font='12px system-ui'; x.textAlign='left'; x.lineWidth=3; x.lineJoin='round'; x.strokeStyle='#fff'; x.strokeText(lab,p[0]+s+4,p[1]-s); x.fillStyle='#111'; x.fillText(lab,p[0]+s+4,p[1]-s); };
  dot([C,C],8,'#ffd23f',M_('Soleil')); dot(P(day.earth[0],day.earth[1]),5,'#2a78d6',M_('Terre')); dot(P(day.mars[0],day.mars[1]),5,'#d03b3b','Mars'); }
function mSub(e){ const z=tzU(); if(e.f==='KEY') return `${fDate(e.tm)} · ${fTU(e.tm)}`+z;
  if(e.f==='CRN'||e.f==='CRU') return `${fDate(e.t1)} · ${fRg(e.t1,e.t2)}`+z;
  return `${fDate(e.tm)} · ${M_('bien placé {0} → {1}',fTime(e.t1),fTime(e.t2))}${uR(e.t1,e.t2)} · <b>${t('méridien central {0}',fTU(e.tm))}</b>`+z; }
const ltTxt=lt=>lt>12?M_('côté coucher du Soleil'):M_('côté lever du Soleil');
function mFiltDisp(alt){ if(alt<=1) return null; const tz=Math.tan((90-alt)*RD), n=l=>{ const s2=1/(l*l); return (8342.13+2406030/(130-s2)+15997/(38.9-s2))*1e-8; }, r=l=>n(l)*tz*206265, ref=r(0.5577);
  return [[412,r(0.412)-ref],[434,r(0.434)-ref],[557.7,0],[630,r(0.630)-ref]]; }
function mFacts(e){ const g=mGeo(e.tm), L=[];
  if(e.f==='KEY'){ L.push(fact(M_('Événement'),escH(e.name)), fact(M_('Diamètre apparent'),nf(g.D,2)+'″'), fact(M_('Fraction éclairée · défaut'),`${nf(g.k*100,1)} % · ${nf(g.q,2)}″`), fact(M_('Saison martienne'),`Ls ${nf(g.Ls,1)}°`), fact(M_('Magnitude · distance'),`${nf(g.mag,2)} · ${nf(g.dist,3)} ${M_('ua')}`)); return L; }
  if(e.f==='CRU') L.push(fact(M_('Zone à aurores face à la Terre'),`${fRg(e.t1,e.t2,' → ')} <span class="small">(${fDur(e.dur)}) · ${M_('au moins 40 % de la zone sur le disque visible ; le mieux placée à {0}',fTU(e.tm))}</span>`));
  else if(e.f==='CRN') L.push(fact(M_('Zone à aurores visible côté nuit'),`${fRg(e.t1,e.t2,' → ')} <span class="small">(${fDur(e.dur)})</span>`), fact(M_('Pourquoi cette zone'),M_('Le sol de Terra Cimmeria et Terra Sirenum (≈ 110–240° O, 20–85° S) est fortement magnétique. Ces « champs magnétiques crustaux » guident les particules du vent solaire : c’est là, du côté nuit de Mars, que les aurores discrètes sont le plus souvent observées par les sondes.')));
  else L.push(fact(M_('Au méridien central'),fTU(e.tm,1)), fact(M_('Bien placé (±30° du méridien)'),`${fRg(e.tm-30/MROT*DAY,e.tm+30/MROT*DAY,' → ')}`), fact(M_('Visible sur le disque éclairé'),`${fRg(e.t1,e.t2,' → ')}`), fact(M_('Formation'),`${MF[e.f].n} · ${OW(MF[e.f].lon)} · ${MF[e.f].lat}°`));
  if(e.nightwin) L.push(fact(t('Visible de nuit depuis {0}',SITE.name),`${fRg(e.nightwin[0],e.nightwin[1],' → ')}`));
  L.push(fact(M_('Hauteur de Mars (début / milieu / fin)'),(e.jup||[]).map(a=>nf(a,0)+'°').join(' / ')),
    fact(M_('Diamètre · fraction éclairée'),`${nf(g.D,2)}″ · ${nf(g.k*100,1)} %`), fact(M_('Défaut d’éclairement (face nocturne)'),nf(g.q,2)+'″'),
    fact(M_('Nuages d’altitude (≈ 90 km) · aurores (140–160 km) au-delà du limbe nocturne'),`${nf(90/MRM*g.D/2,2)}″ · ${nf(140/MRM*g.D/2,2)}–${nf(160/MRM*g.D/2,2)}″`), fact(M_('Terminateur visible'),M_('{0} · limbe nocturne vers {1}°',ltTxt(g.LT),nf((g.chi+180)%360,0))),
    fact(M_('Centre du disque'),M_('{0} · {1}° · pôle nord à {2}°',OW(nf(g.CM,1)),nf(g.De,1),nf(g.P,1))), fact(M_('Saison martienne'),`Ls ${nf(g.Ls,1)}°`));
  const fd=mFiltDisp((e.jup||[0,0])[1]); if(fd) L.push(fact(M_('Dispersion par filtre (écart à 557,7 nm, au milieu)'),fd.map(([l,v])=>`${l} nm ${v>=0?'+':''}${nf(v,2)}″`).join(' · ')));
  return L; }
/* globe de Mars (carte de Stellarium projetée) */
const fitTxt=(x,a,b,mw)=>x.measureText(a).width<=mw?a:b;
/* Phobos et Deimos : éléments JPL Horizons (MAR099) tous les 10 jours, interpolés ; positions sur le ciel en secondes d'arc (est, nord) */
function mMoons(ts){ const MO=MD.mo; if(!MO) return []; const jd=ts/DAY+2440587.5, ra=mI('ra',ts,1)*RD, de=mI('dec',ts)*RD, sra=mI('sra',ts,1)*RD, sde=mI('sdec',ts)*RD, dau=mI('dist',ts), dkm=dau*149597870.7;
  const dv=[Math.cos(de)*Math.cos(ra),Math.cos(de)*Math.sin(ra),Math.sin(de)], E=[-Math.sin(ra),Math.cos(ra),0], N=[-Math.sin(de)*Math.cos(ra),-Math.sin(de)*Math.sin(ra),Math.cos(de)];
  const sv=[Math.cos(sde)*Math.cos(sra),Math.cos(sde)*Math.sin(sra),Math.sin(sde)], hm=[dv[0]*dau-sv[0]*0.9856,dv[1]*dau-sv[1]*0.9856,dv[2]*dau-sv[2]*0.9856], hn=Math.hypot(...hm), su=hm.map(q=>-q/hn);   // vers le Soleil depuis Mars
  const out=[]; for(const [key,nm] of [['phobos','Phobos'],['deimos','Deimos']]){ const m=MO[key], x=Math.max(0,Math.min(m.u.length-1.001,(jd-m.jd0)/m.step)), k=Math.floor(x), f=x-k, L=A=>A[k]+(A[k+1]-A[k])*f;
    const i=L(m.i)*RD, om=L(m.om)*RD, u0=L(m.u)*RD, vec=u=>[m.a*(Math.cos(om)*Math.cos(u)-Math.sin(om)*Math.sin(u)*Math.cos(i)),m.a*(Math.sin(om)*Math.cos(u)+Math.cos(om)*Math.sin(u)*Math.cos(i)),m.a*Math.sin(u)*Math.sin(i)];
    const sky=p=>({e:mdot(p,E)/dkm*206265, n:mdot(p,N)/dkm*206265, z:mdot(p,dv)});
    const p=vec(u0), q=sky(p), ps=mdot(p,su), perp=Math.hypot(p[0]-ps*su[0],p[1]-ps*su[1],p[2]-ps*su[2]);
    const orb=[]; for(let a=0;a<=360;a+=6) orb.push(sky(vec(a*RD)));
    out.push({nm,e:q.e,n:q.n,far:q.z>0,shadow:ps<0&&perp<3390,orb}); }
  return out; }
function mGlobe(cv,ts,H){
  const {x,w,h}=fitCanvas(cv,H); x.fillStyle='#03050c'; x.fillRect(0,0,w,h);
  const g=mGeo(ts), R=Math.min(w,h)*0.40,   /* disque agrandi : les anneaux nuages/aurores (×4) tiennent encore dans le cadre */ cx=w/2, cy=h/2, P=g.P*RD, nv=[-Math.sin(P),-Math.cos(P)], wv=[Math.cos(P),-Math.sin(P)], s=mvec(g.Ds,g.SSL), cD=Math.cos(g.De*RD), sD=Math.sin(g.De*RD);
  const proj=(la,lo)=>{ const dl=(lo-g.CM)*RD, c=Math.cos(la*RD), xw=-c*Math.sin(dl), yn=Math.sin(la*RD)*cD-c*sD*Math.cos(dl), z=Math.sin(la*RD)*sD+c*cD*Math.cos(dl); return {X:cx+R*(xw*wv[0]+yn*nv[0]),Y:cy+R*(xw*wv[1]+yn*nv[1]),z}; };
  /* zoom : cible du suivi = milieu du limbe nocturne (là où chercher nuages d’altitude et aurores) */
  let tA=null, tB=0; for(let a=0;a<360;a+=3){ const u=Math.cos((a+.5)*RD), v=Math.sin((a+.5)*RD), xw=u*wv[0]+v*wv[1], yn=u*nv[0]+v*nv[1], la=Math.asin(Math.max(-1,Math.min(1,yn*cD)))/RD, lo=g.CM+Math.atan2(-xw,-yn*sD)/RD, dn=-mdot(mvec(la,((lo%360)+360)%360),s); if(dn>tB){ tB=dn; tA=a; } }
  const rr=1+60/MRM*4, ZMC=cv===cv1||cv.id==='mnCv', V=ZMC?(zmUse(cv),zmBegin(w,h,cx,cy,R,tA==null?null:[Math.cos((tA+.5)*RD)*rr,-Math.sin((tA+.5)*RD)*rr,0.3],8,1,cv===cv1?1:(Math.min(w,h)/2)/(R*7.4))):{z:1,X:cx,Y:cy}, Z=V.z, Sx=(cx-V.X)*Z+w/2, Sy=(cy-V.Y)*Z+h/2, SR=R*Z, bb=[0,0,0];
  const dpr=DPR(), T0=(MMAG&&TEX.mg)||TEX.m, T=T0&&!MMAG?texPick(T0,SR*dpr):T0, BL=Z>1.2||T!==T0, W=Math.round(w*dpr);
  const GX0=Math.max(0,Math.floor((Sx-SR)*dpr)), GY0=Math.max(0,Math.floor((Sy-SR)*dpr)), GX1=Math.min(W,Math.ceil((Sx+SR)*dpr)), GY1=Math.min(Math.round(h*dpr),Math.ceil((Sy+SR)*dpr));
  if(!glMars(x,T0,magAt,GX0,GY0,GX1-GX0,GY1-GY0,dpr,Sx,Sy,SR,wv,nv,cD,sD,g.CM,s,MMAG,!T0&&!!TEX_SRC.m)){ const img=x.getImageData(0,0,W,Math.round(h*dpr)), d=img.data;
  for(let py=Math.max(0,Math.floor((Sy-SR)*dpr));py<Math.min(h*dpr,(Sy+SR)*dpr);py++) for(let px=Math.max(0,Math.floor((Sx-SR)*dpr));px<Math.min(W,(Sx+SR)*dpr);px++){
    const u=(px/dpr-Sx)/SR, v=(py/dpr-Sy)/SR, r2=u*u+v*v; if(r2>1) continue; const z=Math.sqrt(1-r2), xw=u*wv[0]+v*wv[1], yn=u*nv[0]+v*nv[1];
    const la=Math.asin(Math.max(-1,Math.min(1,yn*cD+z*sD)))/RD, lo=(((g.CM+Math.atan2(-xw,z*cD-yn*sD)/RD)%360)+360)%360, lit=mdot(mvec(la,lo),s), k=(py*W+px)*4;
    let b=T||!TEX_SRC.m?[196,112,72]:[40,32,30]; if(T){ if(BL){ texBil(T,((180-lo+720)%360)/360*T.w,(90-la)/180*T.h,bb); b=[bb[0],bb[1],bb[2]]; } else { const tu=Math.floor(((180-lo+720)%360)/360*T.w)%T.w, tv=Math.min(T.h-1,Math.floor((90-la)/180*T.h)), o=(tv*T.w+tu)*4; b=[T.d[o],T.d[o+1],T.d[o+2]]; } }
    let c=lit>0?b.map(q=>q*(0.45+0.6*Math.pow(lit,0.45))):[b[0]*0.13+10,b[1]*0.13+8,b[2]*0.13+14];
    if(!MMAG&&la<5){ const mz=magAt(la,lo); if(mz===2) c=lit>0?[c[0]*0.55+60,c[1]*0.45+20,c[2]*0.5+120]:[70,40,115]; else if(mz===1) c=lit>0?[c[0]*0.8+28,c[1]*0.75+10,c[2]*0.8+55]:[c[0]+18,c[1]+8,c[2]+38]; }
    d[k]=c[0]; d[k+1]=c[1]; d[k+2]=c[2]; d[k+3]=255; }
  x.putImageData(img,0,0); }
  ZS=Z; if(Z!==1||V.X!==cx||V.Y!==cy){ x.translate(w/2,h/2); x.scale(Z,Z); x.translate(-V.X,-V.Y); }   /* aussi en vue entière déplacée : grille, anneaux et noms suivent le disque */
  x.lineWidth=0.6/Z; x.strokeStyle='rgba(255,235,220,.22)';
  for(let lo=0;lo<360;lo+=30){ x.beginPath(); let on=false; for(let la=-90;la<=90;la+=3){ const p=proj(la,lo); if(p.z>0){ on?x.lineTo(p.X,p.Y):x.moveTo(p.X,p.Y); on=true; } else on=false; } x.stroke(); }
  for(let la=-60;la<=60;la+=30){ x.beginPath(); let on=false; for(let lo=0;lo<=360;lo+=3){ const p=proj(la,lo); if(p.z>0){ on?x.lineTo(p.X,p.Y):x.moveTo(p.X,p.Y); on=true; } else on=false; } x.stroke(); }
  x.strokeStyle='rgba(255,210,122,.6)'; x.lineWidth=1/Z; x.setLineDash([4/Z,3/Z]); x.beginPath(); let on=false; for(let la=-90;la<=90;la+=3){ const p=proj(la,g.CM); if(p.z>0){ on?x.lineTo(p.X,p.Y):x.moveTo(p.X,p.Y); on=true; } } x.stroke(); x.setLineDash([]);
  const ex=4; /* deux repères au-delà du limbe nocturne, hauteur ×4 : nuages d’altitude ≈ 90 km (orange), aurores 140–160 km (vert) */
  for(const [hk,wk,col] of [[90,6,'255,184,107'],[150,20,'120,255,170']]) { x.lineWidth=Math.max((hk<100?1.2:1.5)/Z,R*(wk/MRM)*ex);
  for(let a=0;a<360;a++){ const u=Math.cos((a+.5)*RD), v=Math.sin((a+.5)*RD), xw=u*wv[0]+v*wv[1], yn=u*nv[0]+v*nv[1], la=Math.asin(Math.max(-1,Math.min(1,yn*cD)))/RD, lo=g.CM+Math.atan2(-xw,-yn*sD)/RD, dn=-mdot(mvec(la,((lo%360)+360)%360),s);
    if(dn<=0) continue; x.strokeStyle=`rgba(${col},${Math.min(0.9,0.12+dn*2.5).toFixed(2)})`; x.beginPath(); x.arc(cx,cy,R*(1+hk/MRM*ex),a*RD,(a+1.05)*RD); x.stroke(); } }
  x.lineWidth=1; x.font='11px system-ui'; x.textAlign='center';
  for(const [n,la,lo] of MFEAT){ const p=proj(la,lo); if(p.z>0.15) label(x,n,p.X,p.Y-5,'#ffe9c9','11px system-ui'); }
  const pn=proj(90,0); if(pn.z>0){ x.fillStyle='#fff'; x.beginPath(); x.arc(pn.X,pn.Y,3/Z,0,7); x.fill(); }
  { // Phobos et Deimos : à l'échelle sur le globe quand ils sont dans le champ, et dans un petit encart (vue d'ensemble)
    const mo=mMoons(ts), sc=R/(g.D/2), rd=g.D/2;
    const dot=(X,Y,m,rr)=>{ const hid=m.far&&Math.hypot(m.e,m.n)<rd; if(hid) return; x.fillStyle=m.shadow?'#5a6178':'#f2f2f2'; x.beginPath(); x.arc(X,Y,rr,0,7); x.fill(); };
    x.font='10.5px system-ui'; x.textAlign='left';
    if(Z<0.95){ x.strokeStyle='rgba(154,167,199,.35)'; x.lineWidth=1/Z; for(const m of mo){ x.beginPath(); m.orb.forEach((o,j)=>{ const X=cx-o.e*sc, Y=cy-o.n*sc; j?x.lineTo(X,Y):x.moveTo(X,Y); }); x.closePath(); x.stroke(); } x.lineWidth=1; }
    for(const m of mo){ const X=cx-m.e*sc, Y=cy-m.n*sc; if(Z<1||(X>4&&X<w-4&&Y>4&&Y<h-30)){ dot(X,Y,m,2.4/Z); if(!(m.far&&Math.hypot(m.e,m.n)<rd)) label(x,M_(m.nm),X+5,Y-4,m.shadow?'#8d94ab':'#e8ecf7','10.5px system-ui'); } }
    if(ZMC){ zmEnd(x,w,h); zbarUpd(); } else ZS=1;
    if(mo.length){ /* vue d’ensemble : rectangle ajusté aux orbites (plus ou moins aplaties selon l’inclinaison de Mars) ; en haut à gauche, en bas à droite en plein écran */
      const S=Math.round(Math.max(66,Math.min(150,Math.min(w,h)*0.24+Math.max(0,(w-h)/2)*0.6))), aE=Math.max(...mo.map(m=>Math.max(...m.orb.map(o=>Math.abs(o.e))))), aN=Math.max(rd*1.2,...mo.map(m=>Math.max(...m.orb.map(o=>Math.abs(o.n))))), k=(S/2-6)/aE;
      const SH=Math.round(Math.max(30,2*aN*k+22)+12), FSM=typeof FS!=='undefined'&&FS.cv===cv, ox=FSM?w-S-6:6, oy=FSM?Math.max(26,h-SH-50):6, c0=ox+S/2, c1=oy+(SH-12)/2;
      x.fillStyle='rgba(3,5,12,.82)'; x.fillRect(ox,oy,S,SH); x.strokeStyle='rgba(154,167,199,.35)'; x.lineWidth=1; x.strokeRect(ox+.5,oy+.5,S-1,SH-1);
      x.strokeStyle='rgba(154,167,199,.35)'; for(const m of mo){ x.beginPath(); m.orb.forEach((o,j)=>{ const X=c0-o.e*k, Y=c1-o.n*k; j?x.lineTo(X,Y):x.moveTo(X,Y); }); x.stroke(); }
      x.fillStyle='#d2793f'; x.beginPath(); x.arc(c0,c1,Math.max(2,rd*k),0,7); x.fill();
      x.textAlign='left'; for(const m of mo){ const X=c0-m.e*k, Y=c1-m.n*k; dot(X,Y,m,2); if(!(m.far&&Math.hypot(m.e,m.n)<rd)){ x.fillStyle=m.shadow?'#8d94ab':'#cfd6ea'; x.font='9.5px system-ui'; x.textAlign='left'; const dx=X-c0, dy=Y-c1, nn=Math.hypot(dx,dy)||1; x.fillText(M_(m.nm).slice(0,1),X+dx/nn*8-3,Y+dy/nn*8+3); } }
      x.fillStyle='#8f9cc0'; x.font='9px system-ui'; x.textAlign='left'; x.fillText(M_('Phobos · Deimos'),ox+4,oy+SH-4); }
  }
  x.fillStyle='#9aa7c7'; x.textAlign='right'; x.fillText(t('N ↑   E ←'),w-10,16); x.textAlign='left'; x.font='10.5px system-ui';
  { /* légende : orange (nuages) au-dessus de vert (aurores) ; version courte si la ligne est trop longue */
    const fit=(a,b)=>x.measureText(a).width<=w-14?a:b;
    { const l1=fit(M_('orange : zone où chercher les nuages d’altitude (≈ 90 km) — échelle de la hauteur ×4'),M_('orange : nuages d’altitude (≈ 90 km) · échelle de la hauteur ×4')), l2=fit(M_('vert : zone où chercher les aurores (140 km bleu-vert, 160 km rouge) — échelle de la hauteur ×4'),M_('vert : aurores (140–160 km) · échelle de la hauteur ×4'));
      x.fillStyle='rgba(3,5,12,.72)'; x.fillRect(4,h-44,Math.min(w-8,Math.max(x.measureText(l1).width,x.measureText(l2).width,x.measureText(M_('violet : sol très magnétique (violet vif : zone à aurores)')).width)+10),42); }
    x.fillStyle='#ffb86b'; x.fillText(fit(M_('orange : zone où chercher les nuages d’altitude (≈ 90 km) — échelle de la hauteur ×4'),M_('orange : nuages d’altitude (≈ 90 km) · échelle de la hauteur ×4')),8,h-32);
    x.fillStyle='#78ffaa'; x.fillText(fit(M_('vert : zone où chercher les aurores (140 km bleu-vert, 160 km rouge) — échelle de la hauteur ×4'),M_('vert : aurores (140–160 km) · échelle de la hauteur ×4')),8,h-20); } if(MMAG){ x.fillStyle='#ffd27a'; x.fillText(fitTxt(x,M_('couleurs : magnétisme du sol (bleu / rouge = sens opposés, Mars Global Surveyor)'),M_('couleurs : magnétisme du sol (MGS)'),w-14),8,h-7); } else { x.fillStyle='#b49cff'; x.fillText(fitTxt(x,M_('violet : sol très magnétique (violet vif : zone à aurores)'),M_('violet : sol très magnétique'),w-14),8,h-7); }
}
/* chronologie : méridien central des formations et zone à aurores côté nuit */
function mTimeline(cv,ts,win,HH){
  const mh=win?(HH?{c2:HH}:null):MHc, [a,b]=win||winOf(cur); let rows=['SYR','OLY','VAL','ELY','ACI','CRU','CRN']; if(mh){ const u=rows.filter(f=>EV.some(e=>e.f===f&&e.t2>=a&&e.t1<=b)); if(u.length) rows=u; } const {x,w,h}=fitCanvas(cv,mh?mh.c2:Math.max(120,40+rows.length*20));
  x.fillStyle='#03050c'; x.fillRect(0,0,w,h); x.font='11px system-ui'; const nar=w<560, lab=f=>nar&&f==='CRU'?M_('Aurores, côté Terre'):nar&&f==='CRN'?M_('Aurores, côté nuit'):MF[f].n;
  const pl=Math.min(nar?w*0.42:220,Math.max(...rows.map(f=>x.measureText(lab(f)).width))+14), pr=12, rh=(h-30)/rows.length, X=q=>pl+(q-a)/(b-a)*(w-pl-pr); if(!win) TLG={a,b,pl,pr,w}; cv._geo={ta:a,tb:b,pl,pr,w};
  x.font='11px system-ui';
  rows.forEach((f,i)=>{ const y=6+i*rh; x.fillStyle='#dfe6f7'; x.textAlign='left'; x.fillText(lab(f),6,y+rh*0.65);
    for(const e of EV){ if(e.f!==f||e.t2<a||e.t1>b) continue; x.fillStyle=MF[f].c; const full=f==='CRN'||f==='CRU'; x.globalAlpha=full?0.8:0.35; const xa=X(Math.max(a,e.t1)), xb=X(Math.min(b,e.t2)); /* formations : fenêtre de visibilité réelle (mFormWin) */ x.fillRect(xa,y+2,Math.max(2,xb-xa),rh-6); x.globalAlpha=1;
      if(f!=='CRN'&&e.tm>=a&&e.tm<=b){ x.fillStyle=MF[f].l; x.fillRect(X(e.tm)-1,y,2,rh-2); } } });
  x.fillStyle='#9aa7c7'; x.textAlign='center'; const stp=tickStep((b-a)/60000,w-pl-pr); for(let q=Math.ceil(a/stp)*stp;q<=b;q+=stp) x.fillText(fTime(q),X(q),h-6);
  x.strokeStyle='#ffd27a'; x.lineWidth=1.5; x.beginPath(); x.moveTo(X(ts),2); x.lineTo(X(ts),h-20); x.stroke(); x.lineWidth=1;
}
/* phase et face nocturne : globe schématique (contour, grille blanche, face éclairée / nocturne) */
function mPhase(cv,ts,H,det){ const nar=!det&&(cv.clientWidth||600)<470; const {x,w,h}=fitCanvas(cv,nar?H+108:H); x.fillStyle='#03050c'; x.fillRect(0,0,w,h); const g=mGeo(ts), R=nar?Math.min(H*0.42,w*0.3):Math.min(h*0.40,w*(det&&w<470?0.15:0.2)), cx=nar?w/2:R+(det&&w<470?8:18), cy=nar?R+12:h/2-7;   /* place sous le disque pour la longitude du méridien central */
  const P=g.P*RD, nv=[-Math.sin(P),-Math.cos(P)], wv=[Math.cos(P),-Math.sin(P)], s=mvec(g.Ds,g.SSL), cD=Math.cos(g.De*RD), sD=Math.sin(g.De*RD), dpr=DPR(), W=Math.round(w*dpr);
  const img=x.getImageData(0,0,W,Math.round(h*dpr)), d=img.data;
  for(let py=Math.max(0,Math.floor((cy-R)*dpr));py<Math.min(h*dpr,(cy+R)*dpr);py++) for(let px=Math.max(0,Math.floor((cx-R)*dpr));px<Math.min(W,(cx+R)*dpr);px++){
    const u=(px/dpr-cx)/R, v=(py/dpr-cy)/R, r2=u*u+v*v; if(r2>1) continue; const z=Math.sqrt(1-r2), xw=u*wv[0]+v*wv[1], yn=u*nv[0]+v*nv[1];
    const la=Math.asin(Math.max(-1,Math.min(1,yn*cD+z*sD)))/RD, lo=g.CM+Math.atan2(-xw,z*cD-yn*sD)/RD, lit=mdot(mvec(la,((lo%360)+360)%360),s), k=(py*W+px)*4;
    const c=lit>0?[210,122,76].map(q=>q*(0.55+0.45*Math.sqrt(lit))):[30,24,40]; d[k]=c[0]; d[k+1]=c[1]; d[k+2]=c[2]; d[k+3]=255; }
  x.putImageData(img,0,0);
  const proj=(la,lo)=>{ const dl=(lo-g.CM)*RD, c=Math.cos(la*RD), xw=-c*Math.sin(dl), yn=Math.sin(la*RD)*cD-c*sD*Math.cos(dl), z=Math.sin(la*RD)*sD+c*cD*Math.cos(dl); return {X:cx+R*(xw*wv[0]+yn*nv[0]),Y:cy+R*(xw*wv[1]+yn*nv[1]),z}; };
  x.strokeStyle='rgba(255,255,255,.55)'; x.lineWidth=0.8;
  for(let lo=0;lo<360;lo+=30){ x.beginPath(); let on=false; for(let la=-90;la<=90;la+=3){ const p=proj(la,lo); if(p.z>0){ on?x.lineTo(p.X,p.Y):x.moveTo(p.X,p.Y); on=true; } else on=false; } x.stroke(); }
  for(let la=-60;la<=60;la+=30){ x.beginPath(); let on=false; for(let lo=0;lo<=360;lo+=3){ const p=proj(la,lo); if(p.z>0){ on?x.lineTo(p.X,p.Y):x.moveTo(p.X,p.Y); on=true; } else on=false; } x.stroke(); }
  /* repères discrets : méridien central souligné et sa longitude ; autres méridiens numérotés à l’équateur, loin du bord */
  { x.save(); x.strokeStyle='rgba(255,255,255,.9)'; x.lineWidth=1.3; x.setLineDash([4,3]); x.beginPath(); let on=false; for(let la=-90;la<=90;la+=2){ const p=proj(la,g.CM); if(p.z>0){ on?x.lineTo(p.X,p.Y):x.moveTo(p.X,p.Y); on=true; } else on=false; } x.stroke(); x.setLineDash([]);
    const fs=Math.max(9,Math.min(10.5,R/7)); x.font=fs+'px system-ui'; x.textAlign='center'; x.textBaseline='middle'; x.lineJoin='round';
    const tx=(q,X,Y,a)=>{ x.lineWidth=2.5; x.strokeStyle='rgba(20,12,10,.45)'; x.strokeText(q,X,Y); x.fillStyle=`rgba(255,255,255,${a})`; x.fillText(q,X,Y); };
    for(let lo=0;lo<360;lo+=30){ const dl=Math.abs(((lo-g.CM)%360+540)%360-180); if(dl<14) continue; const p=proj(0,lo); if(p.z<0.65) continue; tx(lo+'°',p.X,p.Y,.55); }
    { const q='CM '+OW(nf(g.CM,1)), hw=x.measureText(q).width/2+3; tx(q,Math.max(hw,Math.min(w-hw,cx)),cy+R+9,.8); }
    x.restore(); }
  // terminateur
  x.strokeStyle='#ffd27a'; x.lineWidth=1.4; x.beginPath(); let on=false; const sv=s, e1=Math.abs(sv[2])<0.9?[0,0,1]:[1,0,0], a1=[sv[1]*e1[2]-sv[2]*e1[1],sv[2]*e1[0]-sv[0]*e1[2],sv[0]*e1[1]-sv[1]*e1[0]], n1=Math.hypot(...a1), A1=a1.map(q=>q/n1), B1=[sv[1]*A1[2]-sv[2]*A1[1],sv[2]*A1[0]-sv[0]*A1[2],sv[0]*A1[1]-sv[1]*A1[0]];
  for(let k=0;k<=360;k+=3){ const c=Math.cos(k*RD), sn=Math.sin(k*RD), p=[A1[0]*c+B1[0]*sn,A1[1]*c+B1[1]*sn,A1[2]*c+B1[2]*sn], la=Math.asin(p[2])/RD, lo=(-Math.atan2(p[1],p[0])/RD+360)%360, q=proj(la,lo); if(q.z>0){ on?x.lineTo(q.X,q.Y):x.moveTo(q.X,q.Y); on=true; } else on=false; } x.stroke();
  x.strokeStyle='#fff'; x.lineWidth=1.5; x.beginPath(); x.arc(cx,cy,R,0,7); x.stroke(); x.lineWidth=1;
  const pn=proj(90,0); if(pn.z>0){ x.fillStyle='#fff'; x.beginPath(); x.arc(pn.X,pn.Y,2.5,0,7); x.fill(); }
  x.fillStyle='#dfe6f7'; x.font='12px system-ui'; x.textAlign='left'; const L=[M_('Éclairé {0} % · phase {1}°',nf(g.k*100,1),nf(g.i,1)),M_('Défaut d’éclairement {0}″ (diamètre {1}″)',nf(g.q,2),nf(g.D,2)),M_('Terminateur {0} (trait jaune)',ltTxt(g.LT)),`Phobos ≤ ${nf(9376/(g.dist*149597870.7)*206265,1)}″ · Deimos ≤ ${nf(23463/(g.dist*149597870.7)*206265,1)}″`,M_('Ls {0}° · magnitude {1}',nf(g.Ls,1),nf(g.mag,2))];
  if(nar){ x.font='11.5px system-ui'; L.forEach((t_,i)=>x.fillText(t_,10,2*R+42+i*16)); } else { const x0=cx+R+(det&&w<470?10:18); let fs=12; x.font=fs+'px system-ui'; while(fs>8&&Math.max(...L.map(q=>x.measureText(q).width))>w-x0-6){ fs-=0.5; x.font=fs+'px system-ui'; } const lh=Math.min(16,fs*1.3,(h-8)/L.length); L.forEach((t_,i)=>x.fillText(t_,x0,cy-(L.length-1)*lh/2+i*lh+4)); } }
function drawDetailMars(){
  const e=cur, ts=sliderTime(); DRAW_TS=ts; document.getElementById('stelBtn').href=stelUrl(e,ts);
  const v=altOf(ts), g=mGeo(ts), c=v.j<0?'var(--bad)':v.j<JMIN?'var(--warn)':'var(--ok)';
  TLH.innerHTML=`<b>${fDate(ts)} ${fTime(ts,1)}</b> ${TMODE==='ut'?'':`<span class="small">(${fUT(ts,1)})</span>`} · <span style="color:${c}">${t('Jupiter à {0}',`<b>${nf(v.j,0)}°</b>`)}</span> <span class="small">(${t('Soleil {0}°',nf(v.s,0))})</span> · ${M_('CM')} <b>${OW(nf(g.CM,0))}</b> · ${M_('diamètre {0}″',nf(g.D,2))} · ${nf(g.k*100,1)} %`+(cmDay(ts)?` · ${M_('alerte aurore')} ${cmBadge(cmDay(ts))}`:'')+(dispAt(v.j)!==null?` · <span style="color:${dispCol(dispAt(v.j))}">${t('dispersion {0}″',nf(dispAt(v.j),1))} (${dispShort(dispAt(v.j))})</span>`:''); detLab();
  drawAlt(e,ts); const dn=document.getElementById('dispNow'); if(dn) dn.innerHTML=dispNowHTML(ts); const wn=document.getElementById('wxNow'); if(wn) wn.innerHTML=wxNowHTML(ts);
  { const rb=document.getElementById('realBtn'); rb.style.display=''; rb.classList.add('magBtn'); rb.innerHTML=mMagLabel(); rb.onclick=mMagToggle; rb.title=M_('Alterner la carte réaliste et la carte du champ magnétique du sol'); }
  document.getElementById('v1t').textContent=M_('Mars au télescope (nord en haut, est à gauche)'); document.getElementById('v2t').textContent=M_('Méridien central des formations et zone à aurores côté nuit'); document.getElementById('v3t').textContent=M_('Phase et face nocturne');
  const H=MHc?MHc.c1:Math.min(420,Math.max(260,cv1.clientWidth*0.7));
  mGlobe(cv1,ts,H); mTimeline(cv2,ts); mPhase(cv3,ts,MHc?MHc.c3:150,1); zbarUpd();
}
if(MARS){
  buildGTR=mBuild; syncSpotUI=()=>{};
  const _t=title, _th=titleHTML; title=e=>e.k==='GTR'&&e.f&&MF[e.f]?mTitle(e):_t(e); titleHTML=e=>e.k==='GTR'&&e.f&&MF[e.f]?escH(mTitle(e)):_th(e);
  spotName=f=>MF[f]?MF[f].n:f;
  stelUrl=(e,ts)=>`https://stellarium-web.org/skysource/Mars?date=${new Date(Math.round(ts/1000)*1000).toISOString().replace('.000Z','Z')}&lat=${SITE.lat.toFixed(4)}&lng=${SITE.lon.toFixed(4)}&fov=0.01`;
  renderCards=function(){ const nf2=EV.filter(e=>e.f==='CRN'&&e.t2>NOW&&e.v&&e.v.night).length;
    const c=[[fDate(Date.UTC(2027,1,19,15)),M_('Opposition de Mars')],[fDate(Date.UTC(2027,1,20,8)),M_('Plus courte distance (101 millions de km)')],[nf(13.8,1)+'″',M_('Diamètre maximal')],[nf2,M_('nuits à venir où la zone à aurores est visible côté nuit')],['Ls 65°',M_('saison martienne à l’opposition (printemps nord)')],[M_('déc. → avr.'),M_('campagne aurores et nuages (IASB, COMEA)')]];
    document.getElementById('cards').innerHTML=c.map(x=>`<div class="card"><b>${x[0]}</b><span>${x[1]}</span></div>`).join(''); };
  const ft=document.getElementById('fType'); if(ft) ft.innerHTML=['SYR','OLY','VAL','ELY','ACI','CRU','CRN','KEY','ALR'].map(f=>`<span class="chip" data-v="${f}"><span class="dot" style="background:${MF[f].c}"></span>${(f==='KEY'||f==='CRN'||f==='CRU'||f==='ALR')?MF[f].n:MF[f].n+' ('+M_('CM')+')'}</span>`).join('');
  { const g=ft&&ft.closest('.fgroup'), l=g&&g.querySelector('label'); if(l) l.textContent=M_('Cibles'); /* Mars : pas d’événement à suivre, seules « Mars observable » et « Nuit entière » ont un sens */ document.querySelectorAll('#rangeSel option').forEach(o=>{ if(!/^(obs|night)$/.test(o.value)) o.remove(); }); }
  for(const id of ['fDT','fSat','fDf']){ const el=document.getElementById(id); if(el&&el.closest('.fgroup')) el.closest('.fgroup').style.display='none'; }
  const sp=document.getElementById('spotPanel'); if(sp) sp.style.display='none';
  setTimeout(()=>{ const h1=document.querySelector('header h1'); if(h1) h1.textContent=mOut(Date.now())&&Date.now()>MD.e.t0?M_('Mars {0} — phase, face nocturne et méridien central',seasonOf('mars',Date.now())):M_('Mars 2026-2027 — phase, face nocturne, méridien central et campagne aurores et nuages'); },0);
  const hs=document.querySelector('header .sub'); if(hs) hs.innerHTML=M_('Phase et face nocturne visible, méridien central, zone à aurores, saison martienne (Ls), météo dans la direction de Mars et bulletin d’alerte de la campagne')+' · '+M_('visibilité calculée pour')+' <b class="siteName"></b> (<span id="siteCoord"></span>) · '+M_('heures en')+' <b id="tzName"></b>';
}
