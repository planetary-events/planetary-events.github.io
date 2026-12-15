import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for W,mob,t in [(1400,False,'2020-08-10T21:00Z'),(1400,False,'2034-06-10T23:00Z'),(390,True,'2020-08-10T21:00Z'),(1400,False,'2026-12-14T22:00Z')]:
      ctx=await b.new_context(viewport={'width':W,'height':950},is_mobile=mob,has_touch=mob); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.goto(f'file:///home/claude/mars/proto/index.html?planet=jupiter&lang=fr&t={t}'); await pg.wait_for_timeout(3500)
      r=await pg.evaluate("""[document.getElementById('jnH').textContent, document.getElementById('jnOut').textContent.slice(0,60), JN.rows.length, JN.rows.slice(0,8).map(q=>fTime(q.t1)+' '+title(q)).join(' | '), document.querySelector('.tonEv').textContent.slice(0,140), document.getElementById('jnKv').innerText.replace(/\\n/g,' ').slice(0,400)]""")
      print(W,t,r,errs[:2])
      if W==1400 and t.startswith('2020'): await (await pg.query_selector('#jnPanel')).screenshot(path='/home/claude/mars/apercu_jupiter_2020.png')
      for i in range(3): await pg.evaluate("document.getElementById('jnNext').click()")
      await pg.evaluate("document.getElementById('jnPlay').click()"); await pg.wait_for_timeout(1500); await pg.evaluate("document.getElementById('jnStop').click()")
      print('  after',errs[:2]); await ctx.close()
    await b.close()
asyncio.run(main())
