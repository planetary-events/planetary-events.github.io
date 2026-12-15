import asyncio, sys
from playwright.async_api import async_playwright
H=int(sys.argv[1]) if len(sys.argv)>1 else 760
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        ctx = await b.new_context(viewport={'width':384,'height':H}, device_scale_factor=3, is_mobile=True, has_touch=True)
        pg = await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang=fr'); await pg.wait_for_timeout(1500)
        print('page', await pg.evaluate("[document.documentElement.scrollWidth, innerWidth, document.body.classList.contains('mobile')]"))
        for k in ['OC','EC','DT','TR','GTR','JE']:
            await pg.evaluate(f"openDetail(EV.find(e=>e.k==='{k}'&&e.t1>Date.now()))"); await pg.wait_for_timeout(500)
            r=await pg.evaluate("""()=>{ const d=document.getElementById('detail'); return [d.scrollWidth,d.clientWidth,Math.round(document.getElementById('cv4').getBoundingClientRect().bottom),d.clientHeight,JSON.stringify(MHc), Math.round(document.getElementById('playBtn').getBoundingClientRect().top)]; }""")
            print(k,r)
            await pg.screenshot(path=f'mob_{k}.png')
            await pg.evaluate("closeDetail()")
        print(errs); await b.close()
asyncio.run(main())
