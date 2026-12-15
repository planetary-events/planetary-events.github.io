import asyncio
from playwright.async_api import async_playwright
INJ="""(()=>{ const t0=Math.floor(Date.now()/3600000)*3600000-12*3600000, h=[]; for(let i=0;i<8*24;i++){ const c=(i*37)%100; h.push([t0+i*3600000,c,c*0.5,c*0.3,c*0.8,10+(i%30)]); }
 WXM[WXMOD]={k:wxKey(),ft:Date.now(),h}; renderWx(); return 1; })()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for pl,P in [('jupiter','jn'),('mars','mn')]:
      for W,mob,L in [(1500,False,'fr'),(390,True,'fr'),(1500,False,'en'),(390,True,'ja')]:
        ctx=await b.new_context(viewport={'width':W,'height':900},is_mobile=mob,has_touch=mob); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.route('**/api.open-meteo.com/**',lambda r:r.abort())
        await pg.goto(f'file:///home/claude/mars/proto/index.html?lang={L}&planet={pl}'); await pg.wait_for_timeout(3000)
        await pg.evaluate(INJ); await pg.wait_for_timeout(300)
        q="[document.querySelector('.tonT').textContent, !!document.getElementById('tonCv'), !!document.querySelector('.tonNoWx'), document.querySelectorAll('.wxcard.wxSel').length, document.querySelector('.tonHead .small')?.textContent.slice(0,40)]"
        a=await pg.evaluate(q)
        await pg.evaluate(f"document.getElementById('{P}Next').click()"); await pg.wait_for_timeout(200); c=await pg.evaluate(q)
        await pg.evaluate("document.querySelectorAll('.wxcard')[4].click()"); await pg.wait_for_timeout(300)
        d=await pg.evaluate(q+".concat([document.getElementById('"+P+"H').textContent, location.search.slice(0,40)])")
        for i in range(10): await pg.evaluate(f"document.getElementById('{P}Next').click()")
        await pg.wait_for_timeout(200); e=await pg.evaluate(q)
        if W==1500 and L=='fr': await pg.screenshot(path=f'/tmp/t77_{pl}.png',clip={'x':0,'y':0,'width':1500,'height':700})
        await pg.evaluate(f"document.getElementById('{P}Now').click()"); await pg.wait_for_timeout(200); f=await pg.evaluate(q)
        print(pl,W,L,'\n start',a,'\n next',c,'\n card4',d,'\n +10',e,'\n now',f,errs[:2]); await ctx.close()
    await b.close()
asyncio.run(main())
