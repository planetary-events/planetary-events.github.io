import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(); await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=mars'); await pg.wait_for_timeout(4000)
    r=await pg.evaluate("""(()=>{ const A=nightStartOf(Date.UTC(2027,0,12,20)); const L=EV.filter(e=>e.f==='CRN'&&e.t2>A&&e.t1<A+DAY);
      return L.map(e=>({t1:new Date(e.t1).toISOString(),t2:new Date(e.t2).toISOString(),A:new Date(A).toISOString(),c:[0,1,2,3].map(k=>mCrust(mGeo(e.t1+k*3*3600000)).night.toFixed(3))})); })()""")
    for x in r: print(x)
    await b.close()
asyncio.run(main())
