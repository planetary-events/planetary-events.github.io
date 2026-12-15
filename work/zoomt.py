import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        pg = await b.new_page(viewport={'width':1300,'height':1000}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        for lang in ['fr','de','zh']:
            await pg.goto(f'file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang={lang}'); await pg.wait_for_timeout(1200)
            print(lang,'missing',await pg.evaluate("[...MISSING].slice(0,5)"))
        await pg.evaluate("openNight(nightStartOf(Date.UTC(2026,11,16,20)))"); await pg.wait_for_timeout(500)
        print(await pg.evaluate("[getComputedStyle(document.getElementById('zoomSel')).display, WEXT.toFixed(1), [...WSATS].join('')]"))
        for mode in ['auto','all','fix']:
            await pg.select_option('#zoomSel',mode)
            vals=await pg.evaluate("Array.from({length:13},(_,k)=>wExt(WIDE[0]+(WIDE[1]-WIDE[0])*k/12).toFixed(1)).join(' ')"); print(mode,vals)
        await pg.select_option('#zoomSel','auto')
        for k,f in enumerate([0.35,0.6]):
            await pg.evaluate(f"sl.value=+sl.max*{f}; drawDetail()"); el=await pg.query_selector('#cv1'); await el.screenshot(path=f'z{k}.png')
        await pg.evaluate("openDetail(EV.find(e=>e.k==='OC'),'evt')"); await pg.wait_for_timeout(300)
        print('evt zoomSel', await pg.evaluate("getComputedStyle(document.getElementById('zoomSel')).display"))
        print(errs); await b.close()
asyncio.run(main())
