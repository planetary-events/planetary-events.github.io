import asyncio, json
from playwright.async_api import async_playwright
exec(open('ton3.py').read().split('async def main')[0])
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page()
    async def h(route): await route.fulfill(status=200,content_type='application/json',body=json.dumps(fake(route.request.url)))
    await pg.route('https://api.open-meteo.com/**',h)
    await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang=fr'); await pg.wait_for_timeout(2500)
    print(await pg.evaluate("[...document.querySelectorAll('.wxlinks a')].map(a=>a.textContent+' → '+a.href)"))
    await b.close()
asyncio.run(main())
