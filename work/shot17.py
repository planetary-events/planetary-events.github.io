import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        pg = await b.new_page(viewport={'width':1400,'height':1000}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
        await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html'); await pg.wait_for_timeout(1200)
        print('défaut', await pg.evaluate("document.getElementById('count').textContent"))
        await pg.click('#fType .chip[data-v=JE]'); await pg.wait_for_timeout(300)
        print('avec JE', await pg.evaluate("document.getElementById('count').textContent"))
        await pg.click('#todayBtn'); await pg.wait_for_timeout(600)
        print('nuit', await pg.evaluate("shown.map(e=>title(e)+' '+fTime(e.t1))"))
        el=await pg.query_selector('#chartWrap'); await el.screenshot(path='je_chart.png')
        await pg.evaluate("openDetail(shown.find(e=>e.k==='JE'))"); await pg.wait_for_timeout(400)
        await pg.evaluate("const e=cur; const [a]=winOf(e); sl.value=((e.tD||e.tR)-a)/60000+3; sl.dispatchEvent(new Event('input'))"); await pg.wait_for_timeout(200)
        el=await pg.query_selector('#detail .box'); await el.screenshot(path='je_det.png')
        await pg.click('#playBtn'); await pg.wait_for_timeout(1200); await pg.click('#playBtn')
        print('errors', errs); await b.close()
asyncio.run(main())
