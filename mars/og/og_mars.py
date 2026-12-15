import asyncio, base64
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(viewport={'width':1300,'height':900},device_scale_factor=3)
    await pg.goto('file:///home/claude/mars/proto/index.html?lang=fr&planet=mars'); await pg.wait_for_timeout(3500)
    if await pg.evaluate("MMAG"): await pg.click('#mnMag')
    await pg.evaluate("MFEAT.length=0; document.getElementById('mnDate').value='2027-02-19'; document.getElementById('mnDate').dispatchEvent(new Event('change'))"); await pg.wait_for_timeout(800)
    await pg.evaluate("mnSl=document.getElementById('mnSl'); mnSl.value=500; mnSl.dispatchEvent(new Event('input'))"); await pg.wait_for_timeout(800)
    await pg.locator('#mnCv').screenshot(path='og/mcv.png')
    await b.close()
asyncio.run(main())
im=Image.open('og/mcv.png').convert('RGB'); w,h=im.size; R=int(min(w,h)*0.38); cx,cy=w//2,h//2
g=im.crop((cx-R-2,cy-R-2,cx+R+2,cy+R+2)); m=Image.new('L',g.size,0); ImageDraw.Draw(m).ellipse((1,1,g.size[0]-2,g.size[1]-2),fill=255)
g.putalpha(m); g.save('og/mars_globe.png')
j=Image.open('/home/claude/work/pwa/og.png').convert('RGB'); jc=j.crop((60,80,566,576)); mj=Image.new('L',jc.size,0); ImageDraw.Draw(mj).ellipse((6,6,jc.size[0]-6,jc.size[1]-6),fill=255); jc.putalpha(mj); jc.save('og/jup_globe.png')
print(g.size,jc.size)
