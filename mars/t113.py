import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(viewport={'width':1400,'height':1000}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    await pg.goto('file:///home/claude/mars/proto/index.html?planet=jupiter&lang=fr'); await pg.wait_for_timeout(3000)
    for idx,name in [(811,'io'),(385,'callisto')]:
      await pg.evaluate(f"(()=>{{ const e=EV[{idx}]; openDetail(e,'evt'); }})()"); await pg.wait_for_timeout(500)
      for frac,tag in [(0.5,'centre'),(0.03,'bord'),(-0.02,'entree')]:
        for ph in [True,False]:
          await pg.evaluate(f"""(()=>{{ const e=EV[{idx}]; const ts=e.t1+(e.t2-e.t1)*{frac}; stopPlay(); drawGlobePlain(e,ts); }})()""")
          await pg.wait_for_timeout(150)
          r=await pg.evaluate(f"""(()=>{{ const e=EV[{idx}], ts=e.t1+(e.t2-e.t1)*{frac}; const cv=cv1, R=Math.min(cv.clientWidth/2/2.6, cv.clientHeight/2/1.45), [px,py]=trPos(e,ts); const b=cv.getBoundingClientRect(); return [b.left+cv.clientWidth/2+px*R, b.top+cv.clientHeight/2-py*R, R]; }})()""")
          X,Y,R=r; s=max(40,R*0.35)
          await pg.screenshot(path=f'/tmp/sh_{name}_{tag}_{"new" if ph else "old"}.png',clip={'x':X-s,'y':Y-s,'width':2*s,'height':2*s})
      await pg.evaluate("closeDetail&&closeDetail()")
    print(errs[:3]); await b.close()
asyncio.run(main())
