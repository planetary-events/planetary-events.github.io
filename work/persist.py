import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        ctx=await b.new_context(viewport={'width':1300,'height':900}); pg=await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        u='http://localhost:8765/phenomenes_mutuels_jupiter_2026-2027.html'
        await pg.goto(u); await pg.wait_for_timeout(1200)
        print('langue auto', await pg.evaluate("LANG"))
        await pg.click('#fType .chip[data-v=JE]'); await pg.click('#fSat .chip[data-v="4"]'); await pg.select_option('#fVis','all'); await pg.select_option('#fDf','15')
        await pg.fill('#siteQ','Namur'); await pg.wait_for_timeout(400); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(500)
        await pg.select_option('#langSel','nl'); await pg.wait_for_timeout(1500)
        r=await pg.evaluate("[LANG,[...F.types],[...F.sats],F.vis,F.df,SITE.name,document.getElementById('count').textContent,document.querySelector('#fType .chip[data-v=JE]').classList.contains('on')]")
        print('après rechargement', r)
        pg.on('dialog', lambda d: asyncio.ensure_future(d.accept()))
        await pg.click('#resetAll'); await pg.wait_for_timeout(1500)
        print('après reset', await pg.evaluate("[LANG,[...F.types],SITE.name,F.vis]"))
        print(errs); await b.close()
asyncio.run(main())
