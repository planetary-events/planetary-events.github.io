import json, warnings
warnings.filterwarnings('ignore')
from process import scene, ms, delta_au
from process_imcce import imcce_transits
raw=imcce_transits()
d=json.load(open('data2.json'))
calc=json.load(open('raw.json'))['transits']
out=[]
for o in sorted(raw,key=lambda o:o['t1']):
    tm=(o['t1']+o['t2'])/2; S=scene(tm)[o['s']-1]
    if o['kind']=='T': y=S[1]
    else:
        y=S[5] if len(S)>4 else 0.0
    c=min((c for c in calc if c['kind']==o['kind'] and c['s']==o['s']), key=lambda c:abs(c['t1']-o['t1']))
    row=[1 if o['kind']=='S' else 0, o['s'], ms(o['t1']), ms(o['t2']), round(y*1000), round(98.57/delta_au(tm)*10)]
    if abs(c['t1']-o['t1'])<0.03: row+=[ms(c['t1']), ms(c['t2'])]
    out.append(row)
d['tr']=out
json.dump(d,open('data2.json','w'),separators=(',',':'))
import os; print(len(out), os.path.getsize('data2.json'))
