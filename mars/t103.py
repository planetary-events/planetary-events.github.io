import asyncio,json,time,re
from playwright.async_api import async_playwright
INJ=open('t77.py').read().split('INJ="""')[1].split('"""')[0]
def handler(route):
  u=route.request.url
  n=len(re.search(r'latitude=([^&]*)',u).group(1).split(','))
  t0=int(time.time()//3600*3600)-12*3600; T=[t0+3600*i for i in range(96)]
  o=[{'hourly':{'time':T,'cloud_cover_low':[(i*7)%100 for i in range(96)],'cloud_cover_mid':[(i*13)%100 for i in range(96)],'cloud_cover_high':[(i*3)%100 for i in range(96)]}} for _ in range(n)]
  return route.fulfill(status=200,content_type='application/json',body=json.dumps(o if n>1 else o[0]))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for W,mob in [(390,True),(1400,False)]:
      ctx=await b.new_context(viewport={'width':W,'height':850},is_mobile=mob,has_touch=mob); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.route('**/api.open-meteo.com/**',handler)
      await pg.goto('file:///home/claude/mars/pubsite/index.html?planet=jupiter&lang=fr'); await pg.wait_for_timeout(3000)
      await pg.evaluate(INJ); await pg.evaluate("WXD=null; tonDirLoad(true)"); await pg.wait_for_timeout(1500)
      r=await pg.evaluate("(()=>{const c=document.getElementById('tonCv'); return [!!c, c&&c.clientHeight, WXD&&WXD.data.length, document.getElementById('tonBody').innerText.slice(0,100)]})()")
      print(W,r,errs[:3]); await ctx.close()
    await b.close()
asyncio.run(main())
