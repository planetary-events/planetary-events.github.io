import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        for clock in ['2026-12-06T09:00:00+01:00','2026-12-06T15:00:00+01:00']:
            ctx=await b.new_context(viewport={'width':1300,'height':900}, timezone_id='Europe/Brussels'); pg=await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.clock.set_fixed_time(clock)
            await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang=fr'); await pg.wait_for_timeout(1500)
            await pg.click('#nextBtn'); await pg.wait_for_timeout(400)
            print(clock, await pg.evaluate("[new Date(FOCUS.a).toISOString(), new Date(FOCUS.b).toISOString(), document.getElementById('zoom').value, document.getElementById('rangeInfo').textContent]"))
            await pg.reload(); await pg.wait_for_timeout(1500); print(' rechargé', await pg.evaluate("[FOCUS&&new Date(FOCUS.a).toISOString(), FOCUS&&FOCUS.next]"))
            for k in ['OC','DT','GTR']:
                await pg.evaluate(f"openDetail(EV.find(e=>e.k==='{k}'&&e.t1>Date.UTC(2026,11,6)))"); await pg.wait_for_timeout(300)
                print(' ',k, await pg.evaluate("[document.getElementById('tlabel').textContent.slice(0,40), fTime(cur.t1)]"))
                await pg.evaluate("closeDetail()")
            print(' ',errs); await ctx.close()
        await b.close()
asyncio.run(main())
