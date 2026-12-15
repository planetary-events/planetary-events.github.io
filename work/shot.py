import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        pg = await b.new_page(viewport={'width':1300,'height':1300})
        await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang=fr'); await pg.wait_for_timeout(1500)
        await pg.evaluate("openDetail(EV.find(e=>e.k==='OC'&&e.t1>Date.UTC(2026,11,16,12)),'evt')"); await pg.wait_for_timeout(500)
        print(await pg.evaluate("[...document.querySelectorAll('#dFacts .fact')].slice(0,3).map(f=>f.innerText.replace(/\\s+/g,' '))"))
        await b.close()
asyncio.run(main())
