import asyncio
from playwright.async_api import async_playwright
JS="""(()=>{const W=document.documentElement.clientWidth; const r=[]; document.querySelectorAll('body *').forEach(el=>{ const b=el.getBoundingClientRect(); if(b.width>0&&(b.right>W+1||b.left<-1)&&getComputedStyle(el).position!=='fixed'){ if(![...el.children].some(c=>{const q=c.getBoundingClientRect(); return q.right>W+1||q.left<-1;})) r.push((el.id||el.tagName+'.'+el.className)+' L'+Math.round(b.left)+' R'+Math.round(b.right)); }}); return [W,document.documentElement.scrollWidth,r.slice(0,12)]; })()"""
JSD="""(()=>{const d=document.getElementById('detail')||document.querySelector('.dlg, #dlg'); const W=document.documentElement.clientWidth; const r=[]; const root=document.querySelector('#dl')||d; if(!root) return 'no dlg'; root.querySelectorAll('*').forEach(el=>{ const b=el.getBoundingClientRect(); if(b.width>0&&(b.right>W+1||b.left<-1)&&![...el.children].some(c=>{const q=c.getBoundingClientRect(); return q.right>W+1||q.left<-1;})) r.push((el.id||el.tagName+'.'+el.className)+' L'+Math.round(b.left)+' R'+Math.round(b.right)); }); return [W,root.scrollWidth,root.clientWidth,r.slice(0,12)]; })()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for L in ['fr','de','ja']:
     for w in [360,390]:
      for pl in ['mars','jupiter']:
        pg=await b.new_page(viewport={'width':w,'height':800},device_scale_factor=2,is_mobile=True,has_touch=True)
        await pg.goto(f'file:///home/claude/mars/proto/index.html?lang={L}&planet={pl}'); await pg.wait_for_timeout(3000)
        print(L,w,pl,'page',await pg.evaluate(JS))
        await pg.evaluate("openDetail(shown[0])"); await pg.wait_for_timeout(1200)
        print('   detail',await pg.evaluate(JS))
        if L=='fr' and w==360:
          await pg.screenshot(path=f'mob_{pl}_det.png',full_page=False)
          await pg.evaluate("closeDetail()"); await pg.wait_for_timeout(300)
          if pl=='mars':
            el=await pg.query_selector('#mnPanel'); await el.screenshot(path='mob_mn.png')
        await pg.close()
    await b.close()
asyncio.run(main())
