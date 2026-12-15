import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(); await pg.goto('file:///home/claude/mars/pubsite/index.html?planet=jupiter'); await pg.wait_for_timeout(3000)
    print(await pg.evaluate("(()=>{ const t0=performance.now(); for(let k=0;k<20;k++){ GEN.A=null; jnGen(Date.UTC(2028,0,1,11)+k*DAY); } return (performance.now()-t0)/20; })()"),'ms/nuit')
    await b.close()
asyncio.run(main())
