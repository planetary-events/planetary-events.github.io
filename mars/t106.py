import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(viewport={'width':1400,'height':900})
    await pg.goto('file:///home/claude/mars/pubsite/index.html?planet=jupiter&lang=fr&t=2028-06-13T21:00Z'); await pg.wait_for_timeout(3000)
    print(await pg.evaluate("[GEN.ev.map(q=>q.k+(q.f||'')+(q.sh?'sh':'')+q.s+' '+fTime(q.t1)+'-'+fTime(q.t2)).join(' | '), (()=>{const ow=obsWin({tm:JN.A+DAY/2}); return ow?fTime(ow[0])+'-'+fTime(ow[1]):'none'})(), EV.slice(0,1).map(e=>Object.keys(e).join(','))[0], typeof EV[0].v, JSON.stringify(EV.find(e=>e.k==='GTR').v)]"))
    await b.close()
asyncio.run(main())
