import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        pg = await b.new_page(viewport={'width':1300,'height':1000}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang=fr'); await pg.wait_for_timeout(1500)
        print(await pg.evaluate("document.getElementById('count').textContent"))
        print(await pg.evaluate("EV.filter(e=>e.k==='DT'&&e.cats.length>1).map(e=>fDate(e.t1)+' '+title(e)+' | '+e.cats.map(c=>c+':'+e.cseg[c].map(([a,b])=>fTime(a)+'-'+fTime(b)).join(',')).join(' ; ')).join('\\n')"))
        print(await pg.evaluate("[...new Set(EV.filter(e=>e.k==='DT').map(e=>e.cats.join('+')))]"))
        await pg.evaluate("openDetail(EV.find(e=>e.k==='DT'&&e.cats.length>1&&e.t1>Date.UTC(2026,11,18)))"); await pg.wait_for_timeout(500)
        el=await pg.query_selector('#detail .box'); await el.screenshot(path='dt18.png')
        print(errs); await b.close()
asyncio.run(main())
