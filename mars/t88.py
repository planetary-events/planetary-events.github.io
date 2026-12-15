import asyncio,json
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('file:///home/claude/mars/proto/index.html?planet=jupiter'); await pg.wait_for_timeout(3000)
    r=await pg.evaluate("""(()=>{ const ps=pevSeason; pevSeason=()=>false; const dT=[],dS=[],dJ=[]; let miss=0,n=0;
      const base=TRL.filter(o=>!o.gen), bje=D.je.filter(r=>!GEN.je.includes(r));
      for(let k=0;k<60;k++){ const A=nightStartOf(Date.UTC(2026,9,1,20))+k*5*DAY; GEN.A=null; jnGen(A);
        for(const g of GEN.tr){ const m=base.find(o=>o.s===g.s&&o.sh===g.sh&&Math.abs(o.tm-g.tm)<3*3600000); n++; if(!m){miss++; continue;} (g.sh?dS:dT).push((g.t1-m.t1)/60000,(g.t2-m.t2)/60000); }
        for(const g of GEN.je){ const m=bje.find(r=>r[0]===g[0]&&Math.abs((r[1]??r[2])-(g[1]??g[2]))<3*3600000); if(m){ if(g[1]!=null&&m[1]!=null) dJ.push((g[1]-m[1])/60000); if(g[2]!=null&&m[2]!=null) dJ.push((g[2]-m[2])/60000);} } }
      pevSeason=ps; const st=a=>{ const s=[...a].sort((x,y)=>x-y), ab=a.map(Math.abs).sort((x,y)=>x-y); return [a.length, +s[s.length>>1].toFixed(2), +ab[Math.floor(ab.length*0.9)].toFixed(2), +ab[ab.length-1].toFixed(2)]; };
      return {transits:st(dT), ombres:st(dS), eclipses:st(dJ), miss, n}; })()""")
    print(r, errs[:3]); await b.close()
asyncio.run(main())
