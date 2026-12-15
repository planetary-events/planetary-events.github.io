import asyncio, json, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        for lang in ['fr','en','nl','de','es','it','pt','ja','zh']:
            pg = await b.new_page(viewport={'width':1400,'height':1000}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto(f'file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang={lang}'); await pg.wait_for_timeout(1500)
            for c in ['TR','GTR','JE']: await pg.click(f'#fType .chip[data-v={c}]')
            await pg.select_option('#fVis','all'); await pg.wait_for_timeout(300)
            await pg.evaluate("""async ()=>{ const seen=new Set(); for(const e of EV){ const k=e.k+(e.sh?1:0)+(e.hidp?'h':'')+(e.tD&&e.tR?'b':e.tD?'d':'r')+(e.src||''); if(seen.has(k)) continue; seen.add(k); openDetail(e); drawDetail(); for(const r of ['h1','seq','obs','night']){ openDetail(e,r); drawDetail(); } openDetail(e,'evt'); await new Promise(r=>requestAnimationFrame(r)); } closeDetail(); }""")
            await pg.click('#todayBtn'); await pg.wait_for_timeout(500)
            await pg.screenshot(path=f'lang_{lang}.png')
            await pg.evaluate("openDetail(EV.find(e=>e.k==='OC'&&e.t1>Date.now()))"); await pg.wait_for_timeout(400)
            el=await pg.query_selector('#detail .box'); await el.screenshot(path=f'langd_{lang}.png'); await pg.evaluate("closeDetail()")
            async with pg.expect_download() as dl: await pg.click('#csvBtn')
            d=await dl.value; txt=open(await d.path(),encoding='utf-8-sig').read().splitlines()
            ms=await pg.evaluate("[...MISSING]")
            print(lang,'missing',ms,'errors',set(errs),'| csv',txt[1][:60],'|',txt[2][:140])
            await pg.close()
        await b.close()
asyncio.run(main())
