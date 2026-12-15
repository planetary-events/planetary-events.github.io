import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(viewport={'width':1300,'height':900}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=mars'); await pg.wait_for_timeout(3000)
    cnt="(()=>{const c={}; for(const e of shown) c[e.f]=(c[e.f]||0)+1; const a={}; for(const e of EV) if(e.f) a[e.f]=(a[e.f]||0)+1; return [[...F.types].join(','),c,a]; })()"
    print(await pg.evaluate(cnt))
    await pg.click('#fType .chip[data-v=SYR]'); await pg.wait_for_timeout(500); print('après clic',await pg.evaluate(cnt))
    await pg.click('#fType .chip[data-v=VAL]'); await pg.wait_for_timeout(500); print('après clic VAL',await pg.evaluate(cnt))
    print(await pg.evaluate("(()=>{const e=EV.find(q=>q.f==='SYR'); return [e.jup, e.nightwin, e.vis, Object.keys(e)]})()"))
    print(errs)
    await b.close()
asyncio.run(main())
