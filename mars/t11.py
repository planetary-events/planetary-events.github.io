import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(viewport={'width':1300,'height':900}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=mars'); await pg.wait_for_timeout(3500)
    print(await pg.evaluate("document.getElementById('mnMag').textContent")); await pg.click('#mnMag'); await pg.wait_for_timeout(300); print(await pg.evaluate("document.getElementById('mnMag').textContent"))
    await pg.evaluate("document.getElementById('mnDate').value='2026-12-20'; document.getElementById('mnDate').dispatchEvent(new Event('change'))"); await pg.wait_for_timeout(500)
    await pg.evaluate("mnSl=document.getElementById('mnSl'); mnSl.value=850; mnSl.dispatchEvent(new Event('input'))"); await pg.wait_for_timeout(500)
    el=await pg.query_selector('#mnInfo'); await el.screenshot(path='m11.png')
    pj=await b.new_page(viewport={'width':1300,'height':900}); await pj.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=jupiter'); await pj.wait_for_timeout(3000)
    await pj.evaluate("openDetail(shown[0])"); await pj.wait_for_timeout(800); print('jup',await pj.evaluate("document.getElementById('realBtn').textContent"), errs)
    await b.close()
asyncio.run(main())
