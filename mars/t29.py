import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(viewport={'width':1300,'height':900}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=mars'); await pg.wait_for_timeout(3000)
    for only in ['SYR','VAL']:
      await pg.evaluate("F.types=new Set(['"+only+"'])")
      await pg.wait_for_timeout(300)
      await pg.evaluate("shown=computeShown(); geom=null; drawChart(); renderTable()")
      await pg.wait_for_timeout(300)
      el=await pg.query_selector('#chart'); await el.screenshot(path=f'm29{only}.png')
      print(only, await pg.evaluate("shown.length"))
    print(errs)
    await b.close()
asyncio.run(main())
