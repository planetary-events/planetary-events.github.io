import asyncio
from playwright.async_api import async_playwright
JS="""(()=>{ const D=12.5*RD*RD, out=[]; const G=MCGf();
 for(let d=Date.UTC(2026,9,1);d<Date.UTC(2027,6,1);d+=7*86400000){ let best=0, bestOld=0; for(let q=d;q<d+86400000;q+=1800000){ const g=mGeo(q), e=mvec(g.De,g.CM), s=mvec(g.Ds,g.SSL); let a=0,n=0; for(const [p,w] of G.P){ const mu=mdot(p,e); if(mu>0&&mdot(p,s)<0){ a+=w*mu*D; n+=w; } } best=Math.max(best,a/Math.PI); bestOld=Math.max(bestOld,n/G.W); }
  const g=mGeo(d); out.push([new Date(d).toISOString().slice(0,10), +(best*100).toFixed(3), +(bestOld*100).toFixed(1), +g.q.toFixed(2), +g.D.toFixed(1)]); }
 return out; })()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(); await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=mars'); await pg.wait_for_timeout(2500)
    for r in await pg.evaluate(JS): print(r)
    await b.close()
asyncio.run(main())
