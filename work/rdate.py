import asyncio, base64
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang=fr'); await pg.wait_for_timeout(1500)
    await pg.evaluate("openDetail(EV.find(e=>e.k==='OC'&&e.t1>Date.now()))"); await pg.wait_for_timeout(800)
    u=await pg.evaluate("(()=>{const L=recLayout('close'); const {sc,W,H}=recSize(L,760,true); const c=document.createElement('canvas'); c.width=W; c.height=H; recCompose(c.getContext('2d'),L,sc,W,H); return c.toDataURL();})()")
    open('rdate.png','wb').write(base64.b64decode(u.split(',')[1])); print(errs); await b.close()
asyncio.run(main())
