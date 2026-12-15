import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(viewport={'width':1300,'height':900}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=mars'); await pg.wait_for_timeout(3000)
    # chercher un instant où Phobos est proche du disque, autour de l'opposition
    t=await pg.evaluate("""(()=>{ let t0=Date.UTC(2027,1,19,22); for(let k=0;k<400;k++){ const ts=t0+k*60000*5, m=mMoons(ts)[0], g=mGeo(ts); const r=Math.hypot(m.e,m.n)/(g.D/2); if(r<1.25&&r>1.05&&!m.far) return [ts,r,m]; } return null; })()""")
    print(t)
    await pg.evaluate(f"document.getElementById('mnDate').value='2027-02-19'; document.getElementById('mnDate').dispatchEvent(new Event('change'))"); await pg.wait_for_timeout(500)
    await pg.evaluate(f"mn=null; (()=>{{ const sl=document.getElementById('mnSl'); const ts={t[0] if t else 0}; }})()")
    el=await pg.query_selector('#mnCv'); await el.screenshot(path='m25a.png')
    if t:
      await pg.evaluate(f"(()=>{{ const e={{id:-1,k:'GTR',f:'SYR',t1:{t[0]}-3600000,t2:{t[0]}+3600000,tm:{t[0]},dur:120,src:'calc'}}; openDetail(e); }})()"); await pg.wait_for_timeout(800)
      await pg.evaluate("(()=>{ const T=cur.tm; let lo=+sl.min,hi=+sl.max; for(let k=0;k<50;k++){const m=(lo+hi)/2; sl.value=m; if(sliderTime()<T) lo=m; else hi=m;} sl.value=hi; drawDetail(); })()"); await pg.wait_for_timeout(500)
      el=await pg.query_selector('#cv1'); await el.screenshot(path='m25b.png')
    print(errs)
    await b.close()
asyncio.run(main())
