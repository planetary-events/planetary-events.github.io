t=open('template.html',encoding='utf-8').read()
def rep(a,b,cnt=1):
    global t
    n=t.count(a)
    assert n==cnt,(n,a[:100])
    t=t.replace(a,b)
rep('''function dtObjTxt(o){''','''function hidTxt(e){ return e.hidw.startsWith('satellite')? t('{0} est dans l’ombre de Jupiter pendant {1} % du phénomène',NAMES[e.a],e.hidp) : t('{0} est derrière le globe de Jupiter pendant {1} % du phénomène',NAMES[e.b],e.hidp); }
function dtObjTxt(o){''')
# carte
rep('''x.fillText(p2(lab)+'h',PAD.l-5,Y);''','''x.fillText(p2(lab)+(LANG==='fr'?'h':':00'),PAD.l-5,Y);''')
rep('''      const lab = g.pxd>110 ? `nuit du ${JOURS[d1.getUTCDay()]} ${d1.getUTCDate()} au ${JOURS[d2.getUTCDay()]} ${d2.getUTCDate()} ${MOIS[d2.getUTCMonth()]}`
        : g.pxd>60 ? `${JOURS[d1.getUTCDay()]} ${d1.getUTCDate()}/${d1.getUTCMonth()+1}` : `${d1.getUTCDate()}/${d1.getUTCMonth()+1}`;''','''      const lab = g.pxd>110 ? (LANG==='fr'?`nuit du ${JOURS[d1.getUTCDay()]} ${d1.getUTCDate()} au ${JOURS[d2.getUTCDay()]} ${d2.getUTCDate()} ${MOIS[d2.getUTCMonth()]}`:t('nuit du {0} au {1}',DFMT3.format(d1),DFMT2.format(d2)))
        : g.pxd>60 ? (LANG==='ja'?`${d1.getUTCMonth()+1}/${d1.getUTCDate()} (${JOURS[d1.getUTCDay()]})`:`${JOURS[d1.getUTCDay()]} ${d1.getUTCDate()}/${d1.getUTCMonth()+1}`) : (LANG==='ja'?`${d1.getUTCMonth()+1}/${d1.getUTCDate()}`:`${d1.getUTCDate()}/${d1.getUTCMonth()+1}`);''')
rep('''const marks=[[Date.UTC(2026,9,10,12),'Terre dans le plan'],[Date.UTC(2026,11,16,12),'Équinoxe'],[Date.UTC(2027,1,11,12),'Opposition']];''','''const marks=[[Date.UTC(2026,9,10,12),t('Terre dans le plan')],[Date.UTC(2026,11,16,12),t('Équinoxe')],[Date.UTC(2027,1,11,12),t('Opposition')]];''')
rep('''const txt=e.k==='JE'?`${fTime(e.t1)} ${NAMES[e.s]} ${e.tD&&e.tR?'éclipsé par Jupiter (jusqu’à '+fTime(e.tR)+')':e.tD?'disparaît dans l’ombre de Jupiter':'sort de l’ombre de Jupiter'}`:e.k==='GTR'?`GTR visible ${fTime(e.t1)}–${fTime(e.t2)} · MC ${fTime(e.tm)}`''','''const txt=e.k==='JE'?`${fTime(e.t1)} `+(e.tD&&e.tR?t('{0} éclipsé par Jupiter (jusqu’à {1})',NAMES[e.s],fTime(e.tR)):e.tD?t('{0} disparaît dans l’ombre de Jupiter',NAMES[e.s]):t('{0} sort de l’ombre de Jupiter',NAMES[e.s])):e.k==='GTR'?`${t('GTR visible')} ${fTime(e.t1)}–${fTime(e.t2)} · ${t('MC')} ${fTime(e.tm)}`''')
rep('''const txt=`${fTime(m.t1)} ${title(m)} (pendant le transit)`;''','''const txt=`${fTime(m.t1)} ${title(m)} ${t('(pendant le transit)')}`;''')
rep('''x.fillText('maintenant '+fTime(NOW),''','''x.fillText(t('maintenant')+' '+fTime(NOW),''')
rep('''${e.t1===e.t2?'à '+fTime(e.t1):fTime(e.t1)+' → '+fTime(e.t2)}<br>${e.df===undefined?'':'Chute d’éclat '+nf(e.df,0)+' % · '}''','''${e.t1===e.t2?t('à {0}',fTime(e.t1)):fTime(e.t1)+' → '+fTime(e.t2)}<br>${e.df===undefined?'':t('Chute d’éclat')+' '+nf(e.df,0)+' % · '}''')
rep('''<br><span class="small">Cliquer pour le détail</span>`;''','''<br><span class="small">${t('Cliquer pour le détail')}</span>`;''')
rep('''textContent=`${r.nd} nuit${r.nd>1?'s':''} affichée${r.nd>1?'s':''} — la liste suit la même période`; }''','''textContent=(r.nd>1?t('{0} nuits affichées',r.nd):t('{0} nuit affichée',r.nd))+' — '+t('la liste suit la même période'); }''')
# détail
rep('''const TAGS={OC:'Occultation',EC:'Éclipse',TR:'Transit simple',GTR:'Grande Tache Rouge',JE:'Éclipse par Jupiter'};''','''const TAGS={OC:t('Occultation'),EC:t('Éclipse'),TR:t('Transit simple'),GTR:t('Grande Tache Rouge'),JE:t('Éclipse par Jupiter')};''')
rep('''(e.k==='JE'?`${fDate(e.t1)} · ${e.tD?'disparition '+fTime(e.tD,1):'disparition cachée derrière le globe'} · ${e.tR?'réapparition '+fTime(e.tR,1):'réapparition cachée derrière le globe'} (${tzLabel()})`:e.k==='GTR'?`${fDate(e.t1)} · apparition au bord est ${fTime(e.t1)} · <b>méridien central ${fTime(e.tm,1)}</b> · disparition au bord ouest ${fTime(e.t2)} (${tzLabel()})`+(TMODE==='ut'?'':` · MC ${fUT(e.tm,1)}`)''','''(e.k==='JE'?`${fDate(e.t1)} · ${e.tD?t('disparition {0}',fTime(e.tD,1)):t('disparition cachée derrière le globe')} · ${e.tR?t('réapparition {0}',fTime(e.tR,1)):t('réapparition cachée derrière le globe')} (${tzLabel()})`:e.k==='GTR'?`${fDate(e.t1)} · ${t('apparition au bord est {0}',fTime(e.t1))} · <b>${t('méridien central {0}',fTime(e.tm,1))}</b> · ${t('disparition au bord ouest {0}',fTime(e.t2))} (${tzLabel()})`+(TMODE==='ut'?'':` · ${t('MC')} ${fUT(e.tm,1)}`)''')
rep('''+` · site : ${SITE.name}`;''','''+` · ${t('site : {0}',SITE.name)}`;''')
rep('''let facts=[fact('Visibilité depuis '+SITE.name,''','''let facts=[fact(t('Visibilité depuis {0}',SITE.name),''')
rep('''fact('Disparition dans l’ombre',e.tD?`${fTime(e.tD,1)} <span class="small">(${fUT(e.tD,1)})</span>`:'non visible (derrière le globe)'),
    fact('Réapparition',e.tR?`${fTime(e.tR,1)} <span class="small">(${fUT(e.tR,1)})</span>`:'non visible (derrière le globe)'),
    fact('Hauteur de Jupiter',e.jup.map(a=>nf(a,0)+'°').filter((v,i,a)=>a.indexOf(v)===i).join(' / ')), fact('Hauteur du Soleil',e.sun.map(a=>nf(a,0)+'°').filter((v,i,a)=>a.indexOf(v)===i).join(' / ')),
    fact('Source des heures',e.srcd), fact('Diamètre apparent de Jupiter',nf(2*rjAt(e.tm),1)+'″'));''','''fact(t('Disparition dans l’ombre'),e.tD?`${fTime(e.tD,1)} <span class="small">(${fUT(e.tD,1)})</span>`:t('non visible (derrière le globe)')),
    fact(t('Réapparition'),e.tR?`${fTime(e.tR,1)} <span class="small">(${fUT(e.tR,1)})</span>`:t('non visible (derrière le globe)')),
    fact(t('Hauteur de Jupiter'),e.jup.map(a=>nf(a,0)+'°').filter((v,i,a)=>a.indexOf(v)===i).join(' / ')), fact(t('Hauteur du Soleil'),e.sun.map(a=>nf(a,0)+'°').filter((v,i,a)=>a.indexOf(v)===i).join(' / ')),
    fact(t('Source des heures'),t(e.srcd)), fact(t('Diamètre apparent de Jupiter'),nf(2*rjAt(e.tm),1)+'″'));''')
rep('''facts.push(fact('Visible sur le disque',`${fTime(e.t1)} → ${fTime(e.t2)} <span class="small">(bord est → bord ouest)</span>`), fact('Passage au méridien central',fTime(e.tm,1)),
    fact('Bien placée (±1 h autour du méridien)',`${fTime(e.tm-3600000)} → ${fTime(e.tm+3600000)}`),
    ...(e.nightwin?[fact('Visible de nuit depuis '+SITE.name,`${fTime(e.nightwin[0])} → ${fTime(e.nightwin[1])}`)]:[]),
    fact('Hauteur de Jupiter (apparition / méridien / disparition)',e.jup.map(a=>nf(a,0)+'°').join(' / ')), fact('Hauteur du Soleil (apparition / méridien / disparition)',e.sun.map(a=>nf(a,0)+'°').join(' / ')),
    fact('Longitude de la GTR (Système II)',nf(grsL(e.tm),1)+'°'), fact('Diamètre apparent de Jupiter',nf(2*rjAt(e.tm),1)+'″'));
  else facts.push(fact('Hauteur de Jupiter (début / milieu / fin)',e.jup.map(a=>nf(a,0)+'°').join(' / ')),
    fact('Hauteur du Soleil (début / milieu / fin)',e.sun.map(a=>nf(a,0)+'°').join(' / ')),
    fact('Durée',fDur(e.dur)));''','''facts.push(fact(t('Visible sur le disque'),`${fTime(e.t1)} → ${fTime(e.t2)} <span class="small">(${t('bord est → bord ouest')})</span>`), fact(t('Passage au méridien central'),fTime(e.tm,1)),
    fact(t('Bien placée (±1 h autour du méridien)'),`${fTime(e.tm-3600000)} → ${fTime(e.tm+3600000)}`),
    ...(e.nightwin?[fact(t('Visible de nuit depuis {0}',SITE.name),`${fTime(e.nightwin[0])} → ${fTime(e.nightwin[1])}`)]:[]),
    fact(t('Hauteur de Jupiter (apparition / méridien / disparition)'),e.jup.map(a=>nf(a,0)+'°').join(' / ')), fact(t('Hauteur du Soleil (apparition / méridien / disparition)'),e.sun.map(a=>nf(a,0)+'°').join(' / ')),
    fact(t('Longitude de la GTR (Système II)'),nf(grsL(e.tm),1)+'°'), fact(t('Diamètre apparent de Jupiter'),nf(2*rjAt(e.tm),1)+'″'));
  else facts.push(fact(t('Hauteur de Jupiter (début / milieu / fin)'),e.jup.map(a=>nf(a,0)+'°').join(' / ')),
    fact(t('Hauteur du Soleil (début / milieu / fin)'),e.sun.map(a=>nf(a,0)+'°').join(' / ')),
    fact(t('Durée'),fDur(e.dur)));''')
rep('''facts.push(fact('Phénomène mutuel pendant cette période',''','''facts.push(fact(t('Phénomène mutuel pendant cette période'),''')
rep('''if(e.nightwin) facts.push(fact('Observable de nuit depuis '+SITE.name,`${fTime(e.nightwin[0])} → ${fTime(e.nightwin[1])}`)); facts.push(fact('Diamètre apparent de Jupiter',nf(2*e.rj,1)+'″')); facts.push(fact('Source des heures',e.srcd));''','''if(e.nightwin) facts.push(fact(t('Observable de nuit depuis {0}',SITE.name),`${fTime(e.nightwin[0])} → ${fTime(e.nightwin[1])}`)); facts.push(fact(t('Diamètre apparent de Jupiter'),nf(2*e.rj,1)+'″')); facts.push(fact(t('Source des heures'),t(e.srcd)));''')
rep('''facts.push(fact(e.k==='TR'?'Autres objets sur le disque':'Satellites / ombres sur le disque',oth.length?oth.map(o=>`${dtObjTxt(o)} <span class="small">${fTime(o.t1)}–${fTime(o.t2)}</span>`).join('<br>'):'aucun'));''','''facts.push(fact(e.k==='TR'?t('Autres objets sur le disque'):t('Satellites / ombres sur le disque'),oth.length?oth.map(o=>`${dtObjTxt(o)} <span class="small">${fTime(o.t1)}–${fTime(o.t2)}</span>`).join('<br>'):t('aucun')));''')
rep('''    facts.push(fact('Chute d’éclat (les deux satellites)',`${nf(e.df,0)} % <span class="small">· Δm ${nf(e.dm,2)} mag</span>`));
    facts.push(fact('Paramètre d’impact',nf(e.imp,3)));
    facts.push(fact(`Distance de ${NAMES[e.b]} au centre de Jupiter`,nf(e.dc,1)+'″'));
    facts.push(fact('Distance au limbe de Jupiter',e.dl<0?'devant le disque':nf(e.dl,1)+'″'));
    facts.push(fact('Diamètre apparent de Jupiter',nf(2*e.rj,1)+'″'));
    if(e.hidp) facts.push(fact('Partiellement masqué par Jupiter',`${e.hidw.startsWith('satellite')?NAMES[e.a]:NAMES[e.b]} ${e.hidw.replace('satellite éclipsant ','')} pendant ${e.hidp} % du phénomène`));
    facts.push(fact('Source des valeurs',e.srcd||e.src));''','''    facts.push(fact(t('Chute d’éclat (les deux satellites)'),`${nf(e.df,0)} % <span class="small">· Δm ${nf(e.dm,2)} mag</span>`));
    facts.push(fact(t('Paramètre d’impact'),nf(e.imp,3)));
    facts.push(fact(t('Distance de {0} au centre de Jupiter',NAMES[e.b]),nf(e.dc,1)+'″'));
    facts.push(fact(t('Distance au limbe de Jupiter'),e.dl<0?t('devant le disque'):nf(e.dl,1)+'″'));
    facts.push(fact(t('Diamètre apparent de Jupiter'),nf(2*e.rj,1)+'″'));
    if(e.hidp) facts.push(fact(t('Partiellement masqué par Jupiter'),hidTxt(e)));
    facts.push(fact(t('Source des valeurs'),t(e.srcd||e.src)));''')
rep('''    if(e.nightwin) facts.push(fact('Observable de nuit depuis '+SITE.name,`${fTime(e.nightwin[0])} → ${fTime(e.nightwin[1])}`));
    facts.push(fact('Diamètre apparent de Jupiter',nf(2*e.rj,1)+'″'));
    facts.push(fact('Objets sur le disque',''','''    if(e.nightwin) facts.push(fact(t('Observable de nuit depuis {0}',SITE.name),`${fTime(e.nightwin[0])} → ${fTime(e.nightwin[1])}`));
    facts.push(fact(t('Diamètre apparent de Jupiter'),nf(2*e.rj,1)+'″'));
    facts.push(fact(t('Objets sur le disque'),''')
rep('''textContent='Globe de Jupiter (satellites et ombres)';''','''textContent=t('Globe de Jupiter (satellites et ombres)');''')
rep('''textContent='Chronologie des transits';''','''textContent=t('Chronologie des transits');''')
rep('''innerHTML=(e.k==='JE'?'Faites glisser le curseur pour voir le satellite s’éteindre ou se rallumer en entrant dans l’ombre de Jupiter ou en en sortant (de 15 min avant à 15 min après). Positions des satellites calculées (méthode simplifiée). ':e.k==='GTR'?'Faites glisser le curseur pour suivre la rotation de Jupiter, de l’apparition de la GTR au bord est (gauche) à sa disparition au bord ouest (droite). Satellites et ombres sur le disque placés par interpolation. ':e.k==='TR'?'Faites glisser le curseur pour suivre le passage (de 15 min avant à 15 min après). Satellites et ombres placés par interpolation entre l’entrée et la sortie du disque. ':'Faites glisser le curseur pour suivre le phénomène (de 15 min avant à 15 min après). ')+'Les ombres sont en noir, les satellites en couleur, la Grande Tache Rouge en rouge brique (position réglable ci-dessus). Schéma calculé (théorie E5), équateur de Jupiter horizontal, Nord en haut, Ouest à droite.';''','''innerHTML=(e.k==='JE'?t('Faites glisser le curseur pour voir le satellite s’éteindre ou se rallumer en entrant dans l’ombre de Jupiter ou en en sortant (de 15 min avant à 15 min après). Positions des satellites calculées (méthode simplifiée).'):e.k==='GTR'?t('Faites glisser le curseur pour suivre la rotation de Jupiter, de l’apparition de la GTR au bord est (gauche) à sa disparition au bord ouest (droite). Satellites et ombres sur le disque placés par interpolation.'):e.k==='TR'?t('Faites glisser le curseur pour suivre le passage (de 15 min avant à 15 min après). Satellites et ombres placés par interpolation entre l’entrée et la sortie du disque.'):t('Faites glisser le curseur pour suivre le phénomène (de 15 min avant à 15 min après).'))+' '+t('Les ombres sont en noir, les satellites en couleur, la Grande Tache Rouge en rouge brique (position réglable ci-dessus). Schéma calculé (théorie E5), équateur de Jupiter horizontal, Nord en haut, Ouest à droite.');''')
rep('''textContent= e.k==='OC'?`Gros plan : ${NAMES[e.a]} passe devant ${NAMES[e.b]}`:`Gros plan : l’ombre ${NAMES_DE[e.a]} sur ${NAMES[e.b]}`;''','''textContent= e.k==='OC'?t('Gros plan : {0} passe devant {1}',NAMES[e.a],NAMES[e.b]):t('Gros plan : l’ombre {0} sur {1}',NAMES_DE[e.a],NAMES[e.b]);''')
rep('''textContent= e.k==='OC'?'Courbe de lumière (flux combiné des deux satellites)':`Courbe de lumière (flux ${NAMES_DE[e.b]})`;''','''textContent= e.k==='OC'?t('Courbe de lumière (flux combiné des deux satellites)'):t('Courbe de lumière (flux {0})',NAMES_DE[e.b]);''')
rep('''innerHTML=`Faites glisser le curseur pour suivre le phénomène de ${e.half} min avant à ${e.half} min après le maximum. Schéma et courbe calculés avec la théorie E5${e.src==='IMCCE'?' ; les heures, l’impact et la chute d’éclat affichés sont ceux de l’IMCCE (léger écart possible avec le schéma)':''}. ${e.k==='EC'?'Ombre pure (umbra) en noir, pénombre en dégradé. ':''}Équateur de Jupiter horizontal, Nord en haut, Ouest à droite.`;''','''innerHTML=t('Faites glisser le curseur pour suivre le phénomène de {0} min avant à {0} min après le maximum.',e.half)+' '+t('Schéma et courbe calculés avec la théorie E5.')+(e.src==='IMCCE'?' '+t('Les heures, l’impact et la chute d’éclat affichés sont ceux de l’IMCCE (léger écart possible avec le schéma).'):'')+' '+(e.k==='EC'?t('Ombre pure (umbra) en noir, pénombre en dégradé.')+' ':'')+t('Équateur de Jupiter horizontal, Nord en haut, Ouest à droite.');''')
rep('''textContent='Configuration générale';''','''textContent=t('Configuration générale');''')
rep('''x.fillText('horizon',pl+4,Y(0)+13);''','''x.fillText(t('horizon'),pl+4,Y(0)+13);''')
rep('''const txt=`Jupiter ${nf(v.j,1)}° · Soleil ${nf(v.s,0)}°`;''','''const txt=t('Jupiter {0}° · Soleil {1}°',nf(v.j,1),nf(v.s,0));''')
rep('''${e.k==='GTR'?'/ méridien central':e.k==='JE'?(e.t1===e.t2?'/ phénomène':'/ milieu'):isGlobe(e)?'/ milieu':'/ maximum'}`''','''/ ${e.k==='GTR'?t('méridien central'):e.k==='JE'?(e.t1===e.t2?t('phénomène'):t('milieu')):isGlobe(e)?t('milieu'):t('maximum')}`''')
rep('''return ` · <span style="color:${c}">Jupiter à <b>${nf(v.j,0)}°</b></span> <span class="small">(Soleil ${nf(v.s,0)}°)</span>`;''','''return ` · <span style="color:${c}">${t('Jupiter à {0}',`<b>${nf(v.j,0)}°</b>`)}</span> <span class="small">(${t('Soleil {0}°',nf(v.s,0))})</span>`;''')
rep('''innerHTML=`Méridien central (Syst. II) : <b>${nf(cmII(ts),1)}°</b> · GTR à ${nf(grsL(ts),1)}° · passage de la GTR au méridien central ${tr<ts?'il y a':'dans'} ${fDur(Math.abs(tr-ts)/60000)} (<b>${fTime(tr)}</b>)`;''','''innerHTML=`${t('Méridien central (Syst. II) :')} <b>${nf(cmII(ts),1)}°</b> · ${t('GTR à {0}°',nf(grsL(ts),1))} · ${tr<ts?t('passage de la GTR au méridien central il y a {0}',fDur(Math.abs(tr-ts)/60000)):t('passage de la GTR au méridien central dans {0}',fDur(Math.abs(tr-ts)/60000))} (<b>${fTime(tr)}</b>)`;''')
rep('''playBtn.textContent='❚❚ Pause';''','''playBtn.textContent='❚❚ '+t('Pause');''')
rep('''playBtn.textContent='▶ Lecture'; }''','''playBtn.textContent='▶ '+t('Lecture'); }''')
rep('''label(x,NAMES[e.b]+' (derrière)',cx,cy+rt*sc+16);
    label(x,NAMES[e.a]+' (devant)',''','''label(x,t('{0} (derrière)',NAMES[e.b]),cx,cy+rt*sc+16);
    label(x,t('{0} (devant)',NAMES[e.a]),''')
rep('''label(x,`ombre ${NAMES_DE[e.a]}`,''','''label(x,t('ombre {0}',NAMES_DE[e.a]),''')
rep('''label(x,'ombre '+NAMES_DE[i+1],''','''label(x,t('ombre {0}',NAMES_DE[i+1]),''')
rep('''label(x,'ombre '+NAMES_DE[o.s],''','''label(x,t('ombre {0}',NAMES_DE[o.s]),''')
rep('''x.fillText('N ↑   O →',w-10,16);''','''x.fillText(t('N ↑   O →'),w-10,16);''',3)
rep('''x.fillText('O →',w-8,14);''','''x.fillText(t('O →'),w-8,14);''')
rep('''label(x,NAMES[s]+(o.e?' (éclipsé)':''),''','''label(x,NAMES[s]+(o.e?' '+t('(éclipsé)'):''),''')
rep('''label(x,NAMES[s]+(dark?' (dans l’ombre)':''),''','''label(x,NAMES[s]+(dark?' '+t('(dans l’ombre)'):''),''')
rep('''for(const [tt,lab] of [[e.tD,'disparition'],[e.tR,'réapparition']])''','''for(const [tt,lab] of [[e.tD,t('disparition')],[e.tR,t('réapparition')]])''')
rep('''x.fillText((m.k==='OC'?'Occ. ':'Écl. ')+NAMES[m.a]+' → '+NAMES[m.b],6,y+11);''','''x.fillText((m.k==='OC'?t('Occ.'):t('Écl.'))+' '+NAMES[m.a]+' → '+NAMES[m.b],6,y+11);''')
open('template.html','w',encoding='utf-8').write(t)
print('ok')
