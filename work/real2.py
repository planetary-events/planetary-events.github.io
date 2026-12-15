import asyncio, sys
from playwright.async_api import async_playwright
JS_OVF="""(sel)=>{ const W=document.documentElement.clientWidth, out=[]; document.querySelectorAll(sel).forEach(el=>{ const r=el.getBoundingClientRect(); if(r.width&&r.right>W+0.5&&!el.closest('#chartWrap')){ out.push((el.id?'#'+el.id:el.tagName+'.'+(el.className||'').toString().split(' ')[0])+' '+Math.round(r.left)+'→'+Math.round(r.right)); } }); return out.slice(0,12); }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        for W,H in [(384,718),(360,680),(340,640)]:
            ctx = await b.new_context(viewport={'width':W,'height':H}, device_scale_factor=3, is_mobile=True, has_touch=True)
            pg = await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang=fr'); await pg.wait_for_timeout(1200)
            print(W,'page', await pg.evaluate(JS_OVF,'body > *:not(#detail) *'))
            for what in ["openDetail(EV.find(e=>e.k==='OC'&&e.t1>Date.now()))","openDetail(EV.find(e=>e.k==='OC'&&e.t1>Date.now()),'seq')","openNight(nightStartOf(Date.now()))","openDetail(EV.find(e=>e.k==='GTR'&&e.t1>Date.now()),'evt')"]:
                await pg.evaluate(what); await pg.wait_for_timeout(500)
                r=await pg.evaluate("(()=>{const v=document.getElementById('cv4').getBoundingClientRect(); return [Math.round(v.bottom), document.getElementById('detail').clientHeight, document.getElementById('detail').scrollHeight]})()")
                print('  ',what[:30],'ovf',await pg.evaluate(JS_OVF,'#detail *'),'cv4.bottom/clientH',r)
                await pg.evaluate("closeDetail()")
            await ctx.close()
        await b.close()
asyncio.run(main())
