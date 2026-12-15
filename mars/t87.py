import asyncio,json
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(); await pg.goto('file:///home/claude/mars/proto/index.html?planet=jupiter'); await pg.wait_for_timeout(3000)
    r=await pg.evaluate("""(()=>{ const pick=k=>{ const e=EV.find(q=>q.k===k&&(k!=='GTR'||!q.f)); if(!e) return null; const o={}; for(const [a,v] of Object.entries(e)) if(typeof v!=='object'||v===null||Array.isArray(v)) o[a]=Array.isArray(v)?JSON.stringify(v).slice(0,80):v; else o[a]='{obj:'+Object.keys(v).join(',')+'}'; return o; };
      return {TR:pick('TR'),JE:pick('JE'),GTR:pick('GTR'),DT:pick('DT'),TRL0:TRL[0],TRL1:TRL.find(o=>o.sh),je:D.je.slice(0,3),tr:D.tr?D.tr.slice(0,2):null,nTRL:TRL.length,nEV:EV.length,kinds:[...new Set(EV.map(e=>e.k))]}; })()""")
    print(json.dumps(r,indent=0,ensure_ascii=False)[:3500]); await b.close()
asyncio.run(main())
