import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        pg = await b.new_page(viewport={'width':1400,'height':1000}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
        await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html'); await pg.wait_for_timeout(1200)
        print('GTR aujourd\'hui', await pg.evaluate("[nf(grsL(Date.now()),1), EV.filter(e=>e.k==='GTR'&&e.tm>Date.now()).slice(0,3).map(e=>fTime(e.t1)+' / '+fTime(e.tm)+' / '+fTime(e.t2)+' '+fDate(e.tm))]"))
        print('défaut inchangé', await pg.evaluate("document.getElementById('count').textContent"))
        await pg.click('#fType .chip[data-v=GTR]'); await pg.wait_for_timeout(300)
        await pg.select_option('#zoom','w7'); await pg.wait_for_timeout(600)
        el=await pg.query_selector('#chartWrap'); await el.screenshot(path='gtr_w7.png')
        await pg.click('#todayBtn'); await pg.wait_for_timeout(600)
        el=await pg.query_selector('#chartWrap'); await el.screenshot(path='gtr_w3.png')
        await pg.evaluate("openDetail(shown.find(e=>e.k==='GTR'))"); await pg.wait_for_timeout(400)
        el=await pg.query_selector('#detail .box'); await el.screenshot(path='gtr_det.png')
        await pg.click('#playBtn'); await pg.wait_for_timeout(1500); await pg.click('#playBtn')
        print('lecture', await pg.evaluate("sl.value"))
        print('errors', errs); await b.close()
asyncio.run(main())
