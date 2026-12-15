import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)+' | '+(e.stack or '')[:300])); pg.on('console',lambda m: errs.append('C:'+m.text[:200]) if m.type=='error' else None)
    await pg.goto('file:///home/claude/mars/proto/index.html?planet=mars'); await pg.wait_for_timeout(5000)
    print(errs[:5]); await b.close()
asyncio.run(main())
