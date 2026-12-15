import asyncio,sys
sys.path.insert(0,'.')
from playwright.async_api import async_playwright
BODY=open('/tmp/comea_mock.json').read()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for W,H,mob in [(1920,910,False),(390,844,True)]:
      ctx=await b.new_context(viewport={'width':W,'height':H},is_mobile=mob,has_touch=mob); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.route('**/comea', lambda r: r.fulfill(status=200, content_type='application/json', body=BODY))
      await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=mars'); await pg.wait_for_timeout(4000)
      if mob: await pg.evaluate("document.getElementById('bullDet').open=true"); await pg.wait_for_timeout(300)
      m=await pg.evaluate("(()=>{ const li=document.querySelector('#bullBox li[data-k]').getBoundingClientRect(), cv=document.getElementById('bullCv').getBoundingClientRect(), im=document.querySelector('#bullBox .cmGo img'); return {case:[Math.round(li.width),Math.round(li.height)], spirale:Math.round(cv.width), icone:im?Math.round(im.getBoundingClientRect().width):null, sw:document.documentElement.scrollWidth}; })()")
      await (await pg.query_selector('#bullBox')).screenshot(path=f'bull_{W}.png')
      # réglage du Soleil
      r={}
      for v in ['0','-6','-12']:
        await pg.evaluate(f"(()=>{{ document.getElementById('sitePanel').classList.add('open'); const s=document.getElementById('sunmax'); s.value='{v}'; s.dispatchEvent(new Event('change')); }})()"); await pg.wait_for_timeout(300)
        r[v]=await pg.evaluate("[document.getElementById('mnTitle').textContent.slice(0,90), F.vis, document.getElementById('siteMini').textContent.includes('Soleil')]")
      print(W,m,r,errs[:2]); await ctx.close()
    pg=await b.new_page(viewport={'width':1400,'height':900}); await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=jupiter'); await pg.wait_for_timeout(3500)
    print(await pg.evaluate("[[...document.querySelectorAll('.wrap>.panel')].filter(p=>p.offsetParent).map(p=>p.id).join(','), document.getElementById('jnTitle').textContent]"))
    await b.close()
asyncio.run(main())
