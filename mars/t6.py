import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for L in ['fr','en','nl','de','es','it','pt','ja','zh']:
      for pl in ['mars','jupiter']:
        pg=await b.new_page(); await pg.goto(f'file:///home/claude/mars/proto/index.html?lang={L}&planet={pl}'); await pg.wait_for_timeout(1500)
        print(L,pl,await pg.evaluate("[...document.querySelectorAll('.pswitch a')].map(a=>a.textContent+(a.classList.contains('on')?'*':'')).join(' | ')")); await pg.close()
    await b.close()
asyncio.run(main())
