import json, numpy as np, warnings
warnings.filterwarnings('ignore')
from skyfield.api import load
from skyfield_data import get_skyfield_data_path
ts=load.timescale(builtin=True); eph=load(get_skyfield_data_path()+'/de421.bsp')
earth,sun,jup=eph['earth'],eph['sun'],eph['jupiter barycenter']
d=json.load(open('data.json'))
T0=d['days'][0]['t0']; ND=len(d['days'])
t0=T0-2*86400000; step=6*3600000; n=int((ND+4)*4)
tt=[t0+k*step for k in range(n)]
t=ts.utc(1970,1,1,0,0,np.array(tt)/1000.0)
o=earth.at(t)
def rd(body):
    ra,dec,_=o.observe(body).apparent().radec(epoch='date')
    return [round(x,4) for x in ra.hours*15], [round(x,4) for x in dec.degrees]
sra,sdec=rd(sun); jra,jdec=rd(jup)
d['eph']=dict(t0=t0,step=step,sra=sra,sdec=sdec,jra=jra,jdec=jdec)
# validation : on garde les anciennes valeurs Liège pour comparaison
ref=[[e['tm'],e['jup'][1],e['sun'][1]] for e in d['events']]
json.dump(ref,open('ref_liege.json','w'))
for e in d['events']:
    for k in ('sun','jup','nightfrac','nightwin','alt'): e.pop(k,None)
d['meta']['T0']=T0; d['meta']['NDAYS']=ND
del d['days']
json.dump(d,open('data2.json','w'),separators=(',',':'))
import os; print(os.path.getsize('data2.json'))
