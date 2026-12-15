import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        pg = await b.new_page()
        await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang=fr'); await pg.wait_for_timeout(1500)
        print(await pg.evaluate("EV.filter(e=>(e.k==='OC'||e.k==='EC')&&/^En partie/.test(e.v.t)&&e.t1>Date.UTC(2026,9,1)).slice(0,6).map(e=>[title(e),fDate(e.t1),fTime(e.t1)+'–'+fTime(e.t2),'max '+fTime(e.tm),e.v.t])"))
        await b.close()
asyncio.run(main())
