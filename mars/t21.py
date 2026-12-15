import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for (w,h) in [(390,780),(360,700)]:
      pg=await b.new_page(viewport={'width':w,'height':h},device_scale_factor=2,is_mobile=True,has_touch=True); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=mars'); await pg.wait_for_timeout(3000)
      await pg.evaluate("const s=document.querySelector('#mnPanel .mnslider'); window.scrollTo(0, s.getBoundingClientRect().top+scrollY-0)"); await pg.wait_for_timeout(200)
      await pg.evaluate("window.scrollBy(0,20)"); await pg.wait_for_timeout(400)
      await pg.screenshot(path=f'm21_{w}.png')
      r=await pg.evaluate("(()=>{const q=id=>document.getElementById(id).getBoundingClientRect(); return {sl:Math.round(document.querySelector('#mnPanel .mnslider').getBoundingClientRect().top), alt:Math.round(q('mnAlt').bottom), info:Math.round(q('mnInfo').top), sw:document.documentElement.scrollWidth}})()")
      print(w,h,r,errs); await pg.close()
    await b.close()
asyncio.run(main())
