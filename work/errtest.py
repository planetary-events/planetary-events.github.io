import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        pg = await b.new_page(viewport={'width':1400,'height':1000})
        await pg.goto('http://localhost:8765/phenomenes_mutuels_jupiter_2026-2027.html?lang=fr'); await pg.wait_for_timeout(1200)
        r=await pg.evaluate("""()=>{ const out=[]; const seen=new Set(); for(const e of EV){ const k=e.k+(e.sh?1:0); if(seen.has(k)) continue; seen.add(k); try{ openDetail(e); drawDetail(); out.push(k+' ok'); }catch(x){ out.push(k+' ERR '+x.message+' '+x.stack.split('\\n')[1]); } } return out; }""")
        print(r); await b.close()
asyncio.run(main())
