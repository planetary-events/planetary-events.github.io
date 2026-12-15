import asyncio, json
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(); await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang=fr'); await pg.wait_for_timeout(1500)
    r=await pg.evaluate("""(()=>{const out=[]; for(const o of TRL){ if(o.sh) continue;
       for(const [tt,sg] of [[o.t1,-1],[o.t2,1]]){ const m=moonsLow(tt)[o.s-1], m2=moonsLow(tt+60000)[o.s-1]; const P=trPos(o,tt);
         const vx=(m2.x-m.x); out.push({s:o.s,t:tt,c:sg,dtmin:(P[0]-m.x)/vx, dy:P[1]-m.y, y:o.y, yml:m.y}); } }
       return out;})()""")
    json.dump(r,open('acc.json','w')); await b.close()
asyncio.run(main())
