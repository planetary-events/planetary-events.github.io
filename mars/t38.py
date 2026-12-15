import asyncio
from playwright.async_api import async_playwright
INIT="""window.__wl=[]; Object.defineProperty(navigator,'wakeLock',{configurable:true,value:{request:async(t)=>{ window.__wl.push('req'); const l=new EventTarget(); l.release=async()=>{ window.__wl.push('rel'); l.dispatchEvent(new Event('release')); }; return l; }}});"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for pl in ['mars','jupiter']:
      pg=await b.new_page(viewport={'width':390,'height':800},is_mobile=True,has_touch=True); await pg.add_init_script(INIT); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.goto(f'file:///home/claude/mars/proto/index.html?lang=fr&planet={pl}'); await pg.wait_for_timeout(2500)
      await pg.mouse.click(200,300); await pg.wait_for_timeout(300)
      r=[('chargement+tap',await pg.evaluate("window.__wl.join(',')+' mobile='+document.body.classList.contains('mobile')"))]
      await pg.evaluate("openDetail(shown[0])"); await pg.wait_for_timeout(500)
      await pg.evaluate("document.getElementById('playBtn').click()"); await pg.wait_for_timeout(400); r.append(('lecture',await pg.evaluate("window.__wl.join(',')")))
      await pg.evaluate("document.getElementById('playBtn').click()"); await pg.wait_for_timeout(400); r.append(('pause',await pg.evaluate("window.__wl.join(',')")))
      if pl=='mars': r.append(('bouton',await pg.evaluate("document.getElementById('realBtn').innerText.replace(/\\n/g,' | ')")))
      print(pl,r,errs); await pg.close()
    await b.close()
asyncio.run(main())
