import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for W,H,mob in [(1920,910,False),(390,844,True)]:
      ctx=await b.new_context(viewport={'width':W,'height':H},is_mobile=mob,has_touch=mob); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.add_init_script("try{localStorage.setItem('phemuSite',JSON.stringify({name:'Liège',lat:50.633,lon:5.58,tz:'Europe/Brussels',cc:'be',jmin:10,tmode:'site'}))}catch(e){}")
      await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=mars'); await pg.wait_for_timeout(3500)
      await pg.evaluate("document.getElementById('mnNext').click()"); await pg.wait_for_timeout(200)
      d1=await pg.evaluate("document.getElementById('mnDate').value")
      await pg.evaluate("(()=>{ const i=document.getElementById('mnDate'); i.value='2026-12-27'; i.dispatchEvent(new Event('change')); })()"); await pg.wait_for_timeout(500)
      el=await pg.query_selector('#mnPanel'); await el.screenshot(path=f'mn27_{W}.png')
      print(W,d1,errs[:2]); await ctx.close()
    await b.close()
asyncio.run(main())
