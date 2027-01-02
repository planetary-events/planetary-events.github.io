/* ---------- filtres ---------- */
const F_TYPES=MARS?['SYR','OLY','CRU','CRN','KEY','ALR']:SATURNE?['DT','TR','SE','SO','OC','EC','AN','DR']:['OC','EC','DT'], F_SATS=SATURNE?[1,2,3,4,5,6]:[1,2,3,4], F_DT=['ombres','satellites','mixte','triple'];
const F={types:new Set(F_TYPES),dt:new Set(F_DT),sats:new Set(F_SATS),vis:'night',future:true,from:null,to:null,front:false};
/* filtres et tri gardés pour la visite seulement (mémoire de session : conservés en passant de Jupiter à Mars, remis à zéro à la visite suivante) ;
   le zoom et la vue du calendrier restent mémorisés durablement */
const FKEY=MARS?'pevMarsFilters':SATURNE?'pevSatFilters':'phemuFilters';
function chipGroup(id,set,conv){
  document.querySelectorAll('#'+id+' .chip').forEach(ch=>ch.addEventListener('click',()=>{
    const v=conv(ch.dataset.v);
    if(v==='OBJ'&&!OBJK.some(k=>SPOTS[k])){ const d=document.getElementById('spotDet'); d.open=true; d.scrollIntoView({behavior:'smooth',block:'start'}); setTimeout(()=>document.getElementById('obName').focus({preventScroll:true}),400); return; } if(set.has(v)){set.delete(v);ch.classList.remove('on');}else{set.add(v);ch.classList.add('on');} refresh();
  }));
}
let PF=null; try{ PF=JSON.parse(sessionStorage.getItem(FKEY)||'null'); if(!PF){ const o=JSON.parse(localStorage.getItem(FKEY)||'null'); if(o) PF={zoom:o.zoom,focus:o.focus}; } }catch(_){}
if(PF){ try{ if(PF.types){ F.types.clear(); PF.types.forEach(v=>F.types.add(v)); } if(PF.dt){ F.dt.clear(); PF.dt.forEach(v=>F.dt.add(v)); } if(PF.sats){ F.sats.clear(); PF.sats.forEach(v=>F.sats.add(+v)); }
  if(PF.vis) F.vis=PF.vis; if(typeof PF.future==='boolean') F.future=PF.future; if(PF.front) F.front=true; }catch(_){} }
function syncChips(id,set,conv){ document.querySelectorAll('#'+id+' .chip').forEach(ch=>ch.classList.toggle('on',set.has(conv(ch.dataset.v)))); }
syncChips('fType',F.types,x=>x); syncChips('fDT',F.dt,x=>x); syncChips('fSat',F.sats,x=>+x);
if(!SUN_SAVED) F.vis=visFromSun(SUNMAX); // tant que le réglage du Soleil n'a pas été choisi, le filtre suit sa valeur par défaut
document.getElementById('fVis').value=F.vis; document.getElementById('fFuture').classList.toggle('on',F.future); document.getElementById('fFront').classList.toggle('on',F.front);
chipGroup('fType',F.types,x=>x); chipGroup('fDT',F.dt,x=>x); chipGroup('fSat',F.sats,x=>+x);
document.getElementById('fVis').onchange=e=>{F.vis=e.target.value;refresh();};
/* « À venir seulement » n'a de sens que si le calendrier affiché contient aujourd'hui (saison en cours, ou deux saisons qui se chevauchent) ;
   ailleurs la case est masquée et sans effet, et elle retrouve son état quand on revient à la saison en cours */
function futOn(){ if(typeof CS!=='undefined'&&CS.lab) return NOW>=CS.A&&NOW<CS.B; return NOW>=D.meta.T0&&NOW<D.meta.T0+D.meta.NDAYS*DAY; }
function futUI(){ const b=document.getElementById('fFuture'); if(b) b.style.display=futOn()?'':'none'; }
const fut=document.getElementById('fFuture'); fut.onclick=()=>{F.future=!F.future;fut.classList.toggle('on',F.future);refresh();};
const fFrom=document.getElementById('fFrom'), fTo=document.getElementById('fTo');
/* période : dates à encoder (format du navigateur), bornées à la saison */
let SEAS=MARS?['2026-10-01','2027-06-30']:['2026-05-01','2027-08-31']; const SEAS0=SEAS.slice();
function listSeason(a,b){ SEAS=[a,b]; [fFrom,fTo].forEach(x=>{ x.min=a; x.max=b; }); fFrom.value=a; fTo.value=b; readNum(); }   /* période de la liste bornée à la saison affichée */
[fFrom,fTo].forEach(x=>{ x.min=SEAS[0]; x.max=SEAS[1]; });
{ const ok=v=>/^\d{4}-\d\d-\d\d$/.test(v||'')&&v>=SEAS[0]&&v<=SEAS[1], a=PF&&PF.from, b=PF&&PF.to, keep=ok(a)&&ok(b)&&a<=b;   /* période mémorisée reprise seulement si elle tombe dans la saison affichée (retour d'une autre saison ou planète) */
  fFrom.value=keep?a:SEAS[0]; fTo.value=keep?b:SEAS[1]; }
/* filtres numériques : champ vide = pas de limite ; virgule ou point acceptés */
const FN={dur:['fDurA','fDurB'],df:['fDfA','fDfB'],imp:['fImpA','fImpB'],dl:['fDlA','fDlB']};
for(const k in FN) FN[k].forEach((id,i)=>{ const v=PF&&PF.num&&PF.num[k]&&PF.num[k][i]; if(v!=null&&v!=='') document.getElementById(id).value=v; });
function numV(id){ const el=document.getElementById(id), s=el.value.trim().replace(',','.'); if(!s) return null; const n=Number(s); return Number.isFinite(n)?n:NaN; }
let NUM={};
function readNum(){ NUM={}; let bad=false;
  for(const k in FN){ const [ia,ib]=FN[k], a=numV(ia), b=numV(ib), A=document.getElementById(ia), B=document.getElementById(ib);
    const ko=Number.isNaN(a)||Number.isNaN(b)||(a!=null&&b!=null&&a>b); A.classList.toggle('bad',ko); B.classList.toggle('bad',ko); if(ko){ bad=true; continue; }
    if(a!=null||b!=null) NUM[k]=[a,b]; }
  const dk=fFrom.value&&fTo.value&&fFrom.value>fTo.value; fFrom.classList.toggle('bad',!!dk); fTo.classList.toggle('bad',!!dk);
  [fFrom,fTo].forEach(x=>{ if(x.value&&(x.value<SEAS[0]||x.value>SEAS[1])){ x.value=x.value<SEAS[0]?SEAS[0]:SEAS[1]; } });
  const n=document.getElementById('fNote'); if(n){ n.textContent=(NUM.df||NUM.imp||NUM.dl||F.front)?t('transits simples et passages de la GTR masqués (pas de valeur pour ce filtre)'):''; } return !bad; }
let fT=null; const fRef=()=>{ clearTimeout(fT); fT=setTimeout(()=>{ readNum(); refresh(); },350); };
document.querySelectorAll('.fNum').forEach(x=>x.oninput=fRef); fFrom.onchange=fTo.onchange=fRef;
document.getElementById('fFront').onclick=ev=>{ F.front=!F.front; ev.currentTarget.classList.toggle('on',F.front); readNum(); refresh(); };
if(MARS) document.querySelectorAll('.jOnly').forEach(x=>x.style.display='none');
readNum();
const dayKey=ts=>loc(ts).d.toISOString().slice(0,10);   /* date du début, dans le fuseau affiché */
const inR=(v,r)=>!r||(v!=null&&!Number.isNaN(v)&&(r[0]==null||v>=r[0])&&(r[1]==null||v<=r[1]));
const dlOf=e=>(e.hidp||e.dl===undefined)?null:e.dl;

function computeShown(){
  const S=EV.filter(e=>pass(e)); const set=new Set(S); for(const e of EV) e.tw=false;
  if(F.vis==='night') for(const e of EV){ if((e.k==='OC'||e.k==='EC') && !set.has(e) && e.v.twil && !e.v.night && pass(e,true)){ e.tw=true; S.push(e); } }
  return S;
}
/* éclipse puis occultation réunies : la ligne est observable si l'une des deux parties l'est (souvent seule l'émersion se voit) */
function evV(e){ if(e.k==='JE'&&e._jo&&e._jo.v&&jeComb()){ const r=v=>v.night?3:v.twil?2:v.up?1:0; return r(e._jo.v)>r(e.v)?e._jo.v:e.v; } return e.v; }
function pass(e,noVis){
  if(!F.types.has(e.k==='GTR'?(isObj(e.f)?'OBJ':(e.f||'GTR')):e.k)) return false;   // un seul filtre pour tous les objets personnalisés
  if(e.k==='DT' && !e.cats.some(c=>F.dt.has(c))) return false;
  if(e.k==='JO' && e._je && jeComb()) return false;
  if(e.comb || e._part){ const both=F.types.has('SE')&&F.types.has('SO'); if(e.comb?!both:both) return false; }   // Saturne : éclipse puis occultation réunies seulement quand les deux cases sont cochées   // déjà dans la ligne « éclipse puis occultation » (les deux cases cochées)
  for(const s of sats(e)) if(F_SATS.includes(s)&&!F.sats.has(s)) return false;   // Saturne : Japet sans case, toujours listé
  if(!noVis&&!(MARS&&e.f==='KEY')&&e.k!=='DR'){   // dates remarquables (Saturne) : un état ou un instant, pas un phénomène à observer à son heure → jamais écartées par la visibilité
  const V=evV(e);
  if(F.vis==='night' && !V.night) return false;
  if(F.vis==='up' && !V.up) return false;
  if(F.vis==='twil' && !V.twil) return false; }
  if(FOCUS){ if(e.t2<FOCUS.a||e.t1>FOCUS.b) return false; }
  else {
    if(F.future && futOn() && e.t2<NOW) return false;   /* « à venir » seulement quand le calendrier affiché contient aujourd'hui */
    const dk=dayKey(e.t1); if(!(fFrom.value&&fTo.value&&fFrom.value>fTo.value)){ if(fFrom.value&&dk<fFrom.value) return false; if(fTo.value&&dk>fTo.value) return false; } }
  if(!inR(e.dur,NUM.dur)||!inR(e.df,NUM.df)||!inR(e.imp,NUM.imp)||!inR(dlOf(e),NUM.dl)) return false;
  if(F.front&&!(dlOf(e)!=null&&e.dl<0)) return false;
  return true;
}

/* ---------- tableau ---------- */
function sgnMin(ms){ const m=ms/60000; return (m>=0?'+':'−')+nf(Math.abs(m),1)+' min'; }
function srcCell(e){ if(e.e5) return `IMCCE<br><span title="${t('Écart de mon calcul E5 sur l’heure de début')}">E5 ${sgnMin(e.e5[0]-e.t1)}</span>`; return e.src; }
function e5Fact(e){
  if(!e.e5) return e.src==='IMCCE' && (e.k==='OC'||e.k==='EC'||e.k==='TR') ? fact(t('Vérification par mon calcul (E5)'),t('non retrouvé')) : '';
  return fact(t('Vérification par mon calcul (E5)'),`${t('début')} ${fTU(e.e5[0],1)} <span class="small">(${sgnMin(e.e5[0]-e.t1)})</span><br>${t('fin')} ${fTU(e.e5[1],1)} <span class="small">(${sgnMin(e.e5[1]-e.t2)})</span>${e.e5.length>2?`<br>${t('impact')} ${nf(e.e5[2],2)} <span class="small">(IMCCE ${nf(e.imp,2)})</span>`:''}`); }
const SORTS=['t1','dur','df','imp','dl'], SDEF={t1:1,dur:-1,df:-1,imp:1,dl:1};   /* premier sens : chronologique, plus longs, plus fortes chutes, plus centraux, devant le disque d’abord */
let sortKey=(PF&&SORTS.includes(PF.sk))?PF.sk:'t1', sortDir=(PF&&PF.sk&&SORTS.includes(PF.sk)&&PF.sd)||1, shown=[];
function saveF(){ try{ const num={}; for(const k in FN) num[k]=FN[k].map(id=>document.getElementById(id).value); const zoomV=document.getElementById('zoom').value; sessionStorage.setItem(FKEY,JSON.stringify({types:[...F.types],dt:[...F.dt],sats:[...F.sats],vis:F.vis,future:F.future,front:F.front,num,from:fFrom.value,to:fTo.value,sk:sortKey,sd:sortDir,zoom:document.getElementById('zoom').value,focus:(typeof FOCUS!=='undefined'&&FOCUS)?{today:!!FOCUS.today,next:!!FOCUS.next,zv:FOCUS.zv||'custom',a:FOCUS.a,b:FOCUS.b,nd:FOCUS.nd}:null})); const o=JSON.parse(sessionStorage.getItem(FKEY)); localStorage.setItem(FKEY,JSON.stringify({zoom:o.zoom,focus:o.focus})); }catch(_){} }
function setSort(k,d){ if(!SORTS.includes(k)) return; if(d) sortDir=d; else if(sortKey===k) sortDir=-sortDir; else { sortKey=k; sortDir=SDEF[k]; } renderTable(); saveF(); }
document.querySelectorAll('#tbl th[data-s]').forEach(th=>{ th.title=t('Trier'); th.onclick=()=>setSort(th.dataset.s); });
document.getElementById('sortSel').onchange=e=>{ sortKey=e.target.value; sortDir=SDEF[sortKey]; renderTable(); saveF(); };
document.getElementById('sortDirB').onclick=()=>setSort(sortKey,-sortDir);
document.getElementById('sortChrono').onclick=ev=>{ ev.preventDefault(); sortKey='t1'; sortDir=1; renderTable(); saveF(); };
document.getElementById('fReset').onclick=ev=>{ ev.preventDefault();
  F.types=new Set(F_TYPES); F.dt=new Set(F_DT); F.sats=new Set(F_SATS); F.vis=SUN_SAVED?'night':visFromSun(SUNMAX); F.future=true; F.front=false;
  syncChips('fType',F.types,x=>x); syncChips('fDT',F.dt,x=>x); syncChips('fSat',F.sats,x=>+x);
  document.getElementById('fVis').value=F.vis; document.getElementById('fFuture').classList.add('on'); document.getElementById('fFront').classList.remove('on');
  document.querySelectorAll('.fNum').forEach(x=>x.value=''); fFrom.value=SEAS[0]; fTo.value=SEAS[1]; sortKey='t1'; sortDir=1;
  try{ sessionStorage.removeItem(FKEY); }catch(_){} readNum(); refresh(); };
function renderTable(){ try{ updMini(); }catch(_){}

  const kf={t1:e=>e.t1, dur:e=>e.dur, df:e=>e.df, imp:e=>e.imp, dl:dlOf}, f=kf[sortKey]||(e=>e.t1);
  shown.sort((x,y)=>{ const a=f(x),b=f(y), na=a==null||Number.isNaN(a), nb=b==null||Number.isNaN(b); if(na||nb) return na&&nb?x.t1-y.t1:na?1:-1;   /* valeurs manquantes toujours en fin de liste */
    return (a<b?-1:a>b?1:0)*sortDir || x.t1-y.t1; });
  document.querySelectorAll('#tbl th[data-s]').forEach(th=>{ th.classList.toggle('srt-a',th.dataset.s===sortKey&&sortDir>0); th.classList.toggle('srt-d',th.dataset.s===sortKey&&sortDir<0); });
  document.getElementById('sortSel').value=sortKey; document.getElementById('sortDirB').textContent=sortDir>0?'▲':'▼';
  document.getElementById('sortInfo').style.display=(sortKey!=='t1'||sortDir!==1)?'':'none';
  const rows=shown.map(e=>{
    const tag=e.f?`<span class="tag t-${e.f}">${ftag(e.f)}</span>`:`<span class="tag t-${e.k}">${t(({OC:'Occultation',EC:'Éclipse',DT:'Double transit',TR:e.sat&&e.sh?'Ombre':'Transit',GTR:'GTR',JE:'Éclipse par Jupiter',JO:'Occultation par Jupiter',SE:'Éclipse par Saturne',SO:'Occultation par Saturne',AN:'Anneaux',DR:'Date remarquable'})[e.k]||e.k)}</span>`;
    const dist = e.dc===undefined?'—':`${t('{0} du centre',nf(e.dc,0)+'″')}<br><span class="small">${e.hidp?t('partiellement masqué par Jupiter'):e.dl<0?nf(e.dl,0)+'″ · '+t('devant le disque'):t('à {0} du bord',nf(e.dl,0)+'″')}</span>`;
    return `<tr data-id="${e.id}" class="${e.t2<NOW?'past':''}${e.tw?' tw':''}">
      <td class="c-main nowrap"><b>${fDate(dT1(e))}</b><br>${isJ(e)?jvRg(e):e.k==='DR'&&DRST.has(e.dk)?'':dT1(e)===dT2(e)?t('à {0}',fTime(dT1(e)))+uT(dT1(e)):fRg(dT1(e),dT2(e))}</td>
      <td>${tag} ${titleHTML(e)}${isJ(e)&&jv(e).comb?'<div class="small">'+jeSteps(e)+'</div>':''}${(e.mutIn&&e.mutIn.length)?`<div class="mutin">${e.mutIn.map(m=>`+ <span class="tag t-${m.k}">${m.k==='OC'?t('Occultation'):t('Éclipse')}</span> <a href="#" data-open="${lk(m)}">${title(m)}</a> ${fTime(dT1(m))}–${fTime(dT2(m))} · ${nf(m.df,0)} % · <span class="tag ${m.v.c}">${m.v.t}</span>`).join('<br>')}</div>`:''}${e.hidp?`<div class="mutin twnote">⚠ ${hidTxt(e)}</div>`:''}${e.tw?`<div class="mutin twnote">${t('au crépuscule nautique : hors du filtre « de nuit », affiché à titre indicatif')}</div>`:''}${e.inDT?`<div class="mutin">${t('pendant un {0}',`<a href="#" data-open="${e.inDT.id}">${t('double transit')}</a>`)}</div>`:''}${e.k!=='GTR'&&seqWorth(e)?`<div class="mutin"><a href="#" data-seq="${e.id}">▶ ${t('séquence de la nuit')}</a></div>`:''}</td>
      <td data-l="${t('Durée')}" class="nowrap">${isJ(e)?fDur((dT2(e)-dT1(e))/60000):e.dur?fDur(e.dur):'—'}</td>
      <td data-l="${t('Chute d’éclat')}">${e.df===undefined?'—':nf(e.df,0)+' %'+(e.dm!==undefined?`<div class="small">Δm ${nf(e.dm,2)}</div>`:'')}</td>
      <td data-l="${t('Impact')}">${e.imp===undefined?'—':nf(e.imp,2)}</td>
      <td data-l="${t('Distance à Jupiter')}">${dist}</td>
      <td data-l="${t('Visibilité')}"><span class="tag ${evV(e).c}">${evV(e).t}</span><div class="small">${t('Jupiter {0}° · Soleil {1}°',nf((evV(e)===e.v?e:e._jo).jup[1],0),nf((evV(e)===e.v?e:e._jo).sun[1],0))}</div></td>
      <td data-l="${t('Source')}" class="nowrap"><span class="small">${srcCell(e)}</span></td></tr>`;
  });
  const tb=document.querySelector('#tbl tbody');
  tb.innerHTML=rows.join('')||`<tr><td colspan="8" class="small">${t('Aucun événement ne correspond aux filtres.')}</td></tr>`;
  tb.querySelectorAll('tr[data-id]').forEach(tr=>tr.onclick=()=>openDetail(EV[+tr.dataset.id]));
  tb.querySelectorAll('a[data-open]').forEach(a=>a.onclick=ev=>{ ev.preventDefault(); ev.stopPropagation(); openDetail(LK[+a.dataset.open]); });
  tb.querySelectorAll('a[data-seq]').forEach(a=>a.onclick=ev=>{ ev.preventDefault(); ev.stopPropagation(); openDetail(EV[+a.dataset.seq],'seq'); });
  const ntw=shown.filter(e=>e.tw).length, nn=shown.length-ntw;
  document.getElementById('count').textContent=' — '+(nn>1?t('{0} événements',nn):t('{0} événement',nn))+(ntw?' '+t('(+ {0} au crépuscule nautique, en retrait)',ntw):'');
}

