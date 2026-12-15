import asyncio
from playwright.async_api import async_playwright
MOCK="""window.__wl=[]; Object.defineProperty(navigator,'wakeLock',{configurable:true,value:{request:async(t)=>{ window.__wl.push('req'); const l=new EventTarget(); l.release=async()=>{ window.__wl.push('rel'); l.dispatchEvent(new Event('release')); }; return l; }}}); 'ok'"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(viewport={'width':390,'height':800})
    await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=mars'); await pg.wait_for_timeout(2500)
    print(await pg.evaluate(MOCK))
    for step in ['play','pause','play','pause']:
      await pg.evaluate("document.getElementById('mnPlay').click()"); await pg.wait_for_timeout(300)
      print(step, await pg.evaluate("window.__wl.join(',')+' lock='+!!WAKE.lock"))
    await b.close()
asyncio.run(main())
