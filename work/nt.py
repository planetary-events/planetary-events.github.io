import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        pg = await b.new_page(viewport={'width':1300,'height':1000}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang=fr'); await pg.wait_for_timeout(1500)
        print('saison: nightAt nul ?', await pg.evaluate("geom.pxd"))
        await pg.fill('#dFrom','2026-12-16'); await pg.fill('#dTo','2026-12-18'); await pg.click('#rangeBtn'); await pg.wait_for_timeout(600)
        # clic dans la colonne du milieu, en haut (zone vide vers 13h)
        box=await (await pg.query_selector('#chart')).bounding_box()
        g=await pg.evaluate("[geom.pxd,geom.xoff]")
        x=box['x']+44+g[0]*1.5; y=box['y']+30
        await pg.mouse.click(x,y); await pg.wait_for_timeout(700)
        print(await pg.evaluate("[cur&&cur.k, document.getElementById('dTitle').textContent, document.getElementById('dSub').textContent, document.getElementById('tlabel').textContent.slice(0,80)]"))
        await pg.evaluate("const m=WMUT[0]; if(m){ sl.value=(m.tm-WIDE[0])/60000; } drawDetail();"); await pg.wait_for_timeout(300)
        el=await pg.query_selector('#detail .box'); await el.screenshot(path='night17.png')
        await pg.click('#playBtn'); await pg.wait_for_timeout(1000); await pg.click('#playBtn')
        await pg.evaluate("closeDetail(); openDetail(EV.find(e=>e.k==='OC'&&e.t1>Date.UTC(2026,11,16,12)),'obs')"); await pg.wait_for_timeout(400)
        print('obs', await pg.evaluate("[fTime(WIDE[0]),fTime(WIDE[1]),document.getElementById('rangeSel').value]"))
        print(errs); await b.close()
asyncio.run(main())
