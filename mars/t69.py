import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(viewport={'width':1920,'height':910})
    await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=jupiter'); await pg.wait_for_timeout(3500)
    await pg.evaluate("document.getElementById('sitePanel').classList.add('open'); updMini();"); await pg.wait_for_timeout(300)
    await (await pg.query_selector('#sitePanel')).screenshot(path='site_ouvert.png')
    await pg.evaluate("document.getElementById('sitePanel').classList.remove('open'); updMini();"); await pg.wait_for_timeout(200)
    await (await pg.query_selector('#sitePanel')).screenshot(path='site_replie.png')
    await b.close()
asyncio.run(main())
