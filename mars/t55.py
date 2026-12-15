import asyncio,sys
from playwright.async_api import async_playwright
W,H=int(sys.argv[1]),int(sys.argv[2]); lang=sys.argv[3]; T=sys.argv[4] if len(sys.argv)>4 else ''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    ctx=await b.new_context(viewport={'width':W,'height':H})
    pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    await pg.add_init_script("try{localStorage.setItem('phemuSite',JSON.stringify({name:'Liège',lat:50.633,lon:5.58,tz:'Europe/Brussels',cc:'be',jmin:10,tmode:'site'}))}catch(e){}")
    await pg.goto(f'file:///home/claude/mars/proto/index.html?lang={lang}&planet=jupiter'); await pg.wait_for_timeout(3500)
    if T:
      await pg.evaluate("""(T)=>{ const ts=Date.parse(T); jnSet(nightStartOf(ts)); const sl=document.getElementById('jnSl'); sl.value=Math.round((ts-JN.w[0])/(JN.w[1]-JN.w[0])*1000); jnDraw(); }""",T)
      await pg.wait_for_timeout(800)
    el=await pg.query_selector('#jnPanel'); await el.screenshot(path=f'jn_{W}_{lang}.png')
    print(await pg.evaluate("(()=>{const r=document.getElementById('jnPanel').getBoundingClientRect(); return [Math.round(r.top),Math.round(r.bottom),document.documentElement.scrollWidth, document.getElementById('jnTime').textContent, MISSING?[...MISSING].slice(0,8):null];})()"), errs[:5])
    await b.close()
asyncio.run(main())
