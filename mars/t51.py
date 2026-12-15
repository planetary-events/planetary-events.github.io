import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(viewport={'width':1300,'height':900}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr'); await pg.wait_for_timeout(3000)
    print(await pg.evaluate("""(()=>{ const ts=Date.UTC(2026,11,10,4,49,0); const out=[]; const sh=TRL.filter(o=>o.sh&&o.s===1&&o.t1<=ts&&ts<=o.t2)[0]; trPos(sh,ts); out.push(["k",sh._k,sh._kk,"x(t1)",trPos(sh,sh.t1)[0],"x(t2)",trPos(sh,sh.t2)[0]]); const sh2=TRL.filter(o=>o.sh&&o.t1>Date.UTC(2027,3,1))[0]; out.push(["apres opp",sh2.s,trPos(sh2,sh2.t1)[0],trPos(sh2,(sh2.t1+sh2.t2)/2)[0],trPos(sh2,sh2.t2)[0],sh2._k]);
      for(const o of TRL){ if(o.t1<=ts&&ts<=o.t2){ const yF=o.y*FLAT, xl=Math.sqrt(1-yF*yF), u=(ts-o.t1)/(o.t2-o.t1); out.push([o.s,o.sh?'ombre':'sat', +trPos(o,ts)[0].toFixed(3), +(-xl+2*xl*u).toFixed(3), +o.y.toFixed(3), new Date(o.t1).toISOString().slice(11,16), new Date(o.t2).toISOString().slice(11,16)]); } }
      const m=moonsLow(ts); out.push(m.map(q=>[+q.x.toFixed(3),+q.y.toFixed(3),+q.z.toFixed(2)])); return JSON.stringify(out); })()"""), errs)
    await b.close()
asyncio.run(main())
