/* ---------- lien de partage : ouvre la page sur une nuit et une heure précises (?planet=…&t=AAAA-MM-JJTHH:MMZ) ---------- */
/* champ de date saisi au clavier : on applique après une courte pause, sur Entrée ou en quittant le champ, et la page ne réécrit pas le champ pendant la saisie */
function pevDateField(el,apply){ let tm=0; const go=()=>{ clearTimeout(tm); tm=0; const v=el.value; if(!v) return; const [y,m,d]=v.split('-').map(Number); if(!(y>=1000)) return; apply(y,m,d); };
  el.addEventListener('change',()=>{ clearTimeout(tm); tm=setTimeout(go,document.activeElement===el?1200:0); });
  el.addEventListener('keydown',ev=>{ if(ev.key==='Enter') go(); }); el.addEventListener('blur',()=>{ if(tm) go(); }); }
function pevDateSet(el,v){ if(document.activeElement!==el&&el.value!==v) el.value=v; }
const PEV_SW=(()=>{ try{ return sessionStorage.getItem('pevSw')==='1'; }catch(_){ return false; } })();   // arrivée par le sélecteur de planète : pas de défilement automatique
const PEV_T=(()=>{ try{ const v=new URLSearchParams(location.search).get('t'); if(!v) return null; const q=Date.parse(/^\d{4}-\d{2}-\d{2}$/.test(v)?v+'T20:00Z':v); /* date seule : soirée de cette date */ return isFinite(q)?q:null; }catch(_){ return null; } })();
function pevShareUrl(planet,ts,extra){ const u=new URL(location.href); u.hash=''; const q=new URLSearchParams(); q.set('planet',planet==='saturne'?'saturn':planet); if(LANG!=='fr') q.set('lang',LANG);
  { const r=Math.round(ts/1000)*1000, iso=new Date(r).toISOString(); q.set('t',(r%60000?iso.slice(0,19):iso.slice(0,16))+'Z'); }   /* à la seconde si l’heure a été choisie à la seconde */ for(const [k,v] of Object.entries(extra||{})) q.set(k,v); u.search=q.toString().replace(/%3A/g,':'); return u.toString(); }
// l'adresse suit la nuit et l'heure affichées (sans nouvelle entrée dans l'historique) ; « Cette nuit » la remet sans date
function pevSetUrl(planet,ts){ try{ history.replaceState(history.state,'',ts==null?(()=>{ const u=new URL(location.href); u.searchParams.delete('t'); return u.toString().replace(/%3A/g,':'); })():pevShareUrl(planet,ts)); }catch(_){} }
// date de la soirée (date locale du site au début de la nuit) : longue sur ordinateur, courte et sans ambiguïté sur smartphone
function pevEveDate(A){ const q=A+3600000, d=new Date(q+tzOff(q)*3600000), loc=LANG==='pt'?'pt-BR':LANG==='en'?'en-GB':LANG, mob=document.body.classList.contains('mobile');
  const o=!mob?{day:'numeric',month:'long',year:'numeric'}:LANG==='en'?{day:'numeric',month:'short',year:'2-digit'}:(LANG==='ja'||LANG==='zh')?{year:'numeric',month:'numeric',day:'numeric'}:{day:'2-digit',month:'2-digit',year:'2-digit'};
  return new Intl.DateTimeFormat(loc,Object.assign({timeZone:'UTC'},o)).format(d); }
async function pevCopy(url,btn){ let ok=false; try{ await navigator.clipboard.writeText(url); ok=true; }catch(_){}
  if(!ok){ try{ const ta=document.createElement('textarea'); ta.value=url; ta.style.position='fixed'; ta.style.opacity='0'; document.body.appendChild(ta); ta.select(); ok=document.execCommand('copy'); ta.remove(); }catch(_){} }
  if(btn){ const old=btn.innerHTML; btn.innerHTML=ok?'✓ '+t('Lien copié'):t('Copie impossible'); btn.title=url; setTimeout(()=>{ btn.innerHTML=old; },2200); } return ok; }
/* ---------- « Jupiter cette nuit » : globe en gros plan orienté comme dans le ciel, configuration générale et événements de la nuit ---------- */
const JN={A:null,w:null,play:null,ori:'sky',rows:[],geo:null,range:pevRgGet(PLANET==='saturne'?'saturne':'jupiter')};
// angle de position du pôle nord de Jupiter (compté du nord vers l'est), pôle IAU : α0 = 268,057°, δ0 = 64,495°
// satellite dans l'ombre de Jupiter (table IMCCE des éclipses, durée réelle via jeInt)
function jnEcl(s,ts){ return D.je.some(r=>r[0]===s&&Math.abs((r[1]??r[2])-ts)<6*3600000&&(()=>{ const [p,q]=jeInt(r); return p<=ts&&ts<=q; })()); }
function jnPA(ts){ const T=(ts/86400000+2440587.5-2451545)/36525, a0=(268.056595-0.006499*T)*RD, d0=(64.495303+0.002413*T)*RD, a=ephI(EPH.jra,ts,1)*RD, d=ephI(EPH.jdec,ts)*RD;
  return Math.atan2(Math.cos(d0)*Math.sin(a0-a),Math.sin(d0)*Math.cos(d)-Math.cos(d0)*Math.sin(d)*Math.cos(a0-a))/RD; }
const jnIso=A=>{ const q=A+3600000, d=new Date(q+tzOff(q)*3600000); return d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0')+'-'+String(d.getUTCDate()).padStart(2,'0'); };
/* largeur des graphiques : la nuit entière (24 h) ou la fenêtre « Jupiter observable » ± 30 min */
function jnSpan(){ return JN.range==='24'||!JN.ev?[JN.A,JN.A+DAY]:JN.ev; }   /* même abscisse que « Événements de la nuit » */
function jnTs(){ return JN.w[0]+(JN.w[1]-JN.w[0])*(+document.getElementById('jnSl').value)/1000; }
function jnSet(A,keepNow){ A=pevClamp('jupiter',A,'jn'); jnGen(A); JN.A=A; tonNight(JN.pl||'jupiter',A); const ow=obsWin({tm:A+DAY/2}); JN.ow=ow; JN.w=JN.range==='24'?[A,A+DAY]:(ow?[ow[0],ow[1]]:[A+6*3600000,A+18*3600000]);
  pevDateSet(document.getElementById('jnDate'),jnIso(A)); jnHead(); const now=Date.now(), sl=document.getElementById('jnSl');
  if(!keepNow) sl.value=(now>=JN.w[0]&&now<=JN.w[1])?Math.round((now-JN.w[0])/(JN.w[1]-JN.w[0])*1000):0;
  const d1=A+3600000, d2=A+DAY-3600000;
  document.getElementById('jnTitle').textContent='— '+t('nuit du {0} au {1}',fDay(d1),fDay(d2))+' · '+(ow?t('Jupiter observable de {0} à {1}',fTime(ow[0]),fTime(ow[1]))+uRp(ow[0],ow[1]):t('Jupiter n’est pas observable cette nuit-là depuis ce site.'));
  // événements de la nuit : tous les types, même non cochés
  const a=JN.w[0]-90*60000, b=JN.w[1]+60*60000, iv=q=>isJ(q)?jnJEInt(q):[q.t1,q.t2], tk=q=>q.k==='GTR'?q.tm:iv(q)[0];
  JN.rows=jnEVs(A).filter(q=>!(q.k==='JO'&&q._je)&&!q._part&&(q.k==='GTR'||(q.t2>=a-12*3600000&&q.t1<=b+12*3600000))).filter(q=>q.k==='GTR'?(q.tm>=a&&q.tm<=b):(iv(q)[1]>=a&&iv(q)[0]<=b&&q.k!=='NIGHT')).sort((p,q)=>tk(p)-tk(q)); JN.ev=[a,b]; }
function jnStatus(ts){ const ML=moonsLow(ts), fr=[], sh=[], hid=[];
  for(let s=1;s<=4;s++){ const o=ML[s-1];
    if(TRL.some(q=>!q.sh&&q.s===s&&q.t1<=ts&&ts<=q.t2)) fr.push(NAMES[s]);
    if(TRL.some(q=>q.sh&&q.s===s&&q.t1<=ts&&ts<=q.t2)) sh.push(t('ombre {0}',NAMES_DE[s]));
    if(o.z>0&&o.x*o.x+(o.y*FLAT)**2<1) hid.push(NAMES[s]+' ('+t('derrière Jupiter')+')');
    else if(jnEcl(s,ts)) hid.push(NAMES[s]+' ('+t('dans l’ombre de Jupiter')+')'); }
  return {fr,sh,hid}; }
// dessin avec rotation : les étiquettes restent horizontales
function jnRot(x,cx,cy,rot,draw){ const L=[], lab0=label; label=(c,tx,X,Y,col,f)=>L.push([tx,X,Y,col,f]);
  try{ x.save(); x.translate(cx,cy); x.rotate(rot); draw(); } finally{ x.restore(); label=lab0; }
  const cr=Math.cos(rot), sr=Math.sin(rot); for(const [tx,X,Y,col,f] of L) label(x,tx,cx+X*cr-Y*sr,cy+X*sr+Y*cr,col,f); }
// satellite : dans l'ombre de Jupiter, seul un cercle pointillé marque sa place
function jnSat(x,X,Y,r,s,lit,txt,col){ if(lit>0) satBody(x,X,Y,r,s,lit); else { x.fillStyle='rgba(40,45,60,.55)'; x.beginPath(); x.arc(X,Y,r,0,7); x.fill(); } if(lit<0.5){ x.strokeStyle='rgba(207,216,227,.6)'; x.lineWidth=1/ZS; x.setLineDash([2/ZS,2/ZS]); x.beginPath(); x.arc(X,Y,r+2/ZS,0,7); x.stroke(); x.setLineDash([]); x.lineWidth=1; } label(x,txt,X,Y-r-6/ZS,lit<0.5?'#8f9bb8':col,'12px system-ui'); }
function jnGlobe(ts,H){ DRAW_TS=ts; const cv=document.getElementById('jnCv'), {x,w,h}=fitCanvas(cv,H); x.fillStyle='#03050c'; x.fillRect(0,0,w,h);
  const EXT=1.32, R=Math.min(Math.min(w/2,cv._fsH?1e9:239)/EXT,h/2-6) /* cadre réduit : Jupiter garde sa taille tant qu’il tient */, ML=moonsLow(ts), am=activeMut(ts), rot=JN.ori==='sky'?-jnPA(ts)*RD:0;
  zmUse(cv); ZM.rot=rot; { const jt=jTarget({k:'NIGHT'},ts), cr=Math.cos(rot), sr=Math.sin(rot); zmApply(x,w,h,w/2,h/2,R,jt?[jt[0]*cr+jt[1]*sr,jt[1]*cr-jt[0]*sr,jt[2]]:null,8,FLAT,(w/2)/(R*27.5)); }
  jnRot(x,w/2,h/2,rot,()=>{ const cx=0, cy=0;
    const onDisc=s=>TRL.some(q=>!q.sh&&q.s===s&&q.t1<=ts&&ts<=q.t2);
    // satellites derrière le globe (partiellement visibles au bord)
    zOrd(ML).forEach(([o,i])=>{ const s=i+1; if(o.z<=0||onDisc(s)) return; { const P=satXY(s,ts,o); o={...o,x:P[0],y:P[1]}; } if(ZS===1&&!(ZM.u||ZM.v)&&Math.abs(o.x)>EXT*1.5) return; if(Math.hypot(o.x,o.y*FLAT)<1-RKM[s]/RJ*1.1) return;   /* caché seulement s’il est entièrement derrière : le globe, dessiné ensuite, masque la partie cachée */
      const ecl=jnEcl(s,ts), X=cx+o.x*R, Y=cy-o.y*R, r=Math.max(2.5/ZS,RKM[s]/RJ*R); jnSat(x,X,Y,r,s,satLight(s,ts),NAMES[s]+(ecl?' '+t('(dans l’ombre)'):''),'#c9d2ea'); });
    jupiter(x,cx,cy,R); drawGRS(x,cx,cy,R,ts);
    const near=TRL.filter(o=>o.t1<=ts&&ts<=o.t2);
    drawShadows(x,cx,cy,R,ts);
    zOrd(ML).forEach(([o,i])=>{ const s=i+1; if(o.z>0||onDisc(s)) return; const P=satXY(s,ts,o), X=cx+P[0]*R, Y=cy-P[1]*R; if(ZS===1&&!(ZM.u||ZM.v)&&Math.abs(P[0])>EXT*1.5) return;
      let lit=1, st=''; if(jnEcl(s,ts)){ lit=0.12; st=' '+t('(dans l’ombre)'); }
      else if(am&&am.k==='EC'&&am.b===s){ const l=lossAt(am,(ts-am.tm)/60000); if(l>0.02) st=' '+t('(éclipsé)'); }
      lit=satLight(s,ts); if(st===' '+t('(dans l’ombre)')&&lit>0.02) st='';
      const r=Math.max(2.5/ZS,RKM[s]/RJ*R); jnSat(x,X,Y,r,s,lit<0.02?0:lit,NAMES[s]+st,'#c9d2ea'); });
    near.filter(o=>!o.sh).sort((p,q)=>ML[q.s-1].z-ML[p.s-1].z).forEach(o=>{ const [px,py]=satXY(o.s,ts,ML[o.s-1]); const X=cx+px*R, Y=cy-py*R, r=Math.max(2.5/ZS,RKM[o.s]/RJ*R);
      satBody(x,X,Y,r,o.s); label(x,NAMES[o.s],X,Y-r-6/ZS,SCOL[o.s],'bold 12px system-ui'); });
    near.filter(o=>o.sh).forEach((o,i)=>{ const [px,py]=trPos(o,ts); label(x,t('ombre {0}',NAMES_DE[o.s]),cx+px*R,cy-py*R+(i%2?-10:18)/ZS,'#ffe9c9','11.5px system-ui'); }); });
  zmEnd(x,w,h); zbarUpd();
  x.fillStyle='#9aa7c7'; x.font='11px system-ui'; x.textAlign='right'; x.fillText(JN.ori==='sky'?t('N ↑   E ←'):t('N ↑   O →'),w-10,16); cmTag(x,w,h,ts); }
function jnCfg(ts,H){ DRAW_TS=ts; const cv=document.getElementById('jnCfg'), {x,w,h}=fitCanvas(cv,H); x.fillStyle='#03050c'; x.fillRect(0,0,w,h);
  // vue d'ensemble toujours avec l'équateur de Jupiter à l'horizontale (plus compacte et plus lisible)
  // échelle automatique : le satellite le plus éloigné tient en largeur ; en hauteur, on garde juste la place des étiquettes (≈ 16 px) au-delà
  // du disque ou du satellite le plus haut / le plus bas : Jupiter est ainsi aussi grand que possible dans la bande basse (74 px)
  const S=sceneLow(ts), maxX=Math.max(...S.map(o=>Math.abs(o.x)))+1.5, maxY=Math.max(1,...S.map(o=>Math.abs(o.y)+0.25)),
    R=Math.min((w/2-12)/maxX,(h/2-16)/maxY,h/2/1.25), cx=w/2, cy=h/2;
  jupiter(x,cx,cy,R); drawGRS(x,cx,cy,R,ts);
  S.forEach(o=>{ if(o.sh){ x.fillStyle='#000'; x.beginPath(); x.arc(cx+o.sh[0]*R,cy-o.sh[1]*R,Math.max(1.5,R*0.05),0,7); x.fill(); } });
  const LB=[];
  zOrd(S).forEach(([o,i])=>{ const s=i+1; if(o.h) return; if(o.z>0&&o.x*o.x+(o.y*FLAT)**2<1) return; const X=cx+o.x*R, Y=cy-o.y*R, r=Math.max(4,RKM[s]/RJ*R*1.6);
    const ecl=jnEcl(s,ts);
    if(ecl){ x.strokeStyle='rgba(207,216,227,.6)'; x.setLineDash([2,2]); x.beginPath(); x.arc(X,Y,r+1,0,7); x.stroke(); x.setLineDash([]); } else satBody(x,X,Y,r,s,o.e?0.2:1);
    if(R<30&&Math.hypot(o.x,o.y)<1.8) return; const tx=NAMES[s]+(ecl?' '+t('(dans l’ombre)'):''); x.font='11.5px system-ui'; const tw=x.measureText(tx).width;
    const up=LB.some(q=>!q.up&&Math.abs(q.X-X)<(q.w+tw)/2+6); LB.push({X,w:tw,up}); label(x,tx,X,Y+(up?-r-6:r+14),ecl?'#8f9bb8':SCOL[s],'11.5px system-ui'); });
  x.fillStyle='#9aa7c7'; x.font='11px system-ui'; x.textAlign='right'; x.fillText(t('N ↑   O →'),w-8,14); }
function jnEvName(q){ if(q.k==='GTR') return q.f==='BA'?t('Passage de l’ovale BA'):isObj(q.f)?title(q):t('Passage de la GTR'); if(q.k==='JE') return jeName(q); if(q.k==='JO') return jvName(q); return title(q); }
// éclipse par Jupiter : durée réelle dans l'ombre (de la disparition jusqu'à la réapparition, ou jusqu'au passage derrière le globe)
function jnJEInt(q){ if(q.k==='JO') return [q.tI-q.dO*30000,q.tE-q.dO*30000]; const r=jeFC(q); return [r.a,r.b]; }   /* premier contact (convention IMCCE) */   /* éclipse et passage derrière le disque réunis : tout le temps où le satellite est invisible */
function jnEvCol(q){ return q.k==='OC'?'#5aa9ff':q.k==='EC'?'#ffa24a':q.k==='DT'?'#c58cff':q.k==='JE'?'#cfd8e3':q.k==='JO'?'#8fa3c7':q.k==='TR'?(q.sh?'#2a9d92':'#4fd1c5'):q.f==='BA'?'#e8c39e':isObj(q.f)?objCol(q.f):'#e07a5f'; }
/* même phénomène vu de la liste ou du calendrier (objet distinct pour la nuit) : même type, même(s) satellite(s), même début à une minute près */
function jnSameEv(q,e){ return q===e||(q.k===e.k&&(q.s||0)===(e.s||0)&&(q.f||'')===(e.f||'')&&(q.k!=='DT'||(q.cat||'')===(e.cat||''))&&Math.abs(q.t1-e.t1)<90000); }
/* clic sur un phénomène (calendrier, liste, événements de la nuit) : la nuit choisie à l’heure voulue dans « … cette nuit », animation en pause ;
   instant : premier contact (transit, ombre, éclipse ou occultation par la planète), début de la phase commune (transits multiples), méridien central (taches, objets) */
function evGoTime(e){ if(e.k==='GTR') return e.tm; if(e.k==='DT') return e.t1; if(isJ(e)){ try{ return jnJEInt(e)[0]; }catch(_){ return e.t1; } } return e.f1??e.t1; }
function jnGoEv(e){ if(!JN.ctl) return false; const ts=evGoTime(e), A=nightStartOf(ts); try{ jnStopPlay(); }catch(_){}
  { const S=ZMS.jnCv; if(S&&S.lk&&A!==JN.A){ S.lk=0; S.lkd=null; zmFbUpd(S); } }
  JN.hl=e; if(A!==JN.A) JN.ctl.go(A); if(ts<JN.w[0]||ts>JN.w[1]) JN.ctl.range('24');
  const sl=document.getElementById('jnSl'); sl.value=Math.max(0,Math.min(1000,(ts-JN.w[0])/(JN.w[1]-JN.w[0])*1000)); jnDraw(); JN.ctl.url();
  const P=document.getElementById('jnPanel'), r=P&&P.getBoundingClientRect(); if(!P||!P.offsetParent||r.bottom<90||r.top>innerHeight*0.6) try{ pevView('soir'); }catch(_){}
  return true; }
function jnEvDraw(ts){ const cv=document.getElementById('jnEv'), rows=JN.rows, mob=document.body.classList.contains('mobile'), rh=mob?20:22;
  const {x,w,h}=fitCanvas(cv,Math.max(mob?56:70,(mob?28:34)+rows.length*rh)); x.fillStyle='#03050c'; x.fillRect(0,0,w,h); x.font='12.5px system-ui';
  const [a,b]=JN.ev, pl=Math.min(mob?w*0.42:w*0.3,Math.max(90,...rows.map(q=>x.measureText(jnEvName(q)).width))+16), pr=12, X=q=>pl+(Math.max(a,Math.min(b,q))-a)/(b-a)*(w-pl-pr);
  JN.geo={pl,rh,y0:10,a,b,w};
  if(JN.ow){ x.fillStyle='#0f1a36'; x.fillRect(X(JN.ow[0]),4,X(JN.ow[1])-X(JN.ow[0]),h-26); }
  x.textAlign='center'; x.font='11px system-ui';
  for(let q=Math.ceil(a/3600000)*3600000;q<=b;q+=3600000){ const xx=X(q); x.strokeStyle='#1c2747'; x.beginPath(); x.moveTo(xx,4); x.lineTo(xx,h-24); x.stroke(); if(!mob||((q/3600000)%2===0)){ x.fillStyle='#9aa7c7'; x.fillText(fTime(q),xx,h-8); } }
  if(!rows.length){ x.fillStyle='#9aa7c7'; x.textAlign='left'; x.font='12.5px system-ui'; x.fillText(t('aucun phénomène majeur'),12,24); }
  const fit=(tx,mw)=>{ if(x.measureText(tx).width<=mw) return tx; while(tx.length>3&&x.measureText(tx+'…').width>mw) tx=tx.slice(0,-1); return tx+'…'; };
  rows.forEach((q,i)=>{ const y=10+i*rh+rh/2, c=jnEvCol(q); if(JN.hl&&jnSameEv(q,JN.hl)){ x.fillStyle='rgba(255,214,102,.16)'; x.fillRect(2,y-rh/2+1,w-4,rh-2); x.strokeStyle='rgba(255,214,102,.55)'; x.strokeRect(2.5,y-rh/2+1.5,w-5,rh-3); } x.textAlign='left'; x.font=(mob?'11.5px':'12.5px')+' system-ui'; x.fillStyle=(ts>=q.t1&&ts<=q.t2)?'#ffffff':'#d7deee'; x.fillText(fit(jnEvName(q),pl-14),8,y+4);
    const [q1,q2]=isJ(q)?jnJEInt(q):[q.t1,q.t2], x1=X(q1), x2=Math.max(X(q2),x1+4);
    if(q.k==='GTR'){ x.globalAlpha=.3; x.fillStyle=c; x.fillRect(x1,y-6,x2-x1,12); x.globalAlpha=1; x.fillStyle=c; x.fillRect(X(q.tm)-1.5,y-9,3,18); }
    else if(q.k==='JE') jeBar(x,X,q,y,12); else if(q.k==='JO') joBar(x,X,q,y,12); else if(q.comb&&window.sjBar&&window.sjBar(x,X,q,y,12)){}   // ombre, derrière le disque, contacts observables et cachés
    else { x.globalAlpha=.85; x.fillStyle=c; x.fillRect(x1,y-6,x2-x1,12); x.globalAlpha=1; }
    /* heures de début (avant la barre) et de fin (après), avec le TU ; omises s’il n’y a pas la place (l’infobulle les donne) */
    x.fillStyle='#9aa7c7'; x.font='11px system-ui';
    const s0=isJ(q)?q1:q.k==='GTR'?q.t1:(q.f1??q1), s1=isJ(q)?q2:q.k==='GTR'?q.t2:(q.f2??q2);
    const ta=fTUp(s0); x.textAlign='right'; if(x1-6-x.measureText(ta).width>pl+4) x.fillText(ta,x1-5,y+4);
    let tb=q.pt?'':fTUp(s1);
    x.textAlign='left'; if(tb&&x2+6+x.measureText(tb).width<w-4) x.fillText(tb,x2+5,y+4); });
  const xn=X(ts); x.strokeStyle='#ffd27a'; x.lineWidth=2; x.beginPath(); x.moveTo(xn,3); x.lineTo(xn,h-22); x.stroke(); x.lineWidth=1; }
function jnKv(ts){ const v=altOf(ts), aa=jupAltAz(ts), d=jDistAU(ts), P=jnPA(ts), dp=dispAt(aa.alt);
  const nx=f=>{ const q=jnEVs(JN.A).filter(e=>e.k==='GTR'&&(f?e.f===f:!e.f)&&e.tm>=ts).sort((p,q)=>p.tm-q.tm)[0]; return q?fTime(q.tm):'—'; }, nxu=f=>{ const q=jnEVs(JN.A).filter(e=>e.k==='GTR'&&(f?e.f===f:!e.f)&&e.tm>=ts).sort((p,q)=>p.tm-q.tm)[0]; return q?fUT0(q.tm):'—'; };
  const ba=jnEVs(JN.A).some(e=>e.k==='GTR'&&e.f==='BA');
  const card=(b,s)=>`<div><b>${b}</b><span>${s}</span></div>`;
  document.getElementById('jnKv').innerHTML=[
    card(`${nf(aa.alt,0)}°`,t('hauteur de Jupiter (azimut {0}°) · Soleil {1}°',nf(aa.az,0),nf(v.s,0))),
    card(`${nf(cmSys(ts,1),1)}° · ${nf(cmSys(ts,2),1)}° · ${nf(cmSys(ts,3),1)}°`,t('méridien central (systèmes I · II · III)')),
    card(`${nf(196.94/d,1)}″ · ${nf(d,3)} ${t('ua')}`,t('diamètre équatorial · distance à la Terre')),
    card(`${nf(P,1)}°`,t('angle du pôle nord (orientation du globe dans le ciel)')),
    card(dp===null?'—':`${nf(dp,1)}″`,t('dispersion atmosphérique')+(dp===null?'':' · '+dispShort(dp))),
    card(`${t('GTR')} ${nx(null)}`+(ba?` · ${t('BA')} ${nx('BA')}`:''),t('prochain passage au méridien central')+(TMODE==='ut'?'':` (${nxu(null)}`+(ba?` · ${nxu('BA')}`:'')+` ${UTL})`)+` · ${t('GTR')} ${nf(lonOut(grsL(ts),ts),0)}°`+(ba?` · ${t('BA')} ${nf(lonOut(spotLon('BA',ts),ts),0)}°`:'')+` (${SYSN()})`)
  ].join(''); }
// smartphone : globe, configuration, événements et hauteur l'un sous l'autre (un seul écran), cases d'information ensuite
/* ordinateur : la hauteur de Jupiter et les conditions sont à droite du globe (visibles pendant l’animation sans faire défiler), puis les événements de la nuit, et la configuration générale, basse, en dessous ;
   smartphone : ordre d’origine (globe, configuration, événements, hauteur, valeurs, légende) */
function jnLayout(mob){ const P=document.getElementById('jnPanel'), kv=document.getElementById('jnKv'), R=document.getElementById('jnRight'), lg=document.getElementById('jnLeg'), $=id=>document.getElementById(id);
  const aT=$('jnAltT'), aC=$('jnAlt'), cT=$('jnCfgT'), cC=$('jnCfg'), eT=$('jnEvT'), ev=$('jnEv'), G=P.querySelector('.jngrid');
  if(mob&&kv.parentNode===R){ R.appendChild(cT); R.appendChild(cC); P.appendChild(aT); P.appendChild(aC); P.appendChild(kv); P.appendChild(lg); }
  else if(!mob&&kv.parentNode!==R){ R.insertBefore(kv,R.firstChild); R.appendChild(aT); R.appendChild(aC); G.after(eT); eT.after(ev); ev.after(lg); lg.after(cT); cT.after(cC); } }
/* vue ordinateur : le cadre « … cette nuit » tient dans la fenêtre en réduisant le globe (min. 330 px) ; pour Jupiter, la liste des événements compte toujours pour 4 lignes */
const FITH={jn:null,mn:null}; let FITQ={};
function pevFit(P,H0,redraw,evId){ if(FITQ[P]) return; FITQ[P]=1; requestAnimationFrame(()=>{ FITQ[P]=0; if(document.body.classList.contains('mobile')) return;
  const pan=document.getElementById(P+'Panel'); if(!pan||!pan.offsetHeight) return; let over=pan.offsetHeight-(innerHeight-16);
  if(evId){ const ev=document.getElementById(evId); if(ev) over+=(34+4*22)-ev.offsetHeight; }
  const rc=document.getElementById(P==='jn'?'jnRight':'mnRight'), rH=rc&&rc.parentNode.classList.contains(P+'grid')?rc.offsetHeight+(parseFloat(getComputedStyle(rc).marginTop)||0):0; /* le globe peut au moins remplir la hauteur de la colonne voisine, sans rien abaisser */
  const Hc=FITH[P]??H0, n=Math.max(330,Math.min(H0,Math.max(Math.round(Hc-over),Math.floor(rH)))); if(Math.abs(n-Hc)>2){ FITH[P]=n; redraw(); } }); }
window.addEventListener('resize',()=>{ FITH.jn=FITH.mn=null; });
function jnDraw(){ if(JN.A==null) return; jnLayout(document.body.classList.contains('mobile')); jnHead(); const ts=jnTs(), mob=document.body.classList.contains('mobile'), cv=document.getElementById('jnCv');
  { const L=document.getElementById('jnTime'); if(!L.dataset.edit) L.textContent=`${fDate(ts)} ${fTUp(ts,!JN.play&&!(JN.rt&&JN.rt.on))}`+(JN.rt?JN.rt.badge(ts):''); if(JN.rt) pevTimeFit(L,JN.rt.samples(ts)); }
  let H, av=0, cfH=74, alH;   /* ordinateur : configuration basse sous le globe */ if(mob){ const sh=document.querySelector('#jnPanel .jnslider').offsetHeight; av=Math.max(420,innerHeight-sh-12);
    cfH=Math.max(80,Math.round(av*0.12)); alH=Math.max(110,Math.round(av*0.17)); const evH=28+4*20, heads=3*17+6; /* place fixe pour 4 lignes d’événements : le globe garde la même taille d’une nuit à l’autre (au-delà, la page s’allonge) */
    H=Math.round(Math.max(200,Math.min(cv.clientWidth||340,av-evH-cfH-alH-heads))); } // le globe prend la place restante (au moins 200 px)
  else { const top=cv.getBoundingClientRect().top-document.getElementById('jnPanel').getBoundingClientRect().top, av=innerHeight-top-14; /* position dans le cadre, pas dans la page : la taille ne dépend plus de la hauteur de l’encart Conditions */ const H0=Math.round(Math.min(Math.min(520,cv.clientWidth||480)*0.92,Math.max(380,av))); H=Math.min(H0,FITH.jn??H0); pevFit('jn',H0,jnDraw,'jnEv'); }
  pevBand(document.getElementById('jnSl'),JN.w); pevRgBtn('jnRg',JN.range); jnGlobe(ts,H); jnKv(ts); jnCfg(ts,cfH); jnEvDraw(ts); try{ tonCurUpd(JN.pl||'jupiter',ts); }catch(_){}
  try{ drawAlt({tm:JN.A+DAY/2,t1:JN.A,t2:JN.A+DAY,k:'GTR'},ts,'jnAlt',jnSpan(),mob?alH:Math.max(250,H-document.getElementById('jnKv').offsetHeight-38)); }catch(_){} // hauteur de Jupiter, nuages et jet-stream sur la nuit
  if(FS.cv&&FS.cv.id==='jnCv'&&fsMiniOn()){ try{ const H=fsMini._H||200; drawAlt({tm:JN.A+DAY/2,t1:JN.A,t2:JN.A+DAY,k:'GTR'},ts,'fsAlt',jnSpan(),Math.round(H*0.72)); fsInfoSet(document.getElementById('fsAlt')); fsEvMini(document.getElementById('fsEv'),ts,JN.rows,JN.ev[0],JN.ev[1],JN.ow,Math.round(H*0.42)); }catch(e){ console.error(e); } }
 }
function jnHead(){ if(JN.A==null) return;
  { const o=document.getElementById('jnOut'), m=JN.A+DAY/2, out=!pevSeason(m); o.style.display=out?'':'none';
    o.textContent=out?(GEN.src==='imcce'?t('Saison {0} : heures des transits, ombres et éclipses par Jupiter de l’IMCCE (transits multiples déduits de ces heures) ; Grande Tache Rouge calculée par la page ; phénomènes mutuels non listés.',seasonOf('jupiter',m))+((()=>{ const F=SEASF[seasonOf('jupiter',m)]; return F&&F.date?' '+t('Données de l’IMCCE du {0}.',fDate(Date.parse(F.date+'T12:00:00Z'))):''; })()):t('Saison {0} — hors de la saison 2026-2027 : transits, ombres, éclipses par Jupiter et Grande Tache Rouge calculés par la page (à 2 ou 3 minutes près) ; phénomènes mutuels et transits multiples non listés.',seasonOf('jupiter',m)))+(m<BA_FROM?' '+t('Ovale BA non affiché avant septembre 2026.'):''):''; } const tn=JN.A===tonightStart(), b=document.getElementById('jnNow');
  document.getElementById('jnH').textContent=tn?t('Jupiter cette nuit'):t('Jupiter, soirée du {0}',pevEveDate(JN.A)); b.style.display=''; b.style.visibility=tn?'hidden':''; b.textContent='↺ '+t('Cette nuit'); b.title=t('Revenir à la nuit en cours'); }
function jnStopPlay(keepRt){ if(JN.ctl) JN.ctl.stop(keepRt); }
function jnInit(){ if(typeof MARS!=='undefined'&&MARS) return; JN.pl=(typeof SATURNE!=='undefined'&&SATURNE)?'saturne':'jupiter'; const P=document.getElementById('jnPanel'); if(!P) return; P.style.display='';
  JN.ctl=pevNight({P:'jn',pl:JN.pl,st:JN,set:(A,k)=>jnSet(A,k),draw:jnDraw,sim:0.05/1000*12*3600000 /* 36 min par seconde à ×1 */,below:t('Jupiter sous l’horizon'),first:tonightStart}); JN.ctl.init();
  const jnUrl=JN.ctl.url;
  PEV_SCR[JN.pl]={st:()=>JN,ctl:()=>JN.ctl,P:'jn',draw:jnDraw};
  /* événements de la nuit : clic sur un événement (barre, repère ou nom, avec une marge) = son animation ; ailleurs = heure de la nuit */
  const jnEvHit=ev=>{ const cv=ev.currentTarget, g=JN.geo; if(!g||FS.cv===cv) return null; const r=cv.getBoundingClientRect(), X0=ev.clientX-r.left, i=Math.floor((ev.clientY-r.top-g.y0)/g.rh), q=JN.rows[i]; if(!(q&&i>=0)) return null;
    if(X0<g.pl) return ()=>openDetail(q);
    const X=t=>g.pl+(Math.max(g.a,Math.min(g.b,t))-g.a)/(g.b-g.a)*(g.w-g.pl-12), [q1,q2]=isJ(q)?jnJEInt(q):[q.t1,q.t2], x1=X(q1), x2=Math.max(X(q2),x1+4), m=ev.pointerType==='mouse'?6:12;
    return (X0>=x1-m&&X0<=x2+m)||(q.k==='GTR'&&Math.abs(X0-X(q.tm))<=m)?()=>openDetail(q):null; };
  pevTScrub(document.getElementById('jnEv'),{pl:JN.pl,hit:jnEvHit,xts:ev=>{ const g=JN.geo; if(!g) return null; const r=ev.currentTarget.getBoundingClientRect(), X0=ev.clientX-r.left; if(X0<g.pl) return null; return g.a+Math.max(0,Math.min(1,(X0-g.pl)/(g.w-g.pl-12)))*(g.b-g.a); }});
  pevTScrub(document.getElementById('jnAlt'),{pl:JN.pl});
  document.getElementById('jnEv').onmousemove=ev=>{ const g=JN.geo; if(!g) return; const r=ev.currentTarget.getBoundingClientRect(), i=Math.floor((ev.clientY-r.top-g.y0)/g.rh), q=JN.rows[i]; if(!(q&&i>=0)||!jnEvHit(ev)){ ev.currentTarget.title=''; return; } const [p1,p2]=isJ(q)?jnJEInt(q):[q.t1,q.t2];
    /* mêmes heures que les étiquettes du graphique : premier contact (convention IMCCE) ; bout d’éclipse caché : passage derrière Jupiter et émersion */
    let tt; if(q.k==='GTR') tt=jnEvName(q)+' · '+fRgp(q.t1,q.t2)+' · '+t('méridien central')+' '+fTUp(q.tm);
    else if(isJ(q)){ const r=q.k==='JE'?jeFC(q):null; tt=jnEvName(q)+' · '+fRgp(p1,p2)+(r&&r.k!=='ec'?' · '+t('invisible pendant {0}',fDur((p2-p1)/60000)):''); }
    else { const s0=q.k==='JE'?(q.tD!=null?q.fD:p1):(q.f1??p1), s1=q.k==='JE'?(q.tR!=null?q.fR:p2):(q.f2??p2); let tb=s1>s0?fRgp(s0,s1):fTUp(s0);
      if(q.k==='JE'){ const oc=jeOccOf(q); if(q.tR==null) tb=fTUp(s0)+' → '+t('derrière Jupiter')+(oc.em?' · '+t('émersion {0}',fTUp(oc.em)):''); else if(q.tD==null) tb=(oc.im?t('immersion {0}',fTUp(oc.im))+' · ':'')+t('derrière Jupiter')+' → '+fTUp(s1); }
      tt=title(q)+' · '+tb; }
    ev.currentTarget.title=tt; };
  let rz=null; addEventListener('resize',()=>{ clearTimeout(rz); rz=setTimeout(jnDraw,150); });
  window.jnGo=A=>{ const S=ZMS.jnCv; if(S&&S.lk&&A!==JN.A){ S.lk=0; S.lkd=null; zmFbUpd(S); } JN.ctl.go(A); };   /* autre nuit choisie ailleurs dans la page : on revient à Jupiter */
  window.jnRefresh=()=>{ if(JN.A==null) return; const k=jnTs(); jnSet(JN.A,true); jnDraw(); };
  watchCv(['jnCv','jnCfg','jnEv','jnAlt'],jnDraw);
  jnDraw(); setTimeout(jnDraw,800); JN.rt.auto(); }
/*@JS_END@*//* ---------- démarrage ---------- */
let pref=null; try{pref=localStorage.getItem('phemuMobile');}catch(_){}
buildCats(); buildTR(); buildJE(); buildJO(); dtFC(); buildGTR(); computeMutIn(); EV.forEach(e=>{ if(e._split) visEv(e); });
if(PF&&PF.zoom&&/^0$/.test(PF.zoom)) document.getElementById('zoom').value=PF.zoom;
applySite(false);
try{ if(!localStorage.getItem('phemuSite')) document.getElementById('siteCur').insertAdjacentHTML('beforeend','<div style="color:var(--accent,#ffd27a);margin-top:2px">'+t('Première visite ? Cliquez sur « 📍 Ma position » ou cherchez votre localité.')+'</div>'); }catch(_){}
setTimeout(obsSend,1500);
/* vue zoomée mémorisée : « Aujourd'hui + 2 nuits » et les vues de N nuits repartent de la nuit en cours ; les dates choisies sont reprises telles quelles */
if(PF&&PF.focus){ try{ const f=PF.focus, END=T0+NDAYS*DAY;
  if(f.today) setFocus(Object.assign(focusRange(),{zv:'w3'}),true);
  else if(f.next||f.zv==='w1') setFocus(nextNightRange(),true);
  else if(/^w\d+$/.test(f.zv)){ const n=+f.zv.slice(1); let a=nightStartOf(NOW); if(a<T0||a>=END) a=T0; a=Math.min(a,T0+(NDAYS-n)*DAY); setFocus({a,b:a+n*DAY,nd:n,today:false,zv:f.zv},true); }
  else if(f.a>=T0&&f.b<=END&&f.b>f.a) setFocus({a:f.a,b:f.b,nd:f.nd,today:false},true);
}catch(_){} }
/* date de l'animation reprise (retour d'une autre planète, lien daté) hors de la saison intégrée : le calendrier et la liste s'ouvrent sur la saison de cette date */
if(PEV_T){ try{ const lab=seasonOf(SPL,PEV_T); if(lab&&lab!==EMB_LAB&&SEAS_LABS.includes(lab)) setTimeout(()=>calSeason(lab),0); }catch(_){} }
const langSel=document.getElementById('langSel'); langSel.innerHTML=Object.entries(LANGS).map(([k,v])=>`<option value="${k}"${k===LANG?' selected':''}>${v}</option>`).join('');
langSel.onchange=()=>{ const v=langSel.value; try{ localStorage.setItem('phemuLang',v); }catch(_){} const u=new URL(location.href);
  if(v==='fr') u.searchParams.delete('lang'); else u.searchParams.set('lang',v); location.href=u.toString(); };
// l'adresse affichée reflète toujours la langue de la page (?lang=en…), pour qu'un lien copié l'ouvre dans la même langue
try{ const u=new URL(location.href), q=u.searchParams.get('lang'); if(LANG!=='fr'&&q!==LANG){ u.searchParams.set('lang',LANG); history.replaceState(history.state,'',u.toString()); } }catch(_){}
document.getElementById('resetAll').onclick=ev=>{ ev.preventDefault(); if(!confirm(t('Effacer tous les réglages mémorisés (site, filtres, langue, Grande Tache Rouge, affichage) et revenir aux valeurs par défaut ?'))) return;
  try{ Object.keys(localStorage).filter(k=>k.startsWith('phemu')).forEach(k=>localStorage.removeItem(k)); }catch(_){} const u=new URL(location.href); u.searchParams.delete('lang'); location.href=u.toString(); };
setMobile(pref!==null? pref==='1' : innerWidth<700, false);
try{ jnInit(); }catch(e){ console.error(e); }
requestAnimationFrame(()=>document.documentElement.classList.remove('pevBoot'));
