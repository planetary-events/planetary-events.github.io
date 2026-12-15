import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(viewport={'width':1300,'height':900}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=mars'); await pg.wait_for_timeout(3500)
    print(await pg.evaluate("[EV.filter(e=>e.f==='CRN').length, EV.filter(e=>e.f==='CRU').length, MMAG]"))
    if await pg.evaluate("MMAG"): await pg.click('#mnMag')
    await pg.evaluate("document.getElementById('mnDate').value='2027-01-10'; document.getElementById('mnDate').dispatchEvent(new Event('change'))"); await pg.wait_for_timeout(600)
    for v,n in [(300,'a'),(900,'b')]:
      await pg.evaluate(f"mnSl=document.getElementById('mnSl'); mnSl.value={v}; mnSl.dispatchEvent(new Event('input'))"); await pg.wait_for_timeout(400)
      el=await pg.query_selector('#mnCv'); await el.screenshot(path=f'm14{n}.png')
    print(errs)
    await b.close()
asyncio.run(main())
