import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page()
    await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=jupiter'); await pg.wait_for_timeout(3500)
    print(await pg.evaluate("""(()=>{ const now=Date.now(), out=[];
      const find=(sh,n)=>{ const L=TRL.filter(o=>!!o.sh===sh&&o.t2>now); const pts=[]; L.forEach(o=>{pts.push([o.t1,1,o]);pts.push([o.t2,-1,o]);}); pts.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
        let cur=new Set(), res=[]; for(const [t,d,o] of pts){ if(d>0){ cur.add(o); if(cur.size>=n){ const e=Math.min(...[...cur].map(q=>q.t2)); res.push({a:t,b:e,s:[...cur].map(q=>NAMES[q.s]).join(', ')}); } } else cur.delete(o); } return res; };
      const f=r=>r.slice(0,4).map(x=>({deb:new Date(x.a).toISOString().slice(0,16), fin:new Date(x.b).toISOString().slice(0,16), sat:x.s, debLoc:fDate(x.a)+' '+fTime(x.a), finLoc:fTime(x.b), alt:[Math.round(jupAltAz(x.a).alt),Math.round(jupAltAz(x.b).alt)], sun:[Math.round(altOf(x.a).s),Math.round(altOf(x.b).s)]}));
      const last=new Date(Math.max(...TRL.map(o=>o.t2))).toISOString().slice(0,10);
      // triples mixtes : 3 corps quelconques (satellites ou ombres) sur le disque
      const L=TRL.filter(o=>o.t2>now); const pts=[]; L.forEach(o=>{pts.push([o.t1,1,o]);pts.push([o.t2,-1,o]);}); pts.sort((a,b)=>a[0]-b[0]||a[1]-b[1]); let cur=new Set(), mix=[]; for(const [t,d,o] of pts){ if(d>0){cur.add(o); const sats=[...cur].filter(q=>!q.sh).length; if(sats>=2&&cur.size>=3&&mix.length<3){ mix.push({a:t,b:Math.min(...[...cur].map(q=>q.t2)),s:[...cur].map(q=>(q.sh?'ombre ':'')+NAMES[q.s]).join(', ')}); } } else cur.delete(o); }
      return JSON.stringify({sat3:f(find(false,3)), omb3:f(find(true,3)), mix:f(mix), fin_donnees:last}); })()"""))
    await b.close()
asyncio.run(main())
