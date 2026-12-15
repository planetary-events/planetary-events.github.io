import asyncio
from playwright.async_api import async_playwright
BODY=open('/tmp/comea_mock.json').read()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for vw,mob in [(1300,False),(390,True)]:
      pg=await b.new_page(viewport={'width':vw,'height':900},device_scale_factor=2,is_mobile=mob,has_touch=mob); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.route('**/comea', lambda r: r.fulfill(status=200, content_type='application/json', body=BODY))
      await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=mars'); await pg.wait_for_timeout(3500)
      if mob: await pg.evaluate("document.getElementById('bullDet').open=true"); await pg.wait_for_timeout(300)
      el=await pg.query_selector('#bullBox'); await el.screenshot(path=f'm49_{vw}.png')
      await pg.click('#bullBox li[data-k="2026-12-12"] .cmGo'); await pg.wait_for_timeout(500)
      print(vw, await pg.evaluate("[document.getElementById('mnDate').value, document.getElementById('mnAlert').innerText, document.getElementById('bullTitle').innerText.split('\\n')[0]]"), errs)
    await b.close()
asyncio.run(main())
