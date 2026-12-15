import asyncio
from playwright.async_api import async_playwright
BODY=open('/tmp/comea_mock.json').read()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(viewport={'width':1300,'height':900}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.route('**/comea', lambda r: r.fulfill(status=200, content_type='application/json', body=BODY))
    await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=mars'); await pg.wait_for_timeout(3500)
    T="document.getElementById('bullTitle').innerText.split('\\n')[0]"
    print('départ', await pg.evaluate(T))
    await pg.hover('#bullBox li[data-k="2026-12-20"]'); print('survol 20', await pg.evaluate(T))
    await pg.mouse.move(5,5); await pg.wait_for_timeout(100); print('sortie', await pg.evaluate(T))
    await pg.click('#bullBox li[data-k="2026-12-22"]'); await pg.mouse.move(5,5); print('clic 22 + sortie', await pg.evaluate(T), await pg.evaluate("document.getElementById('mnDate').value"))
    await pg.click('#bullTitle .bullGo'); await pg.wait_for_timeout(500); print('lien', await pg.evaluate("[document.getElementById('mnDate').value, document.getElementById('mnAlert').innerText]"))
    el=await pg.query_selector('#bullBox'); await el.screenshot(path='m47.png'); print(errs)
    await b.close()
asyncio.run(main())
