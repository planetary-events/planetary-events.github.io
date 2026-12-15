import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(viewport={'width':1443,'height':900})
    for src,tag in [('/home/claude/planetary-events.github.io/index.html','avant'),('/home/claude/mars/pubsite/index.html','apres')]:
      for t,n in [('2026-12-17T04:49Z','dec'),('2027-04-20T21:00Z','avr')]:
        await pg.goto(f'file://{src}?planet=jupiter&lang=fr&t={t}'); await pg.wait_for_timeout(3000)
        await (await pg.query_selector('#jnCv')).screenshot(path=f'/tmp/cmp_{n}_{tag}.png')
    await b.close()
asyncio.run(main())
