import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(viewport={'width':1500,'height':950}); await pg.goto('file:///home/claude/mars/proto/index.html?planet=jupiter&t=2026-12-20T22:00Z'); await pg.wait_for_timeout(3000)
    for k in range(12):
      r=await pg.evaluate("""(async()=>{ const c=document.getElementById('jnCv'); const s=[]; document.getElementById('jnNext').click();
        s.push(c.clientWidth+'x'+c.clientHeight); await new Promise(r=>requestAnimationFrame(()=>r())); s.push(c.clientWidth+'x'+c.clientHeight);
        await new Promise(r=>setTimeout(r,300)); s.push(c.clientWidth+'x'+c.clientHeight); 
        const R=document.getElementById('jnRight'); s.push('R'+R.clientHeight, 'kv'+document.getElementById('jnKv').clientHeight, 'ev'+document.getElementById('jnEv').clientHeight); return document.getElementById('jnDate').value+' '+s.join(' '); })()""")
      print(r)
    await b.close()
asyncio.run(main())
