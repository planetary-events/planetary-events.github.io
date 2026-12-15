import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for t in ['2028-06-13T21:00Z','2026-12-14T21:00Z']:
      pg=await b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
      await pg.goto(f'file:///home/claude/mars/pubsite/index.html?planet=jupiter&lang=fr&t={t}'); await pg.wait_for_timeout(3000)
      rows=await pg.evaluate("JN.rows.map(q=>q.k+(q.f||'')+':'+(q.gen?'gen':'imcce'))")
      print(t,rows)
      i=await pg.evaluate("JN.rows.findIndex(q=>q.k==='GTR'&&!q.f)")
      await pg.evaluate(f"(()=>{{ const q=JN.rows[{i}]; window._q=q; const keys=Object.keys(q); return keys; }})()")
      print(' keys', await pg.evaluate("Object.keys(_q).join(',')"))
      await pg.evaluate("openDetail? openDetail(_q) : null") if await pg.evaluate("typeof openDetail==='function'") else None
      await pg.wait_for_timeout(800)
      print(' detail', await pg.evaluate("[typeof cur, cur&&cur.k, document.getElementById('detail')&&getComputedStyle(document.getElementById('detail')).display]"), errs[:3])
      await pg.close()
    await b.close()
asyncio.run(main())
