import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(viewport={'width':360,'height':700},device_scale_factor=2,is_mobile=True,has_touch=True)
    await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=mars'); await pg.wait_for_timeout(3000)
    await pg.evaluate("document.getElementById('mnInfo').scrollIntoView()"); await pg.wait_for_timeout(300)
    print('sticky top', await pg.evaluate("document.querySelector('#mnPanel .mnslider').getBoundingClientRect().top"))
    await pg.screenshot(path='m22.png')
    d=await b.new_page(viewport={'width':1300,'height':900}); await d.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=mars'); await d.wait_for_timeout(3000)
    print('desk info parent', await d.evaluate("document.getElementById('mnInfo').parentNode.className"))
    await b.close()
asyncio.run(main())
