import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        pg = await b.new_page(viewport={'width':1400,'height':1000}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
        await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html'); await pg.wait_for_timeout(1200)
        print(await pg.evaluate("[document.getElementById('count').textContent, document.getElementById('cards').innerText.replace(/\\n/g,' | ')]"))
        print('17/12', await pg.evaluate("EV.filter(e=>(e.k==='OC'||e.k==='EC')&&e.t1>Date.UTC(2026,11,17,3)&&e.t1<Date.UTC(2026,11,17,9)).map(e=>title(e)+' '+fTime(e.t1)+' '+e.srcd)"))
        print('18/01', await pg.evaluate("EV.filter(e=>e.k==='EC'&&e.t1>Date.UTC(2027,0,18,3)&&e.t1<Date.UTC(2027,0,18,6)).map(e=>title(e)+' '+fUT(e.t1,1)+' mid '+fUT(e.tm,1)+' Δm '+e.dm+' e5 '+(e.e5?fUT(e.e5[0],1):'-'))"))
        await pg.evaluate("openDetail(EV.find(e=>e.k==='EC'&&e.t1>Date.UTC(2027,0,18,3)))"); await pg.wait_for_timeout(500)
        await pg.evaluate("document.getElementById('dFacts').scrollIntoView()"); await pg.wait_for_timeout(200)
        el=await pg.query_selector('#dFacts'); await el.screenshot(path='facts_e5.png')
        await pg.click('#closeBtn')
        await pg.evaluate("window.scrollTo(0, document.getElementById('tbl').getBoundingClientRect().top+scrollY-100)"); await pg.wait_for_timeout(200)
        await pg.screenshot(path='tbl_e5.png')
        print('errors', errs); await b.close()
asyncio.run(main())
