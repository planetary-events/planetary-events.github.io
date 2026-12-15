import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(viewport={'width':1300,'height':900}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=mars'); await pg.wait_for_timeout(3500)
    await pg.click('#mnMag'); await pg.wait_for_timeout(800)
    el=await pg.query_selector('#mnPanel'); await el.screenshot(path='m9_desk.png')
    await pg.evaluate("openDetail(shown.find(e=>e.f==='CRN'))"); await pg.wait_for_timeout(1200); await pg.screenshot(path='m9_det.png')
    print('desk',errs, await pg.evaluate("[MMAG, document.getElementById('realBtn').textContent]"))
    pg2=await b.new_page(viewport={'width':360,'height':800},device_scale_factor=2,is_mobile=True,has_touch=True); pg2.on('pageerror',lambda e:errs.append(str(e)))
    await pg2.goto('file:///home/claude/mars/proto/index.html?lang=de&planet=mars'); await pg2.wait_for_timeout(3000)
    await pg2.evaluate("openDetail(shown[0])"); await pg2.wait_for_timeout(1500); await pg2.screenshot(path='m9_mob_det.png')
    print('mob',errs,await pg2.evaluate("document.documentElement.scrollWidth"))
    await b.close()
asyncio.run(main())
