import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg2=await b.new_page(viewport={'width':360,'height':800},device_scale_factor=2,is_mobile=True,has_touch=True)
    await pg2.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=mars'); await pg2.wait_for_timeout(3000)
    await pg2.evaluate("openDetail(shown[0])"); await pg2.wait_for_timeout(1500)
    print(await pg2.evaluate("(()=>{const r=document.getElementById('realBtn'); const b=r.getBoundingClientRect(); return [r.offsetParent!==null,b.top,b.left,b.width, document.getElementById('stelBtn').getBoundingClientRect().top]})()"))
    await pg2.evaluate("document.getElementById('realBtn').scrollIntoView()"); await pg2.wait_for_timeout(300); await pg2.screenshot(path='m10.png')
    await b.close()
asyncio.run(main())
