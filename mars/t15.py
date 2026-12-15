import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for q in ['lang=en&planet=mars','lang=de&planet=jupiter']:
      pg=await b.new_page(); await pg.goto('file:///home/claude/mars/proto/index.html?'+q); await pg.wait_for_timeout(2500)
      print(q, await pg.evaluate("[document.title, document.getElementById('metaDesc').content.slice(0,80), document.querySelector('link[rel=canonical]').href, document.querySelector('[data-mt=mn_wx]')?.innerText]"))
    await b.close()
asyncio.run(main())
