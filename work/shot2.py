import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        pg = await b.new_page(viewport={'width':1300,'height':1000}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang=fr'); await pg.wait_for_timeout(1500)
        await pg.evaluate("openNight(nightStartOf(Date.UTC(2026,11,16,20)))"); await pg.wait_for_timeout(400)
        for f in [0.3,0.5,0.75]:
            await pg.evaluate(f"sl.value=+sl.max*{f}; drawDetail()")
            print(await pg.evaluate("[document.getElementById('tlabel').innerText.split('·').slice(-1)[0], document.getElementById('dispNow').innerText]"))
        print(await pg.evaluate("[...document.querySelectorAll('#dFacts .fact')][1].innerText.replace(/\\s+/g,' ')"))
        await pg.evaluate("openDetail(EV.find(e=>e.k==='OC'&&e.t1>Date.UTC(2026,11,16,12)),'h2')"); await pg.wait_for_timeout(400)
        print(await pg.evaluate("[...document.querySelectorAll('#dFacts .fact')][1].innerText.replace(/\\s+/g,' ')"))
        print(errs); await b.close()
asyncio.run(main())
