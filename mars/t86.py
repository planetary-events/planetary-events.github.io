import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for W,H,mob in [(1920,1080,False),(1280,800,False),(1100,800,False),(390,850,True)]:
      ctx=await b.new_context(viewport={'width':W,'height':H},is_mobile=mob,has_touch=mob); pg=await ctx.new_page()
      await pg.goto('file:///home/claude/mars/proto/index.html?planet=jupiter&t=2026-12-20T22:00Z'); await pg.wait_for_timeout(3000)
      out=[]
      for k in range(10):
        r=await pg.evaluate("""(async()=>{ const c=document.getElementById('jnCv'), s=[]; document.getElementById('jnNext').click();
          s.push(c.clientHeight); for(const d of [16,50,150,400]){ await new Promise(r=>setTimeout(r,d)); s.push(c.clientHeight); } return document.getElementById('jnDate').value.slice(5)+':'+s.join('/'); })()""")
        out.append(r)
      print(W,mob,' '.join(out)); await ctx.close()
    await b.close()
asyncio.run(main())
