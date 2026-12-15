import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(viewport={'width':1443,'height':900}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    for t,n in [('2026-12-17T04:49Z','dec'),('2027-01-10T23:00Z','opp'),('2027-04-20T21:00Z','apr')]:
      await pg.goto(f'file:///home/claude/mars/proto/index.html?planet=jupiter&lang=fr&t={t}'); await pg.wait_for_timeout(3000)
      print(n, await pg.evaluate("(()=>{const v=jupSunVec(JN.ts||Date.parse(new URLSearchParams(location.search).get('t'))); return v.map(q=>+q.toFixed(3)); })()"))
      await (await pg.query_selector('#jnCv')).screenshot(path=f'/tmp/ph_{n}.png')
    print(errs[:3]); await b.close()
asyncio.run(main())
