import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        pg = await b.new_page(viewport={'width':1400,'height':1000}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html'); await pg.wait_for_timeout(1200)
        print('défaut', await pg.evaluate("document.getElementById('count').textContent"))
        await pg.click('#fType .chip[data-v=DT]'); await pg.wait_for_timeout(300)
        await pg.fill('#dFrom','2026-12-16'); await pg.fill('#dTo','2026-12-18'); await pg.click('#rangeBtn'); await pg.wait_for_timeout(600)
        print('sans DT', await pg.evaluate("[document.getElementById('count').textContent, shown.map(e=>title(e)+' '+fTime(e.t1)+(e.tw?' [crép.]':''))]"))
        el=await pg.query_selector('#chartWrap'); await el.screenshot(path='tw_chart.png')
        await pg.evaluate("window.scrollTo(0, document.getElementById('tbl').getBoundingClientRect().top+scrollY-100)"); await pg.wait_for_timeout(200)
        await pg.screenshot(path='tw_table.png')
        await pg.select_option('#fVis','twil'); await pg.wait_for_timeout(300)
        print('filtre crépuscule', await pg.evaluate("document.getElementById('count').textContent"))
        print(errs); await b.close()
asyncio.run(main())
