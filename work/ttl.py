import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for l in ['fr','en','nl','de','es','it','pt','ja','zh']:
      pg=await b.new_page(); await pg.goto(f'file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang={l}'); await pg.wait_for_timeout(1200)
      print(l, await pg.evaluate("[document.title, document.documentElement.lang, document.getElementById('metaDesc').content.slice(0,60)]")); await pg.close()
    await b.close()
asyncio.run(main())
