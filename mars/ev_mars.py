import json, numpy as np
from skyfield.api import load
from skyfield.framelib import ecliptic_frame
from skyfield_data import get_skyfield_data_path
from datetime import datetime,timezone
ts=load.timescale(builtin=True); eph=load(get_skyfield_data_path()+'/de421.bsp')
earth,sun,mars=eph['earth'],eph['sun'],eph['mars barycenter']
E=json.load(open('mars_eph.json'))
jd=np.arange(ts.utc(2026,10,1).tt,ts.utc(2027,7,1).tt,1/24); t=ts.tt_jd(jd); o=earth.at(t)
lm=o.observe(mars).apparent().frame_latlon(ecliptic_frame)[1].degrees; ls_=o.observe(sun).apparent().frame_latlon(ecliptic_frame)[1].degrees
dist=o.observe(mars).apparent().distance().au
ms=lambda j: int(round((j-2440587.5-69.2/86400)*86400000))
ev=[]
dl=((lm-ls_+540)%360)-180     # élongation en longitude (−180..180)
for k in range(len(jd)-1):
    if (abs(dl[k])>170) and np.sign(dl[k])!=np.sign(dl[k+1]): ev.append({'t':ms(jd[k]),'k':'OPP','n':'Opposition de Mars'})
    for q,lab in [(90,'Quadrature est (Mars à 90° à l’est du Soleil)'),(-90,'Quadrature ouest (Mars à 90° à l’ouest du Soleil)')]:
        if (dl[k]-q)*(dl[k+1]-q)<0 and abs(dl[k]-dl[k+1])<10: ev.append({'t':ms(jd[k]),'k':'QUAD','n':lab})
dlm=np.diff(((lm+540)%360)-180)
for k in range(1,len(dlm)):
    if np.sign(dlm[k])!=np.sign(dlm[k-1]): ev.append({'t':ms(jd[k]),'k':'STAT','n':'Mars stationnaire : début du mouvement rétrograde' if dlm[k]<0 else 'Mars stationnaire : fin du mouvement rétrograde'})
kd=int(np.argmin(dist)); ev.append({'t':ms(jd[kd]),'k':'CLOSE','n':'Plus courte distance Terre–Mars (%.3f ua, %.1f millions de km)'%(dist[kd],dist[kd]*149.5978707)})
# Ls (table 2 h)
Ls=np.unwrap(np.array(E['Ls'])*np.pi/180)*180/np.pi; T=E['t0']+np.arange(E['n'])*E['step']
for L,lab in [(30,'Ls 30°'),(45,'Ls 45° — ceinture nuageuse d’aphélie en formation'),(60,'Ls 60°'),(71,'Aphélie de Mars (Ls ≈ 71°)'),(90,'Ls 90° — solstice d’été de l’hémisphère nord martien'),(120,'Ls 120°')]:
    for k in range(len(Ls)-1):
        if Ls[k]<L<=Ls[k+1]: ev.append({'t':int(T[k]+(L-Ls[k])/(Ls[k+1]-Ls[k])*E['step']),'k':'LS','n':lab})
# phase maximale (avant / après l'opposition)
i=np.array(E['i']); 
for lo,hi in [(0,int(np.argmin(i))),(int(np.argmin(i)),len(i))]:
    j=lo+int(np.argmax(i[lo:hi]));
    if 0<j-lo<hi-lo-1: ev.append({'t':int(T[j]),'k':'PHASE','n':'Phase maximale : angle de phase %.1f°, %.0f %% éclairé, défaut %.2f″'%(i[j],E['k'][j]*100,E['q'][j])})
ev.sort(key=lambda e:e['t'])
for e in ev: print(datetime.fromtimestamp(e['t']/1000,timezone.utc).strftime('%Y-%m-%d %H:%M'),e['n'])
json.dump(ev,open('mars_ev.json','w'),ensure_ascii=False)
