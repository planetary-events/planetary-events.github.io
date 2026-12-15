import asyncio
from playwright.async_api import async_playwright
BODY=open('/tmp/comea_mock.json').read()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for W,H,mob in [(1920,910,False),(1366,657,False),(390,844,True)]:
      ctx=await b.new_context(viewport={'width':W,'height':H},is_mobile=mob,has_touch=mob); pg=await ctx.new_page()
      await pg.route('**/comea', lambda r: r.fulfill(status=200, content_type='application/json', body=BODY))
      await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=mars'); await pg.wait_for_timeout(3500)
      if mob: await pg.evaluate("document.getElementById('bullDet').open=true"); await pg.wait_for_timeout(300)
      print(W, await pg.evaluate("(()=>{ const li=document.querySelector('#bullBox li[data-k]').getBoundingClientRect(), cal=document.querySelector('#bullBox .bullCal').getBoundingClientRect(), cv=document.getElementById('bullCv').getBoundingClientRect(); return {case:[Math.round(li.width),Math.round(li.height)], cal:[Math.round(cal.width),Math.round(cal.height)], spirale:[Math.round(cv.width),Math.round(cv.height)]}; })()"))
      await ctx.close()
    await b.close()
asyncio.run(main())
