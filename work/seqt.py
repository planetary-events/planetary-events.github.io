import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        pg = await b.new_page(viewport={'width':1300,'height':1000}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang=fr'); await pg.wait_for_timeout(1500)
        print('liens séquence', await pg.evaluate("document.querySelectorAll('a[data-seq]').length"))
        for d,sel,tag in [(9,"e.k==='EC'","s9"),(11,"e.k==='DT'","s11"),(16,"e.k==='OC'","s16")]:
            await pg.evaluate(f"openDetail(EV.find(e=>{sel}&&e.t1>Date.UTC(2026,11,{d},12)&&e.t1<Date.UTC(2026,11,{d+1},12)),'seq')"); await pg.wait_for_timeout(500)
            print(d, await pg.evaluate("[fTime(WIDE[0]),fTime(WIDE[1]),seqOf(cur).list.map(q=>q.k+' '+fTime(q.t1)).join(', '),WEXT.toFixed(1),[...WSATS].join('')]"))
            # placer au milieu d'un phénomène mutuel s'il y en a
            await pg.evaluate("const m=WMUT.find(m=>m.t1>WIDE[0]); if(m){ sl.value=(m.tm-WIDE[0])/60000; } else sl.value=sl.max/2; drawDetail();"); await pg.wait_for_timeout(300)
            el=await pg.query_selector('#detail .box'); await el.screenshot(path=f'{tag}.png')
        await pg.select_option('#rangeSel','h1'); await pg.wait_for_timeout(300); print('h1', await pg.evaluate("[fTime(WIDE[0]),fTime(WIDE[1])]"))
        await pg.click('#playBtn'); await pg.wait_for_timeout(800); await pg.click('#playBtn')
        await pg.select_option('#rangeSel','evt'); await pg.wait_for_timeout(300); print('evt', await pg.evaluate("[WIDE, document.getElementById('tlabel').textContent.slice(0,60)]"))
        print(errs); await b.close()
asyncio.run(main())
