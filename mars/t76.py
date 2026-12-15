import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for pl,P,H,N,S,D in [('jupiter','jn','jnH','jnNext','jnSl','jnDate'),('mars','mn','mnH','mnNext','mnSl','mnDate')]:
      for W,mob,L in [(1500,False,'fr'),(390,True,'fr'),(1500,False,'en'),(390,True,'en'),(390,True,'ja')]:
        ctx=await b.new_context(viewport={'width':W,'height':900},is_mobile=mob,has_touch=mob); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(f'file:///home/claude/mars/proto/index.html?lang={L}&planet={pl}'); await pg.wait_for_timeout(3200)
        a=await pg.evaluate(f"[document.getElementById('{H}').textContent, getComputedStyle(document.getElementById('{P}Now')).display, location.search]")
        await pg.evaluate(f"document.getElementById('{N}').click(); document.getElementById('{N}').click();"); await pg.wait_for_timeout(300)
        c=await pg.evaluate(f"[document.getElementById('{H}').textContent, document.getElementById('{P}Now').textContent, location.search]")
        await pg.reload(); await pg.wait_for_timeout(3200)
        r=await pg.evaluate(f"[document.getElementById('{D}').value, document.getElementById('{H}').textContent]")
        await pg.evaluate(f"document.getElementById('{P}Now').click()"); await pg.wait_for_timeout(300)
        n=await pg.evaluate(f"[document.getElementById('{H}').textContent, location.search, getComputedStyle(document.getElementById('{P}Now')).display]")
        print(pl,W,L,a,c,r,n,errs[:2]); await ctx.close()
    await b.close()
asyncio.run(main())
