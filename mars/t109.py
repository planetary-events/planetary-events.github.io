import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for L,W,mob in [('fr',1400,False),('en',390,True)]:
      ctx=await b.new_context(viewport={'width':W,'height':950},is_mobile=mob,has_touch=mob,timezone_id='Europe/Brussels'); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
      await pg.goto(f'file:///home/claude/mars/pubsite/index.html?planet=mars&lang={L}&t=2027-03-10'); await pg.wait_for_timeout(3500)
      print(L,await pg.evaluate("document.getElementById('mnH').textContent"))
      await pg.evaluate("""(()=>{ const d={}; const lv=['calm','normal','active','high','calm','high','normal']; for(let i=0;i<7;i++){ const k=new Date(Date.now()+i*864e5).toISOString().slice(0,10); d[k]={l:lv[i],p:i>4,c:i===5}; } COMEA={t:Date.now(),days:d}; document.getElementById('bullDet').open=true; bullRender(); })()""")
      await pg.wait_for_timeout(500)
      await (await pg.query_selector('#mnPanel')).screenshot(path=f'/tmp/mn_{L}.png')
      await (await pg.query_selector('#campPanel')).screenshot(path=f'/tmp/camp_{L}.png')
      print(errs[:3]); await ctx.close()
    await b.close()
asyncio.run(main())
