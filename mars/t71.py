import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page()
    await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=jupiter'); await pg.wait_for_timeout(3500)
    print(await pg.evaluate("""(()=>{ const a=Date.UTC(2026,11,11,17), b=Date.UTC(2026,11,12,7);
      return TRL.filter(o=>o.t2>a&&o.t1<b).sort((p,q)=>p.t1-q.t1).map(o=>(o.sh?'ombre ':'')+NAMES[o.s]+' '+fTime(o.t1)+' → '+fTime(o.t2)+' (Jupiter '+Math.round(jupAltAz(o.t1).alt)+'° → '+Math.round(jupAltAz(o.t2).alt)+'°)').join('\\n')+'\\nfenêtre '+JSON.stringify(obsWin({tm:Date.UTC(2026,11,12,0)}).map(fTime)); })()"""))
    await b.close()
asyncio.run(main())
