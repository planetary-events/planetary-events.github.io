import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    ctx=await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=jupiter'); await pg.wait_for_timeout(3500)
    await pg.evaluate("(()=>{ const ts=Date.UTC(2026,11,10,4,49); jnSet(nightStartOf(ts)); jnDraw(); document.getElementById('jnEv').scrollIntoView({block:'end'}); })()")
    await pg.wait_for_timeout(400)
    box=await (await pg.query_selector('#jnEv')).bounding_box(); print(box, await pg.evaluate("JSON.stringify(JN.geo)"))
    await pg.touchscreen.tap(box['x']+box['width']*0.7, box['y']+10+22*5+11); await pg.wait_for_timeout(600)
    print(await pg.evaluate("[document.getElementById('detail').style.display, document.getElementById('dTitle').textContent]"), errs)
    await b.close()
asyncio.run(main())
