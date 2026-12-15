t=open('template.html',encoding='utf-8').read()
def rep(a,b,cnt=1):
    global t; n=t.count(a); assert n==cnt,(n,a[:90]); t=t.replace(a,b)
# bouton 3 nuits
rep('''id="todayBtn" title="Zoom sur la nuit en cours et les deux suivantes">3 jours</button>''','''id="todayBtn" title="Zoom sur la nuit en cours et les deux suivantes">3 nuits</button>''')
# barre de lecture
rep('''      <button class="btn" id="playBtn">▶ Lecture</button>''','''      <button class="btn" id="playBtn">▶ Lecture</button>
      <select id="rangeSel" title="Plage de l’animation"><option value="evt">Phénomène</option><option value="h1">± 1 h</option><option value="h2">± 2 h</option><option value="seq">Séquence</option></select>
      <select id="speedSel" title="Vitesse de lecture"><option value="0.5">×½</option><option value="1">×1</option><option value="2">×2</option></select>''')
# drawClose : canevas paramétrable
rep('''function drawClose(e,m){
  const H=MHc?MHc.c1:Math.min(380,Math.max(260,cv1.clientWidth*0.62));
  const {x,w,h}=fitCanvas(cv1,H);''','''function drawClose(e,m,cv,Hc){
  cv=cv||cv1; const H=Hc||(MHc?MHc.c1:Math.min(380,Math.max(260,cv1.clientWidth*0.62)));
  const {x,w,h}=fitCanvas(cv,H);''')
# fenêtre
rep('''function winOf(e){ if(e.k==='DT')''','''function winOf(e){ if(WIDE&&e===cur) return WIDE; if(e.k==='DT')''')
rep('''function sliderTime(){ const e=cur, m=+sl.value; return isGlobe(e)? winOf(e)[0]+m*60000 : e.tm+m*60000; }''','''function sliderTime(){ const e=cur, m=+sl.value; return (isGlobe(e)||WIDE)? winOf(e)[0]+m*60000 : e.tm+m*60000; }
/* ---------- plage élargie : ±1 h, ±2 h, séquence de phénomènes enchaînés ---------- */
let RANGE='evt', SPEED=1, WIDE=null, WOBJS=[], WMUT=[], WJE=[], WEXT=2.6, WSATS=new Set(), TLG=null;
try{ const r=localStorage.getItem('phemuRange'); if(r&&/^(evt|h1|h2|seq)$/.test(r)) RANGE=r; const s=parseFloat(localStorage.getItem('phemuSpeed')); if(s>0) SPEED=s; }catch(_){}
function seqOf(e){ if(e._seq) return e._seq;
  const A0=nightStartOf(e.tm), B0=A0+DAY, G=45*60000;
  const pool=EV.filter(q=>(q.k==='OC'||q.k==='EC'||q.k==='TR'||q.k==='DT'||q.k==='JE')&&q.t2>A0&&q.t1<B0);
  let a=e.t1,b=e.t2,ch=true; const S=new Set([e]);
  while(ch){ ch=false; for(const q of pool){ if(S.has(q)) continue; if(q.t1<=b+G&&q.t2>=a-G){ S.add(q); a=Math.min(a,q.t1); b=Math.max(b,q.t2); ch=true; } } }
  e._seq={a:Math.max(a,A0),b:Math.min(b,B0),list:[...S].sort((p,q)=>p.t1-q.t1)}; return e._seq; }
function seqWorth(e){ const s=seqOf(e); return s.list.filter(q=>q.k!=='DT').length>=3; }
function wideWin(e){ if(RANGE==='h1') return [e.t1-3600000,e.t2+3600000]; if(RANGE==='h2') return [e.t1-7200000,e.t2+7200000];
  const s=seqOf(e); return [s.a-15*60000,s.b+15*60000]; }
function jeInt(r){ const D=r[1],R=r[2]; return [D??(R-6*3600000), R??(D+6*3600000)]; }
function prepWide(e){
  const [a,b]=WIDE; WOBJS=TRL.filter(o=>o.t1<b&&o.t2>a).map(o=>({k:o.sh?'S':'T',s:o.s,t1:o.t1,t2:o.t2}));
  WMUT=EV.filter(m=>(m.k==='OC'||m.k==='EC')&&m.t2>a&&m.t1<b); WJE=D.je.filter(r=>{ const [p,q]=jeInt(r); return q>a&&p<b; });
  WSATS=new Set(); for(const q of (RANGE==='seq'?seqOf(e).list:[e])) for(const s of sats(q)) WSATS.add(s);
  WOBJS.forEach(o=>WSATS.add(o.s)); WMUT.forEach(m=>{WSATS.add(m.a);WSATS.add(m.b);}); WJE.forEach(r=>WSATS.add(r[0]));
  let mx=1.6; for(let k=0;k<=24;k++){ const ML=moonsLow(a+(b-a)*k/24); for(const s of WSATS) mx=Math.max(mx,Math.abs(ML[s-1].x)); } WEXT=Math.min(28,Math.max(2.6,mx+0.8));
}
function activeMut(ts){ return WMUT.find(m=>m.t1-60000<=ts&&ts<=m.t2+60000); }
function nextMut(ts){ return WMUT.filter(m=>m.t1>ts).sort((p,q)=>p.t1-q.t1)[0]; }
function drawGlobeWide(e,ts){
  const H=MHc?MHc.c1:Math.min(380,Math.max(250,cv1.clientWidth*0.62));
  const {x,w,h}=fitCanvas(cv1,H); x.fillStyle='#03050c'; x.fillRect(0,0,w,h);
  const ML=moonsLow(ts), R=Math.min(w/2/WEXT, h/2/1.45), cx=w/2, cy=h/2, am=activeMut(ts);
  jupiter(x,cx,cy,R); drawGRS(x,cx,cy,R,ts);
  const onDisc=s=>TRL.some(q=>!q.sh&&q.s===s&&q.t1<=ts&&ts<=q.t2);
  ML.forEach((o,i)=>{ const s=i+1; if(Math.abs(o.x)>WEXT) return; if(o.z>0 && o.x*o.x+(o.y*FLAT)**2<1) return; if(onDisc(s)) return;
    let lit=1, st='';
    if(WJE.some(r=>{ const [p,q]=jeInt(r); return r[0]===s&&p<=ts&&ts<=q; })){ lit=0.12; st=' '+t('(dans l’ombre)'); }
    else if(am&&am.k==='EC'&&am.b===s){ const l=lossAt(am,(ts-am.tm)/60000); lit=Math.max(0.15,1-l); if(l>0.02) st=' '+t('(éclipsé)'); }
    const X=cx+o.x*R, Y=cy-o.y*R, r=Math.max(2.5,RKM[s]/RJ*R); satBody(x,X,Y,r,s,lit);
    if(lit<0.5){ x.strokeStyle='rgba(207,216,227,.6)'; x.setLineDash([2,2]); x.beginPath(); x.arc(X,Y,r+2,0,7); x.stroke(); x.setLineDash([]); }
    label(x,NAMES[s]+st,X,Y-r-6,WSATS.has(s)?SCOL[s]:'#c9d2ea',(WSATS.has(s)?'bold ':'')+'12px system-ui'); });
  const near=TRL.filter(o=>o.t1<=ts && ts<=o.t2);
  near.filter(o=>o.sh).forEach(o=>{ const [px,py]=trPos(o,ts); const r=Math.max(2,RKM[o.s]/RJ*R*1.15); x.fillStyle='rgba(0,0,0,.93)'; x.beginPath(); x.arc(cx+px*R,cy-py*R,r,0,7); x.fill(); });
  near.filter(o=>!o.sh).sort((p,q)=>p.s-q.s).forEach(o=>{ const [px,py]=trPos(o,ts); const X=cx+px*R, Y=cy-py*R, r=Math.max(2.5,RKM[o.s]/RJ*R);
    satBody(x,X,Y,r,o.s); x.strokeStyle='rgba(0,0,0,.5)'; x.beginPath(); x.arc(X,Y,r,0,7); x.stroke(); label(x,NAMES[o.s],X,Y-r-6,SCOL[o.s],'bold 12px system-ui'); });
  near.filter(o=>o.sh).forEach((o,i)=>{ const [px,py]=trPos(o,ts); label(x,t('ombre {0}',NAMES_DE[o.s]),cx+px*R,cy-py*R+(i%2?-10:18),'#ffe9c9','11.5px system-ui'); });
  x.fillStyle='#9aa7c7'; x.font='11px system-ui'; x.textAlign='right'; x.fillText(t('N ↑   O →'),w-10,16);
}''')
# openDetail : bascule de mode
rep('''function openDetail(e){
  cur=e; stopPlay(); dl.style.display='block'; document.body.style.overflow='hidden'; dl.scrollTop=0;''','''function openDetail(e,rangeOverride){
  cur=e; stopPlay(); dl.style.display='block'; document.body.style.overflow='hidden'; dl.scrollTop=0;
  if(rangeOverride){ RANGE=rangeOverride; try{ localStorage.setItem('phemuRange',RANGE); }catch(_){} }
  document.getElementById('rangeSel').value=RANGE; document.getElementById('speedSel').value=String(SPEED);
  WIDE=RANGE==='evt'?null:wideWin(e); if(WIDE) prepWide(e);''')
rep('''  if(isGlobe(e)){ const [a,b]=winOf(e); e.mut=EV.filter(''','''  if(WIDE&&RANGE==='seq'){ const s=seqOf(e); facts.push(fact(t('Séquence de la nuit ({0} → {1})',fTime(s.a),fTime(s.b)),s.list.map(q=>`<a href="#" data-open="${q.id}">${title(q)}</a> <span class="small">${q.t1===q.t2?fTime(q.t1):fTime(q.t1)+'–'+fTime(q.t2)}</span>`).join('<br>'))); }
  if(isGlobe(e)){ const [a,b]=winOf(e); e.mut=EV.filter(''')
rep('''  document.getElementById('grsRow').style.display = isGlobe(e)?'flex':'none';
  if(isGlobe(e)) syncGRSInputs();
  if(isGlobe(e)){
    const [wa,wb]=winOf(e); sl.min=0; sl.max=Math.round((wb-wa)/60000); sl.step='any';
    sl.value=Math.max(0,Math.round((e.t1-wa)/60000)); // l'animation démarre au début du phénomène''','''  document.getElementById('grsRow').style.display = (isGlobe(e)||WIDE)?'flex':'none';
  if(isGlobe(e)||WIDE) syncGRSInputs();
  if(WIDE){
    const [wa,wb]=WIDE; sl.min=0; sl.max=Math.round((wb-wa)/60000); sl.step='any';
    sl.value=Math.max(0,Math.round((e.t1-5*60000-wa)/60000)); // départ 5 min avant le début du phénomène
    document.getElementById('v1t').textContent=t('Système de Jupiter (satellites, ombres, taches)');
    document.getElementById('v2t').textContent=t('Chronologie de la plage (cliquez pour vous y placer)');
    document.getElementById('dNote').innerHTML=t('Plage élargie : le globe montre tous les satellites, leurs ombres et les taches affichées ; le gros plan bascule sur le phénomène mutuel en cours dès que le curseur y entre. Satellites hors du disque placés par la méthode simplifiée (≈ 0,1 rayon de Jupiter) ; heures des transits de l’IMCCE.');
  } else if(isGlobe(e)){
    const [wa,wb]=winOf(e); sl.min=0; sl.max=Math.round((wb-wa)/60000); sl.step='any';
    sl.value=Math.max(0,Math.round((e.t1-5*60000-wa)/60000)); // départ 5 min avant le début du phénomène''')
rep('''    sl.min=-e.half; sl.max=e.half; sl.step='any'; sl.value=Math.max(-e.half,Math.min(e.half,(e.t1-e.tm)/60000)); // début du phénomène''','''    sl.min=-e.half; sl.max=e.half; sl.step='any'; sl.value=Math.max(-e.half,Math.min(e.half,(e.t1-5*60000-e.tm)/60000)); // 5 min avant le début''')
# drawDetail
rep('''  const rel = isGlobe(e) ? (ts-e.tm)/60000 : m;''','''  const G=isGlobe(e)||!!WIDE, rel = G ? (ts-e.tm)/60000 : m, am=WIDE?activeMut(ts):null;''')
rep('''    + (!isGlobe(e)?` · perte ${nf(lossAt(e,m)*100,0)} %`:'')''','''    + (!G?` · ${t('perte {0} %',nf(lossAt(e,m)*100,0))}`:am?` · ${escH(title(am))} : ${t('perte {0} %',nf(lossAt(am,(ts-am.tm)/60000)*100,0))}`:'')''')
rep('''  drawAlt(e,ts);
  if(isGlobe(e)){''','''  drawAlt(e,ts);
  if(G){''')
rep('''    if(e.k==='DT'){ drawGlobe(e,ts); drawSystem(cv3, frameScene(e,ts), sats(e), MHc?MHc.c3:170); } else { drawGlobePlain(e,ts); drawSystem(cv3, sceneLow(ts), sats(e), MHc?MHc.c3:170); }''','''    if(WIDE){ drawGlobeWide(e,ts); const mm=am||nextMut(ts);
      if(mm){ const v3=document.getElementById('v3t'); v3.textContent=(am?'':t('Prochain phénomène mutuel :')+' '+fTime(mm.t1)+' — ')+(mm.k==='OC'?t('Gros plan : {0} passe devant {1}',NAMES[mm.a],NAMES[mm.b]):t('Gros plan : l’ombre {0} sur {1}',NAMES_DE[mm.a],NAMES[mm.b]));
        drawClose(mm,Math.max(-mm.half,Math.min(mm.half,(ts-mm.tm)/60000)),cv3,MHc?MHc.c3:200); }
      else { document.getElementById('v3t').textContent=t('Configuration générale'); drawSystem(cv3, sceneLow(ts), WSATS, MHc?MHc.c3:170); } }
    else if(e.k==='DT'){ drawGlobe(e,ts); drawSystem(cv3, frameScene(e,ts), sats(e), MHc?MHc.c3:170); } else { drawGlobePlain(e,ts); drawSystem(cv3, sceneLow(ts), sats(e), MHc?MHc.c3:170); }''')
# frise
rep('''function drawTimeline(e,ts){
  if(e.k==='JE'&&!e.objs){''','''function drawTimeline(e,ts){
  if(WIDE) return drawTimelineW(e,ts);
  if(e.k==='JE'&&!e.objs){''')
rep('''function moonsLow(ts){''','''function drawTimelineW(e,ts){
  const objs=WOBJS, mut=WMUT, nR=Math.max(1,objs.length+mut.length);
  const {x,w,h}=fitCanvas(cv2,MHc?MHc.c2:Math.max(120,48+nR*22));
  const rh=MHc?Math.max(10,Math.min(22,(h-32)/nR)):22, bh=Math.min(13,rh-2), y0=MHc?5:12, fs=rh<16?10:11.5;
  x.fillStyle='#03050c'; x.fillRect(0,0,w,h);
  const [a,b]=WIDE, pl=MHc?Math.min(140,w*0.34):150, pr=12, X=q=>pl+(q-a)/(b-a)*(w-pl-pr); TLG={a,b,pl,pr,w};
  x.fillStyle='rgba(197,140,255,.10)'; x.fillRect(X(Math.max(a,e.t1)),2,Math.max(2,X(Math.min(b,e.t2))-X(Math.max(a,e.t1))),h-24);
  const marks=[]; const addTr=(trf,col,lab)=>{ for(let q=a-0.5*DAY;q<=b+0.5*DAY;q+=0.4*DAY){ const tr=trf(q); if(tr>=a&&tr<=b&&!marks.some(m=>m.lab===lab&&Math.abs(m.tr-tr)<3600000)) marks.push({tr,col,lab}); } };
  if(GRS.show) addTr(grsTransit,'#e07a5f',t('GTR'));
  for(const f of ['BA','OBJ']){ const S=SPOTS[f]; if(S&&S.show) addTr(q=>spotTransit(f,q),f==='BA'?'#e8c39e':'#5ad1ff',f==='BA'?'BA':(S.name||t('Objet'))); }
  for(const m of marks){ x.strokeStyle=m.col; x.setLineDash([4,3]); x.beginPath(); x.moveTo(X(m.tr),2); x.lineTo(X(m.tr),h-22); x.stroke(); x.setLineDash([]);
    x.fillStyle=m.col; x.font='bold 10.5px system-ui'; x.textAlign='center'; x.fillText(m.lab,X(m.tr),h-24); }
  for(const r of WJE){ for(const [tt,sym] of [[r[1],'▼'],[r[2],'▲']]){ if(!tt||tt<a||tt>b) continue; x.strokeStyle='#cfd8e3'; x.setLineDash([2,3]); x.beginPath(); x.moveTo(X(tt),2); x.lineTo(X(tt),h-22); x.stroke(); x.setLineDash([]);
    x.fillStyle='#d7e0ee'; x.font='bold 10.5px system-ui'; x.textAlign='center'; x.fillText(sym+' '+NAMES[r[0]],X(tt),12); } }
  objs.forEach((o,i)=>{ const y=y0+i*rh; x.fillStyle=o.k==='S'?'#2b2b2b':SCOL[o.s]; x.strokeStyle=SCOL[o.s];
    const xa=X(Math.max(a,o.t1)), xb=X(Math.min(b,o.t2)); x.fillRect(xa,y,Math.max(2,xb-xa),bh); x.strokeRect(xa,y,Math.max(2,xb-xa),bh);
    x.fillStyle='#dfe6f7'; x.font=fs+'px system-ui'; x.textAlign='left'; x.fillText(dtObjTxt(o),6,y+bh-2); });
  mut.forEach((m,k)=>{ const y=y0+(objs.length+k)*rh, c=m.k==='OC'?'#5aa9ff':'#ffa24a'; const xa=X(Math.max(a,m.t1)), xb=X(Math.min(b,m.t2));
    x.fillStyle=c; x.fillRect(xa,y,Math.max(3,xb-xa),bh); x.font='bold '+fs+'px system-ui'; x.textAlign='left'; x.fillText((m.k==='OC'?t('Occ.'):t('Écl.'))+' '+NAMES[m.a]+' → '+NAMES[m.b],6,y+bh-2); });
  x.fillStyle='#9aa7c7'; x.font='11px system-ui'; x.textAlign='center';
  const span=(b-a)/60000, stepM=span>600?120:span>200?60:30;
  for(let q=Math.ceil(a/(stepM*60000))*stepM*60000;q<=b;q+=stepM*60000) x.fillText(fTime(q),X(q),h-6);
  x.strokeStyle='#ffd27a'; x.lineWidth=1.5; x.beginPath(); x.moveTo(X(ts),2); x.lineTo(X(ts),h-20); x.stroke(); x.lineWidth=1;
}
function moonsLow(ts){''')
# lecture : vitesse
rep('''  const span=(+sl.max-(+sl.min)); const speed=span/12; // 12 s pour tout parcourir''','''  const span=(+sl.max-(+sl.min)); const dur=Math.max(12,Math.min(40,span/16))/SPEED; const speed=span/dur; // 12 s pour un phénomène, jusqu'à ~40 s pour une longue plage''')
# contrôles
rep('''const playBtn=document.getElementById('playBtn');''','''const playBtn=document.getElementById('playBtn');
document.getElementById('rangeSel').onchange=ev=>{ if(cur) openDetail(cur,ev.target.value); };
document.getElementById('speedSel').onchange=ev=>{ SPEED=parseFloat(ev.target.value)||1; try{ localStorage.setItem('phemuSpeed',String(SPEED)); }catch(_){} };
cv2.addEventListener('click',ev=>{ if(!cur||!(WIDE||isGlobe(cur))) return; const r=cv2.getBoundingClientRect(); const g=WIDE?TLG:null;
  const [a,b]=winOf(cur), pl=g?g.pl:(MHc?Math.min(150,r.width*0.36):150), pr=12; const u=(ev.clientX-r.left-pl)/(r.width-pl-pr); if(u<0||u>1) return;
  stopPlay(); sl.value=Math.max(+sl.min,Math.min(+sl.max,u*(b-a)/60000)); drawDetail(); });''')
# méthodes (FR)
rep('''        <li data-h="m14"><b>Schémas</b>''','''        <li data-h="m20"><b>Animations et plage</b> : chaque animation démarre 5 minutes avant le début du phénomène. Le menu de la barre de lecture élargit la plage : « ± 1 h » ou « ± 2 h » autour du phénomène, ou « Séquence », qui regroupe automatiquement tous les phénomènes de la nuit qui s’enchaînent avec celui-ci (phénomènes mutuels, transits et ombres, éclipses par Jupiter, doubles transits) tant qu’il n’y a pas plus de 45 minutes sans rien entre eux. En plage élargie, le globe montre tous les satellites, leurs ombres, la GTR, l’ovale BA et l’objet personnalisé s’ils sont affichés ; le gros plan bascule sur le phénomène mutuel en cours dès que le curseur y entre ; la chronologie liste tout ce qui se passe (cliquez dessus pour vous y placer) ; la vitesse de lecture (×½, ×1, ×2) et la plage choisie sont mémorisées. Dans la liste, la mention « ▶ séquence de la nuit » ouvre directement l’animation complète. Les satellites hors du disque y sont placés par une méthode simplifiée (≈ 0,1 rayon de Jupiter), les phénomènes mutuels gardent leur calcul précis dans le gros plan.</li>
        <li data-h="m14"><b>Schémas</b>''')
open('template.html','w',encoding='utf-8').write(t); print('ok')
