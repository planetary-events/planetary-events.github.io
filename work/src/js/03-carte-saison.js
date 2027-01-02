/* ---------- carte de la saison ---------- */
const cv=document.getElementById('chart'), wrap=document.getElementById('chartWrap'), tip=document.getElementById('tip');
let T0=D.meta.T0, NDAYS=D.meta.NDAYS;
/* Autres saisons de Jupiter (2016-2035) : calendrier et liste construits à partir du fichier de la saison (heures de l’IMCCE),
   chargé à la demande ; CS.lab = null pour la saison intégrée (phénomènes mutuels compris). */
const CS={lab:null,cache:{}};
const EMB_LAB=SATURNE?null:MARS?seasonOf('mars',D.meta.T0+D.meta.NDAYS*DAY/2):'2026-2027';
const SPL=MARS?'mars':SATURNE?'saturne':'jupiter', SATKC={SE:'#cfd8e3',SO:'#8fa3c7',AN:'#7fd3d3',DR:'#e8c96a'};
const SEAS_LABS=(()=>{ const C=CONJ[SPL].map(Date.parse), L=[]; for(let i=0;i<C.length-1;i++) L.push(seasonOf(SPL,(C[i]+C[i+1])/2)); return L; })();
function seasBounds(lab){ const C=CONJ[SPL].map(Date.parse), i=SEAS_LABS.indexOf(lab); return [Math.max(nightStartOf(C[i]+DAY/2),nightStartOf(PEV_T0)),Math.min(nightStartOf(C[i+1]+DAY/2),nightStartOf(PEV_T1)+DAY)]; }
/* quadratures (planète à 90° du Soleil vu de la Terre) dans [A, B[ : ouest le matin avant l'opposition (élongation croissante), est le soir après */
function quadMarks(A,B,kr,kd){ const R=Math.PI/180, f=ts=>{ const a=ltI(kr,ts)*R, d=ltI(kd,ts)*R, sa=ltI('sra',ts)*R, sd=ltI('sdec',ts)*R;
    return Math.acos(Math.max(-1,Math.min(1,Math.sin(d)*Math.sin(sd)+Math.cos(d)*Math.cos(sd)*Math.cos(a-sa))))/R-90; }, out=[];
  try{ let t0=A, v0=f(A); for(let ts=A+DAY;ts<B;ts+=DAY){ const v=f(ts); if(v0===0||Math.sign(v)!==Math.sign(v0)){ let a=t0,b=ts; for(let k=0;k<30;k++){ const m=(a+b)/2; if(Math.sign(f(m))===Math.sign(v0)) a=m; else b=m; }
      out.push([(a+b)/2,t(v>v0?'Quadrature ouest':'Quadrature est')]); } t0=ts; v0=v; } }catch(_){} return out; }
/* conjonctions avec le Soleil (écart angulaire le plus petit) dans la saison, bords compris ; placées dans le calendrier même si elles tombent au bord */
function conjMarks(A,B,kr,kd){ const R=Math.PI/180, f=ts=>{ const a=ltI(kr,ts)*R, d=ltI(kd,ts)*R, sa=ltI('sra',ts)*R, sd=ltI('sdec',ts)*R;
    return Math.acos(Math.max(-1,Math.min(1,Math.sin(d)*Math.sin(sd)+Math.cos(d)*Math.cos(sd)*Math.cos(a-sa)))); }, out=[];
  try{ for(let ts=A-2*DAY;ts<=B+2*DAY;ts+=DAY){ const v=f(ts); if(v<f(ts-DAY)&&v<=f(ts+DAY)&&v<20*R){ let a=ts-DAY,b=ts+DAY; for(let k=0;k<40;k++){ const m1=a+(b-a)/3, m2=b-(b-a)/3; if(f(m1)<f(m2)) b=m2; else a=m1; }
      const c=(a+b)/2; if(c>=A-DAY&&c<B+DAY) out.push([Math.max(A,Math.min(B-DAY/2,c)),t('Conjonction')]); } } }catch(_){} return out; }
function seasMarks(A,B){ const out=[]; let best=null; for(let ts=A;ts<B;ts+=DAY){ const d=Math.abs((((ltI('jra',ts)-ltI('sra',ts))%360)+360)%360-180); if(!best||d<best[1]) best=[ts,d]; }   /* opposition : Jupiter à 180° du Soleil */
  if(best){ let a=best[0]-DAY, b=best[0]+DAY; const f=ts=>Math.abs((((ltI('jra',ts)-ltI('sra',ts))%360)+360)%360-180); for(let k=0;k<30;k++){ const m1=a+(b-a)/3, m2=b-(b-a)/3; if(f(m1)<f(m2)) b=m2; else a=m1; } out.push([(a+b)/2,t('Opposition')]); } return out.concat(quadMarks(A,B,'jra','jdec'),conjMarks(A,B,'jra','jdec')); }
function seasEV(lab,F){ if(CS.cache[lab]) return CS.cache[lab]; const [A,B]=seasBounds(lab), q=x=>x==null?null:F.T0+x*100, L=[], sd=t('IMCCE (phénomènes des satellites)');
  for(const r of F.tr){ const sh=r[0], s=r[1], t1=q(r[2]), t2=q(r[3]); if(t2<A||t1>=B) continue; const tm=(t1+t2)/2, P=sh?e5Sat(tm+SHDT(tm),1)[s-1]:e5Sat(tm)[s-1];
    L.push(setFC({id:L.length,k:'TR',sh,s,t1,t2,tm,y:P[1],rj:98.47/jDistAU(tm),dur:(t2-t1)/60000,src:'IMCCE',srcd:sd,cs:lab},r[4],r[5])); }
  for(const e of dtFromTR(L,o=>Object.assign(o,{cs:lab}))){ e.id=L.length; L.push(e); }
  const JR=[]; for(const r of F.je){ const s=r[0], tD=q(r[1]), tR=q(r[2]), t1=tD??tR, t2=tR??tD; if(t2<A||t1>=B) continue; JR.push([s,tD,tR,r[3],r[4]]);
    L.push(setFC({id:L.length,k:'JE',s,tD,tR,t1,t2,tm:(t1+t2)/2,dur:(t2-t1)/60000,src:'IMCCE',srcd:sd,cs:lab},r[3],r[4])); }
  const hw=90/870.27*DAY, spots=[[null,grsL]].concat(SPOTS.BA?[['BA',ts=>spotLon('BA',ts)]]:[]);
  for(const [f,Lf] of spots){ let ts=Math.max(A,f==='BA'?BA_FROM:A); while(ts<B){ let tr=ts+(((Lf(ts)-cmII(ts))%360+360)%360)/870.27*DAY; tr+=wrap180(Lf(tr)-cmII(tr))/870.27*DAY; tr+=wrap180(Lf(tr)-cmII(tr))/870.27*DAY;
      if(tr>=A&&tr<B) L.push(Object.assign({id:L.length,k:'GTR',t1:tr-hw,t2:tr+hw,tm:tr,dur:2*hw/60000,src:'calc',cs:lab},f?{f}:{})); ts=tr+0.2*DAY; } }
  /* phénomènes mutuels déjà intégrés (campagne IMCCE de la saison intégrée) qui tombent dans cette saison : ils y apparaissent aussi */
  for(const e of EV0) if((e.k==='OC'||e.k==='EC')&&e.tm>=A&&e.tm<B) L.push(Object.assign({},e,{id:L.length,cs:lab}));
  /* phénomènes mutuels de l'IMCCE pour cette saison (hors campagne intégrée), préparés comme ceux de la campagne (work/mutuels_saisons.py) ; un clic mène à « Jupiter cette nuit » */
  for(const e of (F.mev||[])) if(e.t2>=A&&e.t1<B) L.push(Object.assign({},e,{id:L.length,cs:lab,mx:1}));
  for(const e of joEvents(A,B,{src:'calc',srcd:'calcul de la page (théorie E5)',cs:lab},L)){ e.id=L.length; L.push(e); } joPair(L);
  for(const e of L){ e.mutIn=[]; visEv(e); }
  return CS.cache[lab]={L,JR,A,B,marks:seasMarks(A,B)}; }
let CS_ON=null;   /* transits et éclipses de la saison affichée, ajoutés aux tables communes (dessin des détails) */
function calSeason(lab,then){ if(lab===EMB_LAB) lab=null;
  if(MARS){ /* Mars : calendrier de chaque saison calculé par la page (méridien central des formations, zone à aurores, opposition) */
    if(lab){ const [A,B]=seasBounds(lab); CS.lab=lab; CS.A=A; CS.B=B; T0=A; NDAYS=Math.round((B-A)/DAY); CS.marks=OPPL.mars.map(d=>Date.parse(d+'T12:00:00Z')).filter(x=>x>=A&&x<B).map(x=>[x,t('Opposition')]).concat(quadMarks(A,B,'mra','mdec'),conjMarks(A,B,'mra','mdec')); }
    else { CS.lab=null; T0=D.meta.T0; NDAYS=D.meta.NDAYS; }
    buildGTR(); for(let i=NBASE+NTR;i<EV.length;i++) visEv(EV[i]);
    const iso=ts=>isoLocal(ts+3600000); if(lab){ dFrom.min=dTo.min=iso(CS.A); dFrom.max=dTo.max=iso(CS.B-DAY); dFrom.value=iso(CS.A); dTo.value=iso(CS.A+6*DAY); listSeason(iso(CS.A),iso(CS.B-DAY)); }
    else { dFrom.min=dTo.min=DRANGE0[0]; dFrom.max=dTo.max=DRANGE0[1]; { const a=nightStartOf(NOW); dFrom.value=isoLocal(a+3600000); dTo.value=isoLocal(a+6*DAY+3600000); } listSeason(SEAS0[0],SEAS0[1]); }
    computeDays(); bgCache=null; geom=null; seasUI(); if(then) then(); else setFocus(null); return; }
  if(lab){ const F=SEASF[lab]; if(!F){ const b=document.getElementById('seasLab'); if(b) b.textContent=t('Chargement…'); seasLoad(lab).then(o=>{ if(o) calSeason(lab,then); else seasUI(); }); return; } }
  if(CS_ON){ CS_ON.L.forEach(e=>{ if(e.k==='TR') trlDel(e); }); CS_ON.rows.forEach(jeDel); CS_ON=null; }
  if(lab&&!CS.lab){ CS.ty0=new Set(F.types); if(!['TR','JE','JO','GTR','DT'].some(k=>F.types.has(k))){ ['DT','JE','GTR'].forEach(k=>F.types.add(k)); syncChips('fType',F.types,x=>x); } }
  if(!lab&&CS.lab&&CS.ty0){ F.types.clear(); CS.ty0.forEach(v=>F.types.add(v)); syncChips('fType',F.types,x=>x); CS.ty0=null; }
  if(lab){ const S=seasEV(lab,SEASF[lab]); CS.lab=lab; CS.A=S.A; CS.B=S.B; CS.marks=S.marks; CS.mu=S.L.some(e=>e.k==='OC'||e.k==='EC'); EV=S.L; T0=S.A; NDAYS=Math.round((S.B-S.A)/DAY);
    CS_ON={L:S.L,rows:S.JR.map(r=>jeAdd(r[0],r[1],r[2],[r[3],r[4]]))}; S.L.forEach(e=>{ if(e.k==='TR') trlAdd(e); });
    const iso=ts=>isoLocal(ts+3600000); dFrom.min=dTo.min=iso(S.A); dFrom.max=dTo.max=iso(S.B-DAY); dFrom.value=iso(S.A); dTo.value=iso(S.A+6*DAY); listSeason(iso(S.A),iso(S.B-DAY)); }
  else { CS.lab=null; EV=EV0; T0=D.meta.T0; NDAYS=D.meta.NDAYS; dFrom.min=dTo.min=DRANGE0[0]; dFrom.max=dTo.max=DRANGE0[1]; { const a=nightStartOf(NOW); dFrom.value=isoLocal(a+3600000); dTo.value=isoLocal(a+6*DAY+3600000); } listSeason(SEAS0[0],SEAS0[1]); }
  computeDays(); bgCache=null; geom=null; seasUI(); if(then) then(); else setFocus(null); }
const H1_0=(document.querySelector('header h1')||{}).textContent;
function seasUI(){ try{ futUI(); }catch(_){} const lab=CS.lab||EMB_LAB, i=SEAS_LABS.indexOf(lab), b=document.getElementById('seasLab');
  if(b) b.textContent=t('Saison {0}',lab); const p=document.getElementById('seasPrev'), n=document.getElementById('seasNext'); if(p) p.disabled=i<=0; if(n) n.disabled=i<0||i>=SEAS_LABS.length-1;
  if(MARS){ const o=document.getElementById('seasNote'); if(o){ o.style.display=CS.lab?'':'none'; if(CS.lab) o.textContent=M_('Saison {0}',CS.lab)+' — '+M_('Hors saison 2026-2027 : aspect de Mars calculé (orientation, phase, méridien central, formations), sans bulletin COMEA ni liste des phénomènes de la saison.'); } return; }
  document.querySelectorAll('#fType .chip').forEach(ch=>{ ch.style.display=CS.lab&&!CS.mu&&['OC','EC'].includes(ch.dataset.v)?'none':''; });   /* pas de phénomènes mutuels listés hors de la saison intégrée */  document.querySelectorAll('.legMu').forEach(x=>x.style.display=CS.lab&&!CS.mu?'none':'');
  const o=document.getElementById('seasNote'); if(o){ o.style.display=CS.lab?'':'none'; o.textContent=CS.lab?(CS.mu&&SEASF[CS.lab]&&(SEASF[CS.lab].mev||[]).length?t('Saison {0} : heures des transits, ombres et éclipses par Jupiter de l’IMCCE (transits multiples déduits de ces heures) ; Grande Tache Rouge calculée par la page ; phénomènes mutuels : heures de l’IMCCE (un clic ouvre « Jupiter cette nuit » au moment du phénomène).',CS.lab):CS.mu?t('Saison {0} : heures des transits, ombres et éclipses par Jupiter de l’IMCCE (transits multiples déduits de ces heures) ; Grande Tache Rouge calculée par la page ; phénomènes mutuels : ceux de la campagne {1} de l’IMCCE qui tombent dans cette saison.',CS.lab,EMB_LAB):t('Saison {0} : heures des transits, ombres et éclipses par Jupiter de l’IMCCE (transits multiples déduits de ces heures) ; Grande Tache Rouge calculée par la page ; phénomènes mutuels non listés.',CS.lab))+(SEASF[CS.lab]&&SEASF[CS.lab].date?' '+t('Données de l’IMCCE du {0}.',fDate(Date.parse(SEASF[CS.lab].date+'T12:00:00Z'))):''):''; }
  const h=document.querySelector('header h1'); if(h&&CS.lab) h.textContent=t('Satellites galiléens, transits, ombres et Grande Tache Rouge — saison {0}',CS.lab); else if(h&&H1_0&&!CS.lab){ h.textContent=H1_0; try{ pevTitle(); }catch(_){} } }
function seasStep(d){ const i=SEAS_LABS.indexOf(CS.lab||EMB_LAB); const j=i+d; if(j<0||j>=SEAS_LABS.length) return;
  /* réponse immédiate (le calcul d'une saison de Mars prend une à deux secondes) : libellé « calcul en cours », puis calcul à l'image suivante */
  const b=document.getElementById('seasLab'); if(b) b.textContent=t('Calcul en cours…'); document.body.style.cursor='progress';
  setTimeout(()=>{ try{ calSeason(SEAS_LABS[j]); } finally{ document.body.style.cursor=''; } },30); }
let day0Local = 0;
function computeDays(){ day0Local=Math.floor((T0+tzOff(T0)*3600000-12*3600000)/DAY); }
function xy(ts){ const l=ts+tzOff(ts)*3600000-12*3600000; return [Math.floor(l/DAY)-day0Local, (l/DAY)-Math.floor(l/DAY)]; }
let bgCache=null, geom=null, hits=[];
const PAD={l:44,r:10,t:18,b:26};
let FOCUS=null;
function nightStartOf(ts){ const off=tzOff(ts)*3600000; const l=ts+off-12*3600000; return Math.floor(l/DAY)*DAY+12*3600000-off; }
function focusRange(n){ const a=tonightStart(); n=n||3; return {a, b:a+n*DAY, nd:n, today:n===3, week:n===7}; }   /* à partir de « cette nuit », même règle que « Jupiter cette nuit » */
// prochaine nuit : de midi à midi (heure du site) — la période en cours après midi, la suivante avant midi
function nextNightRange(){ const a=tonightStart(); return {a, b:a+DAY, nd:1, today:false, next:true, zv:'w1'}; }   /* « Cette nuit » : la nuit en cours tant qu’elle n’est pas terminée, puis la suivante */
function dateNoon(v){ const [y,m,d]=v.split('-').map(Number); const t=Date.UTC(y,m-1,d,12); return t-tzOff(t)*3600000; }
function isoLocal(ts){ const {d}=loc(ts); return d.getUTCFullYear()+'-'+p2(d.getUTCMonth()+1)+'-'+p2(d.getUTCDate()); }
function chartLayout(){
  const z=+document.getElementById('zoom').value||0;
  const W0=wrap.clientWidth;
  const mob=document.body.classList.contains('mobile');
  const BD=drBand(), bh=BD?BD.h:0; PAD.t=18+bh;   /* Saturne : bandeau des états des anneaux au-dessus de la grille, qui garde sa hauteur */
  const H = (FOCUS ? (mob? 520 : 600) : (mob? 380 : 430))+bh;
  if(FOCUS){ const nd=FOCUS.nd, pxd=(W0-PAD.l-PAD.r)/nd; return {W:W0,H,pxd,ph:H-PAD.t-PAD.b,xoff:xy(FOCUS.a+3600000)[0],nd,focus:true}; }
  const pxd = z===0 ? (W0-PAD.l-PAD.r)/NDAYS : z;
  const W = Math.max(W0, Math.round(PAD.l+PAD.r+pxd*NDAYS));
  return {W,H,pxd,ph:H-PAD.t-PAD.b,xoff:0,nd:NDAYS,focus:false};
}
function drawBg(g){
  const c=document.createElement('canvas'); c.width=g.W; c.height=g.H; const x=c.getContext('2d');
  x.fillStyle='#0b1020'; x.fillRect(0,0,g.W,g.H);
  const rh = g.ph/144+0.6;
  const dd0 = g.focus? Math.max(0,Math.floor((FOCUS.a-T0)/DAY)-1) : 0, dd1 = g.focus? Math.min(NDAYS,dd0+g.nd+4) : NDAYS;
  for(let dd=dd0;dd<dd1;dd++){
    for(let k=0;k<144;k++){
      const ts=T0+dd*DAY+k*600000, [di,fy]=xy(ts);
      if(di<g.xoff||di>=g.xoff+g.nd) continue;
      const al=altOf(ts), s=al.s, j=al.j;
      let col = s>-0.8?'#4a5a86': s>-6?'#30406c': s>-12?'#22305a':'#060a18';
      const X=PAD.l+(di-g.xoff)*g.pxd, Y=PAD.t+fy*g.ph;
      x.fillStyle=col; x.fillRect(X,Y,g.pxd+0.6,rh);
      if(j>JMIN){ x.fillStyle=s<-12?'rgba(201,154,46,.42)':'rgba(201,154,46,.22)'; x.fillRect(X,Y,g.pxd+0.6,rh); }
    }
  }
  // axes
  x.fillStyle='#9aa7c7'; x.font='11px system-ui'; x.textAlign='right'; x.textBaseline='middle';
  for(let h=0;h<=24;h+=2){ const Y=PAD.t+h/24*g.ph; const lab=(h+12)%24; x.fillText(p2(lab)+(LANG==='fr'?'h':':00'),PAD.l-5,Y); x.strokeStyle='rgba(255,255,255,.06)'; x.beginPath(); x.moveTo(PAD.l,Y); x.lineTo(g.W-PAD.r,Y); x.stroke(); }
  x.textAlign='center'; x.textBaseline='top';
  if(g.focus){
    const dnow=xy(NOW)[0], every=g.pxd>26?1:Math.ceil(26/g.pxd);
    for(let k=0;k<g.nd;k++){ const di=g.xoff+k, ts=(di+day0Local)*DAY+12*3600000, d1=new Date(ts), d2=new Date(ts+DAY), X=PAD.l+k*g.pxd;
      if(k){ x.strokeStyle=g.pxd>26?'rgba(255,255,255,.30)':(d1.getUTCDate()===1?'rgba(255,255,255,.3)':'rgba(255,255,255,.06)'); x.beginPath(); x.moveTo(X,PAD.t); x.lineTo(X,PAD.t+g.ph); x.stroke(); }
      if(k%every) continue;
      const now=di===dnow; x.fillStyle=now?'#4fd18b':'#c9d2ea'; x.font=(now?'bold ':'')+(g.pxd>110?'12px':'11px')+' system-ui';
      const lab = g.pxd>110 ? (LANG==='fr'?`nuit du ${JOURS[d1.getUTCDay()]} ${d1.getUTCDate()} au ${JOURS[d2.getUTCDay()]} ${d2.getUTCDate()} ${MOIS[d2.getUTCMonth()]}`:t('nuit du {0} au {1}',DFMT3.format(d1),DFMT2.format(d2)))
        : g.pxd>60 ? ((LANG==='ja'||LANG==='zh')?`${d1.getUTCMonth()+1}/${d1.getUTCDate()} (${JOURS[d1.getUTCDay()]})`:`${JOURS[d1.getUTCDay()]} ${d1.getUTCDate()}/${d1.getUTCMonth()+1}`) : ((LANG==='ja'||LANG==='zh')?`${d1.getUTCMonth()+1}/${d1.getUTCDate()}`:`${d1.getUTCDate()}/${d1.getUTCMonth()+1}`);
      x.fillText(lab,X+g.pxd*Math.min(every,1)/2,PAD.t+g.ph+6); }
    return c;
  }
  for(let di=0;di<NDAYS;di++){
    const ts=(di+day0Local)*DAY+12*3600000; const d=new Date(ts);
    if(d.getUTCDate()===1){ const X=PAD.l+di*g.pxd; x.strokeStyle='rgba(255,255,255,.22)'; x.beginPath(); x.moveTo(X,PAD.t); x.lineTo(X,PAD.t+g.ph); x.stroke();
      x.fillText(MOIS[d.getUTCMonth()]+(d.getUTCMonth()===0||di<20?' '+d.getUTCFullYear():''),X+Math.max(14,g.pxd*15),PAD.t+g.ph+6); }
  }
  // repères
  const marks=curMarks();
  x.textBaseline='bottom'; x.fillStyle='#ffd27a';
  for(const [ts,l] of marks){ const [di]=xy(ts); const X=PAD.l+(di+0.5)*g.pxd; x.strokeStyle='rgba(255,210,122,.5)'; x.setLineDash([3,3]); x.beginPath(); x.moveTo(X,PAD.t); x.lineTo(X,PAD.t+g.ph); x.stroke(); x.setLineDash([]); const tw=x.measureText(l).width; x.textAlign=X-tw/2<PAD.l+2?'left':X+tw/2>g.W-PAD.r-2?'right':'center'; x.fillText(l,x.textAlign==='left'?X+3:x.textAlign==='right'?X-3:X,PAD.t-3); } x.textAlign='center';
  return c;
}
/* étiquette : à droite du symbole, ou à gauche si elle sortirait du graphique ; décalée vers le bas en cas de chevauchement */
function placeLbl(g,placed,X,y0,tw){
  const xmax=g.W-PAD.r-3, xmin=PAD.l+3;
  let lx=X+8; if(lx+tw>xmax) lx=X-8-tw; if(lx<xmin) lx=Math.max(xmin,xmax-tw);
  const hit=y=>placed.some(p=>Math.abs(p.y-y)<13 && lx<p.x1+4 && lx+tw>p.x0-4);
  let ly=y0; for(let k=1;k<=14&&hit(ly);k++) ly=y0+(k%2?1:-1)*13*Math.ceil(k/2);
  if(hit(ly)) ly=y0;
  placed.push({y:ly,x0:lx,x1:lx+tw}); return [lx,ly];
}
/* étiquettes de la vue zoomée : à droite du symbole, repliées sur 2-3 lignes pour rester dans la colonne de la nuit */
function wrapTxt(x,txt,maxW,maxL){
  const words=txt.replace(/ · /g,' ·\u00a0').split(' '), L=[]; let cur='';
  for(const w of words){ const tst=cur?cur+' '+w:w; if(!cur||x.measureText(tst).width<=maxW) cur=tst; else { L.push(cur); cur=w; } }
  if(cur) L.push(cur);
  if(L.length>maxL){ const keep=L.slice(0,maxL); let last=L.slice(maxL-1).join(' '); while(last.length>1&&x.measureText(last+'…').width>maxW) last=last.slice(0,-1); keep[maxL-1]=last+'…'; return keep; }
  return L;
}
function drawLabels(x,g,LB){
  const LH=13, rects=[];
  x.font='11.5px system-ui'; x.textAlign='left'; x.textBaseline='alphabetic';
  const ymin=PAD.t+10, ymax=PAD.t+g.ph-4;
  for(const L of LB.sort((a,b)=>a.di-b.di||a.y0-b.y0)){
    const colR=PAD.l+(L.di-g.xoff+1)*g.pxd-4, xmax=g.W-PAD.r-3;
    let lx=L.X+8, maxW=Math.min(colR,xmax)-lx, lines;
    if(maxW>=70){ lines=wrapTxt(x,L.txt,maxW,3); }
    else { lines=[L.txt]; const tw=x.measureText(L.txt).width; if(lx+tw>xmax) lx=L.X-8-tw; if(lx<PAD.l+3) lx=Math.max(PAD.l+3,xmax-tw); }
    const w=Math.max(...lines.map(s=>x.measureText(s).width)), hh=lines.length*LH;
    const hit=y=>rects.some(r=>lx<r.x1+3 && lx+w>r.x0-3 && y-10<r.y1 && y-10+hh>r.y0);
    let ly=Math.min(Math.max(L.y0,ymin),ymax-hh+LH);
    if(hit(ly)){ let best=null; for(let k=1;k<=24;k++){ const c=ly+(k%2?1:-1)*Math.ceil(k/2)*7; if(c<ymin||c>ymax-hh+LH) continue; if(!hit(c)){ best=c; break; } } if(best!==null) ly=best; }
    rects.push({x0:lx,x1:lx+w,y0:ly-10,y1:ly-10+hh});
    x.lineWidth=3; x.strokeStyle='rgba(3,5,12,.88)'; x.fillStyle=L.col;
    lines.forEach((s,i)=>{ x.strokeText(s,lx,ly+i*LH); x.fillText(s,lx,ly+i*LH); }); x.lineWidth=1;
  }
}
/* bandeau des états des anneaux de Saturne : morceaux (début, fin, jour le plus marqué) de chaque état dans la saison affichée */
const DRFAM=[['RSG','RSG1','RSG2','#7fa8ff','Ombre des anneaux sur le globe'],['CDS','CDS1','CDS2','#f2dc6b','Ombre de la division de Cassini sur le globe'],['GS','GS1','GS0','#e0a95a','Ombre du globe sur les anneaux'],
  ['GCD','GCD1','GCD2','#5fe0a8','Globe vu à travers la division de Cassini'],['GCC','GCC1','GCC2','#4fc3e8','Globe vu à travers l’anneau C'],['UL','UL1','UL2','#c58cff','Face non éclairée des anneaux visible'],['OEF','OEF1','OEF2','#ff9f5a','Effet d’opposition']];
let DRBC=null;
function drBand(){ if(!(SATURNE&&F.types.has('DR')&&CS.lab)) return null; const mob=document.body.classList.contains('mobile'), key=CS.lab+'|'+EV.length+'|'+mob;
  if(DRBC&&DRBC.key===key) return DRBC.v;
  const [SA,SB]=seasBounds(CS.lab), C=CS.cache[CS.lab]||{}, C0=C.dr0||[], DM=C.drm||[], D=EV.filter(e=>e.k==='DR'&&e.sat).sort((a,b)=>a.t1-b.t1), rows=[];
  for(const [fam,c1,c2,col,nm] of DRFAM){ const L=D.filter(e=>e.dk===c1||e.dk===c2), segs=[];
    let open=(L.length?L[0].dk===c2:C0.includes(fam))?{t:SA}:null;
    for(const e of L){ if(e.dk===c1){ if(!open) open={t:e.t1}; } else if(open){ segs.push({a:open.t,b:e.t1}); open=null; } else segs.push({a:SA,b:e.t1}); }
    if(open) segs.push({a:open.t,b:SB});
    for(const sg of segs){ const m=DM.filter(o=>o.fam===fam&&o.t>=sg.a-DAY&&o.t<=sg.b+DAY).sort((p,q)=>(fam==='OEF'?p.v-q.v:(q.pct??q.v)-(p.pct??p.v)))[0]; if(m){ sg.tm=m.t; sg.vm=m.v; sg.pm=m.pct; } }
    if(segs.length) rows.push({fam,col,nm:t(nm),segs}); }
  let v=null; if(rows.length){ const BH=mob?16:18, RH=BH+4, inst=D.some(e=>!DRST.has(e.dk)); v={rows,SA,SB,BH,RH,y0:22,h:rows.length*RH+(inst?46:10)}; v.y0=14; }
  DRBC={key,v}; return v; }
function drDay(ts){ return fDate(ts); }
function drDays(a,b){ return Math.round((dateNoon(isoLocal(b))-dateNoon(isoLocal(a)))/DAY)+1; }
function drSegTxt(r,sg){ const inS=sg.a<=(drBand()||{}).SA, outS=sg.b>=(drBand()||{}).SB;
  return t('Du {0} au {1} ({2} jours)',drDay(sg.a),drDay(sg.b),drDays(sg.a,sg.b))+(inS?'<br><span class="small">'+t('Déjà en cours au début de la saison')+'</span>':'')+(outS?'<br><span class="small">'+t('Se poursuit après la saison')+'</span>':''); }
function drTip(h,mx){ const r=h.row, sg=h.sg, nm=h.seg?r.nm+' '+t('(reprise)'):r.nm;
  let s=`<b>${nm}</b><br>${drSegTxt(r,sg)}`;
  if(sg.tm) s+='<br>'+(r.fam==='OEF'?t('Maximum : {0} (phase {1}°)',drDay(sg.tm),nf(sg.vm,2)):(sg.pm!=null?t('Maximum : {0} ({1} % du diamètre du globe, {2}″)',drDay(sg.tm),nf(sg.pm,1),nf(sg.vm,2)):t('Maximum : {0} ({1}″)',drDay(sg.tm),nf(sg.vm,2))));
  const o=r.segs.filter(x=>x!==sg); if(o.length) s+='<br><span class="small">'+o.map(x=>t('Aussi : du {0} au {1}',drDay(x.a),drDay(x.b))).join('<br>')+'</span>';
  return s+'<br><span class="small">'+t('Cliquer : aller à la nuit cliquée, au premier jour, au dernier jour ou au maximum')+'</span>'; }
function drGo(A){ const m=document.getElementById('drMenu'); if(m) m.remove(); tip.style.display='none'; tonGo(A); const p=document.getElementById(MARS?'mnPanel':'jnPanel'); if(p) p.scrollIntoView({behavior:'smooth',block:'start'}); }
function drMenu(h,ev){ const old=document.getElementById('drMenu'); if(old) old.remove(); tip.style.display='none';
  const r=cv.getBoundingClientRect(), mx=ev.clientX-r.left, di=Math.floor((mx-PAD.l)/geom.pxd+geom.xoff), sg=h.sg;
  const Ac=nightStartOf((di+day0Local)*DAY+DAY-tzOff(T0+di*DAY)*3600000), clamp=A=>Math.max(nightStartOf(sg.a),Math.min(nightStartOf(sg.b),A));
  const it=[[t('Nuit du {0} au {1}',fDate(clamp(Ac)+3600000),fDate(clamp(Ac)+DAY-3600000)),clamp(Ac)],[t('Premier jour : {0}',drDay(sg.a)),nightStartOf(sg.a)],[t('Dernier jour : {0}',drDay(sg.b)),nightStartOf(sg.b)]];
  if(sg.tm) it.push([t('Maximum : {0}',drDay(sg.tm)),nightStartOf(sg.tm)]);
  const m=document.createElement('div'); m.id='drMenu'; m.className='drmenu';
  m.innerHTML=`<div class="drmh"><b>${h.seg?h.row.nm+' '+t('(reprise)'):h.row.nm}</b><button class="btn drmx" aria-label="${t('Fermer')}">✕</button></div>`+it.map((x,i)=>`<button class="btn drmb" data-i="${i}">▶ ${x[0]}</button>`).join('');
  document.body.appendChild(m); const w=m.offsetWidth, hh=m.offsetHeight; m.style.left=Math.max(6,Math.min(ev.clientX+8,innerWidth-w-6))+'px'; m.style.top=Math.max(6,Math.min(ev.clientY+8,innerHeight-hh-6))+'px';
  m.querySelectorAll('.drmb').forEach(b=>b.onclick=e2=>{ e2.stopPropagation(); drGo(it[+b.dataset.i][1]); }); m.querySelector('.drmx').onclick=e2=>{ e2.stopPropagation(); m.remove(); };
  setTimeout(()=>{ const off=e2=>{ if(!m.contains(e2.target)){ m.remove(); document.removeEventListener('click',off,true); } }; document.addEventListener('click',off,true); document.addEventListener('keydown',function k(e3){ if(e3.key==='Escape'){ m.remove(); document.removeEventListener('keydown',k); } }); },0); }
/* repères de la saison affichée (conjonction, quadratures, opposition…), pour le fond du calendrier, les dates clés et les clics */
function curMarks(){ try{ return CS.lab?CS.marks:MARS?[...quadMarks(T0,T0+NDAYS*DAY,'mra','mdec'),...conjMarks(T0,T0+NDAYS*DAY,'mra','mdec'),[Date.UTC(2027,0,10,12),M_('Rétrogradation')],[Date.UTC(2027,1,19,12),t('Opposition')],[Date.UTC(2027,3,1,12),M_('Fin de rétrogradation')]]:[[Date.UTC(2026,9,10,12),t('Terre dans le plan')],[Date.UTC(2026,11,16,12),t('Équinoxe')],[Date.UTC(2027,1,11,12),t('Opposition')],...(SATURNE?[]:quadMarks(T0,T0+NDAYS*DAY,'jra','jdec')),...(SATURNE?[]:conjMarks(T0,T0+NDAYS*DAY,'jra','jdec'))]; }catch(_){ return []; } }
/* dates clés de la saison affichée : repères + dates remarquables de Saturne (B = B′, anneaux les plus ouverts ou fermés…) */
const KDL={BEQ:'B = B′',BMAX:'Ouverture max.',BT0:'Anneaux par la tranche',BS0:'Équinoxe de Saturne',BHI:'Anneaux les plus ouverts',BLO:'Anneaux les plus fermés'};
function keyDates(){ const K=(curMarks()||[]).map(m=>({ts:m[0],l:m[1]}));
  if(SATURNE) for(const e of EV) if(e.k==='DR'&&e.sat&&KDL[e.dk]) K.push({ts:e.t1,l:t(KDL[e.dk])});
  K.sort((a,b)=>a.ts-b.ts); return K.filter((k,i)=>!i||k.l!==K[i-1].l||k.ts-K[i-1].ts>DAY); }
/* diamètre apparent à l'opposition, quand la page le connaît sûrement pour cette date */
function kdDiam(ts){ try{ if(SATURNE){ const d=window.satDiam&&window.satDiam(ts); return d?nf(d,1)+'″':''; } if(!MARS&&TRL.length&&ts>=TRL[0].tm-DAY&&ts<=TRL[TRL.length-1].tm+DAY) return nf(2*rjAt(ts),1)+'″'; }catch(_){} return ''; }
function keyCardsHTML(){ return keyDates().map(k=>{ const d=/Opposition/.test(k.l)?kdDiam(k.ts):'', A=nightStartOf(k.ts);
    return `<div class="card kd" data-ts="${k.ts}" role="button" tabindex="0" title="${t('Cliquer : animation de la nuit du {0} au {1}',fDate(A+3600000),fDate(A+DAY-3600000))}"><b>${fDate(k.ts)}</b><span>${k.l}${d?' · '+t('diamètre {0}',d):''}</span></div>`; }).join(''); }
document.addEventListener('click',ev=>{ const c=ev.target.closest&&ev.target.closest('#cards .kd'); if(c) drGo(nightStartOf(+c.dataset.ts)); });
document.addEventListener('keydown',ev=>{ if(ev.key!=='Enter') return; const c=ev.target.closest&&ev.target.closest('#cards .kd'); if(c) drGo(nightStartOf(+c.dataset.ts)); });
let KDK='';
function drawChart(){
  { const kk=(CS.lab||'')+'|'+EV.length+'|'+LANG+'|'+(typeof SITE!=='undefined'?SITE.name:''); if(kk!==KDK){ KDK=kk; try{ renderCards(); }catch(_){} } }
  const g=chartLayout(); const dpr=window.devicePixelRatio||1;
  if(!(g.W>0&&g.H>0)) return;   // calendrier caché (vue « Phénomènes » non affichée) : redessiné à l'affichage
  if(!geom||geom.W!==g.W||geom.H!==g.H){ bgCache=drawBg(g); }
  if(geom&&(geom.focus!==g.focus||geom.xoff!==g.xoff)) bgCache=drawBg(g);
  geom=g; cv.width=g.W*dpr; cv.height=g.H*dpr; cv.style.width=g.W+'px'; cv.style.height=g.H+'px';
  const x=cv.getContext('2d'); x.setTransform(dpr,0,0,dpr,0,0); x.drawImage(bgCache,0,0);
  hits=[];
  /* Saturne : états des anneaux qui durent, dans leur propre bandeau au-dessus de la grille (au-dessus du 12 h), une ligne par phénomène ;
     les instants (opposition, B = B′…) en losanges étiquetés sous les lignes, toujours dans le bandeau */
  let DRB=PAD.t+40; const DRF=DRST; const BD=drBand();
  if(BD){ try{ const mob=document.body.classList.contains('mobile'), RH=BD.RH, BH=BD.BH, y0=BD.y0, W=g.W-PAD.r, SA=BD.SA, SB=BD.SB,
      xOf=(t,end)=>{ const di=xy(t)[0]; return PAD.l+(Math.max(g.xoff,Math.min(g.xoff+g.nd,di+(end?1:0)))-g.xoff)*g.pxd; };
    x.font='bold '+(mob?11:12)+'px system-ui'; x.textBaseline='middle';
    BD.rows.forEach((r,i)=>{ const yc=y0+i*RH+RH/2;
      r.segs.forEach((sg,k)=>{ const x0=xOf(sg.a,false), x1=xOf(sg.b,true); if(x1<=x0) return;
        x.fillStyle=r.col; x.globalAlpha=0.92; x.fillRect(x0,yc-BH/2,x1-x0,BH); x.globalAlpha=1;
        if(sg.a>SA){ x.fillStyle='#ffffff'; x.fillRect(x0,yc-BH/2,1.5,BH); } if(sg.b<SB){ x.fillStyle='#ffffff'; x.fillRect(x1-1.5,yc-BH/2,1.5,BH); }   /* début et fin marqués */
        hits.push({e:{k:'DRB',row:r,sg,seg:k},x0,x1:Math.max(x1,x0+6),y0:yc-RH/2,y1:yc+RH/2});
        /* nom de chaque morceau (le second : « (reprise) ») : dans la barre s'il tient, sinon à droite s'il y a la place, sinon raccourci dans la barre */
        const nm=k?r.nm+' '+t('(reprise)'):r.nm, tw=x.measureText(nm).width, nx=k+1<r.segs.length?xOf(r.segs[k+1].a,false):W;
        if(x1-x0>tw+10){ x.fillStyle='#0b1024'; x.textAlign='left'; x.fillText(nm,x0+5,yc+0.5); }
        else if(nx-x1>tw+10){ x.fillStyle=r.col; x.textAlign='left'; x.fillText(nm,x1+5,yc+0.5); }
        else if(x1-x0>34){ let s2=nm; while(s2.length>2&&x.measureText(s2+'…').width>x1-x0-10) s2=s2.slice(0,-1); x.fillStyle='#0b1024'; x.textAlign='left'; x.fillText(s2.trimEnd()+'…',x0+5,yc+0.5); } }); });
    x.textBaseline='alphabetic'; DRB=y0+BD.rows.length*RH+12; }catch(err){ console.error(err); } }
  /* repères (opposition, quadratures, conjonction…) cliquables sur leur étiquette, en haut du calendrier */
  { x.font='12px system-ui'; for(const [ts,l] of curMarks()){ const [di]=xy(ts); const X=PAD.l+(di+0.5)*g.pxd, tw=x.measureText(l).width;
      const al=X-tw/2<PAD.l+2?'left':X+tw/2>g.W-PAD.r-2?'right':'center', x0=al==='left'?X:al==='right'?X-tw-4:X-tw/2-2, x1=x0+tw+6;
      hits.push({e:{k:'MRK',ts,l},x0,x1,y0:PAD.t-18,y1:PAD.t+14}); } }
  const rank={GTR:0,JE:0.5,JO:0.5,TR:1,DT:2}; const placed=[], LB=[];
  for(const e of shown.slice().sort((a,b)=>g.focus? a.t1-b.t1 : (rank[a.k]??3)-(rank[b.k]??3))){
    const [di,fy]=xy(e.tm); if(di<g.xoff||di>=g.xoff+g.nd) continue;
    const big=g.focus&&g.pxd>110;
    const X=PAD.l+(di-g.xoff+0.5)*g.pxd + (big?({GTR:-0.36,TR:-0.24,DT:-0.12,JE:-0.3,JO:-0.3}[e.k]??0)*g.pxd:0), Y=e.k==='DR'&&e.sat?DRB:PAD.t+fy*g.ph;   /* dates remarquables de Saturne : sur leur jour, à hauteur fixe (l'heure n'a pas de sens pour un état) */
    if(big){ const yl=e.k==='DT'||e.k==='TR'||isJ(e)?PAD.t+xy(e.t1)[1]*g.ph+10:Y+4; x.font='11.5px system-ui'; x.textAlign='left'; x.textBaseline='alphabetic';
      label(x,'',0,0); x.font='11.5px system-ui'; x.textAlign='left'; const txt=isJ(e)?(()=>{ const v=jv(e), P=(ts,ok)=>ok?fTUp(ts):'('+fTUp(ts)+')'; return `${P(v.a,v.va)} ${jvName(e)} (→ ${P(v.b,v.vb)})`+(v.comb||(v.va&&v.vb)?'':' · '+(v.va?t('fin cachée'):t('début caché'))); })():e.k==='GTR'?`${e.f?t('{0} visible',spotName(e.f)):t('GTR visible')} ${fRgp(dT1(e),dT2(e),'–')} · ${t('CM')} ${fTUp(e.tm)}`:`${fTUp(dT1(e))} ${title(e)}`;
      LB.push({X,di,y0:yl,txt,col:e.k==='OC'?'#a9d1ff':e.k==='EC'?'#ffd0a3':e.k==='DT'?'#e2c8ff':e.k==='TR'?'#9ff0e6':e.k==='JE'?'#d7e0ee':e.k==='JO'?'#a9bde0':e.sat?SATKC[e.k]||'#d7e0ee':fcol(e.f,1)}); }
    if(e.sat&&(e.k==='SE'||e.k==='SO'||e.k==='AN'||e.k==='DR')){ const c=SATKC[e.k], s=g.focus?(g.pxd>110?5:4):3.2; x.fillStyle=c;   /* Saturne : éclipses et occultations par la planète (triangles), anneaux (barre), dates remarquables (losange) */
      if(e.k==='DR'){ if((DRF.has(e.dk)&&BD)||e.dk==='QW'||e.dk==='QE') continue;   /* début ou fin d'un état : déjà marqué sur sa barre */
        const r=g.focus?7:5.5; x.fillStyle=e.dk==='OPP'?'#ffd27a':'#e8eefc'; x.beginPath(); x.moveTo(X,Y-r); x.lineTo(X+r,Y); x.lineTo(X,Y+r); x.lineTo(X-r,Y); x.closePath(); x.fill(); x.strokeStyle='#0b1024'; x.lineWidth=1; x.stroke();
        const lab=t(({OPP:'Opposition',BEQ:'B = B′',BMAX:'Ouverture max.',BT0:'Anneaux par la tranche',BS0:'Équinoxe de Saturne',BHI:'Anneaux les plus ouverts',BLO:'Anneaux les plus fermés'})[e.dk]||''); if(lab){ x.font='bold 10.5px system-ui'; x.textAlign='center'; x.fillStyle=x.fillStyle; x.fillText(lab,X,Y+r+11); }
        hits.push({e,x0:X-r-3,x1:X+r+3,y0:Y-r-3,y1:Y+r+3}); continue; }
      if(e.k==='AN'){ const [d1,y1]=xy(e.t1), [d2,y2]=xy(e.t2); const ya=PAD.t+y1*g.ph, yb=d2===d1?PAD.t+y2*g.ph:PAD.t+g.ph, w=g.focus?Math.min(5,Math.max(1.6,g.pxd*0.12)):Math.max(1.4,Math.min(3,g.pxd*0.45));
        x.globalAlpha=0.8; x.fillRect(X-w/2+w*1.8,ya,w,Math.max(2,yb-ya)); x.globalAlpha=1; hits.push({e,x0:X-4+w*1.8,x1:X+4+w*1.8,y0:ya-2,y1:Math.max(ya+6,yb)+2}); continue; }
      const tri=(ts,down)=>{ const [d,fy2]=xy(ts); const XX=X+(d-di)*g.pxd, YY=PAD.t+fy2*g.ph; x.beginPath();
        if(down){ x.moveTo(XX-s,YY-s*0.8); x.lineTo(XX+s,YY-s*0.8); x.lineTo(XX,YY+s*0.8); } else { x.moveTo(XX-s,YY+s*0.8); x.lineTo(XX+s,YY+s*0.8); x.lineTo(XX,YY-s*0.8); } x.closePath(); x.fill(); };
      if(e.tD) tri(e.tD,true); if(e.tR) tri(e.tR,false);
      const ya=PAD.t+xy(e.t1)[1]*g.ph, yb=PAD.t+xy(e.t2)[1]*g.ph; hits.push({e,x0:X-s-3,x1:X+s+3,y0:Math.min(ya,yb)-s-3,y1:Math.max(ya,yb)+s+3}); continue; }
    if(isJ(e)){ const s=g.focus?(g.pxd>110?5:4):3.2; x.fillStyle=e.k==='JO'?'#8fa3c7':'#cfd8e3';
      const tri=(ts,down)=>{ const [d,fy2]=xy(ts); const XX=X+(d-di)*g.pxd, YY=PAD.t+fy2*g.ph; x.beginPath();
        if(down){ x.moveTo(XX-s,YY-s*0.8); x.lineTo(XX+s,YY-s*0.8); x.lineTo(XX,YY+s*0.8); } else { x.moveTo(XX-s,YY+s*0.8); x.lineTo(XX+s,YY+s*0.8); x.lineTo(XX,YY-s*0.8); } x.closePath(); x.fill(); };
      /* éclipse et occultation réunies (les deux filtres cochés) : une seule barre continue, du début à la fin, satellite invisible tout du long ;
         ombre en gris, derrière le disque en bleu gris, petit trait au passage de l'une à l'autre, repère de début et repère de fin */
      if(e.k==='JE'&&jv(e).comb){ const r=jeFC(e), dxs=(e.s-2.5)*Math.min(7,Math.max(2.5,g.pxd*0.04)), cx=ts=>{ const [d,fy2]=xy(ts); return [X+dxs+(d-di)*g.pxd,PAD.t+fy2*g.ph,d]; }, w=g.focus?Math.min(4,Math.max(1.6,g.pxd*0.1)):Math.max(1.4,Math.min(2.6,g.pxd*0.4));
        const seg=(p,col)=>{ if(!p) return; const [x1,y1,d1]=cx(p[0]), [x2,y2,d2]=cx(p[1]); x.fillStyle=col; x.globalAlpha=0.85;
          if(d1===d2) x.fillRect(x1-w/2,y1,w,Math.max(1.5,y2-y1)); else { x.fillRect(x1-w/2,y1,w,PAD.t+g.ph-y1); x.fillRect(x2-w/2,PAD.t,w,Math.max(1.5,y2-PAD.t)); } x.globalAlpha=1; };
        seg(r.segS,'#cfd8e3'); seg(r.segD,'#8fa3c7');
        const sw=r.k==='ecoc'?(r.segD&&r.segD[0]):(r.segS&&r.segS[0]); if(sw!=null){ const [xs,ys]=cx(sw); x.fillStyle='#ffffff'; x.fillRect(xs-w*1.6,ys-0.6,w*3.2,1.2); }
        const tr2=(ts,down)=>{ const [XX,YY]=cx(ts); x.beginPath(); if(down){ x.moveTo(XX-s,YY-s*0.8); x.lineTo(XX+s,YY-s*0.8); x.lineTo(XX,YY+s*0.8); } else { x.moveTo(XX-s,YY+s*0.8); x.lineTo(XX+s,YY+s*0.8); x.lineTo(XX,YY-s*0.8); } x.closePath(); x.fill(); };
        x.fillStyle=r.k==='ecoc'?'#cfd8e3':'#8fa3c7'; tr2(r.a,true); x.fillStyle=r.k==='ecoc'?'#8fa3c7':'#cfd8e3'; tr2(r.b,false);
        const [xa,ya]=cx(r.a), [xb,yb]=cx(r.b); hits.push({e,x0:Math.min(xa,xb)-s-3,x1:Math.max(xa,xb)+s+3,y0:Math.min(ya,yb)-s-3,y1:Math.max(ya,yb)+s+3}); continue; }
      if(e.tD&&e.tR){ const [d1,y1]=xy(e.tD),[d2,y2]=xy(e.tR); if(d1===d2){ x.strokeStyle='rgba(207,216,227,.45)'; x.beginPath(); x.moveTo(X+0-0.5,PAD.t+y1*g.ph); x.lineTo(X+0-0.5,PAD.t+y2*g.ph); x.stroke(); } }
      if(e.tD) tri(e.tD,true); if(e.tR) tri(e.tR,false);
      const ya=PAD.t+xy(e.t1)[1]*g.ph, yb=PAD.t+xy(e.t2)[1]*g.ph, XX=X+0;
      hits.push({e,x0:XX-s-3,x1:XX+s+3,y0:Math.min(ya,yb)-s-3,y1:Math.max(ya,yb)+s+3}); continue; }
    if(e.k==='GTR'){ const [d1,y1]=xy(e.t1), [d2,y2]=xy(e.t2); const ya=d1===di?PAD.t+y1*g.ph:PAD.t, yb=d2===di?PAD.t+y2*g.ph:PAD.t+g.ph;
      const bw=g.focus?Math.min(4,Math.max(1.4,g.pxd*0.1)):Math.max(1,Math.min(2.2,g.pxd*0.35)); x.globalAlpha=0.5; x.fillStyle=fcol(e.f,0); x.fillRect(X-bw/2,ya,bw,Math.max(2,yb-ya)); x.globalAlpha=1;
      const w=g.focus?Math.min(9,Math.max(3,g.pxd*0.2)):Math.max(2.5,Math.min(5,g.pxd*0.8)); x.fillStyle=fcol(e.f,1); x.fillRect(X-w,Y-1.3,2*w,2.8);
      hits.push({e,x0:X-Math.max(w,4)-2,x1:X+Math.max(w,4)+2,y0:ya-2,y1:yb+2}); continue; }
    if(e.k==='TR'){ const [d1,y1]=xy(e.t1), [d2,y2]=xy(e.t2); const ya=PAD.t+y1*g.ph, yb= d2===d1? PAD.t+y2*g.ph : PAD.t+g.ph;
      const w=g.focus?Math.min(5,Math.max(1.6,g.pxd*0.12)):Math.max(1.4,Math.min(3,g.pxd*0.45)); x.globalAlpha=0.75; x.fillStyle=e.sh?'#2a9d92':'#4fd1c5'; x.fillRect(X-w/2+(e.sh?w*0.6:-w*0.6),ya,w,Math.max(2,yb-ya)); x.globalAlpha=1;
      hits.push({e,x0:X-4,x1:X+4,y0:ya-2,y1:Math.max(ya+6,yb)+2}); continue; }
    if(e.k==='DT'){
      const [d1,y1]=xy(e.t1), [d2,y2]=xy(e.t2); const ya=PAD.t+y1*g.ph, yb= d2===d1? PAD.t+y2*g.ph : PAD.t+g.ph;
      const w=g.focus?Math.min(8,Math.max(3,g.pxd*0.2)):Math.max(2,Math.min(5,g.pxd*0.8));
      x.fillStyle = e.cats.includes('ombres')?'#e7c6ff':'#a874e6'; x.globalAlpha=0.95; x.fillRect(X-w/2,ya,w,Math.max(2,yb-ya)); x.globalAlpha=1;
      hits.push({e,x0:X-Math.max(w,6)/2-2,x1:X+Math.max(w,6)/2+2,y0:ya-2,y1:Math.max(ya+6,yb)+2});
    } else {
      const r=(2.2+Math.sqrt(Math.max(0,e.df))*0.55)*(g.focus?(g.pxd>110?1.6:1.25):1);
      x.fillStyle=e.k==='OC'?'#5aa9ff':'#ffa24a'; x.strokeStyle=e.tw?(e.k==='OC'?'#5aa9ff':'#ffa24a'):'#0b1020'; x.lineWidth=e.tw?1.6:1;
      x.beginPath();
      if(e.k==='OC') x.arc(X,Y,r,0,7); else { x.moveTo(X,Y-r*1.25); x.lineTo(X+r*1.25,Y); x.lineTo(X,Y+r*1.25); x.lineTo(X-r*1.25,Y); x.closePath(); }
      if(!e.tw) x.fill(); x.stroke(); x.lineWidth=1;
      hits.push({e,x0:X-r-3,x1:X+r+3,y0:Y-r-3,y1:Y+r+3});
    }
  }
  // phénomènes mutuels survenant pendant un transit affiché, même s'ils sont filtrés : symbole creux
  const shownSet=new Set(shown);
  for(const e of shown){ if(!e.mutIn) continue; for(const m of e.mutIn){ if(shownSet.has(m)) continue; const [di,fy]=xy(m.tm); if(di<g.xoff||di>=g.xoff+g.nd) continue;
    const big=g.focus&&g.pxd>110; const X=PAD.l+(di-g.xoff+0.5)*g.pxd+(big?0.06*g.pxd:0), Y=PAD.t+fy*g.ph, r=(2.6+Math.sqrt(Math.max(0,m.df))*0.5)*(g.focus?1.3:1);
    x.strokeStyle=m.k==='OC'?'#5aa9ff':'#ffa24a'; x.lineWidth=1.6; x.beginPath();
    if(m.k==='OC') x.arc(X,Y,r,0,7); else { x.moveTo(X,Y-r*1.25); x.lineTo(X+r*1.25,Y); x.lineTo(X,Y+r*1.25); x.lineTo(X-r*1.25,Y); x.closePath(); }
    x.stroke(); x.lineWidth=1; hits.push({e:m,x0:X-r-3,x1:X+r+3,y0:Y-r-3,y1:Y+r+3});
    if(big){ const txt=`${fTUp(dT1(m))} ${title(m)} ${t('(pendant le transit)')}`; x.font='11.5px system-ui'; x.textAlign='left';
      LB.push({X,di,y0:Y+4,txt,col:m.k==='OC'?'#a9d1ff':'#ffd0a3'}); } } }
  try{ drawAlertBand(x,g); }catch(_){}
  drawLabels(x,g,LB);
  const ya=document.getElementById('yax'); ya.width=PAD.l*dpr; ya.height=g.H*dpr; ya.style.width=PAD.l+'px'; ya.style.height=g.H+'px';
  const yx=ya.getContext('2d'); yx.setTransform(dpr,0,0,dpr,0,0); yx.fillStyle='rgba(11,16,32,.92)'; yx.fillRect(0,0,PAD.l,g.H);
  yx.fillStyle='#9aa7c7'; yx.font='11px system-ui'; yx.textAlign='right'; yx.textBaseline='middle';
  for(let h=0;h<=24;h+=2){ yx.fillText(p2((h+12)%24)+'h',PAD.l-5,PAD.t+h/24*g.ph); }
  // maintenant
  const [dn,yn]=xy(NOW);
  if(g.focus){ if(dn<g.xoff||dn>=g.xoff+g.nd) return; const X0=PAD.l+(dn-g.xoff)*g.pxd, Yn=PAD.t+yn*g.ph; x.strokeStyle='#4fd18b'; x.lineWidth=2; x.beginPath(); x.moveTo(X0,Yn); x.lineTo(X0+g.pxd,Yn); x.stroke(); x.lineWidth=1;
    if(g.pxd>110){ x.font='bold 11px system-ui'; x.textAlign='right'; x.fillStyle='#4fd18b'; x.fillText(t('maintenant')+' '+fTUp(NOW),X0+g.pxd-4,Yn-4); } }
  else { const Xn=PAD.l+(dn+0.5)*g.pxd; x.strokeStyle='#4fd18b'; x.lineWidth=1.5; x.beginPath(); x.moveTo(Xn,PAD.t); x.lineTo(Xn,PAD.t+g.ph); x.stroke(); }
}
function hitAt(ev){ const r=cv.getBoundingClientRect(); const mx=ev.clientX-r.left, my=ev.clientY-r.top; let best=null,bd=1e9;
  for(const h of hits){ if(mx>=h.x0&&mx<=h.x1&&my>=h.y0&&my<=h.y1){ const d=Math.abs((h.x0+h.x1)/2-mx)+Math.abs((h.y0+h.y1)/2-my); if(d<bd){bd=d;best=h.e;} } } return best; }
cv.addEventListener('mousemove',ev=>{ const e=hitAt(ev); if(e&&e.k==='MRK'){ const A=nightStartOf(e.ts); cv.style.cursor='pointer'; tip.innerHTML=`<b>${e.l}</b><br>${fDate(e.ts)}<br><span class="small">${t('Cliquer : animation de la nuit du {0} au {1}',fDate(A+3600000),fDate(A+DAY-3600000))}</span>`; tip.style.display='block'; tip.style.left=Math.min(ev.clientX+14,innerWidth-300)+'px'; tip.style.top=(ev.clientY+14)+'px'; return; } if(e&&e.k==='DRB'){ cv.style.cursor='pointer'; tip.innerHTML=drTip(e); tip.style.display='block'; tip.style.left=Math.min(ev.clientX+14,innerWidth-320)+'px'; tip.style.top=(ev.clientY+14)+'px'; return; } if(!e){ const A=nightAt(ev); if(A===null){ tip.style.display='none'; cv.style.cursor='default'; return; }
    cv.style.cursor='pointer'; tip.innerHTML=`<span class="small">${t('Cliquer : animation de la nuit du {0} au {1}',fDate(A+3600000),fDate(A+DAY-3600000))}</span>`; tip.style.display='block'; tip.style.left=Math.min(ev.clientX+14,innerWidth-300)+'px'; tip.style.top=(ev.clientY+14)+'px'; return; }
  cv.style.cursor='pointer'; tip.innerHTML=`<b>${titleHTML(e)}</b><br>${fDate(dT1(e))}, ${e.t1===e.t2?t('à {0}',fTU(dT1(e))):fRg(dT1(e),dT2(e),' → ')}<br>${isJ(e)&&jv(e).comb?'<span class="small">'+jeSteps(e)+'</span><br>':''}${e.df===undefined?'':t('Chute d’éclat')+' '+nf(e.df,0)+' % · '}<span class="tag ${e.v.c}">${e.v.t}</span>${(e.mutIn&&e.mutIn.length)?'<br>'+e.mutIn.map(m=>'+ '+title(m)+' '+fTU(dT1(m))).join('<br>'):''}<br><span class="small">${t('Cliquer pour le détail')}</span>`;
  tip.style.display='block'; tip.style.left=Math.min(ev.clientX+14,innerWidth-300)+'px'; tip.style.top=(ev.clientY+14)+'px'; });
cv.addEventListener('mouseleave',()=>tip.style.display='none');
function nightAt(ev){ if(!geom||geom.pxd<20) return null; /* seulement quand les nuits sont bien distinctes */ const r=cv.getBoundingClientRect(), mx=ev.clientX-r.left, my=ev.clientY-r.top;
  if(mx<PAD.l||my<PAD.t||my>PAD.t+geom.ph) return null; const di=Math.floor((mx-PAD.l)/geom.pxd+geom.xoff); if(di<0||di>=NDAYS) return null;
  const A=nightStartOf((di+day0Local)*DAY+DAY-tzOff(T0+di*DAY)*3600000); return (A<T0-DAY||A>T0+NDAYS*DAY)?null:A; }
cv.addEventListener('click',ev=>{ const e=hitAt(ev); if(e&&e.k==='MRK'){ drGo(nightStartOf(e.ts)); return; } if(e&&e.k==='DRB'){ drMenu(e,ev); return; } if(e){tip.style.display='none'; openDetail(e); return;} const A=nightAt(ev); if(A!==null){ tip.style.display='none'; tonGo(A); const p=document.getElementById(MARS?'mnPanel':'jnPanel'); if(p) p.scrollIntoView({behavior:'smooth',block:'start'}); } });
document.getElementById('zoom').onchange=ev=>{ const v=ev.target.value;
  if(v==='w1'&&!FOCUS){ setFocus(nextNightRange()); return; }
  if(v.startsWith('w')){ const n=+v.slice(1); let a=FOCUS?FOCUS.a:tonightStart(); if(a<T0||a>=T0+NDAYS*DAY) a=T0; a=Math.min(a,T0+(NDAYS-n)*DAY); setFocus({a,b:a+n*DAY,nd:n,today:false,zv:v}); }
  else if(FOCUS) setFocus(null); else { geom=null; drawChart(); scrollToday(); saveF(); } };
function shiftFocus(dir){ if(!FOCUS) return; const n=FOCUS.nd; let a=FOCUS.a+dir*n*DAY; a=Math.max(T0,Math.min(a,T0+(NDAYS-n)*DAY)); setFocus({a,b:a+n*DAY,nd:n,today:false,zv:FOCUS.zv||'custom'}); }
function scrollToday(){ if(!geom) return; const [dn]=xy(NOW); wrap.scrollLeft=Math.max(0,PAD.l+dn*geom.pxd-wrap.clientWidth*0.25); }
const todayBtn=document.getElementById('todayBtn'), dFrom=document.getElementById('dFrom'), dTo=document.getElementById('dTo'), seasonBtn=document.getElementById('seasonBtn');
dFrom.min=dTo.min='2026-05-09'; dFrom.max=dTo.max='2027-08-13'; const DRANGE0=[dFrom.min,dFrom.max];
function setFocus(r,quiet){
  FOCUS=r; todayBtn.classList.toggle('on',!!(r&&r.today)); document.getElementById('nextBtn').classList.toggle('on',!!(r&&r.next)); document.getElementById('weekBtn').classList.toggle('on',!!(r&&r.week)); seasonBtn.style.display=r?'':'none';
  const zs=document.getElementById('zoom'); zs.value = r ? (r.zv||'custom') : (String(zs.value).startsWith('w')||zs.value==='custom' ? '0' : zs.value);
  document.getElementById('zPrev').style.display=document.getElementById('zNext').style.display=r?'':'none';
  document.getElementById('cPrev').classList.toggle('on',!!r); document.getElementById('cNext').classList.toggle('on',!!r);
  if(r){ dFrom.value=isoLocal(r.a+3600000); dTo.value=isoLocal(r.b-3600000-12*3600000);
    document.getElementById('rangeInfo').textContent=(r.nd>1?t('{0} nuits affichées',r.nd):t('{0} nuit affichée',r.nd))+' — '+t('la liste suit la même période'); }
  else document.getElementById('rangeInfo').textContent='';
  geom=null; refresh(); if(!r) scrollToday(); else wrap.scrollLeft=0;
  if(r&&!quiet) document.getElementById('chartWrap').scrollIntoView({behavior:'smooth',block:'nearest'});
}
const nowSeas=f=>{ if(MARS){ if(CS.lab&&!(NOW>=CS.A&&NOW<CS.B)) calSeason(null,f); else f(); return; } if(SATURNE){ const cur=seasonOf('saturne',NOW); if(CS.lab!==cur&&!(CS.lab&&NOW>=CS.A&&NOW<CS.B)) calSeason(cur,f); else f(); return; } if(!MARS&&CS.lab&&!(NOW>=CS.A&&NOW<CS.B)) calSeason(null,f); else f(); };   /* « Cette nuit », « 3 nuits », « 7 nuits » : retour à la saison en cours */
document.addEventListener('pevTonight',()=>nowSeas(()=>{}));
todayBtn.onclick=()=>nowSeas(()=>setFocus(Object.assign(focusRange(3),{zv:'w3'})));
document.getElementById('weekBtn').onclick=()=>nowSeas(()=>setFocus(Object.assign(focusRange(7),{zv:'w7'})));
document.getElementById('nextBtn').onclick=()=>nowSeas(()=>setFocus(nextNightRange()));
document.getElementById('zPrev').onclick=()=>shiftFocus(-1); document.getElementById('zNext').onclick=()=>shiftFocus(1);
document.getElementById('cPrev').onclick=()=>shiftFocus(-1); document.getElementById('cNext').onclick=()=>shiftFocus(1);
seasonBtn.onclick=()=>setFocus(null);
{ document.getElementById('seasPrev').onclick=()=>seasStep(-1); document.getElementById('seasNext').onclick=()=>seasStep(1); setTimeout(seasUI,0); }
document.getElementById('rangeBtn').onclick=()=>{
  if(!dFrom.value){ dFrom.focus(); return; } let a=dateNoon(dFrom.value), b=dateNoon(dTo.value||dFrom.value)+DAY;
  if(b<=a){ const t=a; a=b-DAY; b=t+DAY; }
  a=Math.max(a,T0); b=Math.min(b,T0+NDAYS*DAY); const nd=Math.max(1,Math.round((b-a)/DAY));
  setFocus({a,b,nd,today:false});
};
(function(){ const a=nightStartOf(NOW); dFrom.value=isoLocal(a+3600000); dTo.value=isoLocal(a+6*DAY+3600000); })();
let rT; addEventListener('resize',()=>{clearTimeout(rT);rT=setTimeout(()=>{geom=null;drawChart();},150);});

function refresh(){ shown=computeShown(); renderTable(); drawChart(); saveF(); }

