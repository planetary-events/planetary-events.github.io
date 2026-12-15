import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=3, is_mobile=True, has_touch=True)
        pg = await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:8765/phenomenes_mutuels_jupiter_2026-2027.html?lang=fr'); await pg.wait_for_timeout(1500)
        print('page', await pg.evaluate("[document.documentElement.scrollWidth, innerWidth]"))
        await pg.evaluate("window.scrollTo(0,1500)")
        for k in ['OC','EC','DT','TR','GTR','JE']:
            await pg.evaluate(f"openDetail(EV.find(e=>e.k==='{k}'&&e.t1>Date.now()))"); await pg.wait_for_timeout(400)
            r=await pg.evaluate("""()=>{ const d=document.getElementById('detail'); const W=d.clientWidth; const wide=[...d.querySelectorAll('*')].filter(el=>el.getBoundingClientRect().right>W+1).slice(0,6).map(el=>el.tagName+'#'+el.id+'.'+el.className+' '+Math.round(el.getBoundingClientRect().width)); return [d.scrollWidth,W,d.scrollTop,wide]; }""")
            print(k,r)
            if k=='OC': await pg.screenshot(path='mob_oc.png')
            await pg.evaluate("closeDetail()")
        print(errs); await b.close()
asyncio.run(main())
