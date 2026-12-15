import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        pg = await b.new_page(viewport={'width':1300,'height':1300})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
        await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027_Liege.html'); await pg.wait_for_timeout(1000)
        await pg.evaluate("openDetail(EV[367])"); await pg.wait_for_timeout(400)
        el = await pg.query_selector('#detail .box'); await el.screenshot(path='alt_dt.png')
        await pg.click('#closeBtn')
        await pg.evaluate("openDetail(EV.find(e=>e.k==='OC'&&e.jup[0]<12&&e.jup[2]>8&&e.t1>Date.now()) || EV.find(e=>e.k==='OC'&&e.t1>Date.now()))"); await pg.wait_for_timeout(400)
        el = await pg.query_selector('#detail .box'); await el.screenshot(path='alt_occ.png')
        print('errors', errs)
        await b.close()
asyncio.run(main())
