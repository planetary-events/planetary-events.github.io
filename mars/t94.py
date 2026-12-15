import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for W,mob in [(1400,False),(390,True)]:
      ctx=await b.new_context(viewport={'width':W,'height':900},is_mobile=mob,has_touch=mob); pg=await ctx.new_page()
      await pg.goto('file:///home/claude/mars/pubsite/index.html?planet=mars&lang=ja'); await pg.wait_for_timeout(3500)
      el=await pg.query_selector('#mnCv'); bb=await el.bounding_box()
      await el.scroll_into_view_if_needed(); await el.screenshot(path=f'/tmp/leg_{W}.png')
      await ctx.close()
    await b.close()
asyncio.run(main())
