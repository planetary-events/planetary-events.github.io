/* ---------- « À observer cette semaine » : les meilleurs moments des 7 prochaines nuits, pour les trois planètes ----------
   Sources : phénomènes rares relevés par la page sur 2016–2035 (tools/semaine/harvest.py : mêmes calculs, heures IMCCE),
   rapprochements et occultations (tools/rappr/rappr.js, Astronomy Engine), phénomènes courants de la planète affichée (liste).
   Classement : rareté × hauteur de la planète × météo annoncée (quand la prévision couvre la nuit) ; le lieu de l'observateur fait foi. */
const SEM={open:false, rows:null, A:null};
const SEM_PL={J:'jupiter',M:'mars',S:'saturne'}, SEM_CUR=MARS?'M':SATURNE?'S':'J';
const SEM_PN={fr:{J:'Jupiter',M:'Mars',S:'Saturne'},en:{J:'Jupiter',M:'Mars',S:'Saturn'},nl:{J:'Jupiter',M:'Mars',S:'Saturnus'},de:{J:'Jupiter',M:'Mars',S:'Saturn'},
  es:{J:'Júpiter',M:'Marte',S:'Saturno'},it:{J:'Giove',M:'Marte',S:'Saturno'},pt:{J:'Júpiter',M:'Marte',S:'Saturno'},ja:{J:'木星',M:'火星',S:'土星'},zh:{J:'木星',M:'火星',S:'土星'}};
const semPN=k=>(SEM_PN[LANG]||SEM_PN.en)[k];
const SEM_STAR={fr:{Regulus:'Régulus',Aldebaran:'Aldébaran',Antares:'Antarès'},ja:{Regulus:'レグルス',Spica:'スピカ',Antares:'アンタレス',Aldebaran:'アルデバラン',Pollux:'ポルックス',Elnath:'エルナト'},zh:{Regulus:'轩辕十四',Spica:'角宿一',Antares:'心宿二',Aldebaran:'毕宿五',Pollux:'北河三',Elnath:'五车五'}};
const semStar=n=>((SEM_STAR[LANG]||{})[n])||n;
/* hauteur d'un astre (AD, Déc. en degrés) pour le lieu */
function semAlt(ra,dec,ts){ const g=gmst(ts)+SITE.lon, sl=Math.sin(SITE.lat*RD), cl=Math.cos(SITE.lat*RD); return Math.asin(sl*Math.sin(dec*RD)+cl*Math.cos(dec*RD)*Math.cos((g-ra)*RD))/RD; }
/* Lune vue du lieu (parallaxe ; la Terre supposée sphérique : écart < 0,2′) */
function semTopo(ra,dec,dkm,ts){ const lst=gmst(ts)+SITE.lon, H=(lst-ra)*RD, d=dec*RD, f=SITE.lat*RD, R=6378.14;
  const x=dkm*Math.cos(d)*Math.cos(H)-R*Math.cos(f), y=dkm*Math.cos(d)*Math.sin(H), z=dkm*Math.sin(d)-R*Math.sin(f), r=Math.hypot(x,y,z);
  return {ra:lst-Math.atan2(y,x)/RD, dec:Math.asin(z/r)/RD, d:r}; }
const semSep=(a1,d1,a2,d2)=>Math.acos(Math.max(-1,Math.min(1,Math.sin(d1*RD)*Math.sin(d2*RD)+Math.cos(d1*RD)*Math.cos(d2*RD)*Math.cos((a1-a2)*RD))))/RD;
const semAng=v=>v<1?nf(Math.round(v*60),0)+'′':nf(v,1)+'°';
/* Lune–planète vue du lieu : séparation minimale et, s'il y a occultation, disparition et réapparition (mouvements linéaires sur ± 4 h) */
function semMoon(r){ const t0=r[0]*60000, P=h=>({m:semTopo(r[2]+r[5]*h,r[3]+r[6]*h,r[4],t0+h*H1S),pa:r[7]+r[9]*h,pd:r[8]+r[10]*h});
  let best=null; const S=[]; for(let h=-4;h<=4.0001;h+=1/30){ const p=P(h), s=semSep(p.m.ra,p.m.dec,p.pa,p.pd), sd=Math.asin(1737.4/p.m.d)/RD; S.push([h,s,sd]); if(!best||s<best[1]) best=[h,s,sd]; }
  const occ=best[1]<best[2]; let a=null,b=null; if(occ){ for(let i=1;i<S.length;i++){ if(S[i-1][1]>=S[i-1][2]&&S[i][1]<S[i][2]) a=S[i][0]; if(S[i-1][1]<S[i-1][2]&&S[i][1]>=S[i][2]) b=S[i-1][0]; } }
  return {tm:t0+best[0]*H1S, sep:best[1], occ, ta:a==null?null:t0+a*H1S, tb:b==null?null:t0+b*H1S}; }
const H1S=3600000;
/* meilleur instant observable d'un phénomène (planète ≥ 15°, Soleil ≤ −6°), entre t1 et t2 */
function semBestTime(ra,dec,t1,t2,amin=15){ let best=null; const st=Math.max(60000,Math.min(600000,(t2-t1)/12));
  for(let q=t1;q<=t2+1;q+=st){ const a=semAlt(ra,dec,q), s=altOf(q).s; if(a>=amin&&s<=-6&&(!best||a>best[1])) best=[q,a]; } return best; }
function semWx(ts){ try{ const w=wxAt(ts); if(!w||w.c==null) return null; const r=rainV(w)||0; return {c:w.c, f:(1-0.85*w.c/100)*(r>=50?0.3:r>=20?0.7:1)}; }catch(_){ return null; } }
const SEM_SC={DT:{triple:9,ombres:7,satellites:4,mixte:3},MU:8,SH:6,DR:5,KEY:6};
function semCandidates(A,B){ const L=[], RA=SEM.data||{}, cur=SEM_CUR;
  /* hauteur minimale : celle choisie dans la page ; rapprochements (beaux même bas sur l'horizon) : 8° */
  const add=(o)=>{ const amin=['PP','PM','PS','OCC'].includes(o.c)?Math.min(8,JMIN):JMIN, bt=o.pt?(()=>{ const a=semAlt(o.ra,o.dec,o.ts), s=altOf(o.ts).s; return a>=amin&&s<=-6?[o.ts,a]:null; })():semBestTime(o.ra,o.dec,o.t1,o.t2,amin); if(!bt) return;
    const wx=semWx(bt[0]), af=Math.min(1,0.35+Math.max(0,bt[1]-15)/40); o.ts=bt[0]; o.alt=bt[1]; o.wx=wx; o.score=o.base*af*(wx?wx.f:0.8); L.push(o); };
  for(const r of RA.rares||[]){ const ts=r[0]*60000; if(ts<A||ts>B) continue; const d=(r[6]||0)*60000, base=r[2]==='DT'?(SEM_SC.DT[r[3]]||3):SEM_SC[r[2]]||3;
    add({pl:r[1],c:r[2],x:r[3],ra:r[4],dec:r[5],ts,ts0:ts,t1:ts-d/2,t2:ts+d/2,pt:d===0,base,rare:base>=6}); }
  for(const r of (RA.rappr&&RA.rappr.pp)||[]){ const ts=r[0]*60000; if(ts<A-DAY||ts>B+DAY) continue; const base=r[3]<0.25?9:r[3]<0.5?7:5;
    for(const pl of [r[1],r[2]]) add({pl,c:'PP',o:pl===r[1]?r[2]:r[1],sep:r[3],ra:r[4],dec:r[5],ts:Math.max(A,Math.min(B,ts)),t1:Math.max(A,ts-6*H1S),t2:Math.min(B,ts+6*H1S),base,rare:true}); }
  for(const r of (RA.rappr&&RA.rappr.pm)||[]){ const t0=r[0]*60000; if(t0<A-4*H1S||t0>B+4*H1S) continue; const m=semMoon(r); if(m.sep>2) continue;
    const base=m.occ?10:m.sep<1?6:4, ts=m.occ&&m.ta?m.ta:m.tm, pa=r[7]+r[9]*(ts-t0)/H1S, pd=r[8]+r[10]*(ts-t0)/H1S;
    add({pl:r[1],c:m.occ?'OCC':'PM',sep:m.sep,ra:pa,dec:pd,ts,pt:true,ta:m.ta,tb:m.tb,base,rare:base>=6}); }
  for(const r of (RA.rappr&&RA.rappr.ps)||[]){ const ts=r[0]*60000; if(ts<A-DAY||ts>B+DAY) continue;
    add({pl:r[1],c:'PS',star:r[2],sep:r[3],ra:r[4],dec:r[5],ts:Math.max(A,Math.min(B,ts)),t1:Math.max(A,ts-6*H1S),t2:Math.min(B,ts+6*H1S),base:5,rare:true}); }
  /* phénomènes courants de la planète affichée (pour qu'il y ait toujours un « meilleur moment ») */
  try{ for(const e of EV){ if(e.tm<A||e.tm>B||e.vis!==2) continue; const ok=MARS?(e.k==='GTR'&&MF[e.f]&&['SYR','OLY','VAL','ELY','ACI'].includes(e.f)):SATURNE?(e.k==='TR'&&[3,4,6].includes(e.s)):(e.k==='GTR'&&!e.f)||(e.k==='TR'&&e.sh);
      if(!ok) continue; add({pl:cur,c:'EV',e,pt:e.k==='GTR',ra:ephI(EPH.jra,e.tm,1),dec:ephI(EPH.jdec,e.tm),ts:e.tm,t1:e.k==='GTR'?e.tm-20*60000:e.t1,t2:e.k==='GTR'?e.tm+20*60000:e.t2,base:e.k==='TR'&&e.sh?2:1.5,rare:false}); } }catch(_){}
  /* même instant relevé deux fois (phénomène rare aussi présent dans la liste) : on garde le plus intéressant */
  L.sort((a,b)=>b.score-a.score); const out=[]; for(const o of L){ if(out.some(q=>q.pl===o.pl&&q.c===o.c&&Math.abs(q.ts-o.ts)<30*60000)) continue; out.push(o); } return out; }
/* phénomène de la liste correspondant à un relevé (titre exact et animation de la page) */
function semMatch(o){ if(o.pl!==SEM_CUR) return null; if(o.e) return o.e; if(!['DT','MU','SH','DR','KEY'].includes(o.c)) return null;
  const K={DT:['DT'],MU:['OC','EC'],SH:['TR'],DR:['DR'],KEY:['GTR']}[o.c]; let b=null; for(const e of EV){ if(!K.includes(e.k)) continue; const d=Math.abs(e.tm-o.ts0); if(d<40*60000&&(!b||d<b[1])) b=[e,d]; } return b?b[0]:null; }
function semTitle(o){ const P=semPN(o.pl), e=semMatch(o); if(e) return o.c==='KEY'?(e.name||title(e)):title(e);
  switch(o.c){ case 'DT': return t({triple:'Triple phénomène des satellites de {0}',ombres:'Double ombre sur {0}',satellites:'Deux satellites en transit sur {0}',mixte:'Ombre et transit simultanés sur {0}'}[o.x]||'Ombre et transit simultanés sur {0}',P);
    case 'MU': return t('Phénomène mutuel des satellites de {0}',P);
    case 'SH': return t(o.x==='6'?'Ombre de Titan sur {0}':'Ombre de Callisto sur {0}',P);
    case 'DR': return t('Date remarquable des anneaux de {0}',P);
    case 'KEY': return /^Opposition/.test(o.x)?t('Opposition de {0}',P):t('Date clé de {0}',P);
    case 'PP': return t('{0} et {1} à {2} l’une de l’autre',P,semPN(o.o),semAng(o.sep));
    case 'OCC': return t('Occultation de {0} par la Lune',P)+(o.ta&&o.tb?' ('+fTUp(o.ta)+' → '+fTUp(o.tb)+')':'');
    case 'PM': return t('{0} à {1} de la Lune',P,semAng(o.sep));
    case 'PS': return t('{0} à {1} de {2}',P,semAng(o.sep),semStar(o.star));
    case 'EV': return title(o.e); } return ''; }
function semWhy(o){ const w=[]; if(o.c==='OCC') w.push(t('très rare')); else if(o.rare) w.push(t('rare'));
  w.push(t('{0} à {1}°',semPN(o.pl),nf(o.alt,0))); if(o.wx) w.push(o.wx.c<=30?t('ciel annoncé dégagé'):o.wx.c<=70?t('ciel annoncé nuageux'):t('ciel annoncé couvert')); return w.join(' · '); }
function semHr(o){ return o.c==='DR'&&DRST.has(o.x)?'':' '+fTUp(o.ts); }   /* début ou fin d'un état des anneaux : le jour seulement */
function semDay(ts){ return new Date(ts).toLocaleDateString(LOCALE,{weekday:'short',day:'numeric',month:'short',timeZone:SITE.tz||undefined}); }
function semGo(o){ if(o.pl===SEM_CUR){ const e=semMatch(o)||{k:'GTR',tm:o.ts}; try{ jnGoEv(e); }catch(_){} const p=document.getElementById('jnPanel'); if(p) p.scrollIntoView({behavior:'smooth',block:'start'}); return; }
  const u=new URL(location.href); u.searchParams.set('planet',o.pl==='S'?'saturn':SEM_PL[o.pl]); u.searchParams.set('t',new Date(o.ts).toISOString().slice(0,16)+'Z'); location.href=u.toString(); }
/* agenda (.ics) : un événement, une heure de part et d'autre de l'instant (ou la durée de l'occultation) */
function semIcs(o){ const z=ts=>new Date(ts).toISOString().replace(/[-:]/g,'').replace(/\.\d+Z$/,'Z'), a=o.ta||o.ts-1800000, b=o.tb||o.ts+1800000, T=semTitle(o).replace(/[,;\\]/g,m=>'\\'+m);
  const s=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Planetary Events//FR','BEGIN:VEVENT','UID:'+o.c+o.pl+Math.round(o.ts/60000)+'@planetary-events.github.io','DTSTAMP:'+z(Date.now()),'DTSTART:'+z(a),'DTEND:'+z(b),
    'SUMMARY:'+T,'DESCRIPTION:'+semWhy(o).replace(/[,;\\]/g,m=>'\\'+m)+' — '+location.origin+location.pathname,'END:VEVENT','END:VCALENDAR'].join('\r\n');
  const l=document.createElement('a'); l.href=URL.createObjectURL(new Blob([s],{type:'text/calendar'})); l.download='planetary-events-'+new Date(o.ts).toISOString().slice(0,10)+'.ics'; document.body.appendChild(l); l.click(); setTimeout(()=>{ URL.revokeObjectURL(l.href); l.remove(); },500); }
function semRender(){ const el=document.getElementById('semBar'); if(!el||!SEM.data) return; const A=nightStartOf(Date.now()), B=A+7*DAY;
  if(SEM.A!==A||!SEM.rows||SEM.site!==SITE.lat+','+SITE.lon||SEM.wx!==(WXM[WXMOD]&&WXM[WXMOD].ft)){ SEM.rows=semCandidates(A,B); SEM.A=A; SEM.site=SITE.lat+','+SITE.lon; SEM.wx=WXM[WXMOD]&&WXM[WXMOD].ft; }
  const R=SEM.rows; if(!R.length){ el.innerHTML=`<div class="semhead"><span class="semt">★ ${t('À observer cette semaine')}</span> <span class="small dim">${t('rien de particulier pour votre lieu dans les 7 prochaines nuits')}</span></div>`; el.style.display=''; return; }
  const top=R.find(o=>o.pl===SEM_CUR)||R[0], oth={}; for(const o of R) if(o.pl!==SEM_CUR&&o.rare) oth[o.pl]=(oth[o.pl]||0)+1;
  const line=(o,k)=>`<div class="semrow" data-k="${k}"><span class="sempl sp${o.pl}">${semPN(o.pl)}</span><b class="semd">${semDay(o.ts)}${semHr(o)}</b><span class="semsep"> · </span><span class="semti">${semTitle(o)}</span> <span class="small semwhy"><span class="semsep">— </span>${semWhy(o)}</span> <button class="btn semics" data-i="${k}" title="${t('Ajouter à l’agenda (.ics)')}">📅</button></div>`;
  const os=Object.entries(oth).map(([p,n])=>t('+{0} sur {1}',n,semPN(p))).join(', ');
  el.innerHTML=`<div class="semhead" role="button" tabindex="0" aria-expanded="${SEM.open}"><span class="semt">★ ${t('À observer cette semaine')}</span> ${SEM.open?'':`<span class="semtop"><span class="sempl semplm sp${top.pl}">${semPN(top.pl)}</span><b class="semd">${semDay(top.ts)}${semHr(top)}</b><span class="semsep"> · </span><span class="semti">${semTitle(top)}</span> <span class="small semwhy"><span class="semsep">— </span>${semWhy(top)}</span></span>`}${os?` <span class="small semoth">${os}</span>`:''} <span class="semtg">${SEM.open?'▴':'▾'}</span></div>`+
    (SEM.open?`<div class="semlist">${R.slice(0,6).map((o,k)=>line(o,k)).join('')}<div class="small dim">${t('Classement : rareté, hauteur de la planète et météo annoncée pour votre lieu ; cliquez sur une ligne pour aller à ce moment.')}</div></div>`:'');
  el.style.display='';
  const hd=el.querySelector('.semhead'); hd.onclick=ev=>{ if(!SEM.open&&ev.target.closest('.semtop')){ semGo(top); return; } SEM.open=!SEM.open; semRender(); };
  hd.onkeydown=ev=>{ if(ev.key==='Enter'||ev.key===' '){ ev.preventDefault(); SEM.open=!SEM.open; semRender(); } };
  el.querySelectorAll('.semrow').forEach(d=>d.onclick=ev=>{ const o=R[+d.dataset.k]; if(ev.target.closest('.semics')){ ev.stopPropagation(); semIcs(o); return; } semGo(o); }); }
function semInit(){ Promise.all([pevLoad('rares'),pevLoad('rappr')]).then(([r,p])=>{ SEM.data={rares:r||[],rappr:p||{pp:[],pm:[],ps:[]}}; for(const x of SEM.data.rares) x.ts0=x[0]*60000; semRender(); setInterval(()=>{ try{ semRender(); }catch(_){} },5*60000); }); }
/* nouvelle prévision ou nouveau lieu : classement recalculé */
try{ const _rwx=renderWx; renderWx=function(...a){ const r=_rwx.apply(this,a); try{ semRender(); }catch(_){} return r; }; }catch(_){}
try{ if(document.readyState==='complete') setTimeout(semInit,300); else window.addEventListener('load',()=>setTimeout(semInit,300)); }catch(_){}
