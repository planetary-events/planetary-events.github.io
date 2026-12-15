import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    t0=__import__('time').time()
    await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=mars'); await pg.wait_for_timeout(4000)
    r=await pg.evaluate("""(()=>{ const out=[]; for(const d of [5,12,19,26]){ const A=nightStartOf(Date.UTC(2027,0,d,20));
      const ev=f=>EV.filter(e=>e.f===f&&e.t2>A&&e.t1<A+DAY).map(e=>fTime(e.t1)+'-'+fTime(e.t2));
      let geo=[],on=null; for(let q=A;q<A+DAY;q+=5*60000){ const ok=crOn(mCrust(mGeo(q))).night; if(ok&&on===null) on=q; if(!ok&&on!==null){ geo.push(fTime(on)+'-'+fTime(q)); on=null; } }
      out.push({d,CRN:ev('CRN'),geomNight:geo,CRU:ev('CRU')}); } return [out, EV.filter(e=>e.f==='CRN').length, EV.filter(e=>e.f==='CRU').length]; })()""")
    for x in r[0]: print(x)
    print('CRN',r[1],'CRU',r[2],errs[:3])
    await b.close()
asyncio.run(main())
