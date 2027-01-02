/* ===================== Planetary Events — Saturne ===================== */
(()=>{

/* ---------- Saturne : géométrie (globe, anneaux, satellites, Soleil) ----------
   Repère ICRF, unités : rayon équatorial de Saturne (60 268 km).
   Saturne : table DE421 journalière (vecteurs Terre→Saturne et Soleil→Saturne, temps de lumière compris).
   Satellites : positions IMCCE (NOE-6-2018) en polynômes de Tchebychev, un fichier par saison. */
const SK={RE:60268, RP:54364, AU:149597870.7, C_AU_S:499.00478384, TT:69184};
SK.BP=SK.RP/SK.RE;
/* satellites : nom, rayon (km), albédo géométrique (pour l'éclat dessiné) */
const SSAT=[null,
  {n:'Mimas',r:198.2,al:0.96},{n:'Encelade',r:252.1,al:1.38},{n:'Téthys',r:531.1,al:1.23},{n:'Dioné',r:561.4,al:1.0},
  {n:'Rhéa',r:763.8,al:0.95},{n:'Titan',r:2574.7,al:0.22},{n:'Hypérion',r:135,al:0.3},{n:'Japet',r:734.5,al:0.4}];
/* anneaux : profil radial d'épaisseur optique normale mesuré par Cassini (UVIS, occultation de bêta Centauri, 2008, pas de 20 km),
   lissé en plusieurs niveaux de détail (60 à 6000 km) selon la taille d'un pixel ; albédo des particules, couleur et ampleur du pic
   d'opposition par région (Déau et al. 2009 : A ≈ 1,45 anneau C, 1,25 anneau B, 1,47 division de Cassini, 1,39 anneau A). */
const SRP=(()=>{ try{ const j=pevJ('rtau'); if(!j) return null; const bin=atob(j.b), n=j.n, base=new Float32Array(n);
  for(let i=0;i<n;i++) base[i]=(bin.charCodeAt(2*i)|bin.charCodeAt(2*i+1)<<8)/j.sc;
  const L=[base], W=[3,10,30,100,300], cs=new Float64Array(n+1); for(let i=0;i<n;i++) cs[i+1]=cs[i]+Math.exp(-base[i]);
  for(const w of W){ const a=new Float32Array(n); for(let i=0;i<n;i++){ const lo=Math.max(0,Math.min(n-w,i-(w>>1))), hi=lo+w; a[i]=-Math.log(Math.max(1e-6,(cs[hi]-cs[lo])/w)); } L.push(a); }
  return {r0:j.r0, dr:j.dr, n, L, Wkm:[20,60,200,600,2000,6000]}; }catch(e){ console.error(e); return null; } })();
/* couleur des anneaux selon la distance (profil de couleur de Björn Jónsson, d'après une image Cassini, tel que fourni avec Stellarium) */
const SRC=(()=>{ try{ return pevJ('rcol'); }catch(e){ return null; } })();
function ringCol(km){ if(!SRC) return [0.92,0.89,0.85]; const n=SRC.c.length/3, x=Math.max(0,Math.min(n-1.001,(km-SRC.r0)/(SRC.r1-SRC.r0)*n-0.5)), i=Math.floor(x), u=x-i, C=SRC.c;
  return [0,1,2].map(k=>((C[3*i+k]*(1-u)+C[3*i+3+k]*u)/1000)*0.92); }
/* éclat des anneaux : profils de Björn Jónsson (face éclairée vue du côté du Soleil, face non éclairée, couleur), d'après Voyager et Cassini */
const SBJ=(()=>{ try{ const j=pevJ('rbjj'); if(!j) return null; const dec=b=>{ const s=atob(b), n=s.length>>1, a=new Float32Array(n); for(let i=0;i<n;i++) a[i]=(s.charCodeAt(2*i)|s.charCodeAt(2*i+1)<<8)/60000; return a; };
  const lev=a=>{ const n=a.length, cs=new Float64Array(n+1); for(let i=0;i<n;i++) cs[i+1]=cs[i]+a[i]; const L=[a]; for(const w of [3,10,30,100,300]){ const b=new Float32Array(n); for(let i=0;i<n;i++){ const lo=Math.max(0,Math.min(n-w,i-(w>>1))); b[i]=(cs[lo+w]-cs[lo])/w; } L.push(b); } return L; };
  const c=dec(j.c); for(let i=0;i<c.length;i++) c[i]*=2; return {r0:j.r0,dr:j.dr,n:j.n,BS:lev(dec(j.bs)),UN:lev(dec(j.un)),C:c}; }catch(e){ console.error(e); return null; } })();
SK.RIN=74490/SK.RE; SK.ROUT=136775/SK.RE; let RLEV=0;
const RREG=[ {a:74490,b:91980,alb:0.42,c:[0.80,0.78,0.76],amp:1.45,nm:'C'}, {a:91980,b:99000,alb:0.52,c:[0.94,0.90,0.85],amp:1.25,nm:'B'},
  {a:99000,b:117580,alb:0.60,c:[0.95,0.91,0.86],amp:1.25,nm:'B'}, {a:117580,b:122050,alb:0.42,c:[0.82,0.81,0.79],amp:1.47,nm:'Cassini'},
  {a:122050,b:136775,alb:0.56,c:[0.89,0.87,0.83],amp:1.39,nm:'A'} ];
function ringAt(rho){ if(rho<SK.RIN||rho>SK.ROUT||!SRP) return null; const km=rho*SK.RE, x=(km-SRP.r0)/SRP.dr, i=Math.max(0,Math.min(SRP.n-2,Math.floor(x))), u=x-i, A=SRP.L[RLEV];
  const tau=A[i]+(A[i+1]-A[i])*u; if(tau<=0.002) return null; let g=RREG[0]; for(const q of RREG) if(km>=q.a) g=q;
  const alb=g.nm==='A'&&km>133000?g.alb-0.08*(km-133000)/3775:g.alb;
  /* anneau B : éclat de la face éclairée croissant avec l'épaisseur optique même quand il est opaque (diffusion multiple), d'où ses bandes */
  let br=g.nm==='B'?alb*(0.72+0.28*Math.min(1,tau/4.5)):alb, un=null, c=ringCol(km);
  if(SBJ){ const y=(km-SBJ.r0)/SBJ.dr, k=Math.max(0,Math.min(SBJ.n-2,Math.floor(y))), v=y-k, P=SBJ.BS[RLEV], Q=SBJ.UN[RLEV], C=SBJ.C;
    br=P[k]+(P[k+1]-P[k])*v; un=Q[k]+(Q[k+1]-Q[k])*v; c=[0,1,2].map(q=>C[3*k+q]+(C[3*k+3+q]-C[3*k+q])*v); }
  return {tau,br,un,c,amp:g.amp,nm:g.nm}; }
/* ---------- table journalière de Saturne ---------- */
const STAB=(()=>{ try{ const j=pevJ('stab'); if(!j) return null; const bin=atob(j.b), u8=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) u8[i]=bin.charCodeAt(i);
  const a=new Int32Array(u8.buffer), n=j.n, O={t0:j.t0,step:j.step,n}; j.keys.forEach((k,r)=>{ const f=new Float64Array(n), sc=j.sc[r]; let c=0; for(let i=0;i<n;i++){ c+=a[r*n+i]; f[i]=c/sc; } O[k]=f; }); return O; }catch(e){ console.error(e); return null; } })();
function stI(k,ts){ const L=STAB, x=(ts-L.t0)/L.step, i=Math.max(0,Math.min(L.n-2,Math.floor(x))), u=x-i, a=L[k][i], b=L[k][i+1]; return a+(b-a)*u; }
/* interpolation quadratique des vecteurs (précision < 1e-9 ua sur un jour) */
function stQ(k,ts){ const L=STAB, x=(ts-L.t0)/L.step, i=Math.max(1,Math.min(L.n-2,Math.round(x))), u=x-i, a=L[k][i-1], b=L[k][i], c=L[k][i+1]; return b+u*(c-a)/2+u*u*(a-2*b+c)/2; }
const V3={dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], cr:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
  n:a=>{ const l=Math.hypot(a[0],a[1],a[2]); return [a[0]/l,a[1]/l,a[2]/l]; }, s:(a,k)=>[a[0]*k,a[1]*k,a[2]*k], add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], len:a=>Math.hypot(a[0],a[1],a[2])};
/* pôle de Saturne (UAI 2015) */
function satPole(ts){ const T=((ts+SK.TT)/86400000+2440587.5-2451545)/36525, a=(40.589-0.036*T)*Math.PI/180, d=(83.537-0.004*T)*Math.PI/180;
  return [Math.cos(d)*Math.cos(a),Math.cos(d)*Math.sin(a),Math.sin(d)]; }
/* méridien origine du Système III (UAI) : W = 38,90° + 810,7939024° par jour */
function satW(ts){ return ((38.90+810.7939024*((ts+SK.TT)/86400000+2440587.5-2451545))%360+360)%360; }
/* ---------- positions des satellites (fichier de saison) ---------- */
const SPOS={};  /* lab → {S, I32} */
function sposAt(P,s,ttms){ const m=P.S.pos.b[s-1], L=m.L*86400000, k=Math.floor((ttms-P.S.pos.T0)/L); if(k<0||k>=m.n) return null;
  const x=((ttms-P.S.pos.T0)-k*L)/L*2-1, N=m.N, o=m.o+k*3*(N+1), A=P.I32, r=[0,0,0];
  for(let j=0;j<3;j++){ let b0=0,b1=0,b2; const ob=o+j*(N+1); for(let q=N;q>=0;q--){ b2=b1; b1=b0; b0=2*x*b1-b2+A[ob+q]; } r[j]=(b0-b1*x)/SK.RE; }  /* Clenshaw : c0 + Σ ck Tk(x) */
  return r; }
/* ---------- géométrie à un instant ----------
   w : direction Terre→Saturne ; e, nn : est et nord sur le ciel ; p : pôle ; sd : direction Saturne→Soleil ; B, Bs : élévations Terre et Soleil sur le plan des anneaux */
function satGeom(ts,P,cal){ const g=[stQ('kx',ts),stQ('ky',ts),stQ('kz',ts)], h=[stQ('hx',ts),stQ('hy',ts),stQ('hz',ts)], D=V3.len(g), w=V3.s(g,1/D), tau=D*SK.C_AU_S*1000;
  const e=V3.n(V3.cr([0,0,1],w)), nn=V3.cr(w,e), p=satPole(ts-tau), sd=V3.n(V3.s(h,-1)), B=Math.asin(-V3.dot(w,p)), Bs=Math.asin(V3.dot(sd,p));
  const sz=Math.atan(SK.RE/(D*SK.AU))*206264.806;  /* rayon équatorial apparent (″) */
  const PA=Math.atan2(V3.dot(p,e),V3.dot(p,nn));     /* angle de position du pôle nord (vers l'est) */
  const ph=Math.acos(Math.max(-1,Math.min(1,V3.dot(V3.s(w,-1),sd))));  /* angle de phase */
  const G={ts,w,e,nn,p,sd,B,Bs,D,tau,sz,PA,ph,Dsun:V3.len(h),sat:[null]};
  G.shd=[null]; if(P) for(let s=1;s<=8;s++){ const db=cal?warpAt(cal.body[s],ts):0, dh=cal?warpAt(cal.shd[s],ts):0; G.sat[s]=rawSat(P,s,ts-db,G); G.shd[s]=dh===db?G.sat[s]:rawSat(P,s,ts-dh,G); }
  return G; }
/* projection d'un point (rayons de Saturne) sur le ciel : x vers l'ouest (droite, nord en haut), y vers le nord, z profondeur (positif = au-delà de Saturne) */
function skyXY(G,r){ return [-V3.dot(r,G.e),V3.dot(r,G.nn),V3.dot(r,G.w)]; }
/* rayon issu du point du ciel (x,y), profondeur t : r = -x e + y n + t w */
function rayPt(G,x,y,t){ return [-x*G.e[0]+y*G.nn[0]+t*G.w[0],-x*G.e[1]+y*G.nn[1]+t*G.w[1],-x*G.e[2]+y*G.nn[2]+t*G.w[2]]; }
/* intersection d'une droite (o + t d) avec l'ellipsoïde de Saturne : renvoie [t1,t2] ou null */
function ellHit(G,o,d){ const p=G.p, ip=1/(SK.BP*SK.BP), oz=V3.dot(o,p), dz=V3.dot(d,p);
  const A=V3.dot(d,d)+dz*dz*(ip-1), Bq=2*(V3.dot(o,d)+oz*dz*(ip-1)), Cq=V3.dot(o,o)+oz*oz*(ip-1)-1, Dl=Bq*Bq-4*A*Cq; if(Dl<0) return null;
  const q=Math.sqrt(Dl); return [(-Bq-q)/(2*A),(-Bq+q)/(2*A)]; }
/* transmission de la lumière solaire au point r : globe, anneaux (pente comprise), satellites (ombres) */
function sunTrans(G,r,skip,noGlobe,self){ const s=G.sd; if(!noGlobe){ const h=ellHit(G,r,s); if(h&&h[1]>1e-6) return 0; }
  let T=1; const rz=V3.dot(r,G.p), sz=V3.dot(s,G.p);
  if(Math.abs(sz)>1e-9){ const t=-rz/sz; if(t>1e-6){ const q=V3.add(r,V3.s(s,t)), ri=ringAt(V3.len(q)); if(ri&&!skip) T*=Math.exp(-ri.tau/Math.abs(sz)); } }
  const SH=G.shd||G.sat; for(let k=1;k<=8;k++){ const m=SH[k]; if(!m||k===self) continue; const v=V3.sub(m,r), t=V3.dot(v,s); if(t<=0) continue;
    const d=V3.len(V3.sub(v,V3.s(s,t))), R=SSAT[k].r/SK.RE, pen=t*0.0046542/(G.Dsun||9.5);  /* pénombre : rayon apparent du Soleil × distance */
    if(d<R+pen) T*=Math.max(0,Math.min(1,(d-(R-pen))/(2*pen+1e-9))); }
  return T; }

/* ---------- Saturne : rendu par lancer de rayons (globe aplati, anneaux, ombres exactes) ----------
   opt : {px: rayon équatorial en pixels, flipX, flipY, tex: {w,h,data} carte cylindrique (longitude planétographique), rot: longitude du méridien central (°)} */
function satShadeGlobe(G,r,opt){
  const p=G.p, z=V3.dot(r,p), ip=1/(SK.BP*SK.BP), nrm=V3.n(V3.add(r,V3.s(p,z*(ip-1))));
  const mu0=V3.dot(nrm,G.sd), mu=-V3.dot(nrm,G.w);
  /* couleur de surface : carte (lat planétographique, longitude Système III) ou bandes par défaut */
  const lat=Math.asin(Math.max(-1,Math.min(1,V3.dot(nrm,p))));
  let col=satSurf(G,r,lat,opt);
  if(mu0<=0) return [col[0]*0.004,col[1]*0.004,col[2]*0.005];   /* nuit : à peine éclairée par les anneaux */
  const T=sunTrans(G,r,null), k=0.86, I=Math.pow(mu0,k)*Math.pow(Math.max(mu,1e-3),k-1);
  /* lumière renvoyée par la face éclairée des anneaux sur l'hémisphère tourné vers eux (faible) */
  const rs=Math.sign(G.Bs)*z>0?0:0.025*Math.max(0,-Math.sign(G.Bs)*V3.dot(nrm,p));
  const L=I*(0.06+0.94*T)*(T<1?1:1)+rs;
  const Lt=I*T+rs;
  return [col[0]*Lt,col[1]*Lt,col[2]*Lt]; }
/* effet d'opposition des anneaux (effet Seeliger), relatif à une phase de 3° :
   loi en logarithme de la phase au-delà de 0,25° (Salo et French 2010, observations HST : I(0,5°)/I(6°) ≈ 1,25–1,4 pour une ouverture de 26°,
   1,5–1,75 pour 4,5°), plus le pic étroit de rétrodiffusion cohérente (demi-largeur ≈ 0,1–0,2°, Déau et al. 2009, Cassini). Le Soleil vu de
   Saturne mesure environ 0,03° de rayon : la phase ne descend pas en dessous. */
function ringPhase(G,amp){ const B=Math.min(26,Math.max(2,Math.abs(G.B)/RAD_R)), R05=1.32+(1.62-1.32)*(26-B)/21.5, c=(R05-1)/Math.log(12);
  const f=a=>{ a=Math.max(0.03,a); return (1+c*Math.log(6/Math.max(a,0.25)))*(1+(amp-1)*Math.exp(-a/0.29)); };
  return f(G.ph/RAD_R)/f(3); }
const RAD_R=Math.PI/180;
/* éclat de la face des anneaux vue d'ici : face éclairée (diffusion vers l'arrière) ou face sombre (lumière transmise) */
function satShadeRing(G,r,ri){
  const sz=V3.dot(G.sd,G.p), oz=-V3.dot(G.w,G.p), lit=sz*oz>0, mus=Math.abs(sz), muo=Math.abs(oz);
  const ts=ri.tau/Math.max(mus,1e-4), to=ri.tau/Math.max(muo,1e-4), op=1-Math.exp(-to);
  const T=sunTrans(G,r,ri);
  let I;
  if(ri.un!=null){ /* profils mesurés (B. Jónsson) ; correction de pente : une région peu dense paraît plus brillante vue en biais */
    const ref=1-Math.exp(-ri.tau*4), fac=Math.max(0.05,Math.min(1.6,(1-Math.exp(-ts-to))/Math.max(ref,1e-3)));
    I=lit?ri.br*0.64*fac:ri.un*0.22*Math.min(1,fac); }
  else if(lit) I=ri.br*(1-Math.exp(-ts-to))*mus/(mus+muo)*2.0;
  else I=ri.br*0.55*Math.min(1,ri.tau)*Math.exp(-ri.tau)*(Math.exp(-to)+Math.exp(-ts))*0.6;
  I*=T*ringPhase(G,ri.amp); const c=ri.c, kn=v=>v<0.75?v:0.75+0.25*(1-Math.exp(-(v-0.75)/0.25));   /* hautes lumières adoucies (comme le rendu WebGL) */
  return {c:[kn(c[0]*I),kn(c[1]*I),kn(c[2]*I)],op}; }
function satSurf(G,r,lat,opt){
  const T=opt&&opt.tex; if(T){ const p=G.p, ax=V3.n(V3.cr([0,0,1],p)), ay=V3.cr(p,ax);
    let lon=Math.atan2(V3.dot(r,ay),V3.dot(r,ax))*180/Math.PI-(opt.W||0); lon=((-lon%360)+360)%360;  /* longitude ouest */
    /* lecture bilinéaire de la carte (pas d'effet de pixels en zoomant) */
    const fx=(360-lon)/360*T.w-0.5, fy=Math.max(0,Math.min(T.h-1.001,(90-lat*180/Math.PI)/180*T.h-0.5)), x0=Math.floor(fx), y0=Math.floor(fy), ux=fx-x0, uy=fy-y0;
    const xa=((x0%T.w)+T.w)%T.w, xb=(xa+1)%T.w, ya=Math.max(0,y0), yb=Math.min(T.h-1,y0+1), D=T.data, a=(ya*T.w+xa)*4, b=(ya*T.w+xb)*4, c=(yb*T.w+xa)*4, d=(yb*T.w+xb)*4, o=[0,0,0];
    for(let k=0;k<3;k++) o[k]=((D[a+k]*(1-ux)+D[b+k]*ux)*(1-uy)+(D[c+k]*(1-ux)+D[d+k]*ux)*uy)/255;
    return o; }
  const d=lat*180/Math.PI, b=0.5+0.5*Math.cos(d*0.42*Math.PI/6), pol=1-0.12*Math.max(0,Math.min(1,(Math.abs(d)-62)/14));
  return [(0.86+0.06*b)*pol,(0.74+0.07*b)*pol,(0.52+0.06*b)*pol]; }
/* rendu dans un ImageData (w×h, centre cx,cy) */
function satRender(G,img,cx,cy,opt){
  const W=img.width,H=img.height,D=img.data,S=opt.px,fx=opt.flipX?-1:1,fy=opt.flipY?-1:1, gam=opt.gamma||0.85, gain=opt.gain||1.05;
  const box=SK.ROUT*1.02*S; { const kmpp=SK.RE/S; RLEV=0; while(RLEV<SRP.Wkm.length-1&&SRP.Wkm[RLEV]<kmpp*1.2) RLEV++; }
  for(let j=0;j<H;j++){ const y=-(j+0.5-cy)/S*fy;
    for(let i=0;i<W;i++){ const o=(j*W+i)*4;
      if(Math.abs(i+0.5-cx)>box||Math.abs(j+0.5-cy)>box){ D[o+3]=0; continue; }
      const x=(i+0.5-cx)/S*fx, q=rayPt(G,x,y,0), h=ellHit(G,q,G.w);
      /* anneaux : intersection avec le plan équatorial */
      const wz=V3.dot(G.w,G.p); let tr=null, ri=null, rr=null;
      if(Math.abs(wz)>1e-7){ tr=-V3.dot(q,G.p)/wz; rr=V3.add(q,V3.s(G.w,tr)); ri=ringAt(V3.len(rr)); }
      let c=null, a=0;
      if(h){ c=satShadeGlobe(G,V3.add(q,V3.s(G.w,h[0])),opt); a=1; }
      if(ri&&(!h||tr<h[0])){ const R=satShadeRing(G,rr,ri); if(c){ c=[c[0]*(1-R.op)+R.c[0],c[1]*(1-R.op)+R.c[1],c[2]*(1-R.op)+R.c[2]]; } else { c=R.c; a=Math.min(1,R.op*1.2+0.15); } }
      if(!c){ D[o+3]=0; continue; }
      const sc=a>0?1/a:1;
      D[o]=255*Math.pow(Math.min(1,c[0]*gain*sc),gam); D[o+1]=255*Math.pow(Math.min(1,c[1]*gain*sc),gam); D[o+2]=255*Math.pow(Math.min(1,c[2]*gain*sc),gam); D[o+3]=255*a; } }
  return img; }
/* état d'un satellite vu d'ici : position sur le ciel, devant/derrière, caché par le globe, transmission par les anneaux, éclairement */
function satMoonState(G,s){ const r=G.sat[s]; if(!r) return null; const [x,y,z]=skyXY(G,r), R=SSAT[s].r/SK.RE;
  const q=rayPt(G,x,y,0), h=ellHit(G,q,G.w);
  /* derrière le globe : part visible du disque (0 à 1), du premier au dernier contact (convention IMCCE) */
  const LW=limbGap(G,r,G.w), behind=z>LW.t, vis=behind?Math.max(0,Math.min(1,(LW.g+R)/(2*R))):1, hid=vis<=0.001;
  let tv=1; const wz=V3.dot(G.w,G.p);
  if(Math.abs(wz)>1e-7){ const tr=-V3.dot(q,G.p)/wz; if(tr<z){ const ri=ringAt(V3.len(V3.add(q,V3.s(G.w,tr)))); if(ri) tv=Math.exp(-ri.tau/Math.abs(wz)); } }  /* derrière les anneaux */
  /* dans l'ombre du globe : part éclairée du disque, du premier au dernier contact */
  const ms=V3.s(G.sd,-1), LS=limbGap(G,r,ms), shade=V3.dot(r,ms)>LS.t?Math.max(0,Math.min(1,(LS.g+R)/(2*R))):1;
  const sun=shade*sunTrans(G,r,null,true,s);
  return {x,y,z,R,hid,vis,tv,sun,front:!!h&&z<h[0]&&Math.hypot(x,y)<1.05}; }

/* ---------- Saturne : rendu par la carte graphique (WebGL), même calcul que satRender (globe aplati, anneaux, ombres exactes)
   avec plusieurs rayons par point (lissage des bords : limbe, bord des anneaux, ombres) ; repli automatique sur le calcul point par point ---------- */
const SGL={ok:null,c:null,g:null,p:null,u:{},rt:null,tt:null,tsrc:null,lev:6};
function sglInit(){ if(SGL.ok!==null) return SGL.ok; SGL.ok=false;
  try{ if(/[?&]nogl\b/.test(location.search)||!SRP) return false;
    const c=document.createElement('canvas'), g=c.getContext('webgl',{premultipliedAlpha:true,preserveDrawingBuffer:true,antialias:false,alpha:true}); if(!g) return false;
    if(!g.getExtension('OES_texture_float')) return false;
    const vs='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    const fs=`precision highp float;
uniform vec2 VP; uniform vec4 CS; uniform vec2 FL; uniform float SS;
uniform vec3 E; uniform vec3 NN; uniform vec3 W; uniform vec3 P; uniform vec3 SD; uniform float BP;
uniform sampler2D RT; uniform vec4 RG; uniform float LV; uniform float KP;   /* KP : km par rayon (taille d'un sous-point) */          /* RG : r0 (rayons), pas (rayons), n, rayon extérieur */
uniform sampler2D TX; uniform float HT; uniform vec3 AX; uniform vec3 AY; uniform float WR;
uniform vec4 MS[8]; uniform float DS; uniform vec4 PH; uniform vec2 GG;   /* PH : c, phase (°), Bs signe ; GG : gain, gamma */
const float PI=3.14159265359;
bool ell(vec3 o,vec3 d,out vec2 h){ float ip=1./(BP*BP), oz=dot(o,P), dz=dot(d,P);
  float A=dot(d,d)+dz*dz*(ip-1.), B=2.*(dot(o,d)+oz*dz*(ip-1.)), C=dot(o,o)+oz*oz*(ip-1.)-1., D=B*B-4.*A*C; if(D<0.) return false;
  float q=sqrt(D); h=vec2((-B-q)/(2.*A),(-B+q)/(2.*A)); return true; }
/* profil des anneaux : ligne LV = (tau, éclat face éclairée, face sombre ou -1, pic d'opposition), ligne 6+LV = couleur */
/* gL : niveau de lissage du profil (0 = détail complet … 5), fractionnaire : mélange de deux niveaux voisins */
float gL=0.;
vec4 rA1(float rho,float L){ float x=(rho-RG.x)/RG.y; float i=clamp(floor(x),0.,RG.z-2.), u=clamp(x-i,0.,1.);
  float v=(L+0.5)/12.; vec4 a=texture2D(RT,vec2((i+0.5)/RG.z,v)), b=texture2D(RT,vec2((i+1.5)/RG.z,v)); return mix(a,b,u); }
vec3 rC1(float rho,float L){ float x=(rho-RG.x)/RG.y; float i=clamp(floor(x),0.,RG.z-2.), u=clamp(x-i,0.,1.);
  float v=(L+6.5)/12.; return mix(texture2D(RT,vec2((i+0.5)/RG.z,v)).rgb,texture2D(RT,vec2((i+1.5)/RG.z,v)).rgb,u); }
vec4 rA(float rho){ float l0=floor(gL), u=gL-l0; return u<0.01?rA1(rho,l0):mix(rA1(rho,l0),rA1(rho,min(l0+1.,5.)),u); }
vec3 rC(float rho){ float l0=floor(gL), u=gL-l0; return u<0.01?rC1(rho,l0):mix(rC1(rho,l0),rC1(rho,min(l0+1.,5.)),u); }
bool inR(float rho){ return rho>=RG.x&&rho<=RG.w; }
float sunT(vec3 r,bool skipRing,bool globe){ vec2 h; if(globe&&ell(r,SD,h)&&h.y>1e-6) return 0.;
  float T=1., rz=dot(r,P), sz=dot(SD,P);
  if(!skipRing&&abs(sz)>1e-9){ float t=-rz/sz; if(t>1e-6){ float rho=length(r+SD*t); if(inR(rho)){ float ta=rA(rho).x; if(ta>0.002) T*=exp(-ta/abs(sz)); } } }
  for(int k=0;k<8;k++){ vec4 m=MS[k]; if(m.w<=0.) continue; vec3 v=m.xyz-r; float t=dot(v,SD); if(t<=0.) continue;
    float d=length(v-SD*t), pen=t*0.0046542/DS; if(d<m.w+pen) T*=clamp((d-(m.w-pen))/(2.*pen+1e-9),0.,1.); }
  return T; }
float rPh(float amp){ float c=PH.x;
  float a=max(0.03,PH.y), f=(1.+c*log(6./max(a,0.25)))*(1.+(amp-1.)*exp(-a/0.29)), f3=(1.+c*log(2.))*(1.+(amp-1.)*exp(-3./0.29)); return f/f3; }
vec3 surf(vec3 r,float lat){
  if(HT>0.5){ float lon=atan(dot(r,AY),dot(r,AX))*180./PI-WR; vec2 uv=vec2(fract(lon/360.),clamp((90.-lat*180./PI)/180.,0.,1.)); return texture2D(TX,uv).rgb; }
  float d=lat*180./PI, b=0.5+0.5*cos(d*0.42*PI/6.), pol=1.-0.12*clamp((abs(d)-62.)/14.,0.,1.);
  return vec3((0.86+0.06*b)*pol,(0.74+0.07*b)*pol,(0.52+0.06*b)*pol); }
vec3 globe(vec3 r){ float z=dot(r,P), ip=1./(BP*BP); vec3 n=normalize(r+P*(z*(ip-1.)));
  float mu0=dot(n,SD), mu=-dot(n,W), lat=asin(clamp(dot(n,P),-1.,1.)); vec3 col=surf(r,lat);
  if(mu0<=0.) return col*vec3(0.004,0.004,0.005);
  float T=sunT(r,false,true), I=pow(mu0,0.86)*pow(max(mu,1e-3),-0.14);
  float rs=PH.z*z>0.?0.:0.025*max(0.,-PH.z*dot(n,P));
  return col*(I*T+rs); }
vec4 samp(vec2 s){ float x=(s.x-CS.x)/CS.z*FL.x, y=-(s.y-CS.y)/CS.z*FL.y; gL=LV;
  if(abs(x)>RG.w*1.02||abs(y)>RG.w*1.02) return vec4(0.);
  vec3 q=-x*E+y*NN; vec2 h; bool hit=ell(q,W,h); vec3 c=vec3(0.); float a=0.;
  if(hit){ c=globe(q+W*h.x); a=1.; }
  float wz=dot(W,P);
  if(abs(wz)>1e-7){ float tr=-dot(q,P)/wz; vec3 rr=q+W*tr; float rho=length(rr);
    if(inR(rho)&&(!hit||tr<h.x)){
      /* anneaux vus de biais : un sous-point couvre KP/f km dans le sens radial (f = raccourci de la direction radiale vue d'ici) */
      { vec3 ur=rr/max(rho,1e-6); float cw=dot(ur,W), f=sqrt(max(1.-cw*cw,1e-4)), need=KP/f*1.2; gL=max(LV,clamp(need<=20.?0.:log(need/20.)/log(3.1623),0.,5.)); }
      vec4 ri=rA(rho); if(ri.x>0.002){
      float sz=dot(SD,P), oz=-wz, mus=abs(sz), muo=abs(oz); bool lit=sz*oz>0.;
      float ts=ri.x/max(mus,1e-4), to=ri.x/max(muo,1e-4), op=1.-exp(-to), T=sunT(rr,true,true), I;
      if(ri.z>=0.){ float ref=1.-exp(-ri.x*4.), fac=clamp((1.-exp(-ts-to))/max(ref,1e-3),0.05,1.6); I=lit?ri.y*0.64*fac:ri.z*0.22*min(1.,fac); }
      else if(lit) I=ri.y*(1.-exp(-ts-to))*mus/(mus+muo)*2.;
      else I=ri.y*0.55*min(1.,ri.x)*exp(-ri.x)*(exp(-to)+exp(-ts))*0.6;
      I*=T*rPh(ri.w); vec3 rc=rC(rho)*I; rc=mix(rc,0.75+0.25*(1.-exp(-(rc-0.75)/0.25)),step(0.75,rc));   /* hautes lumières adoucies (anneaux à l'opposition : la structure reste visible) */
      if(hit) c=c*(1.-op)+rc; else { c=rc; a=min(1.,op*1.2+0.15); } } } }
  if(a<=0.) return vec4(0.);
  vec3 o=pow(min(vec3(1.),c*GG.x/a),vec3(GG.y)); return vec4(o*a,a); }
void main(){ vec2 f=vec2(gl_FragCoord.x,VP.y-gl_FragCoord.y); vec4 acc=vec4(0.);
  for(int i=0;i<4;i++){ if(float(i)>=SS) break; for(int j=0;j<4;j++){ if(float(j)>=SS) break;
    acc+=samp(f+vec2((float(i)+(float(j)+0.5)/SS)/SS-0.5,(float(j)+(float(i)+0.5)/SS)/SS-0.5)); } }   /* grille tournée (n tours) : chaque rayon a sa propre colonne et sa propre ligne */
  gl_FragColor=acc/(SS*SS); }`;
    const sh=(t,src)=>{ const o=g.createShader(t); g.shaderSource(o,src); g.compileShader(o); if(!g.getShaderParameter(o,g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o)); return o; };
    const pr=g.createProgram(); g.attachShader(pr,sh(g.VERTEX_SHADER,vs)); g.attachShader(pr,sh(g.FRAGMENT_SHADER,fs)); g.linkProgram(pr); if(!g.getProgramParameter(pr,g.LINK_STATUS)) throw new Error('link');
    g.useProgram(pr); const b=g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER,b); g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);
    const loc=g.getAttribLocation(pr,'p'); g.enableVertexAttribArray(loc); g.vertexAttribPointer(loc,2,g.FLOAT,false,0,0);
    for(const k of ['KP','VP','CS','FL','SS','E','NN','W','P','SD','BP','RT','RG','LV','TX','HT','AX','AY','WR','MS','DS','PH','GG']) SGL.u[k]=g.getUniformLocation(pr,k);
    SGL.c=c; SGL.g=g; SGL.p=pr; SGL.ok=true; return true; }
  catch(e){ console.warn('Saturne WebGL indisponible :',e); SGL.ok=false; return false; } }
/* table des anneaux (6 niveaux de détail), construite une fois à partir de ringAt (mêmes données que le calcul point par point) */
function sglRingTex(){ const g=SGL.g, n=SRP.n, D=new Float32Array(n*12*4), lev0=RLEV;
  for(let l=0;l<6;l++){ RLEV=l; for(let i=0;i<n;i++){ const rho=(SRP.r0+i*SRP.dr)/SK.RE, ri=ringAt(rho), o=(l*n+i)*4, oc=((6+l)*n+i)*4;
    if(ri){ D[o]=ri.tau; D[o+1]=ri.br; D[o+2]=ri.un==null?-1:ri.un; D[o+3]=ri.amp; D[oc]=ri.c[0]; D[oc+1]=ri.c[1]; D[oc+2]=ri.c[2]; }
    else { D[o]=0; D[o+1]=0; D[o+2]=-1; D[o+3]=1; } } }
  RLEV=lev0;
  const t=g.createTexture(); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D,t);
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.NEAREST); g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.NEAREST);
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);
  g.texImage2D(g.TEXTURE_2D,0,g.RGBA,n,12,0,g.RGBA,g.FLOAT,D); SGL.rt=t; }
/* carte du globe : redimensionnée en 2048 × 1024 (puissance de 2 : raccord continu en longitude) */
function sglTex(T){ const g=SGL.g; if(SGL.tsrc===T) return; SGL.tsrc=T;
  const c=document.createElement('canvas'); c.width=T.w; c.height=T.h; c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(T.data.buffer||T.data),T.w,T.h),0,0);
  const d=document.createElement('canvas'); d.width=2048; d.height=1024; const x=d.getContext('2d'); x.imageSmoothingQuality='high'; x.drawImage(c,0,0,2048,1024);
  const t=SGL.tt||g.createTexture(); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D,t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
  g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,d);   /* sans mipmaps : pas de couture au raccord des longitudes (le lissage vient des rayons multiples) */
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR); g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.REPEAT); g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE); SGL.tt=t; }
/* rendu : renvoie le canevas WebGL (taille w × h) ou null (repli sur satRender) ; ss = rayons par côté de point (1 à 4) */
function satRenderGL(G,w,h,cx,cy,opt,ss){
  if(!sglInit()) return null;
  try{ const g=SGL.g, u=SGL.u, c=SGL.c; if(!SGL.rt) sglRingTex();
    if(c.width!==w||c.height!==h){ c.width=w; c.height=h; } g.viewport(0,0,w,h);
    const S=opt.px, kmpp=SK.RE/(S*ss); let lv=0; while(lv<SRP.Wkm.length-1&&SRP.Wkm[lv]<kmpp*1.2) lv++;
    g.useProgram(SGL.p);
    g.uniform2f(u.VP,w,h); g.uniform4f(u.CS,cx,cy,S,0); g.uniform2f(u.FL,opt.flipX?-1:1,opt.flipY?-1:1); g.uniform1f(u.SS,Math.max(1,Math.min(4,ss)));
    g.uniform3fv(u.E,G.e); g.uniform3fv(u.NN,G.nn); g.uniform3fv(u.W,G.w); g.uniform3fv(u.P,G.p); g.uniform3fv(u.SD,G.sd); g.uniform1f(u.BP,SK.BP);
    g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D,SGL.rt); g.uniform1i(u.RT,0);
    g.uniform4f(u.RG,SRP.r0/SK.RE,SRP.dr/SK.RE,SRP.n,SK.ROUT); g.uniform1f(u.LV,lv); g.uniform1f(u.KP,kmpp);
    if(opt.tex){ sglTex(opt.tex); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D,SGL.tt); g.uniform1i(u.TX,1); g.uniform1f(u.HT,1); }
    else { g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D,SGL.tt||SGL.rt); g.uniform1i(u.TX,1); g.uniform1f(u.HT,0); }
    const p=G.p, ax=V3.n(V3.cr([0,0,1],p)), ay=V3.cr(p,ax); g.uniform3fv(u.AX,ax); g.uniform3fv(u.AY,ay); g.uniform1f(u.WR,opt.W||0);
    const M=new Float32Array(32), SH=G.shd||G.sat; for(let k=1;k<=8;k++){ const m=SH[k]; if(!m) continue; M.set([m[0],m[1],m[2],SSAT[k].r/SK.RE],(k-1)*4); }
    g.uniform4fv(u.MS,M); g.uniform1f(u.DS,G.Dsun||9.5);
    const B=Math.min(26,Math.max(2,Math.abs(G.B)/RAD_R)), R05=1.32+(1.62-1.32)*(26-B)/21.5;
    g.uniform4f(u.PH,(R05-1)/Math.log(12),G.ph/RAD_R,Math.sign(G.Bs)||1,0); g.uniform2f(u.GG,opt.gain||1.05,opt.gamma||0.85);
    g.clearColor(0,0,0,0); g.clear(g.COLOR_BUFFER_BIT); g.drawArrays(g.TRIANGLE_STRIP,0,4);
    if(g.getError()!==g.NO_ERROR) return null;
    return c; }
  catch(e){ console.warn(e); SGL.ok=false; return null; } }

/* ---------- contacts et calage sur les instants de l'IMCCE ----------
   Temps de lumière propre à chaque satellite (devant ou derrière Saturne), puis, pour chaque phénomène de la nuit, écart Δ entre l'instant
   de contact du calcul de la page et celui de l'IMCCE (premier et dernier contact). Le dessin utilise la position du satellite à t − Δ(t),
   Δ interpolé entre les contacts (amorti sur 30 min avant et après) : contacts dessinés aux instants de l'IMCCE (test permanent, 1 s). */
const C_KMS=299792.458;
function rawSat(P,s,ts,G){ const r0=sposAt(P,s,ts+SK.TT-G.tau); if(!r0) return null; return sposAt(P,s,ts+SK.TT-G.tau-V3.dot(r0,G.w)*SK.RE/C_KMS*1000)||r0; }
/* écart signé (rayons de Saturne, positif = dehors) entre le point r et le bord du globe vu dans la direction d ; t : profondeur du point du bord */
function limbGap(G,r,d){ const u=V3.n(V3.cr(Math.abs(d[2])<0.9?[0,0,1]:[1,0,0],d)), v=V3.cr(d,u), x=V3.dot(r,u), y=V3.dot(r,v), L=Math.hypot(x,y)||1e-12, ux=x/L, uy=y/L;
  const pt=a=>[u[0]*a*ux+v[0]*a*uy,u[1]*a*ux+v[1]*a*uy,u[2]*a*ux+v[2]*a*uy]; let a=SK.BP*0.98, c=1.0001;
  for(let i=0;i<44;i++){ const m=(a+c)/2; if(ellHit(G,pt(m),d)) a=m; else c=m; }
  const h=ellHit(G,pt(a),d); return {g:L-a, t:h?(h[0]+h[1])/2:0}; }
/* ombre d'un satellite : écart entre le bord du globe vu d'ici et l'axe de l'ombre (à la profondeur du bord) */
function shadowGap(G,m){ const sw=V3.dot(G.sd,G.w); if(Math.abs(sw)<1e-6) return 99; let tP=0, g=99;
  for(let k=0;k<3;k++){ const sp=(V3.dot(m,G.w)-tP)/sw; if(sp<=0) return 99; const L=limbGap(G,V3.sub(m,V3.s(G.sd,sp)),G.w); g=L.g; tP=L.t; } return g; }
function contactGap(G,m,s,kind){ const R=SSAT[s].r/SK.RE; return (kind==='H'?shadowGap(G,m):limbGap(G,m,kind==='S'?V3.s(G.sd,-1):G.w).g)-R; }
/* instant de contact du calcul de la page le plus proche de l'instant IMCCE (± 20 min) ; Δ = t(IMCCE) − t(page) */
function contactDelta(P,s,c){ const f=t=>{ const G=satGeom(t,null), m=rawSat(P,s,t,G); return m?contactGap(G,m,s,c.kind):NaN; };
  let best=null, ta=c.t-1200000, fa=f(ta);
  for(let tb=ta+10000; tb<=c.t+1200000; tb+=10000){ const fb=f(tb);
    if(fa*fb<=0&&!isNaN(fa)&&!isNaN(fb)){ let x=ta,y=tb,fx=fa; for(let i=0;i<24;i++){ const mm=(x+y)/2, fm=f(mm); if(fx*fm<=0) y=mm; else { x=mm; fx=fm; } } const tz=(x+y)/2; if(best===null||Math.abs(tz-c.t)<Math.abs(best-c.t)) best=tz; }
    ta=tb; fa=fb; }
  c.ok=best!==null; return best===null?0:c.t-best; }
/* contacts de la plage [A,B] : body = satellite (transit, occultation, éclipse), shd = ombre sur le globe */
function satCalib(P,A,B){ const S=P.S, q=x=>S.T0+x*100, C={body:{},shd:{}}, add=(g,s,t,k)=>{ if(t>=A&&t<=B) (C[g][s]=C[g][s]||[]).push({t,kind:k}); };
  for(const [sh,s,c1,c2,d1,d2] of S.tr){ const g=sh?'shd':'body', k=sh?'H':'W'; add(g,s,q(c1)-d1*30000,k); add(g,s,q(c2)+d2*30000,k); }
  for(const [s,cD,cR,dD,dR] of S.oc){ if(cD!=null) add('body',s,q(cD)-dD*30000,'W'); if(cR!=null) add('body',s,q(cR)+dR*30000,'W'); }
  for(const [s,cD,cR,dD,dR] of S.je){ if(cD!=null) add('body',s,q(cD)-dD*30000,'S'); if(cR!=null) add('body',s,q(cR)+dR*30000,'S'); }
  for(const g of ['body','shd']) for(const s in C[g]){ C[g][s].sort((a,b)=>a.t-b.t); for(const c of C[g][s]) c.d=contactDelta(P,+s,c); }
  return C; }
function warpAt(L,ts){ if(!L||!L.length) return 0; const TP=1800000, GAP=6*3600000; let i=-1; for(let k=0;k<L.length;k++){ if(L[k].t<=ts) i=k; else break; }
  const a=L[i], b=L[i+1]; if(a&&b&&b.t-a.t<GAP) return a.d+(b.d-a.d)*(ts-a.t)/(b.t-a.t);
  let v=0; if(a&&ts-a.t<TP) v+=a.d*(1-(ts-a.t)/TP); if(b&&b.t-ts<TP) v+=b.d*(1-(b.t-ts)/TP); return v; }

/* ---------- Saturne cette nuit (page de travail, non publiée) ---------- */
const S_CONJ=["2015-11-30","2016-12-10","2017-12-21","2019-01-02","2020-01-13","2021-01-24","2022-02-04","2023-02-16","2024-02-28","2025-03-12","2026-03-25","2027-04-07","2028-04-20","2029-05-04","2030-05-19","2031-06-03","2032-06-17","2033-07-02","2034-07-17","2035-08-01","2036-08-14"];
const DAYMS=86400000, RAD=Math.PI/180;
/* textes : T() traduit (dans la page : t()) ; en français, « de {n} » devient « d’{n} » devant une voyelle */
const SLANG=(typeof LANG!=='undefined')?LANG:'fr';
const TBASE=(typeof SATURNE!=='undefined'&&typeof t==='function')?t:((k,...a)=>a.length?k.replace(/\{(\d)\}/g,(m,i)=>a[+i]):k);
function T(k,...a){ if(SLANG==='fr'&&a.length) k=k.replace(/\bde \{(\d)\}/g,(m,i)=>/^[AEIOUYÉH]/i.test(String(a[+i]))?'d’{'+i+'}':m); return TBASE(k,...a); }
const SNAMES={fr:['Mimas','Encelade','Téthys','Dioné','Rhéa','Titan','Hypérion','Japet'],en:['Mimas','Enceladus','Tethys','Dione','Rhea','Titan','Hyperion','Iapetus'],
  nl:['Mimas','Enceladus','Tethys','Dione','Rhea','Titan','Hyperion','Iapetus'],de:['Mimas','Enceladus','Tethys','Dione','Rhea','Titan','Hyperion','Iapetus'],
  es:['Mimas','Encélado','Tetis','Dione','Rea','Titán','Hiperión','Jápeto'],it:['Mimas','Encelado','Teti','Dione','Rea','Titano','Iperione','Giapeto'],
  pt:['Mimas','Encélado','Tétis','Dione','Reia','Titã','Hipérion','Jápeto'],ja:['ミマス','エンケラドゥス','テティス','ディオネ','レア','タイタン','ヒペリオン','イアペトゥス'],
  zh:['土卫一','土卫二','土卫三','土卫四','土卫五','土卫六','土卫七','土卫八']};
const SNM=s=>(SNAMES[SLANG]||SNAMES.fr)[s-1];
function sTodayIso(){ const n0=nightStartOf(Date.now()); return new Date(n0+tzOff(n0)*3600000).toISOString().slice(0,10); }
function sSeasonOf(ts){ const C=S_CONJ.map(d=>Date.parse(d+'T00:00:00Z')); let i=0; while(i<C.length-2&&ts>=C[i+1]) i++;
  const y1=new Date(C[i]+30*DAYMS).getUTCFullYear(), y2=new Date(C[i+1]-30*DAYMS).getUTCFullYear(); return y1===y2?String(y1):y1+'-'+y2; }
const SLOAD={};
function sLoad(lab){ if(!SLOAD[lab]) SLOAD[lab]=(async()=>{ const S=await (await fetch('saisons/saturne-'+lab+'.json')).json(), b=await (await fetch('saisons/'+S.pos.f)).arrayBuffer(); return {S,I32:new Int32Array(b)}; })(); return SLOAD[lab]; }
/* heure sidérale, hauteurs */
function gmst(ts){ const d=ts/DAYMS+2440587.5-2451545.0; return ((280.46061837+360.98564736629*d)%360+360)%360; }
function altAz(ra,de,ts,S){ const H=(gmst(ts)+S.lon-ra)*RAD, la=S.lat*RAD, d=de*RAD; const sa=Math.sin(la)*Math.sin(d)+Math.cos(la)*Math.cos(d)*Math.cos(H);
  const alt=Math.asin(sa)/RAD, az=Math.atan2(-Math.cos(d)*Math.sin(H),Math.sin(d)*Math.cos(la)-Math.cos(d)*Math.cos(H)*Math.sin(la))/RAD; return {alt,az:(az+360)%360}; }
const sunAlt=ts=>altAz(stI('sra',ts),stI('sdec',ts),ts,SITE).alt, satAlt=ts=>altAz(stI('kra',ts),stI('kdec',ts),ts,SITE).alt;
/* fuseau : Europe/Bruxelles (heure locale du navigateur) */
const fH=ts=>fTime(ts), fU=ts=>fUT(ts);
const fHT=ts=>fTU(ts);
/* nuit : du midi local au midi suivant ; fenêtre utile = Soleil < −6° et Saturne > 10° */
function nightOf(iso){ const u=Date.parse(iso+'T12:00:00Z'); return u-tzOff(u)*3600000; }
function sObsWinOld(A){ let a=null,b=null; for(let t=A;t<=A+DAYMS;t+=5*60000){ const ok=sunAlt(t)<-6&&satAlt(t)>JMIN; if(ok&&a===null) a=t; if(ok) b=t; } return a===null?null:[a,b]; }
/* phénomènes de la nuit (heures du premier et du dernier contact) */
const RGA={RD:'{0} passe devant les anneaux : début',RA:'{0} passe derrière les anneaux (vu à travers) : début',RO:'{0} passe dans l’ombre des anneaux : début',RS:'L’ombre de {0} passe sur les anneaux : début'},
  RGB={RD:'{0} passe devant les anneaux : fin',RA:'{0} passe derrière les anneaux (vu à travers) : fin',RO:'{0} passe dans l’ombre des anneaux : fin',RS:'L’ombre de {0} passe sur les anneaux : fin'},
  RGC={RD:'{0} devant les anneaux',RA:'{0} derrière les anneaux (vu à travers)',RO:'{0} dans l’ombre des anneaux',RS:'Ombre de {0} sur les anneaux'},
  DRL={OPP:'Opposition de Saturne',QW:'Quadrature ouest de Saturne (phase {0}°)',QE:'Quadrature est de Saturne (phase {0}°)',BT0:'La Terre passe dans le plan des anneaux (anneaux vus par la tranche)',BS0:'Le Soleil passe dans le plan des anneaux (équinoxe de Saturne)',UL1:'Début : face non éclairée des anneaux visible',UL2:'Fin : face non éclairée des anneaux visible',BMAX:'Ouverture maximale des anneaux ({0}°)',
  GS0:'L’ombre du globe sur les anneaux disparaît derrière le globe (< 0,1″)',GS1:'L’ombre du globe sur les anneaux réapparaît (≥ 0,1″)',
  RSG2:'L’ombre des anneaux sur le globe disparaît derrière les anneaux (< 0,1″)',RSG1:'L’ombre des anneaux sur le globe réapparaît (≥ 0,1″)',
  CDS2:'L’ombre de la division de Cassini sur le globe disparaît',CDS1:'L’ombre de la division de Cassini sur le globe réapparaît',
  GCD1:'Début : globe visible à travers la division de Cassini (≥ 0,1″)',GCD2:'Fin : globe visible à travers la division de Cassini (< 0,1″)',
  GCC1:'Début : globe visible à travers l’anneau C (≥ 0,1″)',GCC2:'Fin : globe visible à travers l’anneau C (< 0,1″)',
  BEQ:'La Terre et le Soleil à la même hauteur sur les anneaux (B = B′) : ombre des anneaux juste derrière eux',
  OEF1:'Début de l’effet d’opposition (anneaux plus brillants, phase sous 0,5°)',OEF2:'Fin de l’effet d’opposition'};
const SN=s=>SNM(s), KL0={PA:'transit',OM:'ombre',EC:'éclipse',OC:'occultation',MU:'mutuel',AN:'anneaux',DR:'date'}, KL=new Proxy(KL0,{get:(o,k)=>o[k]?T('étiquette : '+o[k]).replace(/^étiquette : /,''):''});
const nfS=(v,d)=>(typeof nf==='function')?nf(v,d):v.toFixed(d);
function muTxt(ty,a,b,dr){ const oc=ty.slice(0,2)==='OC';
  return dr!=null?T(oc?'{0} occulte {1} (chute d’éclat {2} %)':'{0} éclipse {1} (chute d’éclat {2} %)',SN(a),SN(b),Math.round(dr)):T(oc?'{0} occulte {1}':'{0} éclipse {1}',SN(a),SN(b)); }
function nightEvents(P,A,B){ const S=P.S, T0=S.T0, L=[], q=x=>T0+x*100, add=(t,txt,k,s)=>{ if(t>=A&&t<=B) L.push({t,txt,k,s}); };
  for(const [sh,s,c1,c2,d1,d2] of S.tr){ const a=q(c1)-d1*30000, b=q(c2)+d2*30000; if(b<A||a>B) continue;
    if(sh){ add(a,T('Ombre de {0} : début',SN(s)),'OM',s); add(b,T('Ombre de {0} : fin',SN(s)),'OM',s); } else { add(a,T('Transit de {0} : début',SN(s)),'PA',s); add(b,T('Transit de {0} : fin',SN(s)),'PA',s); } }
  for(const [s,cD,cR,dD,dR] of S.je){ if(cD!=null) add(q(cD)-dD*30000,T('{0} : début d’éclipse par Saturne',SN(s)),'EC',s); if(cR!=null) add(q(cR)+dR*30000,T('{0} : fin d’éclipse par Saturne',SN(s)),'EC',s); }
  for(const [s,cD,cR,dD,dR] of S.oc){ if(cD!=null) add(q(cD)-dD*30000,T('{0} : début d’occultation par Saturne',SN(s)),'OC',s); if(cR!=null) add(q(cR)+dR*30000,T('{0} : fin d’occultation par Saturne',SN(s)),'OC',s); }
  for(const [ty,a,b,t1,t2,tm,dr] of S.mu) add(q(tm),muTxt(ty,a,b,dr),'MU',a);
  for(const [ty,s1,t1,t2] of (S.rg||[])){ const a=q(t1), b=q(t2); if(b<A||a>B) continue; add(a,T(RGA[ty],SN(s1)),'AN',s1); add(b,T(RGB[ty],SN(s1)),'AN',s1); }
  for(const [k,t,v] of (S.dr||[])){ add(q(t),T(DRL[k],nfS(Math.abs(v),1)),'DR',0); }
  return L.sort((x,y)=>x.t-y.t); }
/* ---------- interface ---------- */
function winTxt(ow){ return ow?t('Jupiter observable de {0} à {1}',fTime(ow[0]),fTime(ow[1]))+uRp(ow[0],ow[1]):'<b>'+t('Jupiter n’est pas observable cette nuit-là depuis ce site.')+'</b> '+T('La nuit entière est affichée.'); }
function sWinOld(ow){ return ow?T('Saturne observable de {0} à {1}',fHT(ow[0]),fHT(ow[1]))+' ('+T('Soleil sous {0}°, Saturne au-dessus de {1}°',-6,10)+')':'<b>'+T('Saturne n’est pas observable cette nuit-là depuis {0} : la nuit entière est affichée.',SITE.name)+'</b>'; }
const UI={P:null,A:null,w:null,play:null,flipX:false,flipY:false,zoom:1,lab:null};
const $=id=>document.getElementById('s_'+id);
const DMIN='2016-01-01', DMAX='2036-06-30';   /* fenêtre des tables (Saturne, Soleil, satellites) : dates hors fenêtre bloquées */
let NIGHT_SEQ=0;
async function setNight(iso){ if(!/^\d{4}-\d{2}-\d{2}$/.test(iso||'')) iso=new Date().toISOString().slice(0,10);
  if(iso<DMIN) iso=DMIN; if(iso>DMAX) iso=DMAX; $('dt').value=iso; $('pv').disabled=iso<=DMIN; $('nx').disabled=iso>=DMAX;
  const seq=++NIGHT_SEQ; UI.A=nightOf(iso); const lab=sSeasonOf(UI.A+DAYMS/2); UI.lab=lab;
  const ow=obsWin({tm:UI.A+DAYMS/2}); UI.ow=ow; UI.w=ow||[UI.A,UI.A+DAYMS]; UI.cal=null; UI.P=null;
  { const b=$('now'); if(b){ b.style.visibility=iso===sTodayIso()?'hidden':''; b.textContent='↺ '+T('Cette nuit'); b.title=T('Revenir à la nuit en cours'); } }
  $('sl').value=0; const now=Date.now(); if(now>=UI.w[0]&&now<=UI.w[1]) $('sl').value=Math.round((now-UI.w[0])/(UI.w[1]-UI.w[0])*1000);
  $('win').innerHTML=winTxt(ow);
  let P=null; try{ P=await sLoad(lab); }catch(e){ delete SLOAD[lab]; }
  if(seq!==NIGHT_SEQ) return;   /* une autre nuit a été choisie entre-temps */
  if(!P){ $('evl').innerHTML='<tr><td colspan=4><b>'+T('Données de la saison {0} indisponibles',lab)+'</b> <span class="tu">'+T('(pas de connexion ? Réessayez en rechoisissant la date.)')+'</span> '+T('Les satellites et leurs phénomènes ne sont pas affichés.')+'</td></tr>'; $('seas').textContent=T('Saison {0}',lab); draw(true); return; }
  UI.P=P; UI.cal=satCalib(P,UI.A-3*3600000,UI.A+DAYMS+3*3600000);
  /* comme pour Jupiter : phénomènes de la période d'observation ; en dehors, seulement si Saturne est levée (grisés) */
  const ev=nightEvents(P,ow?ow[0]-3600000:UI.A,ow?ow[1]+3600000:UI.A+DAYMS).filter(e=>(ow&&e.t>=ow[0]&&e.t<=ow[1])||satAlt(e.t)>0);
  const hors=e=>!ow||e.t<ow[0]||e.t>ow[1];
  $('evl').innerHTML=ev.length?ev.map(e=>`<tr data-t="${e.t}" class="${hors(e)?'hors':''}"><td>${fHT(e.t)}</td><td><span class="k k${e.k}">${KL[e.k]}</span></td><td>${e.txt}</td><td class="tu">${Math.round(satAlt(e.t))}°</td></tr>`).join(''):'<tr><td colspan=4 class="tu">'+T(ow?'Aucun phénomène des satellites cette nuit.':'Aucun phénomène des satellites pendant que Saturne est levée.')+(P.S.tr.length?'':' '+T('Pas de phénomènes cette saison : les satellites passent au-dessus ou au-dessous du globe.'))+'</td></tr>';
  $('evl').querySelectorAll('tr[data-t]').forEach(r=>r.onclick=()=>{ const t=+r.dataset.t; if(t<UI.w[0]||t>UI.w[1]) UI.w=[UI.A,UI.A+DAYMS];   /* heure hors de la période d'observation : nuit entière */
    $('sl').value=Math.round(Math.max(0,Math.min(1,(t-UI.w[0])/(UI.w[1]-UI.w[0])))*1000); draw(true); });
  $('seas').textContent=T('Saison {0} · données IMCCE du {1} ({2})',lab,P.S.date,P.S.src);
  if(CAL.lab!==lab) calShow(lab); else calDraw();
  draw(true); }
/* ---------- test permanent (?test=1) : contacts dessinés aux instants de l'IMCCE, à 1 s près ----------
   Pour chaque saison qui a des phénomènes, 8 nuits réparties sur la saison : à l'instant IMCCE de chaque premier et dernier contact
   (transit, ombre, occultation, éclipse par Saturne), l'écart au contact du dessin, converti en secondes, doit rester sous 1 s. */
async function satSelfTest(nN=8){ const C=S_CONJ.map(d=>Date.parse(d+'T00:00:00Z')), out={n:0,max:0,bad:[],seasons:0,missing:0};
  for(let i=0;i<C.length-1;i++){ const lab=sSeasonOf((C[i]+C[i+1])/2); let P; try{ P=await sLoad(lab); }catch(e){ out.bad.push([lab,'chargement']); continue; }
    if(!P.S.tr.length) continue; out.seasons++;
    for(let k=0;k<nN;k++){ const iso=new Date(P.S.A+(P.S.B-P.S.A)*(k+0.5)/nN).toISOString().slice(0,10); if(iso<DMIN||iso>DMAX) continue; const A=nightOf(iso), cal=satCalib(P,A-3*3600000,A+DAYMS+3*3600000);
      for(const g of ['body','shd']) for(const s in cal[g]) for(const c of cal[g][s]){ if(c.t<A||c.t>A+DAYMS) continue; if(!c.ok){ out.missing++; out.bad.push([lab,c.kind,+s,new Date(c.t).toISOString(),'contact introuvable']); continue; }
        const f=t=>{ const G=satGeom(t,P,cal); return contactGap(G,(g==='shd'?G.shd:G.sat)[+s],+s,c.kind); }, sp=(f(c.t+1000)-f(c.t-1000))/2, e=Math.abs(f(c.t)/sp);
        out.n++; out.max=Math.max(out.max,e); if(!(e<1)) out.bad.push([lab,c.kind,+s,new Date(c.t).toISOString(),+e.toFixed(2)]); } } }
  out.ok=out.n>0&&!out.bad.length; return out; }
/* ---------- calendrier de la saison : dates en abscisse, heure locale en ordonnée (16 h → 8 h), période d'observation en clair ---------- */
const CAL={lab:null,P:null,f:{PA:1,OM:1,EC:1,OC:1,MU:1,AN:1},s:{1:1,2:1,3:1,4:1,5:1,6:1,7:1,8:1}};
const KC={PA:'#5aa0ff',OM:'#111',EC:'#e0902c',OC:'#a77bff',MU:'#3fcf7a',AN:'#3ad0d0',DR:'#ffd75a'};
function calSeasonList(){ const C=S_CONJ.map(d=>Date.parse(d+'T00:00:00Z')), L=[]; for(let i=0;i<C.length-1;i++) L.push(sSeasonOf((C[i]+C[i+1])/2)); return L; }
async function calShow(lab){ CAL.lab=lab; const P=await sLoad(lab); if(CAL.lab!==lab) return; CAL.P=P; const L=calSeasonList(), i=L.indexOf(lab);
  $('cPrev').disabled=i<=0||L[i-1]<'2016'; $('cNext').disabled=i>=L.length-1; $('cLab').textContent=T('Saison {0}',lab); calDraw(); seasList(); }
function calRows(){ const S=CAL.P.S, q=x=>S.T0+x*100, R=[];
  for(const [sh,s,c1,c2,d1,d2] of S.tr) if(CAL.f[sh?'OM':'PA']&&CAL.s[s]) R.push({k:sh?'OM':'PA',s,a:q(c1)-d1*30000,b:q(c2)+d2*30000,txt:T(sh?'Ombre de {0}':'Transit de {0}',SN(s))});
  for(const [s,cD,cR,dD,dR] of S.je) if(CAL.f.EC&&CAL.s[s]){ const a=cD!=null?q(cD)-dD*30000:null, b=cR!=null?q(cR)+dR*30000:null; R.push({k:'EC',s,a:a??b,b:b??a,txt:T('Éclipse de {0} par Saturne',SN(s))}); }
  for(const [s,cD,cR,dD,dR] of S.oc) if(CAL.f.OC&&CAL.s[s]){ const a=cD!=null?q(cD)-dD*30000:null, b=cR!=null?q(cR)+dR*30000:null; R.push({k:'OC',s,a:a??b,b:b??a,txt:T('Occultation de {0} par Saturne',SN(s))}); }
  for(const [ty,a,b,t1,t2,tm,dr] of S.mu) if(CAL.f.MU&&(CAL.s[a]||CAL.s[b])) R.push({k:'MU',s:a,a:q(t1),b:q(t2),txt:muTxt(ty,a,b,dr)});
  for(const [ty,s1,t1,t2] of (S.rg||[])) if(CAL.f.AN&&CAL.s[s1]) R.push({k:'AN',s:s1,a:q(t1),b:q(t2),txt:T(RGC[ty],SN(s1))});
  return R.sort((x,y)=>x.a-y.a); }
const okObs=t=>sunAlt(t)<sunLim()&&satAlt(t)>JMIN;
function calDraw(){ if(!CAL.P) return; const S=CAL.P.S, c=$('cal'), x=c.getContext('2d'), dpr=Math.min(2,window.devicePixelRatio||1), W=c.clientWidth, H=300; c.width=W*dpr; c.height=H*dpr; c.style.height=H+'px'; x.scale(dpr,dpr);
  const d0=nightOf(new Date(S.A).toISOString().slice(0,10)), nd=Math.round((S.B-S.A)/DAYMS), ml=36, mt=16, pw=W-ml-6, ph=H-mt-22, X=d=>ml+d/nd*pw, Y=h=>mt+(h-4)/16*ph;   /* h : heures depuis midi local (4 = 16 h) */
  x.fillStyle='#0a0d13'; x.fillRect(0,0,W,H);
  const cw=Math.max(1,pw/nd); for(let d=0;d<nd;d++){ const A=d0+d*DAYMS; for(let h=4;h<20;h+=0.25){ const t=A+h*3600000, sa=sunAlt(t), ka=satAlt(t);
      x.fillStyle=sa>sunLim()?'#1a2232':ka>JMIN?'#2b3a52':ka>0?'#1b2536':'#121824'; x.fillRect(X(d),Y(h),cw+0.5,ph/64+0.5); } }
  /* phénomènes */
  CAL.rows=calRows(); for(const r of CAL.rows){ const d=Math.floor((r.a-d0)/DAYMS); if(d<0||d>=nd) continue; const ha=(r.a-d0-d*DAYMS)/3600000, hb=(r.b-d0-d*DAYMS)/3600000; if(hb<4||ha>20) continue;
    x.fillStyle=KC[r.k]; x.globalAlpha=okObs((r.a+r.b)/2)?1:0.35; x.fillRect(X(d),Y(Math.max(4,ha)),Math.max(1.2,cw),Math.max(1.5,Y(Math.min(20,hb))-Y(Math.max(4,ha)))); }
  x.globalAlpha=1;
  /* dates remarquables et mois */
  x.font='10px sans-serif'; x.fillStyle='#8a94a6';
  for(let h=4;h<=20;h+=2){ x.fillText(((h+12)%24+'h').padStart(3,' '),2,Y(h)+3); }
  for(let d=0;d<nd;d++){ const dt=new Date(d0+d*DAYMS); if(dt.getDate()===1){ x.fillStyle='#3a4660'; x.fillRect(X(d),mt,1,ph); x.fillStyle='#8a94a6'; x.fillText(dt.toLocaleDateString(LANG,{month:'short'})+(dt.getMonth()===0?' '+dt.getFullYear():''),X(d)+2,H-6); } }
  for(const [k,t,v] of (S.dr||[])){ const d=(S.T0+t*100-d0)/DAYMS; if(d<0||d>nd) continue; x.fillStyle=KC.DR; x.fillRect(X(d),mt,1.5,ph); x.fillText(k==='OPP'?T('opposition'):k==='BT0'?T('Terre dans le plan'):k==='BS0'?T('équinoxe'):k==='BMAX'?T('ouverture max.'):k==='UL1'&&!(S.dr||[]).some(e=>e[0]==='BT0'&&Math.abs(e[1]-t)<864000)?T('face sombre'):'',X(d)+3,mt+10); }
  /* aujourd'hui / nuit choisie */
  if(UI.A){ const d=(UI.A-d0)/DAYMS; if(d>=0&&d<nd){ x.strokeStyle='#fff'; x.lineWidth=1; x.strokeRect(X(d)-1,mt,cw+2,ph); } }
  c.onclick=ev=>{ const rc=c.getBoundingClientRect(), mx=ev.clientX-rc.left, my=ev.clientY-rc.top, d=Math.floor((mx-ml)/pw*nd), h=4+(my-mt)/ph*16; if(d<0||d>=nd) return;
    const iso=new Date(d0+d*DAYMS+12*3600000).toISOString().slice(0,10); if(window.sjGoTs) return sjGoTs(d0+d*DAYMS+h*3600000); setNight(iso).then(()=>{ const t=d0+d*DAYMS+h*3600000; if(t<UI.w[0]||t>UI.w[1]) UI.w=[UI.A,UI.A+DAYMS]; $('sl').value=Math.round(Math.max(0,Math.min(1,(t-UI.w[0])/(UI.w[1]-UI.w[0])))*1000); draw(true); $('cv').scrollIntoView({behavior:'smooth',block:'center'}); }); };
  c.onmousemove=ev=>{ const rc=c.getBoundingClientRect(), mx=ev.clientX-rc.left, my=ev.clientY-rc.top, d=Math.floor((mx-ml)/pw*nd), h=4+(my-mt)/ph*16, t=d0+d*DAYMS+h*3600000;
    const r=CAL.rows.find(r=>t>=r.a-10*60000&&t<=r.b+10*60000); c.title=(fDate(t)+' '+fTime(t))+(r?' — '+r.txt+' ('+fH(r.a)+'–'+fH(r.b)+')':''); }; }
/* liste de la saison : phénomènes observables (Soleil sous −6°, Saturne au-dessus de 10°) */
function seasList(){ if(!CAL.P) return; const now=Date.now(), futOn=CAL.lab===sSeasonOf(now), fl=$('cFutL'); if(fl) fl.style.display=futOn?'':'none';   /* « À venir seulement » : seulement dans la saison en cours */
  const fut=futOn&&$('cFut')&&$('cFut').checked, R=CAL.rows||calRows(), only=$('cObs').checked, L=R.filter(r=>(!only||okObs(r.a)||okObs(r.b))&&(!fut||r.b>=now)), N=L.length, lim=400;
  $('cList').innerHTML=N?L.slice(0,lim).map(r=>`<tr data-t="${r.a}"><td>${fDate(r.a)}</td><td>${fHT(r.a)}</td><td>${r.b>r.a?fH(r.b):''}</td><td><span class="k k${r.k}">${KL[r.k]}</span></td><td>${r.txt}</td></tr>`).join('')+(N>lim?`<tr><td colspan=5 class="tu">${T('… {0} autres (affinez avec les filtres)',N-lim)}</td></tr>`:''):'<tr><td colspan=5 class="tu">'+(only?T('Aucun phénomène observable depuis {0} pour ces filtres cette saison.',SITE.name):T('Aucun phénomène pour ces filtres cette saison.'))+'</td></tr>';
  $('cCount').textContent=T(N>1?'{0} phénomènes':'{0} phénomène',N);
  $('cList').querySelectorAll('tr[data-t]').forEach(tr=>tr.onclick=()=>{ const t=+tr.dataset.t, iso=new Date(t-12*3600000+3600000).toISOString().slice(0,10); if(window.sjGoTs) return sjGoTs(t); setNight(iso).then(()=>{ if(t<UI.w[0]||t>UI.w[1]) UI.w=[UI.A,UI.A+DAYMS]; $('sl').value=Math.round(Math.max(0,Math.min(1,(t-UI.w[0])/(UI.w[1]-UI.w[0])))*1000); draw(true); $('cv').scrollIntoView({behavior:'smooth',block:'center'}); }); }); }
function calInit(){ const chips=$('cChips'); chips.innerHTML=Object.keys(CAL.f).map(k=>`<label><input type="checkbox" data-k="${k}" checked> <span class="k k${k}">${KL[k]}</span></label>`).join(' ')+' &nbsp; '+[1,2,3,4,5,6,7,8].map(s=>`<label><input type="checkbox" data-s="${s}" checked> ${SN(s)}</label>`).join(' ');
  chips.querySelectorAll('input').forEach(i=>i.onchange=()=>{ if(i.dataset.k) CAL.f[i.dataset.k]=i.checked?1:0; else CAL.s[i.dataset.s]=i.checked?1:0; calDraw(); seasList(); });
  $('cObs').onchange=seasList; if($('cFut')) $('cFut').onchange=seasList; const L=calSeasonList();
  if($('now')) $('now').onclick=()=>setNight(sTodayIso());   /* nuit en cours, et donc calendrier de la saison en cours */
  document.addEventListener('pevTonight',()=>{ const cur=sSeasonOf(Date.now()); if(CAL.lab!==cur) calShow(cur); });
  $('cPrev').onclick=()=>{ const i=L.indexOf(CAL.lab); if(i>0) calShow(L[i-1]); }; $('cNext').onclick=()=>{ const i=L.indexOf(CAL.lab); if(i<L.length-1) calShow(L[i+1]); };
  window.addEventListener('resize',calDraw); }
function curT(){ return UI.w[0]+(UI.w[1]-UI.w[0])*(+$('sl').value)/1000; }
let RQ=0, RQT=0;
/* rendu progressif : 1 rayon par point pendant le mouvement, puis 3 × 3 rayons par point un instant après l'arrêt */
function draw(hq){ cancelAnimationFrame(RQ); clearTimeout(RQT); RQ=requestAnimationFrame(()=>drawNow(hq)); if(!hq&&!UI.play) RQT=setTimeout(()=>draw(true),280); }
function drawNow(hq){ if(!UI.w) return; const ts=curT(), G=satGeom(ts,UI.P,UI.cal), c=$('cv'), x=c.getContext('2d');
  const W=c.clientWidth, H=Math.round(W*0.52), dpr=Math.min(2,window.devicePixelRatio||1); if(c.width!==W*dpr){ c.width=W*dpr; c.height=H*dpr; c.style.height=H+'px'; }
  const ss=hq?3:1, px=Math.min(c.width/(2.12*SK.ROUT),c.height/(2.3*Math.max(1,SK.ROUT*Math.abs(Math.sin(G.B)))))*UI.zoom, cx=c.width/2, cy=c.height/2;
  const ro={px,flipX:UI.flipX,flipY:UI.flipY,tex:$('tx').checked?STEX:null,W:satW(ts-G.tau)};
  const glc=satRenderGL(G,c.width,c.height,cx,cy,ro,hq?(c.width*c.height>1.6e6?3:4):(c.width*c.height>1.6e6?2:3));   /* carte graphique : 3 × 3 rayons par point en mouvement (2 × 2 sur très grand écran), 3 × 3 ou 4 × 4 à l'arrêt, en grille tournée */
  x.fillStyle='#000'; x.fillRect(0,0,c.width,c.height);
  if(glc) x.drawImage(glc,0,0);
  else { const oc=document.createElement('canvas'); oc.width=c.width*ss; oc.height=c.height*ss; const ox=oc.getContext('2d'), im=ox.createImageData(oc.width,oc.height);
    satRender(G,im,cx*ss,cy*ss,Object.assign({},ro,{px:px*ss})); ox.putImageData(im,0,0); x.imageSmoothingQuality='high'; x.drawImage(oc,0,0,c.width,c.height); }
  const fx=UI.flipX?-1:1, fy=UI.flipY?-1:1; x.font=(11*dpr)+'px sans-serif';
  for(let s=1;s<=8;s++){ const m=satMoonState(G,s); if(!m) continue; const X=cx+m.x*px*fx, Y=cy-m.y*px*fy; if(X<-20||X>c.width+20||Y<-20||Y>c.height+20) continue;
    if(!m.hid){ const al=Math.min(1.6,SSAT[s].al/0.47), L=m.tv*m.sun*al*m.vis, g=Math.round(Math.min(255,225*L)); x.fillStyle=`rgb(${g},${Math.round(g*0.97)},${Math.round(g*0.92)})`; x.beginPath(); x.arc(X,Y,Math.max(1.3*dpr,m.R*px),0,7); x.fill(); }
    if($('lab').checked){ x.fillStyle=m.hid?'#557':'#9bf'; const st=sjPhase(s,m); x.fillText(SN(s)+(st?' ('+T('satellite '+st).replace(/^satellite /,'')+')':''),X+5*dpr,Y-4*dpr); } }
  /* orientation */
  x.fillStyle='#888'; const WL=/^(fr|es|it|pt)$/.test(SLANG)?'O':'W'; x.fillText((UI.flipY?'S':'N')+' ↑   '+(UI.flipX?WL:'E')+' ←',8*dpr,16*dpr);
  $('tm').innerHTML=T('{0} · Saturne à {1}° · Soleil à {2}°',fHT(ts),Math.round(satAlt(ts)),Math.round(sunAlt(ts)));
  const B=G.B/RAD, Bs=G.Bs/RAD, same=Math.sign(B)===Math.sign(Bs);
  const php=G.ph/RAD, sdR=Math.abs(B-Bs);
  $('inf').innerHTML=T('Diamètre équatorial {0}″ · anneaux {1}″ · ouverture des anneaux vue de la Terre B = {2}° ({3}), vue du Soleil B′ = {4}° · angle de phase {5}°',nfS(2*G.sz,1),nfS(2*G.sz*SK.ROUT,1),nfS(B,2),T(B>=0?'face nord':'face sud'),nfS(Bs,2),nfS(php,1))+
    (php<1?' — <b>'+T('effet d’opposition : anneaux plus brillants')+'</b>':php<2?' ('+T('anneaux en train de s’éclaircir à l’approche de l’opposition')+')':'')+'<br>'+
    (same?T('Face éclairée des anneaux visible.'):'<b>'+T('Face non éclairée des anneaux visible')+'</b> '+T('(Terre et Soleil de part et d’autre du plan des anneaux).'))+' '+
    T('Ombre des anneaux sur le globe : {0}.',sdR<0.15?T('presque confondue avec les anneaux'):Math.abs(Bs)>Math.abs(B)?T('décalée de {0}° (plus large que l’ouverture vue d’ici)',nfS(sdR,1)):T('décalée de {0}°',nfS(sdR,1)))+' '+
    T('Ombre du globe sur les anneaux : {0}.',php<0.5?T('cachée derrière le globe (opposition)'):T(skyXY(G,G.sd)[0]*fx>0?'visible du côté gauche du globe':'visible du côté droit du globe')); }
function playToggle(){ if(UI.play){ clearInterval(UI.play); UI.play=null; $('pl').textContent='▶'; draw(true); return; } $('pl').textContent='⏸';
  UI.play=setInterval(()=>{ let v=+$('sl').value+1; if(v>1000) v=0; $('sl').value=v; draw(false); },60); }
let STEX=null;
function loadTex(){ return new Promise(res=>{ const im=new Image(); im.onload=()=>{ const c=document.createElement('canvas'); c.width=im.width; c.height=im.height; const x=c.getContext('2d'); x.drawImage(im,0,0); const d=x.getImageData(0,0,c.width,c.height); STEX={w:c.width,h:c.height,data:d.data}; res(); }; im.onerror=()=>res(); im.src='tex/saturne.jpg'; }); }
function initSat(){ calInit(); const iso=sTodayIso();
  const q=new URLSearchParams(location.search); $('dt').value=q.get('d')||iso; $('dt').min=DMIN; $('dt').max=DMAX;
  $('dt').onchange=()=>setNight($('dt').value); $('pv').onclick=()=>{ const d=new Date($('dt').value+'T12:00:00Z'); d.setUTCDate(d.getUTCDate()-1); $('dt').value=d.toISOString().slice(0,10); setNight($('dt').value); };
  $('nx').onclick=()=>{ const d=new Date($('dt').value+'T12:00:00Z'); d.setUTCDate(d.getUTCDate()+1); $('dt').value=d.toISOString().slice(0,10); setNight($('dt').value); };
  $('sl').oninput=()=>draw(false); $('sl').onchange=()=>draw(true); $('pl').onclick=playToggle; $('lab').onchange=()=>draw(true); $('tx').onchange=()=>draw(true);
  $('fx').onchange=()=>{ UI.flipX=$('fx').checked; draw(true); }; $('fy').onchange=()=>{ UI.flipY=$('fy').checked; draw(true); };
  $('zm').oninput=()=>{ UI.zoom=+$('zm').value; draw(false); }; $('zm').onchange=()=>draw(true);
  window.addEventListener('resize',()=>draw(true));
  loadTex().then(()=>setNight($('dt').value)).then(()=>{ const t=q.get('t'); if(t){ const ts=Date.parse(t); $('sl').value=Math.round(Math.max(0,Math.min(1,(ts-UI.w[0])/(UI.w[1]-UI.w[0])))*1000); draw(true); } 
    if(q.get('test')) satSelfTest().then(r=>{ window.SAT_TEST=r; $('seas').innerHTML+='<br><b>Test des contacts : '+(r.ok?'OK':'ÉCHEC')+'</b> — '+r.n+' contacts sur '+r.seasons+' saisons, écart max '+r.max.toFixed(2)+' s'+(r.bad.length?' · '+JSON.stringify(r.bad.slice(0,5)):''); }); }); }
/* ---------- Saturne dans le cadre commun « … cette nuit » : mêmes commandes, météo, hauteurs, événements, plein écran que Jupiter ----------
   (dans l'enveloppe de fin-saturne : accès au moteur de Saturne ; les fonctions du cadre de Jupiter sont remplacées ici quand SATURNE) */
const SJ={P:{},cal:null,calA:null};
function sjP(A){ const lab=sSeasonOf(A+DAY/2); if(!(lab in SJ.P)){ SJ.P[lab]=null;
    sLoad(lab).then(p=>{ SJ.P[lab]=p; SJ.calA=null; GEN.A=null; if(typeof JN!=='undefined'&&JN.A!=null){ jnSet(JN.A,true); jnDraw(); } }).catch(()=>{ delete SJ.P[lab]; delete SLOAD[lab]; SJ.fail=lab; try{ jnDraw(); }catch(_){} }); }
  return SJ.P[lab]||null; }
/* éclipse puis occultation par Saturne (ou l'inverse) : contacts intermédiaires cachés, calculés par la page (premier contact, comme l'IMCCE), pour la barre en deux parties comme pour Jupiter */
function sjComb(e){ if(!e||!e.comb) return null; if(e._sc!==undefined) return e._sc; let r=null;
  try{ const st=ts=>satMoonState(sjGeom(ts),e.s)||{vis:1,sun:1}, find=(a,b,f)=>{ let q=a; while(q<=b&&!f(st(q))) q+=30000; if(q>b) return null; let lo=q-30000, hi=q; for(let k=0;k<6;k++){ const m=(lo+hi)/2; if(f(st(m))) hi=m; else lo=m; } return hi; };
    const a=e.t1, b=e.t2;
    if(e.comb==='SESO'){ const im=find(a,b,m=>m.vis<0.999), ex=im!=null?find(im,b,m=>m.sun>0.001):null; if(im!=null) r={segS:[a,im],segD:[im,b],C:[[a,1],[im,0],...(ex!=null?[[ex,0]]:[]),[b,1]]}; }
    else { const en=find(a,b,m=>m.sun<0.999), em=en!=null?find(en,b,m=>m.vis>0.001):null; if(em!=null) r={segS:[em,b],segD:[a,em],C:[[a,1],[en,0],[em,0],[b,1]]}; } }catch(_){ r=null; }
  return (e._sc=r); }
function sjBar(x,X,q,y,bh){ const r=sjComb(q); if(!r) return false; const seg=(p,c)=>{ const a=X(p[0]), b=Math.max(X(p[1]),a+2); x.fillStyle=c; x.fillRect(a,y-bh/2,b-a,bh); };
  seg(r.segS,'#4a5370'); seg(r.segD,'#7f9cc9');
  const rr=Math.max(2.5,bh*0.36); for(const [ts,v] of r.C){ x.beginPath(); x.arc(X(ts),y,rr,0,7); if(v){ x.fillStyle='#ffffff'; x.fill(); } else { x.fillStyle='#0b1024'; x.fill(); x.strokeStyle='#9aa7c7'; x.lineWidth=1.2; x.stroke(); x.lineWidth=1; } }
  return true; }
window.sjBar=sjBar; window.sjComb=sjComb;
function sjGeom(ts){ const A=nightStartOf(ts), P=sjP(A); if(P&&SJ.calA!==A){ SJ.cal=satCalib(P,A-3*3600000,A+DAY+3*3600000); SJ.calA=A; } return satGeom(ts,P,P?SJ.cal:null); }
/* orientation « pôle en haut » (comme le globe de Jupiter par défaut) : on tourne le repère du ciel de l'angle du pôle */
function sjPoleUp(G){ const c=Math.cos(G.PA), s=Math.sin(G.PA), e=G.e, n=G.nn;
  return Object.assign({},G,{nn:[c*n[0]+s*e[0],c*n[1]+s*e[1],c*n[2]+s*e[2]],e:[c*e[0]-s*n[0],c*e[1]-s*n[1],c*e[2]-s*n[2]],PA:0}); }
/* ---------- événements de la nuit, au format du cadre commun ---------- */
const SJCOL={DT:'#c58cff',TR:'#4fd1c5',OM:'#2a9d92',SE:'#cfd8e3',SO:'#8fa3c7',OC:'#5aa9ff',EC:'#ffa24a',AN:'#7fd3d3',DR:'#e8c96a'};
function sjEvents(A){ const P=sjP(A), a=A-12*3600000, b=A+DAY+12*3600000, L=P?sjEvList(P,a,b,'s'):[]; for(const e of sjObjEvents(a,b)){ e.id='s'+L.length; L.push(e); } for(const e of L) if(e.k==='GTR'){ e.mutIn=[]; visEv(e); } return L; }
/* phénomènes d'une période [a, b] ; pre : préfixe des identifiants ('s' pour la nuit ; rien pour la saison : id = rang dans la liste) */
/* ouverture des anneaux sur une saison, jour par jour : B (Terre), B′ (Soleil), élongation ; extrêmes de |B| pendant que Saturne est observable (élongation ≥ 30°) */
const SJB={};
function sjBext(lab){ if(SJB[lab]) return SJB[lab]; const [A,Bb]=seasBounds(lab), R=180/Math.PI, T=[], B=[], Bs=[], el=[];
  for(let ts=A; ts<=Bb; ts+=DAY){ const G=satGeom(ts,null), es=V3.add(V3.s(G.w,G.D),V3.s(G.sd,G.Dsun)), c=V3.dot(G.w,V3.n(es)); T.push(ts); B.push(G.B*R); Bs.push(G.Bs*R); el.push(Math.acos(Math.max(-1,Math.min(1,c)))*R); }
  const a=B.map(Math.abs), ok=i=>el[i]>=30, ext=[]; let hi=null, lo=null;
  for(let i=1;i<a.length-1;i++){ if(!ok(i-1)||!ok(i)||!ok(i+1)) continue;
    const pk=(a[i]>a[i-1]&&a[i]>=a[i+1])?1:(a[i]<a[i-1]&&a[i]<=a[i+1])?-1:0; if(!pk) continue;
    const den=a[i-1]-2*a[i]+a[i+1], dx=den?Math.max(-0.5,Math.min(0.5,(a[i-1]-a[i+1])/(2*den))):0, v=a[i]-(a[i-1]-a[i+1])*dx/4, ts=T[i]+dx*DAY;
    if(pk>0&&(!hi||v>hi[2])) hi=['BHI',ts,v*Math.sign(B[i])]; if(pk<0&&v>0.05&&(!lo||v<Math.abs(lo[2]))) lo=['BLO',ts,v*Math.sign(B[i])]; }
  if(hi) ext.push(hi); if(lo) ext.push(lo);
  return (SJB[lab]={T,B,Bs,el,ext}); }
/* petite courbe de B et B′ sous le calendrier (saison affichée) */
function satBDraw(){ const cv=document.getElementById('satBcv'); if(!cv||!CS.lab||!cv.offsetParent) return; const S=sjBext(CS.lab), {x,w,h}=fitCanvas(cv,130), pl=44, pr=12, pt=14, pb=20, n=S.T.length;
  x.fillStyle='#0b1024'; x.fillRect(0,0,w,h); if(n<2) return;
  const vals=S.B.concat(S.Bs); let y0=Math.floor(Math.min(...vals)-0.5), y1=Math.ceil(Math.max(...vals)+0.5); if(y1-y0<2){ y0-=1; y1+=1; }
  const X=i=>pl+(w-pl-pr)*i/(n-1), Xt=ts=>X((ts-S.T[0])/DAY), Y=v=>pt+(h-pt-pb)*(y1-v)/(y1-y0);
  /* période où Saturne est observable (élongation ≥ 30°) */
  x.fillStyle='rgba(120,140,200,.10)'; for(let i=0;i<n;i++) if(S.el[i]>=30) x.fillRect(X(i)-0.5,pt,(w-pl-pr)/(n-1)+1,h-pt-pb);
  x.font='10px system-ui'; x.fillStyle='#9aa7c7'; x.strokeStyle='rgba(154,167,199,.18)'; x.lineWidth=1; x.textAlign='right';
  const st=Math.max(1,Math.ceil((y1-y0)/5)); for(let v=Math.ceil(y0/st)*st; v<=y1; v+=st){ x.beginPath(); x.moveTo(pl,Y(v)); x.lineTo(w-pr,Y(v)); x.stroke(); x.fillText(nfS(v,0)+'°',pl-4,Y(v)+3); }
  x.textAlign='center'; for(let i=0;i<n;i++){ const d=new Date(S.T[i]); if(d.getDate()===1){ x.beginPath(); x.moveTo(X(i),pt); x.lineTo(X(i),h-pb); x.stroke(); x.fillText(d.toLocaleDateString(LANG,{month:'short'}),X(i)+14,h-6); } }
  const line=(arr,col,dash)=>{ x.strokeStyle=col; x.lineWidth=2; x.setLineDash(dash||[]); x.beginPath(); arr.forEach((v,i)=>i?x.lineTo(X(i),Y(v)):x.moveTo(X(i),Y(v))); x.stroke(); x.setLineDash([]); };
  line(S.Bs,'#ffd27a',[5,3]); line(S.B,'#e8eefc');
  for(const [dk,ts,v] of S.ext){ const X0=Xt(ts), Y0=Y(v); x.fillStyle='#e8eefc'; x.beginPath(); x.arc(X0,Y0,4,0,7); x.fill(); x.fillStyle='#e8eefc'; x.font='bold 10.5px system-ui'; x.fillText((dk==='BHI'?T('plus ouverts'):T('plus fermés'))+' '+nfS(Math.abs(v),1)+'°',Math.max(pl+40,Math.min(w-pr-40,X0)),dk==='BHI'?(v>=0?Y0-7:Y0+14):(v>=0?Y0+14:Y0-7)); }
  const now=Date.now(); if(now>=S.T[0]&&now<=S.T[n-1]){ x.strokeStyle='#ffd27a'; x.globalAlpha=.6; x.beginPath(); x.moveTo(Xt(now),pt); x.lineTo(Xt(now),h-pb); x.stroke(); x.globalAlpha=1; }
  x.textAlign='left'; x.font='10.5px system-ui'; x.fillStyle='#e8eefc'; x.fillText(T('B : ouverture vue de la Terre'),pl+6,pt+2); x.fillStyle='#ffd27a'; x.fillText(T('B′ : vue du Soleil (pointillé)'),pl+190,pt+2); }
window.satBDraw=satBDraw; window.sjBext=sjBext;
function sjEvList(P,a,b,pre,lab){ const S=P.S, q=x=>S.T0+x*100, L=[], push=e=>{ if(e.s===7||e.s2===7) return; if(e.t2>=a&&e.t1<b){ e.id=pre?pre+L.length:L.length; e.sat=1; e.gen=1; e.dur=(e.t2-e.t1)/60000; e.src='IMCCE'; e.srcd=t('IMCCE (phénomènes des satellites)'); if(lab) e.cs=lab; L.push(e); } };
  for(const [sh,s,c1,c2,d1,d2] of S.tr) push({k:'TR',sh,s,t1:q(c1),t2:q(c2),f1:q(c1)-d1*30000,f2:q(c2)+d2*30000,tm:(q(c1)+q(c2))/2,nm:T(sh?'Ombre de {0}':'Transit de {0}',SN(s))});
  /* éclipse ou occultation par Saturne : début et fin quand les deux se voient ; sinon (le satellite passe de l'ombre derrière le globe, ou l'inverse) un seul instant */
  for(const [k,arr,nm,n1,n2] of [['SE',S.je,'Éclipse de {0} par Saturne','{0} : début d’éclipse par Saturne','{0} : fin d’éclipse par Saturne'],['SO',S.oc,'Occultation de {0} par Saturne','{0} : immersion derrière Saturne','{0} : émersion de Saturne']]) for(const [s,cD,cR,dD,dR] of arr){
    const tD=cD!=null?q(cD)-dD*30000:null, tR=cR!=null?q(cR)+dR*30000:null, t1=tD??tR, t2=tR??tD; push({k,s,tD,tR,t1,t2,f1:t1,f2:t2,tm:(t1+t2)/2,pt:tD==null||tR==null,nm:T(tD!=null&&tR!=null?nm:tD!=null?n1:n2,SN(s))}); }
  /* éclipse et occultation par Saturne qui s'enchaînent (le satellite passe de l'ombre derrière le globe, ou l'inverse) : une ligne réunie,
     du contact observable de début à celui de fin, montrée seulement quand les deux cases sont cochées ; sinon les deux phénomènes séparés */
  { const add=[]; for(const [k1,k2,nm] of [['SE','SO','Éclipse puis occultation de {0} par Saturne'],['SO','SE','Occultation puis éclipse de {0} par Saturne']]) for(const e of L){ if(e.k!==k1||e._part||e.tD==null||e.tR!=null) continue;
      let best=null; for(const o of L){ if(o.k!==k2||o.s!==e.s||o._part||o.tR==null||o.tD!=null||o.tR<=e.tD||o.tR-e.tD>16*3600000) continue; if(!best||o.tR<best.tR) best=o; }
      if(best){ e._part=best._part=1; const c=Object.assign({},e,{_part:0,tR:null,t2:best.tR,f2:best.f2,tR2:best.tR,pt:false,comb:k1+k2}); c.tm=(c.t1+c.t2)/2; c.dur=(c.t2-c.t1)/60000; c.nm=T(nm,SN(e.s)); add.push(c); } }
    for(const c of add){ c.id=pre?pre+L.length:L.length; L.push(c); } }
  for(const [ty,s1,s2,t1,t2,tm,dr] of S.mu) push({k:ty.slice(0,2)==='OC'?'OC':'EC',s:s1,s2,a:s1,b:s2,t1:q(t1),t2:q(t2),tm:q(tm),dr,df:dr==null?undefined:dr,nm:muTxt(ty,s1,s2,dr)});
  for(const [ty,s1,t1,t2] of (S.rg||[])) push({k:'AN',ty,s:s1,t1:q(t1),t2:q(t2),tm:(q(t1)+q(t2))/2,nm:T(RGC[ty],SN(s1))});
  for(const [dk,tt,v] of (S.dr||[])) push({k:'DR',dk,s:0,pt:true,t1:q(tt),t2:q(tt),tm:q(tt),nm:T(DRL[dk],nfS(Math.abs(v),1))});
  /* ouverture des anneaux la plus grande et la plus petite de la saison (pendant que Saturne est observable) */
  if(lab) for(const [dk,ts,v] of sjBext(lab).ext) push({k:'DR',dk,s:0,pt:true,t1:ts,t2:ts,tm:ts,nm:T(dk==='BHI'?'Anneaux les plus ouverts de la saison (B = {0}°)':'Anneaux les plus fermés de la saison (B = {0}°)',nfS(Math.abs(v),1))});
  /* transits multiples : au moins deux objets (disques ou ombres) de deux satellites différents en même temps devant le globe,
     comptés pour Téthys, Dioné, Rhéa et Titan (Mimas, Encelade et Japet restent en transits simples) ; même règle que pour Jupiter */
  for(const e of dtFromTR(L.filter(e=>e.k==='TR'&&e.s>=3&&e.s<=6),o=>o)){ e.id=pre?pre+L.length:L.length; e.sat=1; e.gen=1; e.src='IMCCE'; e.srcd=t('IMCCE (phénomènes des satellites)'); if(lab) e.cs=lab;
    e.nm=catTxt(e)+' ('+[...new Set(e.objs.map(o=>o.s))].sort().map(SN).join(', ')+')'; L.push(e); }
  return L; }

/* ---------- objets personnalisés sur Saturne (tempêtes…) : longitude en Système I, II ou III (UAI), stockée en Système III ----------
   W1 = 227,90° + 844,3° d, W2 = 104,90° + 812,0° d, W3 = 38,90° + 810,7939024° d (d : jours depuis J2000, temps de lumière compris) */
const SW0=[0,227.90,104.90,38.90], SWR=[0,844.3,812.0,810.7939024], SROT=810.7939024-0.0332;   /* SROT : vitesse apparente du méridien central (°/jour) */
function satCM(ts,sys){ const G=satGeom(ts,null), p=G.p, ax=V3.n(V3.cr([0,0,1],p)), ay=V3.cr(p,ax), mw=V3.s(G.w,-1), d=((ts-G.tau)+SK.TT)/86400000+2440587.5-2451545;
  const W=SW0[sys]+SWR[sys]*d; return (((W-Math.atan2(V3.dot(mw,ay),V3.dot(mw,ax))*180/Math.PI)%360)+360)%360; }
function sjSpotXYZ(G,lonW,latg,ts){ const p=G.p, ax=V3.n(V3.cr([0,0,1],p)), ay=V3.cr(p,ax), d=((ts-G.tau)+SK.TT)/86400000+2440587.5-2451545, W=SW0[3]+SWR[3]*d,
    th=(W-lonW)*Math.PI/180, e=V3.add(V3.s(ax,Math.cos(th)),V3.s(ay,Math.sin(th))), c=Math.atan(SK.BP*SK.BP*Math.tan(latg*Math.PI/180)), rho=1/Math.sqrt(Math.cos(c)**2+Math.sin(c)**2/(SK.BP*SK.BP));
  return V3.add(V3.s(e,rho*Math.cos(c)),V3.s(p,rho*Math.sin(c))); }
function sjObjEvents(a,b,lab){ const L=[], hw=90/SROT*DAY;
  for(const f of OBJK){ const S=SPOTS[f]; if(!S||!S.show) continue; let q=a;
    while(q<b){ let tr=q+(((spotLon(f,q)-cmII(q))%360+360)%360)/SROT*DAY; for(let k=0;k<3;k++) tr+=wrap180(spotLon(f,tr)-cmII(tr))/SROT*DAY;
      if(tr>=a&&tr<b) L.push({k:'GTR',f,t1:tr-hw,t2:tr+hw,tm:tr,dur:2*hw/60000,src:'calc',gen:1,cs:lab}); q=tr+0.3*DAY; } }
  return L; }
/* ---------- globe ---------- */
/* ---------- textures des satellites (cartes de Stellarium : Oleg Pluton « Helleformer », FarGetaNik — CC BY 4.0 ; Dioné et Encelade : NASA/CICLOPS ;
   Japet : carte de Fridger Schrempp, Celestia, GPL v2+, contraste accentué pour rendre le rapport d’albédo réel d’environ 10 entre Cassini Regio et le reste). Toutes recentrées sur la longitude 0°, est vers la droite.
   Orientation : rotation synchrone, la longitude 0° tournée vers Saturne et 90° O vers l'avant de l'orbite, d'après les positions IMCCE à chaque instant.
   Cela reprend les librations réelles (celle de Mimas, liée à la résonance avec Téthys, atteint une trentaine de degrés, que la formule UAI
   W0 + W1·d sans ses termes périodiques ignore) ; écart restant pour Titan et Japet (orbites un peu excentriques) : ±3° au plus. ---------- */
const MTEX={}, MTN={1:'mimas',2:'encelade',3:'tethys',4:'dione',5:'rhea',6:'titan',8:'japet'};
function loadMTex(){ return Promise.all(Object.entries(MTN).map(([k,n])=>new Promise(res=>{ const im=new Image(); im.onload=()=>{ try{ const c=document.createElement('canvas'); c.width=im.width; c.height=im.height; const q=c.getContext('2d'); q.drawImage(im,0,0); MTEX[k]={w:c.width,h:c.height,d:q.getImageData(0,0,c.width,c.height).data}; }catch(_){} res(); }; im.onerror=()=>res(); im.src='tex/sat-'+n+'.jpg'; }))); }
let SJG=null;   /* géométrie de l'image en cours de dessin (orientation des satellites) */
function sjPoleJ(ts){ const T=((ts+SK.TT)/86400000+2440587.5-2451545)/36525, a=(318.16-3.949*T)*Math.PI/180, d=(75.03-1.143*T)*Math.PI/180; return [Math.cos(d)*Math.cos(a),Math.cos(d)*Math.sin(a),Math.sin(d)]; }   /* pôle de Japet (UAI) */
function sjMoonTex(x,X,Y,r,m,s,gain){ const G=SJG, Tx=MTEX[s]; if(!G||!Tx||!G.sat||!G.sat[s]) return false;
  const d=DPR(), n=Math.max(4,Math.ceil(r*d)), N=2*n+1, c=sjMoonTex.c||(sjMoonTex.c=document.createElement('canvas')); c.width=N; c.height=N;
  const q=c.getContext('2d'), im=q.createImageData(N,N), D=im.data, rv=G.sat[s], P=s===8?sjPoleJ(DRAW_TS):G.p, toS=V3.s(rv,-1),
    Xb=V3.n(V3.sub(toS,V3.s(P,V3.dot(toS,P)))), Yb=V3.cr(P,Xb), e=G.e, nn=G.nn, w=G.w, sd=G.sd, part=m.vis<0.999;
  for(let j=0;j<N;j++){ const vc=(j-n)/n; for(let i=0;i<N;i++){ const u=(i-n)/n, rr=u*u+vc*vc; if(rr>1) continue; const sq=Math.sqrt(1-rr);
      const nx=-u*e[0]-vc*nn[0]-sq*w[0], ny=-u*e[1]-vc*nn[1]-sq*w[1], nz=-u*e[2]-vc*nn[2]-sq*w[2];
      if(part){ const xs=m.x+u*m.R, ys=m.y-vc*m.R, h=ellHit(G,rayPt(G,xs,ys,0),G.w); if(h&&h[0]<m.z) continue; }   /* partie cachée par le globe */
      const mu0=nx*sd[0]+ny*sd[1]+nz*sd[2], mu=sq; const lat=Math.asin(Math.max(-1,Math.min(1,nx*P[0]+ny*P[1]+nz*P[2]))), lon=Math.atan2(nx*Yb[0]+ny*Yb[1]+nz*Yb[2],nx*Xb[0]+ny*Xb[1]+nz*Xb[2]);
      const tu=Math.floor(((lon/(2*Math.PI)+0.5)%1+1)%1*Tx.w)%Tx.w, tv=Math.min(Tx.h-1,Math.max(0,Math.floor((0.5-lat/Math.PI)*Tx.h))), o=4*(tv*Tx.w+tu);
      const L=mu0>0?gain*(0.55*2*mu0/(mu0+mu)+0.45*mu0):0, k=4*(j*N+i), a=Math.min(1,(1-Math.sqrt(rr))*n*1.5+0.15);
      D[k]=Math.min(255,Tx.d[o]*L); D[k+1]=Math.min(255,Tx.d[o+1]*L); D[k+2]=Math.min(255,Tx.d[o+2]*L); D[k+3]=255*Math.min(1,a+0.85); } }
  q.putImageData(im,0,0); x.drawImage(c,X-N/(2*d),Y-N/(2*d),N/d,N/d); return true; }
/* état affiché à côté du nom : entrée ou sortie, d'après l'état une minute plus tard (un seul nom, pas « entre ou sort ») */
function sjPhase(s,m){ const nx=()=>{ try{ return satMoonState(sjGeom((DRAW_TS||Date.now())+60000),s); }catch(_){ return null; } };
  if(m.hid) return 'caché';
  if(m.vis<0.999){ const n=nx(); return n&&n.vis>m.vis?'ressort de derrière le globe':'passe derrière le globe'; }
  if(m.sun<0.02) return 'éclipsé';
  if(m.sun<0.98){ const n=nx(); return n&&n.sun>m.sun?'sort de l’ombre':'entre dans l’ombre'; }
  return m.tv<0.98?'derrière les anneaux':''; }
function sjMoon(x,X,Y,r,m,s,lab,minTex=4){ const al=Math.min(1.6,SSAT[s].al/0.47), L=m.tv*m.sun*al*m.vis;
  if(L>0.02&&r>=minTex&&sjMoonTex(x,X,Y,r,m,s,1.15*m.tv*m.sun*Math.min(1.25,s===8?1:al))){}
  else if(L>0.02){ const g=Math.round(Math.min(255,60+190*Math.min(1,L))); x.fillStyle=`rgb(${g},${Math.round(g*0.97)},${Math.round(g*0.92)})`; x.beginPath(); x.arc(X,Y,r,0,7); x.fill(); }
  else { x.fillStyle='rgba(40,45,60,.55)'; x.beginPath(); x.arc(X,Y,r,0,7); x.fill(); x.strokeStyle='rgba(207,216,227,.6)'; x.setLineDash([2,2]); x.beginPath(); x.arc(X,Y,r+2,0,7); x.stroke(); x.setLineDash([]); }
  if(lab){ const st=sjPhase(s,m);
    label(x,SN(s)+(st?' ('+T('satellite '+st).replace(/^satellite /,'')+')':''),X,Y-r-6,L>0.02?'#c9d2ea':'#8f9bb8','12px system-ui'); } }
function sjGlobe(ts,H){ DRAW_TS=ts; const cv=document.getElementById('jnCv'), {x,w,h}=fitCanvas(cv,H); x.fillStyle='#03050c'; x.fillRect(0,0,w,h);
  const G0=sjGeom(ts), G=JN.ori==='sky'?G0:sjPoleUp(G0), sb=Math.max(0.12,Math.abs(Math.sin(G.B)));
  let Rr=Math.min((w/2-8)/1.03,(h/2-8)/Math.max(sb*1.03,1/SK.ROUT*1.05),cv._fsH?1e9:250);   /* Rr : rayon extérieur des anneaux en pixels */
  zmUse(cv); ZM.rot=0; const V=zmApply(x,w,h,w/2,h/2,Rr,null,8*SK.ROUT,1/sb,(w/2)/(Rr/SK.ROUT*62));
  x.setTransform(DPR(),0,0,DPR(),0,0); ZS=1;
  const z=V.z, sx=(w/2-V.X)*z+w/2, sy=(h/2-V.Y)*z+h/2, R=Rr/SK.ROUT*z, d=DPR();
  const ro={px:R*d,flipX:false,flipY:false,tex:STEX,W:satW(ts-G.tau)};
  const glc=satRenderGL(G,cv.width,cv.height,sx*d,sy*d,ro,(JN.play||(JN.rt&&JN.rt.on))?(cv.width*cv.height>1.6e6?2:3):(cv.width*cv.height>1.6e6?3:4));
  x.save(); x.setTransform(1,0,0,1,0,0);
  if(glc) x.drawImage(glc,0,0); else { const im=x.createImageData(cv.width,cv.height); satRender(G,im,sx*d,sy*d,ro); x.putImageData(im,0,0); }
  x.restore();
  for(const f of OBJK){ const S=SPOTS[f]; if(!S||!S.show) continue; const r=sjSpotXYZ(G,spotLon(f,ts),+S.lat,ts), z=V3.dot(r,G.p), n=V3.n(V3.add(r,V3.s(G.p,z*(1/(SK.BP*SK.BP)-1))));
    if(-V3.dot(n,G.w)<=0) continue; const [px,py]=skyXY(G,r), X=sx+px*R, Y=sy-py*R; x.strokeStyle=objCol(f); x.lineWidth=2; x.beginPath(); x.arc(X,Y,Math.max(4,R*0.04),0,7); x.stroke(); x.lineWidth=1;
    label(x,spotName(f),X,Y-Math.max(4,R*0.04)-6,objCol(f,1),'bold 11.5px system-ui'); }
  SJG=G;
  if(G.sat&&G.sat[1]) for(const s of [1,2,3,4,5,6,8]){ const m=satMoonState(G,s); if(!m||m.hid) continue; const X=sx+m.x*R, Y=sy-m.y*R; if(X<-40||X>w+40||Y<-40||Y>h+40) continue;
    sjMoon(x,X,Y,Math.max(2.2,m.R*R),m,s,true); }
  zmEnd(x,w,h); zbarUpd();
  x.fillStyle='#9aa7c7'; x.font='11px system-ui'; x.textAlign='right'; x.fillText(JN.ori==='sky'?t('N ↑   E ←'):t('N ↑   O →'),w-10,16); x.textAlign='left';
  if(G.sat&&G.sat[1]) cmTag(x,w,h,DRAW_TS||Date.now());   /* méridiens centraux des Systèmes I, II et III, comme pour Jupiter */
  if(!G.sat||!G.sat[1]){ x.fillStyle='#9aa7c7'; x.font='12px system-ui'; x.fillText(SJ.fail?T('Données de la saison {0} indisponibles',SJ.fail):t('Chargement…'),10,h-12); } }
/* configuration générale : les 8 satellites, Saturne au centre (pôle en haut) */
function sjCfg(ts,H){ DRAW_TS=ts; const cv=document.getElementById('jnCfg'), {x,w,h}=fitCanvas(cv,H); x.fillStyle='#03050c'; x.fillRect(0,0,w,h);
  const G=sjPoleUp(sjGeom(ts)), sb=Math.abs(Math.sin(G.B)), M=[]; if(G.sat&&G.sat[1]) for(const s of [1,2,3,4,5,6]){ const m=satMoonState(G,s); if(m) M.push([s,m]); }   /* échelle : jusqu'à Titan (Hypérion et Japet hors de l'échelle) */
  const JP=G.sat&&G.sat[8]?satMoonState(G,8):null; SJG=G;
  const maxX=Math.max(SK.ROUT+0.5,...M.map(([s,m])=>Math.abs(m.x)+1.5)), maxY=Math.max(1.2,...M.map(([s,m])=>Math.abs(m.y)+0.3)), R=Math.min((w/2-12)/maxX,(h/2-16)/maxY,h/2/(SK.ROUT*1.1)), cx=w/2, cy=h/2;
  const rx=SK.ROUT*R, ry=Math.max(0.6,rx*sb), gy=R*Math.sqrt(SK.BP*SK.BP*(1-sb*sb)+sb*sb);
  /* Saturne avec sa texture, ses anneaux et ses ombres, même rendu que l'animation (carte graphique) ; sinon formes simples */
  let glc=null; try{ const d=DPR(), ro={px:R*d,flipX:false,flipY:false,tex:STEX,W:satW(ts-G.tau)}; glc=satRenderGL(G,cv.width,cv.height,cx*d,cy*d,ro,3); if(glc){ x.save(); x.setTransform(1,0,0,1,0,0); x.drawImage(glc,0,0); x.restore(); } }catch(_){ glc=null; }
  if(!glc){ x.strokeStyle='rgba(205,190,160,.75)'; x.lineWidth=Math.max(1,R*0.35); x.beginPath(); x.ellipse(cx,cy,rx*0.88,ry*0.88,0,Math.PI,2*Math.PI,G.B<0); x.stroke();
    x.fillStyle='#d9c49a'; x.beginPath(); x.ellipse(cx,cy,R,gy,0,0,7); x.fill();
    x.beginPath(); x.ellipse(cx,cy,rx*0.88,ry*0.88,0,0,Math.PI,G.B<0); x.stroke(); x.lineWidth=1; }
  const LB=[]; M.sort((p,q)=>q[1].z-p[1].z).forEach(([s,m])=>{ if(m.hid) return; const X=cx+m.x*R, Y=cy-m.y*R, r=Math.max(3,m.R*R*1.6);
    sjMoon(x,X,Y,r,m,s,false,2.5); if(R<12&&Math.hypot(m.x,m.y)<SK.ROUT+0.3) return;
    const tx=SN(s); x.font='11.5px system-ui'; const tw=x.measureText(tx).width, up=LB.some(q=>!q.up&&Math.abs(q.X-X)<(q.w+tw)/2+6); LB.push({X,w:tw,up}); label(x,tx,X,Y+(up?-r-6:r+14),'#c9d2ea','11.5px system-ui'); });
  if(JP&&!JP.hid){ const X=cx+JP.x*R, Y=cy-JP.y*R;
    if(X>14&&X<w-14&&Y>14&&Y<h-14){ const r=Math.max(3,JP.R*R*1.6); sjMoon(x,X,Y,r,JP,8,false,2.5); label(x,SN(8),X,Y+r+14,'#c9d2ea','11.5px system-ui'); }
    else { const right=JP.x>0, ay=Math.max(26,Math.min(h-10,cy-JP.y*R*Math.min(1,(w/2-30)/Math.max(1,Math.abs(JP.x*R))))), tx=right?SN(8)+' →':'← '+SN(8);   /* Japet hors du cadre : flèche au bord, du côté où il se trouve */
      x.font='11.5px system-ui'; x.fillStyle='#c9d2ea'; x.textAlign=right?'right':'left'; x.fillText(tx,right?w-8:8,ay); x.textAlign='left'; } }
  x.fillStyle='#9aa7c7'; x.font='11px system-ui'; x.textAlign='right'; x.fillText(t('N ↑   O →'),w-8,14); x.textAlign='left'; }
/* cases d'information (à droite du globe) */
function sjKv(ts){ const v=altOf(ts), aa=jupAltAz(ts), G=sjGeom(ts), dp=dispAt(aa.alt), B=G.B/RAD_R, Bs=G.Bs/RAD_R, ph=G.ph/RAD_R, same=Math.sign(B)===Math.sign(Bs), sdR=Math.abs(B-Bs);
  /* cases courtes (une ou deux lignes, comme pour Jupiter) : le détail est dans l'infobulle, pour laisser la hauteur au graphique de hauteur et des conditions */
  const card=(b,s,ti)=>`<div${ti?` title="${escH(ti)}"`:''}><b>${b}</b><span>${s}</span></div>`;
  const left=skyXY(sjPoleUp(G),G.sd)[0]>0, gS=T('Ombre du globe sur les anneaux : {0}.',T(left?'visible du côté gauche du globe':'visible du côté droit du globe')),
    rS=T('Ombre des anneaux sur le globe : {0}.',sdR<0.15?T('presque confondue avec les anneaux'):Math.abs(Bs)>Math.abs(B)?T('décalée de {0}° (plus large que l’ouverture vue d’ici)',nf(sdR,1)):T('décalée de {0}°',nf(sdR,1))),
    oS=ph<1?T('effet d’opposition : anneaux plus brillants'):ph<2?T('anneaux en train de s’éclaircir à l’approche de l’opposition'):'';
  document.getElementById('jnKv').innerHTML=[
    card(`${nf(aa.alt,0)}°`,t('hauteur de Jupiter (azimut {0}°) · Soleil {1}°',nf(aa.az,0),nf(v.s,0))),
    card(`B ${nf(B,1)}° · B′ ${nf(Bs,1)}°`+(same?'':' ◐'),T('ouverture des anneaux (Terre · Soleil)')+' · '+T(B>=0?'face nord':'face sud'),
      T('ouverture des anneaux vue de la Terre et du Soleil')+' · '+T(B>=0?'face nord':'face sud')+(same?'':' · '+T('Face non éclairée des anneaux visible'))),
    card(`${nf(2*G.sz,1)}″ · ${nf(2*G.sz*SK.ROUT,1)}″`,T('diamètre équatorial · anneaux')+` · ${nf(G.D,3)} ${t('ua')}`),
    card(`${nf(G.PA/RAD_R,1)}°`,t('angle du pôle nord (orientation du globe dans le ciel)')),
    card(dp===null?'—':`${nf(dp,1)}″`,t('dispersion atmosphérique')+(dp===null?'':' · '+dispShort(dp))),
    card(`${nf(ph,1)}°`,T('angle de phase')+' · '+(ph<1?T('effet d’opposition'):ph<2?T('opposition proche'):T(left?'ombre du globe à gauche':'ombre du globe à droite')),
      [T('angle de phase')+' '+nf(ph,1)+'°',oS,gS,rS].filter(Boolean).join(' · ').replace(/\.( ·|$)/g,'$1'))
  ].join(''); }
/* clic sur un phénomène : on va à son début dans l'animation (pas de fenêtre séparée pour Saturne) */
function sjGoTs(ts){ const A=nightStartOf(ts); if(A!==JN.A) JN.ctl.go(A); if(ts<JN.w[0]||ts>JN.w[1]) JN.ctl.range('24');
  const sl=document.getElementById('jnSl'); sl.value=Math.max(0,Math.min(1000,(ts-JN.w[0])/(JN.w[1]-JN.w[0])*1000)); jnDraw(); JN.ctl.url(); }
if(SATURNE){
  jnGen=function(A){ if(GEN.A===A) return; GEN.A=A; GEN.tr=[]; GEN.je=[]; GEN.src='imcce'; GEN.ev=A==null?[]:sjEvents(A); if(A!=null&&!sjP(A)) GEN.A=null; };
  jnEVs=function(A){ if(GEN.A!==A) jnGen(A); return GEN.A===A?GEN.ev:[]; };
  jnGlobe=sjGlobe; jnCfg=sjCfg; jnKv=sjKv;
  jnEvName=function(q){ return q.nm||title(q); };
  dtObjTxt=function(o){ return T(o.k==='T'?'Transit de {0}':'Ombre de {0}',SN(o.s)); };
  jnEvCol=function(q){ return q.k==='TR'&&q.sh?SJCOL.OM:SJCOL[q.k]||'#cfd8e3'; };
  { const t0=title, h0=titleHTML; title=function(e){ return e&&e.sat?e.nm:t0(e); }; titleHTML=function(e){ return e&&e.sat?escH(e.nm):h0(e); }; }
  { const o0=openDetail; openDetail=function(e,r){ if(e&&e.sat){ if(jnGoEv(e)) return; sjGoTs(e.f1??e.t1); return; } return o0(e,r); }; }
  { const h0=jnHead; jnHead=function(){ h0(); const o=document.getElementById('jnOut'); if(o) o.style.display='none'; }; }
  window.sjGoTs=sjGoTs;
  /* objets : méridiens centraux, passages, dérive et vent en Système III de Saturne */
  cmII=ts=>satCM(ts,3); cmSys=(ts,sys)=>satCM(ts,sys||3);
  spotTransit=(f,ts)=>ts+wrap180(spotLon(f,ts)-cmII(ts))/SROT*DAY;
  windToDrift=(u,lat)=>{ const re=60268e3, rp=54364e3, tg=Math.tan(lat*Math.PI/180), rho=re/Math.sqrt(1+(rp*rp)/(re*re)*tg*tg); return -u*86400*30/rho*180/Math.PI*30.4375/30; };
  regenGTR=function(){ CS.cache={}; GEN.A=null;   /* passages des objets recalculés sans changer la saison ni les dates de la liste */
    try{ if(CS.lab&&SEASF[CS.lab]){ const S=seasEV(CS.lab,SEASF[CS.lab]); if(CS_ON){ CS_ON.L.forEach(e=>{ if(e.k==='TR') trlDel(e); }); CS_ON.L=S.L; S.L.forEach(e=>{ if(e.k==='TR') trlAdd(e); }); } EV=S.L; recomputeVis(); shown=computeShown(); renderTable(); bgCache=null; drawChart(); } }catch(e){ console.error(e); }
    try{ if(JN.A!=null){ jnSet(JN.A,true); jnDraw(); } }catch(_){} };
  /* « Fixer » : Saturne ou l'un des 8 satellites reste immobile dans l'animation (deux lignes de boutons) */
  { const SFC=['#e9d7b0','#d9d9d9','#f2f2f2','#9fd3ff','#d6cfc4','#c8c8c8','#f4c26b','#c9b8ff','#a8e6a1'];
    const z0=zmLkPos; zmLkPos=function(S){ S=S||ZM; if(S&&S.cv&&S.cv.id==='jnCv'){ const k=S.lk; if(!k) return null; try{ const G0=sjGeom(DRAW_TS), G=JN.ori==='sky'?G0:sjPoleUp(G0), m=satMoonState(G,k); return m?[m.x/SK.ROUT,m.y/SK.ROUT]:null; }catch(_){ return null; } } return z0(S); };
    const f0=zmFbUpd; zmFbUpd=function(S){ if(!S||!S.fbar||S.cv.id!=='jnCv') return f0(S); const show=S.on; S.fbar.style.display=show?'flex':'none'; S.fblab.style.display=show&&S.lk?'':'none';
      S.fbar.querySelectorAll('button').forEach(b=>{ const k=+b.dataset.k; b.classList.toggle('on',k===S.lk); b.style.setProperty('--fc',SFC[k]); });
      if(S.lk){ S.fblab.textContent=t('Fixé : {0}',SN(S.lk)); S.fblab.style.color=SFC[S.lk]; } };
    const S=ZMS.jnCv; if(S&&S.fbar){ S.fbar.classList.add('fbar2'); const bt=k=>`<button type="button" data-k="${k}">${k?SN(k):t('Saturne')}</button>`; S.fbar.innerHTML=`<div class="fbRow"><span class="fbT">${t('Fixer :')}</span>${[0,1,2].map(bt).join('')}</div><div class="fbRow">${[3,4,5,6,8].map(bt).join('')}</div>`;   /* deux lignes ; le cadre épouse la plus longue */ } }
  /* calendrier et liste de la page : saisons de Saturne (un fichier IMCCE par saison, chargé à la demande) */
  seasLoad=function(lab){ if(SEASF[lab]) return Promise.resolve(SEASF[lab]); if(SEASQ[lab]) return SEASQ[lab];
    return SEASQ[lab]=sLoad(lab).then(P=>{ SEASF[lab]=P; SJ.P[lab]=P; return P; }).catch(()=>{ delete SEASQ[lab]; delete SLOAD[lab]; return null; }); };
  seasEV=function(lab,P){ if(CS.cache[lab]) return CS.cache[lab]; const [A,B]=seasBounds(lab), L=sjEvList(P,A,B,null,lab); for(const e of sjObjEvents(A,B,lab)){ e.id=L.length; L.push(e); }
    for(const e of L){ e.mutIn=[]; visEv(e); }
    const marks=(P.S.dr||[]).filter(r=>r[0]==='OPP'||r[0]==='QW'||r[0]==='QE').map(r=>[P.S.T0+r[1]*100,t(r[0]==='OPP'?'Opposition':r[0]==='QW'?'Quadrature ouest':'Quadrature est')]);
    /* conjonction avec le Soleil : angle de phase le plus petit près des dates de la liste (affiné à la minute près), placée même au bord de la saison */
    for(const d of S_CONJ){ const c0=Date.parse(d+'T00:00:00Z'); if(c0<A-3*DAY||c0>B+3*DAY) continue; try{ const f=t2=>satGeom(t2,null).ph; let a=c0-3*DAY,b=c0+3*DAY; for(let k=0;k<30;k++){ const m1=a+(b-a)/3, m2=b-(b-a)/3; if(f(m1)<f(m2)) b=m2; else a=m1; }
      const c=(a+b)/2; if(c>=A-DAY&&c<B+DAY) marks.push([Math.max(A,Math.min(B-DAY/2,c)),t('Conjonction')]); }catch(_){} }
    return CS.cache[lab]={L,JR:[],A,B,marks,dr0:P.S.dr0||[],drm:(P.S.drm||[]).map(r=>({fam:r[0],a:P.S.T0+r[1]*100,t:P.S.T0+r[2]*100,v:r[3],pct:r[4]}))}; };
  { const u0=seasUI; seasUI=function(){ u0(); try{ satBDraw(); }catch(_){} const lab=CS.lab, P=lab&&SEASF[lab], o=document.getElementById('seasNote'), h=document.querySelector('header h1');
      if(o){ o.style.display=P?'':'none'; if(P) o.textContent=T('Saison {0} · données IMCCE du {1} ({2})',lab,P.S.date,P.S.src)+(P.S.tr.length?'':' — '+T('Pas de phénomènes cette saison : les satellites passent au-dessus ou au-dessous du globe.')); }
      if(h&&lab) h.textContent=t('Saturne, ses satellites et ses anneaux — saison {0}',lab); }; }
  /* clic dans le calendrier ou la liste : la nuit et l'heure du phénomène dans « Saturne cette nuit » */
  { const g0=sjGoTs; sjGoTs=function(ts){ const P=document.getElementById('jnPanel'), r=P&&P.getBoundingClientRect(), hid=!P||!P.offsetParent||r.bottom<90||r.top>innerHeight*0.6; g0(ts); if(hid) try{ pevView('soir'); }catch(_){} }; window.sjGoTs=sjGoTs; }
}

/* ---------- mise en place dans la page ---------- */
function satSetup(){ try{ const md=document.getElementById('metaDesc'); if(md) md.setAttribute('content',t('Saturne : satellites et leurs ombres (IMCCE), anneaux, ombres des anneaux et division de Cassini. Animations, météo et heures pour votre lieu. 9 langues.')); }catch(_){} document.body.classList.add('saturne');
  const f=document.getElementById('fltPanel'), cal=f&&f.nextElementSibling, list=cal&&cal.nextElementSibling;
  [document.getElementById('snPanel'),document.getElementById('scPanel')].forEach(e=>{ if(e) e.style.display='none'; });
  renderCards=function(){ const el=document.getElementById('cards'); if(el) el.innerHTML=keyCardsHTML(); };
  window.satDiam=ts=>{ try{ return 2*sjGeom(ts).sz; }catch(_){ return null; } };   /* diamètre équatorial apparent (″), pour les dates clés */   /* dates clés de la saison (cliquables) */
  [].forEach(id=>{ const e=document.getElementById(id); if(e) e.style.display=''; });
  document.querySelectorAll('#snPanel [data-t],#scPanel [data-t]').forEach(e=>{ e.textContent=t(e.dataset.t); });
  $('h').textContent=t('Saturne cette nuit'); $('cObsL').textContent=t('seulement quand Saturne est observable depuis {0}',SITE.name);
  { const lg=document.getElementById('jnLeg'); if(lg){ const d=document.createElement('div'); d.className='small'; d.id='satSrc'; d.style.cssText='opacity:.75;margin:2px 0 6px'; { const NASA=/nasa/.test((document.getElementById('rset')||{}).textContent||''); d.textContent=t(NASA?'Saturne : phénomènes et positions des satellites de l’IMCCE (service Opale, NOE-6-2018 / INPOP19A) ; globe d’après les cartes Hubble OPAL 2026 et 2018 ; anneaux d’après les profils Voyager du PDS de la NASA (VG_2810, Showalter et Gordon 2004) et l’épaisseur optique Cassini UVIS ; effet d’opposition d’après Salo et French (2010) et Déau et al. (2009).':'Saturne : phénomènes et positions des satellites de l’IMCCE (service Opale, NOE-6-2018 / INPOP19A) ; globe d’après les cartes Hubble OPAL 2026 et 2018 ; profils d’éclat, de couleur et de transparence des anneaux : Björn Jónsson (bjj.mmedia.is), d’après les données Voyager et Cassini (NASA), avec son autorisation ; épaisseur optique Cassini UVIS ; effet d’opposition d’après Salo et French (2010) et Déau et al. (2009).'); if(!NASA){ const a=document.createElement('a'); a.href='https://bjj.mmedia.is/data/s_rings/'; a.target='_blank'; a.rel='noopener'; a.textContent=' ↗'; d.appendChild(a); } } lg.after(d);
    { const cw=document.getElementById('chartWrap'), host=cw&&cw.parentNode; if(host){ const bw=document.createElement('div'); bw.id='satBw'; bw.style.cssText='margin:8px 0 2px';
        bw.innerHTML=`<div class="small" style="opacity:.8;margin:0 0 3px">${T('Ouverture des anneaux sur la saison — fond plus clair : Saturne observable')}</div><canvas id="satBcv" style="width:100%;display:block;border-radius:6px"></canvas>`; host.after(bw);
        addEventListener('resize',()=>{ clearTimeout(bw._r); bw._r=setTimeout(satBDraw,250); }); setTimeout(satBDraw,500); } }
    const d2=document.createElement('div'); d2.className='small'; d2.id='satCrit'; d2.style.cssText='opacity:.75;margin:0 0 6px'; d2.textContent=t('Phénomènes des anneaux : une ombre, la division de Cassini ou le globe vu à travers un anneau sont comptés visibles dès que leur largeur apparente atteint 0,1″, seuil à la portée de bons observateurs ; l’ombre de la division de Cassini, filet clair bien contrasté, est comptée dès qu’elle existe ; effet d’opposition : angle de phase sous 0,5°.'); d.after(d2);
    const d3=document.createElement('div'); d3.className='small'; d3.id='satTexSrc'; d3.style.cssText='opacity:.75;margin:0 0 6px'; d3.textContent=t('Cartes des satellites : Stellarium (Oleg Pluton « Helleformer », FarGetaNik, CC BY 4.0 ; Dioné et Encelade : NASA/CICLOPS) ; Japet : Fridger Schrempp (Celestia, GPL), contraste accentué ; rotation synchrone, longitude 0° tournée vers Saturne d’après les positions IMCCE (librations comprises).'); d2.after(d3); } }
  const ttl=()=>pevHead();
  ttl(); setTimeout(ttl,50);
  const st=document.createElement('style'); st.textContent='#snPanel .sRow,#scPanel .sRow{display:flex;flex-wrap:wrap;gap:8px;align-items:center}#snPanel .sRow label,#scPanel .sRow label{white-space:nowrap}.sTab{border-collapse:collapse;width:100%}.sTab td{padding:4px 6px;border-top:1px solid var(--line,#222a38);vertical-align:top}.sTab tr[data-t]{cursor:pointer}.sTab tr[data-t]:hover{background:rgba(255,255,255,.04)}.sTab tr.hors{opacity:.5}.sTab .tu{opacity:.7}#snPanel .k,#scPanel .k{font:11px monospace;padding:1px 4px;border-radius:4px;background:#2a3346}.kPA{background:#2c4a6b!important}.kOM{background:#333!important}.kEC{background:#5a3b17!important}.kOC{background:#3b2f5a!important}.kMU{background:#2c5a3b!important}.kAN{background:#1f5a5a!important}.kDR{background:#6b5a1a!important}#s_dt{background:var(--panel,#1d2533);color:inherit;border:1px solid var(--line,#2c3648);border-radius:6px;padding:4px 8px}';
  st.textContent+='body.saturne .fbar2{flex-direction:column;align-items:flex-end;row-gap:4px}body.saturne .fbar2 .fbRow{display:flex;gap:4px;align-items:center}body.mobile.saturne .fbar2 .fbRow{gap:2px}.tag.t-SE{background:#3a4152;color:#e6ecf5}.tag.t-SO{background:#2c3a55;color:#d6e2ff}.tag.t-AN{background:#1f4a4a;color:#c9f1f1}.tag.t-DR{background:#5a4a1a;color:#ffeab0}'; document.head.appendChild(st);
  /* textes fixes de la page : Jupiter → Saturne (comme pour Mars) */
  { const p=PWS[LANG]||PWS.fr, tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode:n=>(/^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)||n.parentNode.closest('.pswitch,[data-h=mc3]'))?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT}); const L=[]; while(tw.nextNode()) L.push(tw.currentNode); for(const n of L){ p[0].lastIndex=0; if(p[0].test(n.nodeValue)){ p[0].lastIndex=0; n.nodeValue=n.nodeValue.replace(p[0],p[1]); } p[0].lastIndex=0; } }
  { const sp=document.getElementById('spotPanel'); if(sp){ sp.querySelectorAll('.spotbox').forEach((b,i)=>{ if(b.querySelector('#grsShow')||b.querySelector('#baShow')) b.style.display='none'; });
      document.querySelectorAll('.lsysSel').forEach(s=>{ if(!s.querySelector('option[value="1"]')){ const o=document.createElement('option'); o.value='1'; o.textContent=t('Système I'); s.appendChild(o); } s.value=String(LSYS); });
      { const lr=sp.querySelector('.lsysrow .small'); if(lr) lr.textContent='— '+t('Système III : rotation du champ magnétique (Voyager, UAI) ; Système I : zone équatoriale ; Système II : latitudes moyennes'); } const dk=sp.querySelector('input[name=obMode][value=disk]'); if(dk&&dk.closest('label')) dk.closest('label').style.display='none';
      const sb=sp.querySelector('summary b'); if(sb) sb.textContent='🌀 '+t('Objets sur Saturne'); const sm=sp.querySelector('summary .small'); if(sm) sm.textContent='— '+t('objets personnalisés (tempête, ovale…) : longitude en Système I, II ou III, latitude planétographique ou planétocentrique'); } }
  { const lg=document.querySelector('.legend'); if(lg&&lg.children.length>=12){ const C=[...lg.children], sp=h=>{ const e=document.createElement('span'); e.innerHTML=h; return e; };
      C[6].replaceWith(sp('<i style="background:#4fd1c5;width:3px;height:12px"></i><i style="background:#2a9d92;width:3px;height:12px;margin-left:1px"></i> '+t('transit ou ombre')));
      C[7].replaceWith(sp('<span style="color:#cfd8e3">▼▲</span> '+t('éclipse ou occultation par Saturne : début / fin')));
      C[8].replaceWith(sp('<i style="background:#7fd3d3;width:3px;height:12px"></i> '+t('anneaux : satellite devant, derrière ou dans l’ombre des anneaux')));
      C[9].replaceWith(sp('<span style="color:#e8c96a">◆</span> '+t('date remarquable (opposition, anneaux)'))); } }
  { const lg=document.getElementById('jnLeg'); if(lg) lg.textContent=t('barre = durée du phénomène · fond plus clair = Saturne observable · trait jaune = heure affichée sur le globe'); }
  { const et=document.getElementById('jnEvT'); if(et) et.innerHTML=t('Événements de la nuit')+' <span class="jnsub">— '+t('tous les phénomènes, même non cochés dans les filtres · cliquez sur un phénomène ou ailleurs pour aller à cette heure (glissez pour faire défiler)')+'</span>'; }
  setTimeout(()=>{ try{ calSeason(seasonOf('saturne',Date.now())); }catch(e){ console.error(e); } },0); Promise.all([loadTex(),loadMTex()]).then(()=>{ try{ if(JN.A!=null) jnDraw(); }catch(_){} });
  { const q=new URLSearchParams(location.search); if(q.get('test')){ window.SATD={big:(ts,W,H)=>{ const G=sjPoleUp(sjGeom(ts)), px=W/2/SK.ROUT*0.97, ro={px,flipX:false,flipY:false,tex:STEX,W:satW(ts-G.tau)}, g=satRenderGL(G,W,H,W/2,H/2,ro,4); const c=document.createElement('canvas'); c.width=W; c.height=H; const x=c.getContext('2d'); x.fillStyle='#03050c'; x.fillRect(0,0,W,H); if(g) x.drawImage(g,0,0); return c.toDataURL('image/png'); },sjGeom,satMoonState,MTEX,sjMoonTex,get SJG(){ return SJG; },sheet:(ts,r)=>{ const c=document.createElement('canvas'); c.width=7*(2*r+20); c.height=2*r+40; const x=c.getContext('2d'); x.fillStyle='#000'; x.fillRect(0,0,c.width,c.height); x.fillStyle='#ccc'; x.font='12px system-ui'; const G=sjGeom(ts); SJG=G; DRAW_TS=ts; let X=r+10; for(const s of [1,2,3,4,5,6,8]){ const m=satMoonState(G,s); if(m){ m.vis=1; m.tv=1; m.sun=1; sjMoonTex(x,X,r+10,r,m,s,1.15*(s===8?1:Math.min(1.25,SSAT[s].al/0.47))); x.fillText(SN(s),X-r,2*r+32); } X+=2*r+20; } return c.toDataURL(); }}; satSelfTest().then(r=>{ window.SAT_TEST=r; }); } } }
if(SATURNE) satSetup();
})();
