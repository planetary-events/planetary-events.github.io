import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.add_init_script("localStorage.setItem('phemuGRS2',JSON.stringify({L0:79,t0:1764547200000,drift:1.33,show:false}))")
    await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html'); await pg.wait_for_timeout(2500)
    r=await pg.evaluate("""()=>{const L3=(f,ts)=>nrm(f(ts)+d23(ts)); const g=ts=>grsL(ts), a=ts=>spotLon('BA',ts);
      const D=s=>Date.parse(s); let out={sep2:[L3(g,D('2026-09-02')),L3(a,D('2026-09-02'))],dec1:[L3(g,D('2026-12-01T00:00Z')),L3(a,D('2026-12-01T00:00Z'))],show:GRS.show,v:GRS.v};
      let best=null; for(let ts=D('2027-01-01');ts<D('2027-08-01');ts+=3600e3){const d=Math.abs(wrap180(g(ts)-a(ts))); if(!best||d<best[0]) best=[d,new Date(ts).toISOString(),L3(g,ts)];} out.conj=best; out.foot=document.querySelector('footer')?.innerText.slice(0,200); return out;}""")
    print(r, errs); await b.close()
asyncio.run(main())
