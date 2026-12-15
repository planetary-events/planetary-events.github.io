import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(viewport={'width':1200,'height':760}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('file:///home/claude/mars/proposition/index.html'); await pg.wait_for_timeout(800); await pg.screenshot(path='land.png')
    await pg.click('#cM'); await pg.wait_for_timeout(2500); print(pg.url)
    await pg.click('.pbar a.pl:not(.on)'); await pg.wait_for_timeout(2500); print(pg.url, await pg.evaluate("document.querySelector('.pbar')!=null"))
    await pg.screenshot(path='jup_bar.png'); print(errs[:3]); await b.close()
asyncio.run(main())
