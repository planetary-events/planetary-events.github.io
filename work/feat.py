import asyncio, json, time, math
from playwright.async_api import async_playwright
# fausse réponse Open-Meteo
t0=int(time.time()//3600*3600)-12*3600
N=8*24; H={'time':[t0+3600*i for i in range(N)],'cloud_cover':[int(50+45*math.sin(i/7)) for i in range(N)],'cloud_cover_low':[20]*N,'cloud_cover_mid':[10]*N,'cloud_cover_high':[30]*N,'wind_speed_250hPa':[15+25*abs(math.sin(i/20)) for i in range(N)]}
BODY=json.dumps({'hourly':H})
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        for mob in [False,True]:
            ctx = await b.new_context(accept_downloads=True, viewport={'width':384,'height':760} if mob else {'width':1300,'height':1000})
            pg = await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.route('**/api.open-meteo.com/**', lambda r: r.fulfill(status=200, content_type='application/json', body=BODY, headers={'access-control-allow-origin':'*'}))
            await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang=fr'); await pg.wait_for_timeout(1500)
            if mob: await pg.evaluate("setMobile(true,false)"); await pg.wait_for_timeout(300)
            print('mob' if mob else 'desk','overflow',await pg.evaluate("[document.documentElement.scrollWidth, innerWidth]"))
            el=await pg.query_selector('#wxPanel'); await el.screenshot(path=f'wx_{int(mob)}.png')
            print('cards',await pg.evaluate("document.querySelectorAll('.wxcard').length"))
            await pg.evaluate("openDetail(EV.find(e=>e.k==='OC'&&e.t1>Date.now()))"); await pg.wait_for_timeout(500)
            print(await pg.evaluate("[...document.querySelectorAll('#dFacts .fact')].slice(-3).map(f=>f.innerText.replace(/\\s+/g,' ').slice(0,260))"))
            el=await pg.query_selector('#detail .box'); await el.screenshot(path=f'det_{int(mob)}.png')
            await pg.click('#closeBtn')
            if not mob:
                async with pg.expect_download() as dl: await pg.click('#icsAllBtn')
                d=await dl.value; await d.save_as('/tmp/all.ics'); s=open('/tmp/all.ics',encoding='utf-8').read(); print('ics', s.count('BEGIN:VEVENT'), max(len(l) for l in s.split('\r\n')))
                await pg.click('#nightBtn'); await pg.wait_for_timeout(300); await pg.screenshot(path='night.png')
                await pg.evaluate("openNight(nightStartOf(Date.now())+86400000)"); await pg.wait_for_timeout(500)
                print(await pg.evaluate("[...document.querySelectorAll('#dFacts .fact')].map(f=>f.innerText.replace(/\\s+/g,' ').slice(0,140))"))
                await pg.screenshot(path='night_det.png'); await pg.evaluate('closeDetail()'); await pg.click('#nightBtn')
            for lang in ['de','ja']:
                await pg.goto(f'file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang={lang}'); await pg.wait_for_timeout(1200)
                await pg.evaluate("openDetail(EV.find(e=>e.k==='EC'&&e.t1>Date.now()))"); await pg.wait_for_timeout(300)
                print(lang,'missing',await pg.evaluate("[...MISSING]"))
            await pg.evaluate("localStorage.setItem('phemuLang','fr')")
            print(errs); await ctx.close()
        await b.close()
asyncio.run(main())
