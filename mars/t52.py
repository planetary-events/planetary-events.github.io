import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(viewport={'width':1340,'height':800}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr'); await pg.wait_for_timeout(3000)
    r=await pg.evaluate("""(()=>{ const T=Date.UTC(2026,11,10,4,49,21); const e=EV.find(q=>q.k==='TR'&&q.sh&&q.s===1&&q.t1<=T&&T<=q.t2)||shown.find(q=>q.k==='TR'&&q.t1<=T&&T<=q.t2); if(!e) return 'no ev'; openDetail(e);
      const w=winOf(e); sl.value=Math.round((T-w[0])/60000); drawDetail(); return [title(e), sl.min, sl.max, sl.value]; })()""")
    print(r, errs); await pg.wait_for_timeout(800)
    el=await pg.query_selector('#cv1'); await el.screenshot(path='m52.png')
    await b.close()
asyncio.run(main())
