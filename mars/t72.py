import asyncio,sys
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for pl in ('mars','jupiter'):
      pg=await b.new_page(viewport={'width':1880,'height':1000})
      await pg.goto(f'file:///home/claude/mars/proto/index.html?lang=fr&planet={pl}'); await pg.wait_for_timeout(3500)
      chk="(()=>[...document.querySelectorAll('#mnPanel canvas,#jnPanel canvas')].filter(c=>c.offsetParent).map(c=>c.id+':'+c.clientWidth+'/'+c._cw))()"
      print(pl,'ordi',await pg.evaluate(chk))
      print(pl,"1 image apres",await pg.evaluate("new Promise(r=>{ setMobile(true,true); requestAnimationFrame(()=>requestAnimationFrame(()=>r([...document.querySelectorAll('#mnPanel canvas,#jnPanel canvas')].filter(c=>c.offsetParent).map(c=>c.id+':'+c.clientWidth+'/'+c._cw)))) })"))
      print(pl,'mobile',await pg.evaluate(chk))
      await pg.evaluate("setMobile(false,true)"); await pg.wait_for_timeout(1200)
      print(pl,'retour',await pg.evaluate(chk))
      await pg.close()
    await b.close()
asyncio.run(main())
