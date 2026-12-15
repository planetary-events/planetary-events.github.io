import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(viewport={'width':1300,'height':900})
    await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=mars'); await pg.wait_for_timeout(3500)
    print(await pg.evaluate("""(()=>{const r=[];document.querySelectorAll('*').forEach(el=>{ const t=el.textContent; if(/bord est/.test(t) && ![...el.children].some(c=>/bord est/.test(c.textContent))) r.push(el.id+'|'+el.className+'|'+el.parentElement.id+'|'+el.parentElement.parentElement.id+'|'+getComputedStyle(el.parentElement).display+'|'+t.slice(0,200)); }); return r;})()"""))
    await b.close()
asyncio.run(main())
