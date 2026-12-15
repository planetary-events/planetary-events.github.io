import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for vw,mob in [(1300,False),(390,True)]:
      pg=await b.new_page(viewport={'width':vw,'height':900},is_mobile=mob,has_touch=mob); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=mars'); await pg.wait_for_timeout(2500)
      print(vw, await pg.evaluate("[document.getElementById('bullDet').open, document.getElementById('bullFrame').getAttribute('src'), document.body.classList.contains('mobile')]"), errs)
      await pg.close()
    await b.close()
asyncio.run(main())
