import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(viewport={'width':1500,'height':950}); await pg.goto('file:///home/claude/mars/proto/index.html?planet=jupiter&t=2026-12-20T22:00Z'); await pg.wait_for_timeout(3000)
    await pg.evaluate("""window.LOG=[]; const _j=jupiter; jupiter=function(x,cx,cy,R){ if(x&&x.canvas) LOG.push([performance.now()|0,x.canvas.id,R.toFixed(1),new Date(DRAW_TS).toISOString().slice(5,16)]); return _j.apply(this,arguments); }; 1""")
    for k in range(10):
      r=await pg.evaluate("""(async()=>{ LOG=[]; const t0=performance.now(); document.getElementById('jnNext').click(); await new Promise(r=>setTimeout(r,800)); return document.getElementById('jnDate').value+' '+JSON.stringify(LOG.map(l=>[(l[0]-t0)|0,l[1],l[2],l[3]])); })()""")
      print(r)
    await b.close()
asyncio.run(main())
