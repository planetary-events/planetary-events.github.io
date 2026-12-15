import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        ctx = await b.new_context(viewport={'width':384,'height':760}, device_scale_factor=3, is_mobile=True, has_touch=True)
        pg = await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang=fr'); await pg.wait_for_timeout(1500)
        await pg.evaluate("openDetail(EV.find(e=>e.k==='OC'&&e.t1>Date.UTC(2026,11,16,12)),'seq')"); await pg.wait_for_timeout(700)
        await pg.evaluate("const m=WMUT[0]; sl.value=(m.tm-WIDE[0])/60000; drawDetail();"); await pg.wait_for_timeout(300)
        print(await pg.evaluate("[document.getElementById('detail').scrollWidth, Math.round(document.getElementById('cv4').getBoundingClientRect().bottom)]"))
        await pg.screenshot(path='mob_seq.png'); print(errs); await b.close()
asyncio.run(main())
