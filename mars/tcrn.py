import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(); await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=mars'); await pg.wait_for_timeout(3000)
    r=await pg.evaluate("""(()=>{ const out=[]; for(const d of [5,12,19,26]){ const A=nightStartOf(Date.UTC(2027,0,d,20)); const evs=EV.filter(e=>e.f==='CRN'&&e.t2>A&&e.t1<A+DAY);
      let geo=[],on=null; for(let q=A;q<A+DAY;q+=5*60000){ const ok=mCrust(mGeo(q)).night>0.05; if(ok&&on===null) on=q; if(!ok&&on!==null){ geo.push([fTime(on),fTime(q)]); on=null; } }
      let rise=null; for(let q=A;q<A+DAY;q+=5*60000){ if(altOf(q).j>0){ rise=fTime(q); break; } }
      out.push({d, events:evs.map(e=>fTime(e.t1)+'-'+fTime(e.t2)), geom:geo.map(g=>g.join('-')), lever:rise}); } return out; })()""")
    for x in r: print(x)
    await b.close()
asyncio.run(main())
