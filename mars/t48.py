import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for L,pl in [('fr','jupiter'),('fr','mars'),('de','mars'),('ja','jupiter')]:
      pg=await b.new_page(viewport={'width':1300,'height':900}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.goto(f'file:///home/claude/mars/proto/index.html?lang={L}&planet={pl}'); await pg.wait_for_timeout(3000)
      print(L,pl, await pg.evaluate("(document.querySelector('.tonT')||{}).innerText"), await pg.evaluate("document.querySelector('[data-h=m31] b')?.innerText"), errs)
    await b.close()
asyncio.run(main())
