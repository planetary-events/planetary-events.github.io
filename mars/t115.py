import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(viewport={'width':1400,'height':1000}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    await pg.goto('file:///home/claude/mars/pubsite/index.html?planet=jupiter&lang=fr'); await pg.wait_for_timeout(3000)
    for rng in ['evt','night','seq']:
      for k in ['DT','TR']:
        await pg.evaluate(f"(()=>{{ const e=EV.find(q=>q.k==='{k}'&&(q.k!=='TR'||q.sh)&&q.t1>Date.now()); openDetail(e,'{rng}'); document.getElementById('playBtn')&&document.getElementById('playBtn').click(); }})()")
        await pg.wait_for_timeout(1200); await pg.evaluate("stopPlay(); closeDetail&&closeDetail()")
    await pg.goto('file:///home/claude/mars/pubsite/index.html?planet=jupiter&lang=fr&t=2030-05-01T21:00Z'); await pg.wait_for_timeout(2500)
    await pg.evaluate("document.getElementById('jnPlay').click()"); await pg.wait_for_timeout(2500)
    print('errs',errs[:4]); await b.close()
asyncio.run(main())
