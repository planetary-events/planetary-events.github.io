import asyncio, json
from playwright.async_api import async_playwright
JS=r"""
(()=>{
 MCORR.n=0; const out={}, ex={}; const add=(k,s)=>{ out[k]=(out[k]||0)+1; (ex[k]=ex[k]||[]).length<4&&ex[k].push(s); };
 const f=ts=>new Date(ts).toISOString().slice(0,16).replace('T',' ')+' TU';
 const hid=(o)=>o.z>0&&o.x*o.x+(o.y*FLAT)**2<1;
 const t0=Math.min(...D.je.map(r=>r[1]||r[2])), t1=Math.max(...D.je.map(r=>r[1]||r[2]));
 // A. transits de satellites (IMCCE) : au milieu, le satellite doit être devant le disque
 for(const o of TRL){ if(o.sh) continue; const m=(o.t1+o.t2)/2, S=moonsLow(m)[o.s-1];
   if(S.z>0) add('A_transit_satellite_derriere', NAMES[o.s]+' '+f(m)+' z>0');
   else if(Math.abs(S.x)>1.15) add('A_transit_hors_disque', NAMES[o.s]+' '+f(m)+' x='+S.x.toFixed(2)); }
 // B. éclipses par Jupiter : bornes cohérentes
 for(const r of D.je){ const [p,q]=jeInt(r), s=r[0], nm=NAMES[s];
   if(!(q>p)) add('B_intervalle_vide', nm+' '+f(r[1]||r[2]));
   if(q-p>4.5*3600000) add('B_intervalle_trop_long', nm+' '+f(p)+' '+((q-p)/60000).toFixed(0)+' min');
   for(let ts=p+60000; ts<q-60000; ts+=5*60000){ const S=moonsLow(ts)[s-1]; if(S.z<0){ add('B_ombre_mais_devant_Jupiter', nm+' '+f(ts)); break; } } }
 // C. balayage de la saison toutes les 5 min : contradictions entre états affichés
 const inJE=(s,ts)=>D.je.some(r=>r[0]===s&&jeInt(r)[0]<=ts&&ts<=jeInt(r)[1]);
 const jeBy={1:[],2:[],3:[],4:[]}; D.je.forEach(r=>jeBy[r[0]].push(jeInt(r)));
 const trBy={1:[],2:[],3:[],4:[]}, shBy={1:[],2:[],3:[],4:[]}; TRL.forEach(o=>(o.sh?shBy:trBy)[o.s].push([o.t1,o.t2]));
 const inI=(L,ts)=>L.some(([a,b])=>a<=ts&&ts<=b);
 let n=0;
 for(let ts=t0; ts<=t1; ts+=5*60000){ const ML=moonsLow(ts);
   for(let s=1;s<=4;s++){ const o=ML[s-1], dark=inI(jeBy[s],ts), tr=inI(trBy[s],ts), sh=inI(shBy[s],ts), h=hid(o); n++;
     if(dark&&tr) add('C_dans_ombre_ET_devant_disque', NAMES[s]+' '+f(ts));
     if(h&&tr) add('C_cache_ET_en_transit', NAMES[s]+' '+f(ts));
     if(dark&&sh) add('C_dans_ombre_ET_ombre_portee', NAMES[s]+' '+f(ts));
     // satellite affiché à côté du disque, éclairé, alors qu'il est géométriquement dans le cône d'ombre (contrôle grossier)
     if(!dark&&!h&&!tr&&o.z>0&&Math.abs(o.x)<1.0&&Math.abs(o.y*FLAT)<1.0) add('C_derriere_disque_mais_visible?', NAMES[s]+' '+f(ts));
   } }
 // D. phénomènes mutuels : les deux satellites proches au maximum (méthode simplifiée ~0,1 RJ)
 for(const e of EV){ if(e.k!=='OC') continue; const ML=moonsLow(e.tm), A=ML[e.a-1], B=ML[e.b-1], d=Math.hypot(A.x-B.x,(A.y-B.y));
   if(d>0.35) add('D_occultation_satellites_eloignes', title(e)+' '+f(e.tm)+' d='+d.toFixed(2)+' RJ');
   if(B.z<A.z) add('D_occultant_derriere_occulte', title(e)+' '+f(e.tm)); }
 // E. phénomène mutuel pendant que la cible est dans l'ombre de Jupiter ou cachée (devrait être signalé comme invisible)
 for(const e of EV){ if(e.k!=='OC'&&e.k!=='EC') continue; const B=moonsLow(e.tm)[e.b-1];
   if(inJE(e.b,e.tm)) add('E_mutuel_cible_dans_ombre_Jupiter', title(e)+' '+f(e.tm)+' hidp='+(e.hidp?1:0));
   if(hid(B)&&!e.hidp) add('E_mutuel_cible_cachee_non_signale', title(e)+' '+f(e.tm)); }
 return {samples:n, counts:out, examples:ex};
})()
"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        pg = await b.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang=fr'); await pg.wait_for_timeout(1500)
        r=await pg.evaluate(JS); print(json.dumps(r,ensure_ascii=False,indent=1)); print(errs); await b.close()
asyncio.run(main())
