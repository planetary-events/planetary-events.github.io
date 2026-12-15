import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for pl,P in [('jupiter','jn'),('mars','mn')]:
      pg=await b.new_page(viewport={'width':1920,'height':912}); await pg.goto(f'file:///home/claude/mars/pubsite/index.html?planet={pl}&lang=fr'); await pg.wait_for_timeout(3500)
      r=await pg.evaluate(f"""(()=>{{ const P=document.getElementById('{P}Panel'), c=document.getElementById('{P}Cv'), kids=[...P.children].map(e=>e.id||e.className||e.tagName).slice(0,12); return [P.offsetHeight, c.clientWidth, c.clientHeight, Math.round(c.getBoundingClientRect().top-P.getBoundingClientRect().top), getComputedStyle(P).paddingTop, kids.join(',')]; }})()""")
      print(pl,r); await pg.close()
    await b.close()
asyncio.run(main())
