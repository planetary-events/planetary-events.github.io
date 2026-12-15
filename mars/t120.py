import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(viewport={'width':1443,'height':900})
    await pg.goto('file:///home/claude/mars/pubsite/index.html?planet=jupiter&lang=fr&t=2026-12-17T04:49Z'); await pg.wait_for_timeout(3000)
    await (await pg.query_selector('#jnCv')).screenshot(path='/home/claude/mars/apercu_limbe_k11.png')
    await b.close()
asyncio.run(main())
