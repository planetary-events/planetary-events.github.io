import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(viewport={'width':1400,'height':1000}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    await pg.goto('file:///home/claude/mars/proto/index.html?planet=jupiter&lang=fr'); await pg.wait_for_timeout(3000)
    r=await pg.evaluate("TRL.filter(o=>o.sh&&o.t1>Date.now()&&o.v&&o.v.night).slice(0,6).map(o=>[o.s,new Date(o.tm).toISOString().slice(0,16)])")
    print(r)
    for s,tm in [x for x in r if x[0] in (1,3,4)][:2]:
      await pg.goto(f'file:///home/claude/mars/proto/index.html?planet=jupiter&lang=fr&t={tm}Z'); await pg.wait_for_timeout(3000)
      await (await pg.query_selector('#jnCv')).screenshot(path=f'/tmp/jn_{s}.png')
    print(errs[:3]); await b.close()
asyncio.run(main())
