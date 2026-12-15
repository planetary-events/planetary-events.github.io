import asyncio, json, math, time
from urllib.parse import urlparse, parse_qs
from playwright.async_api import async_playwright
T0=int(time.time()//3600*3600)-6*3600
def hourly(n=72):
  t=[T0+3600*i for i in range(n)]
  f=lambda a,b,i: max(0,min(100,a+b*math.sin(i/5)))
  return {'time':t,'cloud_cover':[f(50,40,i) for i in range(n)],'cloud_cover_low':[f(30,30,i) for i in range(n)],'cloud_cover_mid':[f(40,35,i+3) for i in range(n)],'cloud_cover_high':[f(60,35,i+7) for i in range(n)],'wind_speed_250hPa':[30+15*math.sin(i/7) for i in range(n)],'wind_speed_300hPa':[28]*n}
async def handle(route):
  q=parse_qs(urlparse(route.request.url).query); lat=q.get('latitude',[''])[0]
  if ',' in lat: body=json.dumps([{'hourly':hourly()} for _ in lat.split(',')])
  else: body=json.dumps({'hourly':hourly(16*24)})
  await route.fulfill(status=200,content_type='application/json',body=body)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for pl,cid in [('mars','mnAlt'),('jupiter','jnAlt')]:
      ctx=await b.new_context(viewport={'width':1920,'height':910}); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.route('**/api.open-meteo.com/**',handle)
      await pg.add_init_script("try{localStorage.setItem('phemuSite',JSON.stringify({name:'Liège',lat:50.633,lon:5.58,tz:'Europe/Brussels',cc:'be',jmin:10,tmode:'site'}))}catch(e){}")
      await pg.goto(f'file:///home/claude/mars/proto/index.html?lang=fr&planet={pl}'); await pg.wait_for_timeout(5000)
      await (await pg.query_selector('#'+cid)).screenshot(path=f'alt_{pl}.png')
      await (await pg.query_selector('#tonPanel')).screenshot(path=f'ton_{pl}.png')
      print(pl, await pg.evaluate("wxValid()"), errs[:2]); await ctx.close()
    await b.close()
asyncio.run(main())
