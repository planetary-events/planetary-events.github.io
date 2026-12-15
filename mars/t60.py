import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page()
    await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=jupiter'); await pg.wait_for_timeout(3000)
    print(await pg.evaluate("""(()=>{ const T=Date.UTC(2026,11,11,0,8); const e=EV.find(q=>q.k==='JE'&&Math.abs(q.t1-T)<3600000); 
      return JSON.stringify({e:e&&{s:e.s,tD:e.tD&&new Date(e.tD).toISOString(),tR:e.tR}, WJEn:(typeof WJE!=='undefined')?WJE.length:null, wje:(WJE||[]).slice(0,3), De:D.je.filter(r=>Math.abs((r[1]??r[2])-T)<3600000), ml:[0,10,20,40,60].map(m=>{const o=moonsLow(T+m*60000)[0]; return [m,+o.x.toFixed(3),+o.y.toFixed(3),+o.z.toFixed(2)];})}); })()"""))
    await b.close()
asyncio.run(main())
