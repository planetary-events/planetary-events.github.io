import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(); await pg.goto('file:///home/claude/mars/pubsite/index.html?planet=jupiter'); await pg.wait_for_timeout(3000)
    print(await pg.evaluate("[TRL.filter(o=>o.sh&&o.s===4).slice(0,4).map(o=>[EV.indexOf(o),new Date(o.t1).toISOString().slice(0,16),Math.round(o.dur),o.y.toFixed(2)]), TRL.filter(o=>o.sh&&o.s===1&&o.t1>Date.now()).slice(0,2).map(o=>[EV.indexOf(o),new Date(o.t1).toISOString().slice(0,16)]), typeof RKM, RKM, typeof RJ, RJ]"))
    await b.close()
asyncio.run(main())
