import asyncio, json, time, math, re
from playwright.async_api import async_playwright
t0=int(time.time()//3600*3600)-12*3600
def body():
    N=8*24; H={'time':[t0+3600*i for i in range(N)]}
    H['cloud_cover']=[int(50+45*math.sin(i/7)) for i in range(N)]; H['cloud_cover_low']=[int(40+40*math.sin(i/5)) for i in range(N)]
    H['cloud_cover_mid']=[int(30+30*math.cos(i/6)) for i in range(N)]; H['cloud_cover_high']=[int(50+50*math.sin(i/9)) for i in range(N)]
    H['wind_speed_250hPa']=[15+25*abs(math.sin(i/20)) for i in range(N)]; H['wind_speed_300hPa']=H['wind_speed_250hPa']
    return json.dumps({'hourly':H})
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        for mob in [False,True]:
            ctx=await b.new_context(viewport={'width':384,'height':760} if mob else {'width':1300,'height':1000}, accept_downloads=True); pg = await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.route('**/api.open-meteo.com/**', lambda r: r.fulfill(status=200, content_type='application/json', body=body(), headers={'access-control-allow-origin':'*'}))
            await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang=fr'); await pg.wait_for_timeout(1500)
            if mob: await pg.evaluate("setMobile(true,false)")
            await pg.evaluate("openNight(nightStartOf(Date.now())+86400000)"); await pg.wait_for_timeout(500)
            for f in [0.45,0.6]:
                await pg.evaluate(f"sl.value=+sl.max*{f}; drawDetail()")
                print(await pg.evaluate("document.getElementById('wxNow').innerText.replace(/\\s+/g,' ')"))
            el=await pg.query_selector('#cv4'); await el.screenshot(path=f'alt_{int(mob)}.png')
            print('ovf',await pg.evaluate("[document.documentElement.scrollWidth, document.getElementById('detail').scrollWidth, innerWidth]"))
            if not mob:
                await pg.click('#recBtn'); await pg.select_option('#recFmt','mp4'); await pg.select_option('#recWhat','all')
                async with pg.expect_download(timeout=600000) as dl: await pg.click('#recGo')
                d=await dl.value; await d.save_as('/tmp/wxrec.mp4')
            print(errs); await ctx.close()
        await b.close()
asyncio.run(main())
