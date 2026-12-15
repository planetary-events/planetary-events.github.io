import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for L in ('en','fr'):
      pg=await b.new_page(viewport={'width':1500,'height':900}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.goto(f'file:///home/claude/mars/proto/index.html?lang={L}&planet=jupiter'); await pg.wait_for_timeout(3500)
      await pg.evaluate("document.getElementById('spotDet').open=true"); await pg.wait_for_timeout(300)
      print(L, await pg.evaluate("[document.getElementById('grsSpotInfo').innerText, document.getElementById('baInfo').innerText, [...document.querySelectorAll('#jnKv div')][5].innerText.replace(/\\n/g,' | ')]"), errs[:2])
      if L=='en': await (await pg.query_selector('#spotPanel')).screenshot(path='spot_en.png')
      await pg.close()
    await b.close()
asyncio.run(main())
