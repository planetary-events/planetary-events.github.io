import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        pg = await b.new_page(viewport={'width':1300,'height':1000})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
        await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027_Liege.html'); await pg.wait_for_timeout(1000)
        # trouver un double transit de nuit où la GTR est visible au milieu
        idx = await pg.evaluate("""(()=>{ for(const e of EV){ if(e.k==='DT'&&e.v.night&&e.t1>Date.now()){ const r=Math.PI/180; if(Math.cos((cmII(e.tm)-grsL(e.tm))*r)>0.4) return e.id; } } return -1; })()""")
        print('id',idx)
        await pg.evaluate(f"openDetail(EV[{idx}])"); await pg.wait_for_timeout(500)
        el = await pg.query_selector('#detail .box'); await el.screenshot(path='grs.png')
        print(await pg.evaluate("[cmII(Date.UTC(1992,11,16,0,0,0)-69200), grsL(Date.now())]"))
        m = await b.new_page(viewport={'width':390,'height':844}, device_scale_factor=2)
        await m.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027_Liege.html'); await m.wait_for_timeout(1000)
        await m.evaluate(f"openDetail(EV[{idx}])"); await m.wait_for_timeout(400)
        await m.evaluate("document.getElementById('slider').scrollIntoView()"); await m.wait_for_timeout(200)
        await m.screenshot(path='grs_m.png')
        print('errors', errs)
        await b.close()
asyncio.run(main())
