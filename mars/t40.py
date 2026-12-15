import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for pl,L in [('jupiter','fr'),('mars','fr'),('mars','de')]:
      pg=await b.new_page(viewport={'width':390,'height':800},device_scale_factor=2,is_mobile=True,has_touch=True); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.goto(f'file:///home/claude/mars/proto/index.html?lang={L}&planet={pl}'); await pg.wait_for_timeout(2500)
      el=await pg.query_selector('#sitePanel'); await el.screenshot(path=f'm40a_{pl}{L}.png')
      await pg.click('#siteMini'); await pg.wait_for_timeout(300); await el.screenshot(path=f'm40b_{pl}{L}.png')
      print(pl,L,errs, await pg.evaluate("document.documentElement.scrollWidth"))
      await pg.close()
    d=await b.new_page(viewport={'width':1300,'height':900}); await d.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=mars'); await d.wait_for_timeout(2500)
    print('desk', await d.evaluate("Math.round(document.querySelector('.fgJmin').getBoundingClientRect().width)"))
    await b.close()
asyncio.run(main())
