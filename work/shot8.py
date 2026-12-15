import asyncio
from playwright.async_api import async_playwright
URL='file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        pg = await b.new_page(viewport={'width':1300,'height':1000})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(1200)
        for js in ["EV.find(e=>e.k==='OC'&&e.t1>Date.now())","EV.find(e=>e.k==='DT'&&e.t1>Date.now())","EV.find(e=>e.k==='TR'&&e.t1>Date.now())","EV.find(e=>e.k==='GTR'&&e.t1>Date.now())"]:
            await pg.evaluate(f"openDetail({js})"); await pg.wait_for_timeout(300)
            v0=await pg.evaluate("[sl.value,sl.min,sl.max,sl.step]")
            await pg.click('#playBtn'); await pg.wait_for_timeout(1500)
            v1=await pg.evaluate("sl.value"); await pg.click('#playBtn') ; print(js[14:20], v0, '->', v1)
            await pg.click('#closeBtn')
        print(errs); await b.close()
asyncio.run(main())
