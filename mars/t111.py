import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    ctx=await b.new_context(viewport={'width':1400,'height':950},timezone_id='Europe/Brussels'); pg=await ctx.new_page()
    await pg.goto('file:///home/claude/mars/pubsite/index.html?planet=mars&lang=fr'); await pg.wait_for_timeout(3500)
    await pg.evaluate("""(()=>{ const d={}; const lv=['calm','normal','active','high','calm','high','normal']; for(let i=0;i<7;i++){ const k=cmNightKey(tonightStart()+i*DAY); d[k]={l:lv[i],p:i>4,c:i===5}; } COMEA={t:Date.now(),days:d}; mnAlertUpd(); })()""")
    q="Math.round(document.getElementById('mnCv').getBoundingClientRect().top-document.getElementById('mnPanel').getBoundingClientRect().top)"
    o=[]
    for i in range(6): o.append(await pg.evaluate(q)); await pg.evaluate("document.getElementById('mnNext').click()"); await pg.wait_for_timeout(200)
    print(o); await (await pg.query_selector('#mnPanel')).screenshot(path='/tmp/fav0.png',clip=None)
    await b.close()
asyncio.run(main())
