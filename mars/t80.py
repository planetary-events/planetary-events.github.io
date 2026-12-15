import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(); await pg.goto('file:///home/claude/mars/proto/index.html?planet=mars'); await pg.wait_for_timeout(3000)
    r=await pg.evaluate("""(()=>{const E=MD.e; const f=ts=>{const g=mGeo(ts); return [new Date(ts).toISOString().slice(0,16),+g.P.toFixed(1),+g.De.toFixed(1),+g.chi.toFixed(1),+g.k.toFixed(3),+g.D.toFixed(1)]};
      return {start:new Date(E.t0).toISOString(),end:new Date(E.t0+E.step*(E.n-1)).toISOString(),
        a:f(Date.UTC(2020,10,17,21)),b:f(Date.UTC(2022,11,8,0)),c:f(Date.UTC(2027,1,19,0)),d:f(Date.UTC(2026,11,12,23))}})()""")
    print(r); await b.close()
asyncio.run(main())
