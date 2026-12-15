import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        pg = await b.new_page(viewport={'width':1400,'height':1000}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
        await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html'); await pg.wait_for_timeout(1200)
        # 17 décembre : ligne du double transit
        await pg.fill('#dFrom','2026-12-16'); await pg.fill('#dTo','2026-12-18'); await pg.click('#rangeBtn'); await pg.wait_for_timeout(700)
        print('plage', await pg.evaluate("[document.getElementById('zoom').value, document.getElementById('rangeInfo').textContent, document.getElementById('count').textContent]"))
        el=await pg.query_selector('#chartWrap'); await el.screenshot(path='r17_chart.png')
        await pg.evaluate("window.scrollTo(0, document.getElementById('tbl').getBoundingClientRect().top+scrollY-100)"); await pg.wait_for_timeout(200)
        await pg.screenshot(path='r17_table.png')
        await pg.select_option('#zoom','w14'); await pg.wait_for_timeout(600)
        print('14 nuits', await pg.evaluate("[new Date(FOCUS.a).toISOString(), FOCUS.nd, document.getElementById('count').textContent]"))
        await pg.click('#zNext'); await pg.wait_for_timeout(500)
        print('suivant', await pg.evaluate("[new Date(FOCUS.a).toISOString(), document.getElementById('zoom').value]"))
        el=await pg.query_selector('#chartWrap'); await el.screenshot(path='w14.png')
        await pg.select_option('#zoom','w30'); await pg.wait_for_timeout(500); el=await pg.query_selector('#chartWrap'); await el.screenshot(path='w30.png')
        await pg.click('#todayBtn'); await pg.wait_for_timeout(500)
        print('today', await pg.evaluate("[document.getElementById('zoom').value, FOCUS.nd]"))
        await pg.click('#seasonBtn'); await pg.wait_for_timeout(500)
        print('saison', await pg.evaluate("[document.getElementById('zoom').value, FOCUS, document.getElementById('count').textContent]"))
        await pg.select_option('#zoom','8'); await pg.wait_for_timeout(400)
        print('x8', await pg.evaluate("[geom.pxd, wrap.scrollLeft]"))
        print('errors', errs); await b.close()
asyncio.run(main())
