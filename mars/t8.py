import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for L in ['fr','de']:
      pg=await b.new_page(viewport={'width':360,'height':800},device_scale_factor=2,is_mobile=True,has_touch=True); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.goto(f'file:///home/claude/mars/proto/index.html?lang={L}&planet=mars'); await pg.wait_for_timeout(3000)
      el=await pg.query_selector('#mnPanel'); await el.screenshot(path=f'm8_mn_{L}.png')
      await pg.evaluate("openDetail(shown[0])"); await pg.wait_for_timeout(1200)
      await pg.screenshot(path=f'm8_det_{L}.png'); print(L,errs, await pg.evaluate("document.documentElement.scrollWidth"))
      await pg.close()
    pg=await b.new_page(viewport={'width':1300,'height':900}); await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=mars'); await pg.wait_for_timeout(3000)
    el=await pg.query_selector('#mnPanel'); await el.screenshot(path='m8_desk.png')
    await b.close()
asyncio.run(main())
