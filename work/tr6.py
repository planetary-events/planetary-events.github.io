import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(viewport={'width':1400,'height':1000},device_scale_factor=3)
    await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang=fr'); await pg.wait_for_timeout(1500)
    await pg.evaluate("openDetail(EV[315])"); await pg.wait_for_timeout(800)
    for i,ts in enumerate(['2026-12-11T21:50Z','2026-12-11T21:53Z','2026-12-11T21:55Z','2026-12-11T21:58Z']):
      await pg.evaluate(f"""(()=>{{const T=Date.parse('{ts}'); let lo=+sl.min,hi=+sl.max; for(let k=0;k<60;k++){{const m=(lo+hi)/2; sl.value=m; if(sliderTime()<T) lo=m; else hi=m;}} sl.value=hi; drawDetail();}})()""")
      await pg.wait_for_timeout(200); await pg.locator('#cv1').screenshot(path=f'tz_{i}.png')
    await b.close()
asyncio.run(main())
