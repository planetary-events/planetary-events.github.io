import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for q in ['lang=fr&planet=mars','lang=en&planet=mars','lang=fr&planet=jupiter']:
      pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.goto('file:///home/claude/mars/proto/index.html?'+q); await pg.wait_for_timeout(2500)
      r=await pg.evaluate("""(()=>{ const out=[]; for(const e of [shown[0], shown.find(x=>x.f==='CRN'), shown.find(x=>x.k==='OC'), shown.find(x=>x.k==='GTR'&&!x.f), shown.find(x=>x.f==='BA')].filter(Boolean)) out.push(fileBase(e,e.t1)); openDetail(shown[0]); return [out, planetSlug()+'_2026-2027_'+siteSlug()+'.csv', document.getElementById('tlabel').innerText]; })()""")
      print(q,r,errs); await pg.close()
    await b.close()
asyncio.run(main())
