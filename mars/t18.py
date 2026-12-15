import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for L,vw in [('fr',1300),('de',1300),('fr',390)]:
      pg=await b.new_page(viewport={'width':vw,'height':900},device_scale_factor=2)
      await pg.goto(f'file:///home/claude/mars/proto/index.html?lang={L}&planet=mars'); await pg.wait_for_timeout(3000)
      el=await pg.query_selector('#mnCv'); await el.screenshot(path=f'm18_{L}_{vw}.png')
      await pg.close()
    await b.close()
asyncio.run(main())
