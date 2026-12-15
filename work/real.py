import asyncio, sys
from playwright.async_api import async_playwright
JS_OVF="""(()=>{ const W=document.documentElement.clientWidth, out=[]; document.querySelectorAll('body *').forEach(el=>{ const r=el.getBoundingClientRect(); if(r.width&&r.right>W+1&&getComputedStyle(el).position!=='fixed'){ out.push((el.id?'#'+el.id:el.tagName+'.'+(el.className||'').toString().split(' ')[0])+' '+Math.round(r.left)+'→'+Math.round(r.right)); } }); return [W, document.documentElement.scrollWidth, out.slice(0,25)]; })()"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        ctx = await b.new_context(viewport={'width':384,'height':718}, screen={'width':384,'height':854}, device_scale_factor=3.75, is_mobile=True, has_touch=True,
              user_agent='Mozilla/5.0 (Linux; Android 14; SM-S908B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36')
        pg = await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang=fr'); await pg.wait_for_timeout(1500)
        print('mobile class', await pg.evaluate("document.body.classList.contains('mobile')"), 'innerWidth', await pg.evaluate("innerWidth"))
        print('page', await pg.evaluate(JS_OVF))
        await pg.screenshot(path='r_page.png', full_page=False)
        el=await pg.query_selector('#todayBtn'); bb=await el.bounding_box(); print('todayBtn',bb)
        await pg.evaluate("document.getElementById('todayBtn').scrollIntoView({block:'center'})"); await pg.wait_for_timeout(300); await pg.screenshot(path='r_zoom.png')
        await pg.evaluate("openDetail(EV.find(e=>e.k==='OC'&&e.t1>Date.now()))"); await pg.wait_for_timeout(600)
        print('detail', await pg.evaluate(JS_OVF.replace("document.querySelectorAll('body *')","document.querySelectorAll('#detail *')")))
        print('scrollTop', await pg.evaluate("[document.getElementById('detail').scrollTop, document.querySelector('#detail .box').getBoundingClientRect().top, scrollY]"))
        await pg.screenshot(path='r_det.png')
        print(errs); await b.close()
asyncio.run(main())
