import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        pg = await b.new_page(viewport={'width':1300,'height':1000}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html'); await pg.wait_for_timeout(1000)
        await pg.evaluate("openDetail(EV.find(e=>e.k==='EC'&&e.t1>Date.now()))"); await pg.wait_for_timeout(300)
        await pg.click('#playBtn'); await pg.wait_for_timeout(5000); await pg.click('#playBtn')
        mid=await pg.evaluate("[sl.value, playBtn.textContent]")
        await pg.click('#playBtn'); await pg.wait_for_timeout(9000)
        print('pause', mid, 'fin', await pg.evaluate("[sl.value, sl.max, playBtn.textContent, document.getElementById('tlabel').innerText]"), errs)
        await b.close()
asyncio.run(main())
