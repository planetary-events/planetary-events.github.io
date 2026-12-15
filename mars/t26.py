import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for vw,name in [(1300,'d'),(380,'m')]:
      pg=await b.new_page(viewport={'width':vw,'height':900},device_scale_factor=2); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=mars'); await pg.wait_for_timeout(3000)
      await pg.evaluate("window.mnRedraw=()=>{}; const c=document.getElementById('mnCv'); mGlobe(c,1803077700000,Math.round(Math.min(520,c.clientWidth)*0.92))"); await pg.wait_for_timeout(300)
      el=await pg.query_selector('#mnCv'); await el.screenshot(path=f'm26{name}.png')
      e=await pg.evaluate("(()=>{ const e=EV.find(q=>q.f==='SYR'&&q.tm>1803070000000); openDetail(e); return e.tm; })()"); await pg.wait_for_timeout(1000)
      el=await pg.query_selector('#cv1'); await el.screenshot(path=f'm26{name}_det.png'); print(name,errs)
      await pg.close()
    await b.close()
asyncio.run(main())
