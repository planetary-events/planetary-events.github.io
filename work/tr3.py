import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(); await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang=fr'); await pg.wait_for_timeout(1500)
    r=await pg.evaluate("""(()=>{const out=[]; const f=v=>v.toFixed(4);
      for(const o of TRL.filter(o=>!o.sh&&(o.s===4||o.s===2)&&Math.abs(o.t1-Date.parse('2026-12-11T20:00Z'))<4*3600e3)){
        for(const dt of [-2,-0.5,0.5,2]){ for(const tt of [o.t1,o.t2]){ const ts=tt+dt*60000, M=moonsLow(ts)[o.s-1], P=trPos(o,ts);
          out.push([o.s, tt===o.t1?'in':'out', dt, 'ML',f(M.x),f(M.y),'TR',f(P[0]),f(P[1])]); } } }
      return out;})()""")
    for x in sorted(r,key=lambda x:(x[0],x[1],x[2])): print(x)
    await b.close()
asyncio.run(main())
