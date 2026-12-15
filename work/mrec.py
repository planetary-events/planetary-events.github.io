import asyncio, time
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        ctx = await b.new_context(viewport={'width':384,'height':718}, device_scale_factor=3, is_mobile=True, has_touch=True, accept_downloads=True)
        pg = await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang=fr'); await pg.wait_for_timeout(1200)
        await pg.evaluate("openDetail(EV.find(e=>e.k==='OC'&&e.t1>Date.now()))"); await pg.wait_for_timeout(600)
        print(await pg.evaluate("(()=>{const r=document.getElementById('recBtn').getBoundingClientRect(); return [Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)]})()"))
        await pg.tap('#recBtn'); await pg.wait_for_timeout(300)
        await pg.screenshot(path='mrec.png')
        for fmt in ['mp4','gif']:
            await pg.select_option('#recFmt',fmt); await pg.select_option('#recWhat','close')
            async with pg.expect_download(timeout=600000) as dl: await pg.tap('#recGo')
            d=await dl.value; print(fmt, d.suggested_filename, await pg.evaluate("document.getElementById('recProg').textContent"))
        print(errs); await b.close()
asyncio.run(main())
