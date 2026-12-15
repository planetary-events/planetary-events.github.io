import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(viewport={'width':1300,'height':900}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=mars'); await pg.wait_for_timeout(3500)
    await pg.evaluate("document.getElementById('mnDate').value='2027-01-10'; document.getElementById('mnDate').dispatchEvent(new Event('change'))"); await pg.wait_for_timeout(600)
    await pg.evaluate("mnSl=document.getElementById('mnSl'); mnSl.value=300; mnSl.dispatchEvent(new Event('input'))"); await pg.wait_for_timeout(400)
    el=await pg.query_selector('#mnCv'); await el.screenshot(path='m17a.png')
    await pg.click('#mnMag'); await pg.wait_for_timeout(500); await el.screenshot(path='m17b.png')
    await pg.reload(); await pg.wait_for_timeout(3000); print('après rechargement MMAG=',await pg.evaluate("MMAG"),errs)
    await b.close()
asyncio.run(main())
