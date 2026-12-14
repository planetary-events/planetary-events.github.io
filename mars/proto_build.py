# Construit la proposition Planetary Events : la page Jupiter actuelle + un mode Mars, dans une seule page
import json, os, base64, shutil, re
W='/home/claude/work'; M='/home/claude/mars'
s=open(W+'/template.html',encoding='utf-8').read()
def rep(old,new,cnt=1):
    global s
    assert s.count(old)>=1, old[:80]
    s=s.replace(old,new,cnt)

# 1. choix de la planète + mots « Jupiter » → « Mars » dans les textes en mode Mars
rep('"use strict";\n','''"use strict";
/* ---------- Planetary Events : planète affichée (?planet=, sinon dernier choix, sinon opposition la plus proche) ---------- */
const OPPS={jupiter:Date.UTC(2027,1,11,12),mars:Date.UTC(2027,1,19,15)};
const PLANET=(()=>{ try{ const q=new URLSearchParams(location.search).get('planet'); if(q==='mars'||q==='jupiter'){ localStorage.setItem('pevPlanet',q); return q; } const v=localStorage.getItem('pevPlanet'); if(v==='mars'||v==='jupiter') return v; }catch(_){}
  const n=Date.now(); return Math.abs(OPPS.mars-n)<Math.abs(OPPS.jupiter-n)?'mars':'jupiter'; })();
const MARS=PLANET==='mars';
const PW={fr:[/Jupiter/g,'Mars'],en:[/Jupiter/g,'Mars'],nl:[/Jupiter/g,'Mars'],de:[/Jupiter/g,'Mars'],es:[/Júpiter/g,'Marte'],it:[/Giove/g,'Marte'],pt:[/Júpiter/g,'Marte'],ja:[/木星/g,'火星'],zh:[/木星/g,'火星']};
''')
rep("function t(s,...a){ let r=s; if(LANG!=='fr'){ if(TT[s]!==undefined) r=TT[s]; else MISSING.add(s); } return a.length? r.replace(/\\{(\\d)\\}/g,(m,i)=>a[+i]) : r; }",
    "function t(s,...a){ let r=s; if(LANG!=='fr'){ if(TT[s]!==undefined) r=TT[s]; else MISSING.add(s); } if(MARS){ const p=PW[LANG]||PW.fr; r=r.replace(p[0],p[1]); } return a.length? r.replace(/\\{(\\d)\\}/g,(m,i)=>a[+i]) : r; }")
# 2. couche Mars juste après la lecture des données
rep("const D = JSON.parse(document.getElementById('data').textContent);\n","const D = JSON.parse(document.getElementById('data').textContent);\n"+open(M+'/mars_layer.js',encoding='utf-8').read()+"\n")
# 3. filtres : types par défaut, mémoire séparée, mois de la saison
rep("const F={types:new Set(['OC','EC','DT'])","const F={types:new Set(MARS?['SYR','OLY','CRU','CRN','KEY','ALR']:['OC','EC','DT'])")
s=s.replace("localStorage.getItem('phemuFilters')","localStorage.getItem(MARS?'pevMarsFilters':'phemuFilters')").replace("localStorage.setItem('phemuFilters'","localStorage.setItem(MARS?'pevMarsFilters':'phemuFilters'")
rep("for(let y=2026,m=4;y<2027||(y===2027&&m<=7);m++)","for(let y=2026,m=(MARS?9:4);y<2027||(y===2027&&m<=(MARS?5:7));m++)")
rep("fFrom.value='2026-05'; fTo.value='2027-08';","fFrom.value=MARS?'2026-10':'2026-05'; fTo.value=MARS?'2027-06':'2027-08';")
rep("if(!fFrom.value) fFrom.value='2026-05'; if(!fTo.value) fTo.value='2027-08';","if(!fFrom.value) fFrom.value=MARS?'2026-10':'2026-05'; if(!fTo.value) fTo.value=MARS?'2027-06':'2027-08';")
rep("  if(!noVis){","  if(!noVis&&!(MARS&&e.f==='KEY')){")
# 4. couleurs et étiquettes des objets
rep("e.f==='BA'?'#e8c39e':e.f==='OBJ'?'#5ad1ff':'#e07a5f'","fcol(e.f,0)")
rep("e.f==='BA'?'#f5dcc0':e.f==='OBJ'?'#9fe6ff':'#ff9d80'","fcol(e.f,1)")
rep("e.f==='BA'?'#f5dcc0':e.f==='OBJ'?'#9fe6ff':'#ffb39c'","fcol(e.f,1)")
s=s.replace("${e.f==='BA'?t('Ovale BA'):t('Objet')}","${ftag(e.f)}")
# 5. repères de la carte de la saison
rep("const marks=[[Date.UTC(2026,9,10,12),t('Terre dans le plan')],[Date.UTC(2026,11,16,12),t('Équinoxe')],[Date.UTC(2027,1,11,12),t('Opposition')]];",
    "const marks=MARS?[[Date.UTC(2026,10,19,12),M_('Quadrature')],[Date.UTC(2027,0,10,12),M_('Rétrogradation')],[Date.UTC(2027,1,19,12),t('Opposition')],[Date.UTC(2027,3,1,12),M_('Fin de rétrogradation')]]:[[Date.UTC(2026,9,10,12),t('Terre dans le plan')],[Date.UTC(2026,11,16,12),t('Équinoxe')],[Date.UTC(2027,1,11,12),t('Opposition')]];")
# 6. fiche détaillée
rep("  drawLabels(x,g,LB);\n  const ya=","  try{ drawAlertBand(x,g); }catch(_){}\n  drawLabels(x,g,LB);\n  const ya=")
rep("function setMobile(on,save){ document.body.classList.toggle('mobile',on);","function setMobile(on,save){ document.body.classList.toggle('mobile',on); { const bd=document.getElementById('bullDet'); if(bd&&MARS) bd.open=!on; } /* bulletin déroulé d'office sur ordinateur, replié sur smartphone */")
rep("(${tzLabel()})`:e.k==='GTR'?`${fDate(e.t1)} · ${t('apparition au bord est {0}'","(${tzLabel()})`:MARS?mSub(e):e.k==='GTR'?`${fDate(e.t1)} · ${t('apparition au bord est {0}'")
rep("  else if(e.k==='GTR') facts.push(fact(t('Visible sur le disque')","  else if(MARS) facts.push(...mFacts(e));\n  else if(e.k==='GTR') facts.push(fact(t('Visible sur le disque')")
rep("if(isPlain(e)&&e.k!=='JE'){","if(MARS){} else if(isPlain(e)&&e.k!=='JE'){")
rep("  const e=cur; if(!e||dl.style.display!=='block') return; const m=+sl.value;","  const e=cur; if(!e||dl.style.display!=='block') return; if(MARS){ drawDetailMars(); return; } const m=+sl.value;")
rep("document.getElementById('grsRow').style.display = (isGlobe(e)||WIDE)?'flex':'none';","document.getElementById('grsRow').style.display = (!MARS&&(isGlobe(e)||WIDE))?'flex':'none';")
rep("const list=EV.filter(q=>q.k!=='GTR'&&q.t2>A&&q.t1<A+DAY)","const list=EV.filter(q=>(MARS?q.f!=='KEY':q.k!=='GTR')&&q.t2>A&&q.t1<A+DAY)")
rep("function drawAlt(e,ts){\n  const [ta,tb]=winOf(e);","function drawAlt(e,ts,cvId,win,HH){\n  const [ta,tb]=win||winOf(e);")
rep("const c=document.getElementById('cv4'); const {x,w,h}=fitCanvas(c,MHc?MHc.c4:(hasWx?150:115));","const c=document.getElementById(cvId||'cv4'); const {x,w,h}=fitCanvas(c,HH||((MHc&&!cvId)?MHc.c4:(hasWx?150:115)));")
# 7. « Ce soir » et panneau météo
rep("const tk=q=>q.k==='GTR'?q.tm:q.t1, evs=(tonPl()==='jupiter'?jnEVs(A):EV).filter(q=>!q.f","const tk=q=>q.k==='GTR'?q.tm:q.t1, evs=(tonPl()==='jupiter'?jnEVs(A):EV).filter(q=>(!q.f||(MARS&&q.f!=='KEY'))")
rep("const sh=q=>q.k==='GTR'?","const sh=q=>MARS?`<b>${fTime((q.f==='CRN'||q.f==='CRU')?q.t1:q.tm)}</b> ${escH((q.f==='CRN'||q.f==='CRU')?MF[q.f].n:MF[q.f].n+' ('+M_('MC')+')')}`:q.k==='GTR'?")
rep("    <button class=\"btn\" id=\"tonAnim\">▶ ${t('Animation de la nuit')}</button></div>`;","    <button class=\"btn\" id=\"tonAnim\">▶ ${t('Animation de la nuit')}</button></div>`;")
rep("&&(q.k==='OC'||q.k==='EC'||q.k==='DT'||q.k==='JE')).length;","&&(MARS?q.f==='CRN':(q.k==='OC'||q.k==='EC'||q.k==='DT'||q.k==='JE'))).length;")
# 8. sélecteur de planète dans l'en-tête + titre
rep('<select id="langSel"','<span class="pswitch"><a href="?planet=jupiter" id="pJ">Jupiter</a><a href="?planet=mars" id="pM">Mars</a></span>\n    <select id="langSel"')
rep("  document.title=jupTitle()+' — '+SITE.name; { const h=document.querySelector('header h1'); if(h) h.textContent=jupTitle(); }",
    "  document.title=(MARS?M_('Mars 2026-2027 — phase, face nocturne et campagne aurores'):jupTitle())+' — '+SITE.name; { const h=document.querySelector('header h1'); if(h) h.textContent=MARS?M_('Mars 2026-2027 — phase, face nocturne, méridien central et campagne aurores et nuages'):jupTitle(); } document.documentElement.classList.add('hdrOk');")
rep("  try{ document.getElementById('metaDesc').setAttribute('content',t(","  try{ if(MARS) document.getElementById('metaDesc').setAttribute('content',M_('Mars 2026-2027 : phase et face nocturne, méridien central, zone à aurores, saison martienne, météo dans la direction de Mars et bulletin d’alerte de la campagne d’observation des aurores et nuages martiens.')); else document.getElementById('metaDesc').setAttribute('content',t(")
css='''
.pswitch{display:inline-flex;border:1px solid var(--line);border-radius:999px;overflow:hidden}
.pswitch a{padding:6px 14px;color:var(--txt);text-decoration:none;font-size:14px;background:var(--panel)}
.pswitch a.on{background:#2a1d45;color:#fff;font-weight:600}
body.mars .pswitch a.on{background:#5a2414}
.mkv{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:6px;margin:6px 0}
.mkv div{background:var(--panel2);border:1px solid var(--line);border-radius:9px;padding:5px 8px}.mkv b{display:block;font-size:14.5px}.mkv span{font-size:11.5px;color:var(--mut)}
.ntfy{border:1px solid var(--line);border-radius:10px;padding:8px 10px;background:var(--panel2);margin:6px 0}.ntfy .h{font-size:12px;color:var(--mut)}
#bullBox{margin-top:8px}#bullTitle .bullGo{display:inline-block;margin-top:4px;color:#8fd3ff;text-decoration:none}#bullTitle .bullGo:hover{text-decoration:underline}.bullWrap{display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start}.bullCal{flex:1 1 360px;min-width:0}body:not(.mobile) .bullCal{flex:0 0 auto;width:calc((100% - 396px)*0.667);min-width:360px} /* agenda réduit aux 2/3 sur ordinateur (spirale inchangée) */.bullMap{flex:0 1 380px;min-width:0}
#bullBox ol{list-style:none;display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin:0;padding:0}
#bullBox li{position:relative;aspect-ratio:1.6;border-radius:6px;padding:4px 5px;font-size:12px;color:#111;cursor:pointer;overflow:hidden}
#bullBox li span{position:relative;z-index:1;font-weight:600}#bullBox li .hz{position:absolute;inset:0;background-image:repeating-linear-gradient(45deg,transparent 0 5px,rgba(255,255,255,.6) 5px 7px)}
#bullBox li b{position:absolute;left:0;right:0;bottom:0;background:#111;color:#fff;font-size:10px;text-align:center}
#bullBox li.sel{outline:2px solid #fff;outline-offset:-2px}#bullBox li .cmGo{position:absolute;right:4px;bottom:4px;z-index:2;line-height:0;padding:0;border-radius:50%;text-decoration:none;box-shadow:0 0 0 1px rgba(17,17,17,.35)}#bullBox li .cmGo img,#bullBox li .cmGo .mDot{display:block;width:20px;height:20px;border-radius:50%}#bullBox li .cmGo .mDot{background:radial-gradient(circle at 35% 35%,#e8925e,#a4432a)}#bullBox li .cmGo.up{bottom:16px}#bullBox li .cmGo:hover{box-shadow:0 0 0 2px #8fd3ff}#bullBox .mIn{display:inline-block;width:15px;height:15px;vertical-align:-3px;border-radius:50%;margin:0 2px}#bullBox li.night{box-shadow:inset 0 0 0 3px #4fd18b}
.bullLeg{display:flex;flex-wrap:wrap;gap:4px 14px;margin-top:8px}.mnFav{margin-top:3px;cursor:help}body:not(.mobile) #mnAlert{min-height:calc(2.9em + 3px)} /* place réservée pour une ligne d’indicateur : le globe ne bouge pas d’une nuit à l’autre */.campTip{margin:6px 0;line-height:1.45}.bullCal li em.bFav{position:absolute;right:5px;top:4px;font-style:normal;font-size:14px;font-weight:700;line-height:1;color:#1c2440}.bullLeg i{display:inline-block;width:11px;height:11px;border-radius:2px;margin-right:5px;vertical-align:-1px;box-shadow:0 0 0 1px #fff}
.bullLeg .hzL{background:#bbb repeating-linear-gradient(45deg,transparent 0 3px,rgba(255,255,255,.8) 3px 5px)}
#bullCv{width:100%;display:block;margin-top:4px}
body.mobile #bullBox li{font-size:10.5px;padding:2px 3px;aspect-ratio:1}body.mobile #bullBox li .cmGo{right:2px;bottom:2px}body.mobile #bullBox li .cmGo img,body.mobile #bullBox li .cmGo .mDot{width:16px;height:16px}body.mobile #bullBox li .cmGo.up{bottom:13px}
.mnslider{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:6px 0 10px}.mnslider input[type=range]{flex:1;min-width:180px}
.mngrid{display:grid;grid-template-columns:minmax(260px,520px) 1fr;gap:16px;align-items:start}#mnCv{display:block;width:100%}
body.mobile .mngrid{grid-template-columns:1fr}
.mngrid2{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:14px}body.mobile .mngrid2{grid-template-columns:1fr}
.mnvt{font-size:12px;text-transform:uppercase;letter-spacing:.06em;color:var(--mut);margin:10px 0 4px}#mnTl,#mnPh,#mnAlt{display:block;width:100%;border-radius:8px}
.mkv2{display:grid;grid-template-columns:1fr 1fr;gap:6px}.mkv2 div{background:var(--panel2);border:1px solid var(--line);border-radius:9px;padding:5px 9px;line-height:1.3}.mkv2 b{display:block;font-size:15px}body:not(.mobile) #mnInfo .mkv2{grid-template-columns:repeat(3,1fr)}.mkv2 span{font-size:11.5px;color:var(--mut)}
header h1,header .sub{visibility:hidden;animation:hdrShow 0s 2s forwards}
html.hdrOk header h1,html.hdrOk header .sub{visibility:visible;animation:none}
@keyframes hdrShow{to{visibility:visible}}
#mnPanel.mnMob .mnslider{position:sticky;top:0;z-index:6;background:var(--panel);margin:6px -6px 4px;padding:8px 6px;border-bottom:1px solid var(--line)}
#mnPanel.mnMob .mnslider{gap:6px}#mnPanel.mnMob .mnslider input[type=date]{width:128px;padding:6px 4px;font-size:13px}#mnPanel.mnMob .mnslider .btn{padding:6px 10px;font-size:13px}#mnPanel.mnMob .mnslider input[type=range]{min-width:140px}#mnPanel.mnMob #mnTime{font-size:12px}
#mnPanel.mnMob .mngrid,#mnPanel.mnMob .mngrid2{gap:2px;margin-top:0}#mnPanel.mnMob .mnvt{font-size:10.5px;margin:3px 0 1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#mnPanel.mnMob #mnInfo{margin-top:12px}#mnPanel.mnMob .mngrid2>div,#mnPanel.mnMob .mngrid>*,#mnPanel.mnMob>div{min-width:0;max-width:100%}#mnPanel.mnMob [data-mt=mn_wx]{margin:4px 0}
.proto{font-size:12px;color:var(--warn);border:1px solid #5a4a1a;border-radius:999px;padding:2px 10px}
/* bulletin COMEA : barre bien visible sur smartphone (repliée par défaut), aperçu des 7 prochains jours */
#bullDet{margin:4px 0 8px}
.bsMini,.bsChev{display:none}
body.mobile #bullDet>summary{list-style:none;display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;padding:10px 12px;border:1px solid #4d68a8;border-radius:10px;background:#1b2750;cursor:pointer;font-size:13.5px;color:var(--txt)}
body.mobile #bullDet>summary::-webkit-details-marker{display:none}
body.mobile #bullDet>summary .bsT{font-weight:700;flex:1 1 100%}
body.mobile .bsMini{display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap}
body.mobile .bsChev{display:inline-block;margin-left:auto;font-size:16px;transition:transform .15s}
body.mobile #bullDet[open] .bsChev{transform:rotate(180deg)}
.bsSq{display:inline-flex;gap:2px}.bsSq i{display:inline-block;width:13px;height:13px;border-radius:3px;box-shadow:0 0 0 1px rgba(255,255,255,.55)}
.bsSq i.p{opacity:.65}.bsSq i.c{box-shadow:0 0 0 2px #111,0 0 0 3px #fff}
.mnBullGo{text-decoration:none;cursor:pointer}
'''
i=s.index('</style>'); s=s[:i]+css+s[i:]
# 9. panneau de la campagne (Mars) après « Ce soir »
camp='''  <div class="panel" id="campPanel" style="display:none">
    <h2 style="margin-top:0" data-mt="camp_h">🛰 Campagne aurores et nuages martiens 2027 <span class="small">— bulletin d’alerte du COMEA (Grenoble) et forum de l’IASB</span></h2>
    <details id="bullDet"><summary class="small bullSum"><span class="bsT" data-mt="camp_show">Bulletin d’alerte aurores du COMEA : niveau du vent solaire à Mars, jour par jour</span><span class="bsMini" id="bullMini"></span><span class="bsChev" aria-hidden="true">▾</span></summary><div id="bullBox"></div></details>
    <div id="ntfyBox" class="small" style="display:none"></div>
    <div class="small" style="margin:6px 0" data-mt="camp_links"><a href="https://mars.comea.space/" target="_blank" rel="noopener">Bulletin mars.comea.space ↗</a> · <a href="https://marsaurora.aeronomie.be/" target="_blank" rel="noopener">Forum de la campagne (IASB) ↗</a></div>
    <div class="small campTip" data-mt="camp_ntfy"><b>🔔 Alertes sur smartphone (ntfy)</b> : installez l’application ntfy (Android ou iPhone), appuyez sur +, entrez le sujet <b>mars-aurora</b>, choisissez « utiliser un autre serveur » avec <b>https://ntfy.comea.space</b>, puis autorisez les notifications.</div>
    <div class="small campTip" data-mt="camp_filt"><b>🎯 Filtres conseillés</b><br>☁ <b>Nuages d’altitude</b> : caméra couleur, ou monochrome avec filtres LRVB ; la lumière du Soleil qu’ils diffusent apparaît dans les trois couleurs.<br>✦ <b>Aurores</b> : LRVB, plus si possible des filtres à bande étroite sur les raies recherchées — bleu 412 et 434 nm (par exemple le <a href="https://www.edmundoptics.fr/p/425nm-cwl-25mm-dia-hard-coated-od-4-50nm-bandpass-filter/29361/" target="_blank" rel="noopener">filtre Edmund Optics 425 nm, bande passante 50 nm, Ø 25 mm ↗</a>, à adapter aux coulants astronomiques et à alterner avec un filtre bleu large), vert 557,7 nm, rouge 630 nm.<br>🔍 <b>Nuage ou aurore ?</b> Comparez les couleurs : un signal comparable en rouge, vert et bleu indique plutôt un nuage, un signal dans une seule couleur plutôt une aurore.</div>
    <div class="small campTip" data-mt="camp_rep"><b>✉ Vous avez vu quelque chose ?</b> Signalez-le à l’équipe de la campagne, en répondant au courriel de la campagne envoyé par l’IASB aux observateurs inscrits, ou sur le <a href="https://marsaurora.aeronomie.be/" target="_blank" rel="noopener">forum de la campagne ↗</a>, en indiquant l’heure de l’observation en temps universel (TU) et les filtres utilisés.</div>
    <div class="small" style="margin:8px 0" data-mt="camp_gem">📖 <a href="https://gemini.obspm.fr/20241015-aurores-mars/" target="_blank" rel="noopener">Conseils d’observation de la campagne précédente ↗</a> <span>(API ProAm Gemini, Observatoire de Paris, octobre 2024) : filtres bleus large et étroit vers 425 nm, télescope d’au moins 200 à 250 mm, caméra monochrome, zone à surveiller près du limbe et du méridien central.</span></div>
  </div>
'''
MNPANEL='  <div class="panel" id="mnPanel" style="display:none">\n    <h2 style="margin-top:0"><span data-mt="mn_h" id="mnH">Mars cette nuit</span> <br class="mbr"><button class="btn nowPill" id="mnNow" style="display:none"></button> <span class="small" id="mnTitle"></span></h2><div class="small mnOut" id="mnOut" style="display:none;color:var(--warn,#f2c94c);margin:-4px 0 6px"></div>\n    <div class="small" id="mnAlert" style="display:none;margin:-4px 0 6px"></div>\n    <div class="mnslider"><span class="dnav"><button class="btn" id="mnPrev">‹</button><input type="date" id="mnDate"><button class="btn" id="mnNext">›</button></span><button class="btn" id="mnPlay">▶</button><button class="btn" id="mnStop">■</button><select class="btn pevSpd" id="mnSpd"><option value="0.5">×½</option><option value="1" selected>×1</option><option value="2">×2</option><option value="4">×4</option></select><button class="btn magBtn" id="mnMag"></button><button class="btn lnkBtn" id="mnLink">🔗<span class="lnkTxt"> <span>Lien</span></span></button><input type="range" id="mnSl" min="0" max="1000" step="any" value="500"><span id="mnTime" class="small"></span></div>\n    <div class="mngrid"><canvas id="mnCv"></canvas><div id="mnInfo"></div></div>\n    <div class="mngrid2"><div><div class="mnvt" data-mt="mn_t1">Méridien central des formations et zone à aurores côté nuit</div><canvas id="mnTl"></canvas></div><div><div class="mnvt" data-mt="mn_t2">Phase et face nocturne</div><canvas id="mnPh"></canvas></div></div>\n    <div class="small" style="text-align:right;margin:-4px 0 4px" data-mt="mn_wx">📰 <a href="https://britastro.org/section_information_/mars-section-overview/mars-opposition-2026-27" target="_blank" rel="noopener">Observations récentes de Mars : blog de l’opposition 2026-27 de la section Mars de la BAA ↗</a></div>\n    <div><div class="mnvt" data-mt="mn_t3">Hauteur de Mars au-dessus de l’horizon, nuages et jet-stream</div><canvas id="mnAlt"></canvas></div>\n  </div>\n'
rep('  <div class="panel" id="tonPanel"><div id="tonBody"></div></div>\n','  <div class="panel" id="tonPanel"><div id="tonBody"></div></div>\n'+MNPANEL+camp)
mmeth='''<li><b>Planetary Events</b> : la même page sert Jupiter et Mars ; le sélecteur en haut change de planète (le site, la langue et les réglages sont conservés). Par défaut, la page s’ouvre sur la planète dont l’opposition est la plus proche.</li>
<li><b>Éphémérides de Mars</b> : positions de Mars et du Soleil d’après l’éphéméride JPL DE421 (toutes les 2 heures, interpolées), orientation de Mars selon le modèle IAU 2015 avec ses termes périodiques, latitudes planétodésiques ; valeurs vérifiées avec JPL Horizons (méridien central et latitudes à 0,01° près, diamètre à 0,001″, fraction éclairée à 0,01 % près).</li>
<li><b>Phase</b> : fraction éclairée k = (1 + cos i)/2 (i = angle de phase) ; défaut d’éclairement = D (1 − k), largeur de la face nocturne visible.</li>
<li><b>Terminateur visible</b> : avant l’opposition, l’heure martienne au centre du disque dépasse 12 h et l’on voit le terminateur du soir ; après, celui du matin.</li>
<li><b>Nuages d’altitude et aurores</b> : l’équipe a observé un nuage vers 92 km lors de la campagne précédente ; son modèle place les aurores bleues et vertes vers 140 km et les rouges vers 160 km. Ces couches dépassent le limbe nocturne de h/R × D/2 (R = 3 396 km), soit environ 0,18″ pour les nuages et 0,28 à 0,33″ pour les aurores à l’opposition. Le globe les trace au-delà du limbe nocturne, hauteur multipliée par 4 : en orange les nuages, en vert les aurores, avec une intensité qui croît vers le milieu du limbe nocturne. <b>Zoom</b> dans l’animation (molette ou pincement, glisser, ⤢ pour revenir ; boutons −, +, ⤢ et 🎯, qui cadre le milieu du limbe nocturne et le suit) : jusqu’à ×8. Dans « Jupiter cette nuit » et « Mars cette nuit », le même zoom va de tout le système des satellites (jusqu’à Callisto, ou jusqu’à Deimos) à ×8 pour Jupiter et ×8 pour Mars ; la molette n’y agit qu’après un clic dans la fenêtre ou avec la touche Ctrl. Bouton ⛶ : chaque fenêtre en plein écran (sur téléphone Android, passage en paysage ; sur iPhone, la barre d’adresse de Safari reste visible, sauf si la page est ajoutée à l’écran d’accueil). Commandes de lecture : un clic sur l’image lance ou met en pause l’animation, un double-clic passe en plein écran ; en faisant glisser la barre de temps pendant la lecture, l’animation suit puis reprend au point choisi ; clavier : espace (lecture / pause), ← → (reculer / avancer dans les animations), F (plein écran). Dans « … cette nuit », sélecteur de vitesse (×½ à ×4) ; les animations avancent au rythme de l’écran, au plus 60 images par seconde (30 quand la batterie est faible).</li>
<li><b>Zone à aurores</b> : le sol de Terra Cimmeria et Terra Sirenum (environ 110 à 240° O, 20 à 85° S) est fortement magnétique ; on parle de champs magnétiques crustaux. Ils guident les particules du vent solaire, et c’est là, du côté nuit de Mars, que les sondes observent le plus souvent les aurores discrètes. La zone est en violet sur le globe ; la liste et la carte signalent quand elle est à la fois visible depuis la Terre et dans la nuit martienne, le moment à privilégier pour chercher une aurore. Ses contours suivent la carte magnétique de Mars Global Surveyor : seules comptent les parties où le champ est intense (au moins 3 nT par degré en valeur absolue), ce qui donne une zone irrégulière plutôt qu’un rectangle. Calcul : la zone est découpée en mailles de 2,5° × 5°, pondérées par leur surface ; elle est « face à la Terre » quand au moins 40 % de sa surface est sur le disque visible, et « visible côté nuit » quand sa partie à la fois visible et dans la nuit martienne, c’est-à-dire comprise entre le terminateur et le limbe, couvre au moins 0,3 % de la surface apparente du disque. Ce croissant nocturne visible s’amincit jusqu’à disparaître à l’opposition : la zone n’y est donc pas signalée autour du 19 février, quand il n’y a pratiquement plus de contraste possible entre la nuit et un phénomène d’altitude (calcul toutes les 5 minutes, interruptions de moins de 30 minutes ignorées).</li>
<li><b>Méridien central</b> : longitude ouest au centre du disque ; passages au méridien de Syrtis Major, Olympus Mons, Valles Marineris, Elysium, Mare Acidalium et de la zone à aurores, comme les passages de la GTR sur Jupiter. La barre de chaque formation couvre le temps où elle est bien visible : son centre à moins de 70° du centre du disque (un peu après le bord) et le Soleil à au moins 10° au-dessus de son horizon (un peu avant le terminateur) ; selon la phase, c’est le bord du disque ou le terminateur qui fixe le début ou la fin.</li>
<li><b>Saison martienne</b> : Ls (Allison et McEwen, 2000) ; de 33° à 88° pendant la campagne : printemps nord, saison de la ceinture nuageuse d’aphélie.</li>
<li><b>Dispersion par filtre</b> : écart de réfraction des filtres de la campagne (412, 434, 630 nm) par rapport au vert 557,7 nm, à la hauteur de Mars (formule d’Edlén).</li>
<li><b>Météo</b> : comme pour Jupiter, mais les nuages sont lus dans la direction de Mars.</li>
<li><b>Bulletin d’alerte</b> : canal ntfy « mars-aurora » et bulletin mars.comea.space du COMEA, avec l’accord des responsables de la campagne (G. Cessateur, IASB). Les informations à afficher restent à définir avec eux. Conseils d’observation : la page de l’API ProAm Gemini sur la campagne précédente (Observatoire de Paris, octobre 2024). Le niveau du jour (calme, normal, actif ou élevé, avec ses couleurs) est repris sur une ligne de « Mars cette nuit » pour la nuit choisie ; il est lu dans le bulletin du COMEA par l’intermédiaire du petit serveur de la page. Le bulletin est redessiné dans l’encart de la campagne (calendrier de quatre semaines et carte du vent solaire autour du Soleil, avec la Terre et Mars), la puce « Alertes aurores (COMEA) » ajoute une bande de couleur en haut de la carte de la saison et le niveau apparaît dans la ligne d’information des animations. Les dernières données reçues sont gardées dans le navigateur : sans réseau, la page affiche ces données avec leur date de mise à jour. Sur smartphone, le bulletin replié reste visible sous forme de barre avec le niveau du jour et les couleurs des 7 prochains jours ; un appui sur la pastille de niveau dans « Mars cette nuit » ouvre le bulletin. Les indicateurs « conditions favorables » de « Mars cette nuit » et du bulletin reprennent les hypothèses de l’équipe : pour les nuages d’altitude, un Soleil calme et la visibilité du côté matin (après l’opposition) ; pour les aurores, un vent solaire fort ou une CME attendue. Ce ne sont pas des prévisions de détection : aucune aurore martienne n’a encore été détectée depuis la Terre.</li>
<li><b>Carte du champ magnétique</b> : le bouton « Carte réaliste / Carte magnétique » remplace la carte de surface par la carte du champ magnétique du sol mesuré par Mars Global Surveyor (magnétomètre MAG/ER, Connerney et al., 2005). Les couleurs montrent la variation du champ radial avec la latitude (ΔBr/Δlat, de −30 à +30 nT par degré) : le bleu et le rouge sont de sens opposés, et plus la couleur est foncée, plus le sol est magnétique. Les bandes les plus intenses se trouvent dans Terra Cimmeria et Terra Sirenum, la zone à aurores. La carte est tracée à partir des données publiées par la NASA (grille de 1°, mesures de nuit à 400 km d’altitude). La carte réaliste vient de Celestia : FarGetaNik, d’après la mosaïque Viking de l’USGS et Mars Global Surveyor (CC BY-NC-SA, licence habituelle de l’auteur, pas encore indiquée sur ce fichier dans Celestia) ; 512 × 256 pour les petits globes, 2048 × 1024 au zoom et en plein écran.</li>
<li><b>Météo martienne</b> : le lien de « Mars cette nuit » ouvre le journal de l’opposition 2026-2027 de la section Mars de la British Astronomical Association, qui signale les tempêtes de poussière et les nuages vus par les observateurs, utile avant d’observer.</li>
<li><b>Écran allumé pendant les animations</b> : sur smartphone et tablette, l’écran reste allumé tant qu’une animation tourne (phénomène de Jupiter ou de Mars, « Mars cette nuit ») ou qu’une vidéo est enregistrée ; dès la pause, la fin de l’animation ou la fermeture de la fenêtre, le téléphone reprend son réglage de mise en veille habituel. Cette fonction dépend du navigateur (Chrome, Safari 16.4+, Firefox récents) ; ailleurs, la page fonctionne normalement sans elle. Dans « Mars cette nuit », les flèches ‹ › changent de nuit, ■ arrête l’animation et revient au début, et l’animation s’arrête d’elle-même à la fin de la nuit. Le bouton « 🔗 Lien » copie une adresse qui ouvre la page sur la même nuit et la même heure, pour la partager. Le réglage « Soleil sous » des Paramètres d’observation (0° Soleil couché, −6° ou −12°) fixe le début et la fin de l’observation : animations « Mars cette nuit », heures « observable de … à … » et filtre de visibilité par défaut de la carte de la saison (Soleil couché → « Mars levé, même au crépuscule », −6° → « nuit ou crépuscule nautique », −12° → « de nuit »). Quand une autre nuit est choisie, le titre devient « soirée du … » et le bouton « ↺ Cette nuit » ramène à la nuit en cours ; l’adresse de la page suit la nuit et l’heure affichées, si bien qu’une actualisation garde la date choisie. L’encart « Conditions cette nuit », en haut de page, suit la nuit choisie dans « … cette nuit » : son titre devient « Conditions, soirée du … » ; au-delà de l’échéance des prévisions (environ 8 nuits) ou pour une nuit passée, il garde la fenêtre d’observation et les phénomènes et indique « Pas de prévision météo pour cette date ». Un clic sur une nuit du panneau météo l’affiche dans l’encart et dans « … cette nuit ». Dates consultables du 1er janvier 2016 au 31 décembre 2035 : hors de la saison 2026-2027, l’aspect de Mars (orientation du pôle, phase, limbe nocturne, diamètre, méridien central) vient de tables DE421 à un point par jour et du modèle de rotation IAU 2015, à mieux que 0,1° près ; le bulletin COMEA et la liste des phénomènes ne concernent que la saison.</li>
<li><b>Phobos et Deimos</b> : leurs positions viennent des éléments d’orbite de JPL Horizons (éphéméride MAR099), relevés tous les 10 jours et interpolés (précision meilleure que 0,3″). Dans les animations, ils sont placés à l’échelle autour du globe quand ils sont dans le champ, et un petit encart en haut à gauche montre leurs orbites vues depuis la Terre ; ils sont masqués derrière le disque et grisés dans l’ombre de Mars. Ce ne sont pas des événements de la liste.</li><li><b>Références de la campagne</b> : nuage d’altitude observé vers 92 km lors de la campagne précédente (<a href="https://lirias.kuleuven.be/3692662" target="_blank" rel="noopener">Lirias, KU Leuven ↗</a>) ; raie verte de l’oxygène à 557,7 nm détectée depuis le sol de Mars par le rover Perseverance (<a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC12077521/" target="_blank" rel="noopener">Knutsen et al., 2025 ↗</a>).</li>'''
LEGEND='      <span><i style="background:#060a18"></i>Nuit (Soleil &lt; −12°)</span><span><i style="background:#22305a"></i>Crépuscule</span><span><i style="background:#4a5a86"></i>Jour</span>\n      <span><i style="background:#c99a2e;opacity:.75"></i>Mars à plus de <span class="jminTxt">10</span>° de hauteur</span>\n      <span><i style="background:#62c48e;width:3px;height:12px"></i> formation visible sur le disque éclairé, trait = passage au méridien central</span>\n      <span><i style="background:#ff7ad9;width:4px;height:12px"></i> zone à aurores face à la Terre</span><span><i style="background:#9b6dff;width:4px;height:12px"></i> zone à aurores visible côté nuit (sol magnétique de Terra Cimmeria et Sirenum)</span>\n      <span><i style="background:#ffd27a;width:10px;height:3px"></i> date clé (opposition, rétrogradation, Ls…)</span>\n      <span>ligne verte = maintenant · cliquez une nuit pour l’animer</span>'
js_end='''
/* ---------- Planetary Events : sélecteur, panneaux propres à Mars ---------- */
(()=>{ const q=new URLSearchParams(location.search); q.delete('t'); for(const [id,p] of [['pJ','jupiter'],['pM','mars']]){ const a=document.getElementById(id); q.set('planet',p); a.href='?'+q.toString(); a.onclick=ev=>{ /* adresse lue au moment du clic, sans la date (chaque planète ouvre sa nuit en cours) */ const u=new URLSearchParams(location.search); u.delete('t'); u.set('planet',p); ev.preventDefault(); location.href='?'+u.toString(); }; a.classList.toggle('on',PLANET===p); const PN={es:['Júpiter','Marte'],it:['Giove','Marte'],pt:['Júpiter','Marte'],ja:['木星','火星'],zh:['木星','火星']}[LANG]; if(PN) a.textContent=PN[p==='mars'?1:0]; }
  document.body.classList.toggle('mars',MARS);
  if(!MARS) return;
  document.getElementById('campPanel').style.display='';
  try{ document.getElementById('metaDesc').setAttribute('content',M_('Mars 2026-2027 : phase et face nocturne, méridien central, zone à aurores, saison martienne, météo dans la direction de Mars et bulletin d’alerte de la campagne d’observation des aurores et nuages martiens.')); const cl=document.querySelector('link[rel=canonical]'); if(cl) cl.href='https://planetary-events.github.io/?planet=mars'; }catch(_){}
  // « Mars cette nuit » : globe animé de la nuit choisie
  const mn={A:null,w:null,play:null}, mnCv=document.getElementById('mnCv'), mnSl=document.getElementById('mnSl');
  const mnIso=A=>{ const d=new Date(A+3600000+tzOff(A+3600000)*3600000); return d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0')+'-'+String(d.getUTCDate()).padStart(2,'0'); };
  function mnLayout(mob){ const P=document.getElementById('mnPanel'), info=document.getElementById('mnInfo'), g=P.querySelector('.mngrid'); const wx=P.querySelector('[data-mt=mn_wx]'), alt=document.getElementById('mnAlt').parentNode; if(mob&&info.parentNode===g){ P.appendChild(info); P.appendChild(wx); } else if(!mob&&info.parentNode!==g){ g.appendChild(info); P.insertBefore(wx,alt); } P.classList.toggle('mnMob',mob); }
  function mnUrl(){ try{ pevSetUrl('mars',mn.w[0]+(mn.w[1]-mn.w[0])*(+document.getElementById('mnSl').value)/1000); }catch(_){} }
  function mnHead(){ if(mn.A==null) return; const tn=mn.A===tonightStart(), h=document.getElementById('mnH'), b=document.getElementById('mnNow');
    h.innerHTML=tn?((MI[LANG]&&MI[LANG].mn_h)||'Mars cette nuit'):''+M_('Mars, soirée du {0}',pevEveDate(mn.A)); b.style.display=''; b.style.visibility=tn?'hidden':''; { const o=document.getElementById('mnOut'), out=mOut(mn.A+DAY/2); o.style.display=out?'':'none'; o.textContent=out?M_('Saison {0}',seasonOf('mars',mn.A+DAY/2))+' — '+M_('Hors saison 2026-2027 : aspect de Mars calculé (orientation, phase, méridien central, formations), sans bulletin COMEA ni liste des phénomènes de la saison.'):''; } b.textContent='↺ '+t('Cette nuit'); b.title=t('Revenir à la nuit en cours');
    b.onclick=()=>{ document.getElementById('mnStop').click(); mnSet(tonightStart()); mnDraw(); pevSetUrl('mars',null); }; }
  function mnSet(A){ A=pevClamp('mars',A,'mn'); mn.A=A; tonNight('mars',A); mn.w=(()=>{ const ow=obsWin({tm:A+DAY/2}); if(!ow) return [A+6*3600000,A+18*3600000]; 
    { const v=altOf(ow[1]+5*60000); mn.why= v.s>sunLim()-0.01 ? (SUNMAX===0?M_('lever du jour'):M_('Soleil à {0}°',String(SUNMAX).replace('-','−'))) : M_('Mars à {0}°',JMIN); } return ow; })(); /* fenêtre : Mars au-dessus de la hauteur minimale et Soleil sous la limite choisie (Paramètres d’observation) */ document.getElementById('mnDate').value=mnIso(A); mnAlertUpd(); { const now=Date.now(); mnSl.value=(now>=mn.w[0]&&now<=mn.w[1])?Math.round((now-mn.w[0])/(mn.w[1]-mn.w[0])*1000):0; } mnDraw(); }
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
      mGlobe(mnCv,ts,Math.round(Math.min(cw,av*0.37))); mTimeline(document.getElementById('mnTl'),ts,[mn.A,mn.A+DAY],Math.round(av*0.21)); mPhase(document.getElementById('mnPh'),ts,Math.round(av*0.15),1); drawAlt({tm:mn.A+DAY/2,t1:mn.A,t2:mn.A+DAY,k:'GTR'},ts,'mnAlt',[mn.A,mn.A+DAY],Math.round(av*0.19)); }
    else { // ordinateur : le globe ne dépasse pas la hauteur de l’écran sous son bord supérieur (page en haut), minimum 380 px
      const top=mnCv.getBoundingClientRect().top-document.getElementById('mnPanel').getBoundingClientRect().top, av=innerHeight-top-14; { const H0=Math.round(Math.min(Math.min(520,mnCv.clientWidth||480)*0.92,Math.max(380,av))); mGlobe(mnCv,ts,Math.min(H0,FITH.mn??H0)); pevFit('mn',H0,mnDraw); }
    mTimeline(document.getElementById('mnTl'),ts,[mn.A,mn.A+DAY]); mPhase(document.getElementById('mnPh'),ts,170); drawAlt({tm:mn.A+DAY/2,t1:mn.A,t2:mn.A+DAY,k:'GTR'},ts,'mnAlt',[mn.A,mn.A+DAY]); }
    document.getElementById('mnTime').textContent=`${fDate(ts)} ${fTime(ts)}`;
    document.getElementById('mnTitle').textContent='— '+M_('nuit du {0} · de {1} (Mars à {2}°) à {3} ({4})',fDate(mn.A+3600000),fTime(mn.w[0]),JMIN,fTime(mn.w[1]),mn.why||M_('lever du jour'));
    const it=(b,l)=>`<div><b>${b}</b><span>${l}</span></div>`;
    document.getElementById('mnInfo').innerHTML=`<div class="mkv2">${it(nf(v.j,0)+'°',M_('hauteur de Mars (azimut {0}°) · Soleil {1}°',nf(aa.az,0),nf(v.s,0)))}${it(OW(nf(g.CM,1)),M_('méridien central'))}${it(nf(g.k*100,1)+' % · '+nf(g.q,2)+'″',M_('éclairé · défaut d’éclairement'))}${it(nf(g.D,2)+'″',M_('diamètre'))}${it(g.LT>12?M_('Terminateur du soir'):M_('Terminateur du matin')+(mOut(ts)?'':' ☁'),M_('limite jour-nuit visible sur Mars (heure martienne au centre du disque : {0} h)',nf(g.LT,1))+(mOut(ts)?'':' · '+(g.LT>12?M_('côté matin visible après l’opposition du 19 février 2027'):M_('côté où l’équipe s’attend à plus de nuages d’altitude'))))}${it(nf(g.P,1)+'° · '+nf(g.De,1)+'°',M_('angle du pôle nord · latitude du centre'))}<div><b>${M_('Zone à aurores visible côté nuit')}</b><span style="font-weight:700;font-size:14.5px;${crOn(cr).night?'color:var(--ok)':''}">${crOn(cr).night?M_('Oui'):crOn(cr).face?M_('Côté jour, face à la Terre'):cr.vis>0?M_('Côté jour, au bord du disque'):M_('Non visible')}</span></div>${it('Ls '+nf(g.Ls,1)+'°',M_('saison martienne'))}${it(nf(90/MRM*g.D/2,2)+'″ · '+nf(140/MRM*g.D/2,2)+'–'+nf(160/MRM*g.D/2,2)+'″',M_('nuages d’altitude (≈ 90 km) · aurores (140–160 km) au-delà du limbe nocturne'))}${it(nf(mCM(mn.w[0]),0)+'° → '+OW(nf(mCM(mn.w[1]),0)),M_('méridien central pendant la fenêtre'))}${it(nf(g.mag,2)+' · '+nf(g.dist,3)+' '+M_('ua'),M_('magnitude · distance'))}${it(nf(9376/(g.dist*149597870.7)*206265,1)+'″ / '+nf(23463/(g.dist*149597870.7)*206265,1)+'″',M_('élongation max. de Phobos / Deimos'))}</div>`+(()=>{ let cw=null; for(let q=mn.w[0];q<=mn.w[1];q+=10*60000){ if(crOn(mCrust(mGeo(q))).night){ if(!cw) cw=[q,q]; cw[1]=q; } } return `<div class="small" style="margin-top:6px">🟣 `+M_('<b>Zone à aurores</b> visible côté nuit : <b>{0}</b>. C’est la région du sud de Mars au sol fortement magnétique (« champs magnétiques crustaux », Terra Cimmeria et Sirenum) : les aurores martiennes y apparaissent surtout du côté nuit, d’où l’intérêt de l’observer quand elle est à la fois visible depuis la Terre et dans la nuit martienne.',cw?fTime(cw[0])+' – '+fTime(cw[1]):M_('non'))+`</div>`; })()+(fd?`<div class="small" style="margin-top:6px">`+M_('Dispersion (écart à 557,7 nm) :')+' '+fd.map(([l,x])=>`${l} nm ${x>=0?'+':''}${nf(x,2)}″`).join(' · ')+`</div>`:''); }
  document.getElementById('mnPanel').style.display=''; window.mnRedraw=mnDraw; { const b=document.getElementById('mnMag'); b.innerHTML=mMagLabel(); b.onclick=mMagToggle; b.title=M_('Alterner la carte réaliste et la carte du champ magnétique du sol'); }
  mnSl.oninput=mnDraw; mnSl.addEventListener('change',()=>mnUrl());
  document.getElementById('mnDate').onchange=ev=>{ const v=ev.target.value; if(!v) return; const [y,m,d]=v.split('-').map(Number); mnSet(nightStartOf(Date.UTC(y,m-1,d,20))); mnUrl(); };
  const mnStopPlay=()=>{ if(mn.play){ cancelAnimationFrame(mn.play); mn.play=null; mnUrl(); } document.getElementById('mnPlay').textContent='▶'; wlSet('mn',false); };
  document.getElementById('mnPlay').onclick=()=>{ const b=document.getElementById('mnPlay'); if(mn.play){ mnStopPlay(); return; } if(+mnSl.value>=1000) mnSl.value=0; b.textContent='⏸'; wlSet('mn',true);
    let last=performance.now(); const step=tm=>{ if(!mn.play) return; mn.play=requestAnimationFrame(step); if(tm-last<PEV_MINDT) return; const dt=Math.min(100,tm-last); last=tm;
      const v=Math.min(1000,+mnSl.value+dt*(4/60)*pevSpdVal('mnSpd')); mnSl.value=v; mnDraw(); if(v>=1000) mnStopPlay(); };
    mn.play=requestAnimationFrame(step); }; pevSpeed('mnSpd'); // s'arrête à la fin de la nuit
  document.getElementById('mnStop').onclick=()=>{ mnStopPlay(); mnSl.value=0; mnDraw(); mnUrl(); }; document.getElementById('mnStop').title=t('Arrêter et revenir au début'); document.getElementById('mnPrev').title=t('Nuit précédente'); document.getElementById('mnNext').title=t('Nuit suivante');
  document.getElementById('mnPrev').onclick=()=>{ mnStopPlay(); mnSet(mn.A-DAY); mnDraw(); mnUrl(); }; document.getElementById('mnNext').onclick=()=>{ mnStopPlay(); mnSet(mn.A+DAY); mnDraw(); mnUrl(); }; // arrêt et retour au début
  window.addEventListener('resize',()=>{ clearTimeout(mn.r); mn.r=setTimeout(mnDraw,200); });
  setTimeout(()=>{ const n=Date.now(); let A=nightStartOf(n); const w=obsWin({tm:A+DAY/2}); if(!w||n>w[1]) A+=DAY; mnSet(A);
    if(PEV_T){ mnSet(nightStartOf(PEV_T)); mnSl.value=Math.max(0,Math.min(1000,Math.round((PEV_T-mn.w[0])/(mn.w[1]-mn.w[0])*1000))); mnDraw(); setTimeout(()=>document.getElementById('mnPanel').scrollIntoView({block:'start'}),700); } },0); // lien de partage : nuit et heure du lien
  document.getElementById('mnLink').title=t('Copier un lien vers cette nuit et cette heure'); document.getElementById('mnLink').onclick=ev=>pevCopy(pevShareUrl('mars',mn.w[0]+(mn.w[1]-mn.w[0])*(+mnSl.value)/1000),ev.currentTarget);

  const lg=document.querySelector('.legend'); if(lg) lg.innerHTML=(MI[LANG]&&MI[LANG].legend)||__LEG__;
  { const f=document.querySelector('[data-h=foot]'); if(f&&MI[LANG]&&MI[LANG].foot_m) f.innerHTML=MI[LANG].foot_m; }
  document.querySelectorAll('[data-mt]').forEach(el=>{ const k=el.dataset.mt, v=MI[LANG]&&MI[LANG][k]; if(v) el.innerHTML=v; });
  // textes fixes de la page : Jupiter → Mars
  { const p=PW[LANG]||PW.fr, tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode:n=>(/^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)||n.parentNode.closest('.pswitch'))?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT}); const L=[]; while(tw.nextNode()) L.push(tw.currentNode); for(const n of L){ if(p[0].test(n.nodeValue)){ p[0].lastIndex=0; n.nodeValue=n.nodeValue.replace(p[0],p[1]); } p[0].lastIndex=0; } }
  const ul=document.querySelector('.methods ul'); if(ul) ul.innerHTML=(MI[LANG]&&MI[LANG].mmeth)||__MMETH__;
  comeaLoad(); { const bd=document.getElementById('bullDet'); bd.addEventListener('toggle',()=>{ if(bd.open) bullRender(); }); }
  (async()=>{ const box=document.getElementById('ntfyBox');
    try{ const r=await fetch('https://ntfy.comea.space/mars-aurora/json?poll=1&since=7d'); if(!r.ok) throw 0; const L=(await r.text()).trim().split('\\n').filter(Boolean).map(l=>JSON.parse(l)).filter(m=>m.event==='message');
      box.innerHTML=L.length?L.slice(-3).reverse().map(m=>`<div class="ntfy"><div class="h">${fDate(m.time*1000)} ${fTime(m.time*1000)}${m.priority>=4?' · <span style="color:var(--bad)">'+M_('priorité élevée')+'</span>':''}${(m.tags||[]).length?' · '+escH(m.tags.join(', ')):''}</div>${m.title?`<b>${escH(m.title)}</b><br>`:''}${escH(m.message||'')}</div>`).join(''):M_('Aucune alerte publiée ces 7 derniers jours.'); box.style.display=''; }
    catch(_){ /* alertes non lisibles depuis la page : l’emplacement reste caché (les instructions d’abonnement sont juste en dessous) */ } })();
})();
'''.replace('__MMETH__',json.dumps(mmeth,ensure_ascii=False)).replace('__LEG__',json.dumps(LEGEND,ensure_ascii=False))
rep("/* ---------- démarrage ---------- */",js_end+"/* ---------- démarrage ---------- */")
# données Mars
evs=json.load(open(M+'/mars_ev.json'))
for e in evs:
    m=re.match(r'Phase maximale : angle de phase ([\d.]+)°, (\d+) % éclairé, défaut ([\d.]+)″',e['n'])
    if m: e['n']='Phase maximale : angle de phase {0}°, {1} % éclairé, défaut {2}″'; e['a']=[[float(m[1]),1],[float(m[2]),0],[float(m[3]),2]]
    m=re.match(r'Plus courte distance Terre–Mars \(([\d.]+) ua, ([\d.]+) millions de km\)',e['n'])
    if m: e['n']='Plus courte distance Terre–Mars ({0} ua, {1} millions de km)'; e['a']=[[float(m[1]),3],[float(m[2]),1]]
md={'e':json.load(open(M+'/mars_eph.json')),'ev':evs,'mo':json.load(open(M+'/moons/moons.json'))}
EVKEYS=sorted({e['n'] for e in evs})
MI=json.load(open(M+'/mars_i18n.json',encoding='utf-8'))
import numpy as np
_S=np.load(M+'/mag/strong.npy'); _M=np.load(M+'/mag/main.npy')
_b64=lambda A: base64.b64encode(np.packbits(A.astype(np.uint8).ravel()).tobytes()).decode()
_cells=[]
lat1=89.5-np.arange(180)
for la0 in np.arange(90,-90,-2.5):
    rows=[k for k in range(180) if la0-2.5<lat1[k]<la0]
    for lo0 in range(0,360,5):
        sub=_M[np.ix_(rows,list(range(lo0,lo0+5)))]; f=sub.mean() if len(rows) else 0
        if f>0: la=la0-1.25; _cells.append([round(float(la),2),(360-(lo0+2.5))%360,round(float(f*np.cos(np.radians(la))),4)])
MAGZ={'s':_b64(_S),'m':_b64(_M),'c':_cells}
print('cellules zone',len(_cells))
rep('<script id="data" type="application/json">/*DATA*/</script>','<script id="data" type="application/json">/*DATA*/</script>\n<script id="mdata" type="application/json">'+json.dumps(md,separators=(',',':'),ensure_ascii=False)+'</script>\n<script id="magz" type="application/json">'+json.dumps(MAGZ,separators=(',',':'))+'</script>\n<script id="mi18n" type="application/json">'+json.dumps(MI,ensure_ascii=False).replace('</','<\\/')+'</script>')
# en-tête pour la publication (Jupiter + Mars)
import re as _re
DESC='Jupiter et Mars 2026-2027 : phénomènes mutuels des satellites galiléens, transits, Grande Tache Rouge ; phase et face nocturne de Mars, méridien central, zone à aurores et campagne d’observation des aurores et nuages martiens. Animations, météo, 9 langues, gratuit.'
TIT='Jupiter et Mars 2026-2027 — phénomènes mutuels, GTR, phase de Mars et aurores martiennes'
def meta(attr,name,val):
    global s
    pat=_re.compile(r'(<meta '+attr+r'="'+_re.escape(name)+r'"[^>]*?content=")[^"]*(")')
    assert pat.search(s), name; s=pat.sub(lambda m:m.group(1)+val+m.group(2),s,count=1)
meta('name','description',DESC); meta('property','og:description',DESC); meta('name','twitter:description',DESC)
meta('property','og:title',TIT); meta('name','twitter:title','Jupiter et Mars 2026-2027'); meta('property','og:site_name','Planetary Events — Jupiter & Mars 2026-2027 — Xavier Meex')
meta('property','og:image:alt','Jupiter avec ses satellites et Mars avec sa zone à aurores')
meta('name','keywords','Jupiter, Mars, phénomènes mutuels, PHEMU 2026, satellites galiléens, Io, Europe, Ganymède, Callisto, occultation, éclipse, transit, Grande Tache Rouge, GTR, Ovale BA, opposition de Mars 2027, aurores martiennes, nuages martiens, champs magnétiques crustaux, Terra Cimmeria, méridien central, Mars aurora, Jupiter mutual events, astronomie, observation')
s=_re.sub(r'"name": "[^"]*", "url": "https://planetary-events.github.io/", "description": "[^"]*"','"name": "Planetary Events — Jupiter & Mars 2026-2027", "url": "https://planetary-events.github.io/", "description": "'+DESC+'"',s,count=1)
s=_re.sub(r'<title>[^<]*</title>','<title>'+TIT+'</title>',s,count=1)
s=s.replace('<meta name="theme-color"','<meta name="application-name" content="Planetary Events">\n<meta name="apple-mobile-web-app-title" content="Planetary Events">\n<meta name="theme-color"',1)

# assemblage (comme build.py) avec la texture de Mars en plus
tex=json.load(open(W+'/tex.json')); tex['m']='data:image/jpeg;base64,'+base64.b64encode(open(M+'/mtex/mars-lo.jpg','rb').read()).decode(); tex['mg']='data:image/png;base64,'+base64.b64encode(open(M+'/mag/mars_mag.png','rb').read()).decode()
out=s.replace('/*DATA*/',open(W+'/data2.json',encoding='utf-8').read().replace('</','<\\/')).replace('/*I18N*/',open(W+'/i18n.json',encoding='utf-8').read().replace('</','<\\/'))\
 .replace('/*OBSAPI*/','https://snowy-limit-3c3cphemu-obs.xavier-meex.workers.dev').replace('/*WORLD*/',open(W+'/world-110m.json').read()).replace('/*TEX*/',json.dumps(tex)).replace('/*LTAB*/',open('/home/claude/long/ltab.json').read()).replace('/*MCORR*/',open(W+'/mcorr2.json').read()).replace('/*GAZ*/',open(W+'/gaz.json',encoding='utf-8').read().replace('</','<\\/'))
os.makedirs(M+'/proto',exist_ok=True)
open(M+'/proto/index.html','w',encoding='utf-8').write(out)
print('ok',len(out))
