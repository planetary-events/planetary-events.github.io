import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        pg = await b.new_page(viewport={'width':1400,'height':1000}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html'); await pg.wait_for_timeout(1200)
        for k in ['OC','EC','DT']:
            await pg.evaluate(f"openDetail(shown.find(e=>e.k==='{k}'))"); await pg.wait_for_timeout(300)
            print(k, await pg.evaluate("title(cur)"), await pg.evaluate("document.getElementById('stelBtn').href"), await pg.evaluate("document.getElementById('stelBtn').target"))
        await pg.evaluate("sl.value=0; sl.dispatchEvent(new Event('input'))")
        print('t0', await pg.evaluate("document.getElementById('stelBtn').href"))
        el=await pg.query_selector('#detail .box'); await el.screenshot(path='stel.png')
        await pg.set_viewport_size({'width':400,'height':800}); await pg.evaluate("setMobile(true)"); await pg.wait_for_timeout(300)
        await pg.screenshot(path='stel_m.png')
        print('errors',errs); await b.close()
asyncio.run(main())
