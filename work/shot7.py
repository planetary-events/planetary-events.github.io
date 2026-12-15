import asyncio
from playwright.async_api import async_playwright
URL='file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        pg = await b.new_page(viewport={'width':1300,'height':1000})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
        await pg.goto(URL); await pg.wait_for_timeout(1500)
        print('défaut', await pg.evaluate("[document.getElementById('count').textContent, document.getElementById('cards').innerText.replace(/\\n/g,' | '), EV.length, EV.filter(e=>e.k==='GTR').length, EV.filter(e=>e.k==='TR').length]"))
        await pg.click('#fType .chip[data-v=TR]'); await pg.click('#fType .chip[data-v=GTR]'); await pg.wait_for_timeout(600)
        print('cochés', await pg.evaluate("document.getElementById('count').textContent"))
        await pg.evaluate("document.getElementById('chartWrap').scrollIntoView()"); await pg.screenshot(path='tr_chart.png')
        await pg.evaluate("window.scrollTo(0, document.getElementById('tbl').getBoundingClientRect().top+scrollY-100)"); await pg.screenshot(path='tr_table.png')
        await pg.evaluate("openDetail(shown.find(e=>e.k==='TR'&&e.sh))"); await pg.wait_for_timeout(400)
        await pg.evaluate("sl.value=+sl.max/2; sl.dispatchEvent(new Event('input'))"); await pg.wait_for_timeout(200)
        el=await pg.query_selector('#detail .box'); await el.screenshot(path='tr_detail.png'); await pg.click('#closeBtn')
        await pg.evaluate("openDetail(shown.find(e=>e.k==='GTR'))"); await pg.wait_for_timeout(400)
        el=await pg.query_selector('#detail .box'); await el.screenshot(path='gtr_detail.png'); await pg.click('#closeBtn')
        # vérif cohérence : GTR au MC à l'instant du passage
        print('wrap au passage', await pg.evaluate("EV.filter(e=>e.k==='GTR').slice(0,3).map(e=>wrap180(grsL(e.tm)-cmII(e.tm)).toFixed(3))"))
        # CSV avec tous types
        await pg.evaluate("document.getElementById('csvBtn').click()")
        print('errors', errs)
        await b.close()
asyncio.run(main())
