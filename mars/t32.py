import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(viewport={'width':1300,'height':900})
    await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=mars'); await pg.wait_for_timeout(3000)
    r=await pg.evaluate("""(()=>{ const f=q=>new Date(q+3600000).toISOString().slice(5,16); return EV.filter(e=>e.f==='SYR'&&e.tm>Date.UTC(2026,9,15)&&e.tm<Date.UTC(2026,10,30)).map(e=>[f(e.tm),e.jup[1],e.vis, shown.includes(e)]); })()""")
    for x in r[::2]: print(x)
    await b.close()
asyncio.run(main())
