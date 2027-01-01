/* ===== Application installable / hors ligne (uniquement sur le site publié) ===== */
let INSTP=null;
if(location.protocol==='https:'||location.hostname==='localhost'){
  const lk=(rel,href)=>{ const l=document.createElement('link'); l.rel=rel; l.href=href; document.head.appendChild(l); };
  lk('manifest','manifest.webmanifest'); lk('apple-touch-icon','icon-192.png');
  if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});
  addEventListener('beforeinstallprompt',ev=>{ ev.preventDefault(); INSTP=ev; document.getElementById('instBtn').style.display=''; });
}
document.getElementById('instBtn').onclick=async()=>{ if(!INSTP) return; INSTP.prompt(); try{ await INSTP.userChoice; }catch(_){} INSTP=null; document.getElementById('instBtn').style.display='none'; };
renderWx(); wxLoad(false);


addEventListener('resize',()=>{ if(cur&&dl.style.display==='block'){ if(EXPORTING) return; MOBFIX=0; MHc=mobH(); fitMob(); } });

/* éclairage des satellites : positions (rayons de Jupiter, x vers l'ouest, y vers le nord de Jupiter, z vers l'arrière) et direction du Soleil */
/* Éclipses par Jupiter calées sur l’IMCCE : pour chaque entrée ou sortie de l’ombre dont on a l’instant du premier contact et la durée (SSP de l’IMCCE),
   le calcul de l’ombre de Jupiter est fait à un instant légèrement décalé (correspondance linéaire) pour que le bord du satellite touche le cône d’ombre
   exactement au premier contact et y soit entièrement entré à la fin donnés par l’IMCCE ; la pénombre reste calculée autour. Positions des satellites inchangées.
   Automatique pour toute saison dont les données de l’IMCCE sont intégrées (D.je / D.jed) ; test permanent dans tests/run_tests.py. */
function jeU(s,t){ const o=moonsLow(t)[s-1], js=jupSunVec(t); if(!js) return null; const n=Math.hypot(js[0],js[1],js[2]), SM=[js[0]/n,js[1]/n,-js[2]/n], dJ=Math.hypot(o.x,o.y,o.z);
  const toJ=[-o.x/dJ,-o.y/dJ,-o.z/dJ], d=SM[0]*toJ[0]+SM[1]*toJ[1]+SM[2]*toJ[2], cr=Math.hypot(SM[1]*toJ[2]-SM[2]*toJ[1],SM[2]*toJ[0]-SM[0]*toJ[2],SM[0]*toJ[1]-SM[1]*toJ[0]);
  return {u:Math.atan2(cr,d)-Math.asin(Math.min(1,1/dJ)), aT:RKM[s]/RJ/dJ}; }
const JEW=new Map();
function jeWarpOf(i,k){ const key=i*2+k; if(JEW.has(key)) return JEW.get(key); let W=null;
  try{ const r=D.je[i], s=r[0], c=r[1+k], du=((D.jed||[])[i]||[])[k]; if(c!=null&&du>0){ const h=du*30000, A=c-h-40*60000, B=c+h+40*60000, f=t=>{ const g=jeU(s,t); return g?[g.u-g.aT,g.u+g.aT]:[NaN,NaN]; };
      const root=(j,a,b)=>{ let fa=f(a)[j]; for(let n=0;n<50&&b-a>1;n++){ const m=(a+b)/2, fm=f(m)[j]; if(fa*fm<=0) b=m; else { a=m; fa=fm; } } return (a+b)/2; };
      const X=[[],[]]; let t0=A, v0=f(A); for(let t=A+20000;t<=B;t+=20000){ const v=f(t); for(const j of [0,1]) if(v0[j]*v[j]<=0&&isFinite(v0[j]*v[j])) X[j].push(root(j,t0,t)); t0=t; v0=v; }
      if(X[0].length===1&&X[1].length===1){ const o1=Math.min(X[0][0],X[1][0]), o2=Math.max(X[0][0],X[1][0]), a=c-h, kk=(o2-o1)/(2*h); if(Math.abs(o1-a)<35*60000&&kk>0.5&&kk<2) W={a,b:c+h,o1,kk,m:h*Math.max(1,1/kk)+Math.abs(o1-a)+10*60000,c}; } } }catch(_){ W=null; }
  JEW.set(key,W); return W; }
function jeWarp(s,ts){ const R=D&&D.je; if(!R) return ts; for(let i=0;i<R.length;i++){ const r=R[i]; if(r[0]!==s) continue; for(const k of [0,1]){ const c=r[1+k]; if(c==null||Math.abs(ts-c)>80*60000) continue; const W=jeWarpOf(i,k); if(W&&Math.abs(ts-W.c)<=W.m) return W.o1+(ts-W.a)*W.kk; } } return ts; }
function satOcc(s,ts){ try{ const ML=moonsLow(ts), o=ML[s-1], js=jupSunVec(ts); if(!js) return null; const n=Math.hypot(js[0],js[1],js[2]), SM=[js[0]/n,js[1]/n,-js[2]/n];
  const rAU=(typeof LTAB!=='undefined'&&LTAB)?ltI('jr',ts):5.2, aS=696000/(rAU*1.496e8), Q=[];
  const ins=pevSeason(ts)||mutCov(ts); for(let k=1;k<=4;k++) if(k!==s){ const q=ML[k-1]; Q.push([q.x,q.y,q.z,ins?0:RKM[k]/RJ]); }
  let M=null, ec=null; if(ins){ ec=mutAll().find(e=>e.k==='EC'&&e.b===s&&e.fr&&e.t1-120000<=ts&&ts<=e.t2+120000); if(ec){ const m=Math.max(-ec.half,Math.min(ec.half,(ts-ec.tm)/60000)), f=frameAt(ec,m); M=[f[0],f[1],RKM[s],ec.dz,RKM[ec.a]/ec.dz,ec.th]; } }
  let JD=[0,0,0], SMo=SM; { const tw=jeWarp(s,ts); if(tw!==ts){ const w=moonsLow(tw)[s-1], jw=jupSunVec(tw); JD=[w.x-o.x,w.y-o.y,w.z-o.z]; if(jw){ const nw=Math.hypot(jw[0],jw[1],jw[2]); SMo=[jw[0]/nw,jw[1]/nw,-jw[2]/nw]; } } }   /* ombre de Jupiter : position et direction du Soleil à l’instant calé */
  return {C:[o.x,o.y,o.z,RKM[s]/RJ],Q,SM:SMo,aS,M,ec,JD}; }catch(_){ return null; } }
function satLight(s,ts){ const g=satOcc(s,ts); if(!g) return 1; const P=g.C, SM=g.SM, aS=g.aS, J=g.JD||[0,0,0], PJ=[P[0]+J[0],P[1]+J[1],P[2]+J[2]], dJ=Math.hypot(PJ[0],PJ[1],PJ[2]);
  const toJ=[-PJ[0]/dJ,-PJ[1]/dJ,-PJ[2]/dJ], d=SM[0]*toJ[0]+SM[1]*toJ[1]+SM[2]*toJ[2], cr=Math.hypot(SM[1]*toJ[2]-SM[2]*toJ[1],SM[2]*toJ[0]-SM[0]*toJ[2],SM[0]*toJ[1]-SM[1]*toJ[0]);
  const aJ=Math.asin(Math.min(1,1/dJ)), u0=Math.atan2(cr,d)-aJ;
  /* ombre de Jupiter avec pénombre (Soleil étendu) et disque du satellite étendu : lumière moyennée sur tout le disque du satellite.
     Le satellite s’éteint donc graduellement (≈ 5 min pour Europe) ; les contacts du bord du satellite avec le cône d’ombre tombent aux instants de l’IMCCE (jeWarp). */
  const aSun=aS, aT=P[3]/dJ, seg=c=>c>=1?1:c<=-1?0:1-(Math.acos(c)-c*Math.sqrt(1-c*c))/Math.PI; let v;   /* aT : rayon du satellite vu de Jupiter */
  if(u0>aT+aSun) v=1; else if(u0<-aT-aSun) v=0; else { let sw=0, sl_=0; const N=24; for(let i=0;i<N;i++){ const y=-aT+(i+0.5)*2*aT/N, wgt=Math.sqrt(Math.max(0,aT*aT-y*y)); sw+=wgt; sl_+=wgt*seg((u0+y)/aSun); } v=sw?sl_/sw:1; }
  if(g.ec) v*=1-lossAt(g.ec,Math.max(-g.ec.half,Math.min(g.ec.half,(ts-g.ec.tm)/60000)));
  for(const Q of g.Q){ if(!(Q[3]>0)) continue; const D=[Q[0]-P[0],Q[1]-P[1],Q[2]-P[2]], al=D[0]*SM[0]+D[1]*SM[1]+D[2]*SM[2]; if(al<=0) continue; const sep=Math.hypot(D[0]-al*SM[0],D[1]-al*SM[1],D[2]-al*SM[2])/al, aT=Q[3]/Math.hypot(...D); v*=1-discOverlap(aS,aT,sep)/(Math.PI*aS*aS); }
  return Math.max(0,Math.min(1,v)); }
function satBody(x,cx,cy,r,s,lit=1){
  /* carte réelle dès 1,5 px de rayon (face visible selon la rotation synchrone, phase et assombrissement centre-bord) ; en dessous, point de la couleur moyenne de la carte */
  const sc=(()=>{ const m=x.getTransform(); return Math.hypot(m.a,m.b)/DPR(); })();   // taille réelle à l’écran (zoom compris)
  if(REAL&&TEX[s]&&r*sc>=1.5){ const T=TEX[s]; if(glSphere(x,T,cx,cy,r,1,T.w/2-subLon(s,DRAW_TS)*T.w/360,1,jupSunVec(DRAW_TS),1,satOcc(s,DRAW_TS))) return; texSphere(x,T,cx,cy,r,1,T.w/2-subLon(s,DRAW_TS)*T.w/360,lit,jupSunVec(DRAW_TS),1); return; }
  if(REAL&&TEX[s]){ x.globalAlpha=lit; x.fillStyle=TEX[s].mc; x.beginPath(); x.arc(cx,cy,Math.max(r,0.8/sc),0,7); x.fill(); x.globalAlpha=1; return; }
  const g=x.createRadialGradient(cx-r*0.35,cy-r*0.35,r*0.1,cx,cy,r);
  g.addColorStop(0,'#fff'); g.addColorStop(0.25,SCOL[s]); g.addColorStop(1,shade(SCOL[s],0.45));
  x.globalAlpha=lit; x.fillStyle=g; x.beginPath(); x.arc(cx,cy,r,0,7); x.fill(); x.globalAlpha=1;
}
function shade(hex,f){ const n=parseInt(hex.slice(1),16); const r=(n>>16)*f|0,g=((n>>8)&255)*f|0,b=(n&255)*f|0; return `rgb(${r},${g},${b})`; }

// gros plan d'un phénomène à venir : rappelle l'état réel des deux satellites à l'heure affichée (ombre de Jupiter, derrière le globe)
function closeNow(mm,ts){ const x=cv3.getContext('2d'), w=cv3.clientWidth, h=parseFloat(cv3.style.height)||200, ML=moonsLow(ts), L=[];
  for(const s of [...new Set([mm.a,mm.b])]){ const o=ML[s-1];
    if(o.z>0&&o.x*o.x+(o.y*FLAT)**2<1) L.push(t('{0} derrière Jupiter',NAMES[s]));
    else { const r=D.je.find(r=>r[0]===s&&Math.abs((r[1]??r[2])-ts)<6*3600000&&(()=>{ const [p,q]=jeInt(r); return p<=ts&&ts<=q; })()); if(r) L.push(t('{0} dans l’ombre de Jupiter jusqu’à {1}',NAMES[s],fTUp(r[2]!=null?r[2]-(((D.jed||[])[D.je.indexOf(r)]||[])[1]??durTyp('ÉC',s))*30000:jeInt(r)[1]))); } }
  if(!L.length) return; x.save(); x.font='bold 12px system-ui'; const tx='⚠ '+t('En ce moment :')+' '+L.join(' · '), tw=x.measureText(tx).width;
  x.fillStyle='rgba(3,5,12,.82)'; x.fillRect(Math.max(4,w/2-tw/2-8),h-28,Math.min(w-8,tw+16),20); label(x,tx,w/2,h-13,'#ffcf9e','bold 12px system-ui'); x.restore(); }
function drawClose(e,m,cv,Hc){
  cv=cv||cv1; const H=Hc||(MHc?MHc.c1:Math.min(380,Math.max(260,cv1.clientWidth*0.62)));
  const {x,w,h}=fitCanvas(cv,H);
  x.fillStyle='#03050c'; x.fillRect(0,0,w,h);
  const rt=RKM[e.b], ra=RKM[e.a];
  const ext = e.k==='OC' ? (ra+rt)*1.45 : (rt+e.rp)*1.45;
  const sc=Math.min(w,h)/2/ext, cx=w/2, cy=h/2;
  const [dx,dy]=frameAt(e,m);
  // trajectoire
  x.strokeStyle='rgba(255,210,122,.35)'; x.setLineDash([4,4]); x.beginPath();
  for(let k=-e.half;k<=e.half;k+=1){ const [px,py]=frameAt(e,k); const X=cx+px*sc, Y=cy-py*sc; k===-e.half?x.moveTo(X,Y):x.lineTo(X,Y);} x.stroke(); x.setLineDash([]);
  if(e.k==='OC'){
    satBody(x,cx,cy,rt*sc,e.b);
    satBody(x,cx+dx*sc,cy-dy*sc,ra*sc,e.a);
    x.strokeStyle='rgba(255,255,255,.25)'; x.beginPath(); x.arc(cx,cy,rt*sc,0,7); x.stroke();
    label(x,t('{0} (derrière)',NAMES[e.b]),cx,cy+rt*sc+16);
    label(x,t('{0} (devant)',NAMES[e.a]),cx+dx*sc,Math.min(cy-dy*sc-ra*sc,cy-rt*sc)-8);
  } else {
    satBody(x,cx,cy,rt*sc,e.b);
    // ombre : fraction du disque solaire masquée, calculée pixel par pixel
    const sx=cx+dx*sc, sy=cy-dy*sc, ru=Math.max(0,e.ru)*sc, rp=e.rp*sc;
    const R=rt*sc, dpr=DPR(), N=Math.max(8,Math.ceil(2*R*dpr));
    const oc=document.createElement('canvas'); oc.width=oc.height=N; const ox=oc.getContext('2d'); const im=ox.createImageData(N,N);
    const al=RKM[e.a]/e.dz, th=e.th, sa=Math.PI*th*th, lim=(th+al)*e.dz;
    for(let j=0;j<N;j++){ const yk=(1-(j+0.5)/N*2)*rt; for(let i=0;i<N;i++){ const xk=((i+0.5)/N*2-1)*rt; if(xk*xk+yk*yk>rt*rt) continue;
      const rho=Math.hypot(xk-dx,yk-dy); if(rho>=lim) continue; const f=overlap(th,al,rho/e.dz)/sa; if(f>0) im.data[(j*N+i)*4+3]=Math.round(Math.min(1,f)*248); } }
    ox.putImageData(im,0,0); x.drawImage(oc,cx-R,cy-R,2*R,2*R);
    x.strokeStyle='rgba(255,162,74,.7)'; x.setLineDash([3,3]); x.beginPath(); x.arc(sx,sy,rp,0,7); x.stroke();
    x.beginPath(); x.arc(sx,sy,ru,0,7); x.stroke(); x.setLineDash([]);
    label(x,NAMES[e.b],cx,cy+rt*sc+14);
    label(x,t('ombre {0}',NAMES_DE[e.a]),sx,sy-rp-8,'#ffcf9e');
  }
  // échelle
  const L=1000*sc; x.strokeStyle='#9aa7c7'; x.beginPath(); x.moveTo(12,h-14); x.lineTo(12+L,h-14); x.stroke(); x.fillStyle='#9aa7c7'; x.font='11px system-ui'; x.textAlign='left'; x.fillText('1000 km',14+L,h-10);
  x.textAlign='right'; x.fillText(t('N ↑   O →'),w-10,16);
}
/* al : alignement ('center' par défaut, 'left'/'right' pour une étiquette posée à côté d'un objet), dx : décalage horizontal en pixels d'écran */
function label(x,t,X,Y,c,font,al,dx){ { const m=x.getTransform(), d=DPR(); if(Math.abs(m.a-d)>1e-3||Math.abs(m.d-d)>1e-3||m.b||m.c){ const p=m.transformPoint({x:X,y:Y}); x.save(); x.setTransform(d,0,0,d,0,0); label(x,t,p.x/d,p.y/d,c,font,al,dx); x.restore(); return; } }
  X+=dx||0; if(al) x.textBaseline='middle'; x.font=font||'12.5px system-ui'; x.textAlign=al||'center'; x.lineJoin='round'; x.lineWidth=3.5; x.strokeStyle='rgba(3,5,12,.9)'; x.strokeText(t,X,Y); x.fillStyle=c||'#dfe6f7'; x.fillText(t,X,Y); x.lineWidth=1; x.textBaseline='alphabetic'; }

function drawCurve(e,m){
  const {x,w,h}=fitCanvas(cv2,MHc?MHc.c2:170);
  x.fillStyle='#03050c'; x.fillRect(0,0,w,h);
  const pl=44,pr=26,pt=12,pb=24; const mx0=Math.max(...curve.map(c=>c[1]))*1.1; const mx=[0.02,0.05,0.1,0.2,0.4,0.6,0.8,1].find(v=>v>=mx0)||1;
  const X=t=>pl+(t+e.half)/(2*e.half)*(w-pl-pr), Y=f=>pt+(1-f)/mx*(h-pt-pb);
  x.strokeStyle='rgba(255,255,255,.08)'; x.fillStyle='#9aa7c7'; x.font='11px system-ui'; x.textAlign='right';
  for(let k=0;k<=4;k++){ const f=1-mx*k/4; const yy=Y(f); x.beginPath(); x.moveTo(pl,yy); x.lineTo(w-pr,yy); x.stroke(); x.fillText(nf(f*100,mx<0.1?1:0)+' %',pl-4,yy+4); }
  x.textAlign='center'; const st=e.half>30?10:5; for(let t=Math.ceil(-e.half/st)*st;t<=e.half;t+=st){ x.fillText((t>0?'+':'')+t,X(t),h-8); }
  x.strokeStyle=e.k==='OC'?'#5aa9ff':'#ffa24a'; x.lineWidth=2; x.beginPath();
  curve.forEach(([t,l],i)=>{ i?x.lineTo(X(t),Y(1-l)):x.moveTo(X(t),Y(1-l)); }); x.stroke(); x.lineWidth=1;
  x.strokeStyle='#ffd27a'; x.beginPath(); x.moveTo(X(m),pt); x.lineTo(X(m),h-pb); x.stroke();
  x.fillStyle='#ffd27a'; x.beginPath(); x.arc(X(m),Y(1-lossAt(e,m)),4,0,7); x.fill();
  x.fillStyle='#9aa7c7'; x.textAlign='left'; x.fillText('min',w-22,h-8);
}

function dec(a){ return {x:a[0],y:a[1],z:a[2],e:a[3]&1,h:(a[3]>>1)&1,sh:a.length>4?[a[4],a[5]]:null}; }
function frameScene(e,ts){ if(!e.frames) return sceneLow(ts); const k=(ts-e.fs)/e.fstep; const i=Math.max(0,Math.min(e.frames.length-1,Math.round(k))); return e.frames[i].map(dec); }
function interpScene(e,ts){ if(!e.frames) return sceneLow(ts);
  const k=(ts-e.fs)/e.fstep, i=Math.max(0,Math.min(e.frames.length-2,Math.floor(k))), u=Math.max(0,Math.min(1,k-i));
  const A=e.frames[i].map(dec), B=e.frames[i+1].map(dec);
  return A.map((a,j)=>{ const b=B[j]; const o={x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u,z:a.z,e:u<.5?a.e:b.e,h:u<.5?a.h:b.h,sh:null};
    if(a.sh&&b.sh) o.sh=[a.sh[0]+(b.sh[0]-a.sh[0])*u,a.sh[1]+(b.sh[1]-a.sh[1])*u]; else o.sh=u<.5?a.sh:b.sh; return o; });
}
