import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for L in ['fr','de','ja']:
      pg=await b.new_page(viewport={'width':1300,'height':900}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.goto(f'file:///home/claude/mars/proto/index.html?lang={L}&planet=mars'); await pg.wait_for_timeout(3000)
      w=[]
      for i in range(2):
        w.append(await pg.evaluate("[document.getElementById('mnMag').innerText, document.getElementById('mnMag').getBoundingClientRect().width]")); await pg.click('#mnMag'); await pg.wait_for_timeout(200)
      await pg.evaluate("openDetail(shown[0])"); await pg.wait_for_timeout(600)
      for i in range(2):
        w.append(await pg.evaluate("[document.getElementById('realBtn').innerText, document.getElementById('realBtn').getBoundingClientRect().width]")); await pg.click('#realBtn'); await pg.wait_for_timeout(300)
      pj=await b.new_page(viewport={'width':1300,'height':900}); pj.on('pageerror',lambda e:errs.append(str(e))); await pj.goto(f'file:///home/claude/mars/proto/index.html?lang={L}&planet=jupiter'); await pj.wait_for_timeout(2500)
      await pj.evaluate("openDetail(shown[0])"); await pj.wait_for_timeout(600)
      for i in range(2):
        w.append(await pj.evaluate("[document.getElementById('realBtn').innerText, document.getElementById('realBtn').getBoundingClientRect().width]")); await pj.click('#realBtn'); await pj.wait_for_timeout(300)
      print(L,w,errs); await pg.close(); await pj.close()
    await b.close()
asyncio.run(main())
