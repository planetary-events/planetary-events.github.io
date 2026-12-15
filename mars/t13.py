import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(viewport={'width':1300,'height':900}); await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=mars'); await pg.wait_for_timeout(3000)
    el=await pg.query_selector('.mnslider'); await el.screenshot(path='m13a.png'); await pg.click('#mnMag'); await pg.wait_for_timeout(300); await el.screenshot(path='m13b.png')
    await b.close()
asyncio.run(main())
