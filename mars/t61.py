import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(viewport={'width':1400,'height':900})
    await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=jupiter'); await pg.wait_for_timeout(3000)
    await pg.evaluate("""(()=>{ const T=Date.UTC(2026,11,11,0,20); openNight(nightStartOf(T)); const w=winOf(cur); sl.value=Math.round((T-w[0])/60000); drawDetail(); })()""")
    await pg.wait_for_timeout(800)
    await (await pg.query_selector('#detail .viz')).screenshot(path='night_cv1.png')
    await (await pg.query_selector('#cv3')).screenshot(path='night_cv3.png')
    await b.close()
asyncio.run(main())
