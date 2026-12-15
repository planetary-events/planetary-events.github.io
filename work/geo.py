import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        for loc,lang in [('de-DE','de'),('ja-JP','ja'),('es-ES',None)]:
            ctx=await b.new_context(locale=loc, geolocation={'latitude':50.4669,'longitude':4.8675}, permissions=['geolocation'], timezone_id='Europe/Brussels')
            pg=await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html'); await pg.wait_for_timeout(1500)
            first=await pg.evaluate("[LANG, document.getElementById('siteCur').innerText.slice(-90)]")
            await pg.click('#siteGeo'); await pg.wait_for_timeout(1500)
            print(loc, first, await pg.evaluate("[SITE.name,SITE.cc,SITE.lat,SITE.lon,SITE.tz]"), errs)
            await ctx.close()
        ctx=await b.new_context(locale='fr-BE'); pg=await ctx.new_page()
        await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html'); await pg.wait_for_timeout(1200)
        await pg.click('#siteGeo'); await pg.wait_for_timeout(1500); print('refus', await pg.evaluate("document.getElementById('siteCur').innerText"))
        await b.close()
asyncio.run(main())
