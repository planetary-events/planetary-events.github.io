import asyncio
from playwright.async_api import async_playwright
INIT="""window.__snap=[]; new MutationObserver(()=>{ if(document.documentElement.classList.contains('hdrOk')&&!window.__done){ window.__done=1; const h=document.querySelector('header h1'), s=document.querySelector('header .sub'); window.__snap=[h&&h.textContent, s&&s.textContent.slice(0,60)]; } }).observe(document,{attributes:true,subtree:true,attributeFilter:['class']});"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for q in ['lang=fr&planet=mars','lang=fr&planet=jupiter','lang=en&planet=mars','lang=ja&planet=jupiter']:
      pg=await b.new_page(); await pg.add_init_script(INIT); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.goto('file:///home/claude/mars/proto/index.html?'+q); await pg.wait_for_timeout(2500)
      snap=await pg.evaluate("window.__snap"); fin=await pg.evaluate("[document.querySelector('header h1').textContent, document.querySelector('header .sub').textContent.slice(0,60)]")
      print(q, 'identique' if snap==fin else ('DIFF',snap,fin), errs); await pg.close()
    await b.close()
asyncio.run(main())
