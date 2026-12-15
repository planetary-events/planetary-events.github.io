import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        pg = await b.new_page(viewport={'width':1300,'height':1000}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang=fr'); await pg.wait_for_timeout(1500)
        g=lambda: pg.evaluate("[LSYS, grsL(NOW).toFixed(1), document.getElementById('grsL').value, document.getElementById('grsD').value, $('baL').value, $('baD').value, document.querySelector('.lsysLab').textContent, (cmSys(NOW,3)-cmII(NOW)).toFixed(2)]")
        print('III',await g())
        await pg.evaluate("openDetail(EV.find(e=>e.k==='GTR'&&!e.f&&e.t1>Date.now()))"); await pg.wait_for_timeout(300)
        print(await pg.evaluate("[document.getElementById('dTitle').textContent, document.getElementById('grsInfo').innerText.slice(0,90), [...document.querySelectorAll('#dFacts .fact')].map(f=>f.innerText.replace(/\\s+/g,' ')).filter(s=>s.includes('Longitude'))]"))
        # saisie en III : GRS 60° -> interne II
        await pg.fill('#grsL','60'); await pg.dispatch_event('#grsL','change'); print('saisie III 60 ->', await pg.evaluate("[grsL(NOW).toFixed(2), document.getElementById('grsL').value]"))
        await pg.select_option('#grsRow .lsysSel','2'); await pg.wait_for_timeout(300); print('II',await g())
        print(await pg.evaluate("document.getElementById('grsInfo').innerText.slice(0,60)"))
        await pg.evaluate("closeDetail()"); 
        await pg.reload(); await pg.wait_for_timeout(1200); print('persist', await pg.evaluate("LSYS"))
        await pg.evaluate("localStorage.removeItem('phemuLsys'); localStorage.removeItem('phemuGRS2')")
        for lang in ['de','zh','pt']:
            await pg.goto(f'file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang={lang}'); await pg.wait_for_timeout(1000)
            await pg.evaluate("openDetail(EV.find(e=>e.k==='GTR'&&e.t1>Date.now()))"); await pg.wait_for_timeout(200)
            print(lang, await pg.evaluate("[[...MISSING], document.querySelector('.lsysLab').textContent]"))
        await pg.evaluate("localStorage.setItem('phemuLang','fr')")
        print(errs); await b.close()
asyncio.run(main())
