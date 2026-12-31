
/* ---------- Planetary Events : sélecteur, panneaux propres à Mars ---------- */
(()=>{ try{ const sw=sessionStorage.getItem('pevSw')==='1'; sessionStorage.removeItem('pevSw'); const nv=(performance.getEntriesByType&&performance.getEntriesByType('navigation')[0]||{}).type; if(!sw&&nv!=='reload'&&nv!=='back_forward'){ sessionStorage.removeItem('pevT_jupiter'); sessionStorage.removeItem('pevT_mars'); sessionStorage.removeItem('pevT_saturne'); } }catch(_){} })();
(()=>{ const q=new URLSearchParams(location.search); q.delete('t'); for(const [id,p] of [['pJ','jupiter'],['pM','mars'],['pS','saturne']]){ const a=document.getElementById(id); if(!a) continue; q.set('planet',p==='saturne'?'saturn':p); a.href='?'+q.toString(); a.onclick=ev=>{ /* chaque planète retrouve, pendant la session (onglet), la nuit et l’heure qu’on y avait laissées ; sinon sa nuit en cours */ const u=new URLSearchParams(location.search); try{ sessionStorage.setItem('pevT_'+PLANET,u.get('t')||''); sessionStorage.setItem('pevSw','1'); }catch(_){} let tp=''; try{ tp=sessionStorage.getItem('pevT_'+p)||''; }catch(_){} if(p===PLANET) tp=u.get('t')||''; if(tp) u.set('t',tp); else u.delete('t'); u.set('planet',p); ev.preventDefault(); location.href='?'+u.toString().replace(/%3A/g,':'); }; a.classList.toggle('on',PLANET===p); const PN={es:['Júpiter','Marte','Saturno'],it:['Giove','Marte','Saturno'],pt:['Júpiter','Marte','Saturno'],ja:['木星','火星','土星'],zh:['木星','火星','土星']}[LANG]; if(PN) a.textContent=PN[p==='mars'?1:p==='saturne'?2:0]; }
  document.body.classList.toggle('mars',MARS);
  if(!MARS) return;
  document.getElementById('campPanel').style.display='';
  { const wx=document.getElementById('wxPanel'), cp=document.getElementById('campPanel'); if(wx&&cp) cp.after(wx); }   // météo des prochaines nuits sous le bulletin de la campagne, avant la sélection
  try{ document.getElementById('metaDesc').setAttribute('content',M_('Mars : phase, face nocturne, méridien central et zone à aurores, avec la campagne d’observation des aurores. Animations et météo, 9 langues.')); const cl=document.querySelector('link[rel=canonical]'); if(cl){ const lp=new URLSearchParams(location.search).get('lang'); cl.href='https://planetary-events.github.io/?planet=mars'+(lp&&LANGS[lp]?'&lang='+lp:''); } }catch(_){}
  // « Mars cette nuit » : globe animé de la nuit choisie
  const mn={A:null,w:null,play:null,range:pevRgGet('mars')}, mnCv=document.getElementById('mnCv'), mnSl=document.getElementById('mnSl');
  const mnIso=A=>{ const d=new Date(A+3600000+tzOff(A+3600000)*3600000); return d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0')+'-'+String(d.getUTCDate()).padStart(2,'0'); };
  function mnLayout(mob){ const P=document.getElementById('mnPanel'), info=document.getElementById('mnInfo'), g=P.querySelector('.mngrid'); const wx=P.querySelector('[data-mt=mn_wx]'), alt=document.getElementById('mnAlt').parentNode; const rt=document.getElementById('mnRight'), ph=document.getElementById('mnPhB'), g2=P.querySelector('.mngrid2');
    if(mob&&info.parentNode===rt){ P.appendChild(info); P.appendChild(wx); } else if(!mob&&info.parentNode!==rt){ rt.insertBefore(info,rt.firstChild); P.insertBefore(wx,alt); }
    /* ordinateur : « Phase et face nocturne » sous les cases, à droite du globe (comme « Configuration générale » pour Jupiter), et le méridien central des formations en pleine largeur */
    if(mob&&ph.parentNode!==g2){ g2.appendChild(ph); g2.style.gridTemplateColumns=''; } else if(!mob&&ph.parentNode!==rt){ rt.appendChild(ph); g2.style.gridTemplateColumns='1fr'; }
    P.classList.toggle('mnMob',mob); }
  function mnUrl(){ try{ pevSetUrl('mars',mn.w[0]+(mn.w[1]-mn.w[0])*(+document.getElementById('mnSl').value)/1000); }catch(_){} }
  function mnHead(){ if(mn.A==null) return; const tn=mn.A===tonightStart(), h=document.getElementById('mnH'), b=document.getElementById('mnNow');
    h.innerHTML=tn?((MI[LANG]&&MI[LANG].mn_h)||'Mars cette nuit'):''+M_('Mars, soirée du {0}',pevEveDate(mn.A)); b.style.display=''; b.style.visibility=tn?'hidden':''; { const o=document.getElementById('mnOut'), out=mOut(mn.A+DAY/2); o.style.display=out?'':'none'; o.textContent=out?M_('Saison {0}',seasonOf('mars',mn.A+DAY/2))+' — '+M_('Hors saison 2026-2027 : aspect de Mars calculé (orientation, phase, méridien central, formations), sans bulletin COMEA ni liste des phénomènes de la saison.'):''; } b.textContent='↺ '+t('Cette nuit'); b.title=t('Revenir à la nuit en cours'); }
  /* largeur de la frise et du graphique de hauteur : 24 h ou la fenêtre « Mars observable » ± 30 min */
  function mnSpan(){ return mn.range==='24'?[mn.A,mn.A+DAY]:[mn.w[0]-1800000,mn.w[1]+1800000]; }
  function mnSet(A,keepNow){ A=pevClamp('mars',A,'mn'); mn.A=A; tonNight('mars',A); mn.w=(()=>{ let ow=obsWin({tm:A+DAY/2}); if(!ow) return [A+6*3600000,A+18*3600000]; 
    mn.w0=ow.slice(); { const v=altOf(ow[1]+5*60000); mn.why= v.s>sunLim()-0.01 ? (SUNMAX===0?M_('lever du jour'):M_('Soleil à {0}°',String(SUNMAX).replace('-','−'))) : M_('Mars à {0}°',JMIN); } return ow; })(); if(mn.range==='24') mn.w=[A,A+DAY]; /* fenêtre : Mars au-dessus de la hauteur minimale et Soleil sous la limite choisie (Paramètres d’observation) */ pevDateSet(document.getElementById('mnDate'),mnIso(A)); mnAlertUpd(); if(!keepNow){ const now=Date.now(); mnSl.value=(now>=mn.w[0]&&now<=mn.w[1])?Math.round((now-mn.w[0])/(mn.w[1]-mn.w[0])*1000):0; } }   /* sans dessiner (le lecteur commun redessine) */
  function mnKey(){ return mn.A==null?null:cmNightKey(mn.A); } window.mnSel=mnKey;
  /* conditions favorables (hypothèses de l’équipe, formulation prudente) : nuages = Soleil calme + côté matin ; aurores = vent solaire fort ou CME */
  function mnFav(d){ const mid=mn.A+DAY/2; if(mOut(mid)) return ''; const tip=M_('Hypothèses de l’équipe de la campagne. Aucune aurore martienne n’a encore été détectée depuis la Terre ; la raie verte a été vue une seule fois, depuis le sol de Mars, par le rover Perseverance.'), morn=mGeo(mid).LT<12, calm=d?d.l==='calm':null, aur=!!(d&&(d.l==='high'||d.c));
    const ok=v=>v===true?'<b style="color:#4fd18b">✓</b>':v===false?'<span style="color:var(--muted)">✗</span>':'', n=(calm===true)+(morn?1:0); let h='';
    if(n>0){ const det=`${M_('Soleil calme')} ${calm==null?'<span style="color:var(--muted)">('+M_('bulletin non disponible pour cette nuit')+')</span>':ok(calm)} · ${M_('côté matin')} ${ok(morn)}${morn?'':' <span style="color:var(--muted)">'+M_('(visible après l’opposition du 19 février 2027)')+'</span>'}`;
      h+=`<div class="mnFav" title="${tip}">☁ <b>${M_('Nuages d’altitude')}</b> : ${n===2?M_('conditions favorables (Soleil calme et côté matin)'):M_('conditions en partie favorables')+' — '+det}</div>`; }
    if(aur) h+=`<div class="mnFav" title="${tip}">✦ <b>${M_('Aurores')}</b> : ${M_('conditions favorables (vent solaire fort ou CME attendue)')}</div>`;
    return h; }
  function mnAlertUpd(){ const el=document.getElementById('mnAlert'); if(mn.A==null){ el.style.display='none'; return; }
    const has=!!(COMEA&&COMEA.days), d=has?COMEA.days[mnKey()]:null; el.style.display='';
    el.innerHTML=(!has?'':d?`${M_('Niveau d’alerte aurore (COMEA) :')} <a href="#" class="mnBullGo" title="${M_('Voir le bulletin d’alerte')}">${cmBadge(d,true)}</a>${d.p?' · <span style="color:var(--muted)">'+M_('prévision d’après la rotation solaire précédente')+'</span>':''}${d.c?' · <b>'+M_('arrivée possible d’une CME (±24 h)')+'</b>':''}`:`${M_('Niveau d’alerte aurore (COMEA) :')} <span style="color:var(--muted)">${M_('date hors de la période du bulletin')}</span>`)+mnFav(d);
    if(!el.textContent.trim()) el.style.display='none';
    { const a=el.querySelector('.mnBullGo'); if(a) a.onclick=ev=>{ ev.preventDefault(); const bd=document.getElementById('bullDet'); if(bd){ bd.open=true; bd.scrollIntoView({behavior:'smooth',block:'start'}); } }; }
    document.querySelectorAll('#bullBox li[data-k]').forEach(li=>li.classList.toggle('night',li.dataset.k===mnKey())); }
  window.mnAlertUpd=mnAlertUpd;
  watchCv(['mnCv','mnTl','mnPh','mnAlt'],()=>{ if(mn.A!=null) mnDraw(); }); /* redessin si la largeur change (pas d’image étirée) */
  window.mnGoQ=A=>{ mnStopPlay(); mnSet(A); mnDraw(); mnUrl(); }; window.mnRefresh=()=>{ if(mn.A!=null){ mnSet(mn.A); mnDraw(); } };
  window.mnGo=A=>{ window.mnGoQ(A); document.getElementById('mnPanel').scrollIntoView({behavior:'smooth',block:'start'}); };
  function mnDraw(){ if(mn.A==null) return; mnHead(); if(!TEX.m&&(mn.tries=(mn.tries||0)+1)<40) setTimeout(mnDraw,250); const ts=mn.w[0]+(mn.w[1]-mn.w[0])*(+mnSl.value)/1000, v=altOf(ts), aa=jupAltAz(ts), g=mGeo(ts), cr=mCrust(g), fd=mFiltDisp(v.j);
    const mob=document.body.classList.contains('mobile'); mnLayout(mob);
    if(mob){ const sh=document.querySelector('#mnPanel .mnslider').offsetHeight, av=Math.max(420,innerHeight-sh-12), cw=mnCv.clientWidth||340;
      mGlobe(mnCv,ts,Math.round(Math.min(cw,av*0.37))); mTimeline(document.getElementById('mnTl'),ts,mnSpan(),Math.round(av*0.21)); mPhase(document.getElementById('mnPh'),ts,Math.round(av*0.15),1); drawAlt({tm:mn.A+DAY/2,t1:mn.A,t2:mn.A+DAY,k:'GTR'},ts,'mnAlt',mnSpan(),Math.round(av*0.19)); }
    else { // ordinateur : le globe ne dépasse pas la hauteur de l’écran sous son bord supérieur (page en haut), minimum 380 px
      const top=mnCv.getBoundingClientRect().top-document.getElementById('mnPanel').getBoundingClientRect().top, av=innerHeight-top-14; { const H0=Math.round(Math.min(Math.min(520,mnCv.clientWidth||480)*0.92,Math.max(380,av))); mGlobe(mnCv,ts,Math.min(H0,FITH.mn??H0)); pevFit('mn',H0,mnDraw); }
    mTimeline(document.getElementById('mnTl'),ts,mnSpan()); mPhase(document.getElementById('mnPh'),ts,140); drawAlt({tm:mn.A+DAY/2,t1:mn.A,t2:mn.A+DAY,k:'GTR'},ts,'mnAlt',mnSpan()); }
    if(FS.cv===mnCv&&fsMiniOn()){ try{ const H=fsMini._H||200; drawAlt({tm:mn.A+DAY/2,t1:mn.A,t2:mn.A+DAY,k:'GTR'},ts,'fsAlt',mnSpan(),Math.round(H*0.72)); fsInfoSet(document.getElementById('fsAlt')); mTimeline(document.getElementById('fsEv'),ts,mnSpan(),Math.max(88,Math.round(H*0.42))); }catch(e){ console.error(e); } }
    try{ tonCurUpd('mars',ts); }catch(_){}
    pevBand(mnSl,mn.w); pevRgBtn('mnRg',mn.range); { const L=document.getElementById('mnTime'); if(!L.dataset.edit) L.textContent=`${fDate(ts)} ${fTUp(ts,!mn.play&&!(mn.rt&&mn.rt.on))}`+(mn.rt?mn.rt.badge(ts):''); if(mn.rt) pevTimeFit(L,mn.rt.samples(ts)); }
    document.getElementById('mnTitle').textContent='— '+t('nuit du {0} au {1}',fDay(mn.A+3600000),fDay(mn.A+DAY-3600000))+' · '+t('Jupiter observable de {0} à {1}',fTime((mn.w0||mn.w)[0]),fTime((mn.w0||mn.w)[1]))+uRp((mn.w0||mn.w)[0],(mn.w0||mn.w)[1]);   /* même forme que Jupiter et Saturne */
    const it=(b,l)=>`<div><b>${b}</b><span>${l}</span></div>`;
    try{ if(window.msUpd) msUpd(ts); }catch(_){}
    document.getElementById('mnInfo').innerHTML=`<div class="mkv2">${it(nf(v.j,0)+'°',M_('hauteur de Mars (azimut {0}°) · Soleil {1}°',nf(aa.az,0),nf(v.s,0)))}${it(OW(nf(g.CM,1)),M_('méridien central'))}${it(nf(g.k*100,1)+' % · '+nf(g.q,2)+'″',M_('éclairé · défaut d’éclairement'))}${it(nf(g.D,2)+'″',M_('diamètre'))}${it(g.LT>12?M_('Terminateur du soir'):M_('Terminateur du matin')+(mOut(ts)?'':' ☁'),M_('limite jour-nuit visible sur Mars (heure martienne au centre du disque : {0} h)',nf(g.LT,1))+(mOut(ts)?'':' · '+(g.LT>12?M_('côté matin visible après l’opposition du 19 février 2027'):M_('côté où l’équipe s’attend à plus de nuages d’altitude'))))}${it(nf(g.P,1)+'° · '+nf(g.De,1)+'°',M_('angle du pôle nord · latitude du centre'))}<div><b>${M_('Zone à aurores visible côté nuit')}</b><span style="font-weight:700;font-size:14.5px;${crOn(cr).night?'color:var(--ok)':''}">${crOn(cr).night?M_('Oui'):crOn(cr).face?M_('Côté jour, face à la Terre'):cr.vis>0?M_('Côté jour, au bord du disque'):M_('Non visible')}</span></div>${it('Ls '+nf(g.Ls,1)+'°',M_('saison martienne'))}${it(nf(90/MRM*g.D/2,2)+'″ · '+nf(140/MRM*g.D/2,2)+'–'+nf(160/MRM*g.D/2,2)+'″',M_('nuages d’altitude (≈ 90 km) · aurores (140–160 km) au-delà du limbe nocturne'))}${it(nf(mCM(mn.w[0]),0)+'° → '+OW(nf(mCM(mn.w[1]),0)),M_('méridien central pendant la fenêtre'))}${it(nf(g.mag,2)+' · '+nf(g.dist,3)+' '+M_('ua'),M_('magnitude · distance'))}${it(nf(9376/(g.dist*149597870.7)*206265,1)+'″ / '+nf(23463/(g.dist*149597870.7)*206265,1)+'″',M_('élongation max. de Phobos / Deimos'))}</div>`+(()=>{ let cw=null; for(let q=mn.w[0];q<=mn.w[1];q+=10*60000){ if(crOn(mCrust(mGeo(q))).night){ if(!cw) cw=[q,q]; cw[1]=q; } } return `<div class="small" style="margin-top:6px">🟣 `+M_('<b>Zone à aurores</b> visible côté nuit : <b>{0}</b>. C’est la région du sud de Mars au sol fortement magnétique (« champs magnétiques crustaux », Terra Cimmeria et Sirenum) : les aurores martiennes y apparaissent surtout du côté nuit, d’où l’intérêt de l’observer quand elle est à la fois visible depuis la Terre et dans la nuit martienne.',cw?fTime(cw[0])+' – '+fTime(cw[1]):M_('non'))+`</div>`; })()+(fd?`<div class="small" style="margin-top:6px">`+M_('Dispersion (écart à 557,7 nm) :')+' '+fd.map(([l,x])=>`${l} nm ${x>=0?'+':''}${nf(x,2)}″`).join(' · ')+`</div>`:''); }
  document.getElementById('mnPanel').style.display=''; window.mnRedraw=mnDraw; { const b=document.getElementById('mnMag'); b.innerHTML=mMagLabel(); b.onclick=mMagToggle; b.title=M_('Alterner la carte réaliste et la carte du champ magnétique du sol'); } { /* plein écran : même bascule carte réaliste / carte magnétique, utilisable pendant l’animation */ const fb=document.createElement('button'); fb.type='button'; fb.id='fsMag'; fb.className='magBtn'; fb.style.display='none'; fb.innerHTML=mMagLabel(); fb.title=M_('Alterner la carte réaliste et la carte du champ magnétique du sol'); fb.onclick=ev=>{ ev.stopPropagation(); mMagToggle(); try{ fsRedraw(); }catch(_){} }; const sp=document.getElementById('fsSpd'); sp.parentNode.insertBefore(fb,sp.nextSibling); }
  /* lecteur commun (pevNight) : barre de temps, lecture, nuits, date, plage, heure exacte, temps réel */
  mn.ctl=pevNight({P:'mn',pl:'mars',st:mn,set:(A,k)=>mnSet(A,k),draw:mnDraw,sim:(4/60)/1000*12*3600000 /* 48 min par seconde à ×1 */,below:t('Mars sous l’horizon'),
    first:()=>{ const n=Date.now(); let A=nightStartOf(n); const w=obsWin({tm:A+DAY/2}); if(!w||n>w[1]) A+=DAY; return A; }});   /* Mars : la nuit à venir si la fenêtre de ce soir est passée */
  const mnStopPlay=k=>mn.ctl.stop(k);
  PEV_SCR.mars={st:()=>mn,ctl:()=>mn.ctl,P:'mn',draw:mnDraw};
  /* plein écran avec les petits graphiques : Mars décalé vers la droite pour ne pas passer sous eux */
  window.mnDraw=()=>mnDraw();
  window.mnFsShift=()=>{ const S=ZMS.mnCv; if(!S||!S.geo||FS.cv!==mnCv||!fsMiniOn()) return; const G=S.geo, W=(parseFloat(fsMini.style.width)||G.w/3)+24, d=Math.max(0,W-(G.w/2-G.R*S.z)); if(d>0){ S.u=-d/(S.z*G.R); mnDraw(); } }; pevTScrub(document.getElementById('mnAlt'),{pl:'mars'}); pevTScrub(document.getElementById('mnTl'),{pl:'mars'});
  window.addEventListener('resize',()=>{ clearTimeout(mn.r); mn.r=setTimeout(mnDraw,200); });
  setTimeout(()=>{ mn.ctl.init(); mnDraw(); mn.rt.auto(); },0);   /* après l’application du site d’observation */

  const lg=document.querySelector('.legend'); if(lg) lg.innerHTML=(MI[LANG]&&MI[LANG].legend)||__LEG__;
  { const f=document.querySelector('[data-h=foot]'); if(f&&MI[LANG]&&MI[LANG].foot_m) f.innerHTML=MI[LANG].foot_m; }
  document.querySelectorAll('[data-mt]').forEach(el=>{ const k=el.dataset.mt, v=MI[LANG]&&MI[LANG][k]; if(v) el.innerHTML=v; }); tzTitles();
  // textes fixes de la page : Jupiter → Mars
  { const p=PW[LANG]||PW.fr, tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode:n=>(/^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)||n.parentNode.closest('.pswitch,[data-h=mc3]'))?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT}); const L=[]; while(tw.nextNode()) L.push(tw.currentNode); for(const n of L){ if(p[0].test(n.nodeValue)){ p[0].lastIndex=0; n.nodeValue=n.nodeValue.replace(p[0],p[1]); } p[0].lastIndex=0; } }
  const ul=document.querySelector('.methods ul'); if(ul){ /* paragraphes communs à Jupiter et Mars (commandes, barre de temps, écran allumé), repris de la liste de Jupiter */ const sh=['mc3','mc1','mc2','m15','m25','m32'].map(k=>ul.querySelector(`li[data-h="${k}"]`)).filter(Boolean).map(li=>li.cloneNode(true));
    ul.innerHTML=(MI[LANG]&&MI[LANG].mmeth)||__MMETH__; let ref=ul.children[13]; for(const li of sh){ if(ref){ ref.after(li); ref=li; } else ul.appendChild(li); } }
  comeaLoad(); { const bd=document.getElementById('bullDet'); bd.addEventListener('toggle',()=>{ if(bd.open) bullRender(); }); }
  (async()=>{ const box=document.getElementById('ntfyBox');
    try{ const r=await fetch('https://ntfy.comea.space/mars-aurora/json?poll=1&since=7d'); if(!r.ok) throw 0; const L=(await r.text()).trim().split('\n').filter(Boolean).map(l=>JSON.parse(l)).filter(m=>m.event==='message');
      box.innerHTML=L.length?L.slice(-3).reverse().map(m=>`<div class="ntfy"><div class="h">${fDate(m.time*1000)} ${fTime(m.time*1000)}${m.priority>=4?' · <span style="color:var(--bad)">'+M_('priorité élevée')+'</span>':''}${(m.tags||[]).length?' · '+escH(m.tags.join(', ')):''}</div>${m.title?`<b>${escH(m.title)}</b><br>`:''}${escH(m.message||'')}</div>`).join(''):M_('Aucune alerte publiée ces 7 derniers jours.'); box.style.display=''; }
    catch(_){ /* alertes non lisibles depuis la page : l’emplacement reste caché (les instructions d’abonnement sont juste en dessous) */ } })();
})();
/* ---------- saison martienne (Ls) dans « Mars cette nuit » : année martienne, tempêtes de poussière, calottes, nuages ----------
   Climatologie habituelle (repères approximatifs) : ceinture de nuages de l'aphélie Ls ≈ 40–140° ; saison des tempêtes de poussière Ls ≈ 180–330°
   (tempêtes globales observées vers Ls 185–310°) ; aphélie Ls 71°, périhélie Ls 251°. */
if(MARS){ (()=>{ let last=null;
  const phaseTxt=Ls=>Ls<90?t('printemps nord : calotte nord en régression ; capuchon polaire sud'):Ls<180?t('été nord : petite calotte résiduelle nord ; capuchon polaire sud'):Ls<270?t('printemps sud : calotte sud en régression ; capuchon polaire nord'):t('été sud : petite calotte résiduelle sud ; capuchon polaire nord');
  const flags=(Ls,g)=>{ const f=[];
    if(Ls>=40&&Ls<=140) f.push(t('ceinture de nuages de l’aphélie : nuages de glace fréquents, au limbe et au terminateur'));
    if(Ls>=180&&Ls<=330) f.push(t('saison des tempêtes de poussière : surveillez les voiles jaunes'));
    if(g.i>=15) f.push(t('limbe nocturne visible (phase {0}°) : bon moment pour les nuages de limbe et de terminateur',nf(g.i,0)));
    return f; };
  window.msUpd=function(ts){ const R=document.getElementById('mnRight'); if(!R) return; let el=document.getElementById('mSeason');
    if(!el){ el=document.createElement('div'); el.id='mSeason'; el.className='mseason'; R.appendChild(el); }
    const g=mGeo(ts), Ls=((g.Ls%360)+360)%360, key=Math.round(Ls*10)+'|'+Math.round(g.i); if(key===last) return; last=key;
    const P=v=>(v/360*100).toFixed(2)+'%', band=(a,b,c,ti)=>`<i class="msb" style="left:${P(a)};width:${P(b-a)};background:${c}" title="${ti}"></i>`;
    const lab=[[0,t('printemps nord')],[90,t('été nord')],[180,t('automne nord')],[270,t('hiver nord')]];
    el.innerHTML=`<div class="mshd"><b>${M_('Saison martienne')} : Ls ${nf(Ls,1)}°</b> — ${phaseTxt(Ls)}</div>
      <div class="msbar">${band(40,140,'rgba(150,200,255,.45)',t('ceinture de nuages de l’aphélie'))}${band(180,330,'rgba(230,160,70,.5)',t('saison des tempêtes de poussière'))}
        ${lab.map(([v,s])=>`<span class="msl" style="left:${P(v)}">${s}</span>`).join('')}<span class="mst" style="left:${P(71)}" title="${t('aphélie')}">A</span><span class="mst" style="left:${P(251)}" title="${t('périhélie')}">P</span>
        <span class="msc" style="left:${P(Ls)}"></span></div>
      <div class="small mstx">${flags(Ls,g).map(s=>'• '+s).join('<br>')||''}</div>`; };
})(); }
