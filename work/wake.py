import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        ctx = await b.new_context(viewport={'width':384,'height':718}, is_mobile=True, has_touch=True)
        pg = await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang=fr'); await pg.wait_for_timeout(1200)
        st=lambda: pg.evaluate("[document.body.classList.contains('mobile'), !!WL, !!document.getElementById('wakeBtn')]")
        print('mobile', await st())
        await pg.evaluate("setMobile(false,false)"); await pg.wait_for_timeout(300); print('desktop', await st())
        await pg.evaluate("setMobile(true,false)"); await pg.wait_for_timeout(300); print('mobile again', await st())
        print(errs); await b.close()
asyncio.run(main())
