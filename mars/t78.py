import asyncio
from playwright.async_api import async_playwright
INJ=open('t77.py').read().split('INJ="""')[1].split('"""')[0]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    ctx=await b.new_context(viewport={'width':1400,'height':900}); pg=await ctx.new_page()
    await pg.route('**/api.open-meteo.com/**',lambda r:r.abort())
    await pg.goto('file:///home/claude/mars/proto/index.html?planet=jupiter'); await pg.wait_for_timeout(3000)
    await pg.evaluate(INJ); await pg.wait_for_timeout(300)
    await pg.evaluate("document.querySelectorAll('.wxcard')[2].click()"); await pg.wait_for_timeout(1200)
    await pg.evaluate("window.scrollTo(0,0)"); await pg.wait_for_timeout(200)
    top=await pg.evaluate("document.getElementById('tonPanel').getBoundingClientRect().top+scrollY")
    await pg.screenshot(path='/home/claude/mars/apercu_conditions.png',clip={'x':0,'y':top-8,'width':1400,'height':300},full_page=True)
    y=await pg.evaluate("document.getElementById('wxBody').getBoundingClientRect().top+scrollY")
    await pg.screenshot(path='/home/claude/mars/apercu_meteo.png',clip={'x':0,'y':y-50,'width':1400,'height':330},full_page=True)
    await b.close()
asyncio.run(main())
