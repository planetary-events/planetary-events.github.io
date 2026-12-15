import asyncio
from playwright.async_api import async_playwright
Q="[document.getElementById('mnSl').value, document.getElementById('mnTime').textContent, (document.querySelector('#mnPanel h2')||{}).textContent]"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=mars'); await pg.wait_for_timeout(2500)
    print('cette nuit', await pg.evaluate(Q))
    await pg.evaluate("document.getElementById('mnDate').value='2027-01-05'; document.getElementById('mnDate').dispatchEvent(new Event('change'))"); await pg.wait_for_timeout(500)
    print('autre nuit', await pg.evaluate(Q), errs)
    await b.close()
asyncio.run(main())
