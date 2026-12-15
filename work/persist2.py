import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        ctx=await b.new_context(viewport={'width':1300,'height':900}); pg=await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        u='file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html'
        st="[document.getElementById('zoom').value, FOCUS&&FOCUS.nd, FOCUS&&!!FOCUS.today, document.getElementById('dFrom').value, document.getElementById('dTo').value, document.getElementById('rangeInfo').textContent]"
        await pg.goto(u); await pg.wait_for_timeout(1000)
        await pg.select_option('#zoom','w7'); await pg.wait_for_timeout(300); await pg.reload(); await pg.wait_for_timeout(1200); print('7 nuits', await pg.evaluate(st))
        await pg.click('#todayBtn'); await pg.wait_for_timeout(300); await pg.reload(); await pg.wait_for_timeout(1200); print('aujourd', await pg.evaluate(st))
        await pg.select_option('#zoom','w30'); await pg.wait_for_timeout(300); await pg.reload(); await pg.wait_for_timeout(1200); print('30 nuits', await pg.evaluate(st))
        await pg.fill('#dFrom','2027-01-10'); await pg.fill('#dTo','2027-01-14'); await pg.click('#rangeBtn'); await pg.wait_for_timeout(300); await pg.reload(); await pg.wait_for_timeout(1200); print('dates', await pg.evaluate(st))
        await pg.click('#seasonBtn'); await pg.wait_for_timeout(300); await pg.select_option('#zoom','8'); await pg.wait_for_timeout(300); await pg.reload(); await pg.wait_for_timeout(1200); print('saison x8', await pg.evaluate(st))
        print(errs); await b.close()
asyncio.run(main())
