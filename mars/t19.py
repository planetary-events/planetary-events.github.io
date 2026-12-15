import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for q in ['lang=fr&planet=mars','lang=en&planet=mars','lang=ja&planet=mars','lang=fr&planet=jupiter','lang=en&planet=jupiter']:
      pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.goto('file:///home/claude/mars/proto/index.html?'+q); await pg.wait_for_timeout(2200)
      print(q, (await pg.evaluate("document.querySelector('[data-h=foot]').innerText")).replace('\n',' | ')[:260], errs); await pg.close()
    await b.close()
asyncio.run(main())
