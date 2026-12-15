import asyncio, json, time, math, re
from playwright.async_api import async_playwright
t0=int(time.time()//3600*3600)-12*3600
def body(model):
    N=8*24; H={'time':[t0+3600*i for i in range(N)]}
    base={'meteofrance_seamless':90,'ecmwf_ifs025':20}.get(model,40)
    H['cloud_cover']=[base]*N; H['cloud_cover_low']=[base-5]*N; H['cloud_cover_mid']=[5]*N; H['cloud_cover_high']=[5]*N
    H['wind_speed_250hPa']=[22]*N; H['wind_speed_300hPa']=[20]*N
    return json.dumps({'hourly':H})
seen=[]
async def handle(route):
    m=re.search(r'models=([a-z0-9_]+)',route.request.url).group(1); seen.append(m)
    await route.fulfill(status=200, content_type='application/json', body=body(m), headers={'access-control-allow-origin':'*'})
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        ctx=await b.new_context(viewport={'width':1300,'height':1000}); pg=await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.route('**/api.open-meteo.com/**', handle)
        await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang=fr'); await pg.wait_for_timeout(1800)
        for lat,lon,name in [(50.70,5.57,'Liers'),(51.5,-0.12,'Londres'),(35.68,139.7,'Tokyo'),(-33.9,151.2,'Sydney'),(40.7,-74,'New York'),(59.9,10.7,'Oslo')]:
            print(name, await pg.evaluate(f"regionIds({lat},{lon})[0]"))
        print('seen',seen)
        print(await pg.evaluate("[document.querySelector('.wxnow')&&document.querySelector('.wxnow').innerText, document.querySelector('.wxlinks').innerText, [...document.querySelectorAll('#wxMod option')].map(o=>o.textContent).slice(0,3)]"))
        el=await pg.query_selector('#wxPanel'); await el.screenshot(path='wxr.png')
        print(errs); await b.close()
asyncio.run(main())
