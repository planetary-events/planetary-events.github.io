import asyncio,sys
from playwright.async_api import async_playwright
W,H=int(sys.argv[1]),int(sys.argv[2]); planet=sys.argv[3]; lang=sys.argv[4] if len(sys.argv)>4 else 'fr'; first=len(sys.argv)>5
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    ctx=await b.new_context(viewport={'width':W,'height':H})
    pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    if not first: await pg.add_init_script("try{localStorage.setItem('phemuSite',JSON.stringify({name:'Liège',lat:50.633,lon:5.58,tz:'Europe/Brussels',cc:'be',jmin:10,tmode:'site'}))}catch(e){}")
    await pg.goto(f'file:///home/claude/mars/proto/index.html?lang={lang}&planet={planet}'); await pg.wait_for_timeout(3500)
    r=await pg.evaluate("""(()=>{ const q=id=>{const e=document.getElementById(id); if(!e) return null; const r=e.getBoundingClientRect(); return [Math.round(r.top),Math.round(r.bottom)];}; return {site:q('sitePanel'),ton:q('tonPanel'),mn:q('mnPanel'),flt:q('fltPanel'),cv:q('mnCv'),info:q('mnInfo'),sw:document.documentElement.scrollWidth}; })()""")
    print(W,H,planet,lang,r,errs[:2])
    await pg.screenshot(path=f's53_{planet}_{W}_{lang}{"_first" if first else ""}.png')
    await b.close()
asyncio.run(main())
