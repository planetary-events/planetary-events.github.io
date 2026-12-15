import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        pg = await b.new_page(viewport={'width':1300,'height':950})
        await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027_Liege.html'); await pg.wait_for_timeout(1000)
        r = await pg.evaluate("""(()=>{const e=EV.find(e=>e.k==='EC'&&e.a===1&&e.b===4&&e.sub==='A'&&e.t1>Date.UTC(2026,11,2)); openDetail(e);
          return {th:e.th,dz:e.dz,ru:e.ru,rp:e.rp,f0:e.fr[e.half],half:e.half,loss0:lossAt(e,0)}})()""")
        print(r)
        await pg.wait_for_timeout(300)
        for v in [-3,0,3]:
            await pg.evaluate(f"document.getElementById('slider').value={v}; document.getElementById('slider').dispatchEvent(new Event('input'))")
            await pg.wait_for_timeout(150)
            el = await pg.query_selector('#cv1'); await el.screenshot(path=f'cv1_{v}.png')
        await b.close()
asyncio.run(main())
