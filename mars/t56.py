import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page()
    await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=jupiter'); await pg.wait_for_timeout(3000)
    print(await pg.evaluate("(()=>{const ts=Date.UTC(2026,11,10,4,49); return [ephI(EPH.jra,ts,1),ephI(EPH.jdec,ts),jnPA(ts), gmst(ts)];})()"))
    await b.close()
asyncio.run(main())
