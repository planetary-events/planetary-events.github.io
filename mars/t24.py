import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for q in ['lang=fr&planet=mars','lang=ja&planet=mars']:
      pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.goto('file:///home/claude/mars/proto/index.html?'+q); await pg.wait_for_timeout(2500)
      await pg.evaluate("openDetail(shown[0])"); await pg.wait_for_timeout(800)
      a=await pg.evaluate("document.getElementById('tlabel').innerText")
      await pg.evaluate("closeDetail(); openNight(nightStartOf(Date.UTC(2027,0,5,20)))"); await pg.wait_for_timeout(800)
      print(q,a,'|',await pg.evaluate("fileBase(cur,winOf(cur)[0])"),errs); await pg.close()
    await b.close()
asyncio.run(main())
