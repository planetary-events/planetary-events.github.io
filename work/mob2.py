import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        for W,H in [(384,718),(360,640)]:
            ctx = await b.new_context(viewport={'width':W,'height':H}, device_scale_factor=3, is_mobile=True, has_touch=True)
            pg = await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang=fr'); await pg.wait_for_timeout(1200)
            await pg.tap('#nextBtn'); await pg.wait_for_timeout(400)
            await pg.evaluate("document.getElementById('chart').scrollIntoView({block:'center'})"); await pg.wait_for_timeout(300)
            r=await pg.evaluate("(()=>{ const c=document.getElementById('chart').getBoundingClientRect(), n=document.getElementById('cNext').getBoundingClientRect(); return {chart:[Math.round(c.top),Math.round(c.bottom)], next:[Math.round(n.left),Math.round(n.top),Math.round(n.width)], vis:getComputedStyle(document.getElementById('cNext')).display}; })()")
            print(W,'chart',r)
            before=await pg.evaluate("document.getElementById('rangeInfo').textContent")
            await pg.tap('#cNext'); await pg.wait_for_timeout(400)
            print('  shift:', before[:40], '→', (await pg.evaluate("document.getElementById('rangeInfo').textContent"))[:40])
            if W==384: await pg.screenshot(path='m2_chart.png')
            await pg.evaluate("openDetail(EV.find(e=>e.k==='OC'&&e.t1>Date.now()))"); await pg.wait_for_timeout(700)
            print('  detail', await pg.evaluate("(()=>{ const s=document.querySelector('#detail .slider').getBoundingClientRect(), v=document.getElementById('cv4').closest('.viz').getBoundingClientRect(); return {sliderTop:Math.round(s.top), cv4bottom:Math.round(v.bottom), H:innerHeight, scroll:document.getElementById('detail').scrollTop, ovf:document.documentElement.scrollWidth}; })()"))
            if W==384: await pg.screenshot(path='m2_det.png')
            await pg.tap('#closeBtn2'); await pg.wait_for_timeout(200); print('  closed', await pg.evaluate("document.getElementById('detail').style.display"))
            print('  ', errs); await ctx.close()
        await b.close()
asyncio.run(main())
