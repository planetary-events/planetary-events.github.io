import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        pg = await b.new_page(accept_downloads=True); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:8765/phenomenes_mutuels_jupiter_2026-2027.html'); await pg.wait_for_timeout(1200)
        for chips in [[],['TR','GTR','JE']]:
            for c in chips: await pg.click(f'#fType .chip[data-v={c}]')
            try:
                async with pg.expect_download(timeout=3000) as dl: await pg.click('#csvBtn')
                d=await dl.value; print(chips,'OK',d.suggested_filename)
            except Exception as ex: print(chips,'ÉCHEC',errs[-1:] )
        await b.close()
asyncio.run(main())
