/* ---------- géométrie : recouvrement de disques ---------- */
function overlap(r1,r2,d){ if(d>=r1+r2) return 0; if(d<=Math.abs(r1-r2)) return Math.PI*Math.min(r1,r2)**2;
  const a=r1*r1*Math.acos((d*d+r1*r1-r2*r2)/(2*d*r1)), b=r2*r2*Math.acos((d*d+r2*r2-r1*r1)/(2*d*r2));
  const c=0.5*Math.sqrt((-d+r1+r2)*(d+r1-r2)*(d-r1+r2)*(d+r1+r2)); return a+b-c; }
function ffrac(i,j){ const fi=10**(-0.4*VMAG[i]), fj=10**(-0.4*VMAG[j]); return fj/(fi+fj); }
function frameAt(e,m){ // m minutes depuis le milieu (géométrie)
  if(e.k==='OC'&&e.t1&&e.t2){ const K=ocMap(e); if(K) m=K[0]+(m-K[1])*K[2]; }
  return frameRaw(e,m); }
/* Occultation : la géométrie des images est recalée sur les heures IMCCE (premier et dernier contact = t1 et t2),
   car le contact calculé par les images peut différer de quelques dizaines de secondes. */
function ocMap(e){ if(e._om!==undefined) return e._om; e._om=null; const D=RKM[e.a]+RKM[e.b], d=m=>{ const f=frameRaw(e,m); return Math.hypot(f[0],f[1]); };
  let c1=null,c2=null; for(let m=-e.half;m<=e.half;m+=0.01){ if(d(m)<=D){ c1=m; break; } } for(let m=e.half;m>=-e.half;m-=0.01){ if(d(m)<=D){ c2=m; break; } }
  const m1=(e.t1-e.tm)/60000, m2=(e.t2-e.tm)/60000; if(c1!=null&&c2!=null&&c2>c1&&m2>m1&&c1>-e.half+0.02&&c2<e.half-0.02) e._om=[c1,m1,(c2-c1)/(m2-m1)]; return e._om; }
function frameRaw(e,m){
  const f=e.fr, k=m+e.half, i=Math.max(0,Math.min(f.length-2,Math.floor(k))), u=Math.max(0,Math.min(1,k-i));
  return [f[i][0]+(f[i+1][0]-f[i][0])*u, f[i][1]+(f[i+1][1]-f[i][1])*u];
}
function lossAt(e,m){
  const [dx,dy]=frameAt(e,m), d=Math.hypot(dx,dy);
  if(e.k==='OC') return overlap(RKM[e.a],RKM[e.b],d)/(Math.PI*RKM[e.b]**2)*ffrac(e.a,e.b);
  // éclipse : intégration sur le disque de la cible
  const rt=RKM[e.b], rs=RKM[e.a], th=e.th, al=rs/e.dz, sa=Math.PI*th*th; const n=22; let tot=0,lost=0;
  if(d>rt+e.rp) return 0;
  for(let ix=0;ix<n;ix++)for(let iy=0;iy<n;iy++){ const x=-rt+(ix+.5)*2*rt/n, y=-rt+(iy+.5)*2*rt/n; if(x*x+y*y>rt*rt) continue; tot++;
    const rho=Math.hypot(x-dx,y-dy); lost+=overlap(th,al,rho/e.dz)/sa; }
  return lost/tot;
}

/* ---------- Grande Tache Rouge ---------- */
function cm2(jd){ const r=Math.PI/180, d=jd-2451545.0;
 const V=172.74+0.00111588*d, M=357.529+0.9856003*d, N=20.020+0.0830853*d+0.329*Math.sin(V*r), J=66.115+0.9025179*d-0.329*Math.sin(V*r);
 const A=1.915*Math.sin(M*r)+0.020*Math.sin(2*M*r), B=5.555*Math.sin(N*r)+0.168*Math.sin(2*N*r), K=J+A-B;
 const R=1.00014-0.01671*Math.cos(M*r)-0.00014*Math.cos(2*M*r), rr=5.20872-0.25208*Math.cos(N*r)-0.00611*Math.cos(2*N*r);
 const D=Math.sqrt(rr*rr+R*R-2*rr*R*Math.cos(K*r)), psi=Math.asin(R/D*Math.sin(K*r))/r;
 let w1=210.98+877.8169088*(d-D/173)+psi-B; let w2=187.23+870.1869088*(d-D/173)+psi-B;
  let C=57.2958*(2*rr*D+R*R-rr*rr-D*D)/(4*rr*D); if(Math.sin(K*r)>0) C=-C; w1+=C; w2+=C;
 return [((w1%360)+360)%360, ((w2%360)+360)%360];
}

function cmII(ts){ return cm2(ts/86400000+2440587.5+69.184/86400)[1]; }
// Valeurs par défaut saisies en Système III (mesures sur cartes ALPO-Japan / WinJUPOS, 2 sept. – 5 déc. 2026), converties en Système II
// avec la même relation que cmSys() : L3 − L2 = −118° le 10 déc. 2025, +0,26667°/jour ; DL2 = DL3 − 8,0°/30 j
const DEFV=20261220;
const wrapD=a=>((a%360)+540)%360-180;
function fromL3(L3,DL3,t0,extra){ const d=-118+0.26667*((t0-Date.UTC(2025,11,10,12))/86400000);
  return Object.assign({L0:((L3-d)%360+360)%360,t0:t0,drift:DL3-8.0*30.4375/30,v:DEFV},extra); }
// GTR : passé = mesures (table GRS_TAB, dont 49 cartes ALPO-Japan de sept. à déc. 2026) ; à partir du 9 déc. 2026, modèle linéaire :
// L3 = 83,8° le 26 déc. 2026 (0 h TU), dérive +0,35°/jour en L3 (ajustement des cartes ALPO depuis le 15 oct. : 0,348 ± 0,006°/j, 83,7° le 26/12 ;
// photo de P. Casquinha du 26/12 : 83,3°). Latitude : 22,4° S (49 cartes ALPO, centre de l’ovale : 22,43° ± 0,06°).
const GRS_LAT=-22.4;
const GRSV='20261227b', GRS_OLDS=[fromL3(75.0,0.310*30.4375,Date.UTC(2026,11,1)),fromL3(83.8,0.310*30.4375,Date.UTC(2026,11,26))];
const GRS_DEF=fromL3(83.8,0.350*30.4375,Date.UTC(2026,11,26),{show:true,v:GRSV});
let GRS=Object.assign({},GRS_DEF);
/* un réglage enregistré est gardé s'il est de la version actuelle, ou s'il avait été modifié par la personne (différent des anciens réglages par défaut) */
try{ const s=JSON.parse(localStorage.getItem('phemuGRS2')||'null');
  if(s&&s.v===GRSV) GRS=Object.assign(GRS,s);
  else if(s&&typeof s.L0==='number'&&!GRS_OLDS.some(O=>Math.abs(wrapD(s.L0+s.drift*(Date.UTC(2026,11,26)-s.t0)/(30.4375*DAY)-(O.L0+O.drift*(Date.UTC(2026,11,26)-O.t0)/(30.4375*DAY))))<=0.05&&Math.abs(s.drift-O.drift)<=1e-6)) GRS=Object.assign(GRS,s,{v:GRSV,custom:true});
  else if(s&&typeof s.show==='boolean') GRS.show=s.show; }catch(_){}
function saveGRS(){ try{localStorage.setItem('phemuGRS2',JSON.stringify(GRS));}catch(_){} }
/* Passé : longitudes mesurées (JUPOS, via le fichier grs_lon.txt de Guide / Project Pluto ; Système II, non ramenées à 0–360°), interpolées ;
   puis cartes ALPO-Japan de 2026-27 ; entre deux mesures, interpolation linéaire, et après la dernière (8 déc. 2026), raccord au modèle le 9 déc. */
const GRS_TAB=[[2015,1,1,226],[2015,5,1,227],[2015,12,1,236],[2016,4,1,244],[2016,9,1,253],[2016,12,1,258],[2017,8,1,276],[2017,10,1,280],[2018,4,1,288],[2018,6,1,288],[2018,11,1,296],[2019,1,1,300],[2019,5,1,309],[2019,7,1,313],[2019,9,1,315],[2019,11,1,320],[2020,4,1,330],[2020,8,1,339],[2020,12,1,347],[2021,4,1,357],[2021,9,1,362],[2021,12,1,365],[2022,5,1,374],[2022,11,1,386],[2024,1,1,410],[2024,10,1,421],[2025,12,1,439],
  /* 2026-27 : moyennes par quinzaine de 49 mesures sur les cartes cylindriques de S. Mizumoto (ALPO-Japan, System III ramené en System II), sept. – déc. 2026 */
  [2026,9,8,453.7],[2026,9,22,454.4],[2026,10,8,454.7],[2026,10,24,455.3],[2026,11,8,456.0],[2026,11,22,457.6],[2026,12,8,458.8]].map(r=>[Date.UTC(r[0],r[1]-1,r[2]),r[3]]);
const GRS_FIT0=Date.UTC(2026,11,9), BA_FROM=Date.UTC(2026,8,1);
function grsModel(ts){ return GRS.L0+GRS.drift*(ts-GRS.t0)/(30.4375*DAY); }
function grsL(ts){ let v;
  if(ts>=GRS_FIT0||GRS.custom) v=grsModel(ts);   /* réglage personnel : son modèle linéaire partout, sans la table */
  else { const T=GRS_TAB, n=T.length; let pts=T.concat([[GRS_FIT0,null]]); const mF=grsModel(GRS_FIT0), last=T[n-1][1], kF=last+((((mF-last)%360)+540)%360-180);
    pts[n]=[GRS_FIT0,kF]; if(ts<=pts[0][0]) v=pts[0][1]; else { let i=0; while(i<pts.length-2&&ts>pts[i+1][0]) i++; const [a,va]=pts[i],[b,vb]=pts[i+1]; v=va+(vb-va)*(ts-a)/(b-a); } }
  return ((v%360)+360)%360; }
const wrap180=a=>((a+540)%360)-180;
function grsTransit(ts){ // passage au méridien central le plus proche
  const dl=wrap180(grsL(ts)-cmII(ts)); return ts+dl/870.27*DAY; }
/* ---------- ovale BA et objet personnalisé ---------- */
// Ovale BA : dérive −0,135°/jour en L3 (25 mesures, 2 sept. – 5 déc. 2026, cartes ALPO-Japan / WinJUPOS ; confirmée par 37 cartes ALPO-Japan de S. Mizumoto,
// sept. – déc. 2026 : −0,141 ± 0,007°/j) ; position recalée le 27 déc. 2026 à L3 = 136,2° le 26 déc. (ajustement de ces cartes depuis le 15 oct. : 136,2° ± 0,6°),
// soit +1,3° sur le réglage du 20 déc. ; latitude 33,5° S (BAA)
const BAV='20261227b', BA_OLDS=[fromL3(136.4,-0.135*30.4375,Date.UTC(2026,11,15),{lat:-33.5}),fromL3(136.2,-0.135*30.4375,Date.UTC(2026,11,26),{lat:-33.5})];
/* 27/12/2026 : ajustement sur 35 cartes ALPO-Japan (sept.–déc., carte du 25/12 comprise) : 135,8° le 26/12, −0,143°/j */
const BA_DEF=fromL3(135.8,-0.143*30.4375,Date.UTC(2026,11,26),{lat:-33.5,show:true,v:BAV});
/* objets personnalisés : jusqu'à 5 (OBJ = le premier, clé historique), chacun avec sa couleur */
const OBJK=['OBJ','OBJ2','OBJ3','OBJ4','OBJ5'], SPOTK=['BA',...OBJK], isObj=f=>/^OBJ/.test(f||'');
const OBJC={OBJ:['#5ad1ff','#9fe6ff'],OBJ2:['#7ee081','#b8f0b9'],OBJ3:['#ff8fd8','#ffc4ec'],OBJ4:['#ffd166','#ffe6a8'],OBJ5:['#b39dff','#d8ccff']};
const objCol=(f,light)=>(OBJC[f]||OBJC.OBJ)[light?1:0];
let SPOTS={BA:Object.assign({},BA_DEF),OBJ:null,OBJ2:null,OBJ3:null,OBJ4:null,OBJ5:null};
try{ const s=JSON.parse(localStorage.getItem('phemuSpots')||'null'); if(s){ if(s.BA&&s.BA.v===BAV) SPOTS.BA=Object.assign(SPOTS.BA,s.BA);
  else if(s.BA&&typeof s.BA.L0==='number'&&BA_OLDS.every(O=>Math.abs(wrapD(s.BA.L0+s.BA.drift*(Date.UTC(2026,11,26)-s.BA.t0)/(30.4375*DAY)-(O.L0+O.drift*(Date.UTC(2026,11,26)-O.t0)/(30.4375*DAY))))>0.05||Math.abs(s.BA.drift-O.drift)>1e-6||Math.abs((+s.BA.lat)-O.lat)>1e-6)) SPOTS.BA=Object.assign(SPOTS.BA,s.BA,{v:BAV});
  else if(s.BA&&typeof s.BA.show==='boolean') SPOTS.BA.show=s.BA.show; OBJK.forEach(k=>{ if(s[k]) SPOTS[k]=s[k]; }); } }catch(_){}
let OBJSEL=OBJK.find(k=>SPOTS[k])||'OBJ';   // objet affiché dans le formulaire
function saveSpots(){ try{ localStorage.setItem('phemuSpots',JSON.stringify(SPOTS)); }catch(_){} }
const escH=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
function spotName(f){ return f==='BA'?t('Ovale BA'):(SPOTS[f]&&SPOTS[f].name)||(f==='OBJ'?t('Objet'):t('Objet {0}',OBJK.indexOf(f)+1)); }
function spotLon(f,ts){ const S=SPOTS[f]; return ((S.L0+S.drift*(ts-S.t0)/(30.4375*DAY))%360+360)%360; }
function spotTransit(f,ts){ const dl=wrap180(spotLon(f,ts)-cmII(ts)); return ts+dl/870.27*DAY; }
// Système de longitudes affiché/saisi (calculs internes en Système II) : III par défaut
// Saturne : calculs internes en Système III, affichage en Système I, II ou III (UAI : 844,3 / 812,0 / 810,7939024 °/jour)
const LSKEY=SATURNE?'pevSatLsys':'phemuLsys', SATR=[0,844.3,812.0,810.7939024];
let LSYS=3; try{ const v=localStorage.getItem(LSKEY); if(v==='2'||v==='3'||(SATURNE&&v==='1')) LSYS=+v; }catch(_){}
const D3M=8.0*30.4375/30;                       // DL3 − DL2 en °/mois
const d23=ts=>cmSys(ts,3)-cmII(ts);
const nrm=v=>((v%360)+360)%360;
function lonOut(L2,ts){ if(SATURNE) return nrm(L2+cmSys(ts,LSYS)-cmSys(ts,3)); return LSYS===3?nrm(L2+d23(ts)):L2; }
function lonIn(L,ts){ if(SATURNE) return nrm(L-cmSys(ts,LSYS)+cmSys(ts,3)); return LSYS===3?nrm(L-d23(ts)):L; }
function drOut(d2){ if(SATURNE) return d2+(SATR[LSYS]-SATR[3])*30.4375; return LSYS===3?d2+D3M:d2; }
function drIn(d){ if(SATURNE) return d-(SATR[LSYS]-SATR[3])*30.4375; return LSYS===3?d-D3M:d; }
const SYSN=()=>LSYS===3?t('Système III'):LSYS===1?t('Système I'):t('Système II'), SYSS=()=>LSYS===3?t('Syst. III'):LSYS===1?t('Syst. I'):t('Syst. II'), LTAG=()=>'L'+LSYS;
// méridiens centraux des Systèmes I et III à partir du Système II
function cmSys(ts,sys){ const d=ts/86400000+2440587.5+69.184/86400-2451545, c2=cmII(ts);
  if(sys===1) return ((c2+23.75+7.63*d)%360+360)%360;          // Meeus, ch. 43 : ω1 − ω2
  if(sys===3) return ((c2-118+0.26667*((ts-Date.UTC(2025,11,10,12))/DAY))%360+360)%360; // BAA : L3 − L2 = −118° le 10 déc. 2025, DL3 = DL2 + 8,0°/30 j
  return c2; }
// vent zonal (m/s, Système III, vers l'est +) → dérive en Système II (°/mois)
function windToDrift(u,lat){ const re=71492e3, rp=66854e3, tg=Math.tan(lat*Math.PI/180), rho=re/Math.sqrt(1+(rp*rp)/(re*re)*tg*tg);
  const dl3=-u*86400*30/rho*180/Math.PI; return (dl3-8.0)*30.4375/30; }
function drawGRS(x,cx,cy,R,ts){
  drawGRS0(x,cx,cy,R,ts);
  const force=cur&&cur.f;
  for(const f of SPOTK){ const S=SPOTS[f]; if(!S||!(S.show||force===f)) continue; if(f==='BA'&&ts<BA_FROM) continue; /* pas de mesures de BA avant sept. 2026 dans la page */
    const st=f==='BA'?{a:3.6,b:2.6,fill:'rgba(236,196,170,.9)',str:'rgba(150,80,60,.85)',lab:'BA',col:'#f5dcc0',dash:'rgba(255,225,200,.95)'}
                      :{a:2.2,b:2.0,fill:'rgba(15,15,20,.92)',str:objCol(f),lab:spotName(f),col:objCol(f,1),dash:objCol(f)};
    drawSpotShape(x,cx,cy,R,ts,spotLon(f,ts),S.lat,st); }
}
function drawSpotShape(x,cx,cy,R,ts,L,lat,st){
  const w=cmII(ts), r=Math.PI/180; if(Math.cos((w-L)*r)<-0.15) return;
  const P=(lon,la)=>{ let dl=wrap180(w-lon); if(dl>90) dl=90; if(dl<-90) dl=-90; const b=Math.atan(Math.tan(la*r)/FLAT); return [cx+Math.cos(b)*Math.sin(dl*r)*R, cy-Math.sin(b)/FLAT*R]; };
  x.save(); x.beginPath(); x.ellipse(cx,cy,R,R/FLAT,0,0,7); x.clip(); x.beginPath();
  for(let k=0;k<=48;k++){ const th=k/48*2*Math.PI; const [X,Y]=P(L+st.a*Math.cos(th),lat+st.b*Math.sin(th)); k?x.lineTo(X,Y):x.moveTo(X,Y); }
  x.closePath(); if(REAL&&TEX.j){ x.setLineDash([3/ZS,2/ZS]); x.strokeStyle=st.dash; x.lineWidth=1.3/ZS; x.stroke(); x.setLineDash([]); }
  else { x.fillStyle=st.fill; x.fill(); x.strokeStyle=st.str; x.lineWidth=1.2/ZS; x.stroke(); } x.lineWidth=1; x.restore();
  if(Math.cos((w-L)*r)>0.05) sideLabel(x,P,cx,L,lat,st.a,st.lab,st.col,'bold 11px system-ui');
}
/* étiquette posée à côté de l'ovale, à sa latitude, du côté du centre du disque : jamais sous l'ovale, où elle se confondait avec l'objet voisin (GTR / BA) */
function sideLabel(x,P,cx,L,lat,a,txt,col,font){ const [X0]=P(L,lat), left=X0>cx; const [X,Y]=P(L+(left?a:-a),lat); label(x,txt,X,Y,col,font,left?'right':'left',left?-5:5); }
function drawGRS0(x,cx,cy,R,ts){
  if(!GRS.show) return;
  const w=cmII(ts), L=grsL(ts), r=Math.PI/180;
  if(Math.cos((w-L)*r)<-0.15) return;
  const P=(lon,lat)=>{ let dl=wrap180(w-lon); if(dl>90) dl=90; if(dl<-90) dl=-90;
    const b=Math.atan(Math.tan(lat*r)/FLAT); return [cx+Math.cos(b)*Math.sin(dl*r)*R, cy-Math.sin(b)/FLAT*R]; };
  x.save(); x.beginPath(); x.ellipse(cx,cy,R,R/FLAT,0,0,7); x.clip();
  x.beginPath();
  for(let k=0;k<=56;k++){ const th=k/56*2*Math.PI; const [X,Y]=P(L+5.85*Math.cos(th),GRS_LAT+4.25*Math.sin(th)); k?x.lineTo(X,Y):x.moveTo(X,Y); }
  x.closePath(); if(REAL&&TEX.j){ x.setLineDash([3/ZS,2/ZS]); x.strokeStyle='rgba(255,170,140,.9)'; x.lineWidth=1.2/ZS; x.stroke(); x.setLineDash([]); x.lineWidth=1; }
  else { x.fillStyle='rgba(196,96,64,.82)'; x.fill(); x.strokeStyle='rgba(110,40,28,.75)'; x.lineWidth=1.2/ZS; x.stroke(); x.lineWidth=1; }
  x.restore();
  if(Math.cos((w-L)*r)>0.05) sideLabel(x,P,cx,L,GRS_LAT,5.85,t('GTR'),'#ffb39c','bold 11.5px system-ui');
}

