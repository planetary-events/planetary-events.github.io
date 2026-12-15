import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(); await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang=fr'); await pg.wait_for_timeout(1500)
    r=await pg.evaluate("""(()=>{const e=EV[803], out=[e.fstep/60000, e.frames.length, isGlobe(e)]; for(const dt of [-6,-3,-1,0,1,3,6]){const ts=e.t1+dt*60000; const S=interpScene(e,ts)[3]; out.push([dt,S.x.toFixed(4),S.y.toFixed(4)]);} 
     const e2=EV[315]; out.push('315 frames?', !!e2.frames, WIDE); return out;})()""")
    print(r); await b.close()
asyncio.run(main())
