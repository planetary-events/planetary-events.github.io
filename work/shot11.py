import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        errs=[]
        for name,vp,mob in [('fhd',{'width':1920,'height':945},False),('phone',{'width':390,'height':780},True)]:
            pg = await b.new_page(viewport=vp, device_scale_factor=1 if not mob else 2); pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html'); await pg.wait_for_timeout(1200)
            for k in ['DT','OC']:
                await pg.evaluate(f"openDetail(EV.find(e=>e.k==='{k}'&&e.t1>Date.now()))"); await pg.wait_for_timeout(500)
                await pg.screenshot(path=f'{name}_{k}_top.png')
                if mob:
                    await pg.evaluate("document.getElementById('detail').scrollTop=300"); await pg.wait_for_timeout(200)
                    await pg.screenshot(path=f'{name}_{k}_scroll.png')
                    print(name,k,'play visible après défilement:', await pg.evaluate("(()=>{const r=playBtn.getBoundingClientRect(); return r.top>=0 && r.bottom<=innerHeight})()"))
                else:
                    print(name,k,'bas de la courbe de hauteur:', await pg.evaluate("Math.round(document.getElementById('cv4').getBoundingClientRect().bottom)"), '/', vp['height'])
                await pg.click('#closeBtn')
        print(errs); await b.close()
asyncio.run(main())
