import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(viewport={'width':1300,'height':900})
    await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=mars'); await pg.wait_for_timeout(3500)
    await pg.screenshot(path='t5_top.png')
    el=await pg.query_selector('#mnPanel'); await el.screenshot(path='t5_mn.png')
    el=await pg.query_selector('#campPanel'); await el.screenshot(path='t5_camp.png')
    await b.close()
asyncio.run(main())
