import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        pg = await b.new_page(viewport={'width':1300,'height':1000}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang=fr'); await pg.wait_for_timeout(1500)
        for c in ['TR','JE','GTR']: await pg.click(f'#fType .chip[data-v={c}]')
        await pg.select_option('#fVis','all'); await pg.wait_for_timeout(300)
        r=await pg.evaluate("(()=>{const ids=shown.map(e=>e.id); const d=ids.filter((x,i)=>ids.indexOf(x)!==i); const keys=shown.map(e=>e.k+e.t1+(e.s||'')+(e.sh?1:0)); const d2=keys.filter((x,i)=>keys.indexOf(x)!==i); return [shown.length, d.length, d2.length, EV.length, new Set(EV.map(e=>e.id)).size];})()")
        print(r)
        await pg.select_option('#zoom','w7'); await pg.wait_for_timeout(300)
        r=await pg.evaluate("(()=>{const ids=shown.map(e=>e.id); return [shown.length, ids.length-new Set(ids).size, document.querySelectorAll('#tbody tr').length];})()")
        print('focus',r, errs)
        await b.close()
asyncio.run(main())
