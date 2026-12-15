import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for name,kw in [('desk',dict(viewport={'width':1300,'height':900})),('mob',dict(viewport={'width':384,'height':800},device_scale_factor=2,is_mobile=True,has_touch=True))]:
      pg=await b.new_page(**kw); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
      await pg.goto('file:///home/claude/mars/proposition/mars.html'); await pg.wait_for_timeout(3000)
      await pg.screenshot(path=f'm_{name}.png',full_page=True)
      print(name, errs[:5], await pg.evaluate("document.body.scrollHeight"))
      if name=='desk':
        await pg.evaluate("$('gDate').value='2027-02-19'; $('gDate').onchange();"); await pg.wait_for_timeout(500)
        await pg.locator('#globe').screenshot(path='m_globe_opp.png')
        await pg.evaluate("$('gDate').value='2027-01-05'; $('gDate').onchange();"); await pg.wait_for_timeout(500)
        await pg.locator('#globe').screenshot(path='m_globe_jan.png')
        print(await pg.evaluate("$('gInfo').innerText.slice(0,400)"))
      await pg.close()
    await b.close()
asyncio.run(main())
