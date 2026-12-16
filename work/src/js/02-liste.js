/* ---------- filtres ---------- */
const F={types:new Set(MARS?['SYR','OLY','CRU','CRN','KEY','ALR']:['OC','EC','DT']),dt:new Set(['ombres','satellites','mixte','triple']),sats:new Set([1,2,3,4]),vis:'night',future:true,from:null,to:null,df:0};
function chipGroup(id,set,conv){
  document.querySelectorAll('#'+id+' .chip').forEach(ch=>ch.addEventListener('click',()=>{
    const v=conv(ch.dataset.v);
    if(v==='OBJ'&&!SPOTS.OBJ){ const d=document.getElementById('spotDet'); d.open=true; d.scrollIntoView({behavior:'smooth',block:'start'}); setTimeout(()=>document.getElementById('obName').focus({preventScroll:true}),400); return; } if(set.has(v)){set.delete(v);ch.classList.remove('on');}else{set.add(v);ch.classList.add('on');} refresh();
  }));
}
let PF=null; try{ PF=JSON.parse(localStorage.getItem(MARS?'pevMarsFilters':'phemuFilters')||'null'); }catch(_){}
if(PF){ try{ if(PF.types){ F.types.clear(); PF.types.forEach(v=>F.types.add(v)); } if(PF.dt){ F.dt.clear(); PF.dt.forEach(v=>F.dt.add(v)); } if(PF.sats){ F.sats.clear(); PF.sats.forEach(v=>F.sats.add(+v)); }
  if(PF.vis) F.vis=PF.vis; if(typeof PF.future==='boolean') F.future=PF.future; if(PF.df!==undefined) F.df=+PF.df; }catch(_){} }
function syncChips(id,set,conv){ document.querySelectorAll('#'+id+' .chip').forEach(ch=>ch.classList.toggle('on',set.has(conv(ch.dataset.v)))); }
syncChips('fType',F.types,x=>x); syncChips('fDT',F.dt,x=>x); syncChips('fSat',F.sats,x=>+x);
if(!SUN_SAVED) F.vis=visFromSun(SUNMAX); // tant que le réglage du Soleil n'a pas été choisi, le filtre suit sa valeur par défaut
document.getElementById('fVis').value=F.vis; document.getElementById('fDf').value=String(F.df); document.getElementById('fFuture').classList.toggle('on',F.future);
chipGroup('fType',F.types,x=>x); chipGroup('fDT',F.dt,x=>x); chipGroup('fSat',F.sats,x=>+x);
document.getElementById('fVis').onchange=e=>{F.vis=e.target.value;refresh();};
document.getElementById('fDf').onchange=e=>{F.df=+e.target.value;refresh();};
const fut=document.getElementById('fFuture'); fut.onclick=()=>{F.future=!F.future;fut.classList.toggle('on',F.future);refresh();};
const fFrom=document.getElementById('fFrom'), fTo=document.getElementById('fTo');
// listes des mois de la saison, nommés dans la langue de la page (le sélecteur natif de mois suivrait la langue du navigateur)
{ const MF=new Intl.DateTimeFormat(LOCALE,{month:'long',year:'numeric',timeZone:'UTC'}); let o='';
  for(let y=2026,m=(MARS?9:4);y<2027||(y===2027&&m<=(MARS?5:7));m++){ if(m>11){ m=0; y++; } const v=y+'-'+String(m+1).padStart(2,'0'); let n=MF.format(Date.UTC(y,m,15)); n=n.charAt(0).toUpperCase()+n.slice(1); o+=`<option value="${v}">${n}</option>`; }
  fFrom.innerHTML=fTo.innerHTML=o; }
fFrom.value=MARS?'2026-10':'2026-05'; fTo.value=MARS?'2027-06':'2027-08';
if(PF){ if(PF.from) fFrom.value=PF.from; if(PF.to) fTo.value=PF.to; }
if(!fFrom.value) fFrom.value=MARS?'2026-10':'2026-05'; if(!fTo.value) fTo.value=MARS?'2027-06':'2027-08';
function monthTs(v,end){ if(!v) return null; const [y,m]=v.split('-').map(Number); return end?Date.UTC(y,m,1):Date.UTC(y,m-1,1); }
fFrom.onchange=fTo.onchange=()=>refresh();

function computeShown(){
  const S=EV.filter(e=>pass(e)); const set=new Set(S); for(const e of EV) e.tw=false;
  if(F.vis==='night') for(const e of EV){ if((e.k==='OC'||e.k==='EC') && !set.has(e) && e.v.twil && !e.v.night && pass(e,true)){ e.tw=true; S.push(e); } }
  return S;
}
function pass(e,noVis){
  if(!F.types.has(e.k==='GTR'?(e.f||'GTR'):e.k)) return false;
  if(e.k==='DT' && !e.cats.some(c=>F.dt.has(c))) return false;
  for(const s of sats(e)) if(!F.sats.has(s)) return false;
  if(!noVis&&!(MARS&&e.f==='KEY')){
  if(F.vis==='night' && !e.v.night) return false;
  if(F.vis==='up' && !e.v.up) return false;
  if(F.vis==='twil' && !e.v.twil) return false; }
  if(FOCUS){ if(e.t2<FOCUS.a||e.t1>FOCUS.b) return false; }
  else {
    if(F.future && e.t2<NOW) return false;
    const a=monthTs(fFrom.value), b=monthTs(fTo.value,true);
    if(a && e.t2<a) return false; if(b && e.t1>=b) return false; }
  if(F.df>0 && (e.df===undefined || e.df<F.df)) return false;
  return true;
}

/* ---------- tableau ---------- */
function sgnMin(ms){ const m=ms/60000; return (m>=0?'+':'−')+nf(Math.abs(m),1)+' min'; }
function srcCell(e){ if(e.e5) return `IMCCE<br><span title="${t('Écart de mon calcul E5 sur l’heure de début')}">E5 ${sgnMin(e.e5[0]-e.t1)}</span>`; return e.src; }
function e5Fact(e){
  if(!e.e5) return e.src==='IMCCE' && (e.k==='OC'||e.k==='EC'||e.k==='TR') ? fact(t('Vérification par mon calcul (E5)'),t('non retrouvé')) : '';
  return fact(t('Vérification par mon calcul (E5)'),`${t('début')} ${fTime(e.e5[0],1)} <span class="small">(${sgnMin(e.e5[0]-e.t1)})</span><br>${t('fin')} ${fTime(e.e5[1],1)} <span class="small">(${sgnMin(e.e5[1]-e.t2)})</span>${e.e5.length>2?`<br>${t('impact')} ${nf(e.e5[2],2)} <span class="small">(IMCCE ${nf(e.imp,2)})</span>`:''}`); }
let sortKey=(PF&&PF.sk)||'t1', sortDir=(PF&&PF.sd)||1, shown=[];
function saveF(){ try{ localStorage.setItem(MARS?'pevMarsFilters':'phemuFilters',JSON.stringify({types:[...F.types],dt:[...F.dt],sats:[...F.sats],vis:F.vis,future:F.future,df:F.df,from:fFrom.value,to:fTo.value,sk:sortKey,sd:sortDir,zoom:document.getElementById('zoom').value,focus:(typeof FOCUS!=='undefined'&&FOCUS)?{today:!!FOCUS.today,next:!!FOCUS.next,zv:FOCUS.zv||'custom',a:FOCUS.a,b:FOCUS.b,nd:FOCUS.nd}:null})); }catch(_){} }
document.querySelectorAll('#tbl th').forEach(th=>th.onclick=()=>{ const k=th.dataset.s; if(sortKey===k) sortDir=-sortDir; else {sortKey=k;sortDir=1;} renderTable(); saveF(); });
function renderTable(){ try{ updMini(); }catch(_){}

  const kf={k:e=>e.k, src:e=>e.src, vis:e=>-e.vis, df:e=>e.df===undefined?-1:e.df, imp:e=>e.imp===undefined?9:e.imp, dc:e=>e.dc===undefined?-1:e.dc};
  const f=kf[sortKey]||(e=>e[sortKey]);
  shown.sort((x,y)=>{const a=f(x),b=f(y); return (a<b?-1:a>b?1:0)*sortDir || x.t1-y.t1;});
  const rows=shown.map(e=>{
    const tag=e.f?`<span class="tag t-${e.f}">${ftag(e.f)}</span>`:`<span class="tag t-${e.k}">${t(({OC:'Occultation',EC:'Éclipse',DT:'Double transit',TR:'Transit',GTR:'GTR',JE:'Éclipse par Jupiter'})[e.k])}</span>`;
    const dist = e.dc===undefined?'—':`${nf(e.dc,0)}″ <span class="small">(${t('limbe')} ${e.dl<0?t('devant le disque'):nf(e.dl,0)+'″'})</span>`;
    return `<tr data-id="${e.id}" class="${e.t2<NOW?'past':''}${e.tw?' tw':''}">
      <td class="c-main nowrap"><b>${fDate(dT1(e))}</b><br>${e.t1===e.t2?t('à {0}',fTime(dT1(e))):fTime(dT1(e))+' → '+fTime(dT2(e))} <span class="small">(${fUT(dT1(e))})</span></td>
      <td>${tag} ${titleHTML(e)}${(e.mutIn&&e.mutIn.length)?`<div class="mutin">${e.mutIn.map(m=>`+ <span class="tag t-${m.k}">${m.k==='OC'?t('Occultation'):t('Éclipse')}</span> <a href="#" data-open="${m.id}">${title(m)}</a> ${fTime(dT1(m))}–${fTime(dT2(m))} · ${nf(m.df,0)} % · <span class="tag ${m.v.c}">${m.v.t}</span>`).join('<br>')}</div>`:''}${e.hidp?`<div class="mutin twnote">⚠ ${hidTxt(e)}</div>`:''}${e.tw?`<div class="mutin twnote">${t('au crépuscule nautique : hors du filtre « de nuit », affiché à titre indicatif')}</div>`:''}${e.inDT?`<div class="mutin">${t('pendant un {0}',`<a href="#" data-open="${e.inDT.id}">${t('double transit')}</a>`)}</div>`:''}${e.k!=='GTR'&&seqWorth(e)?`<div class="mutin"><a href="#" data-seq="${e.id}">▶ ${t('séquence de la nuit')}</a></div>`:''}</td>
      <td data-l="${t('Durée')}" class="nowrap">${e.dur?fDur(e.dur):'—'}</td>
      <td data-l="${t('Chute d’éclat')}">${e.df===undefined?'—':nf(e.df,0)+' %'+(e.dm!==undefined?`<div class="small">Δm ${nf(e.dm,2)}</div>`:'')}</td>
      <td data-l="${t('Impact')}">${e.imp===undefined?'—':nf(e.imp,2)}</td>
      <td data-l="${t('Distance à Jupiter')}">${dist}</td>
      <td data-l="${t('Visibilité')}"><span class="tag ${e.v.c}">${e.v.t}</span><div class="small">${t('Jupiter {0}° · Soleil {1}°',nf(e.jup[1],0),nf(e.sun[1],0))}</div></td>
      <td data-l="${t('Source')}" class="nowrap"><span class="small">${srcCell(e)}</span></td></tr>`;
  });
  const tb=document.querySelector('#tbl tbody');
  tb.innerHTML=rows.join('')||`<tr><td colspan="8" class="small">${t('Aucun événement ne correspond aux filtres.')}</td></tr>`;
  tb.querySelectorAll('tr[data-id]').forEach(tr=>tr.onclick=()=>openDetail(EV[+tr.dataset.id]));
  tb.querySelectorAll('a[data-open]').forEach(a=>a.onclick=ev=>{ ev.preventDefault(); ev.stopPropagation(); openDetail(EV[+a.dataset.open]); });
  tb.querySelectorAll('a[data-seq]').forEach(a=>a.onclick=ev=>{ ev.preventDefault(); ev.stopPropagation(); openDetail(EV[+a.dataset.seq],'seq'); });
  const ntw=shown.filter(e=>e.tw).length, nn=shown.length-ntw;
  document.getElementById('count').textContent=' — '+(nn>1?t('{0} événements',nn):t('{0} événement',nn))+(ntw?' '+t('(+ {0} au crépuscule nautique, en retrait)',ntw):'');
}

