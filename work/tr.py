import asyncio, base64, json
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang=fr'); await pg.wait_for_timeout(1500)
    r=await pg.evaluate("""EV.filter(e=>Math.abs(e.tm-Date.parse('2026-12-11T19:30Z'))<4*3600e3).map(e=>[EV.indexOf(e),e.k,e.s,e.a,e.b,new Date(e.tm).toISOString(),e.t1&&new Date(e.t1).toISOString(),e.t2&&new Date(e.t2).toISOString(), (typeof title==='function')?title(e):''])""")
    for x in r: print(x)
    print(errs); await b.close()
asyncio.run(main())
