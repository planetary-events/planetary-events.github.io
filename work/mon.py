import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for l in ['en','ja','de']:
      pg=await b.new_page(viewport={'width':1500,'height':900}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.goto(f'file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang={l}'); await pg.wait_for_timeout(1500)
      n0=await pg.evaluate("document.querySelectorAll('#tbl tbody tr').length")
      await pg.select_option('#fTo','2027-01'); await pg.wait_for_timeout(500)
      n1=await pg.evaluate("document.querySelectorAll('#tbl tbody tr').length")
      print(l, await pg.evaluate("[fFrom.options[fFrom.selectedIndex].text, fTo.options[fTo.selectedIndex].text, fFrom.options.length]"), n0, '->', n1, errs)
      if l=='en': await pg.locator('#fltPanel').screenshot(path='mon.png')
      await pg.close()
    await b.close()
asyncio.run(main())
