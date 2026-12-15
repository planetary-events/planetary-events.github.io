import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for pl in ['jupiter','mars']:
      pg=await b.new_page(viewport={'width':1300,'height':900})
      await pg.goto(f'file:///home/claude/mars/proto/index.html?lang=fr&planet={pl}'); await pg.wait_for_timeout(2500)
      r=await pg.evaluate("(()=>{const e=document.getElementById('siteCur'); const b=e.getBoundingClientRect(); return [b.left,b.width, e.parentElement.className, getComputedStyle(e.parentElement).display]})()")
      print(pl,r)
      el=await pg.query_selector('#sitePanel'); await el.screenshot(path=f'm27{pl}.png')
      await pg.close()
    await b.close()
asyncio.run(main())
