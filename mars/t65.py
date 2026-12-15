import asyncio
from playwright.async_api import async_playwright
BODY=open('/tmp/comea_mock.json').read()
JS="""(S)=>{ const T=TEX.m; const c=document.createElement('canvas'), d=2, n=S*d; c.width=c.height=n; const x=c.getContext('2d'), im=x.createImageData(n,n);
 for(let py=0;py<n;py++) for(let px=0;px<n;px++){ const u=(px+.5)/n*2-1, v=(py+.5)/n*2-1, r2=u*u+v*v; if(r2>1) continue; const z=Math.sqrt(1-r2), la=Math.asin(-v)/RD, lo=(110+Math.atan2(-u,z)/RD+720)%360;
  const tu=Math.floor(((180-lo+720)%360)/360*T.w)%T.w, tv=Math.min(T.h-1,Math.floor((90-la)/180*T.h)), o=(tv*T.w+tu)*4, k=(py*n+px)*4, sh=(0.62+0.5*Math.pow(z,0.6))*1.25, a=Math.min(1,(1-Math.sqrt(r2))*n*0.6);
  im.data[k]=Math.min(255,T.d[o]*sh*1.08); im.data[k+1]=T.d[o+1]*sh; im.data[k+2]=T.d[o+2]*sh; im.data[k+3]=255*a; }
 x.putImageData(im,0,0); return c.toDataURL(); }"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(viewport={'width':1300,'height':900},device_scale_factor=2)
    await pg.route('**/comea', lambda r: r.fulfill(status=200, content_type='application/json', body=BODY))
    await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=mars'); await pg.wait_for_timeout(4000)
    urls={}
    for S in (16,20,24): urls[S]=await pg.evaluate(JS,S)
    for S in (16,20,24):
      await pg.evaluate("""([u,S])=>{ document.querySelectorAll('#bullBox li .cmGo').forEach(a=>{ a.innerHTML=`<img src="${u}" width="${S}" height="${S}" style="display:block">`; a.style.background='transparent'; a.style.padding='0'; }); }""",[urls[S],S])
      el=await pg.query_selector('#bullBox .bullCal'); await el.screenshot(path=f'icon_{S}.png')
    await b.close()
asyncio.run(main())
