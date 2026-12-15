import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(viewport={'width':1300,'height':900})
    await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=mars'); await pg.wait_for_timeout(3000)
    print(await pg.evaluate("""(()=>{ const f=q=>new Date(q).toISOString().slice(0,16); const s=EV.filter(e=>e.f==='SYR'); const sh=shown.filter(e=>e.f==='SYR'); return [f(T0), f(s[0].tm), f(sh[0].tm), s.filter(e=>e.tm<Date.UTC(2026,10,28)&&e.vis).length, F.vis, document.getElementById('fVis')?.value, (()=>{const e=s.find(e=>e.tm>Date.UTC(2026,10,10)); return [f(e.tm), e.jup, e.sun, e.vis, e.nightwin]})()]; })()"""))
    await b.close()
asyncio.run(main())
