import asyncio, os, mimetypes
from playwright.async_api import async_playwright
ROOT='/home/claude/work/site'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    ctx=await b.new_context()
    async def h(route):
      u=route.request.url; host=u.split('/')[2]; path=u.split(host,1)[1].split('?')[0]
      if host=='xaviermeex.github.io': path=path.replace('/Phemu-Jupiter','',1)
      if path.endswith('/'): path+='index.html'
      f=ROOT+path
      if os.path.isfile(f): await route.fulfill(status=200,content_type=mimetypes.guess_type(f)[0] or 'text/plain',body=open(f,'rb').read())
      else: await route.fulfill(status=404,body='nf')
    await ctx.route('https://*.github.io/**',h)
    pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('https://planetary-events.github.io/en/'); await pg.wait_for_timeout(1500)
    print('en:',await pg.evaluate("[LANG,document.title.slice(0,40),document.querySelector('meta[property=\"og:title\"]').content.slice(0,30),document.querySelector('link[rel=manifest]')?.href, getComputedStyle(document.getElementById('newAddr')).display]"))
    await pg.select_option('#langSel','de'); await pg.wait_for_timeout(1500)
    print('switch:',pg.url, await pg.evaluate("LANG"))
    await pg.select_option('#langSel','fr'); await pg.wait_for_timeout(1500)
    print('switch fr:',pg.url, await pg.evaluate("LANG"))
    await pg.goto('https://xaviermeex.github.io/Phemu-Jupiter/?lang=ja'); await pg.wait_for_timeout(1500)
    print('old:',await pg.evaluate("[LANG,document.querySelector('#newAddr a')?.href]"))
    await pg.select_option('#langSel','it'); await pg.wait_for_timeout(1500)
    print('old switch:',pg.url, await pg.evaluate("LANG"))
    print(errs[:3]); await b.close()
asyncio.run(main())
