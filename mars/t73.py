import asyncio
from playwright.async_api import async_playwright
BODY=open('/tmp/comea_mock.json').read()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True); pg=await ctx.new_page()
    await pg.route('**/comea', lambda r: r.fulfill(status=200, content_type='application/json', body=BODY))
    await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=mars'); await pg.wait_for_timeout(4000)
    print(await pg.evaluate("(()=>{ const d=document.getElementById('bullDet'), c=document.getElementById('campPanel'); const r=d.getBoundingClientRect(); return {open:d.open, campOpen:c&&c.tagName, top:Math.round(r.top+scrollY), docH:document.documentElement.scrollHeight, order:[...document.querySelectorAll('.wrap>.panel,.wrap>details')].filter(p=>p.offsetParent).map(p=>p.id)}; })()"))
    await pg.evaluate("document.getElementById('campPanel').scrollIntoView()"); await pg.wait_for_timeout(300)
    await pg.screenshot(path='camp_mob.png')
    await b.close()
asyncio.run(main())
