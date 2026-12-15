import json, numpy as np, warnings
warnings.filterwarnings('ignore')
from process import alts, JD_UNIX0, DT
d=json.load(open('data.json'))
STEP=120000
for e in d['events']:
    if e['k']=='DT':
        a=e['fs']; b=e['fs']+(len(e['frames'])-1)*e['fstep']
    else:
        a=e['tm']-e['half']*60000; b=e['tm']+e['half']*60000
    a-=STEP; b+=STEP
    n=int((b-a)/STEP)+1
    ts=[a+k*STEP for k in range(n)]
    s,j=alts([t/86400000+JD_UNIX0+DT for t in ts])
    e['alt']=[a,STEP,[round(float(x),1) for x in j],[round(float(x),1) for x in s]]
json.dump(d,open('data.json','w'),separators=(',',':'))
print('ok',len(d['events']))
