import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(); await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=mars'); await pg.wait_for_timeout(3500)
    for d in ['2026-12-09','2027-02-19','2027-05-15']:
      await pg.evaluate(f"(()=>{{const i=document.getElementById('mnDate'); i.value='{d}'; i.onchange({{target:i}});}})()"); await pg.wait_for_timeout(300)
      print(d, await pg.evaluate("document.getElementById('mnTitle').textContent"), await pg.evaluate("(()=>{ const s=document.getElementById('mnSl'); s.value=1000; s.oninput(); const r=document.getElementById('mnTime').textContent; return r; })()"))
    await b.close()
asyncio.run(main())
