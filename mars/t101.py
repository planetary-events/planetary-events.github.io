import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for W,H in [(1920,912),(1920,1000),(1366,657)]:
      for pl,P in [('mars','mn'),('jupiter','jn')]:
        pg=await b.new_page(viewport={'width':W,'height':H}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(f'file:///home/claude/mars/proto/index.html?planet={pl}&lang=fr'); await pg.wait_for_timeout(3500)
        out=[]
        for k in range(4):
          r=await pg.evaluate(f"""(()=>{{ const P=document.getElementById('{P}Panel'); return [P.offsetHeight, document.getElementById('{P}Cv').clientHeight, (document.getElementById('jnEv')||{{}}).offsetHeight]; }})()""")
          out.append(r); await pg.evaluate(f"document.getElementById('{P}Next').click()"); await pg.wait_for_timeout(400)
        if W==1920 and H==912:
          await pg.evaluate(f"document.getElementById('{P}Panel').scrollIntoView()"); await pg.wait_for_timeout(300); await pg.screenshot(path=f'/tmp/fit_{pl}.png')
        print(W,H,pl,out,errs[:2]); await pg.close()
    await b.close()
asyncio.run(main())
