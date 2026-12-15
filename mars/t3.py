import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(viewport={'width':1300,'height':900})
    await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=mars'); await pg.wait_for_timeout(3500)
    print(await pg.evaluate("""(()=>{const r=[];document.querySelectorAll('*').forEach(el=>{ if(el.children.length===0||1){ const t=el.textContent; if(/apparaît au limbe est/.test(t) && ![...el.children].some(c=>/apparaît au limbe est/.test(c.textContent))) r.push(el.id+'|'+el.className+'|'+el.parentElement.id+'|'+getComputedStyle(el).display+'|'+t.slice(0,200)); }}); return r;})()"""))
    await b.close()
asyncio.run(main())
