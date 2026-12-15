import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    ctx=await b.new_context(viewport={'width':1400,'height':900},permissions=['clipboard-read','clipboard-write'])
    pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('file:///home/claude/mars/proto/index.html?lang=de&planet=jupiter&t=2026-12-10T04:49Z'); await pg.wait_for_timeout(3500)
    print('J', await pg.evaluate("[jnIso(JN.A), document.getElementById('jnTime').textContent, Math.round(scrollY), !!document.getElementById('jnOri')]"))
    await pg.click('#jnLink'); await pg.wait_for_timeout(300)
    print('copié', await pg.evaluate("navigator.clipboard.readText()"), await pg.evaluate("document.getElementById('jnLink').textContent"))
    pg2=await ctx.new_page(); await pg2.goto('file:///home/claude/mars/proto/index.html?planet=mars&t=2026-12-27T22:15Z'); await pg2.wait_for_timeout(3500)
    print('M', await pg2.evaluate("[document.getElementById('mnDate').value, document.getElementById('mnTime').textContent, Math.round(scrollY)]"))
    await pg2.click('#mnLink'); await pg2.wait_for_timeout(300); print('copié', await pg2.evaluate("navigator.clipboard.readText()"))
    # gros plan : nuit du 10 au 11, 01h19
    await pg.evaluate("""(()=>{ const T=Date.UTC(2026,11,11,0,20); openNight(nightStartOf(T)); const w=winOf(cur); sl.value=Math.round((T-w[0])/60000); drawDetail(); })()""")
    await pg.wait_for_timeout(600); await (await pg.query_selector('#cv3')).screenshot(path='close_now.png')
    print(errs); await b.close()
asyncio.run(main())
