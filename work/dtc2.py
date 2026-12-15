import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        pg = await b.new_page(viewport={'width':1300,'height':1000}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang=fr'); await pg.wait_for_timeout(1500)
        print(await pg.evaluate("document.getElementById('count').textContent"))
        print(await pg.evaluate("(()=>{const e=EV.find(e=>e.k==='DT'&&e.t1>Date.UTC(2026,11,18,12)); return title(e)+' | '+e.cats.map(c=>c+':'+e.cseg[c].map(([a,b])=>fTime(a)+'-'+fTime(b)).join(',')).join(' ; ');})()"))
        for v in ['ombres','satellites']: await pg.click(f'#fDT .chip[data-v={v}]')
        await pg.wait_for_timeout(300)
        print('sans ombres/satellites', await pg.evaluate("shown.filter(e=>e.k==='DT').map(e=>fDate(e.t1)+' '+e.cats.join('+')).join(' | ')"))
        print(await pg.evaluate("[...new Set(EV.filter(e=>e.k==='DT').map(e=>e.cats.join('+')))]"), errs)
        await b.close()
asyncio.run(main())
