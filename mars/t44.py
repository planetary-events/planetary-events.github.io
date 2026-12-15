import asyncio, json
from playwright.async_api import async_playwright
DAYS=json.dumps({"2026-12-10":{"l":"high","p":0,"c":0},"2026-12-11":{"l":"active","p":0,"c":1},"2026-12-25":{"l":"normal","p":1,"c":0}})
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for L,vw in [('fr',1300),('en',390)]:
      pg=await b.new_page(viewport={'width':vw,'height':900},device_scale_factor=2); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.route('**/comea', lambda r: r.fulfill(status=200, content_type='application/json', body='{"ok":true,"days":'+DAYS+'}'))
      await pg.goto(f'file:///home/claude/mars/proto/index.html?lang={L}&planet=mars'); await pg.wait_for_timeout(3000)
      print(L, await pg.evaluate("document.getElementById('mnAlert').innerText"))
      el=await pg.query_selector('#mnPanel'); await el.screenshot(path=f'm44{L}.png')
      await pg.evaluate("document.getElementById('mnDate').value='2026-12-10'; document.getElementById('mnDate').dispatchEvent(new Event('change'))"); await pg.wait_for_timeout(300)
      print(' 10/12', await pg.evaluate("document.getElementById('mnAlert').innerText"))
      await pg.evaluate("document.getElementById('mnDate').value='2027-01-20'; document.getElementById('mnDate').dispatchEvent(new Event('change'))"); await pg.wait_for_timeout(300)
      print(' 20/01', await pg.evaluate("document.getElementById('mnAlert').innerText"), errs)
      await pg.close()
    await b.close()
asyncio.run(main())
