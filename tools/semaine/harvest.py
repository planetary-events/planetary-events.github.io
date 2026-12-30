#!/usr/bin/env python3
"""Relevé des phénomènes rares de 2016–2035, par la page elle-même (mêmes calculs, mêmes données IMCCE), pour le bandeau
« À observer cette semaine » : la page de chaque planète connaît ainsi aussi les moments rares des deux autres.

Pour chaque planète et chaque saison : phénomènes retenus, instant, code, détail et position (AD, Déc.) de la planète à cet instant
(la page calcule la hauteur pour le lieu de l'observateur). Indépendant du lieu.
  Jupiter : doubles (et triples) phénomènes DT (catégorie), phénomènes mutuels OC/EC, ombre de Callisto ;
  Saturne : doubles transits DT, ombre de Titan, dates remarquables des anneaux DR ;
  Mars    : dates clés (opposition, plus courte distance, phase maximale…).
Sortie : work/rares.json — [minutes depuis 1970, planète, code, détail, AD, Déc.]
Usage : python3 tools/semaine/harvest.py   (page servie sur http://localhost:8765, voir mars/qb.sh)
"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
ICI = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ICI, '..', '..', 'work', 'rares.json')
CH = '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'
U = 'http://localhost:8765/index.html'
JS = r"""async(pl)=>{ const out=[], seen=new Set();
  const rd=ts=>[Math.round(ephI(EPH.jra,ts,1)*100)/100, Math.round(ephI(EPH.jdec,ts)*100)/100];
  const take=()=>{ for(const e of EV){ let c=null, x='';
      if(pl==='J'){ if(e.k==='DT'){ c='DT'; x=(e.cats||[e.cat]).includes('triple')?'triple':(e.cat||'mixte'); } else if(e.k==='OC'||e.k==='EC'){ c='MU'; x=e.k+e.a+e.b; } else if(e.k==='TR'&&e.sh&&e.s===4){ c='SH'; x='4'; } }
      else if(pl==='S'){ if(e.k==='DT'){ c='DT'; x=e.cat||'mixte'; } else if(e.k==='TR'&&e.sh&&e.s===6){ c='SH'; x='6'; } else if(e.k==='DR'){ c='DR'; x=e.dk; } }
      else { if(e.k==='GTR'&&e.f==='KEY'){ c='KEY'; x=e.name||''; } }
      if(!c) continue; const tm=c==='DT'||c==='SH'?e.tm:e.tm, key=c+Math.round(tm/60000); if(seen.has(key)) continue; seen.add(key);
      out.push([Math.round(tm/60000), pl, c, x, ...rd(tm), Math.round((e.t2-e.t1)/60000)]); } };
  for(const lab of SEAS_LABS){ await new Promise(res=>{ let done=false; const fin=()=>{ if(!done){ done=true; res(); } }; try{ calSeason(lab,fin); }catch(_){ fin(); } setTimeout(fin,20000); }); take(); }
  return out; }"""

async def main():
    allr = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CH)
        for pl, q in (('J', 'jupiter'), ('S', 'saturn'), ('M', 'mars')):
            pg = await b.new_page(); await pg.goto(f'{U}?planet={q}&lang=fr'); await pg.wait_for_timeout(5000)
            r = await pg.evaluate(JS, pl); allr += r
            from collections import Counter
            print(q, len(r), dict(Counter(x[2] for x in r)), flush=True); await pg.close()
        await b.close()
    allr.sort(key=lambda r: r[0])
    json.dump(allr, open(OUT, 'w'), ensure_ascii=False, separators=(',', ':'))
    print(len(allr), 'phénomènes →', OUT, os.path.getsize(OUT), 'o')

asyncio.run(main())
