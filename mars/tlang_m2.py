import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for L in ['en','ja']:
      pg=await b.new_page(viewport={'width':1300,'height':900})
      await pg.goto(f'file:///home/claude/mars/proto/index.html?lang={L}&planet=mars'); await pg.wait_for_timeout(3500)
      await pg.evaluate("openDetail(shown.find(e=>e.f==='CRN')||shown[0])"); await pg.wait_for_timeout(800)
      print(L,'MISSING',await pg.evaluate("[...MISSING]"))
      txt=await pg.evaluate("document.body.innerText")
      import re
      acc=[l for l in txt.split('\n') if re.search(r'[éèàùêç]',l) and 'Liège' not in l.replace('Liège','')][:40]
      for l in acc: print('  ',l[:160])
      await pg.close()
    await b.close()
asyncio.run(main())
