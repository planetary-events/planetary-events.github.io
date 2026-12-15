import asyncio, base64
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(viewport={'width':1400,'height':1000}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang=fr'); await pg.wait_for_timeout(1500)
    await pg.evaluate("openDetail(EV[315])"); await pg.wait_for_timeout(800)
    for i,ts in enumerate(['2026-12-11T19:28Z','2026-12-11T19:31Z','2026-12-11T19:33Z','2026-12-11T19:35Z','2026-12-11T19:38Z']):
      await pg.evaluate(f"""(()=>{{const T=Date.parse('{ts}'); let lo=+sl.min,hi=+sl.max; for(let k=0;k<60;k++){{const m=(lo+hi)/2; sl.value=m; if(sliderTime()<T) lo=m; else hi=m;}} sl.value=hi; drawDetail();}})()""")
      await pg.wait_for_timeout(200)
      await pg.locator('#cv1').screenshot(path=f'tr_{i}.png')
    print(await pg.evaluate("[...document.querySelectorAll('canvas')].map(c=>c.id+':'+c.width)"), errs); await b.close()
asyncio.run(main())
