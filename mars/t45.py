import asyncio
from playwright.async_api import async_playwright
BODY=open('/tmp/comea_mock.json').read()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for L,vw,mob in [('fr',1300,False),('ja',390,True)]:
      pg=await b.new_page(viewport={'width':vw,'height':900},device_scale_factor=2,is_mobile=mob,has_touch=mob); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.route('**/comea', lambda r: r.fulfill(status=200, content_type='application/json', body=BODY))
      await pg.goto(f'file:///home/claude/mars/proto/index.html?lang={L}&planet=mars'); await pg.wait_for_timeout(3500)
      el=await pg.query_selector('#campPanel'); await el.screenshot(path=f'm45camp_{L}.png')
      el=await pg.query_selector('#chart'); await el.screenshot(path=f'm45chart_{L}.png')
      await pg.evaluate("openDetail(shown.find(e=>e.f==='CRN'&&e.tm>Date.UTC(2026,11,10)))"); await pg.wait_for_timeout(800)
      print(L, await pg.evaluate("document.getElementById('tlabel').innerText"))
      await pg.evaluate("closeDetail()")
      await pg.evaluate("document.querySelector('#bullBox li[data-k=\"2026-12-20\"]').click()"); await pg.wait_for_timeout(600)
      print(' clic 20/12 ->', await pg.evaluate("[document.getElementById('mnDate').value, document.getElementById('mnAlert').innerText, document.querySelector('#bullBox li.night')?.dataset.k]"), errs)
      await pg.close()
    await b.close()
asyncio.run(main())
