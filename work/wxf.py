import asyncio, json, time, re
from playwright.async_api import async_playwright
t0=int(time.time()//3600*3600)-2*3600
def body(model):
    N=16*24; L={'meteofrance_seamless':4*24}.get(model,15*24); base={'meteofrance_seamless':85}.get(model,30)
    col=lambda v:[(v if i<L else None) for i in range(N)]
    H={'time':[t0+3600*i for i in range(N)],'cloud_cover':col(base),'cloud_cover_low':col(base-5),'cloud_cover_mid':col(5),'cloud_cover_high':col(5),'wind_speed_250hPa':col(22),'wind_speed_300hPa':col(20)}
    return json.dumps({'hourly':H})
seen=[]
async def handle(route):
    m=re.search(r'models=([a-z0-9_]+)',route.request.url).group(1); seen.append(m)
    await route.fulfill(status=200, content_type='application/json', body=body(m), headers={'access-control-allow-origin':'*'})
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        for mob in [False,True]:
            ctx=await b.new_context(viewport={'width':384,'height':718} if mob else {'width':1300,'height':1000}, is_mobile=mob, has_touch=mob); pg=await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.route('**/api.open-meteo.com/**', handle)
            await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang=fr'); await pg.wait_for_timeout(1800)
            print('cards',await pg.evaluate("document.querySelectorAll('.wxcard').length"), 'fill-notes', await pg.evaluate("document.querySelectorAll('.wxfill').length"), 'cmp blocks', await pg.evaluate("document.querySelectorAll('.wxcmp').length"))
            print(await pg.evaluate("[...document.querySelectorAll('.wxcard')].slice(3,6).map(c=>c.innerText.replace(/\\s+/g,' ').slice(0,170))"))
            print('ovf', await pg.evaluate("[document.documentElement.scrollWidth, innerWidth]"), errs)
            if not mob: el=await pg.query_selector('#wxPanel'); await el.screenshot(path='wxf.png')
            await ctx.close()
        print(seen[:6]); await b.close()
asyncio.run(main())
