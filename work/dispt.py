import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        pg = await b.new_page(viewport={'width':1300,'height':1000}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang=fr'); await pg.wait_for_timeout(1500)
        r=await pg.evaluate("""(()=>{ const out={}; for(const k of ['OC','EC','DT','TR','GTR','JE']){ let tot=0,ok=0,up=0; for(const e of EV.filter(e=>e.k===k&&e.t1>Date.now()).slice(0,15)){ openDetail(e,'evt'); tot++; if(altOf(e.tm).j>2) up++; if(document.getElementById('dFacts').innerText.includes('Dispersion')) ok++; } out[k]=[tot,up,ok]; } closeDetail(); return out; })()""")
        print(r, errs); await b.close()
asyncio.run(main())
