import asyncio
from playwright.async_api import async_playwright
H=open('phenomenes_mutuels_jupiter_2026-2027.html','rb').read()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for url in ['https://xaviermeex.github.io/Phemu-Jupiter/?lang=de','https://planetary-events.github.io/']:
      pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
      async def h(route):
        u=route.request.url
        if u.split('?')[0].endswith('/'): await route.fulfill(status=200,content_type='text/html',body=H)
        else: await route.abort()
      await pg.route('https://*.github.io/**',h)
      await pg.goto(url); await pg.wait_for_timeout(1500)
      print(url, await pg.evaluate("[document.body.classList.contains('oldHost'), document.getElementById('newAddr').innerText, getComputedStyle(document.getElementById('newAddr')).display, document.querySelector('link[rel=canonical]').href]"), errs[:2])
      await pg.close()
    await b.close()
asyncio.run(main())
