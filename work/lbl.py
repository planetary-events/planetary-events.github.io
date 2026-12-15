import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        pg = await b.new_page(viewport={'width':1480,'height':1000}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang=fr'); await pg.wait_for_timeout(1500)
        for c in ['TR','GTR','JE']: await pg.click(f'#fType .chip[data-v={c}]')
        await pg.fill('#dFrom','2026-12-03'); await pg.fill('#dTo','2026-12-09'); await pg.click('#rangeBtn'); await pg.wait_for_timeout(700)
        el=await pg.query_selector('#chartWrap'); await el.screenshot(path='lbl7.png')
        print(errs); await b.close()
asyncio.run(main())
