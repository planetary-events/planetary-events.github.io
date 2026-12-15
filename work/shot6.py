import asyncio
from playwright.async_api import async_playwright
URL='file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        pg = await b.new_page(viewport={'width':1300,'height':1000})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
        await pg.goto(URL); await pg.wait_for_timeout(1200)
        print('cards', await pg.evaluate("document.getElementById('cards').innerText.replace(/\\n/g,' | ')"))
        for q in ['Bruxelles','Arlon, Belgique','liege belgique','Genève, Suisse','Anvers','Montréal','Aix-la-Chapelle','Ciney','Saint-Hubert, Belgique','Londres']:
            r = await pg.evaluate(f"searchLocal({q!r}).slice(0,3).map(s=>s.name+' '+s.cc+' '+s.tz+' '+s.lat)")
            print(q,'->',r)
        await pg.fill('#siteQ','Arlon'); await pg.wait_for_timeout(400)
        await pg.screenshot(path='site_sug.png')
        await pg.keyboard.press('Enter'); await pg.wait_for_timeout(800)
        print('après Arlon', await pg.evaluate("[SITE.name, document.getElementById('cards').innerText.replace(/\\n/g,' | '), document.getElementById('count').textContent]"))
        await pg.screenshot(path='site_arlon.png')
        await pg.evaluate("chooseSite(searchLocal('Montréal')[0])"); await pg.wait_for_timeout(800)
        print('Montréal', await pg.evaluate("[SITE.tz, tzOff(Date.UTC(2026,11,10)), document.getElementById('cards').innerText.replace(/\\n/g,' | '), document.getElementById('count').textContent]"))
        await pg.evaluate("openDetail(shown[0])"); await pg.wait_for_timeout(500)
        el=await pg.query_selector('#detail .box'); await el.screenshot(path='site_mtl_detail.png')
        await pg.click('#closeBtn')
        await pg.screenshot(path='site_mtl.png')
        # reload -> persistance
        await pg.reload(); await pg.wait_for_timeout(1000)
        print('persist', await pg.evaluate("SITE.name"))
        await pg.evaluate("document.getElementById('siteReset').click()"); await pg.wait_for_timeout(600)
        print('reset', await pg.evaluate("[SITE.name, document.getElementById('cards').innerText.replace(/\\n/g,' | ')]"))
        print('errors', errs)
        await b.close()
asyncio.run(main())
