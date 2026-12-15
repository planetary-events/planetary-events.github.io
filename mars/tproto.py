import asyncio, sys
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for planet in ['mars','jupiter']:
      for name,kw in [('desk',dict(viewport={'width':1300,'height':900})),('mob',dict(viewport={'width':384,'height':800},device_scale_factor=2,is_mobile=True,has_touch=True))]:
        pg=await b.new_page(**kw); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(f'file:///home/claude/mars/proto/index.html?lang=fr&planet={planet}'); await pg.wait_for_timeout(3500)
        n=await pg.evaluate("[EV.length, shown.length, document.querySelectorAll('#tbl tbody tr').length]")
        print(planet,name,n,errs[:4])
        if name=='desk':
          await pg.screenshot(path=f'p_{planet}.png',full_page=True)
          if planet=='mars':
            await pg.evaluate("openDetail(shown.find(e=>e.f==='CRN')||shown[0])"); await pg.wait_for_timeout(1500)
            await pg.screenshot(path='p_mars_det.png'); print('det',errs[:4])
            await pg.evaluate("closeDetail(); openNight(nightStartOf(Date.UTC(2027,0,5,20)))"); await pg.wait_for_timeout(1500)
            await pg.screenshot(path='p_mars_night.png'); print('night',errs[:4])
        await pg.close()
    await b.close()
asyncio.run(main())
