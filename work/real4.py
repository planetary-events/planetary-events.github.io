import asyncio, json, time, math
from playwright.async_api import async_playwright
t0=int(time.time()//3600*3600)-12*3600
N=8*24; H={'time':[t0+3600*i for i in range(N)],'cloud_cover':[int(50+45*math.sin(i/7)) for i in range(N)],'cloud_cover_low':[int(40+40*math.sin(i/5)) for i in range(N)],'cloud_cover_mid':[int(30+30*math.cos(i/6)) for i in range(N)],'cloud_cover_high':[int(50+50*math.sin(i/9)) for i in range(N)],'wind_speed_250hPa':[15+25*abs(math.sin(i/20)) for i in range(N)],'wind_speed_300hPa':[10]*N}
BODY=json.dumps({'hourly':H})
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        ctx = await b.new_context(viewport={'width':384,'height':718}, device_scale_factor=3, is_mobile=True, has_touch=True)
        pg = await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.route('**/api.open-meteo.com/**', lambda r: r.fulfill(status=200, content_type='application/json', body=BODY, headers={'access-control-allow-origin':'*'}))
        await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang=fr'); await pg.wait_for_timeout(1800)
        await pg.evaluate("window.scrollTo(0,1500)")
        await pg.evaluate("openNight(nightStartOf(Date.now())+86400000)"); await pg.wait_for_timeout(700)
        await pg.evaluate("sl.value=+sl.max*0.45; drawDetail()")
        print(await pg.evaluate("[document.getElementById('detail').scrollTop, Math.round(document.getElementById('cv4').closest('.viz').getBoundingClientRect().bottom), innerHeight, JSON.stringify(MHc)]"))
        await pg.screenshot(path='r4.png')
        await pg.evaluate("closeDetail()"); await pg.evaluate("document.getElementById('todayBtn').scrollIntoView({block:'center'})"); await pg.wait_for_timeout(200); await pg.screenshot(path='r4z.png')
        await pg.evaluate("window.scrollTo(0,0)"); await pg.wait_for_timeout(200); await pg.screenshot(path='r4h.png')
        print(errs); await b.close()
asyncio.run(main())
