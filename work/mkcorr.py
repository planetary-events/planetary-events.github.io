import json, asyncio, numpy as np, time
from engine import geo
from playwright.async_api import async_playwright
d=json.load(open('data2.json')); T0=d['meta']['T0']; ND=d['meta']['NDAYS']
STEP=3*3600000; t0=T0-3*86400000; n=int((ND+6)*8)+1
TS=[t0+k*STEP for k in range(n)]
async def ml():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    pg=await b.new_page(); await pg.goto('file:///home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html'); await pg.wait_for_timeout(1500)
    r=await pg.evaluate("TS=>TS.map(ts=>moonsLow(ts).map(o=>[o.x,o.y,o.z]))", TS)
    await b.close(); return r
t=time.time(); M=asyncio.run(ml())
DTd=69.2/86400
dx=[];dy=[];mx=0
for k,ts in enumerate(TS):
  jd=ts/86400000+2440587.5+DTd
  G=geo(jd)  # tuple of 4 (x,y,z)
  row=[]
  for s in range(4):
    gx,gy,gz=G[s]; lx,ly,lz=M[k][s]
    if k==0: print(s+1,'E5',round(gx,3),round(gy,3),round(gz,2),'ML',round(lx,3),round(ly,3),round(lz,2))
    row+= [round((gx-lx)*1e4), round((gy-ly)*1e4)]
  dx.append(row)
A=np.array(dx); print(A.shape, 'max abs per col', np.abs(A).max(0), time.time()-t)
json.dump({'t0':t0,'step':STEP,'d':A.flatten().tolist()},open('mcorr.json','w'),separators=(',',':'))
import os; print(os.path.getsize('mcorr.json'))
