import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(); await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=mars'); await pg.wait_for_timeout(3000)
    r=await pg.evaluate("""(()=>{ const A=nightStartOf(Date.UTC(2027,0,12,20)); const e=EV.find(e=>e.f==='CRN'&&e.t2>A&&e.t1<A+DAY); const o=[];
      for(let q=e.t1-3600000;q<=e.t2;q+=3600000){ const g=mGeo(q), c=mCrust(g); o.push([fDate(q),fTime(q),g.CM.toFixed(1),g.SSL.toFixed(1),g.De.toFixed(1),g.Ds.toFixed(1),c.vis.toFixed(2),c.night.toFixed(2),altOf(q).j.toFixed(0)]); } return o; })()""")
    for x in r: print(x)
    await b.close()
asyncio.run(main())
