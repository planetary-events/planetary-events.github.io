import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        ctx=await b.new_context(viewport={'width':1300,'height':1000}); pg=await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        u='file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang=fr'
        await pg.goto(u); await pg.wait_for_timeout(1500)
        for c in ['TR','JE','GTR']: await pg.click(f'#fType .chip[data-v={c}]')
        await pg.select_option('#fVis','all')
        chk="(()=>{const rows=[...document.querySelectorAll('tbody tr')].map(r=>r.innerText.replace(/\\s+/g,' ')); return [rows.length, rows.length-new Set(rows).size, shown.length, shown.length-new Set(shown.map(e=>e.id)).size];})()"
        for step in ['today','w7','w30','custom','season']:
            if step=='today': await pg.click('#todayBtn')
            elif step=='custom':
                await pg.fill('#dFrom','2026-12-30'); await pg.fill('#dTo','2027-01-01'); await pg.click('#rangeBtn')
            elif step=='season': await pg.click('#seasonBtn')
            else: await pg.select_option('#zoom',step)
            await pg.wait_for_timeout(400); a=await pg.evaluate(chk)
            await pg.reload(); await pg.wait_for_timeout(1500); b2=await pg.evaluate(chk)
            print(step,a,'après rechargement',b2)
        # changer de site et GTR
        await pg.fill('#siteQ','Namur'); await pg.wait_for_timeout(400); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(600); print('site',await pg.evaluate(chk))
        print(errs); await b.close()
asyncio.run(main())
