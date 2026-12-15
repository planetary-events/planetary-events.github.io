import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    ctx=await b.new_context(timezone_id='Europe/Brussels'); pg=await ctx.new_page()
    for t in ['2026-12-20','2026-12-20T00:00Z','2026-12-20T20:00Z']:
      await pg.goto(f'file:///home/claude/mars/pubsite/index.html?planet=mars&lang=fr&t={t}'); await pg.wait_for_timeout(2500)
      print(t, await pg.evaluate("document.getElementById('mnH').textContent"))
    await b.close()
asyncio.run(main())
