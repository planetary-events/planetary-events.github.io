import asyncio
from playwright.async_api import async_playwright
BODY=open('/tmp/comea_mock.json').read()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for W,H,mob in [(390,844,True),(1920,910,False)]:
      ctx=await b.new_context(viewport={'width':W,'height':H},is_mobile=mob,has_touch=mob); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.route('**/comea', lambda r: r.fulfill(status=200, content_type='application/json', body=BODY))
      await pg.goto('file:///home/claude/mars/proto/index.html?lang=de&planet=mars&t=2026-12-12T00:30Z'); await pg.wait_for_timeout(4500)
      ok=await pg.evaluate("!!document.querySelector('#mnAlert .mnBullGo')")
      if ok: await pg.evaluate("document.querySelector('#mnAlert .mnBullGo').click()"); await pg.wait_for_timeout(900)
      print(W, ok, await pg.evaluate("[document.getElementById('bullDet').open, Math.round(document.getElementById('bullDet').getBoundingClientRect().top), getComputedStyle(document.getElementById('bullMini')).display, document.getElementById('bullMini').textContent.slice(0,20)]"), errs[:2])
      await ctx.close()
    await b.close()
asyncio.run(main())
