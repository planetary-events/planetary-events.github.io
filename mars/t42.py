import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(viewport={'width':1300,'height':900}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=mars'); await pg.wait_for_timeout(3500)
    r=await pg.evaluate("""(()=>{ const m={}; for(const e of EV.filter(e=>e.f==='CRN')){ const k=new Date(e.tm).toISOString().slice(0,7); m[k]=(m[k]||0)+1; } const near=EV.filter(e=>e.f==='CRN'&&Math.abs(e.tm-Date.UTC(2027,1,19))<20*86400000).map(e=>new Date(e.tm).toISOString().slice(0,10)); return [m, near.length, near[0], near[near.length-1]]; })()""")
    print(r)
    await pg.evaluate("F.types=new Set(['CRN','KEY']); shown=computeShown(); geom=null; drawChart(); renderTable()"); await pg.wait_for_timeout(400)
    el=await pg.query_selector('#chart'); await el.screenshot(path='m42.png'); print(errs)
    await b.close()
asyncio.run(main())
