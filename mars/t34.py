import asyncio
from playwright.async_api import async_playwright
INIT="""window.__wl=[]; Object.defineProperty(navigator,'wakeLock',{value:{request:async(t)=>{ window.__wl.push('req@'+(new Error().stack.split('\n')[2]||'').trim().slice(0,80)); const l=new EventTarget(); l.release=async()=>{ window.__wl.push('rel'); l.dispatchEvent(new Event('release')); }; return l; }}});"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for pl in ['mars','jupiter']:
      pg=await b.new_page(viewport={'width':390,'height':800},is_mobile=True,has_touch=True); await pg.add_init_script(INIT); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.goto(f'file:///home/claude/mars/proto/index.html?lang=fr&planet={pl}'); await pg.wait_for_timeout(2500)
      log=[('panel',await pg.evaluate("document.getElementById('mnPanel').style.display+' '+getComputedStyle(document.getElementById('mnPlay')).display"))]
      if pl=='mars':
        await pg.evaluate("document.getElementById('mnPlay').click()"); await pg.wait_for_timeout(400); log.append(('mn play',await pg.evaluate("[...window.__wl].join(',')+' lock='+!!WAKE.lock")))
        await pg.evaluate("document.getElementById('mnPlay').click()"); await pg.wait_for_timeout(400); log.append(('mn pause',await pg.evaluate("[...window.__wl].join(',')+' lock='+!!WAKE.lock")))
      await pg.evaluate("openDetail(shown[0])"); await pg.wait_for_timeout(600)
      await pg.evaluate("document.getElementById('playBtn').click()"); await pg.wait_for_timeout(500); log.append(('anim play',await pg.evaluate("[...window.__wl].join(',')+' lock='+!!WAKE.lock")))
      await pg.evaluate("closeDetail()"); await pg.wait_for_timeout(400); log.append(('fermeture',await pg.evaluate("[...window.__wl].join(',')+' lock='+!!WAKE.lock")))
      print(pl,log,errs); await pg.close()
    await b.close()
asyncio.run(main())
