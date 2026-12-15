import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        pg = await b.new_page(viewport={'width':1300,'height':1000}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang=fr'); await pg.wait_for_timeout(1500)
        await pg.fill('#dFrom','2026-12-16'); await pg.fill('#dTo','2026-12-18'); await pg.click('#rangeBtn'); await pg.wait_for_timeout(600)
        print(await pg.evaluate("[!!geom, geom&&geom.pxd, geom&&geom.xoff, geom&&geom.ph, FOCUS&&FOCUS.nd]"))
        r=await pg.evaluate("(()=>{ const r=cv.getBoundingClientRect(); const ev={clientX:r.left+44+geom.pxd*1.5, clientY:r.top+40}; return [r.left,r.top,r.width,hitAt(ev)?'hit':'nohit', nightAt(ev)]; })()")
        print(r, errs); await b.close()
asyncio.run(main())
