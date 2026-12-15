import asyncio,sys
sys.path.insert(0,'.')
from t62 import handle
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for pl,pid in [('jupiter','jnPanel'),('mars','mnPanel')]:
      ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.route('**/api.open-meteo.com/**',handle)
      await pg.add_init_script("try{localStorage.setItem('phemuSite',JSON.stringify({name:'Liège',lat:50.633,lon:5.58,tz:'Europe/Brussels',cc:'be',jmin:10,tmode:'site'}))}catch(e){}")
      await pg.goto(f'file:///home/claude/mars/proto/index.html?lang=fr&planet={pl}&t=2026-12-11T01:20Z'); await pg.wait_for_timeout(5000)
      await pg.evaluate(f"document.getElementById('{pid}').scrollIntoView({{block:'start'}})"); await pg.wait_for_timeout(400)
      await pg.screenshot(path=f'mob_{pl}.png')
      print(pl, await pg.evaluate("document.documentElement.scrollWidth"), errs[:2]); await ctx.close()
    await b.close()
asyncio.run(main())
async def fit():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for pl,pid,last in [('jupiter','jnPanel','jnAlt'),('mars','mnPanel','mnAlt')]:
      for H in (844,740):
        ctx=await b.new_context(viewport={'width':390,'height':H},is_mobile=True,has_touch=True); pg=await ctx.new_page()
        await pg.route('**/api.open-meteo.com/**',handle)
        await pg.goto(f'file:///home/claude/mars/proto/index.html?lang=fr&planet={pl}&t=2026-12-11T01:20Z'); await pg.wait_for_timeout(4500)
        r=await pg.evaluate(f"(()=>{{ const s=document.querySelector('#{pid} .jnslider, #{pid} .mnslider').getBoundingClientRect(), a=document.getElementById('{last}').getBoundingClientRect(); return Math.round(a.bottom-s.top); }})()")
        print('ajuste',pl,H,r); await ctx.close()
    await b.close()
asyncio.run(fit())
