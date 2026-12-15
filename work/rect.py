import asyncio, sys, time
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        mob = len(sys.argv)>1
        ctx = await b.new_context(accept_downloads=True, viewport={'width':384,'height':760} if mob else {'width':1300,'height':1000}, device_scale_factor=3 if mob else 1)
        pg = await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type=='error' and errs.append(m.text))
        await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang=fr'+('&mobile=1' if mob else '')); await pg.wait_for_timeout(1500)
        if mob: await pg.evaluate("document.body.classList.add('mobile')")
        await pg.evaluate("openDetail(EV.find(e=>e.k==='OC'&&e.t1>Date.UTC(2026,11,16,12)&&e.t1<Date.UTC(2026,11,17,12)),'h1')"); await pg.wait_for_timeout(500)
        # vitesse en direct
        await pg.click('#playBtn'); await pg.wait_for_timeout(1000); v1=float(await pg.evaluate("sl.value"))
        await pg.wait_for_timeout(1000); v2=float(await pg.evaluate("sl.value"))
        await pg.select_option('#speedSel','2'); await pg.wait_for_timeout(1000); v3=float(await pg.evaluate("sl.value"))
        await pg.click('#playBtn'); print('vitesse ×1 %.1f min/s, ×2 %.1f min/s'%(v2-v1, v3-v2))
        await pg.click('#recBtn'); await pg.wait_for_timeout(200)
        for fmt,what in [('mp4','all'),('gif','all'),('gif','close'),('mp4','close')]:
            await pg.select_option('#recFmt',fmt); await pg.select_option('#recWhat',what); t0=time.time()
            async with pg.expect_download(timeout=600000) as dl:
                await pg.click('#recGo')
            d=await dl.value; path=f'/tmp/exp_{fmt}_{what}.'+d.suggested_filename.split('.')[-1]; await d.save_as(path)
            await pg.wait_for_timeout(300)
            print(fmt,what,d.suggested_filename,'%.0fs'%(time.time()-t0), await pg.evaluate("document.getElementById('recProg').textContent"))
        el=await pg.query_selector('#detail .box'); await el.screenshot(path='rec_ui.png')
        print(errs); await b.close()
asyncio.run(main())
