import asyncio
from playwright.async_api import async_playwright
INJ=open('t77.py').read().split('INJ="""')[1].split('"""')[0]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for pl in ['jupiter','mars']:
      ctx=await b.new_context(viewport={'width':390,'height':850},is_mobile=True,has_touch=True); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.route('**/api.open-meteo.com/**',lambda r:r.abort())
      await pg.goto(f'file:///home/claude/mars/pubsite/index.html?planet={pl}&lang=fr'); await pg.wait_for_timeout(3000)
      r1=await pg.evaluate("(()=>{const t=document.getElementById('tonPanel'); return [!!t, t&&getComputedStyle(t).display, t&&t.offsetHeight, t&&t.innerText.slice(0,120), !!document.getElementById('tonCv')]})()")
      await pg.evaluate(INJ); await pg.wait_for_timeout(500)
      r2=await pg.evaluate("(()=>{const t=document.getElementById('tonPanel'); const c=document.getElementById('tonCv'); return [getComputedStyle(t).display, t.offsetHeight, !!c, c&&c.clientWidth, c&&c.clientHeight, t.innerText.slice(0,160)]})()")
      print(pl,r1,'\n  ',r2,errs[:2]); await (await pg.query_selector('#tonPanel')).screenshot(path=f'/tmp/ton_{pl}.png') if r2[1] else None; await ctx.close()
    await b.close()
asyncio.run(main())
