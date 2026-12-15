import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        for w,name in [(1600,'d'),(1300,'m'),(384,'s')]:
            pg = await b.new_page(viewport={'width':w,'height':900})
            await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang=fr'); await pg.wait_for_timeout(1200)
            if w<500: await pg.evaluate("setMobile(true,false)"); await pg.wait_for_timeout(200)
            await pg.screenshot(path=f'hdr_{name}{sys.argv[1] if len(sys.argv)>1 else ""}.png', clip={'x':0,'y':0,'width':w,'height':420 if w>500 else 600})
            await pg.close()
        await b.close()
asyncio.run(main())
