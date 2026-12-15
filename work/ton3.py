import asyncio, json, math, time
from urllib.parse import urlparse, parse_qs
from playwright.async_api import async_playwright
def fake(url):
  q=parse_qs(urlparse(url).query); lats=q['latitude'][0].split(','); lons=q['longitude'][0].split(',')
  t0=int(time.time()//3600*3600)-24*3600; T=[t0+k*3600 for k in range(24*5)]
  out=[]
  for la,lo in zip(lats,lons):
    la=float(la); lo=float(lo); H={'time':T}
    for i,v in enumerate(['cloud_cover_low','cloud_cover_mid','cloud_cover_high']):
      H[v]=[max(0,min(100,50+50*math.sin(k/4+i+ (lo-5.5)*8)+30*math.cos((la-50.6)*10))) for k in range(len(T))]
    H['cloud_cover']=[max(a,b,c) for a,b,c in zip(H['cloud_cover_low'],H['cloud_cover_mid'],H['cloud_cover_high'])]
    H['wind_speed_250hPa']=[15+k%30 for k in range(len(T))]
    out.append({'latitude':la,'longitude':lo,'hourly':H})
  return out if len(out)>1 else out[0]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for name,kw in [('desk',dict(viewport={'width':1300,'height':900})),('mob',dict(viewport={'width':384,'height':800},device_scale_factor=2,is_mobile=True,has_touch=True))]:
      pg=await b.new_page(**kw); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); urls=[]
      async def h(route): urls.append(route.request.url); await route.fulfill(status=200,content_type='application/json',body=json.dumps(fake(route.request.url)))
      await pg.route('https://api.open-meteo.com/**',h)
      await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang=fr'); await pg.wait_for_timeout(3000)
      r=await pg.evaluate("({dir:!!(WXD&&WXD.data.length),pts:WXD?WXD.P.pts.length:0,tip:document.getElementById('tonTip')?.textContent, ton:Math.round(document.getElementById('tonPanel').getBoundingClientRect().height), chart:Math.round(document.getElementById('chart').getBoundingClientRect().top+scrollY)})")
      print(name,r,len(urls),[u.count(',') for u in urls],errs)
      el=pg.locator('#tonPanel'); await el.screenshot(path=f'ton3_{name}.png')
      box=await pg.evaluate("(()=>{const r=document.getElementById('tonCv').getBoundingClientRect(); return [r.left+r.width*0.45,r.top+20]})()")
      await pg.mouse.move(box[0],box[1]); await pg.wait_for_timeout(100)
      print(' tip:',await pg.evaluate("document.getElementById('tonTip').textContent"))
      await pg.close()
    await b.close()
asyncio.run(main())
