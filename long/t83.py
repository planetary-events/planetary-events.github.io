import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(); await pg.goto('file:///home/claude/mars/proto/index.html?planet=jupiter'); await pg.wait_for_timeout(2500)
    await pg.add_script_tag(content=open('e5.js').read())
    for ts in ['Date.UTC(2026,11,12,22)','Date.UTC(2020,10,17,21)']:
      r=await pg.evaluate(f"[e5Sat({ts}).map(a=>a.map(v=>+v.toFixed(4))), e5Sat({ts},1).map(a=>a.map(v=>+v.toFixed(4))), moonsLow({ts}).map(o=>[+o.x.toFixed(4),+o.y.toFixed(4),+o.z.toFixed(4)])]")
      for x in r: print(x)
    await b.close()
asyncio.run(main())
