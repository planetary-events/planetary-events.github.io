import asyncio, base64
from playwright.async_api import async_playwright
b64=lambda f:'data:image/png;base64,'+base64.b64encode(open(f,'rb').read()).decode()
html=f'''<html><head><meta charset="utf-8"></head><body style="margin:0;width:1200px;height:630px;background:#03050c;font-family:Inter,system-ui,sans-serif;position:relative;overflow:hidden">
<img src="{b64('og/jup_globe.png')}" style="position:absolute;left:0px;top:22px;width:420px;height:412px">
<img src="{b64('og/mars_globe.png')}" style="position:absolute;left:392px;top:150px;width:220px;height:220px;filter:drop-shadow(0 0 16px #000)">
<img src="{b64('og/sat_globe_t.png')}" style="position:absolute;left:28px;top:372px;width:600px;filter:drop-shadow(0 0 16px #000)">
<div style="position:absolute;left:664px;top:70px;color:#eef2ff;width:520px">
 <div style="font-size:54px;font-weight:800;line-height:1.08"><span style="color:#ffd27a">Jupiter</span> · <span style="color:#ff9a6a">Mars</span><br><span style="color:#e9d9a8">Saturne</span></div>
 <div style="font-size:24px;font-weight:600;line-height:1.55;margin-top:22px">Phénomènes mutuels · transits · GTR<br>Mars : phase, face nocturne, aurores<br>Saturne : satellites, ombres des anneaux<br>Mutual events · rings · Martian aurora</div>
 <div style="font-size:22px;color:#8f9cc0;margin-top:16px">Animations · météo · 9 langues · 2016-2035</div>
 <div style="display:inline-block;margin-top:16px;font-size:23px;color:#ffd27a;border:1px solid #2c3b66;background:#111a33;border-radius:10px;padding:8px 12px">planetary-events.github.io</div>
</div>
<div style="position:absolute;right:24px;bottom:14px;color:#6f7ba0;font-size:21px">Xavier Meex</div>
</body></html>'''
open('og/og.html','w').write(html)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(viewport={'width':1200,'height':630}); await pg.goto('file:///home/claude/mars/og/og.html'); await pg.wait_for_timeout(500)
    await pg.screenshot(path='og/og.png'); await b.close()
asyncio.run(main())
