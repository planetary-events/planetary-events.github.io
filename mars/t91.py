import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for L in ['fr','en','nl','de','ja','es','it','zh','pt']:
      for pl in ['jupiter','mars']:
        pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(f'file:///home/claude/mars/proto/index.html?planet={pl}&lang={L}'); await pg.wait_for_timeout(2500)
        print(L,pl,errs[:2], await pg.evaluate("typeof shown")); await pg.close()
    await b.close()
asyncio.run(main())
