import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for pl,cv,k,red in [('jupiter','jnCv','j','jnRefresh'),('mars','mnCv','m','mnRedraw')]:
      ctx=await b.new_context(viewport={'width':1400,'height':900}); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.goto(f'file:///home/claude/mars/proto/index.html?planet={pl}'); await pg.wait_for_timeout(3000)
      px=f"(()=>{{const c=document.getElementById('{cv}'),g=c.getContext('2d');const d=g.getImageData(c.width/2|0,c.height/2|0,1,1).data;return [d[0],d[1],d[2]];}})()"
      a=await pg.evaluate(px)
      await pg.evaluate(f"window._T=TEX.{k}; delete TEX.{k}; window.{red}();"); w=await pg.evaluate(px)
      await pg.evaluate(f"TEX.{k}=window._T; window.{red}();"); r=await pg.evaluate(px)
      print(pl,'texturé',a,'en attente',w,'rétabli',r,'TEX_SRC',await pg.evaluate(f"!!TEX_SRC.{k}"),errs[:2]); await ctx.close()
    await b.close()
asyncio.run(main())
