import asyncio, os, mimetypes
from playwright.async_api import async_playwright
ROOT='/home/claude/work/site'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    ctx=await b.new_context(locale='de-DE')
    async def h(route):
      u=route.request.url; host=u.split('/')[2]; path=u.split(host,1)[1].split('?')[0]
      if path.endswith('/'): path+='index.html'
      f=ROOT+path
      if os.path.isfile(f): await route.fulfill(status=200,content_type=mimetypes.guess_type(f)[0] or 'text/plain',body=open(f,'rb').read())
      else: await route.fulfill(status=404,body='nf')
    await ctx.route('https://*.github.io/**',h)
    pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('https://planetary-events.github.io/'); await pg.wait_for_timeout(1500)
    print('navigateur allemand:',pg.url, await pg.evaluate("LANG"))
    await pg.select_option('#langSel','ja'); await pg.wait_for_timeout(1500); print('→ ja:',pg.url, await pg.evaluate("LANG"))
    await pg.select_option('#langSel','fr'); await pg.wait_for_timeout(1500); print('→ fr:',pg.url, await pg.evaluate("LANG"))
    await pg.goto('https://planetary-events.github.io/'); await pg.wait_for_timeout(1500); print('retour racine (fr mémorisé):',pg.url, await pg.evaluate("LANG"))
    print(errs[:3]); await b.close()
asyncio.run(main())
