import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        pg = await b.new_page()
        await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang=fr'); await pg.wait_for_timeout(1500)
        for d in [9,11,16]:
            r=await pg.evaluate(f"""(()=>{{ const a=Date.UTC(2026,11,{d},11), b=a+86400000; return EV.filter(e=>e.t2>a&&e.t1<b&&e.k!=='GTR').sort((x,y)=>x.t1-y.t1).map(e=>fTime(e.t1)+'–'+fTime(e.t2)+' '+e.k+' '+title(e)+' ['+e.v.t+']').join('\\n'); }})()""")
            print('== nuit du',d); print(r)
        await b.close()
asyncio.run(main())
