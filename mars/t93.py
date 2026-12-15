import asyncio
from playwright.async_api import async_playwright
INJ=open('t77.py').read().split('INJ="""')[1].split('"""')[0]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for pl,P in [('jupiter','jn'),('mars','mn')]:
     for W,H in [(1920,1080),(1366,768),(1280,720)]:
      pg=await b.new_page(viewport={'width':W,'height':H}); await pg.route('**/api.open-meteo.com/**',lambda r:r.abort())
      await pg.goto(f'file:///home/claude/mars/proto/index.html?planet={pl}'); await pg.wait_for_timeout(3000); await pg.evaluate(INJ); await pg.wait_for_timeout(300)
      out=[]
      for k in range(9):
        r=await pg.evaluate("""(async()=>{ const c=document.getElementById('%sCv'), s=[]; document.getElementById('%sNext').click();
          s.push(c.clientHeight); for(const d of [16,60,300]){ await new Promise(r=>setTimeout(r,d)); s.push(c.clientHeight); } return document.getElementById('%sDate').value.slice(5)+':'+s.join('/'); })()"""%(P,P,P))
        out.append(r)
      print(pl,W,H,' '.join(out)); await pg.close()
    await b.close()
asyncio.run(main())
