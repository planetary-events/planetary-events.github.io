import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(viewport={'width':1400,'height':1000},device_scale_factor=3)
    await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang=fr'); await pg.wait_for_timeout(2500)
    i=await pg.evaluate("EV.findIndex(e=>e.k==='DT'&&e.cats&&e.cats.includes('ombres')&&e.t1>Date.parse('2026-12-01'))")
    await pg.evaluate(f"openDetail(EV[{i}])"); await pg.wait_for_timeout(1200)
    await pg.evaluate("(()=>{const e=cur; const T=(e.t1+e.t2)/2; let lo=+sl.min,hi=+sl.max; for(let k=0;k<60;k++){const m=(lo+hi)/2; sl.value=m; if(sliderTime()<T) lo=m; else hi=m;} sl.value=hi; drawDetail();})()")
    await pg.wait_for_timeout(600)
    await pg.locator('#cv1').screenshot(path='og_globe.png')
    print(await pg.evaluate("document.getElementById('dTitle').textContent"))
    await b.close()
asyncio.run(main())
