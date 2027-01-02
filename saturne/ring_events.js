// Dates remarquables des anneaux de Saturne, par saison, ajoutées aux fichiers work/saisons/saturne-*.json (champ dr : [code, instant, valeur],
// temps en dixièmes de seconde depuis T0). Ce script ne recalcule que les phénomènes d'ombre et de visibilité à travers les anneaux et l'effet
// d'opposition ; les autres dates (OPP, BMAX, BT0, BS0, UL1/UL2, QE/QW…) et les événements des satellites (rg) sont gardés tels quels.
//
// Critère de visibilité : un phénomène est compté visible quand sa partie visible d'ici atteint THR = 0,1″ dans sa plus petite dimension :
//   GS   ombre du globe sur les anneaux, longueur visible le long de l'anneau (anneaux B et A)            GS0 disparaît / GS1 réapparaît
//   RSG  ombre des anneaux sur le globe, hors de la partie du globe cachée par les anneaux (nord-sud)     RSG2 disparaît / RSG1 réapparaît
//   CDS  lumière passée par la division de Cassini dans cette ombre (« ombre de la division »)          CDS2 disparaît / CDS1 réapparaît
//        — compté dès qu'il existe, même très fin (filet clair bien contrasté, observé au 350 mm à moins de 0,1″)
//   GCD  globe vu à travers la division de Cassini ; GCC à travers l'anneau C — partie vue à travers et éclairée  …1 début / …2 fin
//   OEF  effet d'opposition : angle de phase sous 0,5° (fenêtre de ±45 j autour de l'opposition)
//   BEQ  B = B′ : la Terre et le Soleil à la même hauteur au-dessus des anneaux (ombre des anneaux juste derrière eux)
// Lumière traversant un anneau : exp(−τ/|sin B′|) (τ : épaisseur optique normale Cassini UVIS) ; moins de 50 % = ombre.
// Même géométrie que la page : le code de géométrie est lu dans integ/fin-saturne.js.
// Usage : node ring_events.js            (toutes les saisons)
//         RE_PROBE=2026-09-01,2026-11-30 node ring_events.js   (largeurs jour par jour, sans écrire)
const fs=require('fs'), path=require('path'), D=__dirname;
const F={stab:'ltab_sat.json',rtau:'rings_tau.json',rcol:'rings_col.json',rbjj:'rings_bjj.json'};
global.document={getElementById:id=>({textContent:fs.readFileSync(path.join(D,F[id]),'utf8')})};
/* page découpée : les données passent par pevJ / pevLoad (lus ici dans les fichiers) */
global.pevJ=global.pevLoad=id=>JSON.parse(fs.readFileSync(path.join(D,F[id]),'utf8'));
const FIN=fs.readFileSync(path.join(D,'integ','fin-saturne.js'),'utf8'),
  a0i=FIN.indexOf('/* ---------- Saturne : géométrie'), b0i=FIN.indexOf('/* ---------- Saturne cette nuit (page de travail');
require('vm').runInThisContext(FIN.slice(a0i,b0i)+';globalThis.X={satGeom,skyXY,V3,SK,ringAt,ellHit};');
const {satGeom,skyXY,V3,SK,ringAt,ellHit}=X, RAD=Math.PI/180, MIN=60000, DAY=86400000;
const SD=path.join(D,'..','work','saisons');
const AU=149597870.7, THR=0.1, CDK=[117500,122050], CRK=[74500,92000];
const asRE=G=>SK.RE/(G.D*AU)*206264.806;   /* secondes d'arc pour un rayon équatorial */
function ringBasis(G){ const ax=V3.n(V3.cr([0,0,1],G.p)), ay=V3.cr(G.p,ax); return [ax,ay]; }
const W=G=>V3.s(G.w,-1);   /* vers la Terre */
function hiddenByGlobe(G,x){ const h=ellHit(G,x,W(G)); return !!(h&&h[1]>1e-6); }
function inGlobeShadow(G,x){ const h=ellHit(G,x,G.sd); return !!(h&&h[1]>1e-6); }
function surfAt(G,x,y){ const o=V3.add(V3.add(V3.s(G.e,-x),V3.s(G.nn,y)),V3.s(G.w,-5)), h=ellHit(G,o,G.w); return h?V3.add(o,V3.s(G.w,h[0])):null; }
function nrmAt(G,S){ const z=V3.dot(S,G.p); return V3.n(V3.add(S,V3.s(G.p,z*(1/(SK.BP*SK.BP)-1)))); }
function planeRho(G,S,d){ const dz=V3.dot(d,G.p); if(Math.abs(dz)<1e-12) return null; const t=-V3.dot(S,G.p)/dz; return t>1e-6?V3.len(V3.add(S,V3.s(d,t))):null; }
function ringTr(rho,sb){ if(rho==null) return 1; const ri=ringAt(rho); return ri?Math.exp(-ri.tau/Math.max(1e-3,Math.abs(sb))):1; }
const inK=(rho,K)=>rho!=null&&rho*SK.RE>=K[0]&&rho*SK.RE<=K[1];
/* plus grande longueur nord-sud (9 colonnes du disque, pas de 0,001 rayon) des points du globe qui vérifient cond, en secondes d'arc */
function colRun(G,cond){ let best=0; const dy=0.001;
  for(let x=-0.95;x<=0.951;x+=0.05){ let r0=null;
    for(let y=-1.0;y<=1.0001;y+=dy){ const S=surfAt(G,x,y), c=!!(S&&cond(S)); if(c){ if(r0===null) r0=y; } else if(r0!==null){ best=Math.max(best,y-r0); r0=null; } }
    if(r0!==null) best=Math.max(best,1-r0); }
  return best*asRE(G); }
/* point du globe vu hors des anneaux (ni devant ni à travers) ; côté jour */
const vis=(G,S)=>{ const r=planeRho(G,S,W(G)); return r==null||r<SK.RIN||r>SK.ROUT; }, day=(G,S)=>V3.dot(nrmAt(G,S),G.sd)>0.03;
const wRSG=G=>colRun(G,S=>vis(G,S)&&day(G,S)&&ringTr(planeRho(G,S,G.sd),G.Bs)<0.5);
const wCDS=G=>colRun(G,S=>vis(G,S)&&day(G,S)&&inK(planeRho(G,S,G.sd),CDK)&&ringTr(planeRho(G,S,G.sd),G.Bs)>=0.5);
/* globe vu à travers la division de Cassini (ou l'anneau C) : la partie du globe vue à travers doit aussi être éclairée — côté jour, et le rayon solaire
   qui l'atteint garde au moins la moitié de sa lumière (il passe hors des anneaux, par la division elle-même près de B = B′, ou par une zone peu dense) ;
   sinon elle est dans l'ombre des anneaux et on ne voit rien (cas d'octobre 2026 : rayon solaire à travers l'anneau B) */
const litS=(G,S)=>day(G,S)&&ringTr(planeRho(G,S,G.sd),G.Bs)>=0.5;
const wGCD=G=>colRun(G,S=>inK(planeRho(G,S,W(G)),CDK)&&litS(G,S)), wGCC=G=>colRun(G,S=>inK(planeRho(G,S,W(G)),CRK)&&litS(G,S));
/* ombre du globe sur les anneaux : longueur apparente, le long de l'anneau, de la partie visible (anneaux B et A) */
function wGS(G){ const [ax,ay]=ringBasis(G), sh=[V3.dot(G.sd,ax),V3.dot(G.sd,ay)]; if(Math.hypot(sh[0],sh[1])<1e-6) return 0; const f0=Math.atan2(-sh[1],-sh[0]); let best=0;
  for(let rr=1.55;rr<=2.21;rr+=0.05){ const ri=ringAt(rr); if(!ri||ri.tau<0.05) continue; const hw=Math.asin(Math.min(1,1/rr))*1.15; let a=null,b=null;
    const close=()=>{ if(a){ const p=skyXY(G,a), q2=skyXY(G,b); best=Math.max(best,Math.hypot(p[0]-q2[0],p[1]-q2[1])); } a=b=null; };
    for(let k=0;k<=600;k++){ const f=f0-hw+2*hw*k/600, R=V3.add(V3.s(ax,rr*Math.cos(f)),V3.s(ay,rr*Math.sin(f)));
      if(inGlobeShadow(G,R)&&!hiddenByGlobe(G,R)){ if(!a) a=R; b=R; } else close(); }
    close(); }
  return best*asRE(G); }
if(process.env.RE_PROBE){ const [d0,d1]=process.env.RE_PROBE.split(','); for(let t=Date.parse(d0);t<=Date.parse(d1);t+=DAY){ const G=satGeom(t,null);
    console.log(new Date(t).toISOString().slice(0,10),'ph',(G.ph/RAD).toFixed(2),'B',(G.B/RAD).toFixed(2),'Bs',(G.Bs/RAD).toFixed(2),'GS',wGS(G).toFixed(2),'RSG',wRSG(G).toFixed(2),'CDS',wCDS(G).toFixed(2),'GCD',wGCD(G).toFixed(2),'GCC',wGCC(G).toFixed(2)); } process.exit(0); }
const MINE=new Set(['QW','QE','GS0','GS1','RSG1','RSG2','CDS1','CDS2','GCD1','GCD2','GCC1','GCC2','OEF1','OEF2','BEQ']);
const only=process.argv[2];
for(const fn of fs.readdirSync(SD).filter(f=>/^saturne-\d.*\.json$/.test(f)&&(!only||f.includes(only)))){
  const S=JSON.parse(fs.readFileSync(path.join(SD,fn))), A=S.A, B=S.B, T0=S.T0, q=t=>Math.round((t-T0)/100);
  const dr=(S.dr||[]).filter(d=>!MINE.has(d[0]));
  /* B = B′ (pas de 6 h, interpolation linéaire) */
  let pv=null; for(let t=A-2*DAY;t<=B+2*DAY;t+=6*3600000){ const G=satGeom(t,null), c={t,d:G.B-G.Bs,B:G.B};
    if(pv&&Math.sign(pv.d)!==Math.sign(c.d)&&Math.sign(pv.B)===Math.sign(c.B)&&t-6*3600000>=A&&t<=B) dr.push(['BEQ',q(pv.t+(t-pv.t)*Math.abs(pv.d)/(Math.abs(pv.d)+Math.abs(c.d))),0]); pv=c; }
  /* opposition : celle déjà dans le fichier, sinon le plus petit angle de phase */
  const op=dr.find(d=>d[0]==='OPP'); let best=op?T0+op[1]*100:null;
  if(best==null){ let m=1e9; for(let t=A;t<=B;t+=3600000){ const G=satGeom(t,null); if(G.ph<m){ m=G.ph; best=t; } } }
  /* quadratures (Saturne à 90° du Soleil vu de la Terre) : angle de phase le plus grand de part et d'autre de l'opposition, pas de 6 h puis affiné à 10 min ;
     QW avant l'opposition (matin), QE après (soir) ; seulement si le maximum est à l'intérieur de la saison */
  { const ph=t=>satGeom(t,null).ph; for(const [code,lo,hi] of [['QW',A,best],['QE',best,B]]){ if(hi-lo<2*DAY) continue; let bt=null,bv=-1;
      for(let t=lo;t<=hi;t+=6*3600000){ const v=ph(t); if(v>bv){ bv=v; bt=t; } }
      if(bt-lo<DAY||hi-bt<DAY) continue; for(let t=bt-6*3600000;t<=bt+6*3600000;t+=600000){ const v=ph(t); if(v>=bv){ bv=v; bt=t; } }
      dr.push([code,q(bt),Math.round(bv/RAD*100)/100]); } }
  const ST=[['GS',G=>wGS(G)>=THR,45],['RSG',G=>wRSG(G)>=THR,0],['CDS',G=>wCDS(G)>0,0],['GCD',G=>wGCD(G)>=THR,0],['GCC',G=>wGCC(G)>=THR,0],['OEF',G=>G.ph<0.5*RAD,45]];
  const DR0=[], DRM=[], WF={GS:wGS,RSG:wRSG,CDS:wCDS,GCD:wGCD,GCC:wGCC,OEF:G=>-G.ph};   /* DRM : [état, début du morceau, jour le plus marqué (taille rapportée au globe la plus grande), largeur ″ ou phase °, % du diamètre du globe] */   /* états déjà vrais au début de la saison (barre dès le premier jour du calendrier) */
  for(const [code,f,win] of ST){ if(!win&&f(satGeom(A,null))) DR0.push(code);   /* pas pour les états liés à l'opposition (fenêtre) : la phase est aussi petite à la conjonction */ const a0=win?Math.max(A,best-win*DAY):A, b0=win?Math.min(B,best+win*DAY):B, at=t=>f(satGeom(t,null)), step=win?3600000:6*3600000;
    /* intervalles où l'état est vrai ; nettoyage hors opposition : trous de moins de 3 jours comblés (10 jours pour le globe vu à travers les anneaux, souvent au seuil), intervalles de moins de 1 jour retirés */
    const I=[]; let v0=at(a0), s0=v0?a0:null;
    const edge=(lo,hi,v)=>{ while(hi-lo>MIN){ const m=(lo+hi)/2; if(at(m)===v) lo=m; else hi=m; } return hi; };
    for(let t=a0+step;t<=b0;t+=step){ const v=at(t); if(v!==v0){ const e=edge(t-step,t,v0); if(v) s0=e; else { I.push([s0,e]); s0=null; } v0=v; } }
    if(s0!==null) I.push([s0,null]);
    const M=[]; for(const iv of I){ const l=M[M.length-1]; if(!win&&l&&l[1]!=null&&iv[0]-l[1]<(code==='GCD'||code==='GCC'?10:3)*DAY) l[1]=iv[1]; else M.push(iv.slice()); }
    for(const [x,y] of M){ if(!win&&y!=null&&x!==a0&&y-x<DAY) continue; const c1=code==='GS'?'GS1':code+'1', c2=code==='GS'?'GS0':code+'2';
      if(x!==a0) dr.push([c1,q(x),0]); if(y!=null) dr.push([c2,q(y),0]);
      /* jour où l'état est le plus marqué dans ce morceau (pas d'un jour, à 22 h TU) : largeur la plus grande, ou phase la plus petite pour l'effet d'opposition */
      { const wf=WF[code], xa=Math.max(win&&x===a0?A:x,A), yb=Math.min(y==null?B:y,B);   /* état lié à l'opposition déjà vrai au bord de la fenêtre : cherché sur toute la saison */ let bt=null,bv=-1e9,bw=0; for(let t=Math.floor(xa/DAY)*DAY+22*3600000;t<=yb;t+=DAY){ if(t<xa) continue; const G=satGeom(t,null), w=wf(G), v=code==='OEF'?w:w/asRE(G); if(v>bv){ bv=v; bt=t; bw=w; } }   /* taille rapportée au globe (indépendante de la distance de Saturne) */
        /* affinage : ±1 jour par pas d'une heure, puis ±1 h par pas de 5 min (le jour du maximum ne dépend plus de l'heure d'échantillonnage) */
        if(bt!=null){ const ev=t=>{ const G=satGeom(t,null), w=wf(G); return [code==='OEF'?w:w/asRE(G),w]; };
          for(const [span,step] of [[DAY,3600000],[3600000,300000]]){ const c=bt; for(let t=c-span;t<=c+span;t+=step){ if(t<xa||t>yb) continue; const [v,w]=ev(t); if(v>bv){ bv=v; bt=t; bw=w; } } } }
        if(bt!=null) DRM.push(code==='OEF'?[code,q(xa),q(bt),Math.round(-bw/RAD*100)/100]:[code,q(xa),q(bt),Math.round(bw*100)/100,Math.round(bv*50*10)/10]); } } }
  dr.sort((x,y)=>x[1]-y[1]); S.dr=dr; S.dr0=DR0; S.drm=DRM; fs.writeFileSync(path.join(SD,fn),JSON.stringify(S));
  console.log(S.saison,'dates',dr.map(d=>d[0]).join(' '));
}
