import asyncio, json, re
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        pg = await b.new_page(viewport={'width':1400,'height':1000}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:8765/phenomenes_mutuels_jupiter_2026-2027.html?lang=en'); await pg.wait_for_timeout(1500)
        for c in ['TR','GTR','JE']: await pg.click(f'#fType .chip[data-v={c}]')
        await pg.select_option('#fVis','all'); await pg.wait_for_timeout(500)
        await pg.evaluate("""()=>{ const seen=new Set(); for(const e of EV){ const k=e.k+(e.sh?1:0)+(e.hidp?'h':'')+(e.tD&&e.tR?'b':e.tD?'d':'r')+(e.src||''); if(seen.has(k)) continue; seen.add(k); openDetail(e); drawDetail(); } closeDetail(); }""")
        await pg.click('#todayBtn'); await pg.wait_for_timeout(500)
        ms=await pg.evaluate("[...MISSING]")
        json.dump(ms,open('missing_en.json','w'),ensure_ascii=False,indent=0)
        print(len(ms),'errors',errs[:3]); await b.close()
asyncio.run(main())
