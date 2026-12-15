import asyncio
from playwright.async_api import async_playwright
BODY=open('/tmp/comea_mock.json').read()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    await pg.route('**/comea', lambda r: r.fulfill(status=200, content_type='application/json', body=BODY))
    await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=mars'); await pg.wait_for_timeout(4000)
    print(await pg.evaluate("[!!COMEA, document.getElementById('bullBox').innerHTML.slice(0,200)]"), [e for e in errs if 'net::' not in e][:5])
    await b.close()
asyncio.run(main())
