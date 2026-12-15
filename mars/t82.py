import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for tag,t in [('2020','2020-11-17T21:00Z'),('2022','2022-12-09T00:30Z'),('2035','2035-12-31T22:00Z')]:
      pg=await b.new_page(viewport={'width':1400,'height':1000}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.goto(f'file:///home/claude/mars/proto/index.html?planet=mars&t={t}'); await pg.wait_for_timeout(3500)
      info=await pg.evaluate("[document.getElementById('mnH').textContent, document.getElementById('mnOut').textContent.slice(0,40), document.getElementById('mnDate').value, document.getElementById('mnDate').min, document.getElementById('mnDate').max, document.getElementById('mnNext').disabled, document.querySelector('.tonT').textContent, (document.querySelector('.tonEv')||{}).textContent]")
      print(tag,info,errs[:3])
      el=await pg.query_selector('#mnPanel'); await el.screenshot(path=f'/tmp/mn_{tag}.png')
      await pg.close()
    pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('file:///home/claude/mars/proto/index.html?planet=jupiter&t=2020-11-17T21:00Z'); await pg.wait_for_timeout(3500)
    print('jup',await pg.evaluate("[document.getElementById('jnH').textContent, document.getElementById('jnDate').value, document.getElementById('jnDate').min, document.getElementById('jnDate').max, document.getElementById('jnPrev').disabled, (document.getElementById('jnLimMsg')||{}).textContent]"),errs[:3])
    await b.close()
asyncio.run(main())
