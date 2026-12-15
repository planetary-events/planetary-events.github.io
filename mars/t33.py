import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for L in ['fr','en','de','ja']:
      pg=await b.new_page(viewport={'width':1300,'height':900}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.goto(f'file:///home/claude/mars/proto/index.html?lang={L}&planet=mars'); await pg.wait_for_timeout(2500)
      a=await pg.evaluate("[document.getElementById('mnMag').innerText.replace(/\\n/g,' | '), Math.round(document.getElementById('mnMag').getBoundingClientRect().width)]")
      await pg.click('#mnMag'); await pg.wait_for_timeout(300)
      b2=await pg.evaluate("[document.getElementById('mnMag').innerText.replace(/\\n/g,' | '), Math.round(document.getElementById('mnMag').getBoundingClientRect().width)]")
      if L=='fr': el=await pg.query_selector('#mnCv'); await el.screenshot(path='m33.png')
      print(L,a,b2,errs); await pg.close()
    await b.close()
asyncio.run(main())
