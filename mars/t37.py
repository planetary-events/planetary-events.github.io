import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for q in ['lang=ja&planet=jupiter','lang=en&planet=mars','lang=fr&planet=mars']:
      pg=await b.new_page(); await pg.goto('file:///home/claude/mars/proto/index.html?'+q); await pg.wait_for_timeout(2500)
      print(q, await pg.evaluate("[...document.querySelectorAll('li')].map(l=>l.textContent).find(x=>/アニメーション中は画面|Screen kept|Écran allumé/.test(x))?.slice(0,90)"))
      await pg.close()
    await b.close()
asyncio.run(main())
