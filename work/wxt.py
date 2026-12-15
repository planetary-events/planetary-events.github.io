import asyncio, json, time, math, re
from playwright.async_api import async_playwright
t0=int(time.time()//3600*3600)-12*3600
def body(model):
    N={'knmi_seamless':60,'meteofrance_seamless':96}.get(model,8*24); ph=len(model)
    H={'time':[t0+3600*i for i in range(8*24)]}
    def col(f): return [ (f(i) if i<N else None) for i in range(8*24)]
    H['cloud_cover']=col(lambda i:int(50+45*math.sin((i+ph*5)/7))); H['cloud_cover_low']=col(lambda i:20); H['cloud_cover_mid']=col(lambda i:10); H['cloud_cover_high']=col(lambda i:30)
    H['wind_speed_250hPa']=[None]*(8*24) if model=='knmi_seamless' else col(lambda i:15+25*abs(math.sin(i/20)))
    H['wind_speed_300hPa']=col(lambda i:12+20*abs(math.sin(i/20)))
    return json.dumps({'hourly':H})
seen=[]
async def handle(route):
    m=re.search(r'models=([a-z0-9_]+)',route.request.url).group(1); seen.append(m)
    if m=='icon_seamless': await route.fulfill(status=400, body='{"error":true}', headers={'access-control-allow-origin':'*'}); return
    await route.fulfill(status=200, content_type='application/json', body=body(m), headers={'access-control-allow-origin':'*'})
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        ctx=await b.new_context(viewport={'width':1300,'height':1000}); pg = await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.route('**/api.open-meteo.com/**', handle)
        await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang=fr'); await pg.wait_for_timeout(1500)
        await pg.select_option('#wxMod','icon'); await pg.wait_for_timeout(800)
        await pg.select_option('#wxCmp','knmi'); await pg.wait_for_timeout(800)
        print('seen',seen)
        print(await pg.evaluate("[...document.querySelectorAll('.wxcard')].slice(0,4).map(c=>c.innerText.replace(/\\s+/g,' '))"))
        el=await pg.query_selector('#wxPanel'); await el.screenshot(path='wx2.png')
        await pg.evaluate("openDetail(EV.find(e=>e.k==='OC'&&e.t1>Date.now()))"); await pg.wait_for_timeout(400)
        print(await pg.evaluate("[...document.querySelectorAll('#dFacts .fact')].filter(f=>f.innerText.includes('Météo')).map(f=>f.innerText.replace(/\\s+/g,' '))"))
        await pg.reload(); await pg.wait_for_timeout(1200); print('persist',await pg.evaluate("[WXMOD,WXCMP]"))
        await pg.evaluate("localStorage.removeItem('phemuWxOpt')")
        print(errs); await b.close()
asyncio.run(main())
