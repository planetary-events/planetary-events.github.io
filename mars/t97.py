import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for LG in ['de','es','pt','nl','it','ja']:
     for pl,P in [('jupiter','jn'),('mars','mn')]:
      for W,mob in [(390,True),(360,True)]:
        ctx=await b.new_context(viewport={'width':W,'height':900},is_mobile=mob,has_touch=mob); pg=await ctx.new_page()
        await pg.goto(f'file:///home/claude/mars/pubsite/index.html?planet={pl}&lang={LG}'); await pg.wait_for_timeout(3000)
        q=f"[document.querySelector('#{P}Panel h2').offsetHeight, Math.round(document.getElementById('{P}Cv').getBoundingClientRect().top-document.getElementById('{P}Panel').getBoundingClientRect().top)]"
        a=await pg.evaluate(q); await pg.evaluate(f"document.getElementById('{P}Next').click()"); await pg.wait_for_timeout(300); c=await pg.evaluate(q)
        await pg.evaluate(f"document.getElementById('{P}Next').click()"); await pg.wait_for_timeout(300); d=await pg.evaluate(q)
        if W==390: await (await pg.query_selector(f'#{P}Panel h2')).screenshot(path=f'/tmp/h2_{pl}.png')
        print(LG,pl,W,a,c,d); await ctx.close()
    await b.close()
asyncio.run(main())
