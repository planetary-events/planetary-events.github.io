import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for W,H,mob in [(1920,910,False),(390,844,True)]:
      ctx=await b.new_context(viewport={'width':W,'height':H},is_mobile=mob,has_touch=mob)
      pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.add_init_script("try{localStorage.setItem('phemuSite',JSON.stringify({name:'Liège',lat:50.633,lon:5.58,tz:'Europe/Brussels',cc:'be',jmin:10,tmode:'site'}))}catch(e){}")
      await pg.goto('file:///home/claude/mars/proto/index.html?lang=de&planet=jupiter'); await pg.wait_for_timeout(3500)
      await pg.evaluate("""(()=>{ const ts=Date.UTC(2026,11,10,4,49); jnSet(nightStartOf(ts)); document.getElementById('jnSl').value=Math.round((ts-JN.w[0])/(JN.w[1]-JN.w[0])*1000); document.getElementById('jnOri').click(); })()""")
      await pg.wait_for_timeout(500)
      el=await pg.query_selector('#jnPanel'); await el.screenshot(path=f'jn_flat_{W}.png')
      r1=await pg.evaluate("(()=>{ document.getElementById('jnNext').click(); return [document.getElementById('jnDate').value, document.getElementById('jnTitle').textContent, document.documentElement.scrollWidth]; })()")
      # clic sur une ligne d'événement
      await pg.evaluate("document.getElementById('jnPrev').click()")
      box=await (await pg.query_selector('#jnEv')).bounding_box()
      await (pg.touchscreen.tap(box['x']+box['width']*0.6, box['y']+10+22*5+11) if mob else pg.mouse.click(box['x']+box['width']*0.6, box['y']+10+22*5+11))
      await pg.wait_for_timeout(600)
      r2=await pg.evaluate("[document.getElementById('detail').style.display, document.getElementById('dTitle').textContent]")
      print(W,r1,r2,errs[:3])
      await ctx.close()
    await b.close()
asyncio.run(main())
