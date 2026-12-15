import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        pg = await b.new_page(viewport={'width':1300,'height':1000}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
        await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html'); await pg.wait_for_timeout(1200)
        await pg.click('#fType .chip[data-v=TR]'); await pg.click('#fType .chip[data-v=GTR]')
        await pg.click('#todayBtn'); await pg.wait_for_timeout(800)
        print('focus', await pg.evaluate("[todayBtn.textContent, document.getElementById('count').textContent, new Date(FOCUS.a).toISOString(), new Date(FOCUS.b).toISOString()]"))
        el=await pg.query_selector('#chartWrap'); await el.screenshot(path='focus.png')
        await pg.click('#todayBtn'); await pg.wait_for_timeout(500)
        print('retour', await pg.evaluate("[todayBtn.textContent, document.getElementById('count').textContent]"))
        await pg.select_option('#fVis','twil'); await pg.wait_for_timeout(400)
        print('twil 17/12', await pg.evaluate("shown.filter(e=>e.t1>Date.UTC(2026,11,17,3)&&e.t1<Date.UTC(2026,11,17,9)).map(e=>title(e)+' '+fTime(e.t1))"))
        await pg.evaluate("openDetail(EV.find(e=>e.k==='DT'&&e.t1>Date.UTC(2026,11,17,5)&&e.t1<Date.UTC(2026,11,17,6)))"); await pg.wait_for_timeout(400)
        await pg.evaluate("const m=cur.mut[0]; sl.value=(m.t1+m.t2)/2/60000 - winOf(cur)[0]/60000; sl.dispatchEvent(new Event('input'))"); await pg.wait_for_timeout(300)
        el=await pg.query_selector('#detail .box'); await el.screenshot(path='dt17.png')
        await pg.click('#closeBtn')
        for k in ['TR','GTR','OC']:
            await pg.evaluate(f"openDetail(EV.find(e=>e.k==='{k}'&&e.t1>Date.now()))"); await pg.wait_for_timeout(300)
            t=await pg.evaluate("[document.getElementById('v3t').textContent, getComputedStyle(cv3.parentNode).display]"); print(k,t)
            if k=='TR': el=await pg.query_selector('#detail .box'); await el.screenshot(path='tr_cfg.png')
            await pg.click('#playBtn'); await pg.wait_for_timeout(1000); await pg.click('#playBtn'); await pg.click('#closeBtn')
        print('errors', errs); await b.close()
asyncio.run(main())
