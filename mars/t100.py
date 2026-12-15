import asyncio,sys
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for pl,P in [('mars','mn'),('jupiter','jn')]:
      pg=await b.new_page(viewport={'width':1920,'height':912}); await pg.goto(f'file:///home/claude/mars/pubsite/index.html?planet={pl}&lang=fr'); await pg.wait_for_timeout(3500)
      r=await pg.evaluate(f"""(()=>{{ const P=document.getElementById('{P}Panel'); const o=[P.offsetHeight]; for(const e of P.children){{ if(e.offsetHeight) o.push((e.id||e.className||e.tagName).slice(0,12)+':'+e.offsetHeight); }}
        const g=P.querySelector('.{P}grid'); if(g) for(const e of g.children) o.push('  g/'+(e.id||e.className||e.tagName).slice(0,12)+':'+e.offsetHeight); return o.join(' | '); }})()""")
      print(pl,r); await pg.close()
    await b.close()
asyncio.run(main())
