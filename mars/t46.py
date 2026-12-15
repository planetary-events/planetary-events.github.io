import asyncio
from playwright.async_api import async_playwright
BODY=open('/tmp/comea_mock.json').read()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(viewport={'width':390,'height':900},device_scale_factor=2,is_mobile=True,has_touch=True); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.route('**/comea', lambda r: r.fulfill(status=200, content_type='application/json', body=BODY))
    await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=mars'); await pg.wait_for_timeout(3000)
    await pg.click('#bullDet summary'); await pg.wait_for_timeout(500)
    el=await pg.query_selector('#campPanel'); await el.screenshot(path='m46.png')
    print(errs, await pg.evaluate("document.documentElement.scrollWidth"))
    # hors réseau : rechargement avec route en échec → données en mémoire
    await pg.unroute('**/comea'); await pg.route('**/comea', lambda r: r.abort())
    await pg.reload(); await pg.wait_for_timeout(3000)
    print('hors réseau', await pg.evaluate("[document.querySelectorAll('#bullBox li').length, document.getElementById('mnAlert').innerText]"))
    await b.close()
asyncio.run(main())
