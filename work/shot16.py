import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        pg = await b.new_page(viewport={'width':1400,'height':1000}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
        await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html'); await pg.wait_for_timeout(1200)
        print(await pg.evaluate("[document.getElementById('count').textContent, document.getElementById('cards').innerText.replace(/\\n/g,' | ')]"))
        print('nuit 2-3 déc', await pg.evaluate("EV.filter(e=>(e.k==='OC'||e.k==='EC')&&e.t1>Date.UTC(2026,11,2,12)&&e.t1<Date.UTC(2026,11,3,12)).map(e=>title(e)+' '+fTime(e.t1))"))
        print('partiels', await pg.evaluate("EV.filter(e=>e.hidp).map(e=>fDate(e.t1)+' '+title(e)+' '+e.hidp+'%')"))
        await pg.click('#todayBtn'); await pg.wait_for_timeout(600)
        el=await pg.query_selector('#chartWrap'); await el.screenshot(path='today_after.png')
        await pg.select_option('#fVis','all'); await pg.click('#seasonBtn'); await pg.wait_for_timeout(400)
        await pg.evaluate("openDetail(EV.find(e=>e.hidp&&e.t1>Date.UTC(2026,9,17)))"); await pg.wait_for_timeout(300)
        print('fiche', await pg.evaluate("document.getElementById('dFacts').innerText.includes('Partiellement masqué')"))
        print('errors', errs); await b.close()
asyncio.run(main())
