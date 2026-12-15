import asyncio,json,time,re
from playwright.async_api import async_playwright
def handler(route):
  u=route.request.url; lat=re.search(r'latitude=([^&]*)',u).group(1).split(','); n=len(lat)
  days=16 if 'forecast_days=16' in u else 3
  t0=int(time.time()//86400*86400); N=24*days; T=[t0+3600*i for i in range(N)]
  H={'time':T,'cloud_cover':[(i*11)%100 for i in range(N)],'cloud_cover_low':[(i*7)%100 for i in range(N)],'cloud_cover_mid':[(i*13)%100 for i in range(N)],'cloud_cover_high':[(i*3)%100 for i in range(N)],'wind_speed_250hPa':[20+(i%30) for i in range(N)]}
  o=[{'hourly':H} for _ in range(n)]
  return route.fulfill(status=200,content_type='application/json',body=json.dumps(o if n>1 else o[0]))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for pl in ['jupiter','mars']:
     for W,mob in [(390,True),(1400,False)]:
      ctx=await b.new_context(viewport={'width':W,'height':850},is_mobile=mob,has_touch=mob,timezone_id='Europe/Brussels'); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.route('**/api.open-meteo.com/**',handler)
      await pg.goto(f'file:///home/claude/mars/pubsite/index.html?planet={pl}&lang=fr'); await pg.wait_for_timeout(5000)
      r=await pg.evaluate("(()=>{const c=document.getElementById('tonCv'); return [!!c, c&&c.clientHeight, WXMOD, wxValid(), document.getElementById('tonBody').innerText.replace(/\\n/g,' ').slice(0,180)]})()")
      print(pl,W,r,errs[:3])
      if mob: await (await pg.query_selector('#tonPanel')).screenshot(path=f'/tmp/ton2_{pl}.png')
      await ctx.close()
    await b.close()
asyncio.run(main())
