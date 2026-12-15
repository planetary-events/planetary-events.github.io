import asyncio, json
from playwright.async_api import async_playwright
JS=r"""
(()=>{
 const out={}, ex={}; const add=(k,s)=>{ out[k]=(out[k]||0)+1; (ex[k]=ex[k]||[]).length<5&&ex[k].push(s); };
 const f=ts=>new Date(ts).toISOString().slice(0,16).replace('T',' ')+' TU';
 const classes={};
 // F. visibilité affichée vs hauteurs réelles du Soleil et de Jupiter pendant le phénomène
 for(const e of EV){ if(!e.v||e.k==='NIGHT') continue; let anyNight=false, anyUp=false, anyGood=false;
   for(let ts=e.t1; ts<=Math.max(e.t1,e.t2); ts+=Math.max(60000,(e.t2-e.t1)/20)){ const v=altOf(ts); if(v.j>0) anyUp=true; if(v.s<-6&&v.j>JMIN) anyGood=true; if(v.s<-12&&v.j>JMIN) anyNight=true; if(e.t2===e.t1) break; }
   const c=e.v.c;
   if(c==='v-ok'&&!anyGood) add('F_dit_visible_mais_jour_ou_Jupiter_bas', title(e)+' '+f(e.t1)+' ['+e.v.t+']');
   if((c==='v-day'||c==='v-low')&&anyNight) add('F_dit_invisible_mais_nuit_et_Jupiter_haut', title(e)+' '+f(e.t1)+' ['+e.v.t+']'); }
 // G. passages au méridien : la tache doit être au méridien central à l'heure annoncée
 for(const e of EV){ if(e.k!=='GTR') continue; const L=e.f?spotLon(e.f,e.tm):grsL(e.tm); let d=((cmII(e.tm)-L)%360+540)%360-180;
   if(Math.abs(d)>0.5) add('G_passage_decale', (e.f||'GTR')+' '+f(e.tm)+' écart '+d.toFixed(2)+'°'); }
 // H. éclipse par Jupiter : juste avant la disparition (D) le satellite doit être visible, juste après la réapparition (R) aussi
 for(const r of D.je){ const s=r[0]; for(const [tt,sg] of [[r[1],-1],[r[2],1]]){ if(!tt) continue; const o=moonsLow(tt+sg*3*60000)[s-1];
   if(o.z>0&&o.x*o.x+(o.y*FLAT)**2<1) add('H_satellite_cache_au_moment_D_ou_R', NAMES[s]+' '+f(tt)); } }
 return {classes, counts:out, examples:ex};
})()
"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        pg = await b.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang=fr'); await pg.wait_for_timeout(1500)
        r=await pg.evaluate(JS); print(json.dumps(r,ensure_ascii=False,indent=1)); print(errs); await b.close()
asyncio.run(main())
