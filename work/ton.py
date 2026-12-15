import asyncio, sys
from playwright.async_api import async_playwright
FAKE="""(()=>{ const h=[]; const t0=Math.floor(Date.now()/3600000)*3600000-6*3600000; for(let k=0;k<200;k++){ const ts=t0+k*3600000, p=k%24; const ch=Math.max(0,Math.min(100,60-4*p+20*Math.sin(k/3))), cm=Math.max(0,Math.min(100,30+40*Math.sin(k/5))), cl=Math.max(0,Math.min(100,p<14?80-8*p:10)); h.push([ts,Math.max(ch,cm,cl),cl,cm,ch,12+k%30]); }
  WXM[WXMOD]={k:wxKey(),h,ft:Date.now()}; renderWx(); })()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for name,kw in [('desk',dict(viewport={'width':1300,'height':900})),('mob',dict(viewport={'width':384,'height':800},device_scale_factor=2,is_mobile=True,has_touch=True))]:
      for lang in ['fr','ja']:
        pg=await b.new_page(**kw); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(f'file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang={lang}'); await pg.wait_for_timeout(1800)
        await pg.evaluate(FAKE); await pg.wait_for_timeout(300)
        mob=await pg.evaluate("document.body.classList.contains('mobile')")
        await pg.screenshot(path=f'ton_{name}_{lang}.png',full_page=False)
        ch=await pg.evaluate("Math.round(document.getElementById('chart').getBoundingClientRect().top+scrollY)")
        ov=await pg.evaluate("document.documentElement.scrollWidth-innerWidth")
        print(name,lang,'mobile',mob,'chart top',ch,'overflow',ov,errs)
        await pg.close()
    await b.close()
asyncio.run(main())
