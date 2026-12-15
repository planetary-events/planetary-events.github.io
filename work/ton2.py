import asyncio
from playwright.async_api import async_playwright
exec(open('ton.py').read().split('async def main')[0])
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(viewport={'width':384,'height':800},device_scale_factor=2,is_mobile=True,has_touch=True)
    await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang=fr'); await pg.wait_for_timeout(1800)
    await pg.evaluate(FAKE); await pg.wait_for_timeout(300)
    print(await pg.evaluate("[...document.querySelectorAll('header,.wrap>div')].map(e=>(e.id||e.className||e.tagName)+':'+Math.round(e.getBoundingClientRect().top+scrollY)+'+'+Math.round(e.getBoundingClientRect().height))"))
    await pg.screenshot(path='ton_mob_full.png',full_page=True,clip={'x':0,'y':0,'width':384,'height':2400})
    await b.close()
asyncio.run(main())
