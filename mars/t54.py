import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    t=__import__('time').time()
    await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=mars'); await pg.wait_for_timeout(3500)
    print(await pg.evaluate("""(()=>{ const out=[]; for(const day of [[2026,11,27],[2027,1,19],[2027,4,10]]){ const a=Date.UTC(day[0],day[1],day[2],12), b=a+DAY;
      EV.filter(e=>e.f==='SYR'&&e.tm>a&&e.tm<b).forEach(e=>out.push([day.join('-'),fTime(e.t1),fTime(e.tm),fTime(e.t2),Math.round((e.t2-e.t1)/60000)+' min']));
      EV.filter(e=>e.f==='OLY'&&e.tm>a&&e.tm<b).forEach(e=>out.push(['OLY',fTime(e.t1),fTime(e.tm),fTime(e.t2)])); }
      const q=Date.UTC(2026,11,27,22,15); out.push(['vis 23h15',mFormOk('SYR',q)]); return JSON.stringify(out); })()"""), errs)
    await b.close()
asyncio.run(main())
