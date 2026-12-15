import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
        pg = await b.new_page(viewport={'width':1300,'height':1000}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang=fr'); await pg.wait_for_timeout(1500)
        print(await pg.evaluate("""(()=>{ const A=nightStartOf(Date.UTC(2026,11,10,20)); return D.je.filter(r=>{const [p,q]=jeInt(r); return q>A&&p<A+DAY;}).map(r=>{const [p,q]=jeInt(r); return [NAMES[r[0]], r[1]?fTime(r[1]):'-', r[2]?fTime(r[2]):'-', fTime(p)+'→'+fTime(q)];}); })()"""))
        await pg.evaluate("openNight(nightStartOf(Date.UTC(2026,11,10,20)))"); await pg.wait_for_timeout(500)
        for hh,mm in [(0,30),(1,30),(2,30),(5,11)]:
            await pg.evaluate(f"sl.value=(Date.UTC(2026,11,11,{hh},{mm})-WIDE[0])/60000; drawDetail()")
            o=await pg.evaluate("(()=>{const o=moonsLow(sliderTime())[0]; return [fTime(sliderTime()), o.x.toFixed(2), o.z>0&&o.x*o.x+(o.y*FLAT)**2<1?'caché':'visible', WJE.some(r=>r[0]===1&&jeInt(r)[0]<=sliderTime()&&sliderTime()<=jeInt(r)[1])?'OMBRE':'éclairé']})()")
            print(o)
        el=await pg.query_selector('#cv1'); await el.screenshot(path='io.png')
        print(errs); await b.close()
asyncio.run(main())
