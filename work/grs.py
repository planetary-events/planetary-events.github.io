import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        pg = await b.new_page(viewport={'width':1300,'height':1000}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang=fr'); await pg.wait_for_timeout(1500)
        await pg.click('#fType .chip[data-v=GTR]'); await pg.wait_for_timeout(300)
        await pg.evaluate("openDetail(EV.find(e=>e.k==='GTR'&&e.t1>Date.now()))"); await pg.wait_for_timeout(600)
        await pg.evaluate("GRS.show=true; document.getElementById('grsShow').checked=true; const e=cur; const [a]=winOf(e); sl.value=(e.tm-a)/60000; drawDetail();"); await pg.wait_for_timeout(300)
        el=await pg.query_selector('#cv1'); await el.screenshot(path='grs_mid.png')
        await pg.evaluate("const e=cur; const [a]=winOf(e); sl.value=(e.tm-a)/60000-90; drawDetail();"); await pg.wait_for_timeout(300)
        el=await pg.query_selector('#cv1'); await el.screenshot(path='grs_early.png')
        print(errs); await b.close()
asyncio.run(main())
