import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for name,kw in [('desk',dict(viewport={'width':1300,'height':900})),('mob',dict(viewport={'width':384,'height':800},device_scale_factor=2,is_mobile=True,has_touch=True))]:
      pg=await b.new_page(**kw); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=mars'); await pg.wait_for_timeout(3500)
      await pg.locator('#mnPanel').screenshot(path=f'mn_{name}.png')
      order=await pg.evaluate("[...document.querySelectorAll('.wrap > .panel')].map(e=>e.id||'-').slice(0,5)")
      print(name,order,errs[:3])
      await pg.close()
    pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=jupiter'); await pg.wait_for_timeout(2500)
    print('jupiter mnPanel visible:',await pg.evaluate("getComputedStyle(document.getElementById('mnPanel')).display"),errs[:3])
    await b.close()
asyncio.run(main())
