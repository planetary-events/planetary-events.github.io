import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    await pg.goto('file:///home/claude/mars/proto/index.html?planet=jupiter&lang=fr'); await pg.wait_for_timeout(3000)
    for d in ['2020-08-10','2028-06-13','2034-06-10','2026-12-20','2027-03-15','2021-09-05']:
      await pg.evaluate(f"jnSet(nightStartOf(Date.parse('{d}T21:00Z'))); jnDraw();"); await pg.wait_for_timeout(200)
      kinds=await pg.evaluate("(()=>{ const seen={}; return GEN.ev.concat(EV.filter(q=>q.t2>JN.A&&q.t1<JN.A+DAY)).filter(q=>{ const k=q.k+(q.f||'')+(q.sh?'sh':'')+(q.k==='JE'?(q.tD?'D':'')+(q.tR?'R':''):''); if(seen[k]) return false; seen[k]=1; return true; }).map(q=>q.gen?GEN.ev.indexOf(q):'E'+EV.indexOf(q)); })()")
      for k in kinds:
        ex=f"GEN.ev[{k}]" if isinstance(k,int) else f"EV[{k[1:]}]"
        r=await pg.evaluate(f"(()=>{{ const e={ex}; openDetail(e); const o=[e.k+(e.f||'')+(e.sh?'sh':''), e.gen?'calc':'imcce', document.getElementById('dSub').innerText.slice(0,150), (document.querySelector('#facts')||document.getElementById('dFacts')||{{innerText:''}}).innerText.replace(/\\n/g,' ').slice(0,160)]; closeDetail&&closeDetail(); return o; }})()")
        print(d,r)
    print('errs',errs[:5]); await b.close()
asyncio.run(main())
