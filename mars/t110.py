import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for L,W,mob in [('fr',1400,False),('ja',390,True)]:
      ctx=await b.new_context(viewport={'width':W,'height':950},is_mobile=mob,has_touch=mob,timezone_id='Europe/Brussels'); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
      await pg.goto(f'file:///home/claude/mars/pubsite/index.html?planet=mars&lang={L}'); await pg.wait_for_timeout(3500)
      await pg.evaluate("""(()=>{ const d={}; const lv=['calm','normal','active','high','calm','high','normal']; for(let i=0;i<7;i++){ const k=cmNightKey(tonightStart()+i*DAY); d[k]={l:lv[i],p:i>4,c:i===5}; } COMEA={t:Date.now(),days:d}; mnAlertUpd(); })()""")
      out=[]
      for step in range(4):
        out.append(await pg.evaluate("document.getElementById('mnH').textContent+' | '+document.getElementById('mnAlert').innerText.replace(/\\n/g,' / ')"))
        if step==0 and W==1400: await (await pg.query_selector('#mnPanel')).screenshot(path='/tmp/fav0.png')
        await pg.evaluate("document.getElementById('mnNext').click()"); await pg.wait_for_timeout(200)
      await pg.goto(f'file:///home/claude/mars/pubsite/index.html?planet=mars&lang={L}&t=2027-03-10'); await pg.wait_for_timeout(3000)
      out.append(await pg.evaluate("document.getElementById('mnH').textContent+' | '+document.getElementById('mnAlert').innerText.replace(/\\n/g,' / ')"))
      for o in out: print(L,o)
      print(errs[:3]); await ctx.close()
    await b.close()
asyncio.run(main())
