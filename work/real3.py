import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        for W,H in [(360,680),(340,640)]:
            ctx = await b.new_context(viewport={'width':W,'height':H}, device_scale_factor=3, is_mobile=True, has_touch=True)
            pg = await ctx.new_page()
            await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang=fr'); await pg.wait_for_timeout(1200)
            await pg.evaluate("openDetail(EV.find(e=>e.k==='OC'&&e.t1>Date.now()))"); await pg.wait_for_timeout(500)
            print(W, await pg.evaluate("""(()=>{ const q=s=>{const r=document.querySelector(s).getBoundingClientRect(); return Math.round(r.top)+'-'+Math.round(r.bottom)}; return {dbtns:q('.dbtns'),title:q('#dTitle'),sub:q('#dSub'),slider:q('.slider'),grid:q('#detail .dgrid'),cv1:q('#cv1'),cv2:q('#cv2'),cv3:q('#cv3'),cv4:q('#cv4'),MH:JSON.stringify(MHc),FIX:MOBFIX}; })()"""))
            await pg.screenshot(path=f'r3_{W}.png'); await ctx.close()
        await b.close()
asyncio.run(main())
