import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html?lang=fr'); await pg.wait_for_timeout(1500)
    r=await pg.evaluate("""(()=>{let worst=0,wi=null,n=0; const T0=Date.parse('2026-07-01'),T1=Date.parse('2027-09-01');
      for(const o of TRL){ if(o.sh||o.t1<T0||o.t1>T1) continue; n++;
        for(const tt of [o.t1,o.t2]){ let prev=null; for(let k=-20;k<=20;k++){ const ts=tt+k*15000; const P=satXY(o.s,ts); if(prev){ const st=Math.hypot(P[0]-prev[0],P[1]-prev[1]); if(st>worst){worst=st;wi=[o.s,new Date(tt).toISOString()];} } prev=P; } } }
      // pas normal par 15 s (référence : Io loin du bord)
      const a=moonsLow(T0)[0], b2=moonsLow(T0+15000)[0];
      return {n,worst,wi,ref:Math.hypot(a.x-b2.x,a.y-b2.y)}; })()""")
    print(r, errs)
    r=await pg.evaluate("""(()=>{const o=TRL.find(o=>!o.sh&&o.s===2&&Math.abs(o.t1-Date.parse('2026-12-11T21:54Z'))<3600e3); return [-2,-0.5,0.5,2].map(d=>{const ts=o.t1+d*60000; return [d,...satXY(2,ts).map(v=>v.toFixed(4))];});})()""")
    print(r); await b.close()
asyncio.run(main())
