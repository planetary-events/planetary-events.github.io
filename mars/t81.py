import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('file:///home/claude/mars/proto/index.html?planet=mars'); await pg.wait_for_timeout(3000)
    r=await pg.evaluate("""(()=>{const f=ts=>{const g=mGeo(ts); return [new Date(ts).toISOString().slice(0,16),+g.P.toFixed(2),+g.chi.toFixed(2),+g.k.toFixed(4),+g.D.toFixed(2),+g.CM.toFixed(2),+g.Ls.toFixed(2),+g.LT.toFixed(2),+g.De.toFixed(2)]};
      const E=MD.e, a=E.t0+E.step*100.5, b=E.t0+E.step*(E.n-1)+3600000;
      return {in:f(a), inL:(()=>{ const s=MD.e.t0; MD.e.t0=1e15; const v=f(a); MD.e.t0=s; return v; })(), b2020:f(Date.UTC(2020,10,17,21)),b2022:f(Date.UTC(2022,11,8,0)),edge:f(b)}})()""")
    for k,v in r.items(): print(k,v)
    print(errs[:3]); await b.close()
asyncio.run(main())
